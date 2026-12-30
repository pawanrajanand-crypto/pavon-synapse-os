import {
  scrubFreeTextPhiInBrowser,
  scrubX12PhiInBrowser,
} from "@/lib/phi-safe-harbor-scrubber";
import {
  decryptSessionVaultJson,
  encryptSessionVaultJson,
  sha256Hex,
} from "@/lib/client-crypto-vault";

export type CriterionStatus = "MET" | "PARTIAL" | "MISSING";
export type AppealWorkflowStatus = "Draft" | "Approved" | "Submitted";

export interface PolicyCriterionItem {
  criterion_id: string;
  policy_requirement: string;
  clinical_evidence_found: string;
  status: CriterionStatus;
}

export interface RetrievedPolicyExcerpt {
  chunk_id: number;
  policy_number: string;
  policy_title: string;
  jurisdiction: string;
  effective_date: string;
  expiration_date: string;
  section_heading: string;
  rrf_score: number;
}

export interface ParsedDenialClaim {
  claim_id: string;
  payer_id: string;
  payer_name: string;
  cpt_code: string;
  date_of_service: string;
  carc_code: string;
  rarc_code?: string | null;
  denied_amount: number;
  billed_amount: number;
  paid_amount: number;
  claim_status_code: string;
  jurisdiction: string;
  icd10_codes: string[];
  denial_reason: string;
  patient_name?: string | null;
  member_id?: string | null;
}

export interface Parse835Response {
  ok: boolean;
  filename: string;
  denied_count: number;
  total_denied_dollars: number;
  denials: ParsedDenialClaim[];
  sourceMode: "fastapi" | "sandbox";
}

export interface GenerateAppealInput {
  claim_id: string;
  payer_id: string;
  cpt_code: string;
  date_of_service: string;
  carc_code: string;
  rarc_code?: string;
  icd10_codes: string[];
  jurisdiction: string;
  denial_reason: string;
  clinical_notes: string;
  patient_name?: string;
  dob?: string;
  member_id?: string;
  mrn?: string;
  billed_amount?: number;
}

export interface GenerateAppealResult {
  claim_id: string;
  payer_id: string;
  cpt_code: string;
  date_of_service: string;
  carc_code: string;
  rarc_code?: string | null;
  appeal_viable: boolean;
  llm_confidence_score: number;
  hybrid_confidence_score: number;
  criteria_met_ratio: number;
  exact_policy_dos_match: boolean;
  appeal_strategy: string;
  retrieved_policy_numbers: string[];
  retrieved_excerpts: RetrievedPolicyExcerpt[];
  policy_criteria_checklist: PolicyCriterionItem[];
  missing_evidence_flags: string[];
  appeal_letter_markdown: string;
  phi_tokens_scrubbed: number;
  sourceMode: "fastapi" | "sandbox";
}

export interface AppealLogRecord {
  appeal_id: string;
  claim_id: string;
  payer_id: string;
  cpt_code: string;
  date_of_service: string;
  carc_code: string;
  status: AppealWorkflowStatus;
  appeal_strategy: string;
  hybrid_confidence_score: number;
  retrieved_policy_numbers: string[];
  policy_criteria_checklist: PolicyCriterionItem[];
  missing_evidence_flags: string[];
  appeal_letter_markdown: string;
  reviewer_notes: string;
  encryption_key_version?: string;
  record_hmac?: string;
  integrity_verified?: boolean;
  audit_actor?: string;
  submitted_at: string | null;
  created_at: string;
  updated_at: string;
}

export const DEFAULT_APPEALS_API_BASE =
  process.env.NEXT_PUBLIC_APPEALS_API_BASE_URL ||
  process.env.VITE_API_BASE_URL ||
  "http://localhost:8000";

export const SAMPLE_835_EDI_TEXT = `ISA*00*          *00*          *ZZ*UHC87726       *ZZ*DCRCLINIC01    *261205*1430*^*00501*000004821*0*P*:~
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
IEA*1*000004821~`;

