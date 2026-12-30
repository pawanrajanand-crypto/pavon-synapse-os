"""CLI Script: Sync Active Medicare LCDs & Billing Articles via CMS Coverage API.

Connects to https://api.coverage.cms.gov:
  1. GET /v1/metadata/license-agreement/  -> retrieves required bearer token
  2. GET /v1/reports/local-coverage-final-lcds
  3. GET /v1/reports/local-coverage-articles
  4. GET /v1/data/{type}/hcpc-code

Usage:
    python sync_cms_policies.py --limit 15 --payer-id MEDICARE_PART_B
"""

from __future__ import annotations

import argparse
import os
import re
from datetime import date
from typing import Any

import httpx
from dotenv import load_dotenv
from openai import OpenAI

from ingest_policy import (
    generate_embeddings_batch,
    split_markdown_by_sections,
    upsert_policy_with_chunks,
)

load_dotenv()

CMS_API_BASE = os.getenv("CMS_COVERAGE_API_BASE", "https://api.coverage.cms.gov")


def _strip_html(raw_html: str) -> str:
    text = re.sub(r"<(br|p|div|li|tr|h[1-6])[^>]*>", "\n", raw_html or "", flags=re.IGNORECASE)
    text = re.sub(r"<[^>]+>", " ", text)
    text = re.sub(r"[ \t]+", " ", text)
    text = re.sub(r"\n{3,}", "\n\n", text)
    return text.strip()


def _parse_cms_date(raw: str | None, fallback: date) -> date:
    if not raw:
        return fallback
    cleaned = raw.strip().split("T")[0]
    for fmt in ("%Y-%m-%d", "%m/%d/%Y"):
        try:
            if fmt == "%Y-%m-%d":
                return date.fromisoformat(cleaned)
            parts = cleaned.split("/")
            if len(parts) == 3:
                return date(int(parts[2]), int(parts[0]), int(parts[1]))
        except ValueError:
            continue
    return fallback


def acquire_cms_license_token(http: httpx.Client) -> str:
    """Call /v1/metadata/license-agreement/ to obtain the CMS Coverage API bearer token."""
    resp = http.get(f"{CMS_API_BASE}/v1/metadata/license-agreement/")
    resp.raise_for_status()
    payload = resp.json()
    data = payload.get("data", payload)
    if isinstance(data, list) and data:
        token = data[0].get("Token") or data[0].get("token")
    elif isinstance(data, dict):
        token = data.get("Token") or data.get("token")
    else:
        token = None
    if not token:
        raise RuntimeError("CMS Coverage API did not return a license agreement token.")
    return str(token)


def fetch_hcpcs_codes_for_document(
    http: httpx.Client,
    headers: dict[str, str],
    doc_type: str,
    document_id: str,
    document_version: str | int = 1,
) -> list[str]:
    """Fetch covered CPT/HCPCS codes from /v1/data/{type}/hcpc-code."""
    endpoint = f"{CMS_API_BASE}/v1/data/{doc_type}/hcpc-code"
    try:
        resp = http.get(
            endpoint,
            headers=headers,
            params={"id": document_id, "ver": document_version},
        )
        if resp.status_code != 200:
            return []
        payload = resp.json()
        rows = payload.get("data", []) if isinstance(payload, dict) else []
        codes = {
            str(r.get("hcpc_code_id") or r.get("code") or "").strip().upper()
            for r in rows
            if isinstance(r, dict)
        }
        return sorted(c for c in codes if c)
    except Exception:
        return []


