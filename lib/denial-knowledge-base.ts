export interface GroupCodeRule {
  code: "CO" | "PR" | "OA" | "PI";
  title: string;
  legalMeaning: string;
  canBillPatient: "NO (Strictly Prohibited)" | "YES (If Valid Coverage Applied)" | "CONDITIONAL (Escalate / Investigate)";
  financialAction: string;
  complianceTrap: string;
  exampleCodes: string[];
}

export interface RarcEntry {
  code: string;
  category: "Alert / Informative (MA/M)" | "Missing Data (M/N)" | "Clinical Policy & Auth (N)" | "Compliance / Appeal Rights (MA/N)";
  description: string;
  pairedCarcs: string[];
  rootCause: string;
  exactAction: string;
  urgent: boolean;
}

export interface PayerDenialPlaybook {
  id: string;
  payerName: string;
  ediPayerId: string;
  timelyFilingInitial: string;
  correctedClaimWindow: string;
  appealWindow: string;
  dominantBotOrAuditTrap: string;
  topCarcs: string[];
  ediChannels: string;
  winPlaybook: string[];
  escalationCitation: string;
}

export interface SpecialtyModifierRule {
  modifier: string;
  domain: "Telehealth & Virtual" | "DMEPOS & ABN" | "Global Surgery & E/M" | "NCCI Distinct Service" | "Infusion & 340B Drugs" | "Anesthesia Concurrency";
  title: string;
  usageRule: string;
  denialTriggeredIfMissed: string;
  documentationMustProve: string;
}

export interface NsaStep {
  step: number;
  phase: string;
  statutoryClock: string;
  actionRequired: string;
  citation: string;
}

export const GROUP_CODE_RULES: GroupCodeRule[] = [
  {
    code: "CO",
    title: "Contractual Obligation",
    legalMeaning:
      "Adjustment reflects either contracted fee-schedule write-off or provider failure to satisfy payer administrative/contractual rules (missing prior auth, timely filing missed, bundling edit).",
    canBillPatient: "NO (Strictly Prohibited)",
    financialAction:
      "Balance billing the patient for a CO adjustment violates Medicare Participating Provider agreements and commercial network contracts. Must either appeal with clinical/administrative proof or absorb as contractual write-off.",
    complianceTrap:
      "Auto-transferring CO-197, CO-29, or CO-97 to Patient Responsibility (PR) triggers state attorney general, CMS, and network termination sanctions.",
    exampleCodes: ["CO-45", "CO-197", "CO-50", "CO-29", "CO-97", "CO-16"],
  },
  {
    code: "PR",
    title: "Patient Responsibility",
    legalMeaning:
      "Payer adjudicated claim as a valid covered expense (or valid plan benefit limitation/exclusion) and legally assigned financial share to member deductible, coinsurance, copay, or non-covered benefit.",
    canBillPatient: "YES (If Valid Coverage Applied)",
    financialAction:
      "Transfer balance to patient statement ONLY after verifying PR-1/PR-2/PR-3 matches 271 eligibility benefit accumulation and checking whether a valid secondary/Medicaid/QMB policy exists.",
    complianceTrap:
      "PR-204 (non-covered) or PR-26/PR-27 (coverage terminated) often masks unbilled commercial secondary, COBRA retroactive reinstatement, or missing Advance Beneficiary Notice (GA vs GZ modifier) on Medicare Part B.",
    exampleCodes: ["PR-1", "PR-2", "PR-3", "PR-26", "PR-27", "PR-49", "PR-96", "PR-204"],
  },
  {
    code: "OA",
    title: "Other Adjustment",
    legalMeaning:
      "Non-contractual, non-patient adjustment used for coordination of benefits transfers, capitation settlements, worker's comp subrogation, or when payer reimbursed the subscriber directly instead of the provider.",
    canBillPatient: "CONDITIONAL (Escalate / Investigate)",
    financialAction:
      "For OA-23, adjudicate primary EOB against secondary carrier. For OA-100 (payment made to insured), send statutory Notice of Direct-Pay Assignment + collections notice to member immediately.",
    complianceTrap:
      "Staff routinely misclassify OA-23 or OA-100 as zero-dollar contractual write-offs instead of routing to secondary billing or patient benefit recovery.",
    exampleCodes: ["OA-18", "OA-23", "OA-100", "OA-109", "OA-121"],
  },
  {
    code: "PI",
    title: "Payer Initiated Reductions",
    legalMeaning:
      "Adjustment unilaterally imposed by payer policy — frequently triggered when provider is Out-of-Network (OON), no direct contract exists, or payer asserts benefit-plan exclusion before external arbitration.",
    canBillPatient: "CONDITIONAL (Escalate / Investigate)",
    financialAction:
      "Evaluate under Federal No Surprises Act (NSA) for emergency/ancillary OON protections. Never balance-bill NSA-protected patients above in-network cost sharing; initiate 30-day Open Negotiation and Federal IDR instead.",
    complianceTrap:
      "Mistaking PI-45 / PI-204 for contracted CO-45 forfeits No Surprises Act Federal Independent Dispute Resolution rights (strict 30-day + 4-day filing deadline).",
    exampleCodes: ["PI-45", "PI-50", "PI-204", "PI-242"],
  },
];

