"""X12 835 ERA Parser -> Actionable Denial Queue (powered by edi-835-parser)."""

from __future__ import annotations

import os
import re
import tempfile
from datetime import date
from typing import Any

import edi_835_parser


ACTIONABLE_CARC_CODES: frozenset[str] = frozenset(
    {"197", "50", "16", "29", "96", "109", "151"}
)

CARC_DESCRIPTIONS: dict[str, str] = {
    "197": "Precertification / prior authorization / notification absent",
    "50": "Non-covered service — not deemed medically necessary by payer",
    "16": "Claim/service lacks information or has submission/billing error(s)",
    "29": "The time limit for filing has expired",
    "96": "Non-covered charge(s) per plan benefit exclusions",
    "109": "Claim/service not covered by this payer/contractor (carve-out routing)",
    "151": "Payment adjusted because payer deems information does not support frequency/quantity",
}


def normalize_payer_id(raw_payer_name: str | None) -> str:
    """Normalize payer names from X12 N1*PR segments into canonical payer_id keys."""
    name = (raw_payer_name or "").upper()
    if any(tok in name for tok in ("UNITED", "UHC", "OPTUM", "OXFORD", "UMR")):
        return "UHC_COMMERCIAL"
    if any(tok in name for tok in ("AETNA", "CVS HEALTH")):
        return "AETNA_COMMERCIAL"
    if any(tok in name for tok in ("CIGNA", "EVERNORTH")):
        return "CIGNA_COMMERCIAL"
    if any(tok in name for tok in ("BCBS", "BLUE CROSS", "BLUECROSS", "ANTHEM", "ELEVANCE")):
        return "BCBS_COMMERCIAL"
    if "HUMANA" in name:
        return "HUMANA_MA"
    if any(tok in name for tok in ("MEDICARE", "NOVITAS", "PALMETTO", "NORIDIAN", "WPS", "CGS", "NGS")):
        return "MEDICARE_PART_B"
    if "MEDICAID" in name:
        return "MEDICAID_STATE"
    cleaned = re.sub(r"[^A-Z0-9]+", "_", name).strip("_")
    return cleaned or "UNKNOWN_PAYER"


def _extract_payer_from_raw_edi(raw_edi: str) -> str:
    m = re.search(r"N1\*PR\*([^*~]+)", raw_edi, re.IGNORECASE)
    return m.group(1).strip() if m else "Unknown Payer"


def _safe_date_str(val: Any) -> str:
    if isinstance(val, date):
        return val.isoformat()
    raw = str(val or "").strip()
    if re.fullmatch(r"\d{8}", raw):
        return f"{raw[:4]}-{raw[4:6]}-{raw[6:8]}"
    if re.fullmatch(r"\d{4}-\d{2}-\d{2}", raw):
        return raw
    return date.today().isoformat()


def _secure_delete_temp_file(tmp_path: str | None) -> None:
    """Overwrite temporary 835 file with zeros before unlinking to prevent disk PHI residue."""
    if not tmp_path or not os.path.exists(tmp_path):
        return
    try:
        size = os.path.getsize(tmp_path)
        if size > 0:
            with open(tmp_path, "r+b") as fh:
                fh.write(b"\x00" * size)
                fh.flush()
                os.fsync(fh.fileno())
    except OSError:
        pass
    try:
        os.remove(tmp_path)
    except OSError:
        pass


