"use client";

import React, { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { SaasGlowCard, SaasReveal } from "@/components/ui/saas-motion";
import {
  Radar,
  ShieldAlert,
  CheckCircle2,
  AlertTriangle,
  ArrowUpDown,
  Clock,
  Terminal,
  Sparkles,
  Bot,
  Activity,
  DollarSign,
} from "lucide-react";

interface PayerScorecardRow {
  id: string;
  payer: string;
  ediId: string;
  frictionScore: number; // 0-100 (higher = tougher payer)
  initialDenialPct: number;
  overturnWinPct: number;
  payoutLagDays: number;
  cmsClockCompliance: "At Risk" | "Monitored" | "Compliant";
  topTrap: string;
  topCarc: string;
  scenarioMatch: string;
}

const PAYER_SCORECARD: PayerScorecardRow[] = [
  {
    id: "uhc",
    payer: "UnitedHealthcare (Comm / MA)",
    ediId: "87726",
    frictionScore: 91,
    initialDenialPct: 22.4,
    overturnWinPct: 84,
    payoutLagDays: 54,
    cmsClockCompliance: "At Risk",
    topTrap: "Silent E&M 99214 Downcoding + Retro-Auth Retractions",
    topCarc: "CO-197 / CO-50",
    scenarioMatch: "deductible-auth",
  },
  {
    id: "humana",
    payer: "Humana Medicare Advantage",
    ediId: "61101",
    frictionScore: 87,
    initialDenialPct: 19.8,
    overturnWinPct: 86,
    payoutLagDays: 51,
    cmsClockCompliance: "At Risk",
    topTrap: "Automated Post-Acute & Imaging LCD Denials",
    topCarc: "CO-50 / CO-197",
    scenarioMatch: "hmo-referral",
  },
  {
    id: "cigna",
    payer: "Cigna Commercial",
    ediId: "62308",
    frictionScore: 84,
    initialDenialPct: 18.6,
    overturnWinPct: 88,
    payoutLagDays: 46,
    cmsClockCompliance: "Monitored",
    topTrap: "High-Speed Batch PxDx Medical Necessity Denials",
    topCarc: "CO-50 / CO-97",
    scenarioMatch: "terminated-cov",
  },
  {
    id: "aetna",
    payer: "Aetna / CVS Health",
    ediId: "60054",
    frictionScore: 76,
    initialDenialPct: 15.9,
    overturnWinPct: 81,
    payoutLagDays: 42,
    cmsClockCompliance: "Monitored",
    topTrap: "Implant Carve-Out CO-45 & Missing PWK Attachments",
    topCarc: "CO-252 / CO-45",
    scenarioMatch: "deductible-auth",
  },
  {
    id: "bcbs",
    payer: "BlueCross BlueShield (BlueCard)",
    ediId: "00590",
    frictionScore: 71,
    initialDenialPct: 14.2,
    overturnWinPct: 83,
    payoutLagDays: 39,
    cmsClockCompliance: "Compliant",
    topTrap: "Home vs. Host Plan Alpha-Prefix Routing Loops",
    topCarc: "CO-16 / CO-22",
    scenarioMatch: "terminated-cov",
  },
  {
    id: "medicare",
    payer: "Medicare Part B (MAC)",
    ediId: "00882",
    frictionScore: 58,
    initialDenialPct: 10.4,
    overturnWinPct: 79,
    payoutLagDays: 24,
    cmsClockCompliance: "Compliant",
    topTrap: "Strict LCD Conservative PT Dates & ABN GA/GZ Rules",
    topCarc: "CO-50 / PR-204",
    scenarioMatch: "clean-clearance",
  },
];

interface ClearanceScenario {
  id: string;
  label: string;
  shortTag: string;
  patient: string;
  payer: string;
  cpt: string;
  service: string;
  leadTimeHours: number;
  verdict: "BLOCK_SCHEDULING" | "ACTION_REQUIRED" | "CLEARED";
  preventedCarc: string;
  protectedDollars: string;
  eb271Status: string;
  deductibleRemaining: string;
  copay: string;
  auth278Status: string;
  wire271: string;
  wire278: string;
  frontDeskAction: string;
}

const CLEARANCE_SCENARIOS: ClearanceScenario[] = [
  {
    id: "terminated-cov",
    label: "Terminated Coverage + Hidden Secondary (CO-27 Trap)",
    shortTag: "CO-27 Trap",
    patient: "Jenkins, Sarah (DOB 1979-04-12 · Synthetic)",
    payer: "Cigna Commercial (EDI 62308)",
    cpt: "CPT 73721",
    service: "Lower Extremity MRI w/o Contrast",
    leadTimeHours: 72,
    verdict: "BLOCK_SCHEDULING",
    preventedCarc: "CO-27 / PR-27",
    protectedDollars: "$3,450",
    eb271Status: "EB*6 — INACTIVE (Termed 6 days ago)",
    deductibleRemaining: "N/A — Policy Lapsed",
    copay: "N/A",
    auth278Status: "HALTED — Cannot bind 278 to termed ID",
    wire271: "NM1*IL*1*JENKINS*SARAH****MI*CGN88412~\nDTP*346*D8*20261208~\nEB*6**30***23*0~  // Coverage Terminated\nMSG*ALTERNATE ACTIVE COVERAGE DETECTED: BCBS PPO ID# XJP99201~",
    wire278: "STATUS: SUPPRESSED PRE-CHECK-IN · Waiting on updated BCBS member ID capture",
    frontDeskAction:
      "Auto-hold appointment in EHR Registration Workqueue. Capture newly detected BCBS PPO ID (#XJP99201) and re-run 278 prior auth before MRI scan.",
  },
  {
    id: "deductible-auth",
    label: "Unmet $2,450 Deductible + Urgent <48h MRI Auth (CO-197)",
    shortTag: "CO-197 + PR-1",
    patient: "Torres, Michael (DOB 1966-09-18 · Synthetic)",
    payer: "UnitedHealthcare Commercial (EDI 87726)",
    cpt: "CPT 72148",
    service: "Lumbar Spine MRI w/o Contrast",
    leadTimeHours: 32,
    verdict: "ACTION_REQUIRED",
    preventedCarc: "CO-197 / PR-1",
    protectedDollars: "$4,850",
    eb271Status: "EB*1 — ACTIVE IN-NETWORK PPO",
    deductibleRemaining: "$2,450.00 Remaining (Individual)",
    copay: "$75.00 Imaging Copay",
    auth278Status: "HCR*A4 — PENDING (Urgent 72h CMS-0057-F Track)",
    wire271: "NM1*IL*1*TORRES*MICHAEL****MI*UHC449102~\nEB*1**30^73***23~  // Active MRI Benefit\nEB*C*IND*30**29*2450.00~  // Unmet Deductible\nEB*B*IND*73***75.00~  // Specialist/Imaging Copay",
    wire278: "UM*HS*I*2**11:B~  // Urgent Stat Auth\nSV1*HC:72148*4850.00*UN*1~\nHCR*A4*N704~  // Pending Clinical DTR Questionnaire",
    frontDeskAction:
      "Trigger FHIR DTR clinical packet (6-week PT dates + M54.16 radiculopathy) to clear 278 auth before scan; present transparent $2,450 deductible estimate + payment plan upfront.",
  },
  {
    id: "hmo-referral",
    label: "Medicare Advantage HMO Missing PCP Referral (CO-38)",
    shortTag: "CO-38 HMO",
    patient: "Sullivan, Margaret (DOB 1954-11-03 · Synthetic)",
    payer: "Humana Medicare Advantage HMO (EDI 61101)",
    cpt: "CPT 99205",
    service: "New Patient Orthopedic Spine Consult",
    leadTimeHours: 48,
    verdict: "BLOCK_SCHEDULING",
    preventedCarc: "CO-38 / N706",
    protectedDollars: "$1,120",
    eb271Status: "EB*1 — ACTIVE MA HMO (Gatekeeper Plan)",
    deductibleRemaining: "$0.00",
    copay: "$45.00 Specialist Copay",
    auth278Status: "MISSING REF*9F — PCP Electronic Referral Required",
    wire271: "NM1*IL*1*SULLIVAN*MARGARET****MI*HUM77319~\nEB*1**98*HM***~  // HMO Gatekeeper Active\nMSG*SPECIALIST VISIT REQUIRES PCP REFERRAL NUMBER IN LOOP 2300 REF*9F~",
    wire278: "UM*SC*I***11:B~\nHCR*A3*71~  // Denied: Missing PCP Referral Gatekeeper Token",
    frontDeskAction:
      "Auto-fax/FHIR message PCP office requesting electronic referral #REF*9F before check-in; blocks 100% preventable CO-38 specialist denial.",
  },
  {
    id: "clean-clearance",
    label: "100% Clean Financial Clearance · Auto-Approved 278",
    shortTag: "CLEAN PASS",
    patient: "Baker, Thomas (DOB 1958-02-27 · Synthetic)",
    payer: "Medicare Part B MAC (EDI 00882)",
    cpt: "CPT 27447",
    service: "Total Knee Arthroplasty (Approved)",
    leadTimeHours: 168,
    verdict: "CLEARED",
    preventedCarc: "0 Denials Predicted",
    protectedDollars: "$14,200 Cleared",
    eb271Status: "EB*1 — ACTIVE PART A + PART B + MEDIGAP",
    deductibleRemaining: "$0.00 (Met)",
    copay: "$0.00 (Medigap Plan G Secondary Active)",
    auth278Status: "HCR*A1 — CERTIFIED (#AUTH-2026-8841)",
    wire271: "NM1*IL*1*BAKER*THOMAS****MI*MBI994021~\nEB*1**30*MB***~  // Part B Active\nEB*C*IND*30**29*0.00~  // Deductible Met\nEB*R**30***~  // Secondary Medigap Confirmed",
    wire278: "UM*AR*I*1**22:B~\nHCR*A1**AUTH-2026-8841~  // Certified in 84ms\nDTP*472*RD8*20261214-20270314~",
    frontDeskAction:
      "Green light for surgical check-in. Auth #AUTH-2026-8841 auto-stamped into EHR Loop 2300 REF*G1 and secondary Medigap COB verified.",
  },
];

type SortMetric = "frictionScore" | "initialDenialPct" | "overturnWinPct" | "payoutLagDays";

export function PayerClearanceSection() {
  const [sortBy, setSortBy] = useState<SortMetric>("frictionScore");
  const [scenarioId, setScenarioId] = useState<string>(CLEARANCE_SCENARIOS[1].id);
  const [selectedPayerId, setSelectedPayerId] = useState<string>("uhc");

  const sortedPayers = useMemo(() => {
    return [...PAYER_SCORECARD].sort((a, b) => b[sortBy] - a[sortBy]);
  }, [sortBy]);

  const activeScenario =
    CLEARANCE_SCENARIOS.find((s) => s.id === scenarioId) ?? CLEARANCE_SCENARIOS[0];

  const verdictUi =
    activeScenario.verdict === "CLEARED"
      ? {
          badge: "bg-white/10 border-white/[0.14] text-[#34E8B8]",
          label: "CLEARED FOR CHECK-IN",
          icon: CheckCircle2,
        }
      : activeScenario.verdict === "ACTION_REQUIRED"
      ? {
          badge: "bg-[#F2C97D]/15 border-[#F2C97D]/40 text-[#F2C97D]",
          label: "HOLD · AUTH + DEDUCTIBLE ACTION",
          icon: AlertTriangle,
        }
      : {
          badge: "bg-[#FB7D95]/15 border-[#FB7D95]/40 text-[#FB7D95]",
          label: "HARD-STOP · BLOCK SCHEDULING",
          icon: ShieldAlert,
        };

  const VerdictIcon = verdictUi.icon;

  return (
    <section
      id="payer-intelligence"
      className="py-12 sm:py-16 bg-[#070B13] border-b border-[#1E293B] relative overflow-hidden"
    >
      <div className="w-full max-w-[1160px] mx-auto px-4 sm:px-6 lg:px-8 relative z-10 space-y-8">
        {/* Crisp SaaS Header */}
        <SaasReveal className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#F2C97D]/12 border border-[#F2C97D]/30 text-[#F2C97D] text-[11px] font-mono font-semibold uppercase tracking-widest mb-3">
              <Radar className="w-3.5 h-3.5" />
              Front-End Clearance &amp; Payer Intelligence
            </div>
            <h2 className="text-3xl sm:text-4xl lg:text-[2.65rem] font-heading font-medium text-[#F2F6FA] tracking-[-0.012em] leading-[1.16] text-balance">
              Payer Friction Leaderboard &amp;{" "}
              <span className="text-clinical-gradient">Live 270/278 Clearance.</span>
            </h2>
          </div>

          <p className="text-sm text-slate-400 font-body leading-[1.68] max-w-[48ch] text-pretty">
            Benchmark payer denial behavior in real time and intercept terminated policies, unmet deductibles, and missing precerts before the patient checks in.
          </p>
        </SaasReveal>

        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          {/* LEFT (7 cols): Sortable Payer Friction Leaderboard */}
          <SaasReveal className="xl:col-span-7">
            <SaasGlowCard hoverLift={false} className="p-5 sm:p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-3.5 border-b border-[#1E293B]">
                <div>
                  <div className="text-xs font-mono text-[#67E3F9] font-semibold flex items-center gap-1.5">
                    <Activity className="w-3.5 h-3.5" />
                    LIVE PAYER FRICTION SCORECARD
                  </div>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    Click any payer to load its matching front-end 270/278 clearance trap →
                  </p>
                </div>

                {/* Sort Pill Bar */}
                <div className="flex flex-wrap items-center gap-1 font-mono text-[10px]">
                  <span className="text-slate-500 mr-1 inline-flex items-center gap-1">
                    <ArrowUpDown className="w-3 h-3" /> Sort:
                  </span>
                  {(
                    [
                      { id: "frictionScore", label: "Friction" },
                      { id: "initialDenialPct", label: "Denial %" },
                      { id: "overturnWinPct", label: "Win %" },
                      { id: "payoutLagDays", label: "Lag Days" },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setSortBy(opt.id)}
                      className={`tab-bubble-outpush px-2.5 py-1 rounded-full border transition-all cursor-pointer ${
                        sortBy === opt.id
                          ? "tab-bubble-active bg-gradient-to-b from-white/25 to-white/15 border-white/[0.20] text-white font-bold"
                          : "bg-[#0B1220] border-white/15 text-slate-400 hover:text-white hover:border-white/[0.14]"
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2.5">
                {sortedPayers.map((row) => {
                  const isPicked = selectedPayerId === row.id;
                  const barColor =
                    row.frictionScore >= 85
                      ? "from-[#FB7D95] to-[#F2C97D]"
                      : row.frictionScore >= 70
                      ? "from-[#F2C97D] to-[#67E3F9]"
                      : "from-[#34E8B8] to-[#67E3F9]";

                  return (
                    <motion.button
                      key={row.id}
                      layout
                      type="button"
                      onClick={() => {
                        setSelectedPayerId(row.id);
                        setScenarioId(row.scenarioMatch);
                      }}
                      className={`w-full text-left p-3.5 rounded-xl border transition-all cursor-pointer ${
                        isPicked
                          ? "bg-[#111D35] border-white/[0.18] shadow-[0_12px_30px_-10px_rgba(52,232,184,0.18)]"
                          : "bg-[#080E1B] border-white/12 hover:border-white/[0.12]"
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="font-heading font-medium text-sm text-[#F2F6FA] truncate">
                            {row.payer}
                          </span>
                          <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-[#0F192D] border border-[#1E293B] text-slate-400">
                            EDI {row.ediId}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 font-mono text-[10px]">
                          <span
                            className={`px-2 py-0.5 rounded-full border ${
                              row.cmsClockCompliance === "At Risk"
                                ? "bg-[#FB7D95]/12 border-[#FB7D95]/35 text-[#FB7D95]"
                                : row.cmsClockCompliance === "Monitored"
                                ? "bg-[#F2C97D]/12 border-[#F2C97D]/35 text-[#F2C97D]"
                                : "bg-white/10 border-white/[0.12] text-[#34E8B8]"
                            }`}
                          >
                            CMS-0057-F: {row.cmsClockCompliance}
                          </span>
                          <span className="text-[#F2F6FA] font-bold">
                            {row.frictionScore}/100
                          </span>
                        </div>
                      </div>

                      {/* Friction Progress Bar */}
                      <div className="h-1.5 w-full rounded-full bg-[#142038] overflow-hidden mb-2.5">
                        <motion.div
                          initial={{ width: 0 }}
                          whileInView={{ width: `${row.frictionScore}%` }}
                          viewport={{ once: true, amount: "some" }}
                          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
                          className={`h-full rounded-full bg-gradient-to-r ${barColor}`}
                        />
                      </div>

                      <div className="grid grid-cols-3 gap-2 text-[11px] font-mono mb-2">
                        <div>
                          <span className="text-slate-500 block text-[9px] uppercase">Initial Denial</span>
                          <span className="text-[#FB7D95] font-bold">{row.initialDenialPct}%</span>
                        </div>
                        <div>
                          <span className="text-slate-500 block text-[9px] uppercase">Appeal Win</span>
                          <span className="text-[#34E8B8] font-bold">{row.overturnWinPct}%</span>
                        </div>
                        <div>
                          <span className="text-slate-500 block text-[9px] uppercase">Avg Lag</span>
                          <span className="text-[#67E3F9] font-bold">{row.payoutLagDays} Days</span>
                        </div>
                      </div>

                      <div className="text-[11px] text-slate-400 flex items-center justify-between gap-2">
                        <span className="truncate">
                          <span className="text-slate-300 font-medium">Dominant Trap:</span>{" "}
                          {row.topTrap}
                        </span>
                        <span className="font-mono text-[10px] text-[#F2C97D] shrink-0">
                          {row.topCarc}
                        </span>
                      </div>
                    </motion.button>
                  );
                })}
              </div>
            </SaasGlowCard>
          </SaasReveal>

          {/* RIGHT (5 cols): Live 270/271 Eligibility & 278 Prior-Auth Simulator */}
          <SaasReveal delay={0.08} className="xl:col-span-5">
            <SaasGlowCard hoverLift={false} className="p-5 sm:p-6 space-y-4">
              <div className="flex items-center justify-between gap-2 pb-3.5 border-b border-[#1E293B]">
                <div>
                  <div className="text-xs font-mono text-[#34E8B8] font-semibold flex items-center gap-1.5">
                    <Terminal className="w-3.5 h-3.5" />
                    270/271 ELIGIBILITY + 278 AUTH SIMULATOR
                  </div>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    Real-time front-desk clearance check before patient check-in
                  </p>
                </div>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#34E8B8]/12 border border-white/[0.10] text-[#34E8B8]">
                  84ms Wire
                </span>
              </div>

              {/* 4 Scenario Selector Chips */}
              <div className="grid grid-cols-2 gap-2">
                {CLEARANCE_SCENARIOS.map((sc) => {
                  const active = sc.id === activeScenario.id;
                  return (
                    <button
                      key={sc.id}
                      type="button"
                      onClick={() => setScenarioId(sc.id)}
                      className={`px-3 py-2 rounded-xl text-left border text-xs transition-all cursor-pointer ${
                        active
                          ? "bg-[#12203A] border-white/[0.14] text-[#F2F6FA]"
                          : "bg-[#080E1B] border-[#1E293B] text-slate-400 hover:text-slate-200"
                      }`}
                    >
                      <div className="font-mono text-[10px] font-bold text-[#67E3F9]">
                        {sc.shortTag}
                      </div>
                      <div className="text-[11px] font-medium leading-snug line-clamp-2 mt-0.5">
                        {sc.cpt} · {sc.service}
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Animated Verdict & Wire Telemetry */}
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeScenario.id}
                  initial={{ opacity: 0.25, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0.2, y: -6 }}
                  transition={{ duration: 0.2 }}
                  className="space-y-3.5"
                >
                  {/* Verdict Banner */}
                  <div className={`p-3.5 rounded-xl border flex items-center justify-between gap-2 ${verdictUi.badge}`}>
                    <div className="flex items-center gap-2 font-mono text-xs font-bold">
                      <VerdictIcon className="w-4 h-4 shrink-0" />
                      <span>{verdictUi.label}</span>
                    </div>
                    <span className="font-mono text-xs font-bold shrink-0">
                      {activeScenario.protectedDollars}
                    </span>
                  </div>

                  {/* Clearance Metadata Grid */}
                  <div className="grid grid-cols-2 gap-2.5 text-[11px] font-mono">
                    <div className="p-2.5 rounded-xl bg-[#070B13] border border-[#1E293B]">
                      <span className="text-[9px] text-slate-500 uppercase block">271 Coverage</span>
                      <span className="text-slate-200 font-semibold">{activeScenario.eb271Status}</span>
                    </div>
                    <div className="p-2.5 rounded-xl bg-[#070B13] border border-[#1E293B]">
                      <span className="text-[9px] text-slate-500 uppercase block">278 Prior Auth</span>
                      <span className="text-[#67E3F9] font-semibold">{activeScenario.auth278Status}</span>
                    </div>
                    <div className="p-2.5 rounded-xl bg-[#070B13] border border-[#1E293B]">
                      <span className="text-[9px] text-slate-500 uppercase block flex items-center gap-1">
                        <DollarSign className="w-3 h-3 text-[#F2C97D]" /> Deductible / Copay
                      </span>
                      <span className="text-[#F2C97D] font-semibold">
                        {activeScenario.deductibleRemaining}
                      </span>
                    </div>
                    <div className="p-2.5 rounded-xl bg-[#070B13] border border-[#1E293B]">
                      <span className="text-[9px] text-slate-500 uppercase block flex items-center gap-1">
                        <Clock className="w-3 h-3 text-[#B8A8FF]" /> Prevented Risk
                      </span>
                      <span className="text-[#FB7D95] font-bold">{activeScenario.preventedCarc}</span>
                    </div>
                  </div>

                  {/* Live Wire Payload */}
                  <div className="rounded-xl bg-[#050911] border border-[#1E293B] p-3 space-y-2 font-mono text-[10.5px]">
                    <div className="text-[#34E8B8] font-bold uppercase tracking-wider text-[9px]">
                      ANSI X12 271 Eligibility Response
                    </div>
                    <pre className="text-slate-300 whitespace-pre-wrap leading-relaxed overflow-x-auto">
                      {activeScenario.wire271}
                    </pre>
                    <div className="pt-2 border-t border-[#1E293B] text-[#67E3F9] font-bold uppercase tracking-wider text-[9px]">
                      ANSI X12 278 Prior-Auth Status
                    </div>
                    <pre className="text-slate-300 whitespace-pre-wrap leading-relaxed overflow-x-auto">
                      {activeScenario.wire278}
                    </pre>
                  </div>

                  {/* Automated Front-Desk Action */}
                  <div className="p-3.5 rounded-xl bg-[#0B1426] border border-white/[0.10] space-y-2">
                    <div className="flex items-center justify-between text-[10px] font-mono text-[#34E8B8] font-bold uppercase">
                      <span className="flex items-center gap-1">
                        <Sparkles className="w-3 h-3" />
                        Automated Front-Desk Remedy
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          window.dispatchEvent(
                            new CustomEvent("dcr:ask-pavon", {
                              detail: {
                                query: `How should front-desk prevent ${activeScenario.preventedCarc} for ${activeScenario.payer} on ${activeScenario.cpt}?`,
                              },
                            })
                          )
                        }
                        className="inline-flex items-center gap-1 text-[#67E3F9] hover:text-white cursor-pointer"
                      >
                        <Bot className="w-3 h-3" />
                        <span>Ask PavON</span>
                      </button>
                    </div>
                    <p className="text-xs text-slate-200 leading-relaxed">
                      {activeScenario.frontDeskAction}
                    </p>
                  </div>
                </motion.div>
              </AnimatePresence>
            </SaasGlowCard>
          </SaasReveal>
        </div>
      </div>
    </section>
  );
}