def sync_cms_documents(
    *,
    payer_id: str,
    limit: int,
    include_articles: bool,
) -> None:
    api_key = os.getenv("OPENAI_API_KEY")
    if not api_key:
        raise SystemExit("OPENAI_API_KEY must be set to embed synced CMS policies.")

    openai_client = OpenAI(api_key=api_key, base_url=os.getenv("OPENAI_BASE_URL") or None)

    with httpx.Client(timeout=45.0) as http:
        print("[CMS] Requesting API license token...")
        token = acquire_cms_license_token(http)
        headers = {"Authorization": f"Bearer {token}"}

        work_items: list[tuple[str, dict[str, Any]]] = []

        lcd_resp = http.get(f"{CMS_API_BASE}/v1/reports/local-coverage-final-lcds", headers=headers)
        lcd_resp.raise_for_status()
        lcd_rows = (lcd_resp.json().get("data") or [])[:limit]
        work_items.extend(("lcd", row) for row in lcd_rows)

        if include_articles:
            art_resp = http.get(
                f"{CMS_API_BASE}/v1/reports/local-coverage-articles",
                headers=headers,
            )
            art_resp.raise_for_status()
            art_rows = (art_resp.json().get("data") or [])[:limit]
            work_items.extend(("article", row) for row in art_rows)

        print(f"[CMS] Syncing {len(work_items)} active Medicare LCD / Billing Article records...")
        synced = 0

        for doc_type, item in work_items:
            raw_id = str(
                item.get("document_id")
                or item.get("lcd_id")
                or item.get("article_id")
                or ""
            ).strip()
            if not raw_id:
                continue

            prefix = "L" if doc_type == "lcd" else "A"
            policy_number = raw_id if raw_id.startswith(prefix) else f"{prefix}{raw_id}"
            version = item.get("document_version") or item.get("ver") or 1
            title = str(item.get("document_title") or item.get("title") or policy_number).strip()
            jurisdiction = str(
                item.get("contractor_name_type")
                or item.get("mac_name")
                or item.get("jurisdiction")
                or "NATIONAL"
            ).strip().upper()[:64]
            eff_date = _parse_cms_date(
                item.get("effective_date") or item.get("orig_det_eff_date"),
                date(2025, 1, 1),
            )
            exp_date = _parse_cms_date(
                item.get("retirement_date") or item.get("end_date"),
                date(2099, 12, 31),
            )
            source_url = (
                f"https://www.cms.gov/medicare-coverage-database/view/{doc_type}.aspx"
                f"?{doc_type}id={raw_id}&ver={version}"
            )

            hcpcs_codes = fetch_hcpcs_codes_for_document(http, headers, doc_type, raw_id, version)

            # Fetch body detail when available
            body_sections = [
                f"# {policy_number} — {title}",
                f"Jurisdiction / MAC: {jurisdiction}",
                f"Effective Date: {eff_date.isoformat()} | Expiration Date: {exp_date.isoformat()}",
            ]
            if hcpcs_codes:
                body_sections.append(f"## Covered CPT / HCPCS Codes\n{', '.join(hcpcs_codes)}")

            summary_html = (
                item.get("indication")
                or item.get("summary")
                or item.get("description")
                or f"Active CMS Medicare {doc_type.upper()} policy {policy_number} ({title})."
            )
            body_sections.append(f"## Coverage Indications & Documentation Requirements\n{_strip_html(str(summary_html))}")

            chunks = split_markdown_by_sections("\n\n".join(body_sections))
            if not chunks:
                continue

            embeddings = generate_embeddings_batch(
                openai_client,
                [f"{h}\n\n{b}" for h, b in chunks],
            )
            upsert_policy_with_chunks(
                payer_id=payer_id,
                policy_number=policy_number,
                policy_title=title,
                jurisdiction=jurisdiction or "NATIONAL",
                effective_date=eff_date,
                expiration_date=exp_date,
                source_url=source_url,
                chunks=chunks,
                document_cpt_codes=hcpcs_codes,
                embeddings=embeddings,
            )
            synced += 1
            print(f"  [SYNCED] {policy_number} ({len(hcpcs_codes)} CPT/HCPCS codes, {len(chunks)} chunks)")

        print(f"[DONE] Synced {synced} CMS Coverage policies into pgvector.")


def main() -> None:
    parser = argparse.ArgumentParser(description="Sync active Medicare LCDs & Billing Articles from CMS Coverage API.")
    parser.add_argument("--payer-id", default="MEDICARE_PART_B", help="Canonical payer_id")
    parser.add_argument("--limit", type=int, default=15, help="Max LCDs (and articles) to sync")
    parser.add_argument("--skip-articles", action="store_true", help="Sync only LCDs")
    args = parser.parse_args()

    sync_cms_documents(
        payer_id=args.payer_id,
        limit=args.limit,
        include_articles=not args.skip_articles,
    )


if __name__ == "__main__":
    main()
