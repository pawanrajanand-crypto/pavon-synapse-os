import {
  SAMPLE_837P_PRESETS,
  scrubEdi837pBatch,
  type GateVerdict,
} from "@/lib/pre-clearinghouse-engine";

export type DefenseTier = "manual" | "copilot" | "autonomous";

export interface PayerBotPlaybook {
  id: string;
  botCode: string;
  name: string;
  payerTacticTitle: string;
  attackLatency: string;
  targetCarcs: string[];
  exploitedFriction: string;
  payerPlaybook: string;
  crackedByPreFlight: string;
  crackedByCounterBot: string;
  ehrInoculationRule: string;
  cms0057Clause: string;
  sample837PresetIdx: number;
  baseBotAttackPct: number;
  sampleAppealRebuttal: string;
}

export const PAYER_BOT_PLAYBOOKS: PayerBotPlaybook[] = [
  {
    id: "pxdx-auto-reject",
    botCode: "BOT-01 · PXDX PATTERN",
    name: "Procedure-to-Dx Batch Reject Bot",
    payerTacticTitle: "1.2-Second Zero-Review Medical Necessity Purge",
    attackLatency: "1.2s / claim",
    targetCarcs: ["CO-50", "CO-16", "M76"],
    exploitedFriction:
      "Rejects outpatient diagnostics en masse when ICD-10 lacks strict LCD specificity, betting providers absorb the $43 manual appeal cost.",
    payerPlaybook:
      "Batch-matches CPT codes (72148, 70553) against narrow internal dx tables and emits CAS*CO*50 without human medical director chart review.",
    crackedByPreFlight:
      "837P Gate 4 flags missing LCD ICD-10 specificity (e.g., J069 -> M545/M5450) BEFORE clearinghouse submission — stopping the rejection at 0 days A/R.",
    crackedByCounterBot:
      "140ms Counter-Bot compiles MRI order indication + clinical HPI and invokes CMS-0057-F requiring specific clinical denial rationale & licensed MD review.",
    ehrInoculationRule:
      "Inject hard LCD specificity check inside CPOE imaging orders prior to claim drop.",
    cms0057Clause:
      "CMS-0057-F · Specific Denial Rationale & Clinician-in-the-Loop Mandate",
    sample837PresetIdx: 0,
    baseBotAttackPct: 21,
    sampleAppealRebuttal: `SYNTHETIC COUNTER-BOT APPEAL PACKET — CMS-0057-F REBUTTAL (CO-50)
Subject: Formal Reconsideration Request — Algorithmic Medical Necessity Denial Overturn
Regulatory Notice: Per CMS-0057-F interoperability and prior-authorization oversight principles (and applicable state human-review mandates), adverse medical-necessity determinations require individualized clinical evaluation by a qualified physician — not standalone automated procedure-to-diagnosis batching.
Clinical Evidence Attached: Validated ICD-10 LCD specificity mapping matched against attending physician progress notes and signed diagnostic order.
Demand: Rescind CO-50 algorithmic adjustment and remit contracted allowable within statutory window.`,
  },
  {
    id: "preauth-window-trap",
    botCode: "BOT-02 · CO-197 AMBUSH",
    name: "Prior-Auth & Scheduling Window Bot",
    payerTacticTitle: "Loop 2300 REF*G1 Missing Token Auto-Deny",
    attackLatency: "0.4s / claim",
    targetCarcs: ["CO-197", "N130", "N704"],
    exploitedFriction:
      "Exploits <48h add-on MRIs and urgent surgeries where EHR Scheduling confirms slots faster than X12 278 auth verification clears.",
    payerPlaybook:
      "Scans incoming 837P claims for high-cost CPTs (72148, 27447, 70553); any absent or mismatched REF*G1 token triggers instant CO-197 zero-pay.",
    crackedByPreFlight:
      "837P Gate 2 blocks every un-authed prior-auth CPT pre-clearinghouse and syncs Loop 2300 REF*G1 directly from the X12 278 workbench.",
    crackedByCounterBot:
      "Auto-generates urgent retro-auth + prudent layperson medical-necessity addendum citing CMS-0057-F 72h urgent decision SLAs.",
    ehrInoculationRule:
      "EHR Scheduling Module hard-stop requiring active 278 certification # for MRI/OR slots <72h prior to DOS.",
    cms0057Clause:
      "CMS-0057-F · 72-Hour Urgent / 7-Day Standard Prior Auth SLA & Reason Code Transparency",
    sample837PresetIdx: 0,
    baseBotAttackPct: 24,
    sampleAppealRebuttal: `SYNTHETIC COUNTER-BOT APPEAL PACKET — RETRO-AUTH & CO-197 OVERRIDE
Subject: Expedited Retroactive Authorization & Clinical Necessity Packet (CO-197)
Action Basis: Service documented as urgent clinical indication prior to scheduled ambulatory window. Under CMS-0057-F prior authorization turnaround and transparency standards, payer must evaluate enclosed clinical justification rather than enforcing an automated administrative forfeiture.
Evidence: Operative / diagnostic clinical notes + 278 submission timestamp trace + medical necessity justification.`,
  },
  {
    id: "nh-predict-los",
    botCode: "BOT-03 · UM PREDICTIVE",
    name: "Length-of-Stay Statistical Cutoff Bot",
    payerTacticTitle: "Population-Average Clinical Cutoff Algorithm",
    attackLatency: "1.8s / review",
    targetCarcs: ["CO-50", "CO-222", "N115"],
    exploitedFriction:
      "Overrides treating-physician stability assessments with rigid statistical averages; relies on <1% appeal rates on complex inpatient/rehab days.",
    payerPlaybook:
      "Flags post-acute or inpatient days beyond median actuarial curve for automated concurrent-stay termination notices.",
    crackedByPreFlight:
      "Concurrent CDI & Bed-Day Guard correlates comorbidities, vitals, and PT/OT barriers 48h BEFORE predicted payer cutoff.",
    crackedByCounterBot:
      "Synthesizes multi-day EHR vitals + attending attestation into structured peer-to-peer brief demanding named state-licensed clinician review.",
    ehrInoculationRule:
      "Auto-escalate concurrent chart review to Physician Advisor 48h prior to actuarial cutoff day.",
    cms0057Clause:
      "Anti-Rubber-Stamp Defense · Individualized Medical Record Evaluation Demand",
    sample837PresetIdx: 2,
    baseBotAttackPct: 16,
    sampleAppealRebuttal: `SYNTHETIC COUNTER-BOT APPEAL PACKET — CONCURRENT UM & CLINICAL CUTOFF CHALLENGE
Subject: Request for Named Physician Review & Overturn of Statistical Cutoff (CO-50 / CO-222)
Clinical Challenge: Actuarial length-of-stay estimates cannot supersede documented patient comorbidities, active safety barriers, and attending physician attestation.
Evidence: Sequential nursing vital trends, PT/OT functional mobility scores, and formal Peer-to-Peer executive brief.`,
  },
  {
    id: "micro-plb-siphon",
    botCode: "BOT-04 · MICRO-SIPHON",
    name: "NCCI Unbundling & PLB Underpayment Bot",
    payerTacticTitle: "Sub-$45 Micro-Recoupment Asymmetric Tax",
    attackLatency: "0.2s / claim",
    targetCarcs: ["CO-97", "CO-45", "CO-18", "PLB*WO"],
    exploitedFriction:
      "Strips E&M + minor procedure pairs missing Modifier 25 and triggers $30–$48 PLB takebacks calibrated right below the $43 human rework floor.",
    payerPlaybook:
      "Exploits manual breakeven economics: because human staff cost ~$43 to contest a $38 recoupment, hospitals silently write off millions annually.",
    crackedByPreFlight:
      "837P Gate 3 enforces NCCI Modifiers (25/XS/59) pre-flight + Gate 6 locks duplicate claims using deterministic SHA-256 fingerprints.",
    crackedByCounterBot:
      "835 PLB Auditor collapses rework cost from $43.00 to $0.38 via zero-touch batch reconsideration — turning negative-ROI claims profitable.",
    ehrInoculationRule:
      "Coding & Charge Capture rule auto-prompting Modifier 25 validation on same-day E&M + minor procedures.",
    cms0057Clause:
      "Automated Variance & Duplicate Replacement (CLM05-3 Freq Code 7 + REF*F8) Defense",
    sample837PresetIdx: 1,
    baseBotAttackPct: 19,
    sampleAppealRebuttal: `SYNTHETIC COUNTER-BOT APPEAL PACKET — CONTRACT VARIANCE & NCCI MODIFIER BATCH
Subject: Bulk Contract Fee-Schedule Reconsideration & PLB Offset Reconciliation (CO-97 / CO-45)
Defense Basis: Same-day separately identifiable E&M service substantiated in HPI; corrected/reconsideration claim enforces contracted allowed amount and disputes unverified PLB*WO recoupment offset.`,
  },
];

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
    asymmetryMultiplier: number;
    asymmetryCracked: boolean;
  };
  live837SampleCheck: {
    claimId: string;
    verdict: GateVerdict;
    alertCount: number;
    caughtCarcs: string[];
  };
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

  const defenseTier: DefenseTier = params.defenseTier ?? "autonomous";
  const claimVolume = Math.min(5000, Math.max(50, Math.round(params.claimVolume ?? 500)));
  const avgClaimValue = Math.min(12000, Math.max(150, Math.round(params.avgClaimValue ?? 1450)));

  // Live tie-in to our actual PreClearinghouseEngine 6-Gate rules
  const preset =
    SAMPLE_837P_PRESETS[scenario.sample837PresetIdx] ?? SAMPLE_837P_PRESETS[0];
  const sampleBatch = scrubEdi837pBatch(preset.rawEdi, "2026-12-05");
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

  if (defenseTier === "manual") {
    preFlightPreventRate = 0.05;
    overturnRate = 0.32;
    abandonRate = 0.65;
    costPerRework = 43.0;
    minutesPerRework = 34.0;
  } else if (defenseTier === "copilot") {
    preFlightPreventRate = 0.22;
    overturnRate = 0.58;
    abandonRate = 0.34;
    costPerRework = 21.5;
    minutesPerRework = 16.0;
  } else {
    // Autonomous Control Room cracks both sides: pre-submission + 140ms counter-appeal
    preFlightPreventRate = 0.78;
    overturnRate = 0.914;
    abandonRate = 0.02;
    costPerRework = 0.38;
    minutesPerRework = 1.2;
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

  const events: BattleRoundEvent[] = [
    {
      stage: "STAGE 1 · PAYER BOT RECON & ASSAULT",
      actor: "PAYER_BOT",
      status: "ATTACK",
      headline: `${scenario.name} scans ${claimVolume.toLocaleString()} claims at ${scenario.attackLatency}`,
      detail: `${attackerTargetedCount} claims ($${grossAtRiskDollars.toLocaleString()}) match payer exploit triggers (${scenario.targetCarcs.join(", ")}).`,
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
      stage: "STAGE 3 · 140ms COUNTER-BOT + CMS-0057-F APPEAL",
      actor: defenseTier === "manual" ? "HUMAN_GOVERNANCE" : "DCR_SHIELD",
      status: defenseTier === "manual" ? "LEAKED" : "COUNTERED_140MS",
      headline:
        defenseTier === "autonomous"
          ? `Counter-Bot wins ${counterBotRecoveredCount}/${postAdjudicationDenials} residual appeals at $${costPerRework.toFixed(2)}/claim`
          : `${abandonedWriteOffsCount} denied claims abandoned; manual rework costs $${costPerRework.toFixed(2)}/claim`,
      detail:
        defenseTier === "autonomous"
          ? scenario.crackedByCounterBot
          : `Manual teams abandon ~${Math.round(abandonRate * 100)}% of denials because human appeal touch exceeds net recovery economics.`,
      financialDelta: `+$${(counterBotRecoveredCount * avgClaimValue).toLocaleString()} recovered · -$${permanentLeakageDollars.toLocaleString()} leakage`,
    },
    {
      stage: "STAGE 4 · CLOSED-LOOP EHR RULE INOCULATION",
      actor: "EHR_PATCH",
      status: defenseTier === "autonomous" ? "INOCULATED" : "LEAKED",
      headline:
        defenseTier === "autonomous"
          ? "Upstream EHR Scheduling & Charge Capture rule patched automatically"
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
    events,
  };
}
