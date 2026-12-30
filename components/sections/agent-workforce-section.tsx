"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { SaasGlowCard, SaasReveal } from "@/components/ui/saas-motion";
import {
  ShieldCheck,
  Swords,
  Radar,
  Bot,
  ArrowUpRight,
  Cpu,
  Clock,
  CheckCircle2,
  Sparkles,
  Users,
} from "lucide-react";

interface RcmAgent {
  id: string;
  codename: string;
  role: string;
  stage: string;
  protocol: string;
  accent: string;
  latency: string;
  capacityBoost: string;
  targetCarcs: string[];
  summary: string;
  humanGuardrail: string;
  liveActionLabel: string;
  targetHash: string;
  workbenchTab?: "preflight" | "bots" | "pavon" | "fhir" | "edi";
  icon: React.ComponentType<{ className?: string }>;
  telemetrySample: string;
}

const AGENT_FLEET: RcmAgent[] = [
  {
    id: "vera",
    codename: "Eligibility",
    role: "Front-End Clearance & Prior Auth",
    stage: "PRE-REGISTRATION",
    protocol: "X12 270/271 · 278 · FHIR",
    accent: "#F2C97D",
    latency: "Pre-Visit Check",
    capacityBoost: "Fewer Intake Errors",
    targetCarcs: ["CO-27", "CO-38", "PR-1", "CO-22"],
    summary:
      "Checks coverage status, deductibles, secondary insurance, and HMO referral requirements before the patient checks in.",
    humanGuardrail:
      "Never cancels an appointment automatically — flags accounts for the registration team with the exact coverage issue.",
    liveActionLabel: "Try 270/278 Check",
    targetHash: "#payer-intelligence",
    icon: Radar,
    telemetrySample:
      "EB*6 Termed Cigna policy caught 72h pre-MRI · Auto-discovered active BCBS PPO #XJP99201",
  },
  {
    id: "aegis",
    codename: "Scrubber",
    role: "6-Gate Pre-Submission 837P Check",
    stage: "PRE-SUBMISSION",
    protocol: "X12 837P · NCCI · ICD-10 · LCD",
    accent: "#34E8B8",
    latency: "Batch Pre-Flight",
    capacityBoost: "FY2026 ICD-10 Ready",
    targetCarcs: ["CO-16", "CO-18", "CO-29", "CO-50", "CO-97", "CO-197"],
    summary:
      "Checks claims for NPI Luhn checksums, prior auth references, NCCI modifier rules, FY2026 ICD-10-CM validity, timely filing windows, and duplicates.",
    humanGuardrail:
      "Holds flagged claims with the exact EDI segment to review (such as SV1*HC:99214:25) — a coder approves changes before release.",
    liveActionLabel: "Open 837P Scrubber",
    targetHash: "#workspace",
    workbenchTab: "preflight",
    icon: ShieldCheck,
    telemetrySample:
      "6/6 Gates Executed · Blocked 1 un-authed 72148 ($4,850) + appended Mod 25 candidate on 99214",
  },
  {
    id: "striker",
    codename: "Payer Defense",
    role: "Denial Pattern & CMS-0057-F Tracking",
    stage: "PAYER DEFENSE",
    protocol: "CRD / DTR / PAS · PLB Check",
    accent: "#FB7D95",
    latency: "Rule-Based Review",
    capacityBoost: "Modeled Appeal Prep",
    targetCarcs: ["CO-45", "CO-50", "CO-197", "CO-252"],
    summary:
      "Tracks common automated payer edits (such as PxDx and nH Predict), flags E&M 99214→99213 downcoding and PLB recoupments, and tracks CMS-0057-F response timelines.",
    humanGuardrail:
      "Prepares draft escalation notices and policy citations for supervisor sign-off before anything is sent.",
    liveActionLabel: "Open Payer Simulator",
    targetHash: "#workspace",
    workbenchTab: "bots",
    icon: Swords,
    telemetrySample:
      "Intercepted 1.2s batch CO-50 deny-bot · Auto-assembled 42 CFR § 422.568 escalation packet",
  },
  {
    id: "pavon",
    codename: "Appeals & 835",
    role: "Remittance Audit & Appeal Drafting",
    stage: "REMITTANCE & RECOVERY",
    protocol: "X12 835 ERA · LCD/NCD · ERISA",
    accent: "#67E3F9",
    latency: "Batch Audit",
    capacityBoost: "PDF & CSV Worklists",
    targetCarcs: ["100 CARCs", "45 RARCs", "14 PLBs", "NSA IDR"],
    summary:
      "Parses multi-claim 835 remittances, ties out BPR02 check totals, groups repeat root causes, drafts citation-backed appeal letters, and exports PDF/CSV briefs.",
    humanGuardrail:
      "Human sign-off is required before exporting or submitting any appeal letter.",
    liveActionLabel: "Open Appeal Studio",
    targetHash: "#workspace",
    workbenchTab: "pavon",
    icon: Bot,
    telemetrySample:
      "Clustered 18 CO-197 Spine denials → Clinic B <48h scheduling gap · Drafted EHR hard-stop ticket",
  },
];

