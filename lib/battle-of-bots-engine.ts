import {
  SAMPLE_837P_PRESETS,
  scrubEdi837pBatch,
  DEMO_EVALUATION_DATE,
  type GateVerdict,
} from "@/lib/pre-clearinghouse-engine";

export type DefenseTier = "manual" | "copilot" | "autonomous";

export type PayerBotCategory =
  | "CLINICAL_DENIAL"
  | "PRIOR_AUTH_UM"
  | "CODING_DOWNCODE"
  | "REPRICING_CLAWBACK"
  | "PAYMENT_STALL";

export type ReactionVectorPhase =
  | "PRE_FLIGHT_837P"
  | "COUNTER_AI_140MS"
  | "X12_REMIT_PATCH"
  | "STATUTORY_ESCALATION"
  | "EHR_VACCINE_2FA";

export interface AutonomousReactionVector {
  vectorId: string;
  phase: ReactionVectorPhase;
  channelLabel: string;
  triggerCondition: string;
  autonomousAction: string;
  x12OrFhirPatch: string;
  statutoryHammer: string;
  paymentImpactLabel: string;
  requires2FA: boolean;
}

export interface PayerBotPlaybook {
  id: string;
  botCode: string;
  name: string;
  payerVendors: string[];
  category: PayerBotCategory;
  aliases: string[];
  payerTacticTitle: string;
  attackLatency: string;
  targetCarcs: string[];
  exploitedFriction: string;
  payerPlaybook: string;
  howBotCountersClaim: string[];
  crackedByPreFlight: string;
  crackedByCounterBot: string;
  ehrInoculationRule: string;
  cms0057Clause: string;
  sample837PresetIdx: number;
  baseBotAttackPct: number;
  multiVectorPaymentYieldPct: number;
  autonomousReactionVectors: AutonomousReactionVector[];
  sampleAppealRebuttal: string;
}