export const RARC_DICTIONARY: RarcEntry[] = [
  {
    code: "N704",
    category: "Clinical Policy & Auth (N)",
    description:
      "Alert: You may not appeal this decision unless you submit new clinical or authorization evidence not previously considered.",
    pairedCarcs: ["CO-197", "CO-50", "CO-198"],
    rootCause: "Payer portal auto-denial or prior reconsideration rejected because uploaded records duplicated initial submission.",
    exactAction: "Attach new clinical timeline, operative note, or physician medical necessity addendum before refiling under Level 2 / External Review.",
    urgent: true,
  },
  {
    code: "N657",
    category: "Clinical Policy & Auth (N)",
    description: "This should be billed with the emergency indicator.",
    pairedCarcs: ["CO-197", "CO-50"],
    rootCause: "ED/urgent encounter omitted CLM07 or SV109 emergency indicator (Y), causing prior-auth bot to treat case as elective.",
    exactAction: "Submit Corrected Claim (CLM05-3 = 7) with Emergency Indicator Y + ED triage sheet citing Prudent Layperson standard.",
    urgent: true,
  },
  {
    code: "MA130",
    category: "Alert / Informative (MA/M)",
    description: "Your claim contains incomplete and/or invalid information, and no appeal rights are afforded because the claim is unprocessable.",
    pairedCarcs: ["CO-16", "CO-181", "CO-125"],
    rootCause: "Structural X12 837P syntax or mandatory field rejection (box 14-33 equivalent). Payer never adjudicated clinical merit.",
    exactAction: "DO NOT file a formal appeal (appealing an unprocessable claim is auto-dismissed). Fix the exact paired M/N RARC field and submit as a clean NEW claim.",
    urgent: true,
  },
  {
    code: "MA04",
    category: "Compliance / Appeal Rights (MA/N)",
    description: "Secondary payment cannot be considered without the identity of or payment information from the primary payer.",
    pairedCarcs: ["CO-16", "CO-22", "OA-23"],
    rootCause: "837P COB Loop 2320/2430 CAS/AMT segment omitted primary payer EOB adjustment details.",
    exactAction: "Inject primary 835 CAS segments into Loop 2320/2430 or attach primary EOB PDF and resubmit to secondary.",
    urgent: false,
  },
  {
    code: "M15",
    category: "Missing Data (M/N)",
    description: "Separately billed services/tests have been bundled as they are considered components of the same procedure.",
    pairedCarcs: ["CO-97", "CO-234"],
    rootCause: "PTP Column-1 / Column-2 NCCI bundle triggered without anatomical or E&M distinctness modifier.",
    exactAction: "Audit op-note for separate site/incision/session; rebill with XS/XE/XP/XU or 25/59 modifier if documented.",
    urgent: false,
  },
  {
    code: "M76",
    category: "Missing Data (M/N)",
    description: "Missing/incomplete/invalid diagnosis or condition.",
    pairedCarcs: ["CO-16", "CO-11"],
    rootCause: "SV107 pointer empty, ICD-10 lacks 7th-character laterality/episode, or primary dx invalid.",
    exactAction: "Map specific active ICD-10 (non-unspecified) in HI loop and wire SV107 pointer cleanly before resubmission.",
    urgent: true,
  },
  {
    code: "M80",
    category: "Missing Data (M/N)",
    description: "Not covered when performed during the same session/date as a previously processed service for the patient.",
    pairedCarcs: ["CO-97", "CO-18"],
    rootCause: "Mutually exclusive or global surgical period edit against another provider or earlier same-day encounter.",
    exactAction: "Verify global period; append Modifier 24/25/59/79 if unrelated E&M or distinct surgical session.",
    urgent: false,
  },
  {
    code: "N115",
    category: "Clinical Policy & Auth (N)",
    description: "This decision was based on a Local Coverage Determination (LCD).",
    pairedCarcs: ["CO-50", "CO-167"],
    rootCause: "Billed CPT lacks an ICD-10 code on the MAC's covered LCD diagnosis list or failed conservative therapy prerequisite.",
    exactAction: "Pull exact CMS MCD LCD ID, cross-reference covered Group 1 ICD-10 table against physician assessment, submit redetermination with chart note.",
    urgent: true,
  },
  {
    code: "N130",
    category: "Clinical Policy & Auth (N)",
    description: "Consult plan benefit documents/guidelines for information about restrictions for this service.",
    pairedCarcs: ["CO-50", "CO-96", "PR-204"],
    rootCause: "Benefit plan rider (e.g., bariatric, infertility, routine vision/foot care, frequency cap) restricted payment.",
    exactAction: "Check employer SPD (Summary Plan Description) benefit exclusions; re-code under medically necessary systemic condition if warranted or verify ABN.",
    urgent: false,
  },
  {
    code: "N382",
    category: "Missing Data (M/N)",
    description: "Missing/incomplete/invalid patient identifier.",
    pairedCarcs: ["CO-16", "CO-31", "CO-140"],
    rootCause: "Subscriber ID prefix/suffix typo, newborn billed under mother without newborn enrollment, or hyphenation mismatch.",
    exactAction: "Run real-time 270/271 eligibility check to extract exact payer-assigned Member ID + DOB and resend corrected claim.",
    urgent: false,
  },
  {
    code: "N517",
    category: "Compliance / Appeal Rights (MA/N)",
    description: "Resubmit a new claim with the requested information.",
    pairedCarcs: ["CO-16", "CO-252", "CO-131"],
    rootCause: "Claim rejected cleanly with instruction to file fresh submission rather than corrected claim replacement.",
    exactAction: "Use Frequency Code 1 (Original) instead of 7 once requested NDC/invoice/attachment is appended.",
    urgent: false,
  },
  {
    code: "N522",
    category: "Missing Data (M/N)",
    description: "Duplicate of a claim processed, or to be processed, as a cross-over claim.",
    pairedCarcs: ["CO-18", "OA-18"],
    rootCause: "Clinic billed secondary Medigap carrier manually while Medicare MAC already transmitted automatic COBA crossover.",
    exactAction: "Wait 15–21 days for automatic crossover 835 posting before dropping manual secondary 837P.",
    urgent: false,
  },
  {
    code: "N479",
    category: "Missing Data (M/N)",
    description: "Missing Explanation of Benefits (coordination of benefits or other insurance).",
    pairedCarcs: ["CO-16", "CO-22"],
    rootCause: "Secondary/tertiary submission dropped without primary payer paid/allowed/CARC amounts.",
    exactAction: "Attach primary 835 PDF / transmit CAS segments in Loop 2430 via X12 275 attachment.",
    urgent: false,
  },
  {
    code: "N290",
    category: "Missing Data (M/N)",
    description: "Missing/incomplete/invalid rendering provider primary identifier.",
    pairedCarcs: ["CO-16", "CO-185", "CO-206"],
    rootCause: "Rendering provider NPI missing from NM1*82 or locum tenens Q6/Q5 modifier omitted.",
    exactAction: "Validate 10-digit Luhn NPI + taxonomy code in EHR provider table and verify PECOS/CAQH enrollment.",
    urgent: true,
  },
  {
    code: "N706",
    category: "Compliance / Appeal Rights (MA/N)",
    description: "Missing/incomplete/invalid prior authorization / referral number.",
    pairedCarcs: ["CO-197", "CO-38"],
    rootCause: "Loop 2300 REF*G1 blank or contains auth number formatted with wrong prefix/hyphens.",
    exactAction: "Verify exact 278 approval string and transmit via corrected claim REF*G1 (if payer allows post-claim correction) or formal retro-auth appeal.",
    urgent: true,
  },
  {
    code: "N432",
    category: "Clinical Policy & Auth (N)",
    description: "Adjustment based on a Recovery Audit.",
    pairedCarcs: ["CO-197", "CO-50", "CO-45"],
    rootCause: "RAC / SMRC / UPIC post-payment clawback recoupment via automated 835 PLB/CO offset.",
    exactAction: "Flag immediately for 30-day/120-day Rebuttal + Redetermination before recoupment interest accrues (42 CFR § 405.940).",
    urgent: true,
  },
  {
    code: "N650",
    category: "Clinical Policy & Auth (N)",
    description: "This policy was not in effect for this date of service.",
    pairedCarcs: ["CO-27", "PR-27", "CO-109"],
    rootCause: "Patient changed employers or COBRA lapsed mid-month before DOS.",
    exactAction: "Run retroactive 271 coverage discovery across commercial exchanges / Medicaid retroactive check.",
    urgent: false,
  },
  {
    code: "M20",
    category: "Missing Data (M/N)",
    description: "Missing/incomplete/invalid HCPCS.",
    pairedCarcs: ["CO-4", "CO-16", "CO-181"],
    rootCause: "Deleted/expired January 1 CPT/HCPCS code submitted or unlisted code lacks SV101-7 narrative description.",
    exactAction: "Update chargemaster to active annual AMA CPT / CMS HCPCS table and supply NTE*ADD descriptor for unlisted codes.",
    urgent: false,
  },
  {
    code: "M62",
    category: "Missing Data (M/N)",
    description: "Missing/incomplete/invalid treatment authorization code.",
    pairedCarcs: ["CO-197", "CO-15"],
    rootCause: "Home Health OASIS / HIPPS treatment authorization code omitted from Box 63 / Loop 2300 REF*G1.",
    exactAction: "Regenerate Medicare PECOS/OASIS 18-position HIPPS auth code and resubmit claim.",
    urgent: false,
  },
  {
    code: "M127",
    category: "Missing Data (M/N)",
    description: "Missing/incomplete/invalid patient medical record for this service.",
    pairedCarcs: ["CO-252", "CO-226"],
    rootCause: "Automated ADR attachment request expired or uploaded PDF had illegible/missing physician signature.",
    exactAction: "Transmit signed chart + attestation + X12 275 PWK control number matching DCN.",
    urgent: true,
  },
  {
    code: "MA18",
    category: "Alert / Informative (MA/M)",
    description: "The claim information is also being forwarded to the patient's supplemental insurer.",
    pairedCarcs: ["PR-1", "PR-2", "CO-45"],
    rootCause: "Informational positive indicator — Medicare automatically crossed claim over via COBA.",
    exactAction: "Suppress secondary manual drop for 21 days; reconcile once Medigap 835 lands.",
    urgent: false,
  },
  {
    code: "N56",
    category: "Missing Data (M/N)",
    description: "Procedure code billed is not correct/valid for the services billed or the date of service billed.",
    pairedCarcs: ["CO-181", "CO-4", "CO-199"],
    rootCause: "CPT deleted effective Jan 1 or outpatient facility billed physician-only code.",
    exactAction: "Crosswalk deleted CPT to current year replacement code or valid UB-04 Revenue/HCPCS pairing.",
    urgent: false,
  },
  {
    code: "N211",
    category: "Compliance / Appeal Rights (MA/N)",
    description: "Alert: You may not appeal this decision (Timely Filing / Unprocessable).",
    pairedCarcs: ["CO-29", "CO-16"],
    rootCause: "Payer asserts either timely filing lapsed with zero prior transmission proof, or claim failed front-end structural edit.",
    exactAction: "If CO-29: override N211 by supplying clearinghouse 277CA Accepted Receipt proving original submission predated filing cutoff. If CO-16: resubmit new claim.",
    urgent: true,
  },
  {
    code: "N563",
    category: "Clinical Policy & Auth (N)",
    description: "Alert: Additional units/dosage exceed approved authorization.",
    pairedCarcs: ["CO-15", "CO-198", "CO-222"],
    rootCause: "Weight-based biologic infusion or multi-unit injection billed more J-code units than initial 278 authorization.",
    exactAction: "Submit nursing flowsheet weight log + waste documentation (JW modifier) requesting retro unit expansion.",
    urgent: false,
  },
  {
    code: "N770",
    category: "Compliance / Appeal Rights (MA/N)",
    description: "Adjusted based on the No Surprises Act (Qualifying Payment Amount / IDR notice).",
    pairedCarcs: ["PI-45", "PI-204", "OA-121"],
    rootCause: "Out-of-network emergency or ancillary claim adjudicated under Federal NSA QPA methodology.",
    exactAction: "Launch 30-business-day Open Negotiation immediately if QPA falls below median historical contracted rate; prepare 4-day IDR escalation.",
    urgent: true,
  },
  {
    code: "N830",
    category: "Clinical Policy & Auth (N)",
    description: "The modifier indicates the service was rendered via telehealth / asynchronous technology not valid for this CPT.",
    pairedCarcs: ["CO-4", "CO-58", "CO-16"],
    rootCause: "CMS Telehealth list mismatch — billed POS 10/02 with Modifier 95 on a procedure requiring in-person physical exam.",
    exactAction: "Audit CMS Telehealth Covered Services list; verify correct POS 10 (patient home) vs 02 (non-home) and commercial payer parity rules.",
    urgent: false,
  },
  {
    code: "M38",
    category: "Missing Data (M/N)",
    description: "The patient is liable for the charges for this service as you informed the patient in writing before the service was furnished that we would not pay.",
    pairedCarcs: ["PR-204", "CO-50"],
    rootCause: "Valid signed Medicare ABN (CMS-R-131) reported properly via GA modifier.",
    exactAction: "Legally transfer balance to Patient Responsibility (PR) and attach signed ABN if patient disputes statement.",
    urgent: false,
  },
  {
    code: "N661",
    category: "Compliance / Appeal Rights (MA/N)",
    description: "Coordination of Benefits information is incomplete or inconsistent with payer records.",
    pairedCarcs: ["CO-22", "CO-109", "OA-23"],
    rootCause: "Birthday rule or MSP Medicare Primary vs Working Aged (>20 employees) conflict.",
    exactAction: "Verify patient COB questionnaire + employer size; update MSP Type 12/43 in 837P SBR05.",
    urgent: false,
  },
  {
    code: "MA47",
    category: "Compliance / Appeal Rights (MA/N)",
    description: "Our records show you have opted out of Medicare, contracting with the patient privately.",
    pairedCarcs: ["CO-185", "CO-B7", "CO-170"],
    rootCause: "Rendering physician signed a 2-year Medicare Opt-Out affidavit (PECOS) or billed under wrong group NPI.",
    exactAction: "Audit PECOS opt-out effective dates immediately; halt Medicare billing if physician genuinely opted out.",
    urgent: true,
  },
  {
    code: "N19",
    category: "Clinical Policy & Auth (N)",
    description: "Procedure code incidental to primary procedure.",
    pairedCarcs: ["CO-97", "CO-234"],
    rootCause: "Inclusive minor component (e.g., venipuncture, catheter placement, closure) billed alongside comprehensive major code.",
    exactAction: "Write off if truly incidental per CPT instruction; appeal only if separate non-contiguous lesion or unrelated encounter applies.",
    urgent: false,
  },
  {
    code: "N20",
    category: "Clinical Policy & Auth (N)",
    description: "Service not payable with other service rendered on the same date.",
    pairedCarcs: ["CO-97", "PI-97", "CO-59"],
    rootCause: "Same-day NCCI or global-package conflict triggered without distinct-service modifier (25/59/XE/XS/XU).",
    exactAction: "Verify separate encounter/anatomical site documentation and submit corrected claim with appropriate X-modifier or Modifier 25.",
    urgent: false,
  },
  {
    code: "N30",
    category: "Alert / Informative (MA/M)",
    description: "Patient ineligible for this service.",
    pairedCarcs: ["CO-27", "OA-109", "PR-27", "PI-242"],
    rootCause: "Member coverage terminated, carved out to a separate behavioral/vision/MCO plan, or wrong subscriber ID billed.",
    exactAction: "Run automated retroactive eligibility & carve-out discovery (270/271) and reroute to active carrier or verify ACA 90-day grace status.",
    urgent: true,
  },
  {
    code: "N54",
    category: "Clinical Policy & Auth (N)",
    description: "Claim information is inconsistent with pre-certified/authorized services.",
    pairedCarcs: ["CO-197", "OA-197", "CO-198"],
    rootCause: "Billed CPT, units, rendering NPI, facility POS, or date of service drifted outside the approved 278 authorization window.",
    exactAction: "Compare billed 837P line items against the written auth letter; request an auth modification/addendum or correct mismatched CPT/NPI.",
    urgent: true,
  },
  {
    code: "N95",
    category: "Compliance / Appeal Rights (MA/N)",
    description: "This provider type/provider specialty may not bill this service.",
    pairedCarcs: ["CO-185", "CO-170", "CO-B7"],
    rootCause: "NPP/PA/NP, podiatrist, or therapist taxonomy code in Loop 2310B PRV*PE does not match payer specialty-scope table.",
    exactAction: "Audit PRV*PE taxonomy code and state scope-of-practice; correct taxonomy or bill incident-to / supervising physician where compliant.",
    urgent: false,
  },
  {
    code: "N362",
    category: "Clinical Policy & Auth (N)",
    description: "The number of days or units of service exceeds our acceptable maximum.",
    pairedCarcs: ["CO-151", "PR-119", "CO-222"],
    rootCause: "CMS Medically Unlikely Edit (MUE) threshold exceeded on a single line (e.g., bilateral procedure billed with units = 2 instead of Modifier 50).",
    exactAction: "Check CMS MUE Adjudication Indicator (MAI 2 vs MAI 3). Split distinct anatomical units with RT/LT/50/76 or submit clinical appeal if MAI 3.",
    urgent: true,
  },
  {
    code: "N381",
    category: "Alert / Informative (MA/M)",
    description: "Alert: Consult our contractual agreement for restrictions/billing/payment information related to these charges.",
    pairedCarcs: ["CO-45", "CO-256", "PI-45", "OA-94", "OA-209"],
    rootCause: "Payer applied a contract-specific carve-out, lesser-of-billed-or-allowed cap, or silent repricing rule.",
    exactAction: "Audit signed fee schedule exhibit and DOFR carve-out addendum; file contract underpayment dispute or NSA IDR if OON (PI-45).",
    urgent: false,
  },
  {
    code: "N386",
    category: "Clinical Policy & Auth (N)",
    description: "This decision was based on a National Coverage Determination (NCD).",
    pairedCarcs: ["CO-50", "PI-50", "CO-169", "OA-276"],
    rootCause: "Billed ICD-10 diagnosis code failed exact CMS National Coverage Determination (NCD) medical necessity crosswalk.",
    exactAction: "Verify clinical chart against exact CMS NCD diagnosis list (e.g., NCD 220.6.17 PET, NCD 20.4 ICD); add supported secondary ICD-10 or appeal.",
    urgent: true,
  },
  {
    code: "N640",
    category: "Compliance / Appeal Rights (MA/N)",
    description: "Exceeds number/frequency approved/allowed within time period.",
    pairedCarcs: ["CO-151", "CO-119", "CO-198"],
    rootCause: "Preventive screening, repeat diagnostic imaging, or injection frequency exceeded rolling 90/180/365-day payer lookback window.",
    exactAction: "Attach clinical documentation proving new acute symptom onset or diagnostic change justifying repeat testing outside routine screening interval.",
    urgent: false,
  },
  {
    code: "N702",
    category: "Compliance / Appeal Rights (MA/N)",
    description: "Decision based on review of previously adjudicated claims or for claims in process for the same/similar type of services.",
    pairedCarcs: ["CO-18", "CO-256", "PI-45", "PI-242", "CO-27"],
    rootCause: "Automated payer retrospective audit or cross-claim edit linked this encounter to an earlier episode or global surgical period.",
    exactAction: "Pull linked claim ICN from payer portal; prove distinct pathology, staged procedure (Mod 58), or unrelated postoperative condition (Mod 79/24).",
    urgent: false,
  },
  {
    code: "N782",
    category: "Alert / Informative (MA/M)",
    description: "Alert: This adjustment reflects a contractual or statutory bundling / packaging policy.",
    pairedCarcs: ["CO-97", "CO-256", "CO-45"],
    rootCause: "Hospital OPPS / ASC Status Indicator N packaged ancillary supply, drug, or imaging code denied separately.",
    exactAction: "Verify CMS OPPS/ASC status indicator (G/K pass-through vs N packaged) and commercial contract implant carve-out threshold before disputing.",
    urgent: false,
  },
  {
    code: "M79",
    category: "Missing Data (M/N)",
    description: "Missing/incomplete/invalid charge.",
    pairedCarcs: ["CO-16", "PI-16", "CO-181"],
    rootCause: "Line item SV102 charge amount sent as $0.00, negative, or failed sum check against CLM02 total claim charge.",
    exactAction: "Reconcile sum(SV102) === CLM02 (excluding zero-dollar tracking codes where prohibited) and retransmit clean claim.",
    urgent: false,
  },
  {
    code: "M81",
    category: "Missing Data (M/N)",
    description: "You are required to code to the highest level of specificity.",
    pairedCarcs: ["CO-16", "CO-11", "CO-146"],
    rootCause: "Truncated or unspecified ICD-10-CM code submitted (missing laterality right/left or 7th-character episode A/D/S).",
    exactAction: "Query clinical encounter note for exact anatomical laterality and encounter episode (initial/subsequent/sequela) and rebill specific ICD-10.",
    urgent: false,
  },
  {
    code: "MA07",
    category: "Compliance / Appeal Rights (MA/N)",
    description: "Alert: The claim information has also been forwarded to Medicaid for review.",
    pairedCarcs: ["OA-23", "OA-109", "PR-142", "CO-27"],
    rootCause: "Automatic Medicare-to-Medicaid COBC crossover initiated; manual secondary billing before crossover settles causes duplicate rejection.",
    exactAction: "Hold manual Medicaid secondary drop for 14–21 days to allow automatic COBC crossover settlement; monitor 835 crossover receipt.",
    urgent: false,
  },
  {
    code: "MA63",
    category: "Missing Data (M/N)",
    description: "Missing/incomplete/invalid principal diagnosis.",
    pairedCarcs: ["CO-16", "CO-11", "CO-13"],
    rootCause: "Loop 2300 HI*ABK principal diagnosis missing, retired/deleted for DOS, or manifestation-only code sequenced first.",
    exactAction: "Validate ICD-10 effective date against DOS and resequence etiology code ahead of manifestation code in Loop 2300 HI*ABK.",
    urgent: false,
  },
  {
    code: "MA114",
    category: "Missing Data (M/N)",
    description: "Missing/incomplete/invalid information on where the services were furnished.",
    pairedCarcs: ["CO-16", "CO-5", "CO-58"],
    rootCause: "Service facility Loop 2310C NM1*77 / N3 / N4 address or 9-digit ZIP+4 omitted for non-office Place of Service (POS 19/21/22/24).",
    exactAction: "Populate complete 9-digit ZIP+4 service facility address and facility NPI in Loop 2310C and resubmit cleanly.",
    urgent: false,
  },
];

