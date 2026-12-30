// ============================================================================
// PavON™ EXPANDED US HEALTHCARE RCM KNOWLEDGE ENGINE
// - 14 ANSI X12 835 PLB (Provider-Level Balance) Recoupment & Offset Codes
// - 16 Clearinghouse ANSI X12 277CA Front-End Rejection Codes (A3 / A7 / A8)
// - 19 US State + Federal Medicare Prompt-Pay Interest & Recoupment Lookback Laws
// ============================================================================

export interface PlbCodeRule {
  code: string;
  title: string;
  cashImpact: "CLAWBACK_RISK" | "CASH_GAIN" | "RECONCILIATION";
  severity: "Critical" | "High" | "Medium" | "Positive";
  x12Example: string;
  whatItMeans: string;
  stealthTrap: string;
  recoveryAction: string;
  statutoryCitation: string;
}

export interface Rejection277caRule {
  categoryCode: "A3" | "A7" | "A8";
  statusCode: string;
  comboKey: string;
  title: string;
  failingLoop: string;
  clearinghouseTrigger: string;
  exactFix60Sec: string;
  preventiveGate: string;
}

export interface StatePromptPayRule {
  stateCode: string;
  jurisdiction: string;
  electronicDays: number;
  paperDays: number;
  interestRateLabel: string;
  annualAprEstimate: number; // used by interactive statutory interest calculator
  recoupmentLookback: string;
  statuteCitation: string;
  erisaNote: string;
  enforcementLeverage: string;
}

