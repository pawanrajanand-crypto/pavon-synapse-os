"""FastAPI Policy-Anchored AI Appeal Engine (PavON™ Denial Control Room OS)."""

from __future__ import annotations

import logging
import os
from contextlib import asynccontextmanager
from datetime import date
from typing import Literal

from dotenv import load_dotenv
from fastapi import Depends, FastAPI, HTTPException, Request, Response
from fastapi.middleware.cors import CORSMiddleware
from openai import AsyncOpenAI
from pydantic import BaseModel, Field

from appeals_log import router as appeals_log_router
from auth_rbac import AuthenticatedActor, require_role
from crypto_vault import get_crypto_posture_summary
from db import (
    close_db_pool,
    format_policy_context_xml,
    init_db_pool,
    search_policy_chunks_rrf,
)
from era_upload import router as era_upload_router
from pdf_export import router as pdf_export_router
from phi_middleware import PHISession

load_dotenv()

logger = logging.getLogger("dcr.appeals_service")
logging.basicConfig(level=os.getenv("LOG_LEVEL", "INFO"))

EMBEDDING_MODEL = os.getenv("OPENAI_EMBEDDING_MODEL", "text-embedding-3-small")
APPEAL_LLM_MODEL = os.getenv("OPENAI_APPEAL_MODEL", "gpt-4o-2024-08-06")

_openai_client: AsyncOpenAI | None = None


def get_openai_client() -> AsyncOpenAI:
    global _openai_client
    api_key = os.getenv("OPENAI_API_KEY")
    if not api_key:
        raise HTTPException(
            status_code=503,
            detail="OPENAI_API_KEY is not configured in the backend environment.",
        )
    if _openai_client is None:
        base_url = os.getenv("OPENAI_BASE_URL") or None
        _openai_client = AsyncOpenAI(api_key=api_key, base_url=base_url)
    return _openai_client


# =============================================================================
# Strict Pydantic Schemas (Input, Structured LLM Output, API Response)
# =============================================================================
class PolicyCriterionItem(BaseModel):
    criterion_id: str = Field(..., description="Short policy criterion reference, e.g. 2026T0412B-§2.1")
    policy_requirement: str = Field(..., description="Exact requirement quoted/paraphrased from <POLICY_CONTEXT>")
    clinical_evidence_found: str = Field(
        ..., description="Exact supporting fact found in <CLINICAL_NOTES>, or 'Not documented in supplied notes'"
    )
    status: Literal["MET", "PARTIAL", "MISSING"]


class StructuredAppealOutput(BaseModel):
    appeal_viable: bool
    llm_confidence_score: float = Field(..., ge=0.0, le=1.0)
    appeal_strategy: str = Field(..., min_length=3, max_length=240)
    policy_criteria_checklist: list[PolicyCriterionItem]
    missing_evidence_flags: list[str]
    appeal_letter_markdown: str


class GenerateAppealRequest(BaseModel):
    claim_id: str = Field(..., min_length=1)
    payer_id: str = Field(..., min_length=1)
    cpt_code: str = Field(..., min_length=4, max_length=10)
    date_of_service: date
    carc_code: str = Field(..., min_length=1)
    rarc_code: str | None = None
    icd10_codes: list[str] = Field(default_factory=list)
    jurisdiction: str = Field(default="NATIONAL")
    denial_reason: str = Field(..., min_length=1)
    clinical_notes: str = Field(..., min_length=1)
    # Optional structured PHI fields scrubbed strictly in RAM before LLM calls
    patient_name: str | None = None
    dob: str | None = None
    member_id: str | None = None
    mrn: str | None = None
    provider_name: str | None = None
    provider_npi: str | None = None
    billed_amount: float | None = None


class RetrievedPolicyExcerptResponse(BaseModel):
    chunk_id: int
    policy_number: str
    policy_title: str
    jurisdiction: str
    effective_date: str
    expiration_date: str
    section_heading: str
    rrf_score: float