export const PAYER_DENIAL_PLAYBOOKS: PayerDenialPlaybook[] = [
  {
    id: "uhc",
    payerName: "UnitedHealthcare (Optum / UHC)",
    ediPayerId: "87726",
    timelyFilingInitial: "90 Days (Standard Commercial) / 180 Days (Select Contracts)",
    correctedClaimWindow: "90–365 Days (Per Network Agreement)",
    appealWindow: "180 Days (1st Level Commercial) / 60 Days (Medicare Advantage)",
    dominantBotOrAuditTrap: "Site-of-Service Imaging/Surgery Locks, Gold-Carding Audits, Emergency vs Observation Downgrades & SmartEdits Auto-Denials",
    topCarcs: ["CO-197", "CO-50", "CO-29", "CO-185", "CO-284"],
    ediChannels: "UHCprovider.com Portal · X12 278 API · Optum Claim Attachment (275)",
    winPlaybook: [
      "Rebut UHC SmartEdits within 45 days via electronic medical-record upload before formal appeal clock triggers.",
      "For CO-197 emergency inpatient/MRI denials, cite UHC Notification Exception Policy + Prudent Layperson ER standard.",
      "Always audit CO-185 Optum roster sync before claim drop — UHC drops rendering NPIs silently on Tax-ID address changes.",
    ],
    escalationCitation: "UHC Administrative Guide Ch. 10 (Reconsideration & Appeal) + ERISA 29 CFR § 2560.503-1",
  },
  {
    id: "aetna",
    payerName: "Aetna (CVS Health)",
    ediPayerId: "60054",
    timelyFilingInitial: "90 Days (HMO/Commercial) / 180 Days (Medicare Advantage)",
    correctedClaimWindow: "180 Days from Remit Date",
    appealWindow: "180 Days Commercial / 60 Days MA",
    dominantBotOrAuditTrap: "Clinical Policy Bulletins (CPB) Auto-Scrubs (e.g., CPB 0236 Spine MRI, CPB 0157 Bariatric/Ortho) & Multi-Procedure Payment Reductions",
    topCarcs: ["CO-50", "CO-197", "CO-59", "CO-55", "CO-16"],
    ediChannels: "Availity Essentials · X12 275 Clinical Attachments",
    winPlaybook: [
      "Cite the exact Aetna CPB section number (e.g., CPB #0236) and map patient's conservative PT/NSAID dates line-by-line in opening appeal table.",
      "Combat CO-55 Investigational denials by attaching Phase III peer-reviewed PubMed RCTs + specialty society guidelines (AAOS, ASCO).",
      "For Availity CO-16 rejections, verify PWK attachment control numbers (ACN) match X12 275 transmission within 48 hours.",
    ],
    escalationCitation: "Aetna Provider Manual Clinical Policy Bulletin Reconsideration Protocol",
  },
  {
    id: "cigna",
    payerName: "Cigna Healthcare",
    ediPayerId: "62308",
    timelyFilingInitial: "90 Days (In-Network) / 180 Days (Out-of-Network)",
    correctedClaimWindow: "90 Days from Initial Adjudication",
    appealWindow: "180 Days (Commercial In-Network) / 365 Days (Legacy Plans)",
    dominantBotOrAuditTrap: "PxDx Automated Diagnosis-Mismatch Bot (auto-denies claims without human nurse review in <1.2s) & Modifier 25 Pre-Pay Chart Audits",
    topCarcs: ["CO-50", "CO-167", "CO-97", "CO-252", "CO-11"],
    ediChannels: "CignaforHCP.com · NaviNet · X12 275 FastAttach",
    winPlaybook: [
      "Specifically call out Cigna PxDx automated medical necessity denial without clinical review in Level 1 appeals and demand named licensed physician evaluation.",
      "Pre-attach full E/M office note anytime CPT 99214-25 accompanies minor procedures (Cigna auto-holds Modifier 25 for pre-pay ADR CO-252).",
      "Check 90-day initial filing limit strictly — Cigna refuses clearinghouse 277CA proof unless control number + payer receipt date is attached cleanly.",
    ],
    escalationCitation: "Cigna Medical Coverage Policy + ERISA Statutory Full-and-Fair Review Mandate",
  },
  {
    id: "bcbs",
    payerName: "BlueCross BlueShield (BlueCard Home/Host)",
    ediPayerId: "00590",
    timelyFilingInitial: "180–365 Days (Varies by State Licensee Plan)",
    correctedClaimWindow: "180 Days (Standard) / 365 Days (Anthem/HCSC)",
    appealWindow: "180 Days Commercial / 60 Days FEP & MA",
    dominantBotOrAuditTrap: "BlueCard Home-vs-Host Plan Routing Splits, Alpha-Prefix Subscriber Mismatches (CO-31/CO-140) & Silent PPO Repricing",
    topCarcs: ["CO-16", "CO-197", "CO-22", "CO-131", "CO-38"],
    ediChannels: "Availity / Local Host Plan Portal (Never send appeals directly to out-of-state Home Plan!)",
    winPlaybook: [
      "ALWAYS drop claims and appeals through the LOCAL Host BCBS Plan matching provider state — routing to out-of-state Home Plan triggers CO-16/CO-109 delays.",
      "Audit the 3-character BCBS Alpha-Prefix in Loop 2010BA NM109 prior to drop to confirm FEP (R) vs BlueCard PPO vs Medicare Advantage.",
      "Challenge unauthorized CO-131 MultiPlan/Zelis discounts with signed direct BCBS fee schedule extracts.",
    ],
    escalationCitation: "BCBSA Inter-Plan Programs (BlueCard) Manual + State Prompt-Pay Interest Statutes",
  },
  {
    id: "medicare-mac",
    payerName: "Traditional Medicare Part A/B (CMS MACs)",
    ediPayerId: "13202",
    timelyFilingInitial: "1 Full Calendar Year (365 Days from DOS)",
    correctedClaimWindow: "Reopening (Clerical Error: 1 Year) via MAC Portal",
    appealWindow: "120 Days (Level 1 Redetermination) -> 180 Days (Level 2 QIC) -> 60 Days (Level 3 ALJ)",
    dominantBotOrAuditTrap: "CMS-R-131 ABN Modifier Traps (GA vs GZ), Level 2 QIC Evidentiary Lockout & strict LCD/NCD ICD-10 Group matching",
    topCarcs: ["CO-50", "CO-167", "PR-204", "CO-16 (MA130)", "CO-97"],
    ediChannels: "Novitasphere / Noridian NMP / Palmetto eServices / CGS myCGS + esMD",
    winPlaybook: [
      "Use Clerical Error Reopening for missing modifiers/dx pointers instead of burning a Level 1 Redetermination.",
      "Submit ALL medical records before Level 2 QIC Reconsideration closes — 42 CFR § 405.966 bars introducing late evidence at ALJ Hearing without good cause.",
      "Verify GA (ABN signed -> PR shift) vs GZ (no ABN -> automatic CO provider write-off) on every Medicare screening/frequency-limited test.",
    ],
    escalationCitation: "Social Security Act § 1869; 42 CFR § 405.940 – § 405.1130; CMS IOM Pub 100-04",
  },
  {
    id: "humana-ma",
    payerName: "Humana & Medicare Advantage (MA)",
    ediPayerId: "61101",
    timelyFilingInitial: "180 Days (In-Network MA) / 365 Days (Out-of-Network MA Parity)",
    correctedClaimWindow: "180 Days from EOB",
    appealWindow: "60 Days (Provider Reconsideration + Signed WOL if OON)",
    dominantBotOrAuditTrap: "naviHealth (nH Predict) Post-Acute/Observation Cutoffs, Aggressive Short-Stay Inpatient->Observation Downgrades (CO-284), & Waiver of Liability (WOL) Dismissals",
    topCarcs: ["CO-197", "CO-284", "CO-198", "CO-50", "CO-185"],
    ediChannels: "Availity + Humana Clinical Review / X12 275",
    winPlaybook: [
      "Cite CMS Final Rule 42 CFR § 422.101(b)-(c): MA plans CANNOT apply internal proprietary nH Predict or InterQual shortcuts that are more restrictive than Traditional Medicare Two-Midnight Rule / LCD criteria.",
      "Non-contracted providers MUST attach a signed Waiver of Liability (WOL) holding patient harmless, or MA appeals are dismissed automatically.",
      "Respond to inpatient short-stay downgrades with CMS-4201-F clinical risk documentation proving >=2 midnights expected medically necessary stay.",
    ],
    escalationCitation: "CMS Final Rule 422.101 (42 CFR § 422.566) + Two-Midnight Rule Parity",
  },
  {
    id: "medicaid",
    payerName: "Medicaid & Managed Medicaid (MCOs)",
    ediPayerId: "77001",
    timelyFilingInitial: "90–365 Days (Strictly State-Dependent; e.g., TX 95d, CA/NY 180d)",
    correctedClaimWindow: "90–120 Days Strict Window",
    appealWindow: "30–60 Days (Shortest Appeal Clock in US RCM)",
    dominantBotOrAuditTrap: "Medicaid is ALWAYS Payer of Last Resort (CO-22), Rendering Provider State Medicaid ID (OPRA Ordering/Referring CO-227), & Zero Balance-Billing Tolerance",
    topCarcs: ["CO-22", "CO-227", "CO-27", "CO-29", "CO-197"],
    ediChannels: "State Medicaid MMIS Portal / MCO Availity + Order/Refer NPI Validation",
    winPlaybook: [
      "Run TPL (Third-Party Liability) commercial eligibility check BEFORE dropping Medicaid — omitting primary EOB triggers instant CO-22/MA04.",
      "Ensure both Ordering AND Rendering physicians hold active State Medicaid OPRA enrollment (CO-227 kills lab/imaging/DME claims silently).",
      "NEVER balance bill a Medicaid beneficiary (QMB / Dual-Eligible) even if primary deductible (PR-1) or non-covered alert shows.",
    ],
    escalationCitation: "Social Security Act § 1902(a)(25) (Third Party Liability) & § 1902(n)(3)(B) QMB Balance Billing Ban",
  },
  {
    id: "tricare",
    payerName: "TRICARE (East Humana Military / West TriWest)",
    ediPayerId: "99726",
    timelyFilingInitial: "365 Days (1 Year from DOS / Inpatient Discharge)",
    correctedClaimWindow: "Within 1 Year of Initial Processing",
    appealWindow: "90 Days from Initial Determination Notice (CO-50 / CO-197)",
    dominantBotOrAuditTrap: "Strict Referral (CO-38) vs Prior Auth Splits for Prime Beneficiaries & CHAMPVA / VA Secondary Crossover Rules",
    topCarcs: ["CO-38", "CO-197", "CO-22", "CO-16", "CO-50"],
    ediChannels: "HumanaMilitary.com / TriWest PGBA Portal (Check East vs West Region Transition!)",
    winPlaybook: [
      "Verify TRICARE Prime PCM referral authorization (CO-38) in PGBA portal prior to specialty consult; Prime Point-of-Service deductible (50%) applies otherwise.",
      "Confirm whether beneficiary holds active OHI (Other Health Insurance) — TRICARE is secondary by federal statute to all employer plans (32 CFR § 199.8).",
    ],
    escalationCitation: "32 CFR Part 199 (TRICARE Reimbursement & Appeals Manual)",
  },
];

