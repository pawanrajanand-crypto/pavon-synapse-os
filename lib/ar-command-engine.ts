/**
 * PavON™ Denial Control Room OS — 3-Pillar A/R Command Intelligence Engine
 *
 * Pillar 1: Contract Fee-Schedule & Silent Underpayment Auditor + 4-Lane A/R Disposition Router
 * Pillar 2: 276/277 Black-Hole Aging Radar + Statutory Countdown Escalation State Machine
 * Pillar 3: 835-to-Bank BPR/PLB Cash Reconciler + Expected-Cash Anti-Serial-Touch Queue & Attribution Heatmap
 *
 * All fixtures are 100% synthetic Zero-PHI data.
 */

export type DispositionLane =
  | "CORRECTED_CLAIM_FREQ7"
  | "POLICY_APPEAL_275"
  | "SECONDARY_COB_BALANCER"
  | "STATUTORY_LEGAL_HAMMER";

export interface UnderpaymentVarianceItem {
  id: string;
  claimId: string;
  payerId: string;
  payerName: string;
  dos: string;
  billedCpt: string;
  paidCpt: string;
  modifiers: string[];
  billedAmount: number;
  expectedContracted: number;
  actualPaid: number;
  varianceDollars: number;
  varianceType:
    | "SILENT_EM_DOWNCODE"
    | "OUTDATED_FEE_SCHEDULE"
    | "DROPPED_IMPLANT_CARVEOUT"
    | "BILATERAL_MOD50_UNDERPAY"
    | "MULTIPLE_PROC_OVER_REDUCTION";
  contractRuleApplied: string;
  autoWriteOffBlocked: boolean;
  demandPacket: string;
}

export interface DispositionRoutedClaim {
  id: string;
  claimId: string;
  payerId: string;
  cpt: string;
  carc: string;
  rarc: string;
  deniedAmount: number;
  lane: DispositionLane;
  laneLabel: string;
  expectedDaysToCash: number;
  whyThisLane: string;
  exactActionArtifact: string;
  avoidedMistake: string;
  cobBalanceCheck?: {
    billed: number;
    primaryPaid: number;
    primaryCasTotal: number;
    balanced: boolean;
    delta: number;
  };
}

export interface BlackHole277Claim {
  id: string;
  claimId: string;
  payerId: string;
  payerName: string;
  cpt: string;
  dos: string;
  billedAmount: number;
  daysSinceSubmit: number;
  timelyFilingLimitDays: number;
  daysLeftBeforeCO29: number;
  stcCategory: string;
  stcStatus: string;
  stcMeaning: string;
  last277TraceId: string;
  clearinghouse277caReceipt: string;
  riskTier: "CRITICAL" | "HIGH" | "WATCH";
  eliminatedCallMinutes: number;
  autoActionLabel: string;
  potfPacket: string;
}

export interface StatutoryEscalationCase {
  id: string;
  claimId: string;
  payerId: string;
  cpt: string;
  carc: string;
  atRiskDollars: number;
  currentStage: string;
  nextEscalationStage: string;
  statutoryTrack:
    | "FEDERAL_NSA_IDR"
    | "MEDICARE_ADVANTAGE_PART_C"
    | "MEDICARE_PART_B_5_LEVEL"
    | "STATE_PROMPT_PAY_PENALTY";
  clockName: string;
  daysRemaining: number;
  urgency: "CRITICAL" | "URGENT" | "WATCH";
  overturnProbabilityPct: number;
  statuteCitation: string;
  escalationPacket: string;
}

export interface PlbReconciliationLine {
  id: string;
  plbCode: "WO" | "FB" | "AH" | "L6";
  plbLabel: string;
  referenceIcn: string;
  originalPaymentDate: string;
  monthsElapsed: number;
  stateLookbackCapMonths: number;
  exceedsLookbackCap: boolean;
  amount: number; // Positive = payer deduction/clawback; negative = payer interest credit
  riskCategory: "CLAWBACK" | "VCC_SKIM" | "INTEREST_CREDIT";
  actionRequired: string;
}

export interface BankReconciliationSummary {
  remitTraceNumber: string;
  payerName: string;
  remitDate: string;
  claimCount: number;
  grossClaimPaymentsClp04: number;
  totalPlbDeductions: number;
  totalPlbInterestCredits: number;
  netPlbAdjustment: number;
  expectedBankDepositBpr02: number;
  actualBankAchDeposit: number;
  pennyVariance: number;
  reconciled: boolean;
  plbLines: PlbReconciliationLine[];
}

export interface PriorityArAccount {
  id: string;
  claimId: string;
  payerId: string;
  cpt: string;
  carc: string;
  clinicSite: string;
  renderingProvider: string;
  rootCauseOwner:
    | "Scheduling / Prior Auth"
    | "Registration / Eligibility"
    | "Coding / Modifiers"
    | "Clinical Documentation"
    | "Payer Algorithmic Edit";
  expectedNetCash: number;
  overturnProbabilityPct: number;
  daysUntilCliff: number;
  priorityScore: number;
  touchCount: number;
  lastMovementDaysAgo: number;
  serialTouchFlagged: boolean;
  recommendedAssignee: string;
}