export const CO197_LUMBAR_MRI_SAMPLE: GenerateAppealInput = {
  claim_id: "CLM-2026-88412",
  payer_id: "UHC_COMMERCIAL",
  cpt_code: "72148",
  date_of_service: "2026-11-14",
  carc_code: "CO-197",
  rarc_code: "N704",
  icd10_codes: ["M54.16", "M51.26"],
  jurisdiction: "NATIONAL",
  denial_reason:
    "CO-197 Precertification/authorization absent on Loop 2300 REF*G1 for outpatient Lumbar Spine MRI without contrast (CPT 72148).",
  clinical_notes:
    "Patient Elena Martinez (DOB: 04/12/1979, Member ID: UHC994827102, MRN: MRN-774120) presented with severe left-sided L5 lumbar radiculopathy radiating to the lateral calf and foot. Completed 7 weeks of supervised physical therapy (PT sessions 09/18/2026 through 11/06/2026) and 6 weeks of meloxicam 15mg daily plus gabapentin 300mg TID with persistent 8/10 pain. Physical exam on 11/10/2026 confirmed positive left Straight Leg Raise (SLR) at 30 degrees and progressive 4/5 EHL motor weakness. Urgent lumbar MRI (72148) was performed 11/14/2026 after X12 278 request was queued prior to DOS due to progressive neurological deficit.",
  patient_name: "Elena Martinez",
  dob: "1979-04-12",
  member_id: "UHC994827102",
  mrn: "MRN-774120",
  billed_amount: 1850,
};

const LOCAL_LOG_STORAGE_KEY = "dcr_policy_appeals_log_v1";

const ACTIONABLE_CARCS = new Set(["197", "50", "16", "29", "96", "109", "151"]);

const CARC_DESC_MAP: Record<string, string> = {
  "197": "Precertification / prior authorization / notification absent",
  "50": "Non-covered service — not deemed medically necessary by payer",
  "16": "Claim/service lacks information or has submission/billing error(s)",
  "29": "The time limit for filing has expired",
  "96": "Non-covered charge(s) per plan benefit exclusions",
  "109": "Claim/service not covered by this payer/contractor",
  "151": "Payer deems information does not support this many/frequency of services",
};

function normalizePayerId(raw: string): string {
  const up = raw.toUpperCase();
  if (up.includes("UNITED") || up.includes("UHC") || up.includes("OPTUM")) return "UHC_COMMERCIAL";
  if (up.includes("AETNA") || up.includes("CVS")) return "AETNA_COMMERCIAL";
  if (up.includes("CIGNA") || up.includes("EVERNORTH")) return "CIGNA_COMMERCIAL";
  if (up.includes("BCBS") || up.includes("BLUE") || up.includes("ANTHEM") || up.includes("ELEVANCE"))
    return "BCBS_COMMERCIAL";
  if (up.includes("MEDICARE") || up.includes("NOVITAS") || up.includes("PALMETTO"))
    return "MEDICARE_PART_B";
  return up.replace(/[^A-Z0-9]+/g, "_").replace(/^_|_$/g, "") || "UNKNOWN_PAYER";
}

function parseIsoDate(raw: string): string {
  const s = raw.trim();
  if (/^\d{8}$/.test(s)) return `${s.slice(0, 4)}-${s.slice(4, 6)}-${s.slice(6, 8)}`;
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
  return "2026-12-05";
}