export const SPECIALTY_MODIFIER_GUIDE: SpecialtyModifierRule[] = [
  {
    modifier: "Mod 25",
    domain: "Global Surgery & E/M",
    title: "Significant, Separately Identifiable E/M Service (Same Day as Minor Procedure)",
    usageRule: "Append to E/M (99202–99215) when physician evaluates a separate problem or performs diagnostic workup beyond normal pre/post work of 0/10-day global procedure.",
    denialTriggeredIfMissed: "CO-97 / M15 (E/M bundled into procedure reimbursement -> ~$145–$220 loss per visit)",
    documentationMustProve: "Distinct HPI, ROS/Exam, and separate MDM decision-making documented cleanly apart from procedure note.",
  },
  {
    modifier: "Mod 59 / XS / XE / XP / XU",
    domain: "NCCI Distinct Service",
    title: "Distinct Procedural Service (X{EPSU} Preferred Over Generic 59)",
    usageRule: "Use XS (Separate Structure), XE (Separate Encounter), XP (Separate Practitioner), or XU (Unusual Non-Overlapping) instead of legacy Mod 59 whenever CMS NCCI Modifier Indicator = 1.",
    denialTriggeredIfMissed: "CO-97 / CO-234 (Column 2 code zero-paid without exception audit)",
    documentationMustProve: "Operative note specifying distinct anatomical site, separate pathology jar, or separate encounter timestamp.",
  },
  {
    modifier: "Mod 57 vs Mod 24",
    domain: "Global Surgery & E/M",
    title: "Decision for Major Surgery (57) vs Unrelated E/M in Post-Op Global (24)",
    usageRule: "Mod 57 pays initial consult/E/M the day before or day of a 90-day global major surgery; Mod 24 rescues unrelated E/M visits during the 10-day or 90-day post-op window.",
    denialTriggeredIfMissed: "CO-97 / M80 (Included in Global Surgical Package -> $250+ consult denied)",
    documentationMustProve: "Mod 57: explicit surgical decision plan; Mod 24: distinct unrelated ICD-10 diagnosis outside post-op recovery.",
  },
  {
    modifier: "Mod 78 vs Mod 79",
    domain: "Global Surgery & E/M",
    title: "Unplanned Return to OR Related (78) vs Unrelated Procedure in Global (79)",
    usageRule: "Mod 78 pays intra-op portion (~70%) for post-op complication requiring return to OR; Mod 79 triggers 100% reimbursement + resets new 90-day global for unrelated contralateral/new procedure.",
    denialTriggeredIfMissed: "CO-97 / CO-18 (Denied as included in active 90-day global or duplicate surgery)",
    documentationMustProve: "Operative report stating unplanned complication (78) or separate body side/distinct etiology (79).",
  },
  {
    modifier: "Mod 95 + POS 10 / 02",
    domain: "Telehealth & Virtual",
    title: "Synchronous Real-Time Audio/Video Telemedicine + Patient Location",
    usageRule: "Use POS 10 when patient is physically at home; use POS 02 when patient is at an institutional site other than home; append Mod 95 (Commercial/Medicare non-rural) or GT (Medicaid MCOs).",
    denialTriggeredIfMissed: "CO-4 / CO-58 / N830 (Place of Service / Modifier Inconsistent with Telehealth Policy)",
    documentationMustProve: "Audio-video real-time connection confirmation, patient home/originating location, consent, and time spent.",
  },
  {
    modifier: "Mod GA / GY / GZ / KX",
    domain: "DMEPOS & ABN",
    title: "Medicare Liability Waivers (ABN) & Medical Policy Satisfaction (KX)",
    usageRule: "GA = Valid signed ABN (shifts to PR-204); GZ = Expects denial WITHOUT ABN (automatic CO write-off); GY = Statutorily excluded item; KX = Certifies patient satisfies all CMS LCD DME/therapy medical necessity criteria.",
    denialTriggeredIfMissed: "CO-50 / CO-4 / PR-204 (DME/Therapy auto-denied or provider forced to write off when patient liability valid)",
    documentationMustProve: "Signed CMS-R-131 before service (GA) or Face-to-Face + Standard Written Order + compliance log on file (KX).",
  },
  {
    modifier: "Mod JW / JZ & JG / TB",
    domain: "Infusion & 340B Drugs",
    title: "Single-Dose Drug Waste (JW/JZ) & 340B Pricing Disclosure (JG/TB)",
    usageRule: "JW reports discarded vial amount on separate line (JZ certifies ZERO waste on single-dose vial — mandatory CMS enforcement since July 2023!); JG/TB identify 340B acquired drugs.",
    denialTriggeredIfMissed: "CO-4 / CO-16 / CO-205 (Single-dose infusion lines rejected cleanly if JZ or JW omitted)",
    documentationMustProve: "Pharmacy/nursing MAR showing exact administered mg vs discarded mg with lot number and 340B purchase log.",
  },
  {
    modifier: "Mod QK / QX / QY / QZ",
    domain: "Anesthesia Concurrency",
    title: "Medical Direction of CRNAs (2–4 Rooms) vs Non-Medically Directed (QZ)",
    usageRule: "Physician claims QK (2-4 rooms) or QY (1 CRNA) alongside CRNA QX for 50/50 split; CRNA independent solo billing uses QZ for 100% allowable.",
    denialTriggeredIfMissed: "CO-4 / CO-181 / CO-16 (Anesthesia concurrency mismatch stops both surgeon & CRNA claims)",
    documentationMustProve: "Seven TEFRA medical direction attestation steps logged (pre-anesthetic exam, induction presence, emergence).",
  },
];