export interface AttributionHeatmapRow {
  groupType: "SITE" | "OWNER";
  name: string;
  claimCount: number;
  dollarsAtRisk: number;
  avgTouches: number;
  dominantCarc: string;
  preventiveFix: string;
}

export interface ArCommandSnapshot {
  ok: true;
  evaluatedAt: string;
  contractMultiplierPct: number;
  statePromptPayCode: string;
  summaryKpis: {
    silentUnderpaymentsDollars: number;
    silentUnderpaymentCount: number;
    fastPayCorrectedClaimDollars: number;
    blackHoleAtRiskDollars: number;
    payerCallHoursEliminated: number;
    criticalDeadlinesCount: number;
    plbClawbackAndSkimDollars: number;
    bankTieOutDelta: number;
    serialTouchedCount: number;
    totalRecoverableCashPipeline: number;
  };
  underpayments: UnderpaymentVarianceItem[];
  routedClaims: DispositionRoutedClaim[];
  blackHoleClaims: BlackHole277Claim[];
  escalationCases: StatutoryEscalationCase[];
  bankReconciliation: BankReconciliationSummary;
  priorityQueue: PriorityArAccount[];
  attributionHeatmap: AttributionHeatmapRow[];
}

const BASE_UNDERPAYMENTS: Array<
  Omit<UnderpaymentVarianceItem, "expectedContracted" | "varianceDollars" | "demandPacket"> & {
    medicareBaseAllowable: number;
    contractFactor: number;
    fixedAddOn?: number;
  }
> = [
  {
    id: "up-1",
    claimId: "CLM-2026-90114",
    payerId: "CIGNA_COMMERCIAL",
    payerName: "Cigna Commercial PPO",
    dos: "2026-11-08",
    billedCpt: "99215",
    paidCpt: "99214",
    modifiers: [],
    billedAmount: 360,
    actualPaid: 162.4,
    medicareBaseAllowable: 184.5,
    contractFactor: 1.45,
    varianceType: "SILENT_EM_DOWNCODE",
    contractRuleApplied: "145% 2026 MPFS · AMA MDM Level 5 Restored (SVC01 != SVC06 Caught)",
    autoWriteOffBlocked: true,
  },
  {
    id: "up-2",
    claimId: "CLM-2026-90128",
    payerId: "UHC_COMMERCIAL",
    payerName: "UnitedHealthcare Choice Plus",
    dos: "2026-11-11",
    billedCpt: "27447",
    paidCpt: "27447",
    modifiers: ["LT"],
    billedAmount: 29400,
    actualPaid: 14120,
    medicareBaseAllowable: 10250,
    contractFactor: 1.55,
    fixedAddOn: 2850,
    varianceType: "DROPPED_IMPLANT_CARVEOUT",
    contractRuleApplied: "155% Medicare + Orthopedic Implant Carve-Out (C1713 Invoice + 10%)",
    autoWriteOffBlocked: true,
  },
  {
    id: "up-3",
    claimId: "CLM-2026-90142",
    payerId: "AETNA_COMMERCIAL",
    payerName: "Aetna Open Choice PPO",
    dos: "2026-11-14",
    billedCpt: "20610",
    paidCpt: "20610",
    modifiers: ["50"],
    billedAmount: 640,
    actualPaid: 218.5,
    medicareBaseAllowable: 168.0,
    contractFactor: 1.4,
    fixedAddOn: 117.6,
    varianceType: "BILATERAL_MOD50_UNDERPAY",
    contractRuleApplied: "140% MPFS Bilateral Modifier 50 Rule (150% Contracted Allowable)",
    autoWriteOffBlocked: true,
  },
  {
    id: "up-4",
    claimId: "CLM-2026-90159",
    payerId: "BCBS_COMMERCIAL",
    payerName: "BCBS Commercial PPO",
    dos: "2026-11-17",
    billedCpt: "72148",
    paidCpt: "72148",
    modifiers: [],
    billedAmount: 1850,
    actualPaid: 492.0,
    medicareBaseAllowable: 465.0,
    contractFactor: 1.5,
    varianceType: "OUTDATED_FEE_SCHEDULE",
    contractRuleApplied: "150% 2026 MPFS (Payer Remitted Stale 2022 RVU Fee Table)",
    autoWriteOffBlocked: true,
  },
  {
    id: "up-5",
    claimId: "CLM-2026-90177",
    payerId: "UHC_COMMERCIAL",
    payerName: "UnitedHealthcare Commercial",
    dos: "2026-11-19",
    billedCpt: "45385",
    paidCpt: "45385",
    modifiers: ["51"],
    billedAmount: 2890,
    actualPaid: 615.0,
    medicareBaseAllowable: 690.0,
    contractFactor: 1.5,
    varianceType: "MULTIPLE_PROC_OVER_REDUCTION",
    contractRuleApplied: "150% MPFS Endoscopy Base-Code Adjustment (Over-Reduced Beyond 50%)",
    autoWriteOffBlocked: true,
  },
];