export const PLB_RECOUPMENT_CODES: PlbCodeRule[] = [
  {
    code: "WO",
    title: "Overpayment Recovery (Stealth Takeback / Offset)",
    cashImpact: "CLAWBACK_RISK",
    severity: "Critical",
    x12Example: "PLB*1234567890*20261231*WO:ICN88412099*1450.00~",
    whatItMeans:
      "Payer unilaterally clawed back cash from today's unrelated patient remittance to recoup an alleged historical overpayment on an older claim.",
    stealthTrap:
      "Auto-posting bots frequently skip PLB segments, causing bank EFT deposits not to tie out while hiding contested cross-plan offsets (taking money from Plan B to pay Plan A's alleged overpayment).",
    recoveryAction:
      "Pull the exact ICN after WO:, verify whether the recoupment exceeds state lookback caps (12–24 months) or crosses ERISA plan trusts, and issue a formal Anti-Offsetting Refund Demand.",
    statutoryCitation:
      "Peterson v. UnitedHealth Group (8th Cir. 2019 — ERISA Cross-Plan Offsetting Violates Fiduciary Duty); State 12–24 Mo Recoupment Lookback Laws",
  },
  {
    code: "FB",
    title: "Forwarding Balance (Negative Rollover Debt)",
    cashImpact: "CLAWBACK_RISK",
    severity: "Critical",
    x12Example: "PLB*1234567890*20261231*FB:BAL2026Q4*3280.50~",
    whatItMeans:
      "Prior recoupment exceeded the check amount, so the payer carried an unpaid negative balance forward to drain future EFT remittances automatically.",
    stealthTrap:
      "Practice cash flow suddenly drops to $0.00 across multiple remittance cycles while staff only inspect CLP claim lines and miss the PLB*FB negative ledger.",
    recoveryAction:
      "Reconcile cumulative FB balances against original WO overpayment demand letters immediately; demand itemized claim-level audit trail before allowing further EFT withholding.",
    statutoryCitation:
      "42 CFR § 405.371 (Medicare Recoupment Suspension During Redetermination/Reconsideration); State Written Notice Prerequisite Laws",
  },
  {
    code: "CS",
    title: "Adjustment (Retroactive Rate / Repricing Clawback)",
    cashImpact: "CLAWBACK_RISK",
    severity: "High",
    x12Example: "PLB*1234567890*20261231*CS:ADJ77412*920.00~",
    whatItMeans:
      "Provider-level financial adjustment applied outside claim line adjudication — frequently used for retroactive fee-schedule clawbacks, risk-pool true-ups, or unitemized audit deductions.",
    stealthTrap:
      "Because CS carries no CARC/RARC explanation on the CLP segment, billing teams often write off the EFT shortfall as 'unreconciled variance.'",
    recoveryAction:
      "Require written claim-by-claim reconciliation from payer Provider Relations within 15 business days; dispute any unilateral retroactive rate cut not authorized by signed contract amendment.",
    statutoryCitation:
      "State Managed Care Fair Contracting Acts (Prohibiting Retroactive Fee Schedule Amendments Without 60–90 Day Notice)",
  },
  {
    code: "AH",
    title: "Origination Fee (Virtual Credit Card / EFT Skimming Fee)",
    cashImpact: "CLAWBACK_RISK",
    severity: "High",
    x12Example: "PLB*1234567890*20261231*AH:EFTFEE*68.40~",
    whatItMeans:
      "Payer or third-party payment vendor (Zelis, Echo, Change, InstaMed) deducted an origination/processing fee directly from provider reimbursement.",
    stealthTrap:
      "Vendors enroll clinics in 'premium EFT' or Virtual Credit Cards (VCC) skimming 2%–5% off every claim silently inside PLB*AH.",
    recoveryAction:
      "Opt out of Virtual Credit Cards and paid vendor portals immediately; demand standard HIPAA-mandated ACH EFT at zero percentage fee under CMS EFT rules.",
    statutoryCitation:
      "45 CFR § 162.1602 (HIPAA Standard ACH EFT Mandate); CMS Guidance Prohibiting Mandatory VCC Merchant Fees",
  },
  {
    code: "WU",
    title: "Unspecified Recovery (Opaque Bulk Takeback)",
    cashImpact: "CLAWBACK_RISK",
    severity: "Critical",
    x12Example: "PLB*1234567890*20261231*WU:AUDIT991*2410.00~",
    whatItMeans:
      "Payer recouped funds without identifying a valid standardized recovery reason code — highest audit-violation red flag in ANSI X12 835 remittances.",
    stealthTrap:
      "Violates X12 TR3 transparency expectations and leaves billing teams unable to post patient-account adjustments accurately.",
    recoveryAction:
      "Flag immediately for compliance escalation; send written demand citing HIPAA 835 TR3 reporting requirements and state overpayment-notice statutes for full claim-level itemization or immediate refund.",
    statutoryCitation:
      "ANSI X12 005010X221A1 (835 TR3) & State Overpayment Notice Laws (Mandatory 30-Day Pre-Recoupment Written Notice)",
  },
  {
    code: "L6",
    title: "Interest Owed (Prompt-Pay Statutory Interest Payout)",
    cashImpact: "CASH_GAIN",
    severity: "Positive",
    x12Example: "PLB*1234567890*20261231*L6:INT44012*-184.62~",
    whatItMeans:
      "Negative PLB amount (increasing EFT cash!) paying statutory late-payment interest because the payer missed clean-claim prompt-pay deadlines.",
    stealthTrap:
      "Payers routinely under-calculate L6 interest or omit it completely unless audited against state prompt-pay APR statutes; auto-posters often misapply L6 to patient accounts instead of non-patient revenue.",
    recoveryAction:
      "Post L6 to Interest Income (never reduce patient/claim AR), and verify calculated interest against state statutory APR (e.g., 12%–18% APR).",
    statutoryCitation:
      "42 CFR § 405.922 (Medicare Clean Claim Interest); State Prompt-Pay Penalty Statutes (TX, CA, NY, FL, IL)",
  },
  {
    code: "50",
    title: "Late Charge (Statutory Penalty / Late Filing Fee)",
    cashImpact: "CASH_GAIN",
    severity: "Positive",
    x12Example: "PLB*1234567890*20261231*50:PENALTY*-420.00~",
    whatItMeans:
      "Additional statutory penalty paid on top of interest (negative PLB adds to check) when a health plan egregiously violates state prompt-pay windows.",
    stealthTrap:
      "Rarely paid proactively by payers — usually unlocked only when providers file formal state Department of Insurance (DOI) prompt-pay complaints.",
    recoveryAction:
      "Audit delayed claims > 45 days in states with mandatory penalty tiers (TX, CA, NY) and submit batch prompt-pay penalty demand letters.",
    statutoryCitation:
      "Texas Insurance Code § 843.342 / § 1301.137 (50%–100% Tiered Billed-Charge Penalty); CA Health & Safety Code § 1371.35",
  },
  {
    code: "72",
    title: "Authorized Return (Voluntary Provider Refund Offset)",
    cashImpact: "RECONCILIATION",
    severity: "Medium",
    x12Example: "PLB*1234567890*20261231*72:REF55102*610.00~",
    whatItMeans:
      "Offset processed because the practice explicitly authorized the payer to recoup a self-identified credit balance instead of mailing a refund check.",
    stealthTrap:
      "If staff also mailed a physical refund check for the same credit balance, PLB*72 causes a double-refund loss.",
    recoveryAction:
      "Match PLB*72 reference ID against your practice's credit-balance refund log immediately to prevent double repayment.",
    statutoryCitation: "60-Day Medicare Overpayment Rule (42 CFR § 401.305)",
  },
  {
    code: "CV",
    title: "Capital Passthrough (Hospital Inpatient Capital Payment)",
    cashImpact: "CASH_GAIN",
    severity: "Positive",
    x12Example: "PLB*1234567890*20261231*CV:CAP2026*-8450.00~",
    whatItMeans:
      "Periodic Interim Payment (PIP) or Medicare Part A capital passthrough settlement distributed at the facility provider level.",
    stealthTrap:
      "Must be reconciled by hospital finance against Medicare Cost Report settlement schedules rather than posted to individual patient encounters.",
    recoveryAction:
      "Route PLB*CV directly to Hospital Cost Report / GL Passthrough Revenue clearing account.",
    statutoryCitation: "42 CFR Part 412 Subpart M (Medicare Inpatient Capital Prospective Payment)",
  },
  {
    code: "IR",
    title: "Internal Revenue Service Withholding (24% Backup Withholding)",
    cashImpact: "CLAWBACK_RISK",
    severity: "Critical",
    x12Example: "PLB*1234567890*20261231*IR:BWH24*4120.00~",
    whatItMeans:
      "Payer withheld 24% of gross claim reimbursement due to an IRS CP2100 B-Notice TIN/Legal Name mismatch on W-9.",
    stealthTrap:
      "Drains nearly a quarter of practice revenue overnight until an updated signed W-9 matching exact IRS CP575 legal name is processed by payer enrollment.",
    recoveryAction:
      "Submit certified IRS Form W-9 + CP575 confirmation letter to payer credentialing immediately; claim withheld amounts via annual corporate tax filing.",
    statutoryCitation: "IRC § 3406 (Federal 24% Backup Withholding on TIN/Name Mismatch)",
  },
  {
    code: "LE",
    title: "Levy (Federal / State Tax or Judgment Garnishment)",
    cashImpact: "CLAWBACK_RISK",
    severity: "Critical",
    x12Example: "PLB*1234567890*20261231*LE:TAXLEVY*5500.00~",
    whatItMeans:
      "Involuntary federal/state tax levy or court-ordered garnishment executed directly against payer EFT disbursements.",
    stealthTrap:
      "Unmonitored PLB*LE deductions distort AR collection ratios if erroneously posted as payer underpayments.",
    recoveryAction:
      "Escalate immediately to CFO / Practice Legal Counsel and post to Tax/Levy Escrow GL account while preserving patient claim paid-in-full status.",
    statutoryCitation: "IRC § 6331 (Federal Payment Levy Program — FPLP Medicare Offset)",
  },
  {
    code: "90",
    title: "Early Payment Allowance (Prompt-Pay Discount Taken)",
    cashImpact: "RECONCILIATION",
    severity: "Medium",
    x12Example: "PLB*1234567890*20261231*90:EPDISC*145.00~",
    whatItMeans:
      "Payer took a contracted early-payment discount (e.g., 1%–2%) for remitting payment within an accelerated window (e.g., <10 days).",
    stealthTrap:
      "Payers sometimes take the early-payment discount even when the claim actually paid late (>30 days).",
    recoveryAction:
      "Verify EFT settlement date minus clean-claim receipt date; dispute PLB*90 immediately if payment exceeded the contracted early-pay window.",
    statutoryCitation: "Provider Participation Agreement Early-Payment Discount Clause",
  },
  {
    code: "AM",
    title: "Applied to Borrower's Account (Medicare Accelerated / Advance Payment Recoupment)",
    cashImpact: "RECONCILIATION",
    severity: "High",
    x12Example: "PLB*1234567890*20261231*AM:AAPREC*2890.00~",
    whatItMeans:
      "CMS MAC or health plan applied claim proceeds toward repaying an outstanding Accelerated/Advance Payment (AAP) or Change-Healthcare-outage liquidity loan.",
    stealthTrap:
      "Must reduce the balance-sheet Liability Loan account — NEVER post as a contractual adjustment or bad debt.",
    recoveryAction:
      "Tie PLB*AM monthly against CMS/payer loan amortization statement and verify zero double-recovery once principal hits $0.00.",
    statutoryCitation: "42 CFR § 421.214 (CMS Accelerated & Advance Payment Program)",
  },
  {
    code: "B2",
    title: "Rebate / Quality Incentive Bonus (MIPS / VBC Payout)",
    cashImpact: "CASH_GAIN",
    severity: "Positive",
    x12Example: "PLB*1234567890*20261231*B2:VBCBONUS*-12400.00~",
    whatItMeans:
      "Negative PLB adding bonus funds for HEDIS/Stars quality gaps closed, MIPS positive adjustment, or commercial shared-savings distribution.",
    stealthTrap:
      "Frequently sits unposted in suspense accounts when RCM teams only track claim-level CLP receipts.",
    recoveryAction:
      "Post to Value-Based Incentive Revenue GL and reconcile against payer quarterly quality scorecard.",
    statutoryCitation: "42 CFR Part 414 Subpart O (CMS Quality Payment Program / MIPS)",
  },
];