export const NSA_IDR_PLAYBOOK: NsaStep[] = [
  {
    step: 1,
    phase: "Flag Protected Out-of-Network Claim (ERISA / Emergency / Ancillary)",
    statutoryClock: "Day 0 (Upon 835 Receipt of PI-45 / N770)",
    actionRequired:
      "Confirm claim falls under Federal No Surprises Act (Emergency service, Post-Stabilization, or OON Ancillary specialist like Anesthesia/Radiology/Pathology at an In-Network facility). Lock patient liability strictly at In-Network Cost-Sharing (PR).",
    citation: "45 CFR § 149.110 – § 149.130 (Consolidated Appropriations Act)",
  },
  {
    step: 2,
    phase: "Audit QPA (Qualifying Payment Amount) vs Historical Median Contracted Rate",
    statutoryClock: "Within 5 Business Days of Remit",
    actionRequired:
      "Inspect payer-disclosed QPA on 835 / EOB (N770). Check if insurer illegally deflated QPA using ghost contracts, $0 rates, or wrong geographic MSA/specialty tier (violating TMA III court ruling).",
    citation: "45 CFR § 149.140 · Texas Medical Ass'n v. HHS (TMA III)",
  },
  {
    step: 3,
    phase: "Initiate Mandatory 30-Business-Day Open Negotiation",
    statutoryClock: "Strict 30 Business Days from Initial EOB Payment/Denial",
    actionRequired:
      "Transmit formal DOL/CMS Open Negotiation Notice via certified email/portal proposing binding counter-offer backed by Medicare benchmark, regional median commercial allowed amounts, and clinical acuity notes.",
    citation: "45 CFR § 149.510(b)(1) — Strict Statutory Trigger",
  },
  {
    step: 4,
    phase: "File Federal IDR Dispute & Batch Related Claims",
    statutoryClock: "Strict 4 Business Days After 30-Day Open Negotiation Expires",
    actionRequired:
      "Submit Notice of IDR Initiation through federal portal (federalidr.cms.gov), select mutually agreed Certified IDR Entity (IDRE), and batch eligible same-payer / same-specialty / 30-day claims (per TMA IV).",
    citation: "45 CFR § 149.510(c) — 81%+ Historical Provider Win Rate",
  },
  {
    step: 5,
    phase: "Submit Credible Offer Brief & Collect Binding Award Within 30 Days",
    statutoryClock: "10 Days for Offer -> 30 Days IDRE Decision -> 30 Days Mandatory Payer Payout",
    actionRequired:
      "Submit clinical complexity, provider training/outcomes, market share, and prior contracted rates (cannot rely on billed chargemaster alone). Payer MUST remit arbitration award within 30 calendar days; non-payment triggers CMS enforcement complaint.",
    citation: "45 CFR § 149.510(c)(4) — Binding Baseball-Style Arbitration",
  },
];