def _parse_with_edi_library(raw_edi: str, *, strip_phi: bool = True) -> list[dict[str, Any]]:
    """Parse X12 835 ERA content via edi-835-parser and filter actionable denied lines."""
    tmp_path: str | None = None
    try:
        with tempfile.NamedTemporaryFile(
            mode="w", suffix=".835", encoding="utf-8", delete=False
        ) as tmp:
            tmp_path = tmp.name
            try:
                os.chmod(tmp_path, 0o600)
            except OSError:
                pass
            tmp.write(raw_edi)

        transaction_set = edi_835_parser.parse(tmp_path)
        payer_raw = getattr(transaction_set, "payer", None)
        if hasattr(payer_raw, "name"):
            payer_display = str(payer_raw.name or "").strip()
        else:
            payer_display = _extract_payer_from_raw_edi(raw_edi)
        payer_id = normalize_payer_id(payer_display)

        denials: list[dict[str, Any]] = []
        claims = getattr(transaction_set, "claims", []) or []

        for claim in claims:
            claim_id = str(
                getattr(claim, "marker", None)
                or getattr(claim, "claim_id", None)
                or getattr(claim, "patient_control_number", None)
                or "CLM-UNKNOWN"
            ).strip()
            status_code = str(getattr(claim, "status", "") or "").strip()
            claim_paid = float(getattr(claim, "paid_amount", 0.0) or 0.0)
            claim_charge = float(getattr(claim, "charge_amount", 0.0) or 0.0)
            claim_dos = _safe_date_str(
                getattr(claim, "start_date", None) or getattr(claim, "date", None)
            )
            patient_obj = getattr(claim, "patient", None)
            patient_name = str(getattr(patient_obj, "name", "") or "").strip() or None
            member_id = str(getattr(patient_obj, "identification", "") or "").strip() or None

            services = getattr(claim, "services", []) or []
            for svc in services:
                svc_paid = float(getattr(svc, "paid_amount", 0.0) or 0.0)
                svc_charge = float(getattr(svc, "charge_amount", claim_charge) or 0.0)
                cpt_code = str(
                    getattr(svc, "code", None)
                    or getattr(svc, "procedure_code", None)
                    or ""
                ).strip()
                # Strip qualifier prefix like "HC:" if present
                if ":" in cpt_code:
                    cpt_code = cpt_code.split(":")[-1].strip()
                svc_dos = _safe_date_str(getattr(svc, "start_date", None) or claim_dos)

                adjustments = getattr(svc, "adjustments", []) or []
                remarks = getattr(svc, "remarks", []) or []
                rarc_code = None
                if remarks:
                    first_rmk = remarks[0]
                    rarc_code = str(
                        getattr(first_rmk, "code", None) or first_rmk
                    ).strip() or None

                is_denied_claim = status_code == "4" or svc_paid <= 0.0 or claim_paid <= 0.0
                if not is_denied_claim:
                    continue

                for adj in adjustments:
                    group_code = str(getattr(adj, "group_code", "CO") or "CO").strip().upper()
                    reason_code = str(getattr(adj, "reason_code", "") or "").strip()
                    adj_amount = float(getattr(adj, "amount", svc_charge) or 0.0)

                    if reason_code not in ACTIONABLE_CARC_CODES:
                        continue

                    carc_label = f"{group_code}-{reason_code}"
                    denials.append(
                        {
                            "claim_id": claim_id,
                            "payer_id": payer_id,
                            "payer_name": payer_display or payer_id,
                            "cpt_code": cpt_code or "99214",
                            "date_of_service": svc_dos,
                            "carc_code": carc_label,
                            "rarc_code": rarc_code,
                            "denied_amount": round(adj_amount if adj_amount > 0 else svc_charge, 2),
                            "billed_amount": round(svc_charge, 2),
                            "paid_amount": round(svc_paid, 2),
                            "claim_status_code": status_code or "4",
                            "jurisdiction": "NATIONAL",
                            "icd10_codes": [],
                            "denial_reason": CARC_DESCRIPTIONS.get(
                                reason_code,
                                f"Payer denied line with {carc_label}",
                            ),
                            "patient_name": None if strip_phi else patient_name,
                            "member_id": None if strip_phi else member_id,
                        }
                    )
        return denials
    finally:
        _secure_delete_temp_file(tmp_path)


