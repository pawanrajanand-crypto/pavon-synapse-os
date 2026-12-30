"""CLI Script: Ingest Commercial Payer Policy PDFs into pgvector via Docling.

Usage:
    python ingest_policy.py \
      --pdf ./policies/uhc_lumbar_mri_2026T0412B.pdf \
      --payer-id UHC_COMMERCIAL \
      --policy-number 2026T0412B \
      --policy-title "Lumbar Spine Magnetic Resonance Imaging (MRI)" \
      --effective-date 2026-01-01 \
      --expiration-date 2026-12-31 \
      --jurisdiction NATIONAL \
      --source-url "https://www.uhcprovider.com/content/dam/provider/docs/public/policies/comm-medical-drug/2026T0412B.pdf"
"""

from __future__ import annotations

import argparse
import os
import re
from datetime import date
from pathlib import Path

import psycopg
from docling.document_converter import DocumentConverter
from dotenv import load_dotenv
from openai import OpenAI
from pgvector.psycopg import register_vector

load_dotenv()

DATABASE_URL = os.getenv(
    "DATABASE_URL",
    "postgresql://dcr_user:dcr_password@localhost:5432/denial_control_room",
)
EMBEDDING_MODEL = os.getenv("OPENAI_EMBEDDING_MODEL", "text-embedding-3-small")

# Matches standard 5-digit CPT codes (00100-99499) and HCPCS Level II (A0000-V9999)
_CPT_HCPCS_PATTERN = re.compile(r"\b(?:[0-9]{5}|[A-V][0-9]{4})\b")


def extract_cpt_hcpcs_codes(text: str, extra_codes: list[str] | None = None) -> list[str]:
    """Extract unique CPT/HCPCS codes while filtering common 5-digit ZIP/year noise."""
    found = set(extra_codes or [])
    for token in _CPT_HCPCS_PATTERN.findall(text.upper()):
        if token.isdigit():
            num = int(token)
            # Exclude obvious non-CPT numeric ranges (years, low integers)
            if 100 <= num <= 99499 and not (1900 <= num <= 2100):
                found.add(token)
        else:
            found.add(token)
    return sorted(found)


