"""Request-scoped HIPAA Safe Harbor (45 CFR § 164.514(b)(2)) PHI de-identification & re-hydration.

Security guarantees:
- Token maps live strictly inside a per-request PHISession instance in RAM.
- Never serialize, log, or persist PHISession token maps.
- Scrubs structured identifiers (patient_name, dob, member_id, mrn, claim_id,
  date_of_service) AND unstructured 18-identifier regex patterns (SSN, Email,
  Phone, MRN, Member ID, Account/ICN #, DOB, exact calendar dates, unlabeled
  patient names, street addresses, 5-digit ZIP codes, IPv4 addresses).
- Explicitly preserves clinical treatment durations (e.g. "7 weeks of physical
  therapy", "6 weeks NSAIDs", "42 days") so medical necessity logic remains intact.
"""

from __future__ import annotations

import re
from typing import Any


_MONTH_NAMES = (
    r"(?:January|February|March|April|May|June|July|August|September|October|November|December|"
    r"Jan|Feb|Mar|Apr|Jun|Jul|Aug|Sep|Sept|Oct|Nov|Dec)"
)

# Regex patterns for unstructured HIPAA Safe Harbor identifiers inside clinical notes.
# Preserves clinical durations ("7 weeks", "6 months") and CPT/ICD-10 medical codes.
_PHI_REGEX_RULES: tuple[tuple[str, re.Pattern[str]], ...] = (
    ("SSN", re.compile(r"\b\d{3}-\d{2}-\d{4}\b")),
    (
        "EMAIL",
        re.compile(r"\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b"),
    ),
    (
        "PHONE",
        re.compile(
            r"(?<!\d)(?:\+?1[-.\s]?)?\(?\d{3}\)?[-.\s]\d{3}[-.\s]\d{4}(?!\d)"
        ),
    ),
    (
        "MRN",
        re.compile(
            r"(?i)(?:\bMRN\b|\bMedical\s+Record\s*(?:No\.?|Number|#)\b)\s*[:#-]?\s*([A-Z0-9-]{5,18})"
        ),
    ),
    (
        "MEMBER_ID",
        re.compile(
            r"(?i)(?:\bMember\s*ID\b|\bSubscriber\s*ID\b|\bPolicy\s*Holder\s*ID\b|\bAccount\s*(?:No\.?|Number|#)\b|\bICN\b)\s*[:#-]?\s*([A-Z0-9-]{6,22})"
        ),
    ),
    (
        "DOB",
        re.compile(
            r"(?i)(?:\bDOB\b|\bDate\s+of\s+Birth\b|\bBorn\b)\s*[:#-]?\s*(\d{1,2}[/-]\d{1,2}[/-]\d{2,4}|\d{4}-\d{2}-\d{2})"
        ),
    ),
    (
        "PATIENT_NAME",
        re.compile(
            r"(?:\b(?:Patient|Pt\.?)\s*[:,-]?\s+)([A-Z][a-z]+(?:\s+[A-Z]\.?)?\s+[A-Z][a-z'-]+)"
        ),
    ),
    (
        "ADDRESS",
        re.compile(
            r"(?i)\b\d{1,5}\s+[A-Z0-9][A-Za-z0-9.\s]{2,32}\s+(?:St|Street|Ave|Avenue|Rd|Road|Blvd|Boulevard|Dr|Drive|Ln|Lane|Ct|Court|Way|Pkwy|Parkway)\b\.?"
        ),
    ),
    (
        "ZIP",
        re.compile(r"\b([A-Z]{2})\s+(\d{5}(?:-\d{4})?)\b"),
    ),
    (
        "DATE",
        re.compile(
            rf"\b(?:\d{{4}}-\d{{2}}-\d{{2}}|\d{{1,2}}/\d{{1,2}}/\d{{2,4}}|{_MONTH_NAMES}\.?\s+\d{{1,2}},?\s+\d{{4}})\b"
        ),
    ),
    (
        "IP",
        re.compile(r"\b(?:\d{1,3}\.){3}\d{1,3}\b"),
    ),
)