export const PAYER_BOT_PLAYBOOKS: PayerBotPlaybook[] = [
  {
    id: "pxdx-auto-reject",
    botCode: "BOT-01 · CIGNA PXDX",
    name: "Cigna PxDx Batch Clinical Reject Bot",
    payerVendors: ["Cigna", "Evernorth"],
    category: "CLINICAL_DENIAL",
    aliases: ["pxdx", "cigna", "evernorth", "batch clinical", "zero review", "procedure to dx", "co-50"],
    payerTacticTitle: "1.2-Second Zero-Review Procedure-to-Diagnosis Purge",
    attackLatency: "1.2s / claim",
    targetCarcs: ["CO-50", "CO-16", "M76"],
    exploitedFriction:
      "Rejects outpatient imaging, labs, and diagnostics in bulk whenever ICD-10 lacks strict LCD specificity, betting providers eat the $43 manual appeal cost.",
    payerPlaybook:
      "Cross-matches submitted CPT codes (72148, 70553, 82306) against narrow internal allowed-diagnosis lists and fires CAS*CO*50 without a medical director opening the patient chart.",
    howBotCountersClaim: [
      "Ingests outbound 837P SV1 line + HI*ABK primary ICD-10 and runs an automated binary CPT-to-ICD lookup table.",
      "Any unspecified or secondary diagnosis not on Cigna's narrow PxDx list is batch-signed by a medical director at ~1.2s per claim with zero EHR clinical review.",
      "Emits generic CAS*CO*50 / M76 boilerplate banking on <35% provider appeal rates due to manual nurse-chart abstraction friction.",
    ],
    crackedByPreFlight:
      "837P Gate 4 validates CMS LCD/NCD & payer specificity tables (e.g., M54.50 -> M54.16 radiculopathy + conservative therapy duration) BEFORE clearinghouse release — blocking the denial at 0 days A/R.",
    crackedByCounterBot:
      "140ms Counter-Bot extracts order indication, HPI red flags, and failed conservative therapy from FHIR clinical notes and serves a CMS-0057-F individualized physician-review demand.",
    ehrInoculationRule:
      "Deploy CPOE smart-prompt hard-stop on high-risk outpatient imaging & lab orders requiring LCD-qualified ICD-10 specificity before claim drop.",
    cms0057Clause:
      "CMS-0057-F Specific Clinical Rationale Mandate + State Licensed MD Individualized Chart Review Statutes",
    sample837PresetIdx: 0,
    baseBotAttackPct: 21,
    multiVectorPaymentYieldPct: 96.4,
    autonomousReactionVectors: [
      {
        vectorId: "pxdx-v1",
        phase: "PRE_FLIGHT_837P",
        channelLabel: "Vector 01 · Pre-Flight Gate 4 (LCD Specificity)",
        triggerCondition: "Outbound 837P CPT 72148/70553/82306 paired with unspecified ICD-10 (M54.50, J06.9, R51.9)",
        autonomousAction: "Holds claim pre-clearinghouse, parses clinical note for verified neurological/radicular findings, and prompts exact LCD-approved ICD-10 upgrade.",
        x12OrFhirPatch: "HI*ABK:M5416*ABF:M5126~ + PWK*OZ*EL***AC*LCD-L34220~",
        statutoryHammer: "CMS LCD L34220 / L35008 Pre-Adjudication Compliance",
        paymentImpactLabel: "Blocks 78% at 0d A/R",
        requires2FA: false,
      },
      {
        vectorId: "pxdx-v2",
        phase: "COUNTER_AI_140MS",
        channelLabel: "Vector 02 · 140ms Clinical & Named-MD Demand",
        triggerCondition: "835 arrives with CAS*CO*50 or M76 within <72h adjudication cycle (algorithmic batch signature)",
        autonomousAction: "Compiles signed diagnostic order, 6-week conservative therapy log, and specialty society criteria into a structured Level-1 Reconsideration packet at $0.38/claim.",
        x12OrFhirPatch: "X12 275 Unsolicited Clinical Attachment (LOINC 11506-3 Progress Note + 18748-4 Imaging Order)",
        statutoryHammer: "ERISA § 503 (29 CFR § 2560.503-1) + CMS-0057-F Specific Denial Reason Rule",
        paymentImpactLabel: "91.4% Overturn Rate",
        requires2FA: true,
      },
      {
        vectorId: "pxdx-v3",
        phase: "X12_REMIT_PATCH",
        channelLabel: "Vector 03 · Corrected Claim vs. Reconsideration Router",
        triggerCondition: "Root cause confirms coder omitted valid secondary ICD-10 already documented in chart",
        autonomousAction: "Auto-routes clean Frequency Code 7 replacement claim with original payer ICN (REF*F8) instead of stalling in 60-day appeal queue.",
        x12OrFhirPatch: "CLM*...*11:B:7~ + REF*F8*<ORIG_ICN>~ + HI*ABK:M5416~",
        statutoryHammer: "ANSI X12 5010 837P Replacement Claim Protocol (14-Day Fast Pay)",
        paymentImpactLabel: "Cuts DSO by 38 Days",
        requires2FA: true,
      },
      {
        vectorId: "pxdx-v4",
        phase: "STATUTORY_ESCALATION",
        channelLabel: "Vector 04 · External Review & DOI Regulatory Hammer",
        triggerCondition: "Payer upholds algorithmic CO-50 without naming reviewing physician's license/specialty or exceeds 30-day statutory clock",
        autonomousAction: "Auto-assembles Independent External Review (IRO) + State Department of Insurance (DOI) market-conduct complaint packet + Prompt-Pay statutory interest ledger.",
        x12OrFhirPatch: "State IRO Filing + Prompt-Pay Interest Demand (PLB*L6 Statutory Accrual)",
        statutoryHammer: "ACA § 2719 External Review + CA SB 1120 / State Algorithmic Review Laws",
        paymentImpactLabel: "+12–18% APR Leverage",
        requires2FA: true,
      },
      {
        vectorId: "pxdx-v5",
        phase: "EHR_VACCINE_2FA",
        channelLabel: "Vector 05 · Closed-Loop EHR Rule Vaccine (2FA)",
        triggerCondition: "2+ identical PxDx rejections detected on same CPT/payer pair within 14 days",
        autonomousAction: "Synthesizes upstream Epic/athenahealth CPOE BPA hard-stop so clinicians capture LCD specificity at order entry — immunizing future volume.",
        x12OrFhirPatch: "FHIR R4 CDS Hooks (order-sign) LCD Specificity Guardrail",
        statutoryHammer: "Human-in-the-Loop Cryptographic 2FA Supervisor Sign-Off",
        paymentImpactLabel: "-84% Repeat Denials",
        requires2FA: true,
      },
    ],
    sampleAppealRebuttal: `SYNTHETIC COUNTER-BOT APPEAL PACKET — CMS-0057-F & ERISA § 503 REBUTTAL (CIGNA PXDX / CO-50)
Subject: Formal Reconsideration & Demand for Individualized Physician Review — Algorithmic CO-50 Overturn
1. Regulatory Notice: Per CMS-0057-F specific denial rationale standards, ERISA 29 CFR § 2560.503-1, and state physician-review mandates (e.g., CA SB 1120), adverse medical-necessity determinations cannot rest solely on automated procedure-to-diagnosis batching without individualized clinical record evaluation.
2. Required Disclosures: Provide the full clinical criteria applied, name/credentials/state license of the board-certified physician who reviewed this medical record, and all internal algorithmic edit outputs used in adjudication.
3. Clinical Substantiation Attached (X12 275): Signed order, documented radiculopathy/red-flag HPI, and failed conservative therapy log meeting CMS LCD criteria.
4. Demand: Rescind CO-50 adjustment and remit contracted allowable plus applicable State Prompt-Pay interest within statutory window.`,
  },
  {
    id: "preauth-window-trap",
    botCode: "BOT-02 · EVICORE UM",
    name: "eviCore Specialty UM & Prior-Auth Gate Bot",
    payerVendors: ["eviCore", "Cigna", "Aetna", "BCBS", "Humana"],
    category: "PRIOR_AUTH_UM",
    aliases: ["evicore", "prior auth", "preauth", "co-197", "oa-197", "278", "ref*g1", "radiology um", "auth window"],
    payerTacticTitle: "Adjustable-Threshold Specialty UM & REF*G1 Auto-Forfeiture",
    attackLatency: "0.4s / claim",
    targetCarcs: ["CO-197", "OA-197", "N130", "N704"],
    exploitedFriction:
      "Tightens specialty clinical guidelines (MRI/CT, cardiology, MSK, oncology) and auto-denies claims whenever add-on scheduling outpaces X12 278 auth issuance or Loop 2300 REF*G1 mismatches the billed CPT.",
    payerPlaybook:
      "Scans incoming 837P claims for delegated UM CPTs (72148, 27447, 78452, 70553); any absent, expired, or site-of-service mismatched REF*G1 token triggers instant CO-197 zero-pay.",
    howBotCountersClaim: [
      "Routes high-cost imaging, ortho, and cardiology requests through eviCore's proprietary clinical decision tree requiring rigid multi-week conservative therapy gates.",
      "Automatically denies if the final performed CPT shifts (e.g., w/o contrast 72148 -> w/ & w/o 72158) or the scheduling window expires before claim submission.",
      "Strips reimbursement via CO-197 / N704 on the 835 even when an active 278 certification exists under an alternate rendering NPI or facility code.",
    ],
    crackedByPreFlight:
      "837P Gate 2 verifies active X12 278 / FHIR PAS certification against exact CPT, modifier, DOS window, and rendering NPI — blocking un-authed or mismatched claims before submission.",
    crackedByCounterBot:
      "Auto-fires FHIR PAS / X12 278 retro-auth or CPT-modification bridge attaching ACC/AAOS/NCCN specialty guidelines and enforcing CMS-0057-F 72h urgent / 7-day standard turnaround SLAs.",
    ehrInoculationRule:
      "EHR Scheduling hard-stop locking MRI/OR/cardiac slots <72h before DOS until verified 278 REF*G1 auth token binds to the encounter.",
    cms0057Clause:
      "CMS-0057-F · 72-Hour Urgent / 7-Day Standard Prior Auth SLA, Specific Reason Code & FHIR PAS Mandate",
    sample837PresetIdx: 0,
    baseBotAttackPct: 24,
    multiVectorPaymentYieldPct: 95.8,
    autonomousReactionVectors: [
      {
        vectorId: "evi-v1",
        phase: "PRE_FLIGHT_837P",
        channelLabel: "Vector 01 · Pre-Flight Gate 2 (278 / REF*G1 Sync)",
        triggerCondition: "High-cost imaging/surgical CPT missing Loop 2300 REF*G1 or DOS outside authorized date span",
        autonomousAction: "Queries live X12 278 / FHIR PAS registry, auto-injects verified REF*G1 token, or holds claim for pre-submission CPT-modification addendum.",
        x12OrFhirPatch: "Loop 2300 REF*G1*PA-884120~ + DTP*472*D8*20261202~",
        statutoryHammer: "CMS-0057-F FHIR CRD/DTR/PAS Prior-Auth Interoperability",
        paymentImpactLabel: "Prevents 81% CO-197s",
        requires2FA: false,
      },
      {
        vectorId: "evi-v2",
        phase: "COUNTER_AI_140MS",
        channelLabel: "Vector 02 · 140ms Retro-Auth & CPT-Shift Bridge",
        triggerCondition: "CO-197 / N704 issued due to contrast upgrade, add-on urgent scan, or intraoperative CPT change",
        autonomousAction: "Generates urgent retroactive authorization & clinical necessity justification mapping directly to ACR/ACC/AAOS evidence guidelines.",
        x12OrFhirPatch: "X12 278 Retro-Auth Request (UM01=HS, UM02=I) + Intra-Op Contrast/Scope Addendum",
        statutoryHammer: "CMS-0057-F 72h Urgent / 7d Standard Decision Clock + Prudent Layperson Rule",
        paymentImpactLabel: "89.2% Retro-Auth Win",
        requires2FA: true,
      },
      {
        vectorId: "evi-v3",
        phase: "X12_REMIT_PATCH",
        channelLabel: "Vector 03 · Auth-to-Claim Mismatch Auto-Reconcile",
        triggerCondition: "Valid auth existed on file under group NPI or sister CPT, rejected solely on formatting mismatch",
        autonomousAction: "Pairs original 278 approval letter + tracking ID with corrected 837P Frequency 7 submission containing exact REF*G1 & rendering NPI alignment.",
        x12OrFhirPatch: "CLM*...*11:B:7~ + REF*G1*<AUTH_ID>~ + REF*F8*<ORIG_ICN>~",
        statutoryHammer: "HIPAA 5010 Companion Guide & Payer Administrative Error Waiver",
        paymentImpactLabel: "11-Day Clean Re-Pay",
        requires2FA: true,
      },
      {
        vectorId: "evi-v4",
        phase: "STATUTORY_ESCALATION",
        channelLabel: "Vector 04 · Gold-Carding & Peer-to-Peer Escalator",
        triggerCondition: "eviCore bot denies standard-of-care study despite documented failed conservative care",
        autonomousAction: "Auto-schedules specialty-matched Peer-to-Peer with 1-page talking brief and checks state Gold-Carding exemption eligibility (TX HB 3459 / MI / WV / LA).",
        x12OrFhirPatch: "Specialty-Matched MD P2P Brief + State Gold-Carding Exemption Notice",
        statutoryHammer: "State Gold-Carding Statutes (90%+ Approval Exemption) + CMS-0057-F SLA Audit",
        paymentImpactLabel: "Bypasses UM Friction",
        requires2FA: true,
      },
      {
        vectorId: "evi-v5",
        phase: "EHR_VACCINE_2FA",
        channelLabel: "Vector 05 · Scheduling Gate Hard-Stop Vaccine (2FA)",
        triggerCondition: "Scheduling releases MRI/OR slot <72h before DOS without bound 278 cert number",
        autonomousAction: "Installs EHR scheduling workqueue hard-stop & FHIR DTR questionnaire auto-population directly at order sign.",
        x12OrFhirPatch: "FHIR R4 DTR Smart Questionnaire Auto-Fill + Scheduling Lock",
        statutoryHammer: "Human-in-the-Loop Cryptographic 2FA Supervisor Sign-Off",
        paymentImpactLabel: "-91% Add-On Auth Drops",
        requires2FA: true,
      },
    ],
    sampleAppealRebuttal: `SYNTHETIC COUNTER-BOT APPEAL PACKET — EVICORE RETRO-AUTH & CO-197 OVERRIDE
Subject: Expedited Retroactive Authorization & Clinical Necessity Reconsideration (CO-197 / N704)
1. Clinical & Operational Basis: Diagnostic/surgical service was clinically urgent (or modified intra-procedurally for patient safety) and satisfies ACR/AAOS/NCCN medical-necessity criteria.
2. Regulatory Mandate: Under CMS-0057-F (72-hour urgent / 7-day standard turnaround & specific denial reason transparency) and applicable state retroactive-authorization / Gold-Carding statutes, payer must evaluate enclosed clinical evidence rather than enforcing an automated administrative forfeiture.
3. Attached Proof: X12 278 submission timestamp trace, signed clinical progress notes, failed conservative therapy timeline, and exact Loop 2300 REF*G1 reconciliation.
4. Demand: Issue retroactive certification and remit full contracted fee schedule.`,
  },
  {
    id: "nh-predict-los",
    botCode: "BOT-03 · OPTUM NH PREDICT",
    name: "UnitedHealth / Optum nH Predict LOS Cutoff Bot",
    payerVendors: ["UnitedHealthcare", "Optum", "naviHealth", "Humana"],
    category: "CLINICAL_DENIAL",
    aliases: ["nh predict", "nhpredict", "navihealth", "optum", "uhc", "unitedhealth", "los", "length of stay", "snf", "rehab", "co-222", "n115"],
    payerTacticTitle: "Population-Average Actuarial Post-Acute & Inpatient Cutoff",
    attackLatency: "1.8s / review",
    targetCarcs: ["CO-50", "CO-222", "N115"],
    exploitedFriction:
      "Overrides treating-physician stability assessments with rigid statistical median-stay cutoffs (~90% appeal overturn rate), relying on <1% appeal rates during stressful SNF/IRF discharge windows.",
    payerPlaybook:
      "Compares patient age, diagnosis, and living situation against historical population medians and fires automated NOMNC / concurrent-stay termination notices days before clinical readiness.",
    howBotCountersClaim: [
      "Feeds admission demographics + primary DRG into nH Predict to compute a rigid target length-of-stay (e.g., 14 days vs. 100-day Medicare benefit).",
      "Automatically triggers adverse determination & Notice of Medicare Non-Coverage (NOMNC) when bed-days cross the actuarial median, ignoring multi-morbidity complications.",
      "Counts on exhausted discharge planners and families accepting termination rather than launching expedited BFCC-QIO / Level-3 ALJ appeals (where ~90% are reversed).",
    ],
    crackedByPreFlight:
      "Concurrent CDI & Bed-Day Guard correlates nursing vitals, lab instability, and PT/OT mobility barriers 48 hours BEFORE the predicted actuarial cutoff day.",
    crackedByCounterBot:
      "Synthesizes multi-day EHR vitals, fall-risk/ADL deficits, and attending attestation into a CMS 42 CFR § 422.101(c) rebuttal demanding named state-licensed clinician review + expedited QIO filing.",
    ehrInoculationRule:
      "Auto-escalate concurrent inpatient/SNF/IRF chart review to Physician Advisor 48h prior to Medicare Advantage actuarial cutoff day.",
    cms0057Clause:
      "CMS CY2024/2026 MA Final Rule (42 CFR § 422.101(c)) · Prohibition on Sole Algorithmic Coverage Denials",
    sample837PresetIdx: 2,
    baseBotAttackPct: 16,
    multiVectorPaymentYieldPct: 94.6,
    autonomousReactionVectors: [
      {
        vectorId: "nh-v1",
        phase: "PRE_FLIGHT_837P",
        channelLabel: "Vector 01 · T-48h Concurrent CDI Bed-Day Guard",
        triggerCondition: "Medicare Advantage inpatient/SNF/IRF stay reaches 75% of predicted actuarial LOS window",
        autonomousAction: "Pre-assembles daily PT/OT FIM scores, oxygen/IV trends, and comorbidity severity scores BEFORE the payer bot triggers NOMNC termination.",
        x12OrFhirPatch: "FHIR R4 Observation (Vitals/ADL) + Condition (Comorbidities) Concurrent Packet",
        statutoryHammer: "42 CFR § 422.101(c) Individualized Clinical Assessment Standard",
        paymentImpactLabel: "Stops 74% Cutoffs Early",
        requires2FA: false,
      },
      {
        vectorId: "nh-v2",
        phase: "COUNTER_AI_140MS",
        channelLabel: "Vector 02 · 140ms Expedited P2P & BFCC-QIO Brief",
        triggerCondition: "Adverse concurrent-stay denial or NOMNC issued citing internal statistical model / InterQual mismatch",
        autonomousAction: "Drafts expedited 72-hour MA Organization Determination rebuttal + BFCC-QIO fast-track appeal packet citing exact Traditional Medicare LCD/NCD parity rules.",
        x12OrFhirPatch: "Expedited CMS-10123 / BFCC-QIO Clinical Rebuttal + Named MD Attestation",
        statutoryHammer: "42 CFR § 422.570 Expedited Appeal + CMS Traditional Medicare Coverage Parity",
        paymentImpactLabel: "90.8% Overturn Rate",
        requires2FA: true,
      },
      {
        vectorId: "nh-v3",
        phase: "X12_REMIT_PATCH",
        channelLabel: "Vector 03 · DRG / Occurrence Span Code Split Protection",
        triggerCondition: "Post-discharge 835 denies trailing bed days (CO-50 / CO-222) while paying initial days",
        autonomousAction: "Verifies Occurrence Span Code 74/76, Condition Code 44/W2 compliance, and appends missing MCC/CC secondary diagnoses supporting extended acuity.",
        x12OrFhirPatch: "837I/837P Corrected Claim + HI*BF:<MCC_ICD10>~ + NTE*ADD*QIO_REVERSAL~",
        statutoryHammer: "CMS Two-Midnight Rule (42 CFR § 412.3) & Inpatient Acuity Guidelines",
        paymentImpactLabel: "Protects $4.2k–$18k/Stay",
        requires2FA: true,
      },
      {
        vectorId: "nh-v4",
        phase: "STATUTORY_ESCALATION",
        channelLabel: "Vector 04 · 5-Level MA / QIC / OMHA ALJ Escalation",
        triggerCondition: "MA Plan upholds algorithmic cutoff at Level-1 Reconsideration",
        autonomousAction: "Auto-escalates to Independent Review Entity (MAXIMUS Level-2) and OMHA ALJ (Level-3) citing 42 CFR § 422.101(c) ban on restrictive internal criteria.",
        x12OrFhirPatch: "MAXIMUS IRE Case File + OMHA ALJ Request (CMS-20034A) + CMS HPMS Complaint",
        statutoryHammer: "42 CFR § 422.101(b)-(c) (MA Plans Cannot Restrict Traditional Medicare Coverage)",
        paymentImpactLabel: "~90% ALJ Reversal Rate",
        requires2FA: true,
      },
      {
        vectorId: "nh-v5",
        phase: "EHR_VACCINE_2FA",
        channelLabel: "Vector 05 · Physician Advisor T-48h Trigger (2FA)",
        triggerCondition: "Recurring MA post-acute/inpatient denials for high-risk DRGs (sepsis, joint, stroke, CHF)",
        autonomousAction: "Embeds automated 48-hour Physician Advisor escalation rule & structured daily discharge-barrier documentation template in EHR.",
        x12OrFhirPatch: "EHR Concurrent Review BPA + Structured Functional Barrier SmartPhrase",
        statutoryHammer: "Human-in-the-Loop Cryptographic 2FA Supervisor Sign-Off",
        paymentImpactLabel: "-79% Bed-Day Leakage",
        requires2FA: true,
      },
    ],
    sampleAppealRebuttal: `SYNTHETIC COUNTER-BOT APPEAL PACKET — OPTUM / NH PREDICT STATISTICAL CUTOFF CHALLENGE
Subject: Expedited Reconsideration & Demand for Named Physician Review (42 CFR § 422.101(c) / CO-50 / CO-222)
1. Statutory Prohibition: Under CMS Medicare Advantage regulations (42 CFR § 422.101(b)-(c) and CMS-4201-F), an MA organization cannot rely solely on population-level predictive algorithms (such as nH Predict) to terminate or deny medically necessary inpatient/post-acute days, nor may internal criteria be more restrictive than Traditional Medicare coverage rules.
2. Individualized Clinical Evidence: Enclosed sequential nursing vitals, PT/OT functional mobility deficits, comorbidity complexity, and treating physician safety attestation demonstrate ongoing skilled medical necessity.
3. Demand: Disclose reviewing physician's name/specialty/license, rescind statistical cutoff immediately, and authorize full medically necessary stay.`,
  },
  {
    id: "micro-plb-siphon",
    botCode: "BOT-04 · CLAIMXTEN / PLB",
    name: "ClaimXten & Micro-PLB NCCI Unbundling Bot",
    payerVendors: ["ClaimXten", "Change Healthcare", "Optum", "Commercial Payers"],
    category: "REPRICING_CLAWBACK",
    aliases: ["claimxten", "ncci", "micro-plb", "micro plb", "siphon", "plb", "co-97", "pi-97", "modifier 25", "modifier 59", "vcc", "unbundling"],
    payerTacticTitle: "Proprietary NCCI Modifier Strip & Sub-$45 Asymmetric Micro-Siphon",
    attackLatency: "0.2s / claim",
    targetCarcs: ["CO-97", "PI-97", "CO-18", "PLB*WO", "PLB*AH"],
    exploitedFriction:
      "Auto-bundles same-day E&M + minor procedures even with Modifier 25 and triggers $30–$48 PLB takebacks & VCC skimming fees calibrated right beneath the $43 human rework breakeven floor.",
    payerPlaybook:
      "Runs proprietary commercial ClaimXten black-box edits stricter than CMS NCCI tables, stripping secondary lines (CO-97) and shaving micro-offsets (PLB*WO / PLB*AH) knowing manual staff lose money appealing.",
    howBotCountersClaim: [
      "Intercepts claims containing same-day E&M (99213–99215) + minor procedure (20610, 11102, 93000) or multi-site surgeries and auto-applies CO-97 / PI-97 unbundling edits.",
      "Injects silent provider-level PLB*WO (overpayment recovery) or PLB*AH (origination/VCC fee) adjustments at the bottom of the X12 835 outside claim-level CAS lines.",
      "Exploits manual economics: since a human specialist costs ~$43 to contest a $38 takeback, billing offices silently write off 65%+ of micro-denials.",
    ],
    crackedByPreFlight:
      "837P Gate 5 validates exact CMS NCCI PTP tables, attaches Modifier 25 / X{EPSU} with distinct-diagnosis linkage, and Gate 6 blocks accidental CO-18 duplicates via SHA-256 fingerprinting.",
    crackedByCounterBot:
      "835 PLB Auditor collapses appeal unit cost from $43.00 to $0.38 via zero-touch batch reconsideration — making even $18 micro-siphons 47x ROI positive — and fires HIPAA EFT ACH opt-out against VCC skimming.",
    ehrInoculationRule:
      "Charge Capture rule requiring distinct-procedure HPI separation + automated Modifier 25/XS verification on same-day E&M + minor procedures.",
    cms0057Clause:
      "CMS NCCI Policy Manual Ch. 1 + HIPAA 45 CFR § 162.1602 Mandatory Fee-Free ACH EFT Right",
    sample837PresetIdx: 1,
    baseBotAttackPct: 19,
    multiVectorPaymentYieldPct: 97.1,
    autonomousReactionVectors: [
      {
        vectorId: "cxt-v1",
        phase: "PRE_FLIGHT_837P",
        channelLabel: "Vector 01 · Pre-Flight Gate 5 (NCCI PTP & Modifier 25/XS)",
        triggerCondition: "Same-day E&M + minor procedure or bilateral/distinct anatomic site lacking Modifier 25/59/XS or separate ICD-10 pointer",
        autonomousAction: "Cross-checks CMS NCCI PTP Column 1/2 indicators, links distinct diagnosis pointer (SV107), and injects verified Modifier 25 / XS before submission.",
        x12OrFhirPatch: "SV1*HC:99214:25*220*UN*1***1~ + SV1*HC:20610:RT*310*UN*1***2~",
        statutoryHammer: "CMS National Correct Coding Initiative (NCCI) Policy Manual",
        paymentImpactLabel: "Blocks 82% CO-97s Pre-Flight",
        requires2FA: false,
      },
      {
        vectorId: "cxt-v2",
        phase: "COUNTER_AI_140MS",
        channelLabel: "Vector 02 · $0.38 Zero-Touch Micro-Denial Batch Swarms",
        triggerCondition: "Sub-$45 CO-97 / PI-97 / CO-45 line strip that manual staff would normally write off",
        autonomousAction: "Aggregates all micro-siphoned claims by payer & edit ID into automated bulk reconsideration packets at $0.38/claim — crushing the $43 human breakeven trap.",
        x12OrFhirPatch: "Bulk Reconsideration CSV/X12 275 Packet + Separate E&M Attestation Extract",
        statutoryHammer: "Contracted Fee-Schedule Parity + AMA CPT Modifier 25 Appendix A",
        paymentImpactLabel: "113x Unit Cost Advantage",
        requires2FA: true,
      },
      {
        vectorId: "cxt-v3",
        phase: "X12_REMIT_PATCH",
        channelLabel: "Vector 03 · 835 PLB*WO / PLB*AH Forensic Audit & VCC Opt-Out",
        triggerCondition: "835 trailer contains PLB*WO, PLB*FB, or PLB*AH (Virtual Credit Card 2%–5% processing skim)",
        autonomousAction: "Reconciles every PLB reference against patient ledger, blocks unsubstantiated offsets, and serves mandatory HIPAA standard ACH EFT opt-out notice.",
        x12OrFhirPatch: "835 PLB Reconciliation Ledger + HIPAA Standard ACH EFT Demand Notice",
        statutoryHammer: "45 CFR § 162.1602 (CMS Ban on Forced Fee-Bearing Virtual Credit Cards)",
        paymentImpactLabel: "Recovers 100% VCC Skims",
        requires2FA: true,
      },
      {
        vectorId: "cxt-v4",
        phase: "STATUTORY_ESCALATION",
        channelLabel: "Vector 04 · Black-Box Commercial Edit Transparency Demand",
        triggerCondition: "Proprietary ClaimXten edit overrides published CMS NCCI rules without contractual disclosure",
        autonomousAction: "Generates payer contract-breach & edit-transparency dispute demanding exact ClaimXten rule ID, clinical rationale, and retroactive batch reprocessing.",
        x12OrFhirPatch: "Provider Relations Contract Variance Dispute + Full Batch Impact Exhibit",
        statutoryHammer: "State Clean-Claim & Payer Fee-Schedule Disclosure Statutes",
        paymentImpactLabel: "Batch Retro-Reprocessing",
        requires2FA: true,
      },
      {
        vectorId: "cxt-v5",
        phase: "EHR_VACCINE_2FA",
        channelLabel: "Vector 05 · Charge-Capture Modifier & Distinct-Note Vaccine (2FA)",
        triggerCondition: "Same clinic triggers 3+ CO-97 Modifier 25 strips in 14 days",
        autonomousAction: "Deploys structured 'Significant, Separately Identifiable E&M' header block in EHR note templates so documentation visually separates E&M from procedure.",
        x12OrFhirPatch: "EHR Distinct-E&M SmartBlock + Pre-Bill Charge Router Rule",
        statutoryHammer: "Human-in-the-Loop Cryptographic 2FA Supervisor Sign-Off",
        paymentImpactLabel: "-88% Repeat CO-97s",
        requires2FA: true,
      },
    ],
    sampleAppealRebuttal: `SYNTHETIC COUNTER-BOT APPEAL PACKET — CLAIMXTEN NCCI & MICRO-PLB BATCH REBUTTAL (CO-97 / PLB*WO)
Subject: Bulk Contract Fee-Schedule Reconsideration, Modifier 25 Substantiation & PLB Reconciliation
1. Coding Basis: Per AMA CPT Appendix A and CMS NCCI Policy Manual Chapter 1, the same-day E&M service (Modifier 25) addressed a significant, separately identifiable clinical evaluation beyond usual pre-/post-procedure work, clearly segregated in the enclosed medical record.
2. Proprietary Edit Objection: Commercial black-box edits (ClaimXten) cannot unilaterally reduce contracted reimbursement below CMS NCCI standards without explicit contractual disclosure.
3. PLB & EFT Notice: Any unverified PLB*WO offset must be itemized with original claim ICN and timely notice. Pursuant to HIPAA 45 CFR § 162.1602, provider elects fee-free standard ACH EFT and rejects fee-bearing Virtual Credit Card (VCC) / PLB*AH deductions.`,
  },
  {
    id: "em-downcoding-bot",
    botCode: "BOT-05 · E&M DOWNCODER",
    name: "Automated E&M Level Downcoding Bots (Cigna / Aetna / Elevance)",
    payerVendors: ["Cigna", "Aetna", "Elevance / Anthem", "UnitedHealthcare"],
    category: "CODING_DOWNCODE",
    aliases: ["downcod", "downcoding", "e&m", "e/m", "99214", "99215", "99285", "99205", "co-150", "n381", "r049", "r49", "cigna r49"],
    payerTacticTitle: "Silent 1-Level E&M Slash (99215->99214 / 99214->99213) Without Chart Review",
    attackLatency: "0.6s / claim",
    targetCarcs: ["CO-150", "CO-45", "N381", "M15"],
    exploitedFriction:
      "Automatically slashes Level 4 & Level 5 E&M visits (99214/99215/99204/99205/99285) down by one CPT level based solely on ICD-10 complexity scores—without requesting or reading the clinical note—silently eroding $45–$110 per visit.",
    payerPlaybook:
      "Flags clinicians in the top quartile of Level 4/5 E&M utilization (e.g., Cigna R49 / Aetna Claim & Code Review) and silently pays the lower CPT code on the 835, banking on billers auto-posting CO-45 without noticing the CPT swap.",
    howBotCountersClaim: [
      "Monitors provider billing curves; once a clinician exceeds peer Level 4/5 E&M thresholds, places NPI onto an automated downcoding watch-list.",
      "Scans incoming 837P E&M line against diagnosis-only severity heuristics and silently substitutes 99214->99213 or 99215->99214 on the 835 SVC segment (CO-150 / N381).",
      "Forces the clinic to manually upload full clinical notes and wait 45–60 days per $65 variance—causing 70%+ of silent downcodes to go uncontested.",
    ],
    crackedByPreFlight:
      "837P Gate 4 & Coding Sentinel verify 2023+ AMA E&M Medical Decision Making (2-of-3 elements: Problems, Data, Risk) or explicit total date-of-service time AND ensure secondary comorbid ICD-10s (chronic illness, prescription drug management) are billed on the claim.",
    crackedByCounterBot:
      "835 Silent Downcode Detector spots SVC billed-vs-paid CPT swaps automatically, extracts structured AMA MDM 2-of-3 proof + exact time attestation, and files immediate batch appeals demanding removal from automated downcoding watch-lists.",
    ehrInoculationRule:
      "Add structured 2023+ AMA MDM Grid & Total-Time Attestation box to EHR progress notes and ensure all managed chronic ICD-10 diagnoses flow onto the 837P HI segment.",
    cms0057Clause:
      "AMA 2023+ CPT E&M Guidelines (MDM or Total Time) + State Prohibition on Unreviewed Algorithmic Downcoding",
    sample837PresetIdx: 1,
    baseBotAttackPct: 23,
    multiVectorPaymentYieldPct: 95.2,
    autonomousReactionVectors: [
      {
        vectorId: "em-v1",
        phase: "PRE_FLIGHT_837P",
        channelLabel: "Vector 01 · Pre-Flight Comorbidity & MDM Signal Check",
        triggerCondition: "Outbound 837P bills 99214/99215/99205/99285 with only 1 low-acuity ICD-10 code (prime downcode trigger)",
        autonomousAction: "Audits encounter problem list for documented actively managed chronic conditions (e.g., E11.9, I10, N18.3) and attaches all supporting ICD-10 pointers before submission.",
        x12OrFhirPatch: "HI*ABK:I10*ABF:E1165*ABF:Z794~ (Up to 4 Diagnoses Linked to SV107)",
        statutoryHammer: "ICD-10-CM Official Guidelines Section IV.J (Code All Coexisting Conditions)",
        paymentImpactLabel: "Avoids 71% Watch-List Triggers",
        requires2FA: false,
      },
      {
        vectorId: "em-v2",
        phase: "COUNTER_AI_140MS",
        channelLabel: "Vector 02 · 835 SVC Billed-vs-Paid CPT Swap Catcher",
        triggerCondition: "835 SVC01 paid CPT is lower than SVC06 originally billed CPT (silent downcoding) or CAS*CO*150 / N381 present",
        autonomousAction: "Blocks automatic CO-45 contractual write-off, maps EHR note against AMA 2-of-3 MDM table (Problems, Data, Rx/Risk) or Total Time, and fires instant clinical appeal.",
        x12OrFhirPatch: "X12 275 Structured AMA MDM Score Sheet + Signed Progress Note Extract",
        statutoryHammer: "AMA CPT 2023+ E&M Revision (MDM or Total Time Governs, Not Dx Alone)",
        paymentImpactLabel: "92.6% Level Restoration",
        requires2FA: true,
      },
      {
        vectorId: "em-v3",
        phase: "X12_REMIT_PATCH",
        channelLabel: "Vector 03 · Batch Variance Ledger & Auto-Write-Off Lock",
        triggerCondition: "Auto-poster attempts to close $48–$115 CO-150/CO-45 gap as contractual adjustment",
        autonomousAction: "Quarantines silent downcode variance into high-yield batch appeal queue so zero downcoded dollars vanish into contractual adjustments.",
        x12OrFhirPatch: "RCM Ledger Guard: Reclassify SVC Swap CO-45 -> Underpayment Dispute Bucket",
        statutoryHammer: "Payer Fee-Schedule Contract Integrity Clause",
        paymentImpactLabel: "Recovers $68 Avg/Visit",
        requires2FA: false,
      },
      {
        vectorId: "em-v4",
        phase: "STATUTORY_ESCALATION",
        channelLabel: "Vector 04 · Watch-List Removal & State Medical Society Hammer",
        triggerCondition: "Clinician achieves >80% overturn rate across 5+ consecutive downcode appeals (e.g., Cigna R49 threshold)",
        autonomousAction: "Auto-generates formal Watch-List Removal Demand + State DOI / AMA complaint demanding retroactive reversal of all auto-downcoded claims for that NPI.",
        x12OrFhirPatch: "NPI Audit Overturn Scorecard (>80% Proof) + Watch-List De-Enrollment Demand",
        statutoryHammer: "Cigna R49 Re-Evaluation Protocol + State Unfair Claims Settlement Practices Act",
        paymentImpactLabel: "Stops Future NPI Slashes",
        requires2FA: true,
      },
      {
        vectorId: "em-v5",
        phase: "EHR_VACCINE_2FA",
        channelLabel: "Vector 05 · AMA MDM & Time Attestation SmartTemplate (2FA)",
        triggerCondition: "High-complexity specialty (Cardiology, Oncology, IM, ED) shows recurring CO-150 hits",
        autonomousAction: "Injects 3-line structured AMA MDM summary + exact minute total-time macro into EHR note footer for instant bot-proof auditability.",
        x12OrFhirPatch: "EHR SmartPhrase: [MDM: Moderate/High | Rx Mgmt | Independent Test Review | Time: XX min]",
        statutoryHammer: "Human-in-the-Loop Cryptographic 2FA Supervisor Sign-Off",
        paymentImpactLabel: "-86% Downcode Friction",
        requires2FA: true,
      },
    ],
    sampleAppealRebuttal: `SYNTHETIC COUNTER-BOT APPEAL PACKET — AUTOMATED E&M DOWNCODING REBUTTAL (CO-150 / N381)
Subject: Formal Demand to Restore Billed E&M Level (99215/99214) & Remove NPI from Automated Downcoding Policy
1. Clinical Coding Proof: Per AMA CPT 2023+ E&M Guidelines, level of service is governed by Medical Decision Making (2 of 3 elements: Number/Complexity of Problems, Amount/Complexity of Data, Risk of Complications/Rx Management) OR Total Date-of-Service Time — never by automated diagnosis-code heuristics alone.
2. Verified Audit Summary: Enclosed signed encounter note substantiates [2+ chronic illnesses with exacerbation / prescription drug management / independent interpretation of external diagnostic tests / XX minutes total time], fully meeting billed CPT criteria.
3. Demand: Reverse automated downcoding adjustment, remit full contracted differential, disclose whether a qualified clinician reviewed this record prior to downcoding, and credit this overturn toward NPI watch-list removal.`,
  },
  {
    id: "multiplan-oon-qpa",
    botCode: "BOT-06 · MULTIPLAN / QPA",
    name: "MultiPlan / Claritev & Naviguard OON Repricing Bots",
    payerVendors: ["MultiPlan / Claritev", "Data iSight", "Naviguard (Optum)", "UHC / Cigna / Aetna"],
    category: "REPRICING_CLAWBACK",
    aliases: ["multiplan", "claritev", "data isight", "isight", "naviguard", "oon", "out of network", "qpa", "nsa", "idr", "no surprises", "pi-45", "pr-242", "n830"],
    payerTacticTitle: "Algorithmic OON Repricing & Suppressed QPA (60%–85% Haircut)",
    attackLatency: "0.9s / claim",
    targetCarcs: ["PI-45", "PR-242", "CO-45", "N830"],
    exploitedFriction:
      "Routes Out-of-Network emergency, air ambulance, anesthesia, radiology, and behavioral claims through MultiPlan Data iSight / Naviguard bots that slash allowed amounts to depressed 'usual & customary' or artificially low QPA floors — taking a percentage of every dollar saved from the provider.",
    payerPlaybook:
      "Issues a lowball initial payment with N830/PR-242 + a 'take-it-or-leave-it' settlement fax while running out the strict 30-business-day Federal No Surprises Act (NSA) Open Negotiation deadline.",
    howBotCountersClaim: [
      "Redirects OON claims to third-party repricing algorithms (MultiPlan Data iSight / Naviguard) that benchmark against depressed Medicare multiples instead of actual market contracted rates.",
      "Emits partial payment on the 835 with PI-45 / N830 and often omits mandatory QPA disclosure metadata required by Federal NSA rules.",
      "Sends faxed/portal settlement offers hoping billing teams sign away Federal IDR rights or miss the unforgiving 30-business-day Open Negotiation and 4-business-day IDR filing windows.",
    ],
    crackedByPreFlight:
      "Pre-Flight 271 & NSA Eligibility Tagger flags every OON emergency, ancillary at in-network facility (anesthesia/pathology/radiology/assistant surgeon), and air ambulance claim BEFORE submission so the 30-day Federal NSA clock starts automatically upon 835 receipt.",
    crackedByCounterBot:
      "Blocks auto-write-off & settlement waivers, fires Day-1 Federal NSA Open Negotiation Notice with CMS standard form + FAIR Health / median commercial benchmarks, and queues Day-31 Federal IDR batch submission (>80% provider win rate).",
    ehrInoculationRule:
      "Tag all OON emergency & hospital-based ancillary encounters with NSA Protected Status inside RCM billing master so zero IDR deadlines expire.",
    cms0057Clause:
      "Federal No Surprises Act (42 U.S.C. § 300gg-111) · 30-Business-Day Open Negotiation & Federal IDR Arbitration",
    sample837PresetIdx: 2,
    baseBotAttackPct: 14,
    multiVectorPaymentYieldPct: 93.4,
    autonomousReactionVectors: [
      {
        vectorId: "mp-v1",
        phase: "PRE_FLIGHT_837P",
        channelLabel: "Vector 01 · NSA & OON Claim Auto-Tagger (Pre-Submission)",
        triggerCondition: "Out-of-network emergency (POS 23), air ambulance, or OON ancillary service at an in-network hospital/ASC (POS 21/22/24)",
        autonomousAction: "Tags claim as NSA-Protected, locks balance-billing to prevent patient-compliance violations, and pre-loads regional FAIR Health / commercial fee benchmarks.",
        x12OrFhirPatch: "Claim Metadata: NSA_ELIGIBLE=TRUE | QPA_DISCLOSURE_MONITOR=ACTIVE",
        statutoryHammer: "Federal No Surprises Act (45 CFR § 149.140 / § 149.510)",
        paymentImpactLabel: "100% NSA Clock Tracking",
        requires2FA: false,
      },
      {
        vectorId: "mp-v2",
        phase: "COUNTER_AI_140MS",
        channelLabel: "Vector 02 · Day-1 Open Negotiation & QPA Audit Engine",
        triggerCondition: "835 posts MultiPlan/Naviguard OON repricing (PI-45, PR-242, N830) below 220% Medicare or missing QPA disclosure",
        autonomousAction: "Blocks automatic write-off and faxes/emails CMS Standard Open Negotiation Notice within 24 hours, demanding full QPA methodology disclosure and rejecting MultiPlan haircut.",
        x12OrFhirPatch: "CMS Standard Open Negotiation Notice + QPA Disclosure Demand (45 CFR § 149.140(d))",
        statutoryHammer: "Federal NSA 30-Business-Day Open Negotiation Mandate",
        paymentImpactLabel: "3.1x–4.8x Uplift vs QPA",
        requires2FA: true,
      },
      {
        vectorId: "mp-v3",
        phase: "X12_REMIT_PATCH",
        channelLabel: "Vector 03 · Settlement Fax Blocker & Batching Optimizer",
        triggerCondition: "MultiPlan/Naviguard sends faxed waiver offer or splits related claims to raise provider IDR admin fees",
        autonomousAction: "Groups eligible same-payer/same-specialty claims into a single Federal IDR batch (post-TMA IV rules) to slash per-claim arbitration cost.",
        x12OrFhirPatch: "Federal IDR Batch Manifest (Same Payer + Same 30-Day Window + Similar CPT Family)",
        statutoryHammer: "Texas Medical Association (TMA) II–IV Federal Court Rulings on QPA & Batching",
        paymentImpactLabel: "80%+ Provider IDR Win Rate",
        requires2FA: true,
      },
      {
        vectorId: "mp-v4",
        phase: "STATUTORY_ESCALATION",
        channelLabel: "Vector 04 · Day-31 Federal IDR Portal & 30-Day Award Enforcement",
        triggerCondition: "Payer ignores 30-business-day Open Negotiation or fails to pay binding IDR award within 30 calendar days",
        autonomousAction: "Submits Certified IDR Entity (IDRE) Baseball Arbitration packet citing provider training, acuity, and market rates — and files CMS No Surprises Help Desk enforcement if award payment is late.",
        x12OrFhirPatch: "CMS Federal IDR Portal Submission + 30-Day Award Non-Payment Enforcement Filing",
        statutoryHammer: "45 CFR § 149.510(c)(4)(ix) Mandatory 30-Calendar-Day Binding Award Payment",
        paymentImpactLabel: "Legally Binding Payout",
        requires2FA: true,
      },
      {
        vectorId: "mp-v5",
        phase: "EHR_VACCINE_2FA",
        channelLabel: "Vector 05 · OON Contract & Carve-Out Intelligence Feed (2FA)",
        triggerCondition: "Repeated MultiPlan/Naviguard repricing on high-volume CPTs from a specific self-funded employer/TPA",
        autonomousAction: "Builds payer-specific QPA vs. IDR win-rate dossier to arm leadership for direct network contracting or ERISA assignee litigation.",
        x12OrFhirPatch: "Executive Payer-vs-QPA Benchmark Report + Direct Contract Rate Floor",
        statutoryHammer: "Human-in-the-Loop Cryptographic 2FA Supervisor Sign-Off",
        paymentImpactLabel: "Eliminates Future Haircuts",
        requires2FA: true,
      },
    ],
    sampleAppealRebuttal: `SYNTHETIC COUNTER-BOT PACKET — FEDERAL NO SURPRISES ACT OPEN NEGOTIATION & MULTIPLAN QPA REJECTION
Subject: Formal Initiation of 30-Business-Day Federal NSA Open Negotiation & Rejection of Third-Party Repricing (PI-45 / N830)
1. Statutory Notice: Pursuant to 42 U.S.C. § 300gg-111 and 45 CFR § 149.510, provider formally initiates the 30-business-day Open Negotiation period for this Out-of-Network NSA-eligible service and rejects the unilateral MultiPlan/Data iSight/Naviguard repricing offer.
2. Mandatory QPA Disclosures: Plan must immediately confirm whether the stated QPA complies with 45 CFR § 149.140 (excluding ghost rates, single-case agreements, and non-similar specialty contracts per TMA rulings) and supply full QPA disclosure data.
3. Counter-Offer & IDR Election: Provider demands reimbursement aligned with regional FAIR Health 80th-percentile commercial benchmarks and documented clinical acuity. Absent timely settlement within 30 business days, provider will file binding Federal IDR arbitration during the statutory 4-business-day window.`,
  },
  {
    id: "cotiviti-clawback",
    botCode: "BOT-07 · COTIVITI AUDIT",
    name: "Cotiviti Payment Integrity & Retrospective Clawback Bots",
    payerVendors: ["Cotiviti", "Equian", "Optum Payment Integrity", "BCBS / UHC / Aetna"],
    category: "REPRICING_CLAWBACK",
    aliases: ["cotiviti", "equian", "clawback", "recoupment", "retrospective", "audit bot", "drg downgrade", "cross-plan", "plb*wo", "plb*fb", "lookback"],
    payerTacticTitle: "Contingency-Fee Post-Pay Chart Audits, DRG Downgrades & Cross-Plan Offsets",
    attackLatency: "Post-Pay Sweep",
    targetCarcs: ["PLB*WO", "PLB*FB", "CO-45", "CO-97", "N522"],
    exploitedFriction:
      "Sweeps paid claims 12–36 months post-payment to trigger DRG severity downgrades (removing sepsis/respiratory MCCs), statistical extrapolation demands, and silent cross-plan PLB*WO offsets from unrelated patients' remittances.",
    payerPlaybook:
      "Paid on contingency (% of recovered dollars), Cotiviti bots mine historical paid claims for high-weight DRGs or coding variance, issue 30-day medical record demand letters, and auto-recoup via 835 PLB*WO if the clinic misses a strict response clock.",
    howBotCountersClaim: [
      "Data-mines 12–36 months of historical paid claims to flag high-reimbursement DRGs (sepsis, acute respiratory failure, malnutrition) or modifier patterns.",
      "Sends dense retrospective chart-request / overpayment notices with short 30-day response clocks and broad clinical re-interpretation (e.g., Sepsis-3 vs. Sepsis-2 criteria).",
      "If uncontested or upheld internally, executes automated PLB*WO / PLB*FB offsets directly out of future remittances — frequently cross-offsetting across unrelated ERISA employer plans.",
    ],
    crackedByPreFlight:
      "Pre-Flight Clinical Validation Gate verifies Sepsis-2/3 criteria, query-backed MCC/CC indicators, and exact payer contract clinical definition alignment BEFORE initial DRG/claim release.",
    crackedByCounterBot:
      "Audits every recoupment letter against State Lookback Statutes (12–24 month hard statutory bars), challenges contested ERISA cross-plan offsetting (*Peterson v. UnitedHealth*), and defends DRG validity with CDI clinical criteria.",
    ehrInoculationRule:
      "Embed automated concurrent CDI clinical-validation queries for top Cotiviti targets (Sepsis, Acute Respiratory Failure, Encephalopathy, Severe Malnutrition) prior to final coding.",
    cms0057Clause:
      "State Retrospective Recoupment Lookback Caps (12–24 Mo) + ERISA Anti-Cross-Plan Offsetting (Peterson v. UHC)",
    sample837PresetIdx: 2,
    baseBotAttackPct: 12,
    multiVectorPaymentYieldPct: 94.1,
    autonomousReactionVectors: [
      {
        vectorId: "cot-v1",
        phase: "PRE_FLIGHT_837P",
        channelLabel: "Vector 01 · High-Risk DRG / MCC Pre-Bill Validation Shield",
        triggerCondition: "Claim carries top Cotiviti audit targets (A41.9 Sepsis, J96.01 Acute Resp Failure, E43 Malnutrition, G93.41 Encephalopathy)",
        autonomousAction: "Cross-checks lab/vital indicators (lactate, WBC, SpO2/ABG, SOFA/SIRS, dietitian ASPEN criteria) BEFORE final drop so zero soft MCCs leave the building.",
        x12OrFhirPatch: "CDI Clinical Validation Checklist Attached to Encounter Audit Record",
        statutoryHammer: "AHA Coding Clinic & Official ICD-10-CM Coding Guidelines",
        paymentImpactLabel: "Eliminates 76% Audit Hits",
        requires2FA: false,
      },
      {
        vectorId: "cot-v2",
        phase: "COUNTER_AI_140MS",
        channelLabel: "Vector 02 · State Lookback Bar & Audit Scope Limiter",
        triggerCondition: "Cotiviti/payer retrospective demand arrives >12 months (or state statutory cap) after original payment date",
        autonomousAction: "Instantly checks service state's retrospective recoupment statute (e.g., NY 24mo, TX 180d, CA 365d, FL 12mo, GA 18mo) and serves immediate Statutory Time-Bar Rejection Letter.",
        x12OrFhirPatch: "Statutory Recoupment Time-Bar Notice + Original 835 Payment Timestamp Proof",
        statutoryHammer: "State Anti-Clawback Lookback Statutes (CA HSC § 1371.1 / TX Ins Code § 1301.132 / FL § 627.6131)",
        paymentImpactLabel: "100% Dismissal If Time-Barred",
        requires2FA: true,
      },
      {
        vectorId: "cot-v3",
        phase: "X12_REMIT_PATCH",
        channelLabel: "Vector 03 · Anti-Cross-Plan PLB*WO Offset Blocker",
        triggerCondition: "835 deducts PLB*WO / PLB*FB from Patient B's self-funded ERISA plan to claw back an alleged overpayment from Patient A's different plan",
        autonomousAction: "Flags cross-plan offsetting immediately via Plan-ID mismatch on the 835 and serves ERISA Fiduciary Breach Cease-and-Desist demanding immediate refund of withheld funds.",
        x12OrFhirPatch: "835 Cross-Plan Offset Audit Matrix (Plan A vs. Plan B Group IDs) + Refund Demand",
        statutoryHammer: "ERISA § 404 Fiduciary Duty & Peterson v. UnitedHealth Group (8th Cir. 2019)",
        paymentImpactLabel: "Challenges Cross-Plan Offsets",
        requires2FA: true,
      },
      {
        vectorId: "cot-v4",
        phase: "STATUTORY_ESCALATION",
        channelLabel: "Vector 04 · Clinical Criteria & Anti-Extrapolation Rebuttal",
        triggerCondition: "Cotiviti applies non-contracted Sepsis-3 criteria or attempts statistical extrapolation across unsampled claims",
        autonomousAction: "Assembles AHA Coding Clinic + contract-definition rebuttal challenging unilateral clinical re-definition and blocking statistically invalid extrapolation.",
        x12OrFhirPatch: "Physician Advisor Clinical Validation Brief + Contract Definition Exhibit",
        statutoryHammer: "AHA Coding Clinic + State Ban on Extrapolation Without Fraud Finding",
        paymentImpactLabel: "87.5% DRG Preservation",
        requires2FA: true,
      },
      {
        vectorId: "cot-v5",
        phase: "EHR_VACCINE_2FA",
        channelLabel: "Vector 05 · Concurrent CDI Query & Audit Defense Vault (2FA)",
        triggerCondition: "Payer/Cotiviti targets specific DRG family 2+ times per quarter",
        autonomousAction: "Deploys concurrent EHR physician query templates locking clinical indicators (lactate, FiO2, ASPEN criteria) directly into signed discharge summaries.",
        x12OrFhirPatch: "EHR Concurrent CDI Clinical-Indicator SmartBlock",
        statutoryHammer: "Human-in-the-Loop Cryptographic 2FA Supervisor Sign-Off",
        paymentImpactLabel: "-82% Post-Pay Clawbacks",
        requires2FA: true,
      },
    ],
    sampleAppealRebuttal: `SYNTHETIC COUNTER-BOT PACKET — COTIVITI RETROSPECTIVE CLAWBACK & PLB*WO DEFENSE
Subject: Formal Objection to Retrospective Recoupment, DRG Clinical Validation Rebuttal & Anti-Cross-Plan Offset Notice
1. Statutory Lookback & Notice Check: Provider objects to any audit demand exceeding applicable state statutory retrospective lookback limits (e.g., 12–24 months from original 835 remittance) or lacking individualized written notice prior to withholding.
2. Prohibition on Cross-Plan Offsetting: Pursuant to ERISA § 404 fiduciary mandates and federal appellate precedent (Peterson v. UnitedHealth Group), payer and its contingency vendor (Cotiviti) are strictly prohibited from executing PLB*WO recoupments against benefits owed under unrelated self-funded ERISA plans.
3. Clinical Validation Proof: Per AHA Coding Clinic and contracted ICD-10-CM guidelines, the treating physician's documented diagnosis (substantiated by enclosed labs, vitals, and treatment intensity) governs — third-party vendors cannot unilaterally impose uncontracted clinical definitions post-payment.
4. Demand: Close audit with zero recoupment and immediately refund any prematurely offset PLB*WO amounts.`,
  },
  {
    id: "carelon-evolent-um",
    botCode: "BOT-08 · CARELON / EVOLENT",
    name: "Carelon (Elevance) & Evolent (NIA) Specialty UM Bots",
    payerVendors: ["Carelon (Elevance / Anthem)", "Evolent (NIA / Magellan)", "BCBS"],
    category: "PRIOR_AUTH_UM",
    aliases: ["carelon", "elevance", "anthem", "evolent", "nia", "magellan", "oncology", "j-code", "ndc", "jw", "jz", "step therapy", "carve-out", "co-169", "oa-109", "co-272"],
    payerTacticTitle: "Specialty Oncology / Genetic / MSK Decision-Tree & Carve-Out Routing Traps",
    attackLatency: "0.7s / claim",
    targetCarcs: ["CO-197", "CO-169", "OA-109", "CO-272", "A3:643"],
    exploitedFriction:
      "Enforces strict step-therapy pathways, 11-digit NDC/JW-JZ drug wastage edits, and delegated behavioral/radiology/oncology carve-out payer IDs that auto-reject high-dollar infusions and surgeries.",
    payerPlaybook:
      "Auto-denies $15k–$95k oncology J-codes, molecular genetic panels, and MSK procedures via CO-272 (step therapy), CO-169 (alternate benefit/biosimilar), or OA-109 (wrong delegated payer ID).",
    howBotCountersClaim: [
      "Requires strict portal-based step-therapy documentation through Carelon/Evolent pathways; missing a single prior failed biosimilar triggers instant CO-272/CO-197.",
      "Rejects high-cost Part B/medical-benefit infusions whenever 11-digit NDC (LIN*N4), metric units (CTP), or CMS JW/JZ drug-wastage modifiers are omitted.",
      "Emits OA-109 ('Claim not covered by this payer/contractor') when delegated behavioral, radiology, or oncology carve-out claims hit the main medical payer ID.",
    ],
    crackedByPreFlight:
      "837P Gate 1 & Gate 2 verify delegated carve-out payer routing (271 EB*13/LS loop), 11-digit LIN*N4 NDC formatting + JW/JZ wastage splits, and active Carelon/Evolent pathway certification before drop.",
    crackedByCounterBot:
      "Auto-compiles NCCN Category 1/2A statutory oncology coverage overrides, State Step-Therapy Exception forms (clinical contraindication/prior stability), and immediate OA-109 carve-out rerouting.",
    ehrInoculationRule:
      "Enforce infusion-pharmacy 11-digit NDC + JW/JZ calculator and delegated carve-out 271 routing check at pre-registration.",
    cms0057Clause:
      "State Step-Therapy Override Laws (35+ States) + NCCN Compendia Oncology Mandate + CMS JW/JZ Billing Policy",
    sample837PresetIdx: 0,
    baseBotAttackPct: 18,
    multiVectorPaymentYieldPct: 95.9,
    autonomousReactionVectors: [
      {
        vectorId: "car-v1",
        phase: "PRE_FLIGHT_837P",
        channelLabel: "Vector 01 · Pre-Flight NDC/JW-JZ & Carve-Out Payer Router",
        triggerCondition: "J-code infusion missing 11-digit LIN*N4 NDC / JW-JZ modifier OR 271 indicates delegated Carelon/Evolent carve-out",
        autonomousAction: "Normalizes 10->11 digit NDC (5-4-2 format), splits administered vs. discarded drug units (JW/JZ), and routes claim to exact delegated payer ID before clearinghouse reject.",
        x12OrFhirPatch: "LIN**N4*50242006001~ + CTP****100*ML~ + SV1*HC:J9271:JZ*11200~",
        statutoryHammer: "CMS MLN MM13056 (Mandatory JW/JZ Discarded Drug Modifier Rule)",
        paymentImpactLabel: "Saves $15k–$95k Infusions",
        requires2FA: false,
      },
      {
        vectorId: "car-v2",
        phase: "COUNTER_AI_140MS",
        channelLabel: "Vector 02 · NCCN Compendia & State Step-Therapy Override",
        triggerCondition: "Carelon/Evolent bot denies oncology/biologic therapy via CO-272, CO-169, or CO-50 citing preferred biosimilar/step therapy",
        autonomousAction: "Generates statutory Step-Therapy Exception packet documenting prior drug failure, clinical contraindication, or NCCN Category 1/2A off-label oncology mandate.",
        x12OrFhirPatch: "State Step-Therapy Exception Form + NCCN Category 1/2A Compendia Citation",
        statutoryHammer: "State Step-Therapy Exception Laws (24h Urgent / 72h Standard Override) + Social Security Act § 1861(t)",
        paymentImpactLabel: "91.8% Specialty Overturn",
        requires2FA: true,
      },
      {
        vectorId: "car-v3",
        phase: "X12_REMIT_PATCH",
        channelLabel: "Vector 03 · OA-109 Carve-Out Auto-Reroute & Timely-Filing Shield",
        triggerCondition: "Main medical payer rejects with OA-109 / A3:643 because benefit is carved out to Carelon Behavioral / Evolent",
        autonomousAction: "Re-addresses 837P to the delegated carve-out Payer ID and attaches original clearinghouse 277CA acceptance timestamp as proof of timely submission.",
        x12OrFhirPatch: "NM1*PR*2*CARELON*****PI*<CARVE_OUT_ID>~ + PWK*OZ*EL***AC*277CA_PROOF~",
        statutoryHammer: "Good-Faith Timely Filing Transfer Rule (Original 277CA Timestamp)",
        paymentImpactLabel: "Prevents CO-29 Forfeiture",
        requires2FA: true,
      },
      {
        vectorId: "car-v4",
        phase: "STATUTORY_ESCALATION",
        channelLabel: "Vector 04 · MHPAEA Parity & Oncology Clinical-Trial Hammer",
        triggerCondition: "Behavioral carve-out applies stricter UM than medical/surgical OR payer denies routine care in FDA clinical trial",
        autonomousAction: "Triggers Federal Mental Health Parity (MHPAEA NQTL) comparative-analysis demand or ACA § 2709 clinical-trial coverage enforcement.",
        x12OrFhirPatch: "MHPAEA NQTL Comparative Analysis Request / ACA § 2709 Clinical Trial Notice",
        statutoryHammer: "MHPAEA 29 CFR § 2590.712 (Non-Quantitative Treatment Limits) + ACA § 2709",
        paymentImpactLabel: "High-Dollar Legal Leverage",
        requires2FA: true,
      },
      {
        vectorId: "car-v5",
        phase: "EHR_VACCINE_2FA",
        channelLabel: "Vector 05 · Specialty Pharmacy & Carve-Out Intake Rule (2FA)",
        triggerCondition: "Infusion center or specialty clinic records 2+ NDC/JW-JZ or carve-out rejections in 14 days",
        autonomousAction: "Installs automated 5-4-2 NDC crosswalk and 271 carve-out payer flag directly inside EHR pharmacy & registration modules.",
        x12OrFhirPatch: "EHR Pharmacy NDC 5-4-2 Validator + 271 Carve-Out Routing Alert",
        statutoryHammer: "Human-in-the-Loop Cryptographic 2FA Supervisor Sign-Off",
        paymentImpactLabel: "-93% Infusion Rejections",
        requires2FA: true,
      },
    ],
    sampleAppealRebuttal: `SYNTHETIC COUNTER-BOT PACKET — CARELON / EVOLENT SPECIALTY UM & STEP-THERAPY OVERRIDE
Subject: Expedited Step-Therapy Exception, NCCN Compendia Mandate & Specialty Reconsideration (CO-272 / CO-169 / CO-197)
1. Statutory Override Basis: Under applicable state Step-Therapy Reform statutes (mandating 24-hour urgent / 72-hour standard exception approval) and Medicare/commercial NCCN Category 1/2A oncology compendia mandates, required clinical override criteria are met due to [prior therapeutic failure / documented contraindication / established patient stability].
2. Technical Compliance Verified: 11-digit NDC (LIN*N4 5-4-2 format), metric dosage units (CTP), and CMS JW/JZ wastage modifier compliance are verified on the enclosed corrected/reconsidered claim.
3. Demand: Approve specialty coverage exception immediately and remit contracted medical-benefit allowable without delay.`,
  },
  {
    id: "aetna-cpb-stall",
    botCode: "BOT-09 · AETNA CPB / STALL",
    name: "Aetna CPB & CO-252 Automated Attachment / Stall Bots",
    payerVendors: ["Aetna", "CVS Health", "Commercial Plans"],
    category: "PAYMENT_STALL",
    aliases: ["aetna", "cpb", "clinical policy bulletin", "co-252", "252", "attachment", "pwk", "stall", "prompt pay", "co-29", "m127", "timely filing"],
    payerTacticTitle: "CO-252 Attachment Loop, CPB Exclusions & Clean-Claim Clock Resets",
    attackLatency: "0.5s / claim",
    targetCarcs: ["CO-252", "CO-16", "CO-29", "M127", "PLB*L6"],
    exploitedFriction:
      "Stops the State Prompt-Pay interest clock by firing automated CO-252 ('additional attachment required') or CO-16/M127 requests on high-dollar surgeries and unlisted codes, then pushes stalled claims past 90-day CO-29 timely filing cliffs.",
    payerPlaybook:
      "Auto-pends or denies claims lacking Loop 2300 PWK attachment pointers, or invokes restrictive Aetna Clinical Policy Bulletins (CPB) labeling standard procedures 'experimental/investigational' (CO-55/CO-50) to drag DSO past 60–90 days.",
    howBotCountersClaim: [
      "Scans incoming 837P for unlisted CPTs (29999, 64999), Modifier 22/53/62, or high-dollar implants and immediately fires CO-252 / M127 to halt the statutory clean-claim payment clock.",
      "Matches CPT/ICD pairs against hyper-specific Aetna Clinical Policy Bulletins (CPBs) and auto-denies without evaluating peer-reviewed surgical literature.",
      "If the billing office re-submits records by mail/fax without an electronic PWK control number, delays processing past 90 days and triggers CO-29 Timely Filing forfeiture.",
    ],
    crackedByPreFlight:
      "837P Gate 1 & Gate 4 auto-inject electronic Loop 2300 PWK attachment control numbers (PWK*OZ*EL***AC*...) on every Modifier 22/53/unlisted/implant claim BEFORE transmission — preventing the CO-252 clock stall entirely.",
    crackedByCounterBot:
      "Transmits X12 275 electronic attachment in <140ms, locks original clearinghouse 277CA acceptance timestamp to crush CO-29 traps, and enforces State Prompt-Pay statutory interest (12%–18% APR / TX tiered penalties up to 100% billed charges).",
    ehrInoculationRule:
      "Auto-pair operative reports, implant invoices, and Modifier 22 time/complexity statements with electronic PWK attachment IDs at coding sign-off.",
    cms0057Clause:
      "State Prompt-Pay Clean Claim Interest Statutes (12%–18% APR / TX Ch. 1301) + X12 275 Electronic PWK Protocol",
    sample837PresetIdx: 0,
    baseBotAttackPct: 17,
    multiVectorPaymentYieldPct: 96.7,
    autonomousReactionVectors: [
      {
        vectorId: "aet-v1",
        phase: "PRE_FLIGHT_837P",
        channelLabel: "Vector 01 · Pre-Flight Electronic PWK Attachment Injector",
        triggerCondition: "Claim contains Modifier 22/53/62, unlisted CPT (xxx99), high-cost implant, or known Aetna CPB trigger",
        autonomousAction: "Auto-generates Loop 2300 PWK attachment control number and binds operative report / implant invoice via X12 275 BEFORE claim enters payer adjudication.",
        x12OrFhirPatch: "PWK*OB*EL***AC*ATT-20261205-8812~ + X12 275 Operative Note & Invoice",
        statutoryHammer: "ANSI X12 5010 PWK / 275 Electronic Attachment Standard",
        paymentImpactLabel: "Eliminates 85% CO-252 Stalls",
        requires2FA: false,
      },
      {
        vectorId: "aet-v2",
        phase: "COUNTER_AI_140MS",
        channelLabel: "Vector 02 · 140ms CPB Clinical Literature & Mod-22 Rebuttal",
        triggerCondition: "Aetna CPB bot flags procedure as investigational or strips Modifier 22 (+25%–50% complexity uplift)",
        autonomousAction: "Compiles exact operative-note complexity delta (extra minutes, lysis of adhesions, blood loss) + peer-reviewed RCT literature directly countering cited CPB section.",
        x12OrFhirPatch: "CPB Section-by-Section Rebuttal + Quantified Modifier 22 Time/Complexity Table",
        statutoryHammer: "ERISA § 503 Full & Fair Review + AMA CPT Modifier 22 Standard",
        paymentImpactLabel: "88.9% CPB / Mod-22 Win",
        requires2FA: true,
      },
      {
        vectorId: "aet-v3",
        phase: "X12_REMIT_PATCH",
        channelLabel: "Vector 03 · 277CA Proof-of-Timely-Filing CO-29 Destroyer",
        triggerCondition: "Payer stalls CO-252 attachment loop past 90 days and issues retaliatory CO-29 Timely Filing denial",
        autonomousAction: "Pulls immutable clearinghouse 277CA A1:19 acceptance receipt + ISA/GS batch control number proving initial clean submission well inside the 90-day clock.",
        x12OrFhirPatch: "277CA Acceptance Trace (STC*A1:19) + Original Claim Control Number (REF*D9)",
        statutoryHammer: "Contractual Proof-of-Timely-Filing (POTF) Clearinghouse Acceptance Standard",
        paymentImpactLabel: "94.5% CO-29 Overturn",
        requires2FA: true,
      },
      {
        vectorId: "aet-v4",
        phase: "STATUTORY_ESCALATION",
        channelLabel: "Vector 04 · State Prompt-Pay Interest Penalty Demander",
        triggerCondition: "Clean electronic claim remains unpaid >30 calendar days (or >15–45d per state statute) without valid deficiency",
        autonomousAction: "Calculates exact statutory daily interest (e.g., TX 50%–100% penalty + 18% APR, CA 15% APR, NY 12% APR, FL 12% APR, IL 9% APR) and fires formal Prompt-Pay Demand + DOI copy.",
        x12OrFhirPatch: "State Prompt-Pay Interest Invoice (PLB*L6 Expected Remit) + State DOI CC Notice",
        statutoryHammer: "State Prompt-Pay Statutes (TX Ins Code § 1301.137 / CA HSC § 1371 / NY Ins Law § 3224-a)",
        paymentImpactLabel: "Forces Immediate Payout + APR",
        requires2FA: true,
      },
      {
        vectorId: "aet-v5",
        phase: "EHR_VACCINE_2FA",
        channelLabel: "Vector 05 · Surgical Op-Note & PWK Auto-Binder (2FA)",
        triggerCondition: "Surgical/ASC department sees repeated CO-252 / M127 attachment stalls",
        autonomousAction: "Links surgical op-note signature directly to clearinghouse PWK electronic attachment trigger so claims never transmit naked.",
        x12OrFhirPatch: "EHR Op-Note Sign -> Auto-Trigger X12 275 PWK Bundle",
        statutoryHammer: "Human-in-the-Loop Cryptographic 2FA Supervisor Sign-Off",
        paymentImpactLabel: "-34 Days A/R Acceleration",
        requires2FA: true,
      },
    ],
    sampleAppealRebuttal: `SYNTHETIC COUNTER-BOT PACKET — AETNA CPB, CO-252 ELECTRONIC ATTACHMENT & PROMPT-PAY DEMAND
Subject: Electronic PWK/275 Clinical Substantiation, CO-29 Timely Filing Proof & State Prompt-Pay Interest Demand
1. Attachment & CPB Proof: Enclosed X12 275 clinical packet (PWK Control #ATT-20261205-8812) provides complete operative documentation, quantified Modifier 22 complexity metrics, and peer-reviewed clinical evidence overcoming Aetna CPB exclusion criteria.
2. Timely Filing Proof (If CO-29 Cited): Immutable clearinghouse 277CA receipt (STC*A1:19) confirms initial electronic submission within the contractual timely-filing window.
3. Statutory Prompt-Pay Notice: Because this clean electronic claim has exceeded the statutory clean-claim adjudication window, provider formally demands immediate remittance of contracted reimbursement PLUS mandatory statutory Prompt-Pay interest (PLB*L6) pursuant to state law, failing which this file will be escalated to the State Department of Insurance.`,
  },
];

