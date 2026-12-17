export interface IndustryBenchmarkStat {
  id: string;
  metric: string;
  label: string;
  detail: string;
  source: string;
  accent: "coral" | "champagne" | "cyan" | "mint";
}

export type FieldTrapDomain =
  | "Clearinghouse & Portals"
  | "Medicare Advantage & Audits"
  | "Credentialing & Eligibility"
  | "PLB, COB & Telehealth";

export interface FrontlinePayerTrap {
  id: string;
  domain: FieldTrapDomain;
  title: string;
  carcCodes: string[];
  sourceSignal: string;
  financialRisk: string;
  frontlineReality: string;
  whyTeamsLose: string;
  provenCounterPlaybook: string[];
  copyableActionTemplate: string;
}

export const INDUSTRY_2026_BENCHMARKS: IndustryBenchmarkStat[] = [
  {
    id: "kodiak-leakage",
    metric: "$48.4B",
    label: "US Hospital Revenue Leakage (+25% YoY)",
    detail: "Spiked from $38.6B (2024) to $48.4B (2025), driven primarily by clinical & RFI denials on high-value claims.",
    source: "Kodiak Solutions Benchmarking",
    accent: "coral",
  },
  {
    id: "experian-rising",
    metric: "75% / 89%",
    label: "Rising Denials · #1 RCM Priority",
    detail: "75% of US providers report rising denials; 40% experience ≥10% denial rates; 89% rank denial reduction a top priority.",
    source: "Experian Health State of Claims",
    accent: "champagne",
  },
  {
    id: "experian-drivers",
    metric: "53% · 78%",
    label: "Non-Covered Driver · Faster Rule Churn",
    detail: "53% cite 'Services Not Covered' as a top-3 denial cause while 78% report payer policies changing faster than ever.",
    source: "Experian Health State of Claims",
    accent: "cyan",
  },
  {
    id: "kff-ma-overturn",
    metric: "~80%+",
    label: "Medicare Advantage Appeal Overturn",
    detail: "Only ~10%–11% of MA prior-auth denials are formally appealed, yet ~80%+ are overturned when escalated — proving huge avoidable loss.",
    source: "KFF Federal MA Audit Data",
    accent: "mint",
  },
  {
    id: "aha-admin-cost",
    metric: "$18B / yr",
    label: "Spent Fighting Wrongful Denials",
    detail: "Out of ~$43B in hospital claims-collection admin costs, ~$18B/yr goes strictly to reworking and overturning insurer denials.",
    source: "AHA / Industry RCM Benchmarks",
    accent: "coral",
  },
  {
    id: "experian-ai",
    metric: "90% · 84%",
    label: "Manual Rework Burden vs. AI Readiness",
    detail: "Up to 90% of denials still require manual review; 84% of providers believe AI improves claims accuracy & denial prevention.",
    source: "Experian Health State of Claims",
    accent: "mint",
  },
];