const ROUTED_CLAIMS_FIXTURE: DispositionRoutedClaim[] = [
  {
    id: "rt-1",
    claimId: "CLM-2026-88501",
    payerId: "AETNA_COMMERCIAL",
    cpt: "99214 + 20610",
    carc: "CO-97",
    rarc: "M15",
    deniedAmount: 285,
    lane: "CORRECTED_CLAIM_FREQ7",
    laneLabel: "Lane A · Instant Corrected 837P (Freq 7)",
    expectedDaysToCash: 12,
    whyThisLane:
      "Missing Modifier 25 on separately identifiable E&M is a coding submission omission — sending a written appeal wastes 48 days. X12 Frequency Code 7 replacement pays in ~12 days.",
    exactActionArtifact:
      "CLM*CLM-2026-88501*530***11:B:7~ | REF*F8*AETICN7720191~ | SV1*HC:99214:25*220*UN*1***1~ | SV1*HC:20610:RT*310*UN*1***2~",
    avoidedMistake: "Avoided 45–60 day written appeal queue for a technical modifier omission.",
  },
  {
    id: "rt-2",
    claimId: "CLM-2026-88412",
    payerId: "UHC_COMMERCIAL",
    cpt: "72148",
    carc: "CO-197",
    rarc: "N704",
    deniedAmount: 1850,
    lane: "POLICY_APPEAL_275",
    laneLabel: "Lane B · Policy-Anchored Appeal + X12 275",
    expectedDaysToCash: 26,
    whyThisLane:
      "Prior auth / red-flag clinical necessity dispute under UHC Policy 2026T0412B. Resubmitting a Freq 7 claim would trigger an instant CO-18 Duplicate loop.",
    exactActionArtifact:
      "Route to /appeals pgvector Engine -> Policy 2026T0412B Criteria Matrix + X12 275 Progress Notes + CMS-0057-F Retro-Auth Packet",
    avoidedMistake: "Avoided CO-18 Duplicate rejection loop from blind corrected-claim resubmission.",
  },
  {
    id: "rt-3",
    claimId: "CLM-2026-88540",
    payerId: "BCBS_COMMERCIAL",
    cpt: "70553",
    carc: "CO-22",
    rarc: "N104",
    deniedAmount: 2420,
    lane: "SECONDARY_COB_BALANCER",
    laneLabel: "Lane C · COB & Secondary Loop 2430 Balancer",
    expectedDaysToCash: 18,
    whyThisLane:
      "Primary payer flagged Coordination of Benefits (CO-22) AND secondary crossover SVD/CAS failed zero-balance validation ($180 imbalance). Auto-rebalance CAS + trigger patient COB outreach.",
    exactActionArtifact:
      "Loop 2430 SVD*UHC*0*HC:70553**1~ | CAS*CO*22*2420.00~ (Zero-Balance Verified) + Automated Patient COB Update SMS/Letter",
    avoidedMistake: "Avoided 90-day COB stagnation & clearinghouse secondary math rejection.",
    cobBalanceCheck: {
      billed: 2420,
      primaryPaid: 0,
      primaryCasTotal: 2420,
      balanced: true,
      delta: 0,
    },
  },
  {
    id: "rt-4",
    claimId: "CLM-2026-88588",
    payerId: "MULTIPLAN_OON",
    cpt: "99285",
    carc: "PI-45",
    rarc: "N830",
    deniedAmount: 3680,
    lane: "STATUTORY_LEGAL_HAMMER",
    laneLabel: "Lane D · Federal NSA IDR / Statutory Hammer",
    expectedDaysToCash: 34,
    whyThisLane:
      "Out-of-network ED claim repriced via MultiPlan Data iSight at 38% of commercial benchmark. Must launch Day-1 Federal NSA 30-business-day Open Negotiation immediately.",
    exactActionArtifact:
      "CMS Standard NSA Open Negotiation Notice (45 CFR § 149.510) + QPA Disclosure Demand + Day-31 Federal IDR Batch Queue",
    avoidedMistake: "Avoided forfeiting binding Federal IDR rights (>80% provider win rate) via MultiPlan fax waiver.",
  },
  {
    id: "rt-5",
    claimId: "CLM-2026-88604",
    payerId: "CARELON_ANTHEM",
    cpt: "J9271",
    carc: "OA-109",
    rarc: "N104",
    deniedAmount: 11400,
    lane: "CORRECTED_CLAIM_FREQ7",
    laneLabel: "Lane A · Carve-Out Reroute + 277CA POTF",
    expectedDaysToCash: 14,
    whyThisLane:
      "Oncology biologic routed to medical payer instead of delegated Carelon Specialty Payer ID. Reroute clean 837P with 11-digit LIN*N4 NDC + JZ modifier + original 277CA acceptance timestamp.",
    exactActionArtifact:
      "NM1*PR*2*CARELON SPECIALTY*****PI*CRLN01~ | LIN**N4*00006302602~ | SV1*HC:J9271:JZ*11400~ | PWK*OZ*EL***AC*277CA_PROOF~",
    avoidedMistake: "Avoided CO-29 Timely Filing loss while sitting in medical payer appeal backlog.",
  },
];

