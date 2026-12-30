/**
 * Real-World Adversarial "Payer-Bot Red Team" Pre-Submit Appeal Auditor.
 *
 * Audits an appeal letter + criteria checklist + claim metadata against real
 * payer denial hooks BEFORE submission — flagging weak spots, unverified
 * placeholders, missing statutory citations, and missing evidence attachments.
 * NEVER fabricates clinical findings.
 */

import type { PolicyCriterionItem } from "@/lib/policy-appeals-client";

export type RedTeamSeverity = "BLOCKER" | "WARNING" | "PASS";

export interface RedTeamFinding {
  id: string;
  severity: RedTeamSeverity;
  payerHook: string;
  detail: string;
  remediation: string;
}

export interface RedTeamAuditReport {
  score: number; // 0-100
  verdict: "READY_TO_SUBMIT" | "STRENGTHEN_BEFORE_SENDING" | "HIGH_REJECTION_RISK";
  blockerCount: number;
  warningCount: number;
  passCount: number;
  findings: RedTeamFinding[];
  strengthenAddendum: string | null;
}

export function runPayerBotRedTeamAudit(params: {
  letterMarkdown: string;
  carcCode: string;
  payerId: string;
  cptCode: string;
  dateOfService: string;
  policyNumbers: string[];
  checklist: PolicyCriterionItem[];
  hasEobAttached: boolean;
  hasChartAttached: boolean;
}): RedTeamAuditReport {
  const {
    letterMarkdown,
    carcCode,
    cptCode,
    dateOfService,
    policyNumbers,
    checklist,
    hasEobAttached,
    hasChartAttached,
  } = params;

  const text = (letterMarkdown || "").trim();
  const low = text.toLowerCase();
  const carcUp = (carcCode || "").toUpperCase();
  const findings: RedTeamFinding[] = [];
  const addendumBullets: string[] = [];

  // 1. Unfilled placeholders / redacted tokens left in outgoing letter
  const leftoverPlaceholder = text.match(/\[(PATIENT_NAME_\d+|CLAIM_ID_\d+|MEMBER_ID_\d+|TODO|INSERT[^\]]*|PROVIDER TO CONFIRM[^\]]*)\]/gi);
  if (leftoverPlaceholder && leftoverPlaceholder.length > 0) {
    findings.push({
      id: "unfilled-tokens",
      severity: "BLOCKER",
      payerHook: "Administrative Reject — Incomplete Letter Tokens",
      detail: `Letter still contains unfilled placeholder token(s): ${Array.from(new Set(leftoverPlaceholder)).slice(0, 4).join(", ")}.`,
      remediation: "Replace or confirm every bracketed token before exporting/faxing the packet.",
    });
  } else {
    findings.push({
      id: "unfilled-tokens",
      severity: "PASS",
      payerHook: "No Unfilled Placeholders",
      detail: "Zero leftover draft/PHI tokens detected in letter text.",
      remediation: "None.",
    });
  }

  // 2. Missing policy criteria from checklist
  const missingCriteria = checklist.filter((c) => c.status === "MISSING");
  if (missingCriteria.length > 0) {
    findings.push({
      id: "missing-criteria",
      severity: "BLOCKER",
      payerHook: "Clinical Denial Sustain — Unmet Policy Criteria",
      detail: `${missingCriteria.length} required policy criterion(a) are marked MISSING (${missingCriteria.map((m) => m.criterion_id).join(", ")}).`,
      remediation: "Obtain provider addendum or dated therapy/exam records before appealing; payer bots auto-uphold unmet criteria.",
    });
  } else if (checklist.some((c) => c.status === "PARTIAL")) {
    findings.push({
      id: "partial-criteria",
      severity: "WARNING",
      payerHook: "Partial Documentation Gap",
      detail: "One or more policy criteria are PARTIAL (dates or durations may need sharpening).",
      remediation: "Add exact start/end dates and failed-treatment details from chart.",
    });
  } else if (checklist.length > 0) {
    findings.push({
      id: "criteria-met",
      severity: "PASS",
      payerHook: "Policy Criteria Alignment",
      detail: `All ${checklist.length} retrieved policy criteria marked MET.`,
      remediation: "None.",
    });
  }

  // 3. Explicit Policy Number / LCD Citation check
  const citesPolicy =
    policyNumbers.some((p) => p && text.includes(p)) ||
    /\b(L\d{5}|A\d{5}|CPB[- ]?\d{3,4}|20\d{2}T\d{4}[A-Z]?)\b/i.test(text);
  if (!citesPolicy) {
    findings.push({
      id: "no-policy-ref",
      severity: "WARNING",
      payerHook: "Weak Policy Anchor",
      detail: `Appeal letter does not cite a specific payer policy, Medicare LCD (L#####), or Billing Article (A#####) for CPT ${cptCode}.`,
      remediation: "Click 'Pull Live CMS Policies' → 'Cite in Letter' or add the exact payer policy ID effective on DOS.",
    });
    addendumBullets.push(
      "- **Effective Policy Reference:** [PROVIDER/BILLER TO CONFIRM exact payer medical policy / CMS LCD ID effective on " + dateOfService + "]"
    );
  } else {
    findings.push({
      id: "policy-ref",
      severity: "PASS",
      payerHook: "Policy Number / LCD Anchored",
      detail: "Letter explicitly cites a specific policy number or Medicare LCD/Article.",
      remediation: "None.",
    });
  }

  // 4. CARC-specific payer bot counter-checks
  if (carcUp.includes("197")) {
    const hasAuthProof =
      /\b(278|ref\*?g1|retro[- ]?auth|prudent layperson|urgent|emergent|expedited|life[- ]?or[- ]?limb|progressive)\b/i.test(
        text
      );
    if (!hasAuthProof) {
      findings.push({
        id: "co197-hook",
        severity: "BLOCKER",
        payerHook: "CO-197 Auto-Uphold (No Retro-Auth / Urgency Basis)",
        detail: "CO-197 appeal does not cite X12 278 attempt, REF*G1 auth trace, or urgent/emergent clinical exception.",
        remediation: "Include the pre-DOS 278 tracking timestamp or documented urgent exception (with chart citation).",
      });
      addendumBullets.push(
        "- **CO-197 Prior Auth / Urgency Basis:** [CONFIRM pre-DOS X12 278 submission trace ID or emergent/urgent clinical justification]"
      );
    } else {
      findings.push({
        id: "co197-hook",
        severity: "PASS",
        payerHook: "CO-197 Exception / Auth Basis Present",
        detail: "Letter references authorization trace or urgent clinical justification.",
        remediation: "None.",
      });
    }
  }

  if (carcUp.includes("29")) {
    const hasTimelyProof = /\b(277ca|proof of timely|potf|clearinghouse|transmission|acceptance|icn)\b/i.test(text);
    if (!hasTimelyProof) {
      findings.push({
        id: "co29-hook",
        severity: "BLOCKER",
        payerHook: "CO-29 Auto-Uphold (No Proof of Timely Filing)",
        detail: "Timely filing appeal omits clearinghouse 277CA acceptance receipt or original transmission timestamp.",
        remediation: "Attach original 277CA receipt showing accepted date within payer's filing window.",
      });
      addendumBullets.push(
        "- **CO-29 Proof of Timely Filing (POTF):** [ATTACH clearinghouse 277CA accepted date & trace ID]"
      );
    }
  }

  if (carcUp.includes("50")) {
    const hasObjectiveEvidence =
      /\b(\d+\s*(?:weeks?|wks?|days?|months?)|slr|straight leg|weakness|radiculopath|imaging|x-ray|pathology|biopsy|failed)\b/i.test(
        text
      );
    if (!hasObjectiveEvidence) {
      findings.push({
        id: "co50-hook",
        severity: "WARNING",
        payerHook: "CO-50 Clinical Necessity Weakness",
        detail: "Appeal lacks specific duration of conservative care or objective exam findings.",
        remediation: "Quote exact documented durations, exam measurements, and failed treatments from the chart.",
      });
    }
  }

  // 5. Statutory deadline & named physician-review demand (ERISA / CMS-0057-F / 42 CFR)
  const hasStatute =
    /\b(erisa|2560\.503|cms-0057|42\s*cfr|individualized|board[- ]certified|peer[- ]to[- ]peer|prompt[- ]pay|30\s*calendar\s*days|60\s*calendar\s*days|72\s*hours)\b/i.test(
      low
    );
  if (!hasStatute) {
    findings.push({
      id: "statute-hook",
      severity: "WARNING",
      payerHook: "Missing Statutory Escalation Pressure",
      detail: "Letter omits statutory review timelines (ERISA 29 CFR § 2560.503-1, 42 CFR § 422/405, or CMS-0057-F).",
      remediation: "Cite applicable ERISA/Medicare appeal rights and request board-certified peer review if upheld.",
    });
    addendumBullets.push(
      "- **Statutory Review Request:** Pursuant to applicable plan/federal review rules (ERISA 29 CFR § 2560.503-1 for self-funded commercial plans; 42 CFR § 405.940 / § 422.560 for Medicare), please provide a written clinical determination naming the reviewing clinician's specialty credentials and specific policy rationale if this denial is not overturned."
    );
  } else {
    findings.push({
      id: "statute-hook",
      severity: "PASS",
      payerHook: "Statutory Rights Cited",
      detail: "Letter invokes formal regulatory review timelines and/or clinician review standards.",
      remediation: "None.",
    });
  }

  // 6. Real supporting attachments (EOB + Clinical Chart PDFs)
  if (!hasEobAttached || !hasChartAttached) {
    const missing = [!hasEobAttached ? "EOB / 835 Remit PDF" : null, !hasChartAttached ? "Clinical Chart PDF" : null]
      .filter(Boolean)
      .join(" + ");
    findings.push({
      id: "attachments",
      severity: "WARNING",
      payerHook: "Missing Merged Exhibits",
      detail: `Packet currently lacks attached ${missing}. Payers routinely dismiss letters without primary exhibits.`,
      remediation: "Attach both EOB PDF and supporting chart PDF in Section 04B before exporting the merged packet.",
    });
  } else {
    findings.push({
      id: "attachments",
      severity: "PASS",
      payerHook: "Complete Exhibit Packet",
      detail: "Both EOB PDF and supporting Clinical Chart PDF are attached for merged export.",
      remediation: "None.",
    });
  }

  // 7. Signature & attestation block
  const hasSignature = /\b(sincerely|respectfully|signature|npi|medical director|billing manager|appeals specialist)\b/i.test(low);
  if (!hasSignature) {
    findings.push({
      id: "signature-block",
      severity: "WARNING",
      payerHook: "Missing Sign-Off / NPI Attribution",
      detail: "Letter lacks a formal signature/attestation block with NPI or reviewer title.",
      remediation: "Add authorized provider/reviewer name, title, NPI, and callback number.",
    });
    addendumBullets.push(
      "- **Authorized Attestation:** [NAME, CREDENTIALS / TITLE] · NPI: [10-DIGIT NPI] · Phone/Fax: [CALLBACK NUMBER]"
    );
  }

  const blockerCount = findings.filter((f) => f.severity === "BLOCKER").length;
  const warningCount = findings.filter((f) => f.severity === "WARNING").length;
  const passCount = findings.filter((f) => f.severity === "PASS").length;

  const rawScore = 100 - blockerCount * 26 - warningCount * 10;
  const score = Math.max(0, Math.min(100, rawScore));

  const verdict: RedTeamAuditReport["verdict"] =
    blockerCount >= 2 || score < 55
      ? "HIGH_REJECTION_RISK"
      : blockerCount === 1 || warningCount >= 2 || score < 85
      ? "STRENGTHEN_BEFORE_SENDING"
      : "READY_TO_SUBMIT";

  const strengthenAddendum =
    addendumBullets.length > 0
      ? `\n### Pre-Submission Checklist Addendum (Confirm Before Sending)\n${addendumBullets.join("\n")}\n`
      : null;

  return {
    score,
    verdict,
    blockerCount,
    warningCount,
    passCount,
    findings,
    strengthenAddendum,
  };
}
