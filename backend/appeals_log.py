"""FastAPI Router for Saved Appeals Workflow Log — AES-256-GCM Encrypted at Rest + RBAC."""

from __future__ import annotations

import json
from datetime import date, datetime
from typing import Any, Literal
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import BaseModel, Field

from auth_rbac import AuthenticatedActor, ROLE_RANK, require_role
from crypto_vault import (
    KEY_VERSION,
    build_aad,
    compute_record_hmac,
    decrypt_field,
    decrypt_json_payload,
    encrypt_field,
    encrypt_json_payload,
    verify_record_hmac,
)
from db import get_db_pool

router = APIRouter(prefix="/api/v1/appeals", tags=["Appeals Log"])

AppealStatus = Literal["Draft", "Approved", "Submitted"]


class SaveAppealLogRequest(BaseModel):
    claim_id: str = Field(..., min_length=1)
    payer_id: str = Field(..., min_length=1)
    cpt_code: str = Field(..., min_length=1)
    date_of_service: date
    carc_code: str = Field(..., min_length=1)
    status: AppealStatus = "Draft"
    appeal_strategy: str = ""
    hybrid_confidence_score: float = Field(default=0.0, ge=0.0, le=1.0)
    retrieved_policy_numbers: list[str] = Field(default_factory=list)
    policy_criteria_checklist: list[dict[str, Any]] = Field(default_factory=list)
    missing_evidence_flags: list[str] = Field(default_factory=list)
    appeal_letter_markdown: str = ""
    reviewer_notes: str = ""


class UpdateAppealStatusRequest(BaseModel):
    status: AppealStatus
    reviewer_notes: str | None = None


class AppealLogRecord(BaseModel):
    appeal_id: str
    claim_id: str
    payer_id: str
    cpt_code: str
    date_of_service: str
    carc_code: str
    status: AppealStatus
    appeal_strategy: str
    hybrid_confidence_score: float
    retrieved_policy_numbers: list[str]
    policy_criteria_checklist: list[dict[str, Any]]
    missing_evidence_flags: list[str]
    appeal_letter_markdown: str
    reviewer_notes: str
    encryption_key_version: str = KEY_VERSION
    record_hmac: str = ""
    integrity_verified: bool = True
    audit_actor: str = "system"
    submitted_at: str | None
    created_at: str
    updated_at: str


def _row_to_record(row: dict[str, Any]) -> AppealLogRecord:
    def _iso(val: Any) -> str | None:
        if val is None:
            return None
        if isinstance(val, (datetime, date)):
            return val.isoformat()
        return str(val)

    claim_id = str(row["claim_id"])
    payer_id = str(row["payer_id"])
    cpt_code = str(row["cpt_code"])
    carc_code = str(row["carc_code"])
    status = row["status"]
    aad = build_aad(claim_id, payer_id, cpt_code)

    letter_plain = decrypt_field(str(row["appeal_letter_markdown"] or ""), aad=aad)
    notes_plain = decrypt_field(str(row["reviewer_notes"] or ""), aad=aad)
    checklist_plain = decrypt_json_payload(row["policy_criteria_checklist"], aad=aad, default=[])
    flags_plain = decrypt_json_payload(row["missing_evidence_flags"], aad=aad, default=[])

    stored_hmac = str(row.get("record_hmac") or "")
    integrity_ok = (
        verify_record_hmac(
            stored_hmac,
            claim_id=claim_id,
            payer_id=payer_id,
            cpt_code=cpt_code,
            carc_code=carc_code,
            status=status,
            letter_plaintext=letter_plain,
            reviewer_notes=notes_plain,
        )
        if stored_hmac
        else False
    )

    return AppealLogRecord(
        appeal_id=str(row["appeal_id"]),
        claim_id=claim_id,
        payer_id=payer_id,
        cpt_code=cpt_code,
        date_of_service=_iso(row["date_of_service"]) or "",
        carc_code=carc_code,
        status=status,
        appeal_strategy=str(row["appeal_strategy"] or ""),
        hybrid_confidence_score=float(row["hybrid_confidence_score"]),
        retrieved_policy_numbers=list(row["retrieved_policy_numbers"] or []),
        policy_criteria_checklist=list(checklist_plain or []),
        missing_evidence_flags=list(flags_plain or []),
        appeal_letter_markdown=letter_plain,
        reviewer_notes=notes_plain,
        encryption_key_version=str(row.get("encryption_key_version") or KEY_VERSION),
        record_hmac=stored_hmac,
        integrity_verified=integrity_ok,
        audit_actor=str(row.get("audit_actor") or "system"),
        submitted_at=_iso(row["submitted_at"]),
        created_at=_iso(row["created_at"]) or "",
        updated_at=_iso(row["updated_at"]) or "",
    )