const BLACK_HOLE_277_FIXTURE: BlackHole277Claim[] = [
  {
    id: "bh-1",
    claimId: "CLM-2026-81204",
    payerId: "UHC_COMMERCIAL",
    payerName: "UnitedHealthcare Commercial",
    cpt: "22612",
    dos: "2026-09-22",
    billedAmount: 14500,
    daysSinceSubmit: 74,
    timelyFilingLimitDays: 90,
    daysLeftBeforeCO29: 16,
    stcCategory: "A4",
    stcStatus: "35",
    stcMeaning: "Claim Not Found on Payer System (CNOF) — Zero 835 Generated",
    last277TraceId: "277-UHC-9910482",
    clearinghouse277caReceipt: "277CA-STC*A1:19 · Batch #ISA0004912 (2026-09-24)",
    riskTier: "CRITICAL",
    eliminatedCallMinutes: 58,
    autoActionLabel: "Auto-Resend 837P + Attach 277CA POTF Receipt",
    potfPacket: `PROOF OF TIMELY FILING (POTF) & CNOF RESUBMISSION PACKET
Claim ID: CLM-2026-81204 | Payer: UnitedHealthcare Commercial (87726) | CPT: 22612 | DOS: 2026-09-22 | Billed: $14,500.00
277 Inquiry Response: STC*A4:35 (Claim Not Found) at Day 74 post-submission (16 days remaining before 90-day contractual limit).
Clearinghouse Acceptance Trace: 277CA STC*A1:19 confirmed clean electronic acceptance on 2026-09-24 (Batch ISA0004912, REF*D9*CH8849102).
Action: Immediate electronic resubmission via clearinghouse with enclosed 277CA audit log protecting against CO-29 forfeiture.`,
  },
  {
    id: "bh-2",
    claimId: "CLM-2026-84119",
    payerId: "AETNA_COMMERCIAL",
    payerName: "Aetna Commercial",
    cpt: "27447",
    dos: "2026-10-12",
    billedAmount: 28400,
    daysSinceSubmit: 52,
    timelyFilingLimitDays: 90,
    daysLeftBeforeCO29: 38,
    stcCategory: "P3",
    stcStatus: "145",
    stcMeaning: "Pended Waiting Provider Operative Report & Implant Invoice (Silent Stall)",
    last277TraceId: "277-AET-4429108",
    clearinghouse277caReceipt: "277CA-STC*A1:19 · Batch #ISA0005104 (2026-10-14)",
    riskTier: "CRITICAL",
    eliminatedCallMinutes: 52,
    autoActionLabel: "Push X12 275 PWK Electronic Attachment Now",
    potfPacket: `X12 275 ELECTRONIC ATTACHMENT RELEASE — PENDED CLAIM UNSTALL (STC*P3:145)
Claim ID: CLM-2026-84119 | Payer: Aetna Commercial (60054) | CPT: 27447 | DOS: 2026-10-12 | Billed: $28,400.00
277 Status Detected: P3:145 (Awaiting Medical Records / Implant Invoice) — silently pended for 52 days without issuing an 835.
Action: Transmitting X12 275 attachment (PWK*OB*EL***AC*ATT-84119) containing signed operative report and C1713 vendor invoice + starting State Prompt-Pay clean-claim clock.`,
  },
  {
    id: "bh-3",
    claimId: "CLM-2026-85930",
    payerId: "CIGNA_COMMERCIAL",
    payerName: "Cigna Commercial",
    cpt: "72158",
    dos: "2026-10-25",
    billedAmount: 2640,
    daysSinceSubmit: 39,
    timelyFilingLimitDays: 90,
    daysLeftBeforeCO29: 51,
    stcCategory: "P4",
    stcStatus: "108",
    stcMeaning: "Pended Waiting Patient Coordination of Benefits (COB) Confirmation",
    last277TraceId: "277-CIG-3189401",
    clearinghouse277caReceipt: "277CA-STC*A1:19 · Batch #ISA0005318 (2026-10-27)",
    riskTier: "HIGH",
    eliminatedCallMinutes: 44,
    autoActionLabel: "Trigger Patient COB SMS + Portal Update",
    potfPacket: `AUTOMATED PATIENT COB OUTREACH & PAYER UNSTALL TRIGGER (STC*P4:108)
Claim ID: CLM-2026-85930 | Payer: Cigna Commercial (62308) | CPT: 72158 | Billed: $2,640.00
277 Status Detected: P4:108 (Waiting Patient COB Verification) — claim stalled 39 days.
Action: Dispatching Zero-PHI patient COB verification notice with payer member-services instructions and scheduling automated Day-46 276 re-poll.`,
  },
  {
    id: "bh-4",
    claimId: "CLM-2026-86402",
    payerId: "BCBS_COMMERCIAL",
    payerName: "BCBS Commercial",
    cpt: "93306",
    dos: "2026-11-01",
    billedAmount: 1920,
    daysSinceSubmit: 32,
    timelyFilingLimitDays: 180,
    daysLeftBeforeCO29: 148,
    stcCategory: "A2",
    stcStatus: "20",
    stcMeaning: "Accepted / In Adjudication Beyond 30-Day State Clean-Claim Limit",
    last277TraceId: "277-BCB-8840122",
    clearinghouse277caReceipt: "277CA-STC*A1:19 · Batch #ISA0005509 (2026-11-03)",
    riskTier: "WATCH",
    eliminatedCallMinutes: 36,
    autoActionLabel: "Trigger State Prompt-Pay Interest Clock",
    potfPacket: `STATE PROMPT-PAY CLEAN-CLAIM NOTICE (DAY 32 OVERDUE — STC*A2:20)
Claim ID: CLM-2026-86402 | Payer: BCBS Commercial | CPT: 93306 | DOS: 2026-11-01 | Billed: $1,920.00
277 Status Detected: A2:20 (Accepted/In Process) exceeding 30-calendar-day electronic clean-claim statutory payment window.
Action: Formal statutory prompt-pay interest accrual notice (PLB*L6 expected) queued for payer provider relations.`,
  },
];

