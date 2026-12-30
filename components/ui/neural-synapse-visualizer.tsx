"use client";

import React, { useState, useEffect, useRef } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import {
  Zap,
  Activity,
  Sparkles,
  ShieldCheck,
  ShieldAlert,
  Cpu,
  Flame,
  CheckCircle2,
  ArrowRight,
  FileCode2,
  DollarSign,
  Ban,
} from "lucide-react";

type ZoneKey = "soma1" | "axon" | "synapse" | "soma2";
type SynapseMode = "cured" | "blocked";

interface ZoneTelemetry {
  zone: ZoneKey;
  stepNum: string;
  shortLabel: string;
  canvasTag: string;
  title: string;
  badge: string;
  metric: string;
  bioBridge: string;
  description: string;
  x12Before: string;
  x12After: string;
  carcLink: string;
  hardStop: string;
}

interface DenialPathway {
  id: string;
  code: string;
  shortName: string;
  payer: string;
  cpt: string;
  amount: number;
  amountLabel: string;
  blockedOutcome: string;
  curedOutcome: string;
  zones: Record<ZoneKey, ZoneTelemetry>;
}

const RAW_DENIAL_PATHWAYS: DenialPathway[] = [
  {
    id: "co-197",
    code: "CO-197",
    shortName: "Prior Auth",
    payer: "UnitedHealthcare PPO",
    cpt: "CPT 73721 (Knee MRI)",
    amount: 4850,
    amountLabel: "$4,850",
    blockedOutcome: "Impulse blocked at UHC Cleft — $4,850 written off after 47d A/R lag.",
    curedOutcome: "+$4,850 paid first-pass + 48h EHR scheduling hard-stop installed.",
    zones: {
      soma1: {
        zone: "soma1",
        stepNum: "01",
        shortLabel: "Intake Soma",
        canvasTag: "01 INTAKE · EHR SOMA",
        title: "Pre-Synaptic EHR Intake Soma",
        badge: "Scheduling & Access",
        metric: "14ms Intake Signal",
        bioBridge: "Dendrites collect clinical & scheduling stimuli from EHR intake.",
        description:
          "Clinic B booked an urgent musculoskeletal MRI <36h before encounter without triggering UHC's 278 prior-auth workqueue.",
        x12Before: "FHIR Appt <36h · Auth: NULL",
        x12After: "270/271 Active · Stat 278 Queued",
        carcLink: "CO-197 Origin: Scheduling Lead-Time Gap",
        hardStop: "Triggers real-time CPT 73721 authorization alert at booking desk.",
      },
      axon: {
        zone: "axon",
        stepNum: "02",
        shortLabel: "837P Axon",
        canvasTag: "02 SCRUB · 837P AXON",
        title: "Myelinated 837P Scrub Axon",
        badge: "6-Gate Pre-Flight",
        metric: "45ms Pre-Drop Check",
        bioBridge: "Myelinated axon conducts X12 837P loops across 6 deterministic gates.",
        description:
          "Pre-clearinghouse Gate 2 detects blank Loop 2300 REF*G1 before the claim leaves the EHR billing module.",
        x12Before: "CLM*90214*4850 · REF*G1 MISSING",
        x12After: "REF*G1*AUTH99210 · Gate 2 PASS",
        carcLink: "Loop 2300 REF*G1 Precertification Guard",
        hardStop: "Holds claim pre-clearinghouse until valid 278 auth string binds.",
      },
      synapse: {
        zone: "synapse",
        stepNum: "03",
        shortLabel: "Payer Cleft",
        canvasTag: "03 PAYER CLEFT · CO-197",
        title: "Causal Synaptic Cleft (Payer Binding)",
        badge: "Policy Receptor Match",
        metric: "98.4% Clinical Match",
        bioBridge: "Evidence vesicles cross the cleft to unlock commercial payer receptors.",
        description:
          "Releases clinical triage evidence across the UHC adjudication cleft—binding acute motor deficit notes to the Prudent Layperson retro-auth rule.",
        x12Before: "CAS*CO*197*4850 · MOA***N704",
        x12After: "Prudent Layperson Retro-Auth Bound",
        carcLink: "ERISA Expedited Retro-Auth Exception",
        hardStop: "Auto-attaches ED triage & orthopedic order notes in 140ms.",
      },
      soma2: {
        zone: "soma2",
        stepNum: "04",
        shortLabel: "Cash & Cure",
        canvasTag: "04 OVERTURN · CASH & CURE",
        title: "Post-Synaptic Recovery & Hard-Stop",
        badge: "Autonomous Overturn",
        metric: "+$4,850 Recovered",
        bioBridge: "Membrane exceeds action threshold—locking cash recovery & prevention.",
        description:
          "Reverses the CO-197 denial on first reconsideration and permanently writes a 48-hour prior-auth rule back into the EHR scheduling master file.",
        x12Before: "$0 Paid · 65% Never Reworked",
        x12After: "CLP*1*4850*4850 · Paid First-Pass",
        carcLink: "Permanent Upstream Prevention Active",
        hardStop: "Cuts recurring Clinic B CO-197 MRI denials by 84%.",
      },
    },
  },
  {
    id: "co-50",
    code: "CO-50",
    shortName: "Med Necessity",
    payer: "Medicare MAC (Novitas)",
    cpt: "CPT 72148 (Lumbar MRI)",
    amount: 6240,
    amountLabel: "$6,240",
    blockedOutcome: "Impulse blocked at Medicare LCD Cleft — $6,240 denied for non-specificity.",
    curedOutcome: "+$6,240 cleared via LCD L34001 clinical evidence & M54.16 specificity.",
    zones: {
      soma1: {
        zone: "soma1",
        stepNum: "01",
        shortLabel: "Intake Soma",
        canvasTag: "01 INTAKE · EHR SOMA",
        title: "Pre-Synaptic Clinical Chart Soma",
        badge: "EMR Progress Notes",
        metric: "16ms Chart Parse",
        bioBridge: "Dendrites read physician HPI, conservative therapy & imaging history.",
        description:
          "Detects unspecified low-back pain (M54.5) on an order despite 6 weeks of documented physical therapy and lumbar radiculopathy in the chart.",
        x12Before: "HI*ABK:M545 (Unspecified)",
        x12After: "6-Wk PT + Radiculopathy Verified",
        carcLink: "CO-50 Origin: ICD-10 Specificity Drift",
        hardStop: "Queries coder with exact chart paragraph before charge lock.",
      },
      axon: {
        zone: "axon",
        stepNum: "02",
        shortLabel: "837P Axon",
        canvasTag: "02 SCRUB · 837P AXON",
        title: "Myelinated LCD Crosswalk Axon",
        badge: "Gate 4 Policy Check",
        metric: "52ms LCD Crosswalk",
        bioBridge: "Axon validates CPT-to-ICD-10 medical necessity before claim drop.",
        description:
          "Gate 4 cross-checks CPT 72148 against Medicare LCD L34001 covered diagnoses and maps HI*ABK:M5416 with intact SV107 pointer.",
        x12Before: "SV1*HC:72148 → M545 (FAIL)",
        x12After: "SV1*HC:72148 → M5416 (LCD PASS)",
        carcLink: "Medicare LCD L34001 Diagnosis Matrix",
        hardStop: "Blocks non-covered ICD-10 pairs before clearinghouse drop.",
      },
      synapse: {
        zone: "synapse",
        stepNum: "03",
        shortLabel: "Payer Cleft",
        canvasTag: "03 PAYER CLEFT · CO-50",
        title: "Causal Synaptic Cleft (LCD Binding)",
        badge: "CMS-20027 Evidence",
        metric: "96.8% Overturn Score",
        bioBridge: "Synthesized LCD clinical citations bind directly to MAC review criteria.",
        description:
          "Streams exact PT visit dates, neurological exam findings, and LCD L34001 criteria across the cleft to defeat automated medical-necessity edits.",
        x12Before: "CAS*CO*50*6240 · RARC N115",
        x12After: "LCD L34001 + CMS-20027 Bound",
        carcLink: "Medicare Level-1 Redetermination Packet",
        hardStop: "Supervisor 1-click sign-off replaces 34 min manual chart pull.",
      },
      soma2: {
        zone: "soma2",
        stepNum: "04",
        shortLabel: "Cash & Cure",
        canvasTag: "04 OVERTURN · CASH & CURE",
        title: "Post-Synaptic Overturn & Specificity",
        badge: "Zero-Loss Recovery",
        metric: "+$6,240 Recovered",
        bioBridge: "Action potential locks Medicare reimbursement & coder feedback loop.",
        description:
          "Secures full $6,240 payment and updates EHR specialty smart-phrase templates so lumbar imaging orders capture radiculopathy specificity upfront.",
        x12Before: "$0 Paid · QIC Level-2 Risk",
        x12After: "CLP*1*6240*6240 · Cleared",
        carcLink: "91.4% Autonomous Appeal Win Rate",
        hardStop: "Prevents repeat CO-50 denials across spine & neuro clinics.",
      },
    },
  },
  {
    id: "co-97",
    code: "CO-97",
    shortName: "NCCI Mod 25",
    payer: "Cigna Commercial (PxDx)",
    cpt: "CPT 99214 + 11102",
    amount: 2940,
    amountLabel: "$2,940",
    blockedOutcome: "Impulse bundled by Cigna PxDx bot — $2,940 E&M visit zeroed out.",
    curedOutcome: "+$2,940 protected with Modifier 25 + pre-attached E&M note vs PxDx.",
    zones: {
      soma1: {
        zone: "soma1",
        stepNum: "01",
        shortLabel: "Intake Soma",
        canvasTag: "01 INTAKE · EHR SOMA",
        title: "Pre-Synaptic Charge Capture Soma",
        badge: "Same-Day E&M + Proc",
        metric: "12ms Charge Audit",
        bioBridge: "Dendrites separate distinct E&M evaluation from minor procedure notes.",
        description:
          "Identifies a separately identifiable office visit (99214) billed alongside skin biopsy (11102) on the same date of service.",
        x12Before: "SV1*HC:99214 + SV1*HC:11102",
        x12After: "Distinct HPI & MDM Verified",
        carcLink: "CO-97 Origin: Missing Modifier 25",
        hardStop: "Flags unbundled E&M/procedure pairs at physician charge entry.",
      },
      axon: {
        zone: "axon",
        stepNum: "02",
        shortLabel: "837P Axon",
        canvasTag: "02 SCRUB · 837P AXON",
        title: "Myelinated NCCI Bundling Axon",
        badge: "Gate 3 Modifier Edit",
        metric: "29ms NCCI Scan",
        bioBridge: "Conducts real-time CMS NCCI PTP edit checks along claim service lines.",
        description:
          "Gate 3 detects the NCCI column-1/column-2 edit and appends validated Modifier 25 to SV1*HC:99214:25 with PWK electronic documentation pointer.",
        x12Before: "SV1*HC:99214 (Auto-Bundled)",
        x12After: "SV1*HC:99214:25 + PWK*OZ*EL",
        carcLink: "CMS NCCI Manual Ch. 1 Modifier 25",
        hardStop: "Pre-attaches clinical note to neutralize Cigna CO-252 ADR holds.",
      },
      synapse: {
        zone: "synapse",
        stepNum: "03",
        shortLabel: "Payer Cleft",
        canvasTag: "03 PAYER CLEFT · CO-97",
        title: "Causal Synaptic Cleft (Counter-Bot)",
        badge: "PxDx Bot Defense",
        metric: "99.1% Edit Bypass",
        bioBridge: "Deterministic evidence vesicles out-reason 1.2s automated payer bots.",
        description:
          "Binds separate assessment/plan documentation directly against Cigna's PxDx algorithmic bundling filter before an automated denial fires.",
        x12Before: "CAS*CO*97*2940 · PxDx Auto-Deny",
        x12After: "Distinct E&M Criteria Satisfied",
        carcLink: "CMS-0057-F Automated Audit Counter",
        hardStop: "Eliminates $43 manual rework cost per bundled outpatient claim.",
      },
      soma2: {
        zone: "soma2",
        stepNum: "04",
        shortLabel: "Cash & Cure",
        canvasTag: "04 OVERTURN · CASH & CURE",
        title: "Post-Synaptic Full-Line Payout",
        badge: "Both Lines Paid",
        metric: "+$2,940 Recovered",
        bioBridge: "Depolarizes both E&M and procedure lines for full contracted yield.",
        description:
          "Pays both CPT 99214-25 and CPT 11102 cleanly on first adjudication with zero downstream modifier-25 appeal queue buildup.",
        x12Before: "99214 Zeroed · Bundled Loss",
        x12After: "CLP*1*2940*2940 · Full Payout",
        carcLink: "98.8% First-Pass Clean Claim Rate",
        hardStop: "Protects outpatient cardiology, derm & ortho E&M margins.",
      },
    },
  },
  {
    id: "co-29",
    code: "CO-29",
    shortName: "Timely Filing",
    payer: "BCBS BlueCard PPO",
    cpt: "DTP*472 Day 68 / 90",
    amount: 8700,
    amountLabel: "$8,700",
    blockedOutcome: "Impulse expired past 90-day cutoff — $8,700 permanently uncollectible.",
    curedOutcome: "+$8,700 rescued 22 days before cutoff via corrected CLM05-3 = 7.",
    zones: {
      soma1: {
        zone: "soma1",
        stepNum: "01",
        shortLabel: "Intake Soma",
        canvasTag: "01 INTAKE · EHR SOMA",
        title: "Pre-Synaptic Reject Watch Soma",
        badge: "277CA Aging Monitor",
        metric: "Day 68 / 90 Alert",
        bioBridge: "Dendrites continuously monitor aging 277CA clearinghouse rejections.",
        description:
          "Catches a stalled BlueCard claim rejected for a 3-character Alpha-Prefix mismatch at 75% of the contractual 90-day timely filing window.",
        x12Before: "277CA Reject · Unworked 68d",
        x12After: "75% Priority Escalation Fired",
        carcLink: "CO-29 Origin: Silent 277CA Queue Stall",
        hardStop: "Auto-escalates every stalled claim at 75% of payer filing window.",
      },
      axon: {
        zone: "axon",
        stepNum: "02",
        shortLabel: "837P Axon",
        canvasTag: "02 SCRUB · 837P AXON",
        title: "Myelinated Prefix & ICN Axon",
        badge: "Gate 5 Timely Guard",
        metric: "36ms Prefix Repair",
        bioBridge: "Repairs Loop 2010BA subscriber ID & seals original transmission ICN.",
        description:
          "Corrects the BlueCard Host/Home alpha-prefix, sets Frequency Code CLM05-3 = 7, and attaches the original clearinghouse acceptance timestamp.",
        x12Before: "NM1*IL*MI*BAD99 · CLM05-3=1",
        x12After: "NM1*IL*MI*XJW99 · CLM05-3=7",
        carcLink: "BlueCard Alpha-Prefix & REF*F8 ICN",
        hardStop: "Prevents duplicate CO-18 rejection during corrected resubmission.",
      },
      synapse: {
        zone: "synapse",
        stepNum: "03",
        shortLabel: "Payer Cleft",
        canvasTag: "03 PAYER CLEFT · CO-29",
        title: "Causal Synaptic Cleft (Proof Seal)",
        badge: "Timely Proof Binding",
        metric: "22 Days Inside Cutoff",
        bioBridge: "Electronic EDI acceptance receipts bind to payer timely-filing rules.",
        description:
          "Transmits verified clearinghouse 999/277CA timestamp proof across the BCBS cleft, defeating contractual CO-29 expiration before day 90.",
        x12Before: "CAS*CO*29*8700 · Permanent Loss",
        x12After: "EDI Proof-of-Timely Bound",
        carcLink: "Contractual Timely Filing Proof Clause",
        hardStop: "Zero contractual write-offs across 90d/180d/365d payer tables.",
      },
      soma2: {
        zone: "soma2",
        stepNum: "04",
        shortLabel: "Cash & Cure",
        canvasTag: "04 OVERTURN · CASH & CURE",
        title: "Post-Synaptic Revenue Rescue",
        badge: "Zero CO-29 Write-Off",
        metric: "+$8,700 Rescued",
        bioBridge: "Action potential rescues full surgical charge before expiration.",
        description:
          "Converts an $8,700 imminent write-off into full paid remittance and adds real-time BlueCard prefix validation at patient registration.",
        x12Before: "$8,700 Contractual Write-Off",
        x12After: "CLP*1*8700*8700 · Paid In Window",
        carcLink: "$0 CO-29 Loss Across Active Queues",
        hardStop: "Eliminates silent clearinghouse rejection backlogs.",
      },
    },
  },
];

