"""PDF Appeal Packet Generator & Attachment Merger (WeasyPrint + Jinja2 + pypdf)."""

from __future__ import annotations

import html
import io
import json
from datetime import datetime, timezone
from typing import Any, Literal

import markdown as md
from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile
from fastapi.responses import Response
from jinja2 import Environment, BaseLoader, select_autoescape
from pydantic import BaseModel, Field, ValidationError
from pypdf import PdfReader, PdfWriter
from starlette.concurrency import run_in_threadpool
from weasyprint import HTML

from auth_rbac import AuthenticatedActor, require_role

router = APIRouter(prefix="/api/v1/appeals", tags=["Appeals PDF Export"])

MAX_UPLOAD_PDF_BYTES = 20 * 1024 * 1024  # 20 MB per attachment


def _deny_external_url_fetcher(url: str, *_args: Any, **_kwargs: Any) -> dict[str, Any]:
    """Block all file://, http://, and https:// fetches inside WeasyPrint (SSRF / LFI protection)."""
    raise ValueError(f"External and local file URL fetching is disabled in PDF rendering: {url}")


class ExportCriterionItem(BaseModel):
    criterion_id: str = ""
    policy_requirement: str = ""
    clinical_evidence_found: str = ""
    status: Literal["MET", "PARTIAL", "MISSING"] = "MISSING"


class ExportPacketPayload(BaseModel):
    claim_id: str = Field(..., min_length=1)
    payer_id: str = Field(..., min_length=1)
    cpt_code: str = Field(..., min_length=1)
    date_of_service: str = Field(..., min_length=1)
    carc_code: str = Field(..., min_length=1)
    rarc_code: str | None = None
    appeal_viable: bool = True
    hybrid_confidence_score: float = Field(default=0.0, ge=0.0, le=1.0)
    appeal_strategy: str = ""
    retrieved_policy_numbers: list[str] = Field(default_factory=list)
    policy_criteria_checklist: list[ExportCriterionItem] = Field(default_factory=list)
    missing_evidence_flags: list[str] = Field(default_factory=list)
    appeal_letter_markdown: str = ""
    reviewer_notes: str = ""