const ESCALATION_CASES_FIXTURE: StatutoryEscalationCase[] = [
  {
    id: "esc-1",
    claimId: "CLM-2026-88588",
    payerId: "MULTIPLAN_OON",
    cpt: "99285",
    carc: "PI-45",
    atRiskDollars: 3680,
    currentStage: "NSA Open Negotiation (Day 26 of 30 Bus. Days)",
    nextEscalationStage: "Federal IDR Portal Arbitration Filing (4-Bus-Day Window)",
    statutoryTrack: "FEDERAL_NSA_IDR",
    clockName: "Federal NSA 30-Business-Day Open Negotiation Cliff",
    daysRemaining: 4,
    urgency: "CRITICAL",
    overturnProbabilityPct: 84,
    statuteCitation: "42 U.S.C. § 300gg-111 · 45 CFR § 149.510 (Federal IDR Arbitration)",
    escalationPacket: `FEDERAL NSA IDR ARBITRATION ESCALATION BRIEF (T-4 BUSINESS DAYS)
Claim: CLM-2026-88588 | CPT: 99285 | Repriced: PI-45 / N830 | At-Risk Differential: $3,680.00
Status: Day 26 of 30-business-day Open Negotiation with zero acceptable payer settlement.
Next Statutory Action: Auto-lock Certified IDR Entity (IDRE) Baseball Arbitration submission inside the mandatory 4-business-day post-negotiation window citing regional FAIR Health 80th-percentile commercial benchmarks and TMA QPA rulings.`,
  },
  {
    id: "esc-2",
    claimId: "CLM-2026-83910",
    payerId: "UHC_MA_PART_C",
    cpt: "DRG-871 (Sepsis)",
    carc: "CO-50 / CO-222",
    atRiskDollars: 16400,
    currentStage: "Level-1 MA Reconsideration Upheld (nH Predict Cutoff)",
    nextEscalationStage: "Level-2 MAXIMUS Independent Review Entity (IRE) + OMHA ALJ",
    statutoryTrack: "MEDICARE_ADVANTAGE_PART_C",
    clockName: "60-Day Medicare Advantage Appeal Clock",
    daysRemaining: 6,
    urgency: "CRITICAL",
    overturnProbabilityPct: 90,
    statuteCitation: "42 CFR § 422.101(c) & § 422.582 (Ban on Sole Algorithmic MA Denials)",
    escalationPacket: `MEDICARE ADVANTAGE LEVEL-2 IRE (MAXIMUS) ESCALATION PACKET (T-6 DAYS)
Claim: CLM-2026-83910 | DRG-871 Inpatient Stay | Denied: CO-50 / CO-222 | At-Risk: $16,400.00
Basis: Plan upheld actuarial length-of-stay cutoff without individualized physician record review contradicting 42 CFR § 422.101(c) Traditional Medicare coverage parity.
Attached: Sequential ICU/nursing vitals, lactate/SOFA criteria, PT/OT functional mobility barriers, and Attending Physician Advisor attestation.`,
  },
  {
    id: "esc-3",
    claimId: "CLM-2026-79440",
    payerId: "MEDICARE_PART_B",
    cpt: "27447",
    carc: "CO-50",
    atRiskDollars: 9850,
    currentStage: "Level-1 MAC Redetermination (CMS-20027) Pending >60d",
    nextEscalationStage: "Level-2 QIC Reconsideration (CMS-20033)",
    statutoryTrack: "MEDICARE_PART_B_5_LEVEL",
    clockName: "180-Day QIC Reconsideration Window",
    daysRemaining: 14,
    urgency: "URGENT",
    overturnProbabilityPct: 86,
    statuteCitation: "42 CFR § 405.960 — Medicare Part B 5-Level Statutory Appeals",
    escalationPacket: `MEDICARE PART B LEVEL-2 QIC RECONSIDERATION (CMS-20033)
Claim: CLM-2026-79440 | CPT: 27447 | Denied: CO-50 | At-Risk: $9,850.00
Clinical Proof: Enclosed weight-bearing radiographic Kellgren-Lawrence Grade IV joint space collapse + 12-week failed conservative PT/injection log satisfying CMS LCD medical necessity criteria.`,
  },
  {
    id: "esc-4",
    claimId: "CLM-2026-85210",
    payerId: "AETNA_COMMERCIAL",
    cpt: "72148",
    carc: "CO-252",
    atRiskDollars: 1850,
    currentStage: "Clean Claim Unpaid Past Day 45 Post-PWK Submission",
    nextEscalationStage: "State Prompt-Pay Interest Demand + DOI Market-Conduct Copy",
    statutoryTrack: "STATE_PROMPT_PAY_PENALTY",
    clockName: "State Statutory Prompt-Pay Penalty Accrual",
    daysRemaining: 19,
    urgency: "WATCH",
    overturnProbabilityPct: 94,
    statuteCitation: "TX Ins Code § 1301.137 / CA HSC § 1371 / NY Ins Law § 3224-a",
    escalationPacket: `FORMAL STATE PROMPT-PAY STATUTORY INTEREST DEMAND (PLB*L6)
Claim: CLM-2026-85210 | CPT: 72148 | Clean Electronic Claim Unpaid >45 Days | Principal: $1,850.00
Demand: Immediate remittance of contracted allowable PLUS mandatory statutory daily interest penalty pursuant to state Prompt-Pay law, with State DOI escalation queued if unpaid within 10 business days.`,
  },
];