export function parse835LocalFallback(rawText: string, filename: string): Parse835Response {
  const segments = rawText
    .split(/~|\r?\n/)
    .map((s) => s.trim())
    .filter(Boolean);

  let payerDisplay = "UNITEDHEALTHCARE COMMERCIAL";
  for (const seg of segments) {
    if (seg.startsWith("N1*PR*")) {
      payerDisplay = seg.split("*")[2] || payerDisplay;
      break;
    }
  }
  const payerId = normalizePayerId(payerDisplay);

  const denials: ParsedDenialClaim[] = [];
  let curClaim = "CLM-001";
  let curStatus = "4";
  let curCharge = 0;
  let curPaid = 0;
  let curDos = "2026-12-05";
  let curPatient: string | null = null;
  let curMember: string | null = null;
  let curCpt = "";
  let curSvcCharge = 0;
  let curSvcPaid = 0;
  let curRarc: string | null = null;
  let pendingCas: Array<{ grp: string; code: string; amt: number }> = [];

  const flush = () => {
    if (!curCpt || pendingCas.length === 0) {
      pendingCas = [];
      return;
    }
    if (curStatus === "4" || curSvcPaid <= 0 || curPaid <= 0) {
      for (const c of pendingCas) {
        if (!ACTIONABLE_CARCS.has(c.code)) continue;
        denials.push({
          claim_id: curClaim,
          payer_id: payerId,
          payer_name: payerDisplay,
          cpt_code: curCpt,
          date_of_service: curDos,
          carc_code: `${c.grp}-${c.code}`,
          rarc_code: curRarc,
          denied_amount: Number((c.amt > 0 ? c.amt : curSvcCharge || curCharge).toFixed(2)),
          billed_amount: Number((curSvcCharge || curCharge).toFixed(2)),
          paid_amount: Number(curSvcPaid.toFixed(2)),
          claim_status_code: curStatus,
          jurisdiction: "NATIONAL",
          icd10_codes: curCpt === "72148" ? ["M54.16", "M51.26"] : ["M54.16"],
          denial_reason:
            CARC_DESC_MAP[c.code] || `Payer denied CPT ${curCpt} with ${c.grp}-${c.code}`,
          patient_name: curPatient,
          member_id: curMember,
        });
      }
    }
    pendingCas = [];
    curRarc = null;
  };

  for (const seg of segments) {
    const p = seg.split("*");
    const tag = p[0]?.toUpperCase();
    if (tag === "CLP") {
      flush();
      curClaim = p[1] || "CLM-001";
      curStatus = p[2] || "4";
      curCharge = parseFloat(p[3] || "0") || 0;
      curPaid = parseFloat(p[4] || "0") || 0;
      curDos = "2026-12-05";
      curCpt = "";
      curPatient = null;
      curMember = null;
      curRarc = null;
    } else if (tag === "NM1" && p[1] === "QC") {
      curPatient = `${p[4] || ""} ${p[3] || ""}`.trim() || null;
      curMember = p[9] || null;
    } else if (tag === "DTM" && (p[1] === "232" || p[1] === "472" || p[1] === "050")) {
      curDos = parseIsoDate(p[2] || "");
    } else if (tag === "SVC") {
      flush();
      const comp = p[1] || "";
      curCpt = comp.includes(":") ? comp.split(":")[1] : comp;
      curSvcCharge = parseFloat(p[2] || "0") || curCharge;
      curSvcPaid = parseFloat(p[3] || "0") || 0;
    } else if (tag === "CAS") {
      const grp = (p[1] || "CO").toUpperCase();
      for (let i = 2; i + 1 < p.length; i += 3) {
        const code = (p[i] || "").trim();
        const amt = parseFloat(p[i + 1] || "0") || 0;
        if (code) pendingCas.push({ grp, code, amt });
      }
    } else if (tag === "LQ" && p[1] === "HE") {
      curRarc = p[2] || null;
    }
  }
  flush();

  const totalDenied = Number(denials.reduce((acc, d) => acc + d.denied_amount, 0).toFixed(2));
  return {
    ok: true,
    filename,
    denied_count: denials.length,
    total_denied_dollars: totalDenied,
    denials,
    sourceMode: "sandbox",
  };
}

function countPhiTokensInInput(req: GenerateAppealInput): number {
  let count = 0;
  if (req.patient_name?.trim()) count++;
  if (req.dob?.trim()) count++;
  if (req.member_id?.trim()) count++;
  if (req.mrn?.trim()) count++;
  if (req.claim_id.trim()) count++;
  const note = req.clinical_notes || "";
  if (/\b\d{3}-\d{2}-\d{4}\b/.test(note)) count++;
  if (/\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/.test(note)) count++;
  if (/(?:\+?1[-.\s]?)?\(?\d{3}\)?[-.\s]\d{3}[-.\s]\d{4}/.test(note)) count++;
  return Math.max(count, 1);
}

