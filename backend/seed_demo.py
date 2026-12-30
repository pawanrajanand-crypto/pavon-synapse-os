"""Demo Seeder: Inserts UHC_COMMERCIAL Lumbar Spine MRI Policy 2026T0412B into pgvector
and writes a realistic 3-claim X12 835 ERA sample file (CO-197, CO-50, CO-16) for immediate testing.

Usage:
    python seed_demo.py
"""

from __future__ import annotations

import hashlib
import math
import os
from datetime import date
from pathlib import Path

from dotenv import load_dotenv
from openai import OpenAI

from ingest_policy import upsert_policy_with_chunks

load_dotenv()

EMBEDDING_MODEL = os.getenv("OPENAI_EMBEDDING_MODEL", "text-embedding-3-small")

UHC_LUMBAR_MRI_CHUNKS: list[tuple[str, str]] = [
    (
        "Section 1.0 — Coverage Rationale & Applicable CPT Codes (72148, 72149, 72158)",
        """UnitedHealthcare Commercial Medical Policy 2026T0412B (Effective 2026-01-01 through 2026-12-31) governs Magnetic Resonance Imaging (MRI) of the Lumbar Spine under CPT codes 72148 (without contrast), 72149 (with contrast), and 72158 (without contrast followed by with contrast).
Lumbar spine MRI is proven and medically necessary when clinical documentation demonstrates either: (a) failure of structured conservative therapy for at least 6 consecutive weeks, OR (b) presence of acute neurological red-flag findings requiring expedited diagnostic imaging.""",
    ),
    (
        "Section 2.1 — Conservative Therapy Prerequisites (6-Week Rule)",
        """For non-emergent low back pain or lumbar radiculopathy (ICD-10 M54.16, M51.26, M48.061), medical records MUST explicitly document at least 6 weeks (42 days) of active, physician-directed conservative management prior to lumbar MRI (CPT 72148/72149/72158), including:
1. Supervised physical therapy (PT), home exercise program compliance, or chiropractic care with documented dates/duration (>= 6 weeks); AND
2. Pharmacologic trial (NSAIDs, neuropathic agents such as gabapentin, or oral corticosteroids) unless medically contraindicated and documented in the chart; AND
3. Objective physical examination demonstrating persistent radicular pain, dermatomal sensory deficit, positive Straight Leg Raise (SLR) test, or focal motor weakness.""",
    ),
    (
        "Section 2.2 — Acute Red-Flag Exceptions Bypassing 6-Week Conservative Therapy",
        """The 6-week conservative therapy prerequisite is WAIVED when attending clinician documentation confirms any of the following red-flag indications:
- Progressive motor deficit, foot drop, or cauda equina syndrome (saddle anesthesia, new bowel/bladder incontinence);
- Suspected spinal infection (epidural abscess, osteomyelitis, fever with elevated ESR/CRP);
- Known or suspected active malignancy with new severe axial back pain;
- Recent significant trauma or suspected vertebral compression fracture in osteoporotic patients.""",
    ),
    (
        "Section 3.0 — Prior Authorization, Urgent Retro-Auth & Contrast Justification (CO-197 / CO-50)",
        """CPT 72148, 72149, and 72158 require prior authorization (Loop 2300 REF*G1) for commercial outpatient imaging. However, under Policy 2026T0412B §3.2 and CMS-0057-F clinical turnaround alignment, retroactive authorization reconsideration MUST be evaluated on clinical merit when:
- Imaging was clinically urgent due to progressive neurological deficit or red-flag deterioration; OR
- A valid X12 278 certification request was submitted prior to DOS or contrast was added intra-procedurally (72148 -> 72158) for post-surgical scar vs. recurrent disc herniation differentiation (CPT 72158 requires documented prior lumbar surgery, suspected infection, or neoplasm).""",
    ),
]