export const CLEARINGHOUSE_277CA_REJECTIONS: Rejection277caRule[] = [
  {
    categoryCode: "A7",
    statusCode: "507",
    comboKey: "A7:507",
    title: "Invalid Billing Provider NPI / Luhn Checksum Failure",
    failingLoop: "Loop 2010AA · NM1*85 (NM109)",
    clearinghouseTrigger:
      "Billing provider NPI failed 10-digit ISO/IEC 7812 Luhn checksum (80840 prefix) or is deactivated in NPPES.",
    exactFix60Sec:
      "Validate Type 2 Organizational NPI in NPPES, repair NM109 in EHR billing profile, and retransmit immediately.",
    preventiveGate: "Gate 01 · X12 Schema & NPI Luhn",
  },
  {
    categoryCode: "A7",
    statusCode: "508",
    comboKey: "A7:508",
    title: "Invalid Rendering Provider NPI or Taxonomy Mismatch",
    failingLoop: "Loop 2310B · NM1*82 / PRV*PE",
    clearinghouseTrigger:
      "Rendering physician NPI missing, Type 2 group NPI mistakenly placed in individual slot, or 10-character NUCC taxonomy invalid.",
    exactFix60Sec:
      "Populate physician's Type 1 Individual NPI in Loop 2310B NM1*82 and verify exact 10-character taxonomy code in PRV*PE*PXC.",
    preventiveGate: "Gate 01 · X12 Schema & NPI Luhn",
  },
  {
    categoryCode: "A7",
    statusCode: "511",
    comboKey: "A7:511",
    title: "Invalid Billing Provider Physical Address (PO Box Prohibited)",
    failingLoop: "Loop 2010AA · N3 / N4",
    clearinghouseTrigger:
      "CMS & X12 5010 strictly prohibit P.O. Box addresses in Loop 2010AA Billing Provider address (P.O. Box belongs only in Loop 2010AB Pay-To).",
    exactFix60Sec:
      "Move P.O. Box lockbox to Loop 2010AB (Pay-To Provider) and populate physical street address + 9-digit ZIP+4 in Loop 2010AA.",
    preventiveGate: "Gate 01 · X12 Schema & Address Scrub",
  },
  {
    categoryCode: "A7",
    statusCode: "504",
    comboKey: "A7:504",
    title: "Missing or Invalid Subscriber / Member Insurance ID",
    failingLoop: "Loop 2010BA · NM1*IL (NM109)",
    clearinghouseTrigger:
      "Alpha prefix missing (BCBS 3-char prefix), invalid MBI format (Medicare 11-char excluding S/L/O/I/B/Z), or spaces/hyphens embedded.",
    exactFix60Sec:
      "Strip punctuation, restore 3-character BCBS alpha prefix or verify 11-char Medicare MBI via real-time 270/271 lookup.",
    preventiveGate: "Gate 03 · 271 Eligibility Sync",
  },
  {
    categoryCode: "A7",
    statusCode: "732",
    comboKey: "A7:732",
    title: "Missing or Invalid ICD-10 Principal Diagnosis Code",
    failingLoop: "Loop 2300 · HI*ABK",
    clearinghouseTrigger:
      "ICD-10 code truncated (missing 7th character), expired/deleted for DOS, or decimal point erroneously transmitted inside X12 HI segment.",
    exactFix60Sec:
      "Remove decimal points in X12 HI*ABK, verify active FY2026–2027 ICD-10 specificity (laterality + 7th char), and re-scrub.",
    preventiveGate: "Gate 04 · LCD & ICD-10 Specificity",
  },
  {
    categoryCode: "A7",
    statusCode: "746",
    comboKey: "A7:746",
    title: "Invalid or Deleted CPT / HCPCS Procedure Code",
    failingLoop: "Loop 2400 · SV101-2",
    clearinghouseTrigger:
      "Annual AMA CPT / CMS HCPCS code deletion (effective Jan 1) or invalid 5-character syntax rejected before payer receipt.",
    exactFix60Sec:
      "Crosswalk deleted CPT/HCPCS to current-year replacement code (e.g., 2026 Telehealth / Skin Substitute updates) and retransmit.",
    preventiveGate: "Gate 01 · X12 Schema & CPT Table",
  },
  {
    categoryCode: "A7",
    statusCode: "145",
    comboKey: "A7:145",
    title: "Invalid Entity / Payer ID Routing Error",
    failingLoop: "Loop 2010BB · NM1*PR (NM109)",
    clearinghouseTrigger:
      "Payer EDI ID does not match clearinghouse routing table (e.g., local BCBS vs out-of-state BlueCard or Medicaid MCO vs FFS).",
    exactFix60Sec:
      "Map member plan prefix to exact Availity / Waystar / Optum Payer ID and re-queue claim.",
    preventiveGate: "Gate 03 · 271 Payer ID Crosswalk",
  },
  {
    categoryCode: "A7",
    statusCode: "562",
    comboKey: "A7:562",
    title: "Invalid Billing Provider Tax ID (EIN / SSN Format)",
    failingLoop: "Loop 2010AA · REF*EI",
    clearinghouseTrigger:
      "9-digit EIN contains hyphens, wrong qualifier (SY instead of EI), or does not match payer W-9 enrollment.",
    exactFix60Sec:
      "Format REF*EI as 9 contiguous digits matching IRS CP575 enrollment record and resend.",
    preventiveGate: "Gate 01 · X12 Schema",
  },
  {
    categoryCode: "A3",
    statusCode: "21",
    comboKey: "A3:21",
    title: "Missing or Invalid Information (Unprocessable Front-End Reject)",
    failingLoop: "Loop 2300 / 2400 (Companion Entity Code)",
    clearinghouseTrigger:
      "Payer front-end EDI gateway bounced claim prior to adjudication — claim NEVER entered payer timely-filing database.",
    exactFix60Sec:
      "Inspect STC01-2 + STC01-3 entity code (e.g., 85 = Billing, QC = Patient, IL = Insured), repair exact segment, and resubmit as NEW claim (not Corrected).",
    preventiveGate: "Gate 01 · WEDI SNIP Type 1–5",
  },
  {
    categoryCode: "A3",
    statusCode: "152",
    comboKey: "A3:152",
    title: "Missing Referring / Ordering Provider NPI (Imaging, Lab, DME)",
    failingLoop: "Loop 2310A · NM1*DN / DK",
    clearinghouseTrigger:
      "Diagnostic radiology, clinical lab, home health, or DMEPOS claim omitted mandatory PECOS-enrolled ordering/referring NPI.",
    exactFix60Sec:
      "Inject PECOS-validated referring physician first/last name and Type 1 NPI into Loop 2310A NM1*DN and resubmit.",
    preventiveGate: "Gate 01 · PECOS Ordering Scrub",
  },
  {
    categoryCode: "A3",
    statusCode: "187",
    comboKey: "A3:187",
    title: "Date(s) of Service Invalid or Future-Dated",
    failingLoop: "Loop 2400 · DTP*472",
    clearinghouseTrigger:
      "Service 'To' date precedes 'From' date, spans across calendar year boundary (Dec 31 -> Jan 1), or is future-dated past transmission date.",
    exactFix60Sec:
      "Split cross-year service spans by calendar year, fix inverted date range in DTP*472, and verify encounter date.",
    preventiveGate: "Gate 06 · Timely Filing & DOS Guard",
  },
  {
    categoryCode: "A3",
    statusCode: "400",
    comboKey: "A3:400",
    title: "Claim Out of Balance (CLM02 ≠ Sum of Line SV102 Charges)",
    failingLoop: "Loop 2300 CLM02 vs Loop 2400 SV102",
    clearinghouseTrigger:
      "Total claim billed amount in CLM02 fails exact penny reconciliation against sum of all SV102 service line charges.",
    exactFix60Sec:
      "Recalculate CLM02 = Σ(SV102) in EHR billing engine (check hidden voided/zero-unit lines) and retransmit.",
    preventiveGate: "Gate 01 · X12 Balancing Check",
  },
  {
    categoryCode: "A3",
    statusCode: "643",
    comboKey: "A3:643",
    title: "Missing or Invalid NDC 11-Digit Drug Code / Unit Basis (J-Codes)",
    failingLoop: "Loop 2410 · LIN*N4 & CTP",
    clearinghouseTrigger:
      "Buy-and-bill infusion/injection HCPCS J-code missing 5-4-2 11-digit NDC (zero-padded), wrong unit qualifier (ML/UN/GR), or invalid quantity.",
    exactFix60Sec:
      "Convert 10-digit package NDC to 11-digit 5-4-2 format (no hyphens) in LIN*N4 and set exact metric quantity/qualifier in CTP04/CTP05.",
    preventiveGate: "Gate 04 · Specialty Drug & NDC Gate",
  },
  {
    categoryCode: "A8",
    statusCode: "228",
    comboKey: "A8:228",
    title: "Relational Error: Place of Service Conflicts with CPT / Facility Loop",
    failingLoop: "Loop 2300 CLM05-1 vs Loop 2310C NM1*77",
    clearinghouseTrigger:
      "Hospital/ASC/Telehealth Place of Service (POS 02, 10, 19, 21, 22, 24) conflicts with CPT setting or omitted mandatory Service Facility Loop 2310C.",
    exactFix60Sec:
      "Align POS code with actual care setting (e.g., POS 10 home telehealth + Mod 95) and populate Service Facility NPI/ZIP+4 in Loop 2310C.",
    preventiveGate: "Gate 05 · POS & Modifier Alignment",
  },
  {
    categoryCode: "A8",
    statusCode: "496",
    comboKey: "A8:496",
    title: "Relational Error: COB Primary Payer Paid + Adjustments ≠ Billed Charge",
    failingLoop: "Loop 2320 AMT*D + Loop 2430 CAS vs SV102",
    clearinghouseTrigger:
      "Secondary/tertiary electronic claim failed X12 COB line-level balancing (Primary Paid + Primary CAS Adjustments must equal Line Charge).",
    exactFix60Sec:
      "Import exact primary 835 SVD/CAS adjustment groups into Loop 2430 so every line balances to the penny before secondary submission.",
    preventiveGate: "Gate 01 · X12 COB Line Balancer",
  },
  {
    categoryCode: "A8",
    statusCode: "752",
    comboKey: "A8:752",
    title: "Relational Error: Missing CLIA Certification Number for Lab Procedure",
    failingLoop: "Loop 2300 · REF*X4",
    clearinghouseTrigger:
      "In-office laboratory CPT (80000–89999) billed without active 10-character CLIA number in REF*X4 (or missing QW modifier for CLIA-waived tests).",
    exactFix60Sec:
      "Populate active 10-character CLIA ID in Loop 2300 REF*X4 and append Modifier QW for CLIA-waived point-of-care tests.",
    preventiveGate: "Gate 01 · CLIA & Lab Integrity",
  },
];