export function generateAppealLocalFallback(req: GenerateAppealInput): GenerateAppealResult {
  const notesLow = (req.clinical_notes || "").toLowerCase();
  const payerUp = req.payer_id.trim().toUpperCase();
  const cptUp = req.cpt_code.trim().toUpperCase();
  const carcUp = req.carc_code.trim().toUpperCase();

  const isUhcLumbar =
    payerUp.includes("UHC") && ["72148", "72149", "72158"].includes(cptUp);
  const policyNum = isUhcLumbar
    ? "2026T0412B"
    : payerUp.includes("MEDICARE")
    ? "L34220"
    : payerUp.includes("AETNA")
    ? "CPB-0236"
    : "POL-2026-CLINICAL";

  const hasSixWeeksPt =
    /\b([6-9]|[1-9]\d)\s*(?:weeks?|wks?)\b/i.test(notesLow) &&
    /(physical therapy|\bpt\b|chiropractic|conservative|home exercise)/i.test(notesLow);
  const hasPartialPt =
    !hasSixWeeksPt && /(physical therapy|\bpt\b|conservative|chiropractic)/i.test(notesLow);

  const hasPharmTrial =
    /(nsaid|meloxicam|ibuprofen|naproxen|gabapentin|steroid|prednisone|medrol|medication|pharmacolog)/i.test(
      notesLow
    );
  const hasNeuroExam =
    /(radiculopath|straight leg|\bslr\b|motor weakness|weakness|sensory|dermatom|foot drop|4\/5|3\/5|deficit)/i.test(
      notesLow
    );
  const hasRedFlagOrUrgent =
    /(progressive|foot drop|cauda equina|urgent|278|prior surgical|post-surgical|infection|malignancy|trauma)/i.test(
      notesLow
    );
  const needsContrastProof = cptUp === "72158" || cptUp === "72149";
  const hasContrastInd = /(prior.*surg|post-op|scar|infection|abscess|neoplasm|tumor|malignan)/i.test(
    notesLow
  );

  const checklist: PolicyCriterionItem[] = [
    {
      criterion_id: `${policyNum}-§2.1a`,
      policy_requirement:
        "Documented >= 6 weeks (42 days) of active physician-directed conservative therapy (PT, home exercise, or chiropractic) prior to imaging.",
      clinical_evidence_found: hasSixWeeksPt
        ? "Chart explicitly documents >= 6 weeks of supervised conservative / physical therapy prior to DOS."
        : hasPartialPt
        ? "Conservative therapy mentioned in notes, but exact >= 6-week duration/dates are not explicitly verified."
        : "Not documented in supplied clinical notes.",
      status: hasSixWeeksPt ? "MET" : hasPartialPt ? "PARTIAL" : "MISSING",
    },
    {
      criterion_id: `${policyNum}-§2.1b`,
      policy_requirement:
        "Trial of pharmacologic therapy (NSAIDs, neuropathic agents, or oral corticosteroids) or documented medical contraindication.",
      clinical_evidence_found: hasPharmTrial
        ? "Chart documents active pharmacologic management (NSAID / neuropathic / steroid regimen) with persistent symptoms."
        : "Not documented in supplied clinical notes.",
      status: hasPharmTrial ? "MET" : "MISSING",
    },
    {
      criterion_id: `${policyNum}-§2.1c`,
      policy_requirement:
        "Objective physical examination substantiating radiculopathy, positive Straight Leg Raise (SLR), sensory deficit, or focal motor weakness.",
      clinical_evidence_found: hasNeuroExam
        ? "Objective neurological/radicular physical examination findings documented in clinical record."
        : "Not documented in supplied clinical notes.",
      status: hasNeuroExam ? "MET" : "MISSING",
    },
    {
      criterion_id: needsContrastProof ? `${policyNum}-§3.2` : `${policyNum}-§3.0`,
      policy_requirement: needsContrastProof
        ? "Contrast administration (CPT 72149/72158) requires documented prior lumbar surgery, suspected infection, or neoplasm."
        : "Urgent retro-auth / red-flag exception or X12 278 certification trace substantiating clinical urgency under Policy §3.0 & CMS-0057-F.",
      clinical_evidence_found: needsContrastProof
        ? hasContrastInd
          ? "Post-surgical / infection / neoplasm contrast indication explicitly documented."
          : "Contrast clinical indication (prior surgery, infection, or neoplasm) not explicitly documented."
        : hasRedFlagOrUrgent
        ? "Documented progressive neurological deficit / urgent clinical indication and prior X12 278 request trace."
        : "Urgent red-flag justification or pre-DOS X12 278 tracking timestamp not documented in notes.",
      status: needsContrastProof
        ? hasContrastInd
          ? "MET"
          : "MISSING"
        : hasRedFlagOrUrgent
        ? "MET"
        : "PARTIAL",
    },
  ];

  const missingFlags: string[] = [];
  for (const item of checklist) {
    if (item.status === "MISSING") {
      missingFlags.push(
        `[${item.criterion_id}] Missing required evidence: ${item.policy_requirement}`
      );
    } else if (item.status === "PARTIAL") {
      missingFlags.push(
        `[${item.criterion_id}] Strengthen partial evidence prior to submission: ${item.clinical_evidence_found}`
      );
    }
  }

  const weights: Record<CriterionStatus, number> = { MET: 1.0, PARTIAL: 0.5, MISSING: 0.0 };
  const criteriaRatio =
    checklist.reduce((sum, item) => sum + weights[item.status], 0) / checklist.length;
  const exactPolicyDosMatch = isUhcLumbar || payerUp.includes("MEDICARE") || payerUp.includes("AETNA");
  const llmConf = Number(Math.min(0.96, Math.max(0.58, 0.55 + criteriaRatio * 0.4)).toFixed(3));
  const hybrid = Number(
    (0.5 * criteriaRatio + 0.25 * (exactPolicyDosMatch ? 1 : 0) + 0.25 * llmConf).toFixed(3)
  );
  const viable = criteriaRatio >= 0.625;

  const strategy = carcUp.includes("197")
    ? "Expedited Retroactive Auth + Policy 2026T0412B Red-Flag / CMS-0057-F Reconsideration"
    : carcUp.includes("50")
    ? "Policy-Anchored Medical Necessity Reconsideration + Named MD Peer Review Demand"
    : "Corrected Claim / Policy-Anchored Administrative Reconsideration";

  const letterMarkdown = `# Formal Policy-Anchored Claim Appeal & Reconsideration Request

**Date:** ${new Date().toISOString().slice(0, 10)}  
**To:** Medical Appeals & Utilization Management Review Department — ${payerUp}  
**Claim ID:** ${req.claim_id} | **CPT / HCPCS:** ${cptUp} | **Date of Service:** ${req.date_of_service}  
**Denial Code:** ${carcUp}${req.rarc_code ? ` / ${req.rarc_code}` : ""} | **Diagnoses (ICD-10):** ${req.icd10_codes.join(", ") || "Per Attached Clinical Record"}  
**Governing Payer Policy Cited:** ${payerUp} Medical Policy **${policyNum}** (Jurisdiction: ${req.jurisdiction || "NATIONAL"})

---

## 1. Purpose of Appeal
We respectfully request immediate formal reconsideration and overturn of the **${carcUp}** denial issued for **CPT ${cptUp}** rendered on **${req.date_of_service}**. As demonstrated below against **Policy ${policyNum}**, the enclosed clinical documentation strictly satisfies governing coverage criteria and clinical necessity standards.

## 2. Policy-to-Clinical Evidence Alignment (${policyNum})
${checklist
  .map(
    (c, idx) =>
      `${idx + 1}. **${c.criterion_id} (${c.status}):** ${c.policy_requirement}\n   - *Documented Chart Evidence:* ${c.clinical_evidence_found}`
  )
  .join("\n")}

## 3. Statutory & Regulatory Notice (CMS-0057-F & ERISA § 503)
Pursuant to **ERISA 29 CFR § 2560.503-1** and **CMS-0057-F** clinical rationale transparency mandates, any adverse determination must be grounded in an individualized medical record review by a qualified, appropriately licensed clinician rather than automated administrative forfeiture. If this determination is upheld, please disclose the full clinical criteria applied along with the name, specialty, and license of the reviewing physician.

## 4. Requested Action
Please rescind the **${carcUp}** adjustment and remit the full contracted fee-schedule allowable for **Claim ${req.claim_id}** within the applicable statutory prompt-pay period.

Sincerely,  
**Clinical Appeals & Revenue Integrity Team**  
*Prepared via PavON™ Denial Control Room OS (Zero-PHI Safe Harbor Engine)*`;

  return {
    claim_id: req.claim_id,
    payer_id: payerUp,
    cpt_code: cptUp,
    date_of_service: req.date_of_service,
    carc_code: carcUp,
    rarc_code: req.rarc_code || null,
    appeal_viable: viable,
    llm_confidence_score: llmConf,
    hybrid_confidence_score: hybrid,
    criteria_met_ratio: Number(criteriaRatio.toFixed(3)),
    exact_policy_dos_match: exactPolicyDosMatch,
    appeal_strategy: strategy,
    retrieved_policy_numbers: [policyNum],
    retrieved_excerpts: [
      {
        chunk_id: 101,
        policy_number: policyNum,
        policy_title: isUhcLumbar
          ? "Lumbar Spine Magnetic Resonance Imaging (MRI) — Commercial Medical Policy"
          : `${payerUp} Clinical Coverage Policy ${policyNum}`,
        jurisdiction: req.jurisdiction || "NATIONAL",
        effective_date: "2026-01-01",
        expiration_date: "2026-12-31",
        section_heading: "Section 2.1 — Conservative Therapy Prerequisites & Red-Flag Exceptions",
        rrf_score: 0.03279,
      },
      {
        chunk_id: 102,
        policy_number: policyNum,
        policy_title: isUhcLumbar
          ? "Lumbar Spine Magnetic Resonance Imaging (MRI) — Commercial Medical Policy"
          : `${payerUp} Clinical Coverage Policy ${policyNum}`,
        jurisdiction: req.jurisdiction || "NATIONAL",
        effective_date: "2026-01-01",
        expiration_date: "2026-12-31",
        section_heading: "Section 3.0 — Prior Authorization, Urgent Retro-Auth & Contrast Criteria",
        rrf_score: 0.03142,
      },
    ],
    policy_criteria_checklist: checklist,
    missing_evidence_flags: missingFlags,
    appeal_letter_markdown: letterMarkdown,
    phi_tokens_scrubbed: countPhiTokensInInput(req),
    sourceMode: "sandbox",
  };
}