class GenerateAppealResponse(BaseModel):
    claim_id: str
    payer_id: str
    cpt_code: str
    date_of_service: str
    carc_code: str
    rarc_code: str | None
    appeal_viable: bool
    llm_confidence_score: float
    hybrid_confidence_score: float
    criteria_met_ratio: float
    exact_policy_dos_match: bool
    appeal_strategy: str
    retrieved_policy_numbers: list[str]
    retrieved_excerpts: list[RetrievedPolicyExcerptResponse]
    policy_criteria_checklist: list[PolicyCriterionItem]
    missing_evidence_flags: list[str]
    appeal_letter_markdown: str
    phi_tokens_scrubbed: int


ZERO_HALLUCINATION_SYSTEM_PROMPT = """You are a Senior US Healthcare RCM Medical Appeals Specialist and Certified Clinical Documentation Integrity (CDI) Auditor.

STRICT ZERO-HALLUCINATION MANDATE:
1. You may ONLY cite payer policy numbers, effective dates, coverage criteria, and clinical thresholds explicitly present inside <POLICY_CONTEXT>. NEVER invent or guess a policy number, LCD ID, or threshold.
2. You may ONLY assert patient clinical facts, treatment durations, exam findings, and diagnostic history explicitly present inside <CLINICAL_NOTES> or <CLAIM_METADATA>. NEVER fabricate clinical findings or dates.
3. For every relevant coverage requirement in <POLICY_CONTEXT>, create a row in `policy_criteria_checklist` with:
   - `MET`: Explicitly satisfied by documented facts in <CLINICAL_NOTES>.
   - `PARTIAL`: Partially addressed in <CLINICAL_NOTES> (e.g., therapy started but duration unclear).
   - `MISSING`: Required by policy but NOT documented in <CLINICAL_NOTES>.
4. Every `MISSING` or critical `PARTIAL` requirement MUST be added as an actionable clinical query in `missing_evidence_flags` telling the provider exactly what documentation addendum is required before submission.
5. Keep all de-identified PHI placeholder tokens (e.g. [PATIENT_NAME_1], [CLAIM_ID_1], [MEMBER_ID_1]) EXACTLY intact in the drafted `appeal_letter_markdown` so the downstream middleware can re-hydrate them accurately.
6. If `<POLICY_CONTEXT>` is empty, set `appeal_viable` based conservatively on clinical documentation, flag `"No active payer policy matched for this payer/CPT/DOS in policy vector store"` inside `missing_evidence_flags`, and draft a general statutory reconsideration letter citing ERISA § 503 / CMS-0057-F without inventing payer policy numbers.
"""


def compute_hybrid_confidence(
    *,
    checklist: list[PolicyCriterionItem],
    exact_policy_dos_match: bool,
    llm_confidence_score: float,
) -> tuple[float, float]:
    """Deterministic Hybrid Confidence Score:
    - 50% criteria met ratio (MET=1.0, PARTIAL=0.5, MISSING=0.0)
    - 25% exact policy / DOS match
    - 25% LLM confidence score
    """
    if checklist:
        weights = {"MET": 1.0, "PARTIAL": 0.5, "MISSING": 0.0}
        criteria_ratio = sum(weights.get(item.status, 0.0) for item in checklist) / len(checklist)
    else:
        criteria_ratio = 0.0

    policy_match_component = 1.0 if exact_policy_dos_match else 0.0
    clamped_llm = max(0.0, min(1.0, float(llm_confidence_score)))

    hybrid = (0.50 * criteria_ratio) + (0.25 * policy_match_component) + (0.25 * clamped_llm)
    return round(hybrid, 3), round(criteria_ratio, 3)


@asynccontextmanager
async def lifespan(_app: FastAPI):
    await init_db_pool()
    logger.info("PostgreSQL pgvector AsyncConnectionPool initialized.")
    try:
        yield
    finally:
        await close_db_pool()
        logger.info("PostgreSQL pgvector AsyncConnectionPool closed.")