export const STATE_PROMPT_PAY_STATUTES: StatePromptPayRule[] = [
  {
    stateCode: "TX",
    jurisdiction: "Texas",
    electronicDays: 30,
    paperDays: 45,
    interestRateLabel: "18% APR + 50%–100% Billed-Charge Penalty",
    annualAprEstimate: 18,
    recoupmentLookback: "180 Days (Strict Statutory Cap)",
    statuteCitation: "Tex. Ins. Code §§ 843.338–342 (HMO) & §§ 1301.103–137 (PPO)",
    erisaNote: "Applies to fully insured TX plans; ERISA self-funded plans exempt (cite ERISA § 503 instead).",
    enforcementLeverage: "Strongest prompt-pay penalty in the US: 1–45 days late triggers lesser of 50% underpayment or $100k; >90 days triggers 100% + 18% APR.",
  },
  {
    stateCode: "CA",
    jurisdiction: "California",
    electronicDays: 30,
    paperDays: 45,
    interestRateLabel: "15% APR (+ $10 Min Penalty / Automatic)",
    annualAprEstimate: 15,
    recoupmentLookback: "365 Days (12 Months — Knox-Keene)",
    statuteCitation: "Cal. Health & Safety Code § 1371.35 & Cal. Ins. Code § 10123.13",
    erisaNote: "Enforced aggressively by CA DMHC (HMO/Delegated IPAs) and CDI (PPOs); ERISA self-funded exempt.",
    enforcementLeverage: "Interest accrues automatically without provider demand; failure to auto-pay interest triggers additional $10 fee per claim + DMHC fines.",
  },
  {
    stateCode: "NY",
    jurisdiction: "New York",
    electronicDays: 30,
    paperDays: 45,
    interestRateLabel: "12% APR (or Corporate Tax Rate, Greater)",
    annualAprEstimate: 12,
    recoupmentLookback: "24 Months (30-Day Written Notice Req.)",
    statuteCitation: "N.Y. Ins. Law § 3224-a (NY Prompt Pay Law) & § 3224-b",
    erisaNote: "Applies to NY-regulated commercial/HMO/Medicaid MCO plans; NY DFS online portal processes batch complaints.",
    enforcementLeverage: "Payers must pay undisputed portions within 30 days and cannot bundle unrelated disputes to stall clean lines.",
  },
  {
    stateCode: "FL",
    jurisdiction: "Florida",
    electronicDays: 20,
    paperDays: 40,
    interestRateLabel: "12% APR Simple Interest",
    annualAprEstimate: 12,
    recoupmentLookback: "12 Months (HMO) / 30 Months (PPO)",
    statuteCitation: "Fla. Stat. § 627.6131 (PPO) & § 641.3155 (HMO)",
    erisaNote: "20-day electronic clean-claim window (35 days max with 15-day notice); ERISA self-funded exempt.",
    enforcementLeverage: "One of the fastest electronic payment windows (20 days); payer forfeits right to contest claim if written notice missed.",
  },
  {
    stateCode: "IL",
    jurisdiction: "Illinois",
    electronicDays: 30,
    paperDays: 30,
    interestRateLabel: "9% APR Statutory Interest",
    annualAprEstimate: 9,
    recoupmentLookback: "18 Months (with 30-Day Written Notice)",
    statuteCitation: "215 ILCS 5/368a (Illinois Insurance Code Prompt Pay)",
    erisaNote: "Applies to Illinois-regulated insurers, HMOs, and Medicaid managed care; ERISA self-funded exempt.",
    enforcementLeverage: "30-day uniform clock for both electronic and paper clean claims; automatic 9% annual interest accrues on Day 31.",
  },
  {
    stateCode: "PA",
    jurisdiction: "Pennsylvania",
    electronicDays: 45,
    paperDays: 45,
    interestRateLabel: "10% APR Statutory Interest",
    annualAprEstimate: 10,
    recoupmentLookback: "24 Months (Act 68 / Contract Cap)",
    statuteCitation: "40 P.S. § 991.2166 (PA Quality Health Care Accountability Act)",
    erisaNote: "Applies to licensed PA health plans and managed care organizations.",
    enforcementLeverage: "10% annual interest mandatory from Day 46; PA Insurance Department tracks systemic payer delays.",
  },
  {
    stateCode: "OH",
    jurisdiction: "Ohio",
    electronicDays: 30,
    paperDays: 30,
    interestRateLabel: "18% APR Statutory Interest",
    annualAprEstimate: 18,
    recoupmentLookback: "24 Months (Strict 2-Year Cap)",
    statuteCitation: "Ohio Rev. Code §§ 3901.381–3814",
    erisaNote: "High 18% APR penalty applies to fully insured Ohio commercial plans & HMOs.",
    enforcementLeverage: "18% annual interest plus mandatory payer electronic acknowledgement tracking under Ohio DOI enforcement.",
  },
  {
    stateCode: "GA",
    jurisdiction: "Georgia",
    electronicDays: 15,
    paperDays: 30,
    interestRateLabel: "12% APR Statutory Interest",
    annualAprEstimate: 12,
    recoupmentLookback: "12 Months (18 Months for Fraud/COB)",
    statuteCitation: "O.C.G.A. § 33-24-59.14 (Georgia Prompt Pay Act)",
    erisaNote: "15-business-day electronic window (fastest in Southeast); includes Medicaid CMO protections.",
    enforcementLeverage: "15 working days for electronic clean claims with automatic 12% APR interest penalty on late payment.",
  },
  {
    stateCode: "NC",
    jurisdiction: "North Carolina",
    electronicDays: 30,
    paperDays: 30,
    interestRateLabel: "18% APR Statutory Interest",
    annualAprEstimate: 18,
    recoupmentLookback: "24 Months (N.C. Gen. Stat. § 58-3-225)",
    statuteCitation: "N.C. Gen. Stat. § 58-3-225",
    erisaNote: "Applies to NC-licensed health plans; ERISA self-funded plans governed by federal rules.",
    enforcementLeverage: "18% APR interest begins automatically on Day 31; payers must identify exact missing data within 30 days or waive objection.",
  },
  {
    stateCode: "NJ",
    jurisdiction: "New Jersey",
    electronicDays: 30,
    paperDays: 40,
    interestRateLabel: "12% APR Statutory Interest",
    annualAprEstimate: 12,
    recoupmentLookback: "18 Months (Strict HCAPPA Cap)",
    statuteCitation: "N.J.S.A. 17B:30-48 (NJ Health Claims Authorization, Processing & Payment Act)",
    erisaNote: "HCAPPA provides binding low-cost state arbitration for unpaid commercial claims >= $1,000.",
    enforcementLeverage: "Payers must remit interest automatically with late payment; NJ DOBI arbitration resolves underpayments rapidly.",
  },
  {
    stateCode: "MA",
    jurisdiction: "Massachusetts",
    electronicDays: 45,
    paperDays: 45,
    interestRateLabel: "18% APR (1.5% Per Month)",
    annualAprEstimate: 18,
    recoupmentLookback: "12 Months (Standard Commercial Cap)",
    statuteCitation: "M.G.L. c. 176G § 6 & c. 175 § 108",
    erisaNote: "Applies to Massachusetts-regulated HMOs, Blue Cross MA, and commercial carriers.",
    enforcementLeverage: "1.5% monthly (18% APR) interest penalty accrues automatically after 45 days on undisputed clean claims.",
  },
  {
    stateCode: "VA",
    jurisdiction: "Virginia",
    electronicDays: 40,
    paperDays: 40,
    interestRateLabel: "Judgment Rate (~6%–8% APR)",
    annualAprEstimate: 8,
    recoupmentLookback: "12 Months (Strict Retroactive Denial Cap)",
    statuteCitation: "Va. Code § 38.2-3407.15",
    erisaNote: "Strict 12-month cap on retroactive claim denials/recoupments except proven fraud.",
    enforcementLeverage: "Strong statutory defense against payer PLB*WO recoupments older than 12 months.",
  },
  {
    stateCode: "WA",
    jurisdiction: "Washington",
    electronicDays: 30,
    paperDays: 60,
    interestRateLabel: "12% APR (1% Per Month)",
    annualAprEstimate: 12,
    recoupmentLookback: "24 Months (30-Day Written Notice)",
    statuteCitation: "WAC 284-170-431 & RCW 48.43.600",
    erisaNote: "95% of clean claims must be paid within 30 days under Washington OIC oversight.",
    enforcementLeverage: "1% monthly interest kicks in at Day 61 + Washington Balance Billing Protection Act arbitration for OON.",
  },
  {
    stateCode: "AZ",
    jurisdiction: "Arizona",
    electronicDays: 30,
    paperDays: 30,
    interestRateLabel: "10% APR Statutory Interest",
    annualAprEstimate: 10,
    recoupmentLookback: "12 Months (Strict Statutory Lookback)",
    statuteCitation: "A.R.S. § 20-3102 (Arizona Timely Payment of Claims)",
    erisaNote: "Applies to Arizona health care insurers; strict 1-year recoupment adjustment limit.",
    enforcementLeverage: "10% legal interest rate accrues on Day 31; Arizona DIFI investigates recurring payer delays.",
  },
  {
    stateCode: "MI",
    jurisdiction: "Michigan",
    electronicDays: 45,
    paperDays: 45,
    interestRateLabel: "12% APR Statutory Interest",
    annualAprEstimate: 12,
    recoupmentLookback: "12–24 Months (Per Plan Type)",
    statuteCitation: "MCL § 500.2006 (Michigan Clean Claim Act)",
    erisaNote: "Applies to commercial insurers, HMOs, and Medicaid Health Plans in Michigan.",
    enforcementLeverage: "12% annual interest penalty applies automatically on clean claims unpaid past Day 45.",
  },
  {
    stateCode: "TN",
    jurisdiction: "Tennessee",
    electronicDays: 21,
    paperDays: 30,
    interestRateLabel: "12% APR (1% Per Month)",
    annualAprEstimate: 12,
    recoupmentLookback: "18 Months (Tenn. Code § 56-7-110)",
    statuteCitation: "Tenn. Code Ann. § 56-7-109",
    erisaNote: "21-day electronic payment window for 90% of clean claims; ERISA self-funded exempt.",
    enforcementLeverage: "21-day electronic deadline + 18-month statutory bar against stale payer recoupments.",
  },
  {
    stateCode: "CO",
    jurisdiction: "Colorado",
    electronicDays: 30,
    paperDays: 45,
    interestRateLabel: "10% APR Statutory Interest",
    annualAprEstimate: 10,
    recoupmentLookback: "12 Months (Strict Retroactive Cap)",
    statuteCitation: "C.R.S. § 10-16-106.5",
    erisaNote: "Applies to Colorado-regulated carriers; includes strong OON surprise-billing protections.",
    enforcementLeverage: "10% APR accrues from Day 31; retroactive recoupments past 12 months are barred by statute.",
  },
  {
    stateCode: "MN",
    jurisdiction: "Minnesota",
    electronicDays: 30,
    paperDays: 30,
    interestRateLabel: "18% APR (1.5% Per Month)",
    annualAprEstimate: 18,
    recoupmentLookback: "6 Months (Strictest Recoupment Cap in US!)",
    statuteCitation: "Minn. Stat. § 62Q.75 (Minnesota Prompt Pay Act)",
    erisaNote: "Applies to MN health plan companies and TPAs administering state-regulated plans.",
    enforcementLeverage: "1.5% monthly interest (18% APR) AND a strict 6-month limit on most payer recoupment/takeback demands.",
  },
  {
    stateCode: "FED-CMS",
    jurisdiction: "Federal Medicare (CMS Part A/B)",
    electronicDays: 30,
    paperDays: 30,
    interestRateLabel: "Treasury Rate (~4.5%–5.0% APR Auto-Paid)",
    annualAprEstimate: 4.75,
    recoupmentLookback: "3–4 Years (Reopening) / 5 Years (Without Fault)",
    statuteCitation: "42 U.S.C. § 1395u(c)(2) & 42 CFR § 405.922",
    erisaNote: "Applies nationwide to Traditional Medicare Part A/B MACs (14-day payment floor; interest begins Day 31).",
    enforcementLeverage: "MACs auto-pay interest via PLB*L6 starting Day 31; filing Level 1 Redetermination within 30 days halts recoupment under 42 CFR § 405.379.",
  },
];