_UPSERT_APPEAL_SQL = """
INSERT INTO appeals_log (
    claim_id,
    payer_id,
    cpt_code,
    date_of_service,
    carc_code,
    status,
    appeal_strategy,
    hybrid_confidence_score,
    retrieved_policy_numbers,
    policy_criteria_checklist,
    missing_evidence_flags,
    appeal_letter_markdown,
    reviewer_notes,
    encryption_key_version,
    record_hmac,
    audit_actor,
    submitted_at
)
VALUES (
    %(claim_id)s,
    %(payer_id)s,
    %(cpt_code)s,
    %(date_of_service)s,
    %(carc_code)s,
    %(status)s,
    %(appeal_strategy)s,
    %(hybrid_confidence_score)s,
    %(retrieved_policy_numbers)s,
    %(policy_criteria_checklist)s::jsonb,
    %(missing_evidence_flags)s::jsonb,
    %(appeal_letter_markdown)s,
    %(reviewer_notes)s,
    %(encryption_key_version)s,
    %(record_hmac)s,
    %(audit_actor)s,
    CASE WHEN %(status)s = 'Submitted' THEN NOW() ELSE NULL END
)
ON CONFLICT (claim_id, cpt_code, carc_code) DO UPDATE SET
    payer_id = EXCLUDED.payer_id,
    date_of_service = EXCLUDED.date_of_service,
    status = EXCLUDED.status,
    appeal_strategy = EXCLUDED.appeal_strategy,
    hybrid_confidence_score = EXCLUDED.hybrid_confidence_score,
    retrieved_policy_numbers = EXCLUDED.retrieved_policy_numbers,
    policy_criteria_checklist = EXCLUDED.policy_criteria_checklist,
    missing_evidence_flags = EXCLUDED.missing_evidence_flags,
    appeal_letter_markdown = EXCLUDED.appeal_letter_markdown,
    reviewer_notes = EXCLUDED.reviewer_notes,
    encryption_key_version = EXCLUDED.encryption_key_version,
    record_hmac = EXCLUDED.record_hmac,
    audit_actor = EXCLUDED.audit_actor,
    submitted_at = CASE
        WHEN EXCLUDED.status = 'Submitted' THEN COALESCE(appeals_log.submitted_at, NOW())
        ELSE appeals_log.submitted_at
    END,
    updated_at = NOW()
RETURNING *;
"""


@router.post("/log", response_model=AppealLogRecord)
async def upsert_appeal_log(
    req: SaveAppealLogRequest,
    actor: AuthenticatedActor = Depends(require_role("reviewer")),
) -> AppealLogRecord:
    # Enforce supervisor-level sign-off before Approved or Submitted commits
    if req.status in ("Approved", "Submitted") and ROLE_RANK.get(actor.role, 0) < ROLE_RANK["supervisor"]:
        raise HTTPException(
            status_code=403,
            detail="Supervisor or Admin RBAC sign-off is required to Approve or Submit an appeal.",
        )

    claim_id = req.claim_id.strip()
    payer_id = req.payer_id.strip().upper()
    cpt_code = req.cpt_code.strip().upper()
    carc_code = req.carc_code.strip().upper()
    aad = build_aad(claim_id, payer_id, cpt_code)

    enc_letter = encrypt_field(req.appeal_letter_markdown, aad=aad)
    enc_notes = encrypt_field(req.reviewer_notes, aad=aad)
    enc_checklist = encrypt_json_payload(req.policy_criteria_checklist, aad=aad)
    enc_flags = encrypt_json_payload(req.missing_evidence_flags, aad=aad)
    record_hmac = compute_record_hmac(
        claim_id=claim_id,
        payer_id=payer_id,
        cpt_code=cpt_code,
        carc_code=carc_code,
        status=req.status,
        letter_plaintext=req.appeal_letter_markdown,
        reviewer_notes=req.reviewer_notes,
    )

    pool = get_db_pool()
    async with pool.connection() as conn:
        async with conn.transaction():
            async with conn.cursor() as cur:
                await cur.execute(
                    _UPSERT_APPEAL_SQL,
                    {
                        "claim_id": claim_id,
                        "payer_id": payer_id,
                        "cpt_code": cpt_code,
                        "date_of_service": req.date_of_service,
                        "carc_code": carc_code,
                        "status": req.status,
                        "appeal_strategy": req.appeal_strategy,
                        "hybrid_confidence_score": round(req.hybrid_confidence_score, 3),
                        "retrieved_policy_numbers": req.retrieved_policy_numbers,
                        "policy_criteria_checklist": json.dumps(enc_checklist),
                        "missing_evidence_flags": json.dumps(enc_flags),
                        "appeal_letter_markdown": enc_letter,
                        "reviewer_notes": enc_notes,
                        "encryption_key_version": KEY_VERSION,
                        "record_hmac": record_hmac,
                        "audit_actor": f"{actor.role}:{actor.actor_id}",
                    },
                )
                row = await cur.fetchone()

    if row is None:
        raise HTTPException(status_code=500, detail="Failed to persist encrypted appeal log.")
    return _row_to_record(row)