_PACKET_HTML_TEMPLATE = """<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>Appeal Packet — {{ claim_id }}</title>
  <style>
    @page {
      size: letter;
      margin: 0.72in 0.75in 0.8in 0.75in;
      @bottom-left {
        content: "PavON Denial Control Room OS · Policy-Anchored Appeal Packet";
        font-family: "DejaVu Sans", Arial, sans-serif;
        font-size: 8pt;
        color: #64748b;
      }
      @bottom-right {
        content: "Page " counter(page) " of " counter(pages);
        font-family: "DejaVu Sans", Arial, sans-serif;
        font-size: 8pt;
        color: #64748b;
      }
    }
    body {
      font-family: "DejaVu Sans", Arial, Helvetica, sans-serif;
      color: #0f172a;
      font-size: 9.8pt;
      line-height: 1.5;
      margin: 0;
    }
    .header-band {
      border-bottom: 2px solid #0f172a;
      padding-bottom: 10px;
      margin-bottom: 16px;
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
    }
    .brand {
      font-size: 13pt;
      font-weight: 800;
      letter-spacing: 0.06em;
      color: #0f172a;
    }
    .sub-brand {
      font-size: 8pt;
      color: #475569;
      margin-top: 2px;
    }
    .meta-grid {
      width: 100%;
      border-collapse: collapse;
      margin-bottom: 16px;
      background: #f8fafc;
      border: 1px solid #cbd5e1;
    }
    .meta-grid td {
      padding: 6px 10px;
      border: 1px solid #e2e8f0;
      font-size: 8.8pt;
    }
    .meta-label {
      font-weight: 700;
      color: #334155;
      text-transform: uppercase;
      font-size: 7.5pt;
      letter-spacing: 0.05em;
    }
    .letter-body h1, .letter-body h2, .letter-body h3 {
      color: #0f172a;
      margin-top: 12px;
      margin-bottom: 6px;
    }
    .letter-body h1 { font-size: 13pt; }
    .letter-body h2 { font-size: 11pt; }
    .letter-body p { margin: 0 0 8px 0; }
    .letter-body ul, .letter-body ol { margin: 4px 0 10px 18px; }
    .page-break {
      page-break-before: always;
    }
    .kpi-row {
      width: 100%;
      border-collapse: separate;
      border-spacing: 8px 0;
      margin: 0 -8px 14px -8px;
    }
    .kpi-cell {
      background: #f8fafc;
      border: 1px solid #cbd5e1;
      border-radius: 6px;
      padding: 8px 10px;
      width: 33.3%;
    }
    .kpi-value {
      font-size: 12.5pt;
      font-weight: 800;
      color: #0f172a;
      margin-top: 2px;
    }
    .alert-box {
      background: #fef2f2;
      border: 1px solid #fca5a5;
      border-left: 4px solid #dc2626;
      padding: 10px 12px;
      margin-bottom: 14px;
      border-radius: 4px;
    }
    .alert-title {
      color: #991b1b;
      font-weight: 700;
      font-size: 9pt;
      margin-bottom: 4px;
    }
    .alert-box ul {
      margin: 0;
      padding-left: 16px;
      color: #7f1d1d;
      font-size: 8.6pt;
    }
    table.matrix {
      width: 100%;
      border-collapse: collapse;
      font-size: 8.6pt;
    }
    table.matrix th {
      background: #0f172a;
      color: #ffffff;
      text-align: left;
      padding: 7px 8px;
      font-size: 8pt;
      letter-spacing: 0.04em;
      text-transform: uppercase;
    }
    table.matrix td {
      padding: 7px 8px;
      border: 1px solid #cbd5e1;
      vertical-align: top;
    }
    .badge {
      display: inline-block;
      padding: 2px 7px;
      border-radius: 999px;
      font-size: 7.5pt;
      font-weight: 700;
      letter-spacing: 0.04em;
    }
    .badge-MET {
      background: #dcfce7;
      color: #166534;
      border: 1px solid #86efac;
    }
    .badge-PARTIAL {
      background: #fef3c7;
      color: #92400e;
      border: 1px solid #fcd34d;
    }
    .badge-MISSING {
      background: #fee2e2;
      color: #991b1b;
      border: 1px solid #fca5a5;
    }
    .notes-box {
      margin-top: 14px;
      padding: 9px 12px;
      background: #f1f5f9;
      border: 1px solid #cbd5e1;
      font-size: 8.5pt;
    }
  </style>
</head>
<body>
  <!-- PAGE 1: Formal Policy-Anchored Appeal Letter -->
  <div class="header-band">
    <div>
      <div class="brand">DENIAL CONTROL ROOM OS</div>
      <div class="sub-brand">Formal Policy-Anchored Claim Reconsideration &amp; Appeal Letter</div>
    </div>
    <div style="text-align: right; font-size: 8.5pt; color: #334155;">
      <div><strong>Generated:</strong> {{ generated_date }}</div>
      <div><strong>Policies Cited:</strong> {{ policies_joined }}</div>
    </div>
  </div>

  <table class="meta-grid">
    <tr>
      <td><div class="meta-label">Claim ID</div>{{ claim_id }}</td>
      <td><div class="meta-label">Payer ID</div>{{ payer_id }}</td>
      <td><div class="meta-label">CPT / HCPCS</div>{{ cpt_code }}</td>
    </tr>
    <tr>
      <td><div class="meta-label">Date of Service</div>{{ date_of_service }}</td>
      <td><div class="meta-label">Denial Code (CARC / RARC)</div>{{ carc_code }}{% if rarc_code %} / {{ rarc_code }}{% endif %}</td>
      <td><div class="meta-label">Hybrid Confidence</div>{{ hybrid_pct }}% ({{ "VIABLE" if appeal_viable else "NEEDS EVIDENCE" }})</td>
    </tr>
  </table>

  <div class="letter-body">
    {{ letter_html | safe }}
  </div>

  <!-- PAGE 2: Appendix A — Policy Criteria & Clinical Evidence Matrix -->
  <div class="page-break"></div>

  <div class="header-band">
    <div>
      <div class="brand">APPENDIX A · POLICY CRITERIA MATRIX</div>
      <div class="sub-brand">Deterministic Policy-to-Chart Evidence Verification · Claim {{ claim_id }}</div>
    </div>
    <div style="text-align: right; font-size: 8.5pt; color: #334155;">
      <div><strong>Payer:</strong> {{ payer_id }}</div>
      <div><strong>CPT:</strong> {{ cpt_code }} · <strong>DOS:</strong> {{ date_of_service }}</div>
    </div>
  </div>

  <table class="kpi-row">
    <tr>
      <td class="kpi-cell">
        <div class="meta-label">Hybrid Confidence Score</div>
        <div class="kpi-value">{{ hybrid_pct }}%</div>
      </td>
      <td class="kpi-cell">
        <div class="meta-label">Appeal Viability</div>
        <div class="kpi-value">{{ "YES — VIABLE" if appeal_viable else "NO — HOLD FOR ADDENDUM" }}</div>
      </td>
      <td class="kpi-cell">
        <div class="meta-label">Recommended Strategy</div>
        <div class="kpi-value" style="font-size: 9.5pt;">{{ appeal_strategy or "Policy-Anchored Reconsideration" }}</div>
      </td>
    </tr>
  </table>

  {% if missing_evidence_flags %}
  <div class="alert-box">
    <div class="alert-title">Missing Clinical Evidence Flags — Reviewer Action Recommended Prior to Payer Submission</div>
    <ul>
      {% for flag in missing_evidence_flags %}
      <li>{{ flag }}</li>
      {% endfor %}
    </ul>
  </div>
  {% endif %}

  <table class="matrix">
    <thead>
      <tr>
        <th style="width: 15%;">Criterion ID</th>
        <th style="width: 34%;">Payer Policy Requirement</th>
        <th style="width: 37%;">Clinical Evidence Found in Chart</th>
        <th style="width: 14%;">Status</th>
      </tr>
    </thead>
    <tbody>
      {% for row in policy_criteria_checklist %}
      <tr>
        <td><strong>{{ row.criterion_id }}</strong></td>
        <td>{{ row.policy_requirement }}</td>
        <td>{{ row.clinical_evidence_found }}</td>
        <td><span class="badge badge-{{ row.status }}">{{ row.status }}</span></td>
      </tr>
      {% else %}
      <tr>
        <td colspan="4" style="text-align: center; color: #64748b;">No policy criteria checklist items provided.</td>
      </tr>
      {% endfor %}
    </tbody>
  </table>

  {% if reviewer_notes %}
  <div class="notes-box">
    <strong>Reviewer Attestation Notes:</strong> {{ reviewer_notes }}
  </div>
  {% endif %}
</body>
</html>
"""