const BANK_RECON_FIXTURE: BankReconciliationSummary = {
  remitTraceNumber: "TRN-20261205-UHC-884102",
  payerName: "UnitedHealthcare Commercial (87726)",
  remitDate: "2026-12-05",
  claimCount: 42,
  grossClaimPaymentsClp04: 64820.5,
  totalPlbDeductions: 4628.4,
  totalPlbInterestCredits: 142.9,
  netPlbAdjustment: 4485.5,
  expectedBankDepositBpr02: 60335.0,
  actualBankAchDeposit: 60335.0,
  pennyVariance: 0.0,
  reconciled: true,
  plbLines: [
    {
      id: "plb-1",
      plbCode: "WO",
      plbLabel: "Overpayment Recovery (Retrospective Clawback)",
      referenceIcn: "ICN-2024-3910442",
      originalPaymentDate: "2024-06-14",
      monthsElapsed: 30,
      stateLookbackCapMonths: 18,
      exceedsLookbackCap: true,
      amount: 3150.0,
      riskCategory: "CLAWBACK",
      actionRequired:
        "TIME-BARRED (>18mo state cap) & possible ERISA cross-plan offset -> Fire Statutory Lookback & Anti-Offset Refund Demand.",
    },
    {
      id: "plb-2",
      plbCode: "AH",
      plbLabel: "Origination / Virtual Credit Card (VCC) Processing Fee",
      referenceIcn: "VCC-BATCH-1205",
      originalPaymentDate: "2026-12-05",
      monthsElapsed: 0,
      stateLookbackCapMonths: 12,
      exceedsLookbackCap: false,
      amount: 1098.4,
      riskCategory: "VCC_SKIM",
      actionRequired:
        "3.2% VCC skim detected -> Serve HIPAA 45 CFR § 162.1602 Mandatory Fee-Free ACH EFT Opt-Out Notice.",
    },
    {
      id: "plb-3",
      plbCode: "FB",
      plbLabel: "Forwarding Balance Carryover Offset",
      referenceIcn: "ICN-2025-8841209",
      originalPaymentDate: "2025-09-10",
      monthsElapsed: 15,
      stateLookbackCapMonths: 18,
      exceedsLookbackCap: false,
      amount: 380.0,
      riskCategory: "CLAWBACK",
      actionRequired:
        "Request claim-level ICN itemization & verify original patient adjustment notice before posting.",
    },
    {
      id: "plb-4",
      plbCode: "L6",
      plbLabel: "Prompt-Pay Statutory Interest Credit",
      referenceIcn: "INT-2026-77102",
      originalPaymentDate: "2026-10-01",
      monthsElapsed: 2,
      stateLookbackCapMonths: 12,
      exceedsLookbackCap: false,
      amount: -142.9,
      riskCategory: "INTEREST_CREDIT",
      actionRequired:
        "Verify interest rate matches State Prompt-Pay APR (12%–18%) and post to Interest Income GL (never reduce patient A/R).",
    },
  ],
};