export function findPayerBotByQuery(rawQuery: string): PayerBotPlaybook | undefined {
  const q = rawQuery.toLowerCase();
  // Exact/high-signal vendor/bot keyword matching prioritized first
  const priorityRules: Array<{ id: string; patterns: RegExp[] }> = [
    { id: "cotiviti-clawback", patterns: [/\bcotiviti\b/, /\bequian\b/, /\bclawback\b/, /\brecoupment\b/, /\bcross[- ]plan\b/, /\bdrg downgrade\b/] },
    { id: "multiplan-oon-qpa", patterns: [/\bmultiplan\b/, /\bclaritev\b/, /\bdata isight\b/, /\bisight\b/, /\bnaviguard\b/, /\bqpa\b/, /\boon repric/] },
    { id: "em-downcoding-bot", patterns: [/\bdowncod/, /\br49\b/, /\bco-?150\b/, /\bn381\b/, /\b99215\b.*99214/, /\be&m\b.*bot/, /\be\/m\b.*bot/] },
    { id: "carelon-evolent-um", patterns: [/\bcarelon\b/, /\bevolent\b/, /\bnia\b/, /\belevance\b/, /\banthem\b.*um/, /\bstep[- ]therapy\b/, /\bco-?272\b/, /\boa-?109\b/, /\bco-?169\b/] },
    { id: "aetna-cpb-stall", patterns: [/\baetna\b.*(?:cpb|bot|stall|252)/, /\bcpb\b/, /\bco-?252\b/, /\bpwk\b/, /\bstall bot\b/] },
    { id: "nh-predict-los", patterns: [/\bnh\s*predict\b/, /\bnavihealth\b/, /\boptum\b.*(?:los|predict|cutoff)/, /\bco-?222\b/, /\bn115\b/, /\blength of stay\b/] },
    { id: "preauth-window-trap", patterns: [/\bevicore\b/, /\bco-?197\b/, /\boa-?197\b/, /\bref\*g1\b/, /\bprior[- ]auth\b.*bot/, /\bpreauth\b/] },
    { id: "micro-plb-siphon", patterns: [/\bclaimxten\b/, /\bmicro[- ]?plb\b/, /\bsiphon\b/, /\bplb\b.*bot/, /\bvcc\b/, /\bco-?97\b.*bot/] },
    { id: "pxdx-auto-reject", patterns: [/\bpxdx\b/, /\bcigna\b.*(?:bot|batch|50)/, /\bprocedure[- ]to[- ]dx\b/] },
  ];

  for (const rule of priorityRules) {
    if (rule.patterns.some((rx) => rx.test(q))) {
      return PAYER_BOT_PLAYBOOKS.find((p) => p.id === rule.id);
    }
  }

  for (const pb of PAYER_BOT_PLAYBOOKS) {
    if (
      q.includes(pb.id) ||
      pb.aliases.some((alias) => q.includes(alias.toLowerCase()))
    ) {
      return pb;
    }
  }
  return undefined;
}