// ============================================================================
// 4. HIGH-DOLLAR SPECIALTY DENIAL PLAYBOOKS (6 Specialties)
// ============================================================================
export interface SpecialtyPlaybook {
  id: string;
  specialty: string;
  avgDenialDollar: string;
  topCpts: string[];
  topCarcs: string[];
  dominantPayerTrap: string;
  codingModifierRule: string;
  preFlightVaccine: string;
  overturnPlaybook: string;
}

export const SPECIALTY_DENIAL_PLAYBOOKS: SpecialtyPlaybook[] = [
  {
    id: "ortho-spine",
    specialty: "Orthopedics & Spine Surgery",
    avgDenialDollar: "$14,800",
    topCpts: ["27447", "22633", "22853", "29881", "63047"],
    topCarcs: ["CO-197", "CO-50", "CO-97", "CO-256"],
    dominantPayerTrap:
      "Intraoperative add-on codes (22853 interbody cage, 22842 instrumentation) denied CO-197 for missing auth addendum or CO-50 for insufficient 6-week conservative PT logs.",
    codingModifierRule:
      "Verify bilateral Mod 50 / RT-LT, Assistant Surgeon Mod 80/AS, Distinct Site Mod XS, and verify implant HCPCS C1713/L8699 carve-out invoices on ASC/outpatient claims.",
    preFlightVaccine:
      "Enforce 72h pre-op auth range check covering both primary + anticipated add-on CPTs and auto-extract PT/NSAID/MRI dates into Loop 2300 PWK.",
    overturnPlaybook:
      "Cite CMS LCD L34201 / AAOS clinical guidelines + operative note timestamp proving intraoperative necessity and invoice carve-out exhibit for CO-256 implants.",
  },
  {
    id: "oncology-infusion",
    specialty: "Oncology & Buy-and-Bill Infusion (J-Codes)",
    avgDenialDollar: "$11,400",
    topCpts: ["96413", "96365", "J9271", "J0178", "J2350"],
    topCarcs: ["CO-16", "CO-151", "CO-169", "CO-50"],
    dominantPayerTrap:
      "Massive buy-and-bill drug write-offs from 11-digit NDC 5-4-2 formatting errors (277CA A3:643), missing JW/JZ drug-wastage modifiers, or payer biosimilar step-therapy downcoding (CO-169).",
    codingModifierRule:
      "Always transmit 11-digit zero-padded NDC in Loop 2410 LIN*N4 + exact metric quantity in CTP04, plus mandatory Modifier JW (wasted drug >=1 unit) or JZ (zero waste) on single-dose vials.",
    preFlightVaccine:
      "Validate NDC-to-HCPCS crosswalk, exact infusion start/stop timestamps (96413/96415), and NCCN Category 1/2A compendium match prior to drug administration.",
    overturnPlaybook:
      "Invoke state step-therapy override laws + NCCN Compendium Category 1/2A statutory coverage mandate (Social Security Act § 1861(t)(2)) and attach vial lot/wastage nursing log.",
  },
  {
    id: "cardiology-imaging",
    specialty: "Cardiology & Advanced Imaging (MRI / CT / Echo)",
    avgDenialDollar: "$3,650",
    topCpts: ["72148", "93306", "78452", "93000", "93458"],
    topCarcs: ["CO-197", "CO-50", "CO-97", "OA-197"],
    dominantPayerTrap:
      "Delegated radiology benefit managers (eviCore, Carelon, Evolent/NIA) auto-deny MRI/nuclear stress tests for missing prior-conservative-care timeline or mismatched ordering NPI.",
    codingModifierRule:
      "Verify TC/26 split billing, Modifier 25 on same-day E&M + EKG (99214 + 93000), and exact PECOS-enrolled referring physician NPI in Loop 2310A NM1*DN.",
    preFlightVaccine:
      "Cross-check delegated UM vendor auth ID, exact CPT/contrast parity (with vs without contrast), and 60-day expiration window before imaging slot check-in.",
    overturnPlaybook:
      "Attach delegated UM approval letter + ACC/AHA Appropriate Use Criteria (AUC) score and request Peer-to-Peer within 48 hours citing CMS-0057-F specific denial reason rules.",
  },
  {
    id: "behavioral-telehealth",
    specialty: "Behavioral Health & Telehealth (POS 02 / 10)",
    avgDenialDollar: "$640",
    topCpts: ["90837", "90834", "99214", "90791", "H0015"],
    topCarcs: ["CO-5", "OA-109", "PR-119", "CO-150"],
    dominantPayerTrap:
      "Behavioral health claims routed to medical payer ID instead of Optum/Carelon carve-out (OA-109), POS 02 vs POS 10 mismatch with Modifier 95/93, and illegal E&M/psychotherapy downcoding.",
    codingModifierRule:
      "Use POS 10 (patient at home — non-facility rate parity) or POS 02 (outside home) paired with payer-required Modifier 95 (synchronous audio-video) or 93 (audio-only); verify exact session minutes for 90837 (53+ min).",
    preFlightVaccine:
      "Parse 271 behavioral carve-out EDI ID at intake and enforce psychotherapy start/stop minute documentation + Mental Health Parity audit on visit-cap denials.",
    overturnPlaybook:
      "Cite Federal Mental Health Parity and Addiction Equity Act (MHPAEA, 29 U.S.C. § 1185a) prohibiting stricter non-quantitative treatment limitations (NQTLs) than medical/surgical benefits.",
  },
  {
    id: "asc-facility-837i",
    specialty: "ASC & Hospital Outpatient (UB-04 / 837I)",
    avgDenialDollar: "$9,250",
    topCpts: ["45385", "66984", "29827", "G0463", "C1713"],
    topCarcs: ["CO-45", "CO-256", "CO-16", "CO-97"],
    dominantPayerTrap:
      "Silent OPPS/ASC APC grouping errors, Condition Code / Value Code omissions, wrong Bill Type (0131 vs 0831), and unpaid high-cost implant/pass-through device carve-outs.",
    codingModifierRule:
      "Validate Type of Bill (TOB 0131 Hospital Outpatient, 0831 ASC), Revenue Code-to-CPT alignment (Rev 0278 Implants, 0360 OR, 0490 ASC), and Modifier PO/PN for off-campus PBDs.",
    preFlightVaccine:
      "Run automated APC/ASC grouper simulation and attach manufacturer implant invoices when cost exceeds contractual carve-out floor.",
    overturnPlaybook:
      "Submit itemized UB-04 with Revenue Code 0278 invoice + signed managed-care carve-out exhibit and invoke state prompt-pay underpayment interest.",
  },
  {
    id: "emergency-oon-nsa",
    specialty: "Emergency Medicine & Out-of-Network NSA IDR",
    avgDenialDollar: "$16,400",
    topCpts: ["99285", "99284", "00100", "99291", "36556"],
    topCarcs: ["PI-45", "PI-197", "PR-242", "CO-150"],
    dominantPayerTrap:
      "Payers silently slash OON emergency/ancillary claims down to artificially depressed QPAs (PI-45) or automatically downcode Level 5 ED visits (99285 -> 99283) via diagnosis-only bots.",
    codingModifierRule:
      "Always set CLM07 / SV109 Emergency Indicator = Y; never balance-bill NSA-protected patients on PR-242/PI-45; document high-risk MDM complexity & critical-care minutes for 99285/99291.",
    preFlightVaccine:
      "Auto-intercept every PI-45 / PI-197 / PR-242 on 835 ingest to block contractual write-offs and immediately start the 30-business-day Federal NSA Open Negotiation clock.",
    overturnPlaybook:
      "Invoke 42 U.S.C. § 300gg-111 (Prudent Layperson Emergency Standard + Federal IDR); initiate Open Negotiation within 30 business days and file Certified Federal IDR within 4 business days of impasse.",
  },
];