const RAW_PRIORITY_ACCOUNTS: Array<Omit<PriorityArAccount, "priorityScore" | "serialTouchFlagged">> = [
  {
    id: "pa-1",
    claimId: "CLM-2026-83910",
    payerId: "UHC_MA_PART_C",
    cpt: "DRG-871",
    carc: "CO-50 / CO-222",
    clinicSite: "Main Hospital · Inpatient",
    renderingProvider: "Dr. M. Chen (Hospitalist)",
    rootCauseOwner: "Payer Algorithmic Edit",
    expectedNetCash: 16400,
    overturnProbabilityPct: 90,
    daysUntilCliff: 6,
    touchCount: 4,
    lastMovementDaysAgo: 18,
    recommendedAssignee: "Supervisor + Counter-Bot Takeover",
  },
  {
    id: "pa-2",
    claimId: "CLM-2026-81204",
    payerId: "UHC_COMMERCIAL",
    cpt: "22612",
    carc: "277-A4:35 (CNOF)",
    clinicSite: "North Spine ASC",
    renderingProvider: "Dr. R. Vance (Ortho Spine)",
    rootCauseOwner: "Scheduling / Prior Auth",
    expectedNetCash: 14500,
    overturnProbabilityPct: 94,
    daysUntilCliff: 16,
    touchCount: 5,
    lastMovementDaysAgo: 21,
    recommendedAssignee: "Supervisor + 277CA POTF Auto-Resend",
  },
  {
    id: "pa-3",
    claimId: "CLM-2026-88588",
    payerId: "MULTIPLAN_OON",
    cpt: "99285",
    carc: "PI-45 / N830",
    clinicSite: "Westside ED Group",
    renderingProvider: "Dr. S. Patel (Emergency Med)",
    rootCauseOwner: "Payer Algorithmic Edit",
    expectedNetCash: 3680,
    overturnProbabilityPct: 84,
    daysUntilCliff: 4,
    touchCount: 3,
    lastMovementDaysAgo: 11,
    recommendedAssignee: "Federal NSA IDR Escalation Queue",
  },
  {
    id: "pa-4",
    claimId: "CLM-2026-84119",
    payerId: "AETNA_COMMERCIAL",
    cpt: "27447",
    carc: "277-P3:145 (Pend)",
    clinicSite: "North Spine ASC",
    renderingProvider: "Dr. R. Vance (Ortho Spine)",
    rootCauseOwner: "Clinical Documentation",
    expectedNetCash: 18900,
    overturnProbabilityPct: 92,
    daysUntilCliff: 38,
    touchCount: 2,
    lastMovementDaysAgo: 9,
    recommendedAssignee: "Auto-Push X12 275 Op-Note + Invoice",
  },
  {
    id: "pa-5",
    claimId: "CLM-2026-88604",
    payerId: "CARELON_ANTHEM",
    cpt: "J9271",
    carc: "OA-109",
    clinicSite: "Downtown Infusion Center",
    renderingProvider: "Dr. A. Kapoor (Oncology)",
    rootCauseOwner: "Registration / Eligibility",
    expectedNetCash: 11400,
    overturnProbabilityPct: 95,
    daysUntilCliff: 24,
    touchCount: 4,
    lastMovementDaysAgo: 14,
    recommendedAssignee: "Supervisor + Carve-Out Reroute",
  },
  {
    id: "pa-6",
    claimId: "CLM-2026-88412",
    payerId: "UHC_COMMERCIAL",
    cpt: "72148",
    carc: "CO-197",
    clinicSite: "Metro Imaging Suite",
    renderingProvider: "Dr. L. Brooks (Neurology)",
    rootCauseOwner: "Scheduling / Prior Auth",
    expectedNetCash: 1850,
    overturnProbabilityPct: 89,
    daysUntilCliff: 28,
    touchCount: 1,
    lastMovementDaysAgo: 3,
    recommendedAssignee: "Policy-Anchored Appeal (/appeals)",
  },
  {
    id: "pa-7",
    claimId: "CLM-2026-90114",
    payerId: "CIGNA_COMMERCIAL",
    cpt: "99215->99214",
    carc: "CO-150 (Silent)",
    clinicSite: "Metro Internal Medicine",
    renderingProvider: "Dr. K. Diaz (Internal Med)",
    rootCauseOwner: "Coding / Modifiers",
    expectedNetCash: 105,
    overturnProbabilityPct: 92,
    daysUntilCliff: 45,
    touchCount: 0,
    lastMovementDaysAgo: 1,
    recommendedAssignee: "Zero-Touch Batch Downcode Swarm",
  },
];

const ATTRIBUTION_HEATMAP_FIXTURE: AttributionHeatmapRow[] = [
  {
    groupType: "SITE",
    name: "North Spine ASC",
    claimCount: 18,
    dollarsAtRisk: 112400,
    avgTouches: 3.8,
    dominantCarc: "CO-197 / 277-P3",
    preventiveFix: "Enforce T-72h EHR scheduling 278 auth lock + auto-PWK op-note attachment.",
  },
  {
    groupType: "SITE",
    name: "Main Hospital · Inpatient",
    claimCount: 11,
    dollarsAtRisk: 94200,
    avgTouches: 3.4,
    dominantCarc: "CO-50 / CO-222",
    preventiveFix: "Deploy T-48h Concurrent CDI Bed-Day Guard before MA nH Predict cutoff.",
  },
  {
    groupType: "SITE",
    name: "Downtown Infusion Center",
    claimCount: 9,
    dollarsAtRisk: 68500,
    avgTouches: 3.1,
    dominantCarc: "OA-109 / CO-272",
    preventiveFix: "Enable 271 carve-out payer routing + 5-4-2 NDC & JW/JZ pharmacy validator.",
  },
  {
    groupType: "OWNER",
    name: "Scheduling / Prior Auth",
    claimCount: 24,
    dollarsAtRisk: 128600,
    avgTouches: 3.6,
    dominantCarc: "CO-197",
    preventiveFix: "Gate 2 REF*G1 hard-stop pre-837P + FHIR PAS turnaround SLA tracker.",
  },
  {
    groupType: "OWNER",
    name: "Payer Algorithmic Edit",
    claimCount: 19,
    dollarsAtRisk: 104900,
    avgTouches: 3.9,
    dominantCarc: "CO-50 / PI-45 / CO-150",
    preventiveFix: "Auto-fire 5-Vector Counter-Bot, Federal NSA IDR & SVC01!=SVC06 sentinel.",
  },
  {
    groupType: "OWNER",
    name: "Registration / Eligibility",
    claimCount: 14,
    dollarsAtRisk: 76300,
    avgTouches: 2.9,
    dominantCarc: "OA-109 / CO-22",
    preventiveFix: "Real-time 270/271 COB & delegated specialty carve-out check at intake.",
  },
];