const DENIAL_PATHWAYS: DenialPathway[] = [...RAW_DENIAL_PATHWAYS].sort((a, b) => {
  const numA = parseInt(a.code.split("-")[1] || "0", 10);
  const numB = parseInt(b.code.split("-")[1] || "0", 10);
  return numA - numB;
});

const DEFAULT_PATHWAY_IDX = Math.max(
  0,
  DENIAL_PATHWAYS.findIndex((p) => p.code === "CO-197")
);

const ZONE_ORDER: ZoneKey[] = ["soma1", "axon", "synapse", "soma2"];

export function NeuralSynapseVisualizer() {
  const [pathwayIdx, setPathwayIdx] = useState(DEFAULT_PATHWAY_IDX);
  const [synapseMode, setSynapseMode] = useState<SynapseMode>("cured");
  const [activeZone, setActiveZone] = useState<ZoneKey>("synapse");
  const [impulseCount, setImpulseCount] = useState(1420);
  const [cashRescued, setCashRescued] = useState(148420);
  const [isHyperActive, setIsHyperActive] = useState(false);
  const [voltage, setVoltage] = useState(-70);
  const [pulseKey, setPulseKey] = useState(0);
  const timersRef = useRef<number[]>([]);

  const pathway = DENIAL_PATHWAYS[pathwayIdx];
  const zoneData = pathway.zones[activeZone];
  const isBlocked = synapseMode === "blocked";

  const clearCascadeTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  useEffect(() => {
    return () => clearCascadeTimers();
  }, []);

  // Fire a real sequential causal impulse down the entire neuron
  const handleFireImpulse = (overrideMode?: SynapseMode, overridePathwayIdx?: number) => {
    clearCascadeTimers();
    const modeToRun = overrideMode ?? synapseMode;
    const activePathway = DENIAL_PATHWAYS[overridePathwayIdx ?? pathwayIdx];

    setIsHyperActive(true);
    setImpulseCount((prev) => prev + 1);
    setPulseKey((k) => k + 1);
    setActiveZone("soma1");
    setVoltage(-55); // Threshold reached at intake

    const t1 = window.setTimeout(() => {
      setActiveZone("axon");
      setVoltage(18);
    }, 380);

    const t2 = window.setTimeout(() => {
      setActiveZone("synapse");
      setVoltage(modeToRun === "blocked" ? -82 : 40); // Hyperpolarization block vs +40mV spike
    }, 820);

    const t3 = window.setTimeout(() => {
      if (modeToRun === "cured") {
        setActiveZone("soma2");
        setVoltage(35);
        setCashRescued((prev) => prev + activePathway.amount);
      } else {
        // Blocked in cleft: impulse dies before reaching post-synaptic cash recovery
        setVoltage(-78);
      }
    }, 1350);

    const t4 = window.setTimeout(() => {
      setVoltage(-70);
      setIsHyperActive(false);
    }, 2200);

    timersRef.current = [t1, t2, t3, t4];
  };

  // Periodic resting membrane fluctuation
  useEffect(() => {
    const interval = window.setInterval(() => {
      if (!isHyperActive) {
        setVoltage((v) => (v === -70 ? -68 : v === -68 ? -71 : -70));
      }
    }, 2400);
    return () => window.clearInterval(interval);
  }, [isHyperActive]);

  // Action Potential SVG Oscilloscope Path (dynamic based on cured vs blocked & firing state)
  const oscPath = isBlocked
    ? isHyperActive
      ? "M 0 34 L 46 34 L 64 26 L 82 32 L 106 46 L 138 42 L 240 36"
      : "M 0 34 L 78 34 L 96 42 L 122 38 L 240 35"
    : isHyperActive
    ? "M 0 34 L 42 34 L 58 26 L 76 6 L 96 44 L 116 32 L 146 34 L 240 34"
    : "M 0 34 L 68 34 L 84 26 L 100 10 L 118 41 L 136 33 L 240 34";

  return (
    <div
      className="relative w-full rounded-2xl bg-[#040B28] border border-[#1E3468]/60 hover:border-[#35E8FF]/50 shadow-[0_20px_50px_rgba(0,0,0,0.8)] overflow-hidden font-sans select-none transition-all group"
    >
      {/* Unified Cosmic Indigo Nebula + Constellation Canvas */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_35%_45%,rgba(12,33,99,0.75)_0%,rgba(6,17,61,0.92)_48%,rgba(4,11,40,1)_100%)] pointer-events-none" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-[#35E8FF]/12 via-[#20D9B7]/6 to-transparent pointer-events-none" />

      {/* Top Telemetry Header Bar */}
      <div className="relative z-10 px-4 py-3 bg-[#080E1A]/90 backdrop-blur-md border-b border-[#1E293B] flex flex-wrap items-center justify-between gap-2.5 text-xs font-mono">
        <div className="flex items-center gap-2">
          <div className="relative flex items-center justify-center">
            <span
              className={`w-2.5 h-2.5 rounded-full animate-ping opacity-75 ${
                isBlocked ? "bg-rose-500" : "bg-[#35E8FF]"
              }`}
            />
            <span
              className={`absolute w-2 h-2 rounded-full ${
                isBlocked ? "bg-rose-400" : "bg-[#35E8FF]"
              }`}
            />
          </div>
          <span className="text-white font-bold tracking-wider font-heading">
            NEURAL CAUSAL SYNAPSE
          </span>
          <span className="px-2 py-0.5 rounded-full bg-[#0E1E34] text-[#35E8FF] border border-[#35E8FF]/30 text-[10px] whitespace-nowrap shrink-0">
            SYNAPSE v6.0
          </span>
        </div>

        {/* Center/Right: Mode Toggle + Membrane Potential + Fire Causal Impulse */}
        <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
          {/* Blocked (Manual) vs Cured (DCR Shield) Mode Switcher */}
          <div className="inline-flex items-center p-0.5 rounded-lg bg-[#040810] border border-[#1E293B] text-[10.5px]">
            <button
              type="button"
              onClick={() => {
                setSynapseMode("cured");
                handleFireImpulse("cured");
              }}
              className={`px-2.5 py-1 rounded-md transition-all cursor-pointer flex items-center gap-1 ${
                !isBlocked
                  ? "bg-[#20D9B7]/20 text-[#20D9B7] border border-white/40 font-bold"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              <ShieldCheck className="w-3 h-3" />
              <span>DCR Cure</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setSynapseMode("blocked");
                handleFireImpulse("blocked");
              }}
              className={`px-2.5 py-1 rounded-md transition-all cursor-pointer flex items-center gap-1 ${
                isBlocked
                  ? "bg-rose-500/20 text-rose-400 border border-rose-500/40 font-bold"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              <Ban className="w-3 h-3" />
              <span>Manual Blocked</span>
            </button>
          </div>

          <div className="hidden xl:flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#040810] border border-[#1E293B] text-[11px]">
            <Activity className="w-3.5 h-3.5 text-[#20D9B7]" />
            <span className="text-slate-400">Potential:</span>
            <span
              className={`font-bold font-mono tabular-nums ${
                voltage > 0
                  ? "text-amber-400 animate-pulse"
                  : voltage < -75
                  ? "text-rose-400"
                  : "text-[#20D9B7]"
              }`}
            >
              {voltage > 0
                ? `+${voltage}mV (FIRED)`
                : voltage < -75
                ? `${voltage}mV (BLOCKED)`
                : `${voltage}mV (RESTING)`}
            </span>
          </div>

          <button
            type="button"
            onClick={() => handleFireImpulse()}
            className="px-3.5 py-1.5 rounded-lg bg-gradient-to-r from-[#20D9B7] to-[#35E8FF] hover:brightness-110 text-[#070B13] font-bold text-xs flex items-center gap-1.5 shadow-[0_0_16px_rgba(53,232,255,0.4)] hover:shadow-[0_0_24px_rgba(53,232,255,0.65)] transition-all transform active:scale-95 cursor-pointer"
          >
            <Zap className="w-3.5 h-3.5 fill-current" />
            <span>Fire Causal Impulse</span>
          </button>
        </div>
      </div>

      {/* Real US RCM Denial Pathway Selector Strip */}
      <div className="relative z-10 px-4 py-2.5 bg-[#060D21]/85 border-b border-[#1E3468]/50 flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[10px] uppercase tracking-wider text-slate-400 mr-1 hidden sm:inline">
            Denial Pathway:
          </span>
          {DENIAL_PATHWAYS.map((p, idx) => {
            const active = idx === pathwayIdx;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => {
                  setPathwayIdx(idx);
                  handleFireImpulse(synapseMode, idx);
                }}
                className={`px-2.5 py-1 rounded-lg border text-[11px] transition-all cursor-pointer flex items-center gap-1.5 ${
                  active
                    ? "bg-[#102447] border-[#35E8FF]/60 text-white font-bold shadow-[0_0_12px_rgba(53,232,255,0.22)]"
                    : "bg-[#081229]/70 border-[#1E293B] text-slate-400 hover:text-white hover:border-[#35E8FF]/35"
                }`}
              >
                <span className={active ? "text-[#20D9B7]" : "text-rose-400"}>
                  {p.code}
                </span>
                <span className="hidden sm:inline text-slate-300">{p.shortName}</span>
                <span className="text-[10px] text-emerald-400 font-semibold">
                  {p.amountLabel}
                </span>
              </button>
            );
          })}
        </div>

        <span className="text-[10.5px] text-slate-300 hidden lg:inline">
          <span className="text-[#35E8FF]">{pathway.payer}</span> · {pathway.cpt}
        </span>
      </div>

      {/* Main Visualizer Stage: Two Columns */}
      <div className="relative grid grid-cols-1 md:grid-cols-12 gap-0 items-stretch">
        {/* Left / Center Visual: Iconic Cosmic-Indigo Biological Neuron with Clinical Mapping */}
        <div className="relative md:col-span-6 lg:col-span-7 bg-transparent flex items-center justify-center p-3 sm:p-5 overflow-hidden min-h-[480px] sm:min-h-[560px]">
          {/* Subtle matching constellation line network extending left & right of neuron */}
          <svg
            className="absolute inset-0 w-full h-full pointer-events-none opacity-45"
            viewBox="0 0 700 580"
            preserveAspectRatio="xMidYMid slice"
          >
            <g stroke="#1D3A7A" strokeWidth="1" fill="none">
              <polyline points="40,70 130,115 95,215 35,280 120,390 60,500" />
              <polyline points="130,115 215,85 245,190 95,215" />
              <polyline points="120,390 215,345 250,455 155,525 60,500" />
              <polyline points="475,75 565,125 655,70" />
              <polyline points="565,125 615,245 510,295 455,195" />
              <polyline points="510,295 620,395 545,510 450,445" />
            </g>
            {[
              { x: 130, y: 115, c: "#35E8FF" },
              { x: 95, y: 215, c: "#F43F5E" },
              { x: 120, y: 390, c: "#20D9B7" },
              { x: 565, y: 125, c: "#35E8FF" },
              { x: 615, y: 245, c: "#F59E0B" },
              { x: 545, y: 510, c: "#A855F7" },
            ].map((pt, i) => (
              <circle key={i} cx={pt.x} cy={pt.y} r="2.2" fill={pt.c} opacity="0.75" />
            ))}
          </svg>

          {/* Subtle cosmic indigo grid */}
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#112456_1px,transparent_1px),linear-gradient(to_bottom,#112456_1px,transparent_1px)] bg-[size:2.5rem_2.5rem] opacity-20 pointer-events-none" />

          {/* Top-Left Clinical Biology Metaphor Key */}
          <div className="pointer-events-none absolute top-3 left-3 z-20 px-2.5 py-1.5 rounded-lg bg-[#050C24]/85 backdrop-blur-md border border-[#1E3468]/70 text-[10px] font-mono text-slate-300">
            <span className={isBlocked ? "text-rose-400 font-bold" : "text-[#20D9B7] font-bold"}>
              {isBlocked ? "● CLEFT INHIBITED (MANUAL)" : "● SYNAPSE BRIDGED (DCR SHIELD)"}
            </span>
          </div>

          {/* Bottom Outcome Banner on Canvas */}
          <div className="pointer-events-none absolute bottom-3 inset-x-3 z-20 px-3 py-2 rounded-xl bg-[#050C24]/90 backdrop-blur-md border border-[#1E3468]/70 flex items-center justify-between gap-2 text-[11px] font-mono">
            <span className={isBlocked ? "text-rose-300" : "text-[#20D9B7]"}>
              {isBlocked ? pathway.blockedOutcome : pathway.curedOutcome}
            </span>
          </div>

          {/* Seamless Neural Synapse Stage */}
          <div className="relative w-full max-w-[390px] aspect-[9/16] max-h-[530px] flex items-center justify-center">
            {/* Feathered 4-Sided Blend Wrapper (Eliminates Any Rectangular Image Seam) */}
            <div
              className="absolute inset-0 pointer-events-none mix-blend-lighten"
              style={{
                WebkitMaskImage:
                  "linear-gradient(to right, transparent 0%, #000 20%, #000 80%, transparent 100%), linear-gradient(to bottom, transparent 0%, #000 12%, #000 88%, transparent 100%)",
                WebkitMaskComposite: "source-in",
                maskImage:
                  "linear-gradient(to right, transparent 0%, #000 20%, #000 80%, transparent 100%), linear-gradient(to bottom, transparent 0%, #000 12%, #000 88%, transparent 100%)",
                maskComposite: "intersect",
              }}
            >
              <Image
                src="/images/neural-synapse.jpg"
                alt="Denial Control Room Neural Causal Synapse"
                fill
                priority
                className={`object-contain filter contrast-110 saturate-125 transition-all duration-500 ${
                  isBlocked
                    ? "hue-rotate-[-22deg] brightness-95"
                    : isHyperActive
                    ? "brightness-125 contrast-125 scale-[1.02]"
                    : "brightness-100"
                }`}
              />
            </div>

            {/* SVG Interactive Overlay for Action Potentials */}
            <svg
              className="absolute inset-0 w-full h-full pointer-events-none"
              viewBox="0 0 100 178"
              preserveAspectRatio="xMidYMid meet"
            >
              <defs>
                <filter id="neonBlur" x="-30%" y="-30%" width="160%" height="160%">
                  <feGaussianBlur stdDeviation="1.5" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>

              {/* Upper Axon Action Potential Wave */}
              <motion.circle
                r="2.2"
                fill={isBlocked ? "#F43F5E" : "#35E8FF"}
                filter="url(#neonBlur)"
                animate={{
                  cx: [50, 52, 56, 67],
                  cy: [44, 56, 66, 92],
                  opacity: [0, 1, 1, 0.2],
                  r: [1.8, 2.6, 2.8, 1.5],
                }}
                transition={{
                  duration: isHyperActive ? 0.85 : 2.3,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
              />

              {/* Secondary trailing photon */}
              <motion.circle
                r="1.4"
                fill={isBlocked ? "#F59E0B" : "#20D9B7"}
                filter="url(#neonBlur)"
                animate={{
                  cx: [50, 52, 56, 67],
                  cy: [44, 56, 66, 92],
                  opacity: [0, 0.8, 0.8, 0],
                }}
                transition={{
                  duration: isHyperActive ? 0.85 : 2.3,
                  delay: isHyperActive ? 0.15 : 0.4,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
              />

              {/* Lower Axon Impulse Wave — ONLY fires when CURED (blocked stops at the cleft!) */}
              {!isBlocked && (
                <motion.circle
                  r="2.1"
                  fill="#20D9B7"
                  filter="url(#neonBlur)"
                  animate={{
                    cx: [68, 68, 66, 50],
                    cy: [120, 135, 148, 168],
                    opacity: [0, 1, 1, 0.2],
                  }}
                  transition={{
                    duration: isHyperActive ? 0.95 : 2.5,
                    delay: isHyperActive ? 0.4 : 1.1,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                />
              )}
            </svg>

            {/* Pulsing Synaptic Cleft Shockwave & Evidence Vesicles */}
            <div className="absolute top-[51.8%] left-[67.5%] -translate-x-1/2 -translate-y-1/2 pointer-events-none">
              <motion.div
                key={`shockwave-${pulseKey}-${synapseMode}`}
                animate={{
                  scale: [1, isHyperActive ? 2.8 : 1.9, isHyperActive ? 3.5 : 2.4],
                  opacity: [0.9, 0.4, 0],
                }}
                transition={{
                  duration: isHyperActive ? 0.9 : 2.2,
                  repeat: Infinity,
                  ease: "easeOut",
                }}
                className={`w-12 h-12 rounded-full border ${
                  isBlocked
                    ? "border-rose-500/90 shadow-[0_0_24px_rgba(244,63,94,0.75)]"
                    : "border-amber-400/80 shadow-[0_0_20px_rgba(245,158,11,0.6)]"
                }`}
              />

              <motion.div
                animate={{
                  scale: [0.8, 1.8, 2.5],
                  opacity: [0.7, 0.3, 0],
                }}
                transition={{
                  duration: isHyperActive ? 0.9 : 2.2,
                  delay: isHyperActive ? 0.2 : 0.6,
                  repeat: Infinity,
                  ease: "easeOut",
                }}
                className={`absolute inset-0 w-12 h-12 rounded-full border ${
                  isBlocked
                    ? "border-rose-400/60 shadow-[0_0_15px_rgba(244,63,94,0.5)]"
                    : "border-[#35E8FF]/60 shadow-[0_0_15px_rgba(53,232,255,0.5)]"
                }`}
              />

              {/* Clinical Evidence Vesicles Crossing Cleft (Only when DCR Shield is Active) */}
              {!isBlocked &&
                [0, 1, 2, 3, 4, 5].map((idx) => {
                  const angle = 0.8 + (idx / 6) * 1.5;
                  const dist = isHyperActive ? 28 : 18;
                  return (
                    <motion.div
                      key={`vesicle-${idx}`}
                      animate={{
                        x: [0, Math.cos(angle) * dist],
                        y: [0, Math.sin(angle) * dist],
                        opacity: [0, 1, 0],
                        scale: [0.5, 1.15, 0.3],
                      }}
                      transition={{
                        duration: isHyperActive ? 0.7 : 1.6,
                        delay: idx * 0.2,
                        repeat: Infinity,
                        ease: "easeOut",
                      }}
                      className="absolute top-1/2 left-1/2 w-2 h-2 -ml-1 -mt-1 rounded-full bg-gradient-to-r from-amber-300 to-[#20D9B7] shadow-[0_0_8px_rgba(255,255,255,0.45)]"
                    />
                  );
                })}
            </div>

            {/* 4 Interactive Anatomical RCM Pins with Always-Visible Clinical Labels */}
            {/* 1. Pre-Synaptic Soma */}
            <button
              type="button"
              onClick={() => setActiveZone("soma1")}
              className={`absolute top-[24.5%] left-[50%] -translate-x-1/2 -translate-y-1/2 p-1 rounded-full transition-all z-20 cursor-pointer ${
                activeZone === "soma1" ? "scale-115" : "hover:scale-105"
              }`}
            >
              <span className="relative flex h-5 w-5 items-center justify-center">
                <span
                  className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${
                    activeZone === "soma1" ? "bg-[#35E8FF]" : "bg-purple-400"
                  }`}
                />
                <span
                  className={`relative inline-flex rounded-full h-3 w-3 border-2 border-white ${
                    activeZone === "soma1"
                      ? "bg-[#35E8FF] shadow-[0_0_12px_#35E8FF]"
                      : "bg-purple-500"
                  }`}
                />
              </span>
              <span
                className={`absolute right-6 top-1/2 -translate-y-1/2 whitespace-nowrap px-2 py-0.5 rounded-md border text-[9px] font-mono transition-all ${
                  activeZone === "soma1"
                    ? "bg-[#091A36]/95 border-[#35E8FF]/70 text-[#35E8FF] font-bold shadow-[0_0_14px_rgba(53,232,255,0.3)]"
                    : "bg-[#040A1E]/85 border-purple-500/35 text-slate-300"
                }`}
              >
                01 EHR INTAKE
              </span>
            </button>

            {/* 2. Myelinated Axon */}
            <button
              type="button"
              onClick={() => setActiveZone("axon")}
              className={`absolute top-[38%] left-[57%] -translate-x-1/2 -translate-y-1/2 p-1 rounded-full transition-all z-20 cursor-pointer ${
                activeZone === "axon" ? "scale-115" : "hover:scale-105"
              }`}
            >
              <span className="relative flex h-5 w-5 items-center justify-center">
                <span
                  className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${
                    activeZone === "axon" ? "bg-[#20D9B7]" : "bg-cyan-400"
                  }`}
                />
                <span
                  className={`relative inline-flex rounded-full h-3 w-3 border-2 border-white ${
                    activeZone === "axon"
                      ? "bg-[#20D9B7] shadow-[0_0_12px_rgba(255,255,255,0.45)]"
                      : "bg-cyan-500"
                  }`}
                />
              </span>
              <span
                className={`absolute left-6 top-1/2 -translate-y-1/2 whitespace-nowrap px-2 py-0.5 rounded-md border text-[9px] font-mono transition-all ${
                  activeZone === "axon"
                    ? "bg-[#091A36]/95 border-white/70 text-[#20D9B7] font-bold shadow-[0_0_14px_rgba(255,255,255,0.3)]"
                    : "bg-[#040A1E]/85 border-cyan-500/35 text-slate-300"
                }`}
              >
                02 837P SCRUB
              </span>
            </button>

            {/* 3. Causal Synaptic Cleft */}
            <button
              type="button"
              onClick={() => setActiveZone("synapse")}
              className={`absolute top-[52%] left-[67.5%] -translate-x-1/2 -translate-y-1/2 p-1 rounded-full transition-all z-20 cursor-pointer ${
                activeZone === "synapse" ? "scale-115" : "hover:scale-105"
              }`}
            >
              <span className="relative flex h-6 w-6 items-center justify-center">
                <span
                  className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${
                    isBlocked ? "bg-rose-500" : "bg-amber-400"
                  }`}
                />
                <span
                  className={`relative inline-flex rounded-full h-3.5 w-3.5 border-2 border-white ${
                    isBlocked
                      ? "bg-rose-500 shadow-[0_0_15px_#F43F5E]"
                      : "bg-amber-400 shadow-[0_0_15px_#F59E0B]"
                  }`}
                />
              </span>
              <span
                className={`absolute right-7 top-1/2 -translate-y-1/2 whitespace-nowrap px-2 py-0.5 rounded-md border text-[9px] font-mono transition-all ${
                  isBlocked
                    ? "bg-rose-950/90 border-rose-500/70 text-rose-300 font-bold"
                    : activeZone === "synapse"
                    ? "bg-[#1A1405]/95 border-amber-400/75 text-amber-300 font-bold shadow-[0_0_14px_rgba(245,158,11,0.3)]"
                    : "bg-[#040A1E]/85 border-amber-400/40 text-amber-200"
                }`}
              >
                03 {pathway.code} CLEFT
              </span>
            </button>

            {/* 4. Post-Synaptic Recovery Center */}
            <button
              type="button"
              onClick={() => setActiveZone("soma2")}
              className={`absolute top-[67%] left-[68%] -translate-x-1/2 -translate-y-1/2 p-1 rounded-full transition-all z-20 cursor-pointer ${
                activeZone === "soma2" ? "scale-115" : "hover:scale-105"
              }`}
            >
              <span className="relative flex h-5 w-5 items-center justify-center">
                <span
                  className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${
                    isBlocked
                      ? "bg-slate-600"
                      : activeZone === "soma2"
                      ? "bg-[#20D9B7]"
                      : "bg-teal-400"
                  }`}
                />
                <span
                  className={`relative inline-flex rounded-full h-3 w-3 border-2 border-white ${
                    isBlocked
                      ? "bg-slate-600"
                      : activeZone === "soma2"
                      ? "bg-[#20D9B7] shadow-[0_0_12px_rgba(255,255,255,0.45)]"
                      : "bg-teal-500"
                  }`}
                />
              </span>
              <span
                className={`absolute right-6 top-1/2 -translate-y-1/2 whitespace-nowrap px-2 py-0.5 rounded-md border text-[9px] font-mono transition-all ${
                  isBlocked
                    ? "bg-[#040A1E]/85 border-slate-700 text-slate-500 line-through"
                    : activeZone === "soma2"
                    ? "bg-[#061D1E]/95 border-white/70 text-[#20D9B7] font-bold shadow-[0_0_14px_rgba(255,255,255,0.3)]"
                    : "bg-[#040A1E]/85 border-teal-500/40 text-teal-300"
                }`}
              >
                04 {pathway.amountLabel} CURED
              </span>
            </button>
          </div>
        </div>

        {/* Right Column: Deep RCM Causal Telemetry & Live Oscilloscope Panel */}
        <div className="relative z-10 md:col-span-6 lg:col-span-5 p-4 sm:p-5 bg-[#050C2A]/82 backdrop-blur-md border-t md:border-t-0 md:border-l border-[#1E3468]/50 flex flex-col justify-between gap-3.5">
          <div className="space-y-3.5">
            {/* 4-Stage Anatomical RCM Node Selector */}
            <div>
              <div className="text-[10px] font-mono text-slate-400 uppercase tracking-wider mb-2 flex items-center justify-between">
                <span>Anatomical RCM Signal Path</span>
                <span className="text-[#35E8FF] flex items-center gap-1">
                  <Sparkles className="w-3 h-3" />
                  Step {zoneData.stepNum} / 04
                </span>
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {ZONE_ORDER.map((zKey) => {
                  const z = pathway.zones[zKey];
                  const isSelected = activeZone === zKey;
                  const dimmed = isBlocked && zKey === "soma2";
                  return (
                    <button
                      key={zKey}
                      type="button"
                      onClick={() => setActiveZone(zKey)}
                      className={`px-2.5 py-1.5 rounded-lg text-left text-[11px] font-mono transition-all flex items-center justify-between gap-1.5 cursor-pointer ${
                        isSelected
                          ? "bg-[#0E1E34] text-[#35E8FF] border border-[#35E8FF]/60 shadow-[0_0_12px_rgba(53,232,255,0.22)] font-bold"
                          : dimmed
                          ? "bg-[#070C1B] text-slate-500 border border-[#1E293B]/60"
                          : "bg-[#0A1020] text-slate-300 border border-[#1E293B] hover:text-white hover:border-slate-700"
                      }`}
                    >
                      <span className="truncate">
                        {z.stepNum}. {z.shortLabel}
                      </span>
                      {isSelected && (
                        <span className="w-1.5 h-1.5 rounded-full bg-[#35E8FF] shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Active Clinical Telemetry Card */}
            <AnimatePresence mode="wait">
              <motion.div
                key={`${pathway.id}-${activeZone}-${synapseMode}`}
                initial={{ opacity: 0.92, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0.9, y: -4 }}
                transition={{ duration: 0.18 }}
                className="p-3.5 sm:p-4 rounded-xl bg-[#091224] border border-[#1E293B] space-y-2.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="px-2 py-0.5 rounded bg-[#35E8FF]/10 border border-[#35E8FF]/30 text-[#35E8FF] text-[10px] font-mono font-bold">
                    {zoneData.badge}
                  </span>
                  <span
                    className={`text-xs font-mono font-bold ${
                      isBlocked && activeZone === "soma2"
                        ? "text-rose-400"
                        : "text-[#20D9B7]"
                    }`}
                  >
                    {isBlocked && activeZone === "soma2"
                      ? "$0 Paid (Blocked)"
                      : zoneData.metric}
                  </span>
                </div>

                <div>
                  <h4 className="text-sm sm:text-base font-heading font-medium text-white">
                    {zoneData.title}
                  </h4>
                  <p className="text-[11px] text-[#35E8FF]/85 font-mono mt-0.5">
                    {zoneData.bioBridge}
                  </p>
                </div>

                <p className="text-xs text-slate-300 font-sans leading-relaxed">
                  {zoneData.description}
                </p>

                {/* Live X12 / FHIR Before -> After Signal Transformation */}
                <div className="p-2.5 rounded-lg bg-[#050A14] border border-[#1E293B] space-y-1.5 font-mono text-[10.5px]">
                  <div className="flex items-center justify-between text-slate-400">
                    <span className="flex items-center gap-1">
                      <FileCode2 className="w-3 h-3 text-[#35E8FF]" />
                      <span>X12 / FHIR Signal Mutation</span>
                    </span>
                    <span className="text-amber-400">{pathway.code}</span>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5 text-[10.5px]">
                    <span className="px-1.5 py-0.5 rounded bg-rose-500/10 border border-rose-500/25 text-rose-300">
                      {zoneData.x12Before}
                    </span>
                    <ArrowRight className="w-3 h-3 text-slate-500 shrink-0" />
                    <span
                      className={`px-1.5 py-0.5 rounded border ${
                        isBlocked
                          ? "bg-rose-500/15 border-rose-500/35 text-rose-300"
                          : "bg-[#20D9B7]/12 border-white/35 text-[#20D9B7]"
                      }`}
                    >
                      {isBlocked ? "BLOCKED · WRITE-OFF" : zoneData.x12After}
                    </span>
                  </div>
                </div>

                {/* Upstream Hard-Stop Takeaway */}
                <div className="flex items-start gap-2 text-[11px] text-slate-300 pt-0.5">
                  {isBlocked ? (
                    <ShieldAlert className="w-3.5 h-3.5 text-rose-400 shrink-0 mt-0.5" />
                  ) : (
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#20D9B7] shrink-0 mt-0.5" />
                  )}
                  <span className="leading-snug">
                    <strong className="text-white font-semibold">
                      {isBlocked ? "Manual Failure Mode: " : "Upstream Hard-Stop: "}
                    </strong>
                    {isBlocked
                      ? "Without automated pre-drop checks, the denial dies at the payer cleft and enters a 47-day rework queue."
                      : zoneData.hardStop}
                  </span>
                </div>
              </motion.div>
            </AnimatePresence>

            {/* Real-Time Action Potential Oscilloscope (-70mV -> +40mV) */}
            <div className="p-3 rounded-xl bg-[#070E1E] border border-[#1E293B] space-y-1.5">
              <div className="flex items-center justify-between text-[10px] font-mono">
                <span className="text-slate-400 uppercase tracking-wider">
                  Action Potential Trace (mV)
                </span>
                <span className={isBlocked ? "text-rose-400 font-bold" : "text-[#20D9B7] font-bold"}>
                  {isBlocked ? "INHIBITORY DIP (-82mV)" : "EXCITATORY SPIKE (+40mV)"}
                </span>
              </div>
              <div className="relative">
                <span className="pointer-events-none absolute left-0 top-[20px] text-[8.5px] font-mono text-amber-400/70">
                  -55mV THRESHOLD
                </span>
                <svg
                  viewBox="0 0 240 50"
                  preserveAspectRatio="none"
                  className="w-full h-12 overflow-visible"
                  aria-hidden="true"
                >
                  {/* -55mV Firing Threshold Dashed Line */}
                  <line
                    x1="0"
                    y1="26"
                    x2="240"
                    y2="26"
                    stroke="rgba(245, 158, 11, 0.32)"
                    strokeDasharray="3 4"
                    vectorEffect="non-scaling-stroke"
                  />
                  <path
                    d={oscPath}
                    fill="none"
                    stroke={isBlocked ? "#F43F5E" : "#20D9B7"}
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    vectorEffect="non-scaling-stroke"
                  />
                </svg>
              </div>
            </div>

            {/* Live Synaptic Performance Specs */}
            <div className="grid grid-cols-3 gap-2 text-xs font-mono">
              <div className="p-2.5 rounded-lg bg-[#0A1122] border border-[#1E293B]">
                <div className="text-[9.5px] text-slate-400">Impulses</div>
                <div className="text-sm font-bold text-white mt-0.5 tabular-nums flex items-center gap-1">
                  <Flame className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                  <span>{impulseCount.toLocaleString()}</span>
                </div>
              </div>
              <div className="p-2.5 rounded-lg bg-[#0A1122] border border-[#1E293B]">
                <div className="text-[9.5px] text-slate-400">Cash Rescued</div>
                <div className="text-sm font-bold text-[#20D9B7] mt-0.5 tabular-nums flex items-center gap-0.5">
                  <DollarSign className="w-3 h-3 shrink-0" />
                  <span>{cashRescued.toLocaleString()}</span>
                </div>
              </div>
              <div className="p-2.5 rounded-lg bg-[#0A1122] border border-[#1E293B]">
                <div className="text-[9.5px] text-slate-400">Precision</div>
                <div className="text-sm font-bold text-[#35E8FF] mt-0.5 tabular-nums flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#20D9B7] shrink-0" />
                  <span>99.2%</span>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Footnote */}
          <div className="pt-2.5 border-t border-[#1E293B] flex items-center justify-between text-[10.5px] font-mono text-slate-400">
            <span className="flex items-center gap-1">
              <Cpu className="w-3 h-3 text-[#35E8FF]" />
              <span>Deterministic Causal Neuro-RCM</span>
            </span>
            <span className="text-[#20D9B7] font-semibold flex items-center gap-1">
              <CheckCircle2 className="w-3 h-3" />
              Zero-Retention
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