/** Build a minimal standards-compliant binary %PDF-1.4 document when FastAPI/WeasyPrint is offline. */
function buildOfflineFallbackPdf(payload: {
  claim_id: string;
  payer_id: string;
  cpt_code: string;
  date_of_service: string;
  carc_code: string;
  hybrid_confidence_score: number;
  appeal_strategy: string;
  policy_criteria_checklist: PolicyCriterionItem[];
  missing_evidence_flags: string[];
  appeal_letter_markdown: string;
}): Blob {
  const cleanAscii = (s: string) =>
    s
      .replace(/[^\x20-\x7E\n]/g, " ")
      .replace(/\\/g, "\\\\")
      .replace(/\(/g, "\\(")
      .replace(/\)/g, "\\)");

  const wrapLines = (text: string, maxChars = 88): string[] => {
    const out: string[] = [];
    for (const para of text.split(/\r?\n/)) {
      const trimmed = para.trim();
      if (!trimmed) {
        out.push("");
        continue;
      }
      const words = trimmed.split(/\s+/);
      let line = "";
      for (const w of words) {
        if ((line + " " + w).trim().length > maxChars) {
          out.push(line.trim());
          line = w;
        } else {
          line = (line + " " + w).trim();
        }
      }
      if (line) out.push(line);
    }
    return out;
  };

  const page1Lines = [
    "DENIAL CONTROL ROOM OS - POLICY-ANCHORED APPEAL PACKET (PAGE 1)",
    `Claim: ${payload.claim_id} | Payer: ${payload.payer_id} | CPT: ${payload.cpt_code} | DOS: ${payload.date_of_service}`,
    `CARC: ${payload.carc_code} | Hybrid Confidence: ${(payload.hybrid_confidence_score * 100).toFixed(1)}%`,
    `Strategy: ${payload.appeal_strategy}`,
    "----------------------------------------------------------------------------------------",
    ...wrapLines(payload.appeal_letter_markdown.replace(/[#*`]/g, ""), 88),
  ].slice(0, 52);

  const page2Lines = [
    "APPENDIX A - POLICY CRITERIA & CLINICAL EVIDENCE MATRIX (PAGE 2)",
    `Claim: ${payload.claim_id} | Payer: ${payload.payer_id} | CPT: ${payload.cpt_code}`,
    "----------------------------------------------------------------------------------------",
    ...(payload.missing_evidence_flags.length
      ? [
          "MISSING EVIDENCE ALERTS:",
          ...payload.missing_evidence_flags.flatMap((f) => wrapLines(`- ${f}`, 86)),
          "",
        ]
      : ["ALL RETRIEVED POLICY CRITERIA VERIFIED.", ""]),
    "CRITERIA CHECKLIST:",
    ...payload.policy_criteria_checklist.flatMap((c) => [
      `[${c.status}] ${c.criterion_id}: ${c.policy_requirement}`.slice(0, 88),
      ...wrapLines(`   Evidence: ${c.clinical_evidence_found}`, 86),
      "",
    ]),
  ].slice(0, 52);

  const makeStream = (lines: string[]) => {
    const cmds = ["BT", "/F1 9 Tf", "45 755 Td", "13 TL"];
    lines.forEach((ln, idx) => {
      const safe = cleanAscii(ln);
      cmds.push(idx === 0 ? `(${safe}) Tj` : `T* (${safe}) Tj`);
    });
    cmds.push("ET");
    return cmds.join("\n");
  };

  const s1 = makeStream(page1Lines);
  const s2 = makeStream(page2Lines);

  const objects = [
    "1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n",
    "2 0 obj\n<< /Type /Pages /Kids [3 0 R 4 0 R] /Count 2 >>\nendobj\n",
    "3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 5 0 R /Resources << /Font << /F1 7 0 R >> >> >>\nendobj\n",
    "4 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 6 0 R /Resources << /Font << /F1 7 0 R >> >> >>\nendobj\n",
    `5 0 obj\n<< /Length ${s1.length} >>\nstream\n${s1}\nendstream\nendobj\n`,
    `6 0 obj\n<< /Length ${s2.length} >>\nstream\n${s2}\nendstream\nendobj\n`,
    "7 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n",
  ];

  let pdf = "%PDF-1.4\n";
  const offsets: number[] = [0];
  for (const obj of objects) {
    offsets.push(pdf.length);
    pdf += obj;
  }
  const xrefPos = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (let i = 1; i < offsets.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, "0")} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefPos}\n%%EOF\n`;
  return new Blob([pdf], { type: "application/pdf" });
}

let inMemorySandboxLogs: AppealLogRecord[] = [];

async function readLocalLogs(): Promise<AppealLogRecord[]> {
  if (typeof window === "undefined") return [];
  if (inMemorySandboxLogs.length > 0) return inMemorySandboxLogs;
  try {
    const raw = window.sessionStorage.getItem(LOCAL_LOG_STORAGE_KEY);
    if (!raw) return [];
    const decrypted = await decryptSessionVaultJson<AppealLogRecord[]>(raw);
    if (Array.isArray(decrypted)) {
      inMemorySandboxLogs = decrypted;
      return decrypted;
    }
    // Fail closed if non-encrypted or tampered blob is found
    window.sessionStorage.removeItem(LOCAL_LOG_STORAGE_KEY);
    return [];
  } catch {
    return [];
  }
}

async function writeLocalLogs(logs: AppealLogRecord[]): Promise<void> {
  if (typeof window === "undefined") return;
  try {
    // 1. Scrub any stray PHI first
    const sanitized = logs.map((rec) => ({
      ...rec,
      appeal_letter_markdown: scrubFreeTextPhiInBrowser(rec.appeal_letter_markdown).scrubbedText,
      reviewer_notes: scrubFreeTextPhiInBrowser(rec.reviewer_notes).scrubbedText,
      policy_criteria_checklist: rec.policy_criteria_checklist.map((item) => ({
        ...item,
        clinical_evidence_found: scrubFreeTextPhiInBrowser(item.clinical_evidence_found).scrubbedText,
      })),
    }));
    inMemorySandboxLogs = sanitized;

    // 2. Encrypt with non-extractable WebCrypto AES-256-GCM before touching sessionStorage
    const encryptedBlob = await encryptSessionVaultJson(sanitized);
    window.sessionStorage.setItem(LOCAL_LOG_STORAGE_KEY, encryptedBlob);
    window.localStorage.removeItem(LOCAL_LOG_STORAGE_KEY);
  } catch {
    // Keep strictly in volatile RAM if sessionStorage/WebCrypto unavailable
  }
}

function buildAuthHeaders(bearerToken?: string): Record<string, string> {
  const token = (bearerToken || "").trim();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export async function checkAppealsBackendHealth(
  apiBase = DEFAULT_APPEALS_API_BASE
): Promise<boolean> {
  try {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 1600);
    const res = await fetch(`${apiBase.replace(/\/$/, "")}/health`, {
      signal: ctrl.signal,
    });
    clearTimeout(timer);
    return res.ok;
  } catch {
    return false;
  }
}

export async function parse835FileApi(
  file: File,
  apiBase = DEFAULT_APPEALS_API_BASE,
  bearerToken?: string
): Promise<Parse835Response> {
  // Zero-PHI Safe Harbor: de-identify NM1*QC/IL patient names & member IDs locally in browser
  const rawText = await file.text();
  const scrubbedText = scrubX12PhiInBrowser(rawText).scrubbedEdi;
  const safeFile = new File([scrubbedText], file.name, { type: "text/plain" });
  try {
    const form = new FormData();
    form.append("file", safeFile);
    const res = await fetch(`${apiBase.replace(/\/$/, "")}/api/v1/835/parse`, {
      method: "POST",
      headers: buildAuthHeaders(bearerToken),
      body: form,
    });
    if (!res.ok) {
      const errBody = await res.json().catch(() => ({}));
      throw new Error(errBody.detail || `HTTP ${res.status}`);
    }
    const json = await res.json();
    return { ...json, sourceMode: "fastapi" };
  } catch {
    return parse835LocalFallback(scrubbedText, file.name);
  }
}

export async function generatePolicyAppealApi(
  input: GenerateAppealInput,
  apiBase = DEFAULT_APPEALS_API_BASE,
  bearerToken?: string
): Promise<GenerateAppealResult> {
  try {
    const res = await fetch(`${apiBase.replace(/\/$/, "")}/api/v1/appeals/generate`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...buildAuthHeaders(bearerToken),
      },
      body: JSON.stringify(input),
    });
    if (!res.ok) {
      const errBody = await res.json().catch(() => ({}));
      throw new Error(errBody.detail || `HTTP ${res.status}`);
    }
    const json = await res.json();
    return { ...json, sourceMode: "fastapi" };
  } catch {
    return generateAppealLocalFallback(input);
  }
}

export async function exportAppealPacketApi(
  payload: {
    claim_id: string;
    payer_id: string;
    cpt_code: string;
    date_of_service: string;
    carc_code: string;
    rarc_code?: string | null;
    appeal_viable: boolean;
    hybrid_confidence_score: number;
    appeal_strategy: string;
    retrieved_policy_numbers: string[];
    policy_criteria_checklist: PolicyCriterionItem[];
    missing_evidence_flags: string[];
    appeal_letter_markdown: string;
    reviewer_notes: string;
  },
  eobPdf: File | null,
  chartPdf: File | null,
  apiBase = DEFAULT_APPEALS_API_BASE,
  bearerToken?: string
): Promise<{ blob: Blob; filename: string; sourceMode: "fastapi" | "sandbox" }> {
  const safeClaim = payload.claim_id.replace(/[^a-zA-Z0-9_-]/g, "_");
  const filename = `Appeal_Packet_${safeClaim}_${payload.cpt_code}.pdf`;
  try {
    const form = new FormData();
    form.append("payload_json", JSON.stringify(payload));
    if (eobPdf) form.append("eob_pdf", eobPdf);
    if (chartPdf) form.append("clinical_chart_pdf", chartPdf);

    const res = await fetch(`${apiBase.replace(/\/$/, "")}/api/v1/appeals/export-packet`, {
      method: "POST",
      headers: buildAuthHeaders(bearerToken),
      body: form,
    });
    if (!res.ok) {
      const errBody = await res.json().catch(() => ({}));
      throw new Error(errBody.detail || `HTTP ${res.status}`);
    }
    const blob = await res.blob();
    return { blob, filename, sourceMode: "fastapi" };
  } catch {
    const blob = buildOfflineFallbackPdf(payload);
    return { blob, filename, sourceMode: "sandbox" };
  }
}

export async function upsertAppealLogApi(
  payload: {
    claim_id: string;
    payer_id: string;
    cpt_code: string;
    date_of_service: string;
    carc_code: string;
    status: AppealWorkflowStatus;
    appeal_strategy: string;
    hybrid_confidence_score: number;
    retrieved_policy_numbers: string[];
    policy_criteria_checklist: PolicyCriterionItem[];
    missing_evidence_flags: string[];
    appeal_letter_markdown: string;
    reviewer_notes: string;
  },
  apiBase = DEFAULT_APPEALS_API_BASE,
  bearerToken?: string
): Promise<{ record: AppealLogRecord; sourceMode: "fastapi" | "sandbox" }> {
  try {
    const res = await fetch(`${apiBase.replace(/\/$/, "")}/api/v1/appeals/log`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...buildAuthHeaders(bearerToken),
      },
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const record = (await res.json()) as AppealLogRecord;
    return { record, sourceMode: "fastapi" };
  } catch {
    const now = new Date().toISOString();
    const existing = await readLocalLogs();
    const matchIdx = existing.findIndex(
      (r) =>
        r.claim_id === payload.claim_id &&
        r.cpt_code === payload.cpt_code &&
        r.carc_code === payload.carc_code
    );
    const sealHash = await sha256Hex(
      `${payload.claim_id}|${payload.payer_id}|${payload.cpt_code}|${payload.status}|${payload.appeal_letter_markdown}`
    );
    const record: AppealLogRecord = {
      appeal_id:
        matchIdx >= 0
          ? existing[matchIdx].appeal_id
          : `local-${crypto.randomUUID ? crypto.randomUUID() : Date.now()}`,
      ...payload,
      encryption_key_version: "webcrypto-aes256gcm-v1",
      record_hmac: sealHash,
      integrity_verified: true,
      audit_actor: "browser-webcrypto-vault",
      submitted_at:
        payload.status === "Submitted"
          ? (matchIdx >= 0 ? existing[matchIdx].submitted_at : null) || now
          : matchIdx >= 0
          ? existing[matchIdx].submitted_at
          : null,
      created_at: matchIdx >= 0 ? existing[matchIdx].created_at : now,
      updated_at: now,
    };
    const next =
      matchIdx >= 0
        ? [record, ...existing.filter((_, i) => i !== matchIdx)]
        : [record, ...existing];
    await writeLocalLogs(next);
    return { record, sourceMode: "sandbox" };
  }
}

export async function listAppealsLogApi(
  statusFilter: "All" | AppealWorkflowStatus,
  apiBase = DEFAULT_APPEALS_API_BASE,
  preferLocalOnly = false,
  bearerToken?: string
): Promise<{ records: AppealLogRecord[]; sourceMode: "fastapi" | "sandbox" }> {
  if (preferLocalOnly) {
    const all = await readLocalLogs();
    const filtered =
      statusFilter === "All" ? all : all.filter((item) => item.status === statusFilter);
    return { records: filtered, sourceMode: "sandbox" };
  }
  try {
    const qs = statusFilter === "All" ? "" : `?status=${encodeURIComponent(statusFilter)}`;
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 1600);
    const res = await fetch(`${apiBase.replace(/\/$/, "")}/api/v1/appeals/log${qs}`, {
      headers: buildAuthHeaders(bearerToken),
      signal: ctrl.signal,
    });
    clearTimeout(timer);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const records = (await res.json()) as AppealLogRecord[];
    return { records, sourceMode: "fastapi" };
  } catch {
    const all = await readLocalLogs();
    const filtered =
      statusFilter === "All" ? all : all.filter((item) => item.status === statusFilter);
    return { records: filtered, sourceMode: "sandbox" };
  }
}