export function buildArCommandSnapshot(params?: {
  contractMultiplierPct?: number;
  statePromptPayCode?: string;
}): ArCommandSnapshot {
  const multPct = Math.min(220, Math.max(100, Math.round(params?.contractMultiplierPct ?? 145)));
  const scaleFactor = multPct / 145;
  const stateCode = (params?.statePromptPayCode || "TX").toUpperCase();

  const underpayments: UnderpaymentVarianceItem[] = BASE_UNDERPAYMENTS.map((item) => {
    const expected = Number(
      (
        item.medicareBaseAllowable * item.contractFactor * scaleFactor +
        (item.fixedAddOn || 0)
      ).toFixed(2)
    );
    const variance = Number(Math.max(0, expected - item.actualPaid).toFixed(2));
    const demandPacket = `CONTRACT FEE-SCHEDULE VARIANCE & UNDERPAYMENT DEMAND
Claim ID: ${item.claimId} | Payer: ${item.payerName} (${item.payerId}) | DOS: ${item.dos}
Billed CPT: ${item.billedCpt}${item.modifiers.length ? ` (Mod ${item.modifiers.join(",")})` : ""} | Paid CPT: ${item.paidCpt}
Variance Type: ${item.varianceType} | Contract Basis: ${item.contractRuleApplied}
Expected Contracted Allowable: $${expected.toLocaleString()} | Actual Remitted: $${item.actualPaid.toLocaleString()} | Underpayment Due: $${variance.toLocaleString()}
Demand: Remit the contracted differential of $${variance.toLocaleString()} within 15 business days plus applicable ${stateCode} State Prompt-Pay interest. Auto-write-off of CO-45 is formally contested.`;

    return {
      id: item.id,
      claimId: item.claimId,
      payerId: item.payerId,
      payerName: item.payerName,
      dos: item.dos,
      billedCpt: item.billedCpt,
      paidCpt: item.paidCpt,
      modifiers: item.modifiers,
      billedAmount: item.billedAmount,
      expectedContracted: expected,
      actualPaid: item.actualPaid,
      varianceDollars: variance,
      varianceType: item.varianceType,
      contractRuleApplied: item.contractRuleApplied,
      autoWriteOffBlocked: item.autoWriteOffBlocked,
      demandPacket,
    };
  });

  const priorityQueue: PriorityArAccount[] = RAW_PRIORITY_ACCOUNTS.map((acc) => {
    const score = Number(
      (
        (acc.expectedNetCash * (acc.overturnProbabilityPct / 100)) /
        Math.max(1, acc.daysUntilCliff)
      ).toFixed(1)
    );
    return {
      ...acc,
      priorityScore: score,
      serialTouchFlagged: acc.touchCount >= 3,
    };
  }).sort((a, b) => b.priorityScore - a.priorityScore);

  const silentUnderpaymentsDollars = Number(
    underpayments.reduce((s, u) => s + u.varianceDollars, 0).toFixed(2)
  );
  const fastPayCorrectedClaimDollars = ROUTED_CLAIMS_FIXTURE.filter(
    (c) => c.lane === "CORRECTED_CLAIM_FREQ7"
  ).reduce((s, c) => s + c.deniedAmount, 0);
  const blackHoleAtRiskDollars = BLACK_HOLE_277_FIXTURE.reduce((s, c) => s + c.billedAmount, 0);
  const payerCallHoursEliminated = Number(
    (
      BLACK_HOLE_277_FIXTURE.reduce((s, c) => s + c.eliminatedCallMinutes, 0) / 60
    ).toFixed(1)
  );
  const criticalDeadlinesCount = ESCALATION_CASES_FIXTURE.filter(
    (e) => e.urgency === "CRITICAL"
  ).length;
  const plbClawbackAndSkimDollars = Number(
    BANK_RECON_FIXTURE.plbLines
      .filter((p) => p.amount > 0)
      .reduce((s, p) => s + p.amount, 0)
      .toFixed(2)
  );
  const serialTouchedCount = priorityQueue.filter((a) => a.serialTouchFlagged).length;
  const totalRecoverableCashPipeline = Number(
    (
      silentUnderpaymentsDollars +
      blackHoleAtRiskDollars +
      ESCALATION_CASES_FIXTURE.reduce((s, e) => s + e.atRiskDollars, 0) +
      plbClawbackAndSkimDollars
    ).toFixed(2)
  );

  return {
    ok: true,
    evaluatedAt: "2026-12-18",
    contractMultiplierPct: multPct,
    statePromptPayCode: stateCode,
    summaryKpis: {
      silentUnderpaymentsDollars,
      silentUnderpaymentCount: underpayments.length,
      fastPayCorrectedClaimDollars,
      blackHoleAtRiskDollars,
      payerCallHoursEliminated,
      criticalDeadlinesCount,
      plbClawbackAndSkimDollars,
      bankTieOutDelta: BANK_RECON_FIXTURE.pennyVariance,
      serialTouchedCount,
      totalRecoverableCashPipeline,
    },
    underpayments,
    routedClaims: ROUTED_CLAIMS_FIXTURE,
    blackHoleClaims: BLACK_HOLE_277_FIXTURE,
    escalationCases: ESCALATION_CASES_FIXTURE,
    bankReconciliation: BANK_RECON_FIXTURE,
    priorityQueue,
    attributionHeatmap: ATTRIBUTION_HEATMAP_FIXTURE,
  };
}