_jinja_env = Environment(
    loader=BaseLoader(),
    autoescape=select_autoescape(["html", "xml"]),
)


def _validate_pdf_bytes(raw_bytes: bytes, label: str) -> PdfReader:
    """Validate %PDF- magic header and reject encrypted or corrupt PDFs with HTTP 400."""
    if not raw_bytes or not raw_bytes.startswith(b"%PDF-"):
        raise HTTPException(
            status_code=400,
            detail=f"{label} is not a valid PDF file (missing %PDF- magic header).",
        )
    try:
        reader = PdfReader(io.BytesIO(raw_bytes))
    except Exception as exc:
        raise HTTPException(
            status_code=400,
            detail=f"{label} could not be parsed as a valid PDF: {exc}",
        ) from exc

    if reader.is_encrypted:
        raise HTTPException(
            status_code=400,
            detail=f"{label} is password-protected / encrypted. Upload an unencrypted PDF.",
        )
    return reader


def _build_merged_packet_sync(
    payload: ExportPacketPayload,
    eob_bytes: bytes | None,
    chart_bytes: bytes | None,
) -> bytes:
    """Render Cover Letter + Appendix A with WeasyPrint and merge attachments with bookmarks."""
    # Escape raw HTML before Markdown conversion to prevent HTML/script/SSRF injection into WeasyPrint
    safe_markdown = html.escape(payload.appeal_letter_markdown or "")
    letter_html = md.markdown(
        safe_markdown,
        extensions=["extra", "sane_lists", "nl2br"],
    )
    template = _jinja_env.from_string(_PACKET_HTML_TEMPLATE)
    rendered_html = template.render(
        claim_id=payload.claim_id,
        payer_id=payload.payer_id,
        cpt_code=payload.cpt_code,
        date_of_service=payload.date_of_service,
        carc_code=payload.carc_code,
        rarc_code=payload.rarc_code,
        appeal_viable=payload.appeal_viable,
        hybrid_pct=round(payload.hybrid_confidence_score * 100, 1),
        appeal_strategy=payload.appeal_strategy,
        policies_joined=", ".join(payload.retrieved_policy_numbers) or "Statutory / General",
        policy_criteria_checklist=payload.policy_criteria_checklist,
        missing_evidence_flags=payload.missing_evidence_flags,
        reviewer_notes=payload.reviewer_notes,
        generated_date=datetime.now(timezone.utc).strftime("%Y-%m-%d"),
        letter_html=letter_html,
    )

    core_pdf_bytes = HTML(
        string=rendered_html,
        url_fetcher=_deny_external_url_fetcher,
    ).write_pdf()
    core_reader = PdfReader(io.BytesIO(core_pdf_bytes))

    writer = PdfWriter()
    page_cursor = 0

    # 1. Appeal Letter & Policy Matrix
    for page in core_reader.pages:
        writer.add_page(page)
    writer.add_outline_item("1. Appeal Letter & Policy Matrix", page_cursor)
    page_cursor += len(core_reader.pages)

    # 2. Optional EOB PDF
    if eob_bytes is not None:
        eob_reader = _validate_pdf_bytes(eob_bytes, "eob_pdf")
        for page in eob_reader.pages:
            writer.add_page(page)
        writer.add_outline_item("2. Explanation of Benefits (EOB)", page_cursor)
        page_cursor += len(eob_reader.pages)

    # 3. Optional Clinical Chart PDF
    if chart_bytes is not None:
        chart_reader = _validate_pdf_bytes(chart_bytes, "clinical_chart_pdf")
        for page in chart_reader.pages:
            writer.add_page(page)
        writer.add_outline_item("3. Supporting Clinical Documentation", page_cursor)

    out_buf = io.BytesIO()
    writer.write(out_buf)
    return out_buf.getvalue()