export function AgentWorkforceSection() {
  const [selectedId, setSelectedId] = useState<string>("aegis");
  const active = AGENT_FLEET.find((a) => a.id === selectedId) ?? AGENT_FLEET[0];

  const handleLaunchAgent = (agent: RcmAgent) => {
    if (agent.workbenchTab) {
      window.dispatchEvent(
        new CustomEvent("dcr:switch-workbench-tab", {
          detail: { tab: agent.workbenchTab },
        })
      );
    }
    const id = agent.targetHash.replace("#", "");
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <section
      id="agents"
      className="scroll-mt-24 py-12 sm:py-14 lg:py-16 bg-[#060A13] border-b border-[#1E293B] relative overflow-hidden"
    >
      <div className="w-full max-w-[1160px] mx-auto px-4 sm:px-6 lg:px-8 relative z-10 space-y-10">
        {/* CFO-Aligned Header: Capacity Creation > Headcount Hype */}
        <SaasReveal className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#B8A8FF]/12 border border-[#B8A8FF]/30 text-[#B8A8FF] text-[11px] font-mono font-semibold uppercase tracking-widest mb-3.5">
              <Cpu className="w-3.5 h-3.5" />
              Specialized Agentic RCM Workforce
            </div>
            <h2 className="text-[1.85rem] sm:text-4xl lg:text-[2.65rem] font-display font-bold text-[#F2F6FA] tracking-[-0.022em] leading-[1.15] text-balance">
              Four Purpose-Built AI Agents.{" "}
              <span className="text-clinical-gradient">Built to Multiply Your Team&apos;s Capacity.</span>
            </h2>
          </div>

          <div className="flex items-start gap-2.5 p-4 rounded-2xl bg-[#0B1220] border border-[#1E293B] max-w-md text-[13px] sm:text-sm text-slate-300">
            <Users className="w-4 h-4 text-[#34E8B8] shrink-0 mt-0.5" />
            <p className="leading-[1.65]">
              <strong className="text-[#F2F6FA]">Capacity Creation, Not Black-Box Replacement:</strong>{" "}
              Each agent automates repetitive X12/FHIR grunt work so billing specialists focus 100% on high-yield exceptions.
            </p>
          </div>
        </SaasReveal>

        {/* 4 Interactive Agent Roster Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {AGENT_FLEET.map((agent) => {
            const Icon = agent.icon;
            const isSelected = agent.id === active.id;
            return (
              <motion.button
                key={agent.id}
                type="button"
                whileHover={{ y: -5, scale: 1.028 }}
                whileTap={{ y: 2, scale: 0.965 }}
                transition={{ type: "spring", stiffness: 480, damping: 20 }}
                onClick={() => setSelectedId(agent.id)}
                className={`tab-bubble-outpush relative text-left p-5 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between gap-4 ${
                  isSelected
                    ? "tab-bubble-active bg-gradient-to-b from-white to-[#F1F5F9] dark:from-[#13223D] dark:to-[#0B1426] border-slate-300 dark:border-white/65 shadow-[0_14px_34px_-12px_rgba(15,23,42,0.16)] dark:shadow-[0_18px_45px_-15px_rgba(255,255,255,0.24)]"
                    : "bg-white/90 dark:bg-[#090F1D] border-slate-300/80 dark:border-white/12 hover:border-slate-400 dark:hover:border-white/45"
                }`}
              >
                {isSelected && (
                  <motion.div
                    layoutId="activeAgentAccent"
                    className="absolute inset-x-4 top-0 h-[2px] rounded-full"
                    style={{ backgroundColor: agent.accent }}
                  />
                )}

                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div
                      className="p-2.5 rounded-xl border"
                      style={{
                        color: agent.accent,
                        borderColor: `${agent.accent}40`,
                        backgroundColor: `${agent.accent}15`,
                      }}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-[#070B13] border border-[#1E293B] text-slate-300 flex items-center gap-1">
                      <span
                        className="w-1.5 h-1.5 rounded-full animate-pulse"
                        style={{ backgroundColor: agent.accent }}
                      />
                      ACTIVE
                    </span>
                  </div>

                  <div>
                    <div className="flex items-baseline gap-2">
                      <span
                        className="font-heading font-semibold text-xl tracking-tight"
                        style={{ color: agent.accent }}
                      >
                        {agent.codename}
                      </span>
                      <span className="text-[10px] font-mono text-slate-500 uppercase">
                        {agent.stage}
                      </span>
                    </div>
                    <p className="text-xs font-medium text-[#F2F6FA] mt-0.5 leading-snug">
                      {agent.role}
                    </p>
                  </div>

                  <p className="text-[11.5px] text-slate-400 leading-relaxed">
                    {agent.summary}
                  </p>
                </div>

                <div className="pt-3 border-t border-[#1E293B] flex items-center justify-between gap-2 text-[10.5px] font-mono">
                  <span className="text-slate-400 flex items-center gap-1 whitespace-nowrap">
                    <Clock className="w-3 h-3 shrink-0" />
                    {agent.latency}
                  </span>
                  <span className="font-bold whitespace-nowrap" style={{ color: agent.accent }}>
                    {agent.capacityBoost}
                  </span>
                </div>
              </motion.button>
            );
          })}
        </div>

        {/* Expanded Live Agent Telemetry & Governance Bar */}
        <AnimatePresence mode="wait">
          <motion.div
            key={active.id}
            initial={{ opacity: 0.25, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0.2, y: -6 }}
            transition={{ duration: 0.2 }}
          >
            <SaasGlowCard hoverLift={false} className="p-5 sm:p-6">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
                <div className="lg:col-span-8 space-y-3">
                  <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono">
                    <span
                      className="px-2.5 py-0.5 rounded-md font-bold border"
                      style={{
                        color: active.accent,
                        borderColor: `${active.accent}45`,
                        backgroundColor: `${active.accent}15`,
                      }}
                    >
                      AGENT {active.codename}
                    </span>
                    <span className="text-slate-400">{active.protocol}</span>
                    <span className="text-slate-600">·</span>
                    <div className="flex flex-wrap gap-1">
                      {active.targetCarcs.map((c) => (
                        <span
                          key={c}
                          className="px-1.5 py-0.5 rounded bg-[#070B13] border border-[#1E293B] text-[10px] text-slate-300"
                        >
                          {c}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="p-3 rounded-xl bg-[#070B13] border border-[#1E293B] font-mono text-xs text-[#67E3F9] flex items-start gap-2">
                    <Sparkles className="w-3.5 h-3.5 text-[#34E8B8] shrink-0 mt-0.5" />
                    <span>Live Trace: {active.telemetrySample}</span>
                  </div>

                  <div className="flex items-start gap-2 text-xs text-slate-300">
                    <CheckCircle2 className="w-4 h-4 text-[#34E8B8] shrink-0 mt-0.5" />
                    <span>
                      <strong className="text-[#F2F6FA]">Governance Guardrail:</strong>{" "}
                      {active.humanGuardrail}
                    </span>
                  </div>
                </div>

                <div className="lg:col-span-4 flex flex-col sm:flex-row lg:flex-col items-stretch justify-end gap-2.5">
                  <button
                    type="button"
                    onClick={() => handleLaunchAgent(active)}
                    className="saas-cta-shimmer px-5 py-3 rounded-xl bg-[#34E8B8] hover:bg-[#4FF0C6] text-[#070B13] font-mono font-bold text-xs flex items-center justify-center gap-2 border border-white/55 shadow-[0_6px_24px_rgba(255,255,255,0.22)] cursor-pointer transition-all"
                  >
                    <span>{active.liveActionLabel}</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      window.dispatchEvent(
                        new CustomEvent("dcr:ask-pavon", {
                          detail: {
                            query: `Explain how Agent ${active.codename} (${active.role}) works on ${active.protocol} and prevents ${active.targetCarcs.join(", ")}.`,
                          },
                        })
                      )
                    }
                    className="px-4 py-2.5 rounded-xl bg-[#0E1729] hover:bg-[#15223C] border border-[#1E293B] text-slate-200 font-mono text-xs flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                  >
                    <Bot className="w-3.5 h-3.5 text-[#67E3F9]" />
                    <span>Ask PavON About {active.codename}</span>
                  </button>
                </div>
              </div>
            </SaasGlowCard>
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}