def _parse_fallback_x12(raw_edi: str, *, strip_phi: bool = True) -> list[dict[str, Any]]:
    """Deterministic ANSI X12 835 segment parser fallback if a synthetic file omits envelope tags."""
    segments = [seg.strip() for seg in re.split(r"~|\r?\n", raw_edi) if seg.strip()]
    payer_display = _extract_payer_from_raw_edi(raw_edi)
    payer_id = normalize_payer_id(payer_display)

    denials: list[dict[str, Any]] = []
    cur_claim_id = "CLM-001"
    cur_status = "4"
    cur_charge = 0.0
    cur_paid = 0.0
    cur_dos = date.today().isoformat()
    cur_patient: str | None = None
    cur_member_id: str | None = None
    cur_cpt = ""
    cur_svc_charge = 0.0
    cur_svc_paid = 0.0
    cur_rarc: str | None = None
    pending_carcs: list[tuple[str, str, float]] = []

    def _flush_service() -> None:
        nonlocal pending_carcs, cur_rarc
        if not cur_cpt or not pending_carcs:
            pending_carcs = []
            return
        if cur_status == "4" or cur_svc_paid <= 0.0 or cur_paid <= 0.0:
            for grp, code, amt in pending_carcs:
                if code in ACTIONABLE_CARC_CODES:
                    denials.append(
                        {
                            "claim_id": cur_claim_id,
                            "payer_id": payer_id,
                            "payer_name": payer_display,
                            "cpt_code": cur_cpt,
                            "date_of_service": cur_dos,
                            "carc_code": f"{grp}-{code}",
                            "rarc_code": cur_rarc,
                            "denied_amount": round(amt if amt > 0 else cur_svc_charge, 2),
                            "billed_amount": round(cur_svc_charge or cur_charge, 2),
                            "paid_amount": round(cur_svc_paid, 2),
                            "claim_status_code": cur_status,
                            "jurisdiction": "NATIONAL",
                            "icd10_codes": [],
                            "denial_reason": CARC_DESCRIPTIONS.get(
                                code, f"Payer denied line with {grp}-{code}"
                            ),
                            "patient_name": None if strip_phi else cur_patient,
                            "member_id": None if strip_phi else cur_member_id,
                        }
                    )
        pending_carcs = []
        cur_rarc = None

    for seg in segments:
        parts = seg.split("*")
        tag = parts[0].upper()
        if tag == "CLP":
            _flush_service()
            cur_claim_id = parts[1] if len(parts) > 1 else "CLM-001"
            cur_status = parts[2] if len(parts) > 2 else "4"
            cur_charge = float(parts[3]) if len(parts) > 3 and parts[3] else 0.0
            cur_paid = float(parts[4]) if len(parts) > 4 and parts[4] else 0.0
            cur_cpt = ""
            cur_patient = None
            cur_member_id = None
        elif tag == "NM1" and len(parts) > 3 and parts[1] == "QC":
            last = parts[3] if len(parts) > 3 else ""
            first = parts[4] if len(parts) > 4 else ""
            cur_patient = f"{first} {last}".strip() or None
            cur_member_id = parts[9] if len(parts) > 9 and parts[9] else None
        elif tag == "DTM" and len(parts) > 2 and parts[1] in ("232", "472", "050"):
            cur_dos = _safe_date_str(parts[2])
        elif tag == "SVC":
            _flush_service()
            comp = parts[1] if len(parts) > 1 else ""
            cur_cpt = comp.split(":")[1] if ":" in comp else comp
            cur_svc_charge = float(parts[2]) if len(parts) > 2 and parts[2] else cur_charge
            cur_svc_paid = float(parts[3]) if len(parts) > 3 and parts[3] else 0.0
        elif tag == "CAS" and len(parts) > 3:
            grp = parts[1].upper()
            idx = 2
            while idx + 1 < len(parts):
                code = parts[idx].strip()
                amt = float(parts[idx + 1]) if parts[idx + 1] else 0.0
                if code:
                    pending_carcs.append((grp, code, amt))
                idx += 3
        elif tag == "LQ" and len(parts) > 2 and parts[1].upper() == "HE":
            cur_rarc = parts[2].strip()

    _flush_service()
    return denials


def parse_835_to_denial_queue(raw_edi: str, *, strip_phi: bool = True) -> list[dict[str, Any]]:
    """Parse X12 835 ERA text using edi-835-parser with resilient X12 fallback.
    By default strip_phi=True omits raw patient names and member IDs from queue JSON (Safe Harbor).
    """
    try:
        parsed = _parse_with_edi_library(raw_edi, strip_phi=strip_phi)
        if parsed:
            return parsed
    except Exception:
        pass
    return _parse_fallback_x12(raw_edi, strip_phi=strip_phi)
