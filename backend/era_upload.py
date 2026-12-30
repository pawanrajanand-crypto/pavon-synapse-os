"""FastAPI Router for X12 835 ERA File Upload & Actionable Denial Queue Extraction."""

from __future__ import annotations

from fastapi import APIRouter, Depends, File, HTTPException, UploadFile
from pydantic import BaseModel

from auth_rbac import AuthenticatedActor, require_role
from parse_835_to_appeals import parse_835_to_denial_queue

router = APIRouter(prefix="/api/v1/835", tags=["X12 835 ERA Parsing"])

MAX_835_UPLOAD_BYTES = 10 * 1024 * 1024  # 10 MB per X12 835 batch file


class ParsedDenialClaim(BaseModel):
    claim_id: str
    payer_id: str
    payer_name: str
    cpt_code: str
    date_of_service: str
    carc_code: str
    rarc_code: str | None = None
    denied_amount: float
    billed_amount: float
    paid_amount: float
    claim_status_code: str
    jurisdiction: str = "NATIONAL"
    icd10_codes: list[str] = []
    denial_reason: str
    patient_name: str | None = None
    member_id: str | None = None


class Parse835Response(BaseModel):
    ok: bool = True
    filename: str
    denied_count: int
    total_denied_dollars: float
    denials: list[ParsedDenialClaim]


@router.post("/parse", response_model=Parse835Response)
async def upload_and_parse_835(
    file: UploadFile = File(...),
    _actor: AuthenticatedActor = Depends(require_role("reviewer")),
) -> Parse835Response:
    if not file.filename:
        raise HTTPException(status_code=400, detail="Missing uploaded X12 835 file.")

    raw_bytes = await file.read()
    if not raw_bytes:
        raise HTTPException(status_code=400, detail="Uploaded 835 file is empty.")
    if len(raw_bytes) > MAX_835_UPLOAD_BYTES:
        raise HTTPException(status_code=413, detail="Uploaded 835 file exceeds the 10 MB limit.")

    try:
        raw_text = raw_bytes.decode("utf-8")
    except UnicodeDecodeError:
        raw_text = raw_bytes.decode("latin-1", errors="ignore")

    if "CLP*" not in raw_text and "ST*835" not in raw_text:
        raise HTTPException(
            status_code=400,
            detail="File does not appear to contain valid ANSI X12 835 (ST*835 / CLP*) segments.",
        )

    items = parse_835_to_denial_queue(raw_text)
    validated = [ParsedDenialClaim.model_validate(item) for item in items]
    total_denied = round(sum(d.denied_amount for d in validated), 2)

    return Parse835Response(
        ok=True,
        filename=file.filename,
        denied_count=len(validated),
        total_denied_dollars=total_denied,
        denials=validated,
    )