export const FRONTLINE_PAYER_TRAPS: FrontlinePayerTrap[] = [
  {
    id: "records-black-hole",
    domain: "Clearinghouse & Portals",
    title: "The 'Records Never Received' X12 275 Black Hole (Availity / Optum)",
    carcCodes: ["CO-16", "CO-252", "N290"],
    sourceSignal: "r/MedicalBilling · r/MedicalCoding · Clearinghouse Ops",
    financialRisk: "High — Timely Filing Expiration (CO-29) on Stalled Appeals",
    frontlineReality:
      "Clearinghouses (Optum iEDI, Availity) mark X12 275 clinical attachments as 'Transmission Accepted,' even when downstream payers silently drop unsupported electronic attachments or leave portal uploads in unworked queues.",
    whyTeamsLose:
      "Billers trust the clearinghouse 'accepted' green checkmark and wait 45 days until the payer issues CO-16/CO-252 ('records never received'), leaving days before the appeal window closes.",
    provenCounterPlaybook: [
      "Never treat clearinghouse acceptance as payer receipt on claims >$1,500; require payer-side portal confirmation ID or fax transmission sheet showing full page count.",
      "Audit raw 837 PWK segment control numbers to ensure clearinghouse remapping did not strip the attachment control key.",
      "Set an automated 14-day pended-records tracer in AR workqueues so missing records are re-escalated well inside the timely window.",
    ],
    copyableActionTemplate:
      "RE: Proof of Timely Clinical Records Submission — Claim #[ID] (PWK Control #[PWK])\nAttached are (1) complete clinical records packet, (2) original timestamped transmission confirmation showing [X] pages accepted on [DATE], and (3) PWK attachment control number. Please re-open adverse CO-16/CO-252 determination and adjudicate based on timely receipt.",
  },
  {
    id: "co16-rarc-suppression",
    domain: "Clearinghouse & Portals",
    title: "CO-16 Container-Code Blind Spot & Suppressed Line-Level RARCs",
    carcCodes: ["CO-16", "MA130", "M76"],
    sourceSignal: "r/MedicalBilling · Frontline AR Analysts",
    financialRisk: "Medium-High — Infinite Blind Resubmission Loops & CO-18",
    frontlineReality:
      "Many Practice Management summary screens display only claim-level 'CO-16 (Lacks Information)' while hiding the service-line RARC (LQ*HE* segment) that specifies the exact missing element (e.g., M76 missing diagnosis pointer, MA130 unprocessable, N290 missing rendering NPI).",
    whyTeamsLose:
      "Junior billers blindly resubmit the identical claim, triggering secondary CO-18 duplicate denials and burning $43+ per rework cycle without touching the broken X12 field.",
    provenCounterPlaybook: [
      "Enforce mandatory raw 835 ERA inspection (SVC + CAS + LQ*HE*) on every CO-16 before initiating a corrected claim.",
      "Cross-check Loop 2300/2400 REF*G1 auth mapping and rendering NPI (NM1*82) to confirm clearinghouse edits did not drop required segments.",
      "Verify whether MA130 unprocessable claims require a brand-new original submission (CLM05-3 = 1) rather than a Freq Code 7 replacement.",
    ],
    copyableActionTemplate:
      "INTERNAL AR CHECKLIST — CO-16 RAW 835 AUDIT:\n1. Extract exact line-level LQ*HE* RARC code from raw 835 ERA (do not rely on PM summary).\n2. Verify NM1*82 Rendering NPI, SV107 Dx Pointer, and REF*G1 Auth segment in outbound 837P.\n3. If paired with MA130, refile as clean original claim (not appeal) within timely window.",
  },
  {
    id: "ma-two-midnight-downgrade",
    domain: "Medicare Advantage & Audits",
    title: "MA Two-Midnight Rule 'Snooze Button' & Inpatient-to-Observation Downgrades",
    carcCodes: ["CO-50", "CO-96", "N115"],
    sourceSignal: "Kodiak Solutions · HFMA · Hospital Utilization Review Blogs",
    financialRisk: "Critical — $6,000 to $14,000 Reimbursement Drop per Stay",
    frontlineReality:
      "Even though CMS-4201-F mandates that Medicare Advantage plans honor the Two-Midnight Rule, CMS clarified that the 'Two-Midnight Presumption' does not automatically bind MA plans — letting MA payers retroactively downgrade inpatient stays to outpatient observation.",
    whyTeamsLose:
      "Admitting notes document clinical care well, but fail to explicitly state the physician's reasonable expectation of a 2-midnight hospital stay at the time of admission.",
    provenCounterPlaybook: [
      "Embed an explicit 'Two-Midnight Clinical Expectation Attestation' prompt in EHR inpatient admission orders.",
      "Trigger concurrent Physician Advisor peer-to-peer review within 24 hours whenever an MA plan denies inpatient status using proprietary Milliman/InterQual criteria more restrictive than CMS FFS rules.",
      "Escalate systemic MA Two-Midnight violations with CMS-4201-F (42 CFR § 422.101) citations and log for annual CMS MA compliance reporting.",
    ],
    copyableActionTemplate:
      "RE: Inpatient Level-of-Care Appeal — Violation of CMS-4201-F Two-Midnight Rule (42 CFR § 422.101)\nAt admission, the attending physician documented a reasonable clinical expectation requiring hospital-level care spanning at least two midnights based on [ACUTE INDICATORS]. Under 42 CFR § 422.101(b)(2), Medicare Advantage plans may not apply internal criteria more restrictive than Traditional Medicare Two-Midnight criteria. Requesting immediate restoration of Inpatient DRG reimbursement.",
  },
  {
    id: "sepsis-drg-validation",
    domain: "Medicare Advantage & Audits",
    title: "Sepsis MS-DRG 871 Clinical Validation Downgrades (Optum / Cotiviti Audits)",
    carcCodes: ["CO-50", "CO-150", "N115"],
    sourceSignal: "Becker's Hospital Review · ACDIS · AAPC Inpatient Auditors",
    financialRisk: "Critical — $8,500+ DRG Weight Erosion per Audited Chart",
    frontlineReality:
      "Commercial and MA post-payment auditors aggressively target MS-DRG 871 (Sepsis w/ MCC) by imposing rigid Sepsis-3 / SOFA definitions retrospectively — stripping sepsis even when the attending physician explicitly documented and treated it.",
    whyTeamsLose:
      "Teams send generic ICD-10 Coding Clinic citations to fight a Clinical Validation denial (or vice versa), failing to prove acute physiological organ dysfunction and treatment intensity.",
    provenCounterPlaybook: [
      "Separate Coding Validation (defend via ICD-10 Guidelines & AHA Coding Clinic) from Clinical Validation (defend via serial lactates, WBC/bands, hemodynamic instability, IV fluid resuscitation & broad-spectrum antibiotics).",
      "Capture explicit attending clinical rationale and organ-dysfunction linkage concurrently via CDI before discharge.",
      "Invoke physician advisor P2P escalation challenging unilateral payer substitution of Sepsis-3 where Sepsis-2/SIRS clinical criteria guided active inpatient care.",
    ],
    copyableActionTemplate:
      "RE: MS-DRG 871 Sepsis Clinical Validation Rebuttal\nThis audit represents a clinical validation dispute, not a coding error. Objective clinical indicators supporting acute sepsis with organ dysfunction include: [Lactate / WBC / MAP / Creatinine shift] treated with emergent IV crystalloid resuscitation and broad-spectrum parenteral antibiotics. Per AHA Coding Clinic and attending clinical judgment, Sepsis principal diagnosis is fully substantiated.",
  },
  {
    id: "caqh-120-silent-drop",
    domain: "Credentialing & Eligibility",
    title: "CAQH DataSpring 120-Day Re-Attestation Lapse 'Silent Denials'",
    carcCodes: ["CO-185", "CO-B7", "CO-170"],
    sourceSignal: "Medical Billing Blogs · Credentialing & Provider Enrollment Forums",
    financialRisk: "Critical — 100% Claim Stoppage for Affected Rendering NPI",
    frontlineReality:
      "When a clinician misses the 120-day CAQH re-attestation deadline (often because automated CAQH reminders hit spam), commercial payer credentialing feeds silently sever enrollment status without warning letters — flooding 835 remits with CO-185 / CO-B7 weeks later.",
    whyTeamsLose:
      "Billers call standard payer claims customer service (who cannot edit credentialing tables) and resubmit claims repeatedly while the provider remains unlinked in the payer's network file.",
    provenCounterPlaybook: [
      "Track every provider's CAQH attestation on an internal 90-day calendar buffer (30 days ahead of the 120-day hard cutoff) with a named RCM owner.",
      "Verify active payer data-access authorization inside CAQH DataSpring whenever a new Tax ID, clinic address, or malpractice certificate updates.",
      "On CO-185/CO-B7 spikes, bypass general billing support and contact Payer Network Management directly to trigger a manual CAQH data pull + retro-effective status check.",
    ],
    copyableActionTemplate:
      "CREDENTIALING ESCALATION — CAQH RE-ATTESTATION MANUAL PULL REQUEST\nProvider: [Name] | Rendering NPI: [10-digit] | TIN: [TIN] | CAQH ID: [ID]\nCAQH DataSpring profile was re-attested and authorized for [Payer Name] on [DATE]. Please execute an expedited manual credentialing pull, restore active participating status effective [DOS], and confirm claim reprocessing pathway for impacted CO-185/CO-B7 claims.",
  },
  {
    id: "aca-grace-period-clawback",
    domain: "Credentialing & Eligibility",
    title: "ACA Exchange 90-Day Grace Period Retroactive Terminations & Clawbacks",
    carcCodes: ["CO-27", "PR-27", "CO-26"],
    sourceSignal: "US RCM Front-End Operations Blogs · Outpatient Clinic Directors",
    financialRisk: "High — Elective Procedures Turned into Instant Self-Pay Bad Debt",
    frontlineReality:
      "Marketplace (ACA QHP) enrollees who stop paying premiums enter a 90-day federal grace period. During months 2 and 3, standard 270/271 eligibility checks still return 'Active,' yet payers pend or retroactively recoup all month 2–3 claims if the patient defaults.",
    whyTeamsLose:
      "Front-desk teams see green 'Active Coverage' on standard batch RTE and schedule expensive imaging or elective surgeries without seeing the grace-period delinquency flag.",
    provenCounterPlaybook: [
      "Inspect 271 benefit response messages (MSG segments) and payer portals specifically for 'Grace Period / Delinquent Premium' flags on all ACA Exchange plans.",
      "Require pre-service financial counseling and signed patient financial responsibility notice before non-emergent care during grace-period months 2–3.",
      "Automate month-1 vs month-2/3 claim tracking since payers remain legally liable for Month 1 grace-period claims under 45 CFR § 156.270.",
    ],
    copyableActionTemplate:
      "RE: ACA Grace Period Month-1 Statutory Payment Enforcement (45 CFR § 156.270)\nDate of service [DOS] occurred during Month 1 of the member's 90-day ACA grace period. Under 45 CFR § 156.270(d)(1), QHP issuers are federally required to pay all appropriate claims for services rendered during the first month of the grace period regardless of subsequent policy termination. Requesting immediate reprocessing.",
  },
  {
    id: "plb-phantom-recoupment",
    domain: "PLB, COB & Telehealth",
    title: "835 PLB (Provider-Level Balance) Phantom Overpayment Recoupments",
    carcCodes: ["PLB-WO", "PLB-FB", "PLB-CS"],
    sourceSignal: "RCM Cash-Posting Specialists · Revenue Integrity Blogs",
    financialRisk: "High — Silent Net Deposit Erosion Unseen in Claim-Level Queues",
    frontlineReality:
      "Instead of issuing formal claim-level denials with appeal rights, payers deduct alleged historical 'overpayments' directly from current unrelated claim checks via 835 PLB segments — causing unexplained short deposits.",
    whyTeamsLose:
      "Auto-posting routines reconcile individual CLP loops cleanly while burying PLB negative offsets in general ledger suspense accounts, letting state recoupment dispute deadlines expire unchallenged.",
    provenCounterPlaybook: [
      "Configure 835 ingestion to flag every PLB segment (WO Overpayment Recovery, FB Forwarding Balance, CS Adjustment) into an immediate Revenue Integrity review queue.",
      "Cross-check every PLB takeback against state statutory lookback limits (typically 12–24 months) and mandatory advance written recoupment notice laws.",
      "Challenge unnotified or out-of-window cross-claim offsets immediately citing state prompt-pay & recoupment statutes.",
    ],
    copyableActionTemplate:
      "RE: Formal Dispute of Unverified 835 PLB Recoupment Offset (EFT #[EFT] · Amount: $[AMT])\nRemittance EFT #[EFT] reflects a PLB-WO deduction of $[AMT] against unrelated current patient claims without required advance written notice / within prohibited statutory lookback window. Please provide itemized claim-level audit authority or refund the offset within 30 days.",
  },
  {
    id: "cob-pingpong-telehealth",
    domain: "PLB, COB & Telehealth",
    title: "COB 'Primacy Ping-Pong' & Strict Telehealth POS 10 / Mod 95 Rejections",
    carcCodes: ["CO-22", "OA-23", "CO-4"],
    sourceSignal: "AAPC Forums · r/MedicalBilling · Telehealth Compliance Blogs",
    financialRisk: "Medium-High — Timely Filing Losses (CO-29) & Virtual Care Write-Offs",
    frontlineReality:
      "Dual-insured patients trigger endless COB ping-pong where Payer A and Payer B each insist the other is primary until timely filing expires. Simultaneously, virtual care claims using mismatched POS 10 (patient home) vs POS 02 (non-home) or wrong Mod 95 (video) / Mod 93 (audio-only) auto-reject.",
    whyTeamsLose:
      "Billers flip COB claims back and forth passively across 3–4 billing cycles, while intake staff forget to log the patient's physical location at the start of telehealth visits.",
    provenCounterPlaybook: [
      "Hard-stop COB ping-pong at Iteration #2: initiate a documented 3-way payer call using NAIC Birthday Rule / Medicare MSP primacy logic, or file a State DOI grievance.",
      "Lock physical patient location at virtual check-in: POS 10 = patient at home, POS 02 = non-home originating site; enforce Mod 95 (real-time audio-video) vs Mod 93 (audio-only).",
      "Always transmit Loop 2320/2430 SVD + CAS primary adjudication segments electronically when billing secondary OA-23 claims.",
    ],
    copyableActionTemplate:
      "COB PRIMACY & TELEHEALTH PRE-DROP GUARDRAIL:\n1. COB Iteration #2 Rule: Apply NAIC Birthday Rule / MSP Working-Aged Rule -> escalate via 3-way payer call + attach primary EOB in Loop 2320.\n2. Telehealth Check-In Gate: Verify Patient Physical Location (POS 10 Home vs POS 02 Non-Home) + Modality (Mod 95 Video vs Mod 93 Audio-Only) prior to 837P drop.",
  },
];