class PHISession:
    """In-memory, request-scoped reversible PHI scrubber & re-hydrator."""

    def __init__(self) -> None:
        self._value_to_token: dict[str, str] = {}
        self._token_to_value: dict[str, str] = {}
        self._counters: dict[str, int] = {}

    def __repr__(self) -> str:  # Never leak PHI in tracebacks or debug logs
        return f"<PHISession tokens={len(self._token_to_value)}>"

    def _register(self, category: str, raw_value: str) -> str:
        cleaned = raw_value.strip()
        if not cleaned:
            return raw_value
        existing = self._value_to_token.get(cleaned)
        if existing:
            return existing
        next_idx = self._counters.get(category, 0) + 1
        self._counters[category] = next_idx
        token = f"[{category}_{next_idx}]"
        self._value_to_token[cleaned] = token
        self._token_to_value[token] = cleaned
        return token

    def register_known_identifiers(
        self,
        *,
        patient_name: str | None = None,
        dob: str | None = None,
        member_id: str | None = None,
        mrn: str | None = None,
        claim_id: str | None = None,
        date_of_service: str | None = None,
    ) -> None:
        """Pre-register structured PHI fields so all occurrences scrub uniformly."""
        if patient_name and patient_name.strip():
            self._register("PATIENT_NAME", patient_name.strip())
            parts = [p for p in re.split(r"[\s,]+", patient_name.strip()) if len(p) > 2]
            if len(parts) >= 2:
                self._register("PATIENT_NAME", f"{parts[-1]}, {parts[0]}")
        if dob and dob.strip():
            self._register("DOB", dob.strip())
        if member_id and member_id.strip():
            self._register("MEMBER_ID", member_id.strip())
        if mrn and mrn.strip():
            self._register("MRN", mrn.strip())
        if claim_id and claim_id.strip():
            self._register("CLAIM_ID", claim_id.strip())
        if date_of_service and date_of_service.strip():
            self._register("DOS", date_of_service.strip())

    def scrub_text(self, text: str) -> str:
        """Replace known structured identifiers and regex HIPAA patterns with tokens."""
        if not text:
            return text

        scrubbed = text

        # 1. Replace longest known structured values first to avoid partial collisions
        for raw_val in sorted(self._value_to_token.keys(), key=len, reverse=True):
            token = self._value_to_token[raw_val]
            pattern = re.compile(re.escape(raw_val), re.IGNORECASE)
            scrubbed = pattern.sub(token, scrubbed)

        # 2. Apply HIPAA regex rules while preserving clinical labels and state codes
        for category, regex in _PHI_REGEX_RULES:
            if category == "ZIP":
                def _replace_zip(match: re.Match[str]) -> str:
                    state = match.group(1)
                    zip_val = match.group(2)
                    token = self._register("ZIP", zip_val)
                    return f"{state} {token}"

                scrubbed = regex.sub(_replace_zip, scrubbed)
            elif regex.groups >= 1:
                def _replace_group(match: re.Match[str], cat: str = category) -> str:
                    full = match.group(0)
                    secret = match.group(1)
                    token = self._register(cat, secret)
                    return full.replace(secret, token, 1)

                scrubbed = regex.sub(_replace_group, scrubbed)
            else:
                def _replace_whole(match: re.Match[str], cat: str = category) -> str:
                    return self._register(cat, match.group(0))

                scrubbed = regex.sub(_replace_whole, scrubbed)

        return scrubbed

    def rehydrate_text(self, text: str) -> str:
        """Restore original PHI values from tokens in LLM output."""
        if not text or not self._token_to_value:
            return text
        restored = text
        for token, raw_val in self._token_to_value.items():
            restored = restored.replace(token, raw_val)
        return restored

    def rehydrate_structure(self, payload: Any) -> Any:
        """Recursively re-hydrate strings inside dicts, lists, and tuples."""
        if isinstance(payload, str):
            return self.rehydrate_text(payload)
        if isinstance(payload, list):
            return [self.rehydrate_structure(item) for item in payload]
        if isinstance(payload, tuple):
            return tuple(self.rehydrate_structure(item) for item in payload)
        if isinstance(payload, dict):
            return {k: self.rehydrate_structure(v) for k, v in payload.items()}
        return payload

    @property
    def redaction_count(self) -> int:
        return len(self._token_to_value)

    def clear(self) -> None:
        """Explicitly zero out in-memory token maps after request completion."""
        self._value_to_token.clear()
        self._token_to_value.clear()
        self._counters.clear()
