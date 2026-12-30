"use client";

import React, { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { SaasBorderBeam, SaasGlowCard, SaasReveal } from "@/components/ui/saas-motion";
import {
  Rocket,
  CheckCircle2,
  Copy,
  Check,
  Calendar,
  ShieldCheck,
  Clock,
  Cpu,
  Layers,
  Sparkles,
} from "lucide-react";

const ROLLOUT_WEEKS = [
  {
    week: "WEEK 01",
    title: "Read-Only SFTP / 835 Historical Audit",
    itHours: "< 2 hrs IT",
    detail:
      "Ingest 90 days of de-identified 835 ERAs + 837P batches via mTLS SFTP. Deliver Executive Denial Leakage & PLB Offset Baseline Brief.",
    accent: "#67E3F9",
  },
  {
    week: "WEEK 02",
    title: "Shadow-Mode 6-Gate Pre-Flight Scrub",
    itHours: "Zero EHR Disruption",
    detail:
      "Run AEGIS & VERA in parallel shadow mode against live outbound claims — prove prevented CO-197, CO-50 & CO-97 dollars before blocking a single claim.",
    accent: "#34E8B8",
  },
  {
    week: "WEEK 03",
    title: "2FA Supervisor Queue & Auto-Appeals",
    itHours: "1-Hr Team Training",
    detail:
      "Activate yield-ranked Priority Queue + PavON statutory appeal synthesis with cryptographic 2FA sign-off across billing specialists.",
    accent: "#B8A8FF",
  },
  {
    week: "WEEK 04",
    title: "Closed-Loop EHR Rules & CFO Yield Sign-Off",
    itHours: "Measurable ROI Proof",
    detail:
      "Deploy upstream scheduling & auth hard-stops into EHR workqueues and present CFO auditable 30-day cash recovery & A/R velocity delta.",
    accent: "#F2C97D",
  },
];

const EHRS = [
  { id: "Multi-EHR (BPO)", connector: "Unified SFTP/API Hub across Client Epic, athenahealth, eCW & NextGen" },
  { id: "Epic", connector: "Epic FHIR R4 + Resolute/Cadence SFTP Workqueue Adapter" },
  { id: "Oracle Health", connector: "Millennium Patient Accounting HL7 + EDI 835/837 Pipe" },
  { id: "athenahealth", connector: "athenaCollector REST API + 276/277/278 Webhook Sync" },
  { id: "MEDITECH", connector: "Expanse FHIR R4 + Clearinghouse 837P Pre-Flight Tap" },
  { id: "eClinicalWorks", connector: "eCW PM Batch 837P/835 SFTP + Availity Gateway" },
  { id: "NextGen", connector: "NextGen Enterprise PM Task API + Waystar ERA Stream" },
] as const;

const VOLUMES = [
  { id: "small", label: "< 15K / mo", claims: 12000, tier: "Clinic Growth ($1,490/mo)", recoveryLow: 185, recoveryHigh: 320 },
  { id: "mid", label: "15K – 75K / mo", claims: 45000, tier: "Health System OS ($4,900/mo)", recoveryLow: 640, recoveryHigh: 1180 },
  { id: "large", label: "75K – 250K / mo", claims: 150000, tier: "Health System OS ($4,900/mo)", recoveryLow: 1950, recoveryHigh: 3600 },
  { id: "enterprise", label: "250K+ / mo", claims: 350000, tier: "Clearinghouse API (Custom Enclave)", recoveryLow: 4200, recoveryHigh: 7800 },
] as const;

function fmtK(k: number): string {
  return k >= 1000 ? `$${(k / 1000).toFixed(2).replace(/\.00$/, "")}M` : `$${k}K`;
}

const PAINS = [
  {
    id: "auth",
    label: "CO-197 Prior Auth & Scheduling Gaps",
    agents: "VERA (278) + AEGIS (Gate 2) + CMS-0057-F Clock",
    kpiTarget: "Cut CO-197 denials by 68–84% within 45 days",
  },
  {
    id: "bots",
    label: "CO-50 Medical Necessity & Payer Bots",
    agents: "Payer Defense + LCD/NCD Appeal Drafting",
    kpiTarget: "Target faster policy-backed appeal drafting and consistent citations",
  },
  {
    id: "downcoding",
    label: "Silent CO-45 Downcoding & PLB Offsets",
    agents: "Fee-Schedule Audit + Multi-Claim 835 Batch Review",
    kpiTarget: "Flag underpayment variance against uploaded fee schedules and PLB adjustments",
  },
  {
    id: "scrub",
    label: "CO-16 / CO-97 Front-End Coding & Modifiers",
    agents: "6-Gate 837P Scrubber (NPI, FY2026 ICD-10, NCCI Modifiers)",
    kpiTarget: "Catch preventable formatting, auth, and coding errors before submission",
  },
  {
    id: "ar",
    label: "60+ Day Aged A/R & Staff Burnout",
    agents: "Prioritized Denial Queue + Executive PDF/CSV Worklists",
    kpiTarget: "Focus analyst time on higher-dollar, recoverable denials first",
  },
] as const;

export function ClientPilotSection() {
  const [selectedEhr, setSelectedEhr] = useState<(typeof EHRS)[number]["id"]>("Multi-EHR (BPO)");
  const [selectedVol, setSelectedVol] = useState<(typeof VOLUMES)[number]["id"]>("mid");
  const [selectedPain, setSelectedPain] = useState<(typeof PAINS)[number]["id"]>("auth");
  const [copied, setCopied] = useState(false);

  const ehrInfo = EHRS.find((e) => e.id === selectedEhr) ?? EHRS[0];
  const volInfo = VOLUMES.find((v) => v.id === selectedVol) ?? VOLUMES[1];
  const painInfo = PAINS.find((p) => p.id === selectedPain) ?? PAINS[0];

  const charterText = useMemo(() => {
    return [
      "DENIAL CONTROL ROOM — 14-DAY READ-ONLY PILOT CHARTER",
      `Target EHR / PM Stack: ${ehrInfo.id} (${ehrInfo.connector})`,
      `Monthly Claim Volume: ${volInfo.label}`,
      `Primary Bottleneck: ${painInfo.label}`,
      `Activated AI Agents: ${painInfo.agents}`,
      `Target Outcome: ${painInfo.kpiTarget}`,
      `Modeled 90-Day Cash Recovery Opportunity: ${fmtK(volInfo.recoveryLow)} – ${fmtK(volInfo.recoveryHigh)} (Illustrative)`,
      `Recommended Production Tier: ${volInfo.tier}`,
      "IT Lift Required: < 4 Hours (Read-Only SFTP / De-Identified 835 & 837P Shadow Mode · Zero Core EHR Rewrite)",
      "Governance: HIPAA Safe Harbor Design · Zero-Retention Enclave · 2FA Supervisor Sign-Off Gate",
    ].join("\n");
  }, [ehrInfo, volInfo, painInfo]);

  const handleCopyCharter = () => {
    navigator.clipboard.writeText(charterText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <section
      id="pilot"
      className="scroll-mt-24 py-12 sm:py-14 lg:py-16 bg-[#060A13] border-b border-[#1E293B] relative overflow-hidden"
    >
      <div className="w-full max-w-[1160px] mx-auto px-4 sm:px-6 lg:px-8 relative z-10 space-y-10">
        {/* Section Header */}
        <SaasReveal className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/[0.08] border border-white/35 text-[#34E8B8] text-[11px] font-mono font-semibold uppercase tracking-widest mb-3.5">
              <Rocket className="w-3.5 h-3.5" />
              30-Day Non-Invasive Rollout · Zero IT Backlog
            </div>
            <h2 className="text-[1.85rem] sm:text-4xl lg:text-[2.65rem] font-display font-bold text-[#F2F6FA] tracking-[-0.022em] leading-[1.15] text-balance">
              Live in 30 Days — Not 18 Months.{" "}
              <span className="text-clinical-gradient">Configure Your 14-Day Pilot.</span>
            </h2>
          </div>

          <p className="text-[15px] sm:text-base text-slate-400 font-body leading-[1.68] max-w-[46ch] text-pretty">
            Skip multi-quarter EHR overhauls. Start read-only on historical 835/837 files, validate recoverable cash in shadow mode, and activate closed-loop prevention in four weeks.
          </p>
        </SaasReveal>

        {/* 4-Week Implementation Timeline */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {ROLLOUT_WEEKS.map((step, idx) => (
            <SaasReveal key={step.week} delay={idx * 0.06}>
              <SaasGlowCard className="p-5 h-full flex flex-col justify-between gap-3">
                <div>
                  <div className="flex items-center justify-between text-[10px] font-mono mb-2.5">
                    <span
                      className="px-2 py-0.5 rounded-md font-bold border"
                      style={{
                        color: step.accent,
                        borderColor: `${step.accent}40`,
                        backgroundColor: `${step.accent}14`,
                      }}
                    >
                      {step.week}
                    </span>
                    <span className="text-slate-400">{step.itHours}</span>
                  </div>
                  <h3 className="font-heading font-medium text-base text-[#F2F6FA] leading-snug">
                    {step.title}
                  </h3>
                  <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">
                    {step.detail}
                  </p>
                </div>
                <div className="h-1 w-full rounded-full bg-[#131F36] overflow-hidden mt-1">
                  <motion.div
                    initial={{ width: 0 }}
                    whileInView={{ width: `${(idx + 1) * 25}%` }}
                    viewport={{ once: true, amount: "some" }}
                    transition={{ duration: 0.65, delay: idx * 0.08 }}
                    className="h-full rounded-full"
                    style={{ backgroundColor: step.accent }}
                  />
                </div>
              </SaasGlowCard>
            </SaasReveal>
          ))}
        </div>

        {/* Interactive Client Pilot Scope Builder */}
        <SaasReveal>
          <SaasBorderBeam accent="mint" innerClassName="bg-[#091020] p-5 sm:p-7">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
              {/* Left 7 cols: Client Requirement Pickers */}
              <div className="lg:col-span-7 space-y-5">
                <div>
                  <div className="text-xs font-mono text-[#34E8B8] font-bold uppercase tracking-wider flex items-center gap-1.5">
                    <Layers className="w-3.5 h-3.5" />
                    Interactive Client Scope Configurator
                  </div>
                  <h3 className="text-xl font-heading font-medium text-[#F2F6FA] mt-1">
                    Build Your Custom 14-Day Read-Only Pilot Charter
                  </h3>
                </div>

                {/* 1. EHR Picker */}
                <div className="space-y-2">
                  <label className="text-[11px] font-mono text-slate-400 uppercase tracking-wider block">
                    1. Select Your Core EHR / PM System
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {EHRS.map((e) => (
                      <button
                        key={e.id}
                        type="button"
                        onClick={() => setSelectedEhr(e.id)}
                        className={`tab-bubble-outpush px-3 py-1.5 rounded-full text-xs font-mono font-semibold border transition-all cursor-pointer ${
                          selectedEhr === e.id
                            ? "tab-bubble-active bg-gradient-to-b from-[#5FF5CE] to-[#34E8B8] text-[#070B13] border-white/75"
                            : "bg-[#0B1426] text-slate-300 border-white/15 hover:border-white/45"
                        }`}
                      >
                        {e.id}
                      </button>
                    ))}
                  </div>
                </div>

                {/* 2. Monthly Claim Volume */}
                <div className="space-y-2">
                  <label className="text-[11px] font-mono text-slate-400 uppercase tracking-wider block">
                    2. Monthly Outbound Claim Volume
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {VOLUMES.map((v) => (
                      <button
                        key={v.id}
                        type="button"
                        onClick={() => setSelectedVol(v.id)}
                        className={`tab-bubble-outpush px-3 py-2 rounded-2xl text-xs font-mono font-semibold border transition-all cursor-pointer ${
                          selectedVol === v.id
                            ? "tab-bubble-active bg-gradient-to-b from-[#67E3F9]/25 to-[#34E8B8]/15 text-[#67E3F9] border-[#67E3F9]/65"
                            : "bg-[#0B1426] text-slate-300 border-[#1E293B] hover:border-cyan-400/50"
                        }`}
                      >
                        {v.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* 3. Top Denial Bottleneck */}
                <div className="space-y-2">
                  <label className="text-[11px] font-mono text-slate-400 uppercase tracking-wider block">
                    3. Highest-Priority Revenue Leakage Target
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {PAINS.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => setSelectedPain(p.id)}
                        className={`px-3.5 py-2.5 rounded-xl text-left text-xs border transition-all cursor-pointer ${
                          selectedPain === p.id
                            ? "bg-[#111E36] text-[#F2F6FA] border-white/60 font-semibold shadow-[inset_0_1px_0_rgba(255,255,255,0.28)]"
                            : "bg-[#0B1426] text-slate-400 border-white/15 hover:text-slate-200 hover:border-white/40"
                        }`}
                      >
                        {p.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Right 5 cols: Generated Executive Pilot Charter Output */}
              <div className="lg:col-span-5 rounded-2xl border border-[#1E293B] bg-[#060B15] p-5 space-y-4">
                <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#1E293B]">
                  <span className="text-xs font-mono font-bold text-[#F2F6FA] flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-[#34E8B8]" />
                    Tailored Pilot Charter
                  </span>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#34E8B8]/12 border border-white/30 text-[#34E8B8]">
                    14-Day Proof
                  </span>
                </div>

                <div className="p-3.5 rounded-xl bg-[#0B1426] border border-white/30">
                  <div className="text-[10px] font-mono text-slate-400 uppercase">
                    Modeled 90-Day Cash Unlock ({volInfo.label})
                  </div>
                  <div className="text-2xl sm:text-3xl font-heading font-semibold text-[#34E8B8] mt-0.5 tabular-nums">
                    {fmtK(volInfo.recoveryLow)} – {fmtK(volInfo.recoveryHigh)}
                  </div>
                  <div className="text-[11px] font-mono text-[#67E3F9] mt-1">
                    Recommended Tier: {volInfo.tier}
                  </div>
                </div>

                <div className="space-y-2.5 text-xs">
                  <div className="flex items-start gap-2">
                    <Cpu className="w-4 h-4 text-[#67E3F9] shrink-0 mt-0.5" />
                    <div>
                      <span className="text-slate-400 font-mono text-[10px] block uppercase">
                        Connector Spec
                      </span>
                      <span className="text-slate-200">{ehrInfo.connector}</span>
                    </div>
                  </div>
                  <div className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#34E8B8] shrink-0 mt-0.5" />
                    <div>
                      <span className="text-slate-400 font-mono text-[10px] block uppercase">
                        Activated Agents &amp; KPI Target
                      </span>
                      <span className="text-slate-200 block">{painInfo.agents}</span>
                      <span className="text-[#F2C97D] text-[11px] font-mono">
                        {painInfo.kpiTarget}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-start gap-2">
                    <Clock className="w-4 h-4 text-[#B8A8FF] shrink-0 mt-0.5" />
                    <span className="text-slate-300">
                      <strong className="text-[#F2F6FA]">&lt; 4 hrs IT lift:</strong> Read-only 835/837 SFTP drop · Zero EHR master-file changes during pilot.
                    </span>
                  </div>
                </div>

                <div className="pt-2 flex flex-col sm:flex-row gap-2.5">
                  <button
                    type="button"
                    onClick={() =>
                      window.dispatchEvent(
                        new CustomEvent("dcr:open-audit-modal", {
                          detail: {
                            source: "14-Day Pilot Builder",
                            orgType:
                              selectedEhr === "Multi-EHR (BPO)"
                                ? "Medical Billing Company (RCM BPO)"
                                : "Hospital / Health System",
                            ehr: ehrInfo.id,
                            monthlyVolume: volInfo.label,
                            primaryPain: painInfo.label,
                          },
                        })
                      )
                    }
                    className="flex-1 saas-cta-shimmer px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#34E8B8] to-[#67E3F9] text-[#060B14] font-mono font-bold text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                  >
                    <Calendar className="w-3.5 h-3.5" />
                    <span>Launch Free 835 Pilot</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleCopyCharter}
                    className="px-4 py-2.5 rounded-xl bg-[#101A2F] hover:bg-[#172540] border border-[#1E293B] text-slate-200 font-mono text-xs flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                  >
                    {copied ? (
                      <Check className="w-3.5 h-3.5 text-[#34E8B8]" />
                    ) : (
                      <Copy className="w-3.5 h-3.5 text-[#67E3F9]" />
                    )}
                    <span>{copied ? "Charter Copied" : "Copy Brief"}</span>
                  </button>
                </div>

                <div className="flex items-center gap-1.5 text-[10px] font-mono text-slate-500 pt-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#34E8B8] shrink-0" />
                  <span>Illustrative modeled scope · Zero-PHI synthetic sandbox mode</span>
                </div>
              </div>
            </div>
          </SaasBorderBeam>
        </SaasReveal>
      </div>
    </section>
  );
}