@router.get("/log", response_model=list[AppealLogRecord])
async def list_appeals_log(
    status: AppealStatus | None = Query(default=None),
    limit: int = Query(default=100, ge=1, le=500),
    _actor: AuthenticatedActor = Depends(require_role("viewer")),
) -> list[AppealLogRecord]:
    pool = get_db_pool()
    async with pool.connection() as conn:
        async with conn.cursor() as cur:
            if status:
                await cur.execute(
                    """
                    SELECT * FROM appeals_log
                    WHERE status = %(status)s
                    ORDER BY updated_at DESC
                    LIMIT %(limit)s;
                    """,
                    {"status": status, "limit": limit},
                )
            else:
                await cur.execute(
                    """
                    SELECT * FROM appeals_log
                    ORDER BY updated_at DESC
                    LIMIT %(limit)s;
                    """,
                    {"limit": limit},
                )
            rows = await cur.fetchall()
    return [_row_to_record(row) for row in rows]


@router.patch("/log/{appeal_id}/status", response_model=AppealLogRecord)
async def patch_appeal_status(
    appeal_id: UUID,
    req: UpdateAppealStatusRequest,
    actor: AuthenticatedActor = Depends(require_role("supervisor")),
) -> AppealLogRecord:
    pool = get_db_pool()
    async with pool.connection() as conn:
        async with conn.transaction():
            async with conn.cursor() as cur:
                await cur.execute(
                    "SELECT * FROM appeals_log WHERE appeal_id = %(appeal_id)s FOR UPDATE;",
                    {"appeal_id": str(appeal_id)},
                )
                existing = await cur.fetchone()
                if existing is None:
                    raise HTTPException(status_code=404, detail=f"Appeal {appeal_id} not found.")

                aad = build_aad(
                    str(existing["claim_id"]),
                    str(existing["payer_id"]),
                    str(existing["cpt_code"]),
                )
                letter_plain = decrypt_field(str(existing["appeal_letter_markdown"] or ""), aad=aad)
                notes_plain = (
                    req.reviewer_notes
                    if req.reviewer_notes is not None
                    else decrypt_field(str(existing["reviewer_notes"] or ""), aad=aad)
                )
                enc_notes = encrypt_field(notes_plain, aad=aad)
                new_hmac = compute_record_hmac(
                    claim_id=str(existing["claim_id"]),
                    payer_id=str(existing["payer_id"]),
                    cpt_code=str(existing["cpt_code"]),
                    carc_code=str(existing["carc_code"]),
                    status=req.status,
                    letter_plaintext=letter_plain,
                    reviewer_notes=notes_plain,
                )

                await cur.execute(
                    """
                    UPDATE appeals_log
                    SET
                        status = %(status)s,
                        reviewer_notes = %(reviewer_notes)s,
                        record_hmac = %(record_hmac)s,
                        audit_actor = %(audit_actor)s,
                        submitted_at = CASE
                            WHEN %(status)s = 'Submitted' THEN COALESCE(submitted_at, NOW())
                            ELSE submitted_at
                        END,
                        updated_at = NOW()
                    WHERE appeal_id = %(appeal_id)s
                    RETURNING *;
                    """,
                    {
                        "appeal_id": str(appeal_id),
                        "status": req.status,
                        "reviewer_notes": enc_notes,
                        "record_hmac": new_hmac,
                        "audit_actor": f"{actor.role}:{actor.actor_id}",
                    },
                )
                row = await cur.fetchone()

    if row is None:
        raise HTTPException(status_code=404, detail=f"Appeal {appeal_id} not found.")
    return _row_to_record(row)