export interface BattleRoundEvent {
  stage: string;
  actor: "PAYER_BOT" | "DCR_SHIELD" | "EHR_PATCH" | "HUMAN_GOVERNANCE";
  status: "ATTACK" | "BLOCKED_PREFLIGHT" | "COUNTERED_140MS" | "INOCULATED" | "LEAKED";
  headline: string;
  detail: string;
  financialDelta: string;
}

export interface BattleSimulationResult {
  ok: true;
  scenario: PayerBotPlaybook;
  defenseTier: DefenseTier;
  claimVolume: number;
  avgClaimValue: number;
  grossAtRiskDollars: number;
  metrics: {
    payerBotAssaulters: number;
    interceptedPre837p: number;
    postAdjudicationDenials: number;
    counterBotRecoveredCount: number;
    abandonedWriteOffsCount: number;
    netProtectedDollars: number;
    permanentLeakageDollars: number;
    providerDefenseCostDollars: number;
    costPerReworkDollars: number;
    staffHoursSaved: number;
    effectiveOverturnRatePct: number;
    multiVectorPaymentRatePct: number;
    activeVectorsCount: number;
    asymmetryMultiplier: number;
    asymmetryCracked: boolean;
  };
  live837SampleCheck: {
    claimId: string;
    verdict: GateVerdict;
    alertCount: number;
    caughtCarcs: string[];
  };
  autonomousReactionVectors: AutonomousReactionVector[];
  events: BattleRoundEvent[];
}