// ============================================================================
// 5. 2026–2027 CMS-0057-F PRIOR AUTHORIZATION & FHIR API RULEBOOK
// ============================================================================
export interface Cms0057Mandate {
  id: string;
  effectiveDate: string;
  phase: "LIVE ENFORCEMENT (2026)" | "MANDATORY API DEADLINE (2027)";
  title: string;
  appliesTo: string;
  payerObligation: string;
  providerLeverage: string;
  fhirProfile: string;
}

export const CMS_0057_F_RULEBOOK: Cms0057Mandate[] = [
  {
    id: "cms-72h-clock",
    effectiveDate: "January 1, 2026",
    phase: "LIVE ENFORCEMENT (2026)",
    title: "72-Hour Expedited & 7-Calendar-Day Standard Prior Auth Clocks",
    appliesTo: "Medicare Advantage, Medicaid / CHIP Managed Care & ACA Exchange QHPs",
    payerObligation:
      "Impacted payers MUST issue expedited (urgent) prior authorization decisions within 72 hours and standard non-urgent decisions within 7 calendar days — cutting legacy 14-day windows in half.",
    providerLeverage:
      "Escalate any overdue PA past 72h/7d directly to CMS Regional Office / State DOI citing 42 CFR § 422.568 & CMS-0057-F non-compliance.",
    fhirProfile: "Operational SLA Mandate (42 CFR §§ 422.568, 438.210, 156.223)",
  },
  {
    id: "cms-specific-denial-reason",
    effectiveDate: "January 1, 2026",
    phase: "LIVE ENFORCEMENT (2026)",
    title: "Mandatory Specific Clinical Reason for Every Prior Auth Denial",
    appliesTo: "All CMS-0057-F Impacted Payers (Excluding Drugs)",
    payerObligation:
      "Payers are legally barred from issuing vague boilerplate denials ('not medically necessary'); every denial MUST state the exact clinical criterion missing so providers can cure or appeal.",
    providerLeverage:
      "Challenge generic auto-bot denials immediately as procedurally invalid under CMS-0057-F and demand immediate clinical cure review.",
    fhirProfile: "Mandatory Denial Rationale Notice (89 FR 8758)",
  },
  {
    id: "cms-public-pa-metrics",
    effectiveDate: "March 31, 2026 (Annual)",
    phase: "LIVE ENFORCEMENT (2026)",
    title: "Public Payer Prior Authorization Approval, Denial & Overturn Metrics",
    appliesTo: "Medicare Advantage, Medicaid MCO, CHIP & Federal Exchange Issuers",
    payerObligation:
      "Payers must publish annual public scorecards disclosing exact % of PA requests approved, denied, overturned on appeal, and average decision turnaround times.",
    providerLeverage:
      "Use public payer overturn benchmarks during managed-care contract renewals and executive CFO escalation meetings.",
    fhirProfile: "Public Website Transparency Mandate",
  },
  {
    id: "cms-fhir-pas-api",
    effectiveDate: "January 1, 2027",
    phase: "MANDATORY API DEADLINE (2027)",
    title: "HL7 FHIR R4 Prior Authorization API (Da Vinci CRD / DTR / PAS)",
    appliesTo: "All CMS-0057-F Impacted Payers + MIPS / Promoting Interoperability Providers",
    payerObligation:
      "Payers must deploy real-time HL7 FHIR R4 APIs allowing provider EHRs to query whether PA is needed (CRD), pull exact clinical documentation rules (DTR), and submit/receive electronic PA responses (PAS).",
    providerLeverage:
      "Eliminates portal faxes & CO-197 surprise denials by embedding payer PA rules directly into PavON Gate 02 before patient scheduling.",
    fhirProfile: "HL7 FHIR R4 · Da Vinci CRD + DTR + PAS + X12 278 Bridge",
  },
  {
    id: "cms-provider-access-api",
    effectiveDate: "January 1, 2027",
    phase: "MANDATORY API DEADLINE (2027)",
    title: "Provider Access & Payer-to-Payer FHIR Data Exchange APIs",
    appliesTo: "All Impacted Government & Exchange Health Plans",
    payerObligation:
      "Payers must share claims, encounter history, USCDI clinical data, and active prior authorizations (with 5-year lookback) directly with in-network providers and new health plans upon member switch.",
    providerLeverage:
      "Prevents CO-197 continuity-of-care denials when patients switch insurance mid-treatment by transferring active PA approvals electronically.",
    fhirProfile: "HL7 FHIR Bulk Data / USCDI v3 / PDex",
  },
];