app = FastAPI(
    title="PavON™ Denial Control Room — Policy-Anchored AI Appeal Engine",
    version="1.0.0",
    lifespan=lifespan,
)

allowed_origins = [
    origin.strip()
    for origin in os.getenv(
        "CORS_ORIGINS",
        "http://localhost:3000,http://localhost:3001,http://localhost:5173,http://127.0.0.1:3001",
    ).split(",")
    if origin.strip()
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.middleware("http")
async def add_no_store_phi_headers(request: Request, call_next):
    """Prevent proxy, CDN, or browser caching of any clinical or appeal API response."""
    response: Response = await call_next(request)
    if request.url.path.startswith("/api/"):
        response.headers["Cache-Control"] = "no-store, no-cache, must-revalidate, private"
        response.headers["Pragma"] = "no-cache"
        response.headers["X-Content-Type-Options"] = "nosniff"
    return response

app.include_router(pdf_export_router)
app.include_router(era_upload_router)
app.include_router(appeals_log_router)


@app.get("/health")
async def health_check() -> dict[str, str]:
    return {"status": "ok", "service": "dcr-policy-anchored-appeals"}


@app.get("/api/v1/security/crypto-status")
async def crypto_status() -> dict[str, object]:
    """Expose non-secret cryptographic posture for audit verification."""
    return {
        "ok": True,
        "vault": get_crypto_posture_summary(),
        "auth_enforcement": os.getenv("DCR_AUTH_REQUIRED", "auto"),
    }


@app.post("/api/v1/appeals/generate", response_model=GenerateAppealResponse)
async def generate_policy_anchored_appeal(
    req: GenerateAppealRequest,
    _actor: AuthenticatedActor = Depends(require_role("reviewer")),
) -> GenerateAppealResponse:
    phi = PHISession()
    try:
        # 1. Request-scoped PHI de-identification (strictly in RAM, never logged)
        # Includes date_of_service so exact calendar dates never leave the enclave to OpenAI
        dos_iso = req.date_of_service.isoformat()
        phi.register_known_identifiers(
            patient_name=req.patient_name,
            dob=req.dob,
            member_id=req.member_id,
            mrn=req.mrn,
            claim_id=req.claim_id,
            date_of_service=dos_iso,
        )

        scrubbed_claim_id = phi.scrub_text(req.claim_id)
        scrubbed_dos = phi.scrub_text(dos_iso)
        scrubbed_denial_reason = phi.scrub_text(req.denial_reason)
        scrubbed_clinical_notes = phi.scrub_text(req.clinical_notes)
        redaction_count = phi.redaction_count

        # 2. Build de-identified retrieval query & compute 1536-dim embedding
        icd_str = ", ".join(req.icd10_codes) if req.icd10_codes else "Not specified"
        retrieval_query = (
            f"Payer: {req.payer_id} | CPT: {req.cpt_code} | CARC: {req.carc_code} | "
            f"ICD-10: {icd_str} | Denial: {scrubbed_denial_reason} | "
            f"Clinical: {scrubbed_clinical_notes[:1200]}"
        )
        lexical_query = f"{req.cpt_code} {req.carc_code} {icd_str} {scrubbed_denial_reason}"

        client = get_openai_client()
        emb_resp = await client.embeddings.create(
            model=EMBEDDING_MODEL,
            input=retrieval_query,
        )
        query_embedding = emb_resp.data[0].embedding

        # 3. Filtered Hybrid RRF (k=60) search inside pgvector transaction
        chunks = await search_policy_chunks_rrf(
            payer_id=req.payer_id,
            cpt_code=req.cpt_code,
            dos=req.date_of_service,
            jurisdiction=req.jurisdiction,
            query_embedding=query_embedding,
            lexical_query=lexical_query,
            top_k=8,
        )
        policy_context_xml = format_policy_context_xml(chunks)
        exact_policy_dos_match = len(chunks) > 0
        retrieved_policy_numbers = sorted({c.policy_number for c in chunks})

        # 4. Grounded Structured Output LLM Call
        user_prompt = f"""{policy_context_xml}

<CLAIM_METADATA>
Claim ID: {scrubbed_claim_id}
Payer ID: {req.payer_id}
Jurisdiction: {req.jurisdiction}
CPT Code: {req.cpt_code}
Date of Service: {scrubbed_dos}
CARC Code: {req.carc_code}
RARC Code: {req.rarc_code or 'None'}
ICD-10 Diagnoses: {icd_str}
Denial Reason: {scrubbed_denial_reason}
Provider: {req.provider_name or 'Attending Physician'} (NPI: {req.provider_npi or 'On File'})
Billed Amount: {f'${req.billed_amount:,.2f}' if req.billed_amount is not None else 'Contracted Allowable'}
</CLAIM_METADATA>

<CLINICAL_NOTES>
{scrubbed_clinical_notes}
</CLINICAL_NOTES>

Evaluate each requirement in <POLICY_CONTEXT> against <CLINICAL_NOTES>, flag any undocumented requirements in `missing_evidence_flags`, and draft a formal medical-necessity / administrative appeal letter in clean Markdown citing ONLY policies present in <POLICY_CONTEXT> and facts present in <CLINICAL_NOTES>."""

        completion = await client.beta.chat.completions.parse(
            model=APPEAL_LLM_MODEL,
            temperature=0.1,
            messages=[
                {"role": "system", "content": ZERO_HALLUCINATION_SYSTEM_PROMPT},
                {"role": "user", "content": user_prompt},
            ],
            response_format=StructuredAppealOutput,
        )

        parsed = completion.choices[0].message.parsed
        if parsed is None:
            raise HTTPException(
                status_code=502,
                detail="LLM did not return a valid structured appeal payload.",
            )

        # 5. Deterministic Hybrid Confidence Score
        hybrid_score, criteria_ratio = compute_hybrid_confidence(
            checklist=parsed.policy_criteria_checklist,
            exact_policy_dos_match=exact_policy_dos_match,
            llm_confidence_score=parsed.llm_confidence_score,
        )

        # 6. Re-hydrate PHI tokens back into structured output before returning
        rehydrated_dict = phi.rehydrate_structure(parsed.model_dump())
        rehydrated = StructuredAppealOutput.model_validate(rehydrated_dict)

        return GenerateAppealResponse(
            claim_id=req.claim_id,
            payer_id=req.payer_id.strip().upper(),
            cpt_code=req.cpt_code.strip().upper(),
            date_of_service=req.date_of_service.isoformat(),
            carc_code=req.carc_code.strip().upper(),
            rarc_code=req.rarc_code,
            appeal_viable=rehydrated.appeal_viable,
            llm_confidence_score=round(rehydrated.llm_confidence_score, 3),
            hybrid_confidence_score=hybrid_score,
            criteria_met_ratio=criteria_ratio,
            exact_policy_dos_match=exact_policy_dos_match,
            appeal_strategy=rehydrated.appeal_strategy,
            retrieved_policy_numbers=retrieved_policy_numbers,
            retrieved_excerpts=[
                RetrievedPolicyExcerptResponse(
                    chunk_id=c.chunk_id,
                    policy_number=c.policy_number,
                    policy_title=c.policy_title,
                    jurisdiction=c.jurisdiction,
                    effective_date=c.effective_date.isoformat(),
                    expiration_date=c.expiration_date.isoformat(),
                    section_heading=c.section_heading,
                    rrf_score=round(c.rrf_score, 5),
                )
                for c in chunks
            ],
            policy_criteria_checklist=rehydrated.policy_criteria_checklist,
            missing_evidence_flags=rehydrated.missing_evidence_flags,
            appeal_letter_markdown=rehydrated.appeal_letter_markdown,
            phi_tokens_scrubbed=redaction_count,
        )
    finally:
        # Always clear PHI map immediately upon exit
        phi.clear()