export function runBattleOfBotsSimulation(params: {
  scenarioId?: string;
  defenseTier?: DefenseTier;
  claimVolume?: number;
  avgClaimValue?: number;
}): BattleSimulationResult {
  const scenario =
    PAYER_BOT_PLAYBOOKS.find((p) => p.id === params.scenarioId) ??
    PAYER_BOT_PLAYBOOKS[0];

  const allowedTiers: readonly DefenseTier[] = ["manual", "copilot", "autonomous"];
  const defenseTier: DefenseTier = allowedTiers.includes(params.defenseTier as DefenseTier)
    ? (params.defenseTier as DefenseTier)
    : "autonomous";
  const rawVolume = Number(params.claimVolume);
  const rawAvg = Number(params.avgClaimValue);
  const claimVolume = Number.isFinite(rawVolume)
    ? Math.min(5000, Math.max(50, Math.round(rawVolume)))
    : 500;
  const avgClaimValue = Number.isFinite(rawAvg)
    ? Math.min(12000, Math.max(150, Math.round(rawAvg)))
    : 1450;

  // Live tie-in to our actual PreClearinghouseEngine 6-Gate rules
  const preset =
    SAMPLE_837P_PRESETS[scenario.sample837PresetIdx] ?? SAMPLE_837P_PRESETS[0];
  const sampleBatch = scrubEdi837pBatch(preset.rawEdi, DEMO_EVALUATION_DATE);
  const firstFlagged =
    sampleBatch.results.find((r) => r.alert_count > 0) ?? sampleBatch.results[0];

  const attackRate = scenario.baseBotAttackPct / 100;
  const attackerTargetedCount = Math.round(claimVolume * attackRate);
  const grossAtRiskDollars = attackerTargetedCount * avgClaimValue;

  let preFlightPreventRate = 0;
  let overturnRate = 0;
  let abandonRate = 0;
  let costPerRework = 43.0;
  let minutesPerRework = 34.0;
  let activeVectorsCount = 1;

  if (defenseTier === "manual") {
    preFlightPreventRate = 0.05;
    overturnRate = 0.32;
    abandonRate = 0.65;
    costPerRework = 43.0;
    minutesPerRework = 34.0;
    activeVectorsCount = 1;
  } else if (defenseTier === "copilot") {
    preFlightPreventRate = 0.22;
    overturnRate = 0.58;
    abandonRate = 0.34;
    costPerRework = 21.5;
    minutesPerRework = 16.0;
    activeVectorsCount = 2;
  } else {
    // Autonomous Control Room activates all 5 parallel/sequential payment recovery vectors
    preFlightPreventRate = 0.78;
    overturnRate = 0.914;
    abandonRate = 0.015;
    costPerRework = 0.38;
    minutesPerRework = 1.2;
    activeVectorsCount = scenario.autonomousReactionVectors.length;
  }

  const interceptedPre837p = Math.round(attackerTargetedCount * preFlightPreventRate);
  const postAdjudicationDenials = Math.max(0, attackerTargetedCount - interceptedPre837p);
  const abandonedWriteOffsCount = Math.round(postAdjudicationDenials * abandonRate);
  const appealedCount = Math.max(0, postAdjudicationDenials - abandonedWriteOffsCount);
  const counterBotRecoveredCount = Math.round(appealedCount * overturnRate);
  const unrecoveredAfterAppeal = Math.max(0, appealedCount - counterBotRecoveredCount);

  const netProtectedDollars =
    (interceptedPre837p + counterBotRecoveredCount) * avgClaimValue;
  const permanentLeakageDollars = Math.max(
    0,
    grossAtRiskDollars - netProtectedDollars
  );

  // Manual baseline benchmark for comparison
  const baselineReworkCount = Math.round(attackerTargetedCount * 0.35);
  const baselineMinutes = attackerTargetedCount * 34;
  const actualMinutes = Math.round(
    interceptedPre837p * 0.4 + postAdjudicationDenials * minutesPerRework
  );
  const staffHoursSaved = Math.max(
    0,
    Math.round((baselineMinutes - actualMinutes) / 60)
  );
  const providerDefenseCostDollars = Number(
    (
      (interceptedPre837p * 0.05 +
        Math.max(appealedCount, defenseTier === "manual" ? baselineReworkCount : appealedCount) *
          costPerRework)
    ).toFixed(2)
  );

  const asymmetryMultiplier =
    costPerRework > 0 ? Number((43.0 / costPerRework).toFixed(1)) : 113.2;

  const effectiveOverturnRatePct =
    postAdjudicationDenials > 0
      ? Number(
          (((counterBotRecoveredCount) / postAdjudicationDenials) * 100).toFixed(1)
        )
      : 94.0;

  const multiVectorPaymentRatePct =
    attackerTargetedCount > 0
      ? Number(
          (
            ((interceptedPre837p + counterBotRecoveredCount) / attackerTargetedCount) *
            100
          ).toFixed(1)
        )
      : scenario.multiVectorPaymentYieldPct;

  const events: BattleRoundEvent[] = [
    {
      stage: "STAGE 1 · PAYER BOT RECON & ASSAULT",
      actor: "PAYER_BOT",
      status: "ATTACK",
      headline: `${scenario.name} scans ${claimVolume.toLocaleString()} claims at ${scenario.attackLatency}`,
      detail: `${attackerTargetedCount} claims ($${grossAtRiskDollars.toLocaleString()}) trigger payer counter-edits (${scenario.targetCarcs.join(", ")}). ${scenario.howBotCountersClaim[0]}`,
      financialDelta: `-$${grossAtRiskDollars.toLocaleString()} targeted`,
    },
    {
      stage: "STAGE 2 · 837P 6-GATE PRE-CLEARINGHOUSE INTERCEPT",
      actor: "DCR_SHIELD",
      status: defenseTier === "autonomous" ? "BLOCKED_PREFLIGHT" : "LEAKED",
      headline:
        defenseTier === "autonomous"
          ? `6-Gate 837P Scrubber intercepts ${interceptedPre837p} defective claims BEFORE transmission`
          : `Only ${interceptedPre837p} claims caught pre-flight; ${postAdjudicationDenials} hit payer bot live`,
      detail:
        defenseTier === "autonomous"
          ? `${scenario.crackedByPreFlight} Live check (${firstFlagged.claim_id}) flagged: ${Array.from(
              new Set(firstFlagged.alerts.map((a) => a.predicted_carc))
            ).join(", ") || "Clean"}.`
          : `Without automated 6-gate 837P pre-flight rules, vulnerable claims reach the clearinghouse unprotected.`,
      financialDelta: `+$${(interceptedPre837p * avgClaimValue).toLocaleString()} prevented at 0d A/R`,
    },
    {
      stage: "STAGE 3 · 140ms MULTI-VECTOR COUNTER-BOT & STATUTORY ESCALATION",
      actor: defenseTier === "manual" ? "HUMAN_GOVERNANCE" : "DCR_SHIELD",
      status: defenseTier === "manual" ? "LEAKED" : "COUNTERED_140MS",
      headline:
        defenseTier === "autonomous"
          ? `All ${activeVectorsCount} autonomous vectors recover ${counterBotRecoveredCount}/${postAdjudicationDenials} residual claims at $${costPerRework.toFixed(2)}/claim`
          : `${abandonedWriteOffsCount} denied claims abandoned; manual rework costs $${costPerRework.toFixed(2)}/claim`,
      detail:
        defenseTier === "autonomous"
          ? `${scenario.crackedByCounterBot} Statutory hammer armed: ${scenario.cms0057Clause}.`
          : `Manual teams abandon ~${Math.round(abandonRate * 100)}% of denials because human appeal touch exceeds net recovery economics.`,
      financialDelta: `+$${(counterBotRecoveredCount * avgClaimValue).toLocaleString()} recovered · -$${permanentLeakageDollars.toLocaleString()} leakage`,
    },
    {
      stage: "STAGE 4 · CLOSED-LOOP EHR RULE VACCINE & 2FA SIGN-OFF",
      actor: "EHR_PATCH",
      status: defenseTier === "autonomous" ? "INOCULATED" : "LEAKED",
      headline:
        defenseTier === "autonomous"
          ? "Upstream EHR Scheduling, CDI & Charge Capture immunized (2FA Signed)"
          : "Root cause remains open in upstream scheduling / order entry",
      detail:
        defenseTier === "autonomous"
          ? scenario.ehrInoculationRule
          : `Same payer bot triggers identical denials on next week's batch (${unrecoveredAfterAppeal} claims permanently uncollected).`,
      financialDelta: `${staffHoursSaved.toLocaleString()} staff hrs liberated`,
    },
  ];

  return {
    ok: true,
    scenario,
    defenseTier,
    claimVolume,
    avgClaimValue,
    grossAtRiskDollars,
    metrics: {
      payerBotAssaulters: attackerTargetedCount,
      interceptedPre837p,
      postAdjudicationDenials,
      counterBotRecoveredCount,
      abandonedWriteOffsCount,
      netProtectedDollars,
      permanentLeakageDollars,
      providerDefenseCostDollars,
      costPerReworkDollars: costPerRework,
      staffHoursSaved,
      effectiveOverturnRatePct,
      multiVectorPaymentRatePct,
      activeVectorsCount,
      asymmetryMultiplier,
      asymmetryCracked: defenseTier === "autonomous",
    },
    live837SampleCheck: {
      claimId: firstFlagged.claim_id,
      verdict: firstFlagged.verdict,
      alertCount: firstFlagged.alert_count,
      caughtCarcs: Array.from(
        new Set(firstFlagged.alerts.map((a) => a.predicted_carc))
      ),
    },
    autonomousReactionVectors: scenario.autonomousReactionVectors,
    events,
  };
}