def split_markdown_by_sections(
    markdown_text: str,
    *,
    max_chunk_chars: int = 1600,
    overlap_chars: int = 180,
) -> list[tuple[str, str]]:
    """Split Docling Markdown into section-aware chunks preserving headings."""
    lines = markdown_text.splitlines()
    sections: list[tuple[str, list[str]]] = []
    current_heading = "Policy Overview"
    buffer: list[str] = []

    for line in lines:
        heading_match = re.match(r"^(#{1,4})\s+(.+?)\s*$", line)
        if heading_match:
            if buffer:
                sections.append((current_heading, buffer))
                buffer = []
            current_heading = heading_match.group(2).strip()
        else:
            buffer.append(line)

    if buffer:
        sections.append((current_heading, buffer))

    chunks: list[tuple[str, str]] = []
    for heading, body_lines in sections:
        body = "\n".join(body_lines).strip()
        if not body:
            continue
        if len(body) <= max_chunk_chars:
            chunks.append((heading, body))
            continue

        start = 0
        part_num = 1
        while start < len(body):
            end = min(len(body), start + max_chunk_chars)
            if end < len(body):
                # Prefer paragraph or sentence boundary
                para_break = body.rfind("\n\n", start + max_chunk_chars // 2, end)
                if para_break != -1:
                    end = para_break
                else:
                    sent_break = body.rfind(". ", start + max_chunk_chars // 2, end)
                    if sent_break != -1:
                        end = sent_break + 1
            segment = body[start:end].strip()
            if segment:
                label = heading if part_num == 1 else f"{heading} (Part {part_num})"
                chunks.append((label, segment))
                part_num += 1
            if end >= len(body):
                break
            start = max(end - overlap_chars, start + 1)

    return chunks


def generate_embeddings_batch(client: OpenAI, texts: list[str], batch_size: int = 64) -> list[list[float]]:
    vectors: list[list[float]] = []
    for i in range(0, len(texts), batch_size):
        batch = texts[i : i + batch_size]
        resp = client.embeddings.create(model=EMBEDDING_MODEL, input=batch)
        vectors.extend([item.embedding for item in resp.data])
    return vectors


def upsert_policy_with_chunks(
    *,
    payer_id: str,
    policy_number: str,
    policy_title: str,
    jurisdiction: str,
    effective_date: date,
    expiration_date: date,
    source_url: str | None,
    chunks: list[tuple[str, str]],
    document_cpt_codes: list[str],
    embeddings: list[list[float]],
) -> tuple[str, int]:
    """Perform an idempotent transactional upsert into payer_policies + policy_chunks."""
    with psycopg.connect(DATABASE_URL) as conn:
        register_vector(conn)
        with conn.transaction():
            with conn.cursor() as cur:
                cur.execute(
                    """
                    INSERT INTO payer_policies (
                        payer_id,
                        policy_number,
                        policy_title,
                        jurisdiction,
                        effective_date,
                        expiration_date,
                        source_url,
                        ingested_at
                    )
                    VALUES (%s, %s, %s, %s, %s, %s, %s, NOW())
                    ON CONFLICT (payer_id, policy_number, effective_date) DO UPDATE SET
                        policy_title = EXCLUDED.policy_title,
                        jurisdiction = EXCLUDED.jurisdiction,
                        expiration_date = EXCLUDED.expiration_date,
                        source_url = EXCLUDED.source_url,
                        ingested_at = NOW()
                    RETURNING policy_uuid::text;
                    """,
                    (
                        payer_id.strip().upper(),
                        policy_number.strip(),
                        policy_title.strip(),
                        jurisdiction.strip().upper(),
                        effective_date,
                        expiration_date,
                        source_url,
                    ),
                )
                policy_uuid = cur.fetchone()[0]

                # Idempotently replace chunks for this exact policy version
                cur.execute("DELETE FROM policy_chunks WHERE policy_uuid = %s;", (policy_uuid,))

                for (heading, chunk_text), emb in zip(chunks, embeddings):
                    chunk_cpts = sorted(
                        set(document_cpt_codes) | set(extract_cpt_hcpcs_codes(chunk_text))
                    )
                    cur.execute(
                        """
                        INSERT INTO policy_chunks (
                            policy_uuid,
                            payer_id,
                            jurisdiction,
                            cpt_codes,
                            effective_date,
                            expiration_date,
                            policy_number,
                            section_heading,
                            chunk_text,
                            embedding
                        )
                        VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s);
                        """,
                        (
                            policy_uuid,
                            payer_id.strip().upper(),
                            jurisdiction.strip().upper(),
                            chunk_cpts,
                            effective_date,
                            expiration_date,
                            policy_number.strip(),
                            heading,
                            chunk_text,
                            emb,
                        ),
                    )
    return policy_uuid, len(chunks)


def main() -> None:
    parser = argparse.ArgumentParser(description="Ingest a payer PDF policy into pgvector via Docling.")
    parser.add_argument("--pdf", required=True, help="Path to payer medical policy PDF")
    parser.add_argument("--payer-id", required=True, help="Canonical payer_id, e.g. UHC_COMMERCIAL")
    parser.add_argument("--policy-number", required=True, help="Policy number, e.g. 2026T0412B")
    parser.add_argument("--policy-title", required=True, help="Policy title")
    parser.add_argument("--effective-date", required=True, help="YYYY-MM-DD")
    parser.add_argument("--expiration-date", default="2099-12-31", help="YYYY-MM-DD")
    parser.add_argument("--jurisdiction", default="NATIONAL", help="NATIONAL or MAC/State code")
    parser.add_argument("--source-url", default=None, help="Official payer PDF URL")
    parser.add_argument("--cpt", action="append", default=[], help="Explicit CPT/HCPCS code (repeatable)")
    args = parser.parse_args()

    pdf_path = Path(args.pdf)
    if not pdf_path.exists():
        raise SystemExit(f"PDF not found: {pdf_path}")

    print(f"[Docling] Converting {pdf_path} to section-aware Markdown...")
    converter = DocumentConverter()
    result = converter.convert(str(pdf_path))
    markdown_text = result.document.export_to_markdown()

    chunks = split_markdown_by_sections(markdown_text)
    if not chunks:
        raise SystemExit("No text chunks extracted from PDF.")

    doc_cpts = extract_cpt_hcpcs_codes(markdown_text, extra_codes=[c.upper() for c in args.cpt])
    print(f"[Chunker] Extracted {len(chunks)} section chunks and {len(doc_cpts)} CPT/HCPCS codes.")

    api_key = os.getenv("OPENAI_API_KEY")
    if not api_key:
        raise SystemExit("OPENAI_API_KEY must be set to compute embeddings.")
    client = OpenAI(api_key=api_key, base_url=os.getenv("OPENAI_BASE_URL") or None)

    embed_inputs = [f"{heading}\n\n{body}" for heading, body in chunks]
    embeddings = generate_embeddings_batch(client, embed_inputs)

    policy_uuid, inserted = upsert_policy_with_chunks(
        payer_id=args.payer_id,
        policy_number=args.policy_number,
        policy_title=args.policy_title,
        jurisdiction=args.jurisdiction,
        effective_date=date.fromisoformat(args.effective_date),
        expiration_date=date.fromisoformat(args.expiration_date),
        source_url=args.source_url,
        chunks=chunks,
        document_cpt_codes=doc_cpts,
        embeddings=embeddings,
    )
    print(f"[OK] Upserted policy {args.policy_number} ({policy_uuid}) with {inserted} chunks.")


if __name__ == "__main__":
    main()