@router.post("/export-packet")
async def export_appeal_packet(
    payload_json: str = Form(...),
    eob_pdf: UploadFile | None = File(default=None),
    clinical_chart_pdf: UploadFile | None = File(default=None),
    _actor: AuthenticatedActor = Depends(require_role("reviewer")),
) -> Response:
    try:
        raw_data = json.loads(payload_json)
        payload = ExportPacketPayload.model_validate(raw_data)
    except (json.JSONDecodeError, ValidationError) as exc:
        raise HTTPException(status_code=400, detail=f"Invalid payload_json: {exc}") from exc

    eob_bytes = await eob_pdf.read() if eob_pdf and eob_pdf.filename else None
    chart_bytes = (
        await clinical_chart_pdf.read()
        if clinical_chart_pdf and clinical_chart_pdf.filename
        else None
    )

    if eob_bytes is not None:
        if len(eob_bytes) > MAX_UPLOAD_PDF_BYTES:
            raise HTTPException(status_code=413, detail="eob_pdf exceeds the 20 MB upload limit.")
        _validate_pdf_bytes(eob_bytes, "eob_pdf")
    if chart_bytes is not None:
        if len(chart_bytes) > MAX_UPLOAD_PDF_BYTES:
            raise HTTPException(
                status_code=413, detail="clinical_chart_pdf exceeds the 20 MB upload limit."
            )
        _validate_pdf_bytes(chart_bytes, "clinical_chart_pdf")

    pdf_bytes = await run_in_threadpool(
        _build_merged_packet_sync,
        payload,
        eob_bytes,
        chart_bytes,
    )

    safe_claim = "".join(ch if ch.isalnum() or ch in "-_" else "_" for ch in payload.claim_id)
    filename = f"Appeal_Packet_{safe_claim}_{payload.cpt_code}.pdf"
    return Response(
        content=pdf_bytes,
        media_type="application/pdf",
        headers={
            "Content-Disposition": f'attachment; filename="{filename}"',
            "X-DCR-Packet-Claim": safe_claim,
        },
    )