SAMPLE_835_CONTENT = """ISA*00*          *00*          *ZZ*UHC87726       *ZZ*DCRCLINIC01    *261205*1430*^*00501*000004821*0*P*:~
GS*HP*UHC87726*DCRCLINIC01*20261205*1430*4821*X*005010X221A1~
ST*835*0001*005010X221A1~
BPR*I*0.00*C*ACH*CCP*01*091000019*DA*123456789*1512345678**01*021000021*DA*987654321*20261205~
TRN*1*20261205UHC99881*1512345678~
DTM*405*20261205~
N1*PR*UNITEDHEALTHCARE COMMERCIAL*XV*87726~
N1*PE*METRO SPINE AND DIAGNOSTIC INSTITUTE*XX*1234567893~
LX*1~
CLP*CLM-2026-88412*4*1850.00*0.00*0.00*CI*UHCICN992011*11*1~
NM1*QC*1*MARTINEZ*ELENA****MI*UHC994827102~
DTM*232*20261114~
SVC*HC:72148*1850.00*0.00**1~
DTM*472*20261114~
CAS*CO*197*1850.00~
LQ*HE*N704~
CLP*CLM-2026-88419*4*2640.00*0.00*0.00*CI*UHCICN992018*11*1~
NM1*QC*1*THOMPSON*MARCUS****MI*UHC773190442~
DTM*232*20261118~
SVC*HC:72158*2640.00*0.00**1~
DTM*472*20261118~
CAS*CO*50*2640.00~
LQ*HE*N115~
CLP*CLM-2026-88425*4*2120.00*0.00*0.00*CI*UHCICN992024*11*1~
NM1*QC*1*PATEL*PRIYA****MI*UHC551029384~
DTM*232*20261121~
SVC*HC:72149*2120.00*0.00**1~
DTM*472*20261121~
CAS*CO*16*2120.00~
LQ*HE*M76~
SE*29*0001~
GE*1*4821~
IEA*1*000004821~
"""


def _deterministic_fallback_embedding(text: str, dim: int = 1536) -> list[float]:
    """Deterministic unit-normalized fallback vector when seeding offline without OPENAI_API_KEY."""
    values: list[float] = []
    seed = text.encode("utf-8")
    counter = 0
    while len(values) < dim:
        digest = hashlib.sha256(seed + counter.to_bytes(4, "big")).digest()
        for i in range(0, len(digest), 2):
            if len(values) >= dim:
                break
            raw = int.from_bytes(digest[i : i + 2], "big")
            values.append((raw / 32767.5) - 1.0)
        counter += 1
    norm = math.sqrt(sum(v * v for v in values)) or 1.0
    return [v / norm for v in values]


def compute_seed_embeddings(texts: list[str]) -> list[list[float]]:
    api_key = os.getenv("OPENAI_API_KEY")
    if api_key:
        client = OpenAI(api_key=api_key, base_url=os.getenv("OPENAI_BASE_URL") or None)
        resp = client.embeddings.create(model=EMBEDDING_MODEL, input=texts)
        return [item.embedding for item in resp.data]
    print("[WARN] OPENAI_API_KEY not set — using deterministic fallback vectors for demo seed.")
    return [_deterministic_fallback_embedding(t) for t in texts]


def main() -> None:
    embed_inputs = [f"{heading}\n\n{body}" for heading, body in UHC_LUMBAR_MRI_CHUNKS]
    embeddings = compute_seed_embeddings(embed_inputs)

    policy_uuid, count = upsert_policy_with_chunks(
        payer_id="UHC_COMMERCIAL",
        policy_number="2026T0412B",
        policy_title="Lumbar Spine Magnetic Resonance Imaging (MRI) — Commercial Medical Policy",
        jurisdiction="NATIONAL",
        effective_date=date(2026, 1, 1),
        expiration_date=date(2026, 12, 31),
        source_url="https://www.uhcprovider.com/en/policies-protocols/commercial-policies/2026T0412B.html",
        chunks=UHC_LUMBAR_MRI_CHUNKS,
        document_cpt_codes=["72148", "72149", "72158"],
        embeddings=embeddings,
    )
    print(f"[SEED OK] Inserted UHC_COMMERCIAL Policy 2026T0412B ({policy_uuid}) with {count} chunks.")

    sample_path = Path(__file__).parent / "sample_denials_835.edi"
    sample_path.write_text(SAMPLE_835_CONTENT, encoding="utf-8")
    print(f"[SEED OK] Wrote 3-claim sample X12 835 file -> {sample_path}")


if __name__ == "__main__":
    main()
