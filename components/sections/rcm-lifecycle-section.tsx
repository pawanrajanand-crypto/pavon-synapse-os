"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { SaasReveal } from "@/components/ui/saas-motion";
import {
  ArrowRight,
  Banknote,
  CalendarCheck2,
  CheckCircle2,
  FileCheck2,
  GitBranch,
  Layers,
  ShieldCheck,
  Swords,
  Zap,
} from "lucide-react";

interface RcmStageDef {
  stageNum: string;
  id: string;
  shortTitle: string;
  fullTitle: string;
  x12Standards: string;
  agentOwner: string;
  painPoint: string;
  targetCodes: string[];
  pavonSolution: string;
  kpiLift: string;
  primaryAction: {
    label: string;
    href?: string;
    workbenchTab?: "preflight" | "bots" | "appeals" | "pavon" | "fhir" | "edi" | "queue";
    anchorId?: string;
  };
  secondaryAction: {
    label: string;
    href: string;
  };
  icon: React.ComponentType<{ className?: string }>;
}

const RCM_STAGES: RcmStageDef[] = [
  {
    stageNum: "STAGE 01",
    id: "access",
    shortTitle: "Pre-Service & Access",
    fullTitle: "Patient Scheduling, 270/271 Eligibility & 278 Prior Auth Clearance",
    x12Standards: "X12 270/271 · X12 278 · FHIR CRD/DTR/PAS",
    agentOwner: "VERA (Eligibility & Auth Sentinel)",
    painPoint:
      "25% of initial denials originate before the patient arrives — inactive coverage (CO-27), missing REF*G1 auth tokens on <72h add-on MRIs/surgeries (CO-197), and delegated specialty carve-outs (OA-109).",
    targetCodes: ["CO-197", "CO-27", "CO-26", "OA-109", "N704"],
    pavonSolution:
      "Runs real-time 270/271 coverage & COB checks, detects delegated Carelon/eviCore carve-out payer IDs, and installs T-72h EHR scheduling hard-stops binding active 278 certification tokens pre-DOS.",
    kpiLift: "-91% Add-On Auth Drops",
    primaryAction: {
      label: "Open 270/278 Clearance Simulator",
      anchorId: "payer-intelligence",
    },
    secondaryAction: {
      label: "CMS-0057-F & Specialties",
      href: "/denial-codes?tab=cms_specialties",
    },
    icon: CalendarCheck2,
  },
  {
    stageNum: "STAGE 02",
    id: "prebill",
    shortTitle: "Pre-Bill & 837P Scrub",
    fullTitle: "6-Gate Pre-Clearinghouse 837P Firewall & Coding Integrity",
    x12Standards: "ANSI X12 5010 837P/837I · CMS NCCI PTP · LCD/NCD",
    agentOwner: "AEGIS (Pre-Flight 837P Scrubber)",
    painPoint:
      "Legacy clearinghouses only check basic X12 syntax, allowing clinically doomed claims (vague ICD-10s, missing Mod 25/59/XS, omitted 11-digit NDC/JW-JZ, bad NPIs, accidental duplicates) to hit payer bots.",
    targetCodes: ["CO-50", "CO-97", "CO-16", "CO-18", "A7:507"],
    pavonSolution:
      "Scrubs every outbound 837P across 6 deterministic gates (CMS NPI Luhn, Loop 2300 REF*G1, 271 Elig, LCD ICD-10 specificity, NCCI Modifiers, SHA-256 Duplicate Shield) — blocking ~78% of avoidable denials at 0 days A/R.",
    kpiLift: "98.4% Simulated First-Pass Clean Rate",
    primaryAction: {
      label: "Launch 6-Gate 837P Firewall",
      workbenchTab: "preflight",
    },
    secondaryAction: {
      label: "277CA Clearinghouse Rejects",
      href: "/denial-codes?tab=277ca",
    },
    icon: ShieldCheck,
  },
  {
    stageNum: "STAGE 03",
    id: "adjudication",
    shortTitle: "Adjudication & Counter-Bot",
    fullTitle: "9-Bot Payer Counter-Intelligence & 5-Vector Autonomous Defense",
    x12Standards: "X12 835 · X12 275 · CMS-0057-F · 42 CFR § 422.101(c)",
    agentOwner: "Payer Defense Workflow",
    painPoint:
      "Automated payer edits (such as Cigna PxDx, Optum nH Predict, eviCore, ClaimXten, E&M downcoding, MultiPlan/Naviguard, Cotiviti, Carelon/Evolent, and Aetna CPB) generate high volumes of low-dollar denials that often go unworked.",
    targetCodes: ["CO-50", "CO-150", "PI-45", "CO-222", "CO-252"],
    pavonSolution:
      "Outlines 5 response options per denial pattern: pre-submission checks, policy-backed rebuttals, X12/PLB review, CMS-0057-F/NSA deadline tracking, and EHR follow-up.",
    kpiLift: "Modeled Cost Comparison",
    primaryAction: {
      label: "Launch 9-Bot Defense Arena",
      workbenchTab: "bots",
    },
    secondaryAction: {
      label: "100 CARC · 45 RARC Index",
      href: "/denial-codes",
    },
    icon: Swords,
  },
  {
    stageNum: "STAGE 04",
    id: "ar-appeals",
    shortTitle: "A/R Recovery & Appeals",
    fullTitle: "Policy-Anchored pgvector Appeals, 4-Lane Router & 276/277 Radar",
    x12Standards: "X12 276/277 STC · CLM05-3 Freq 7 · pgvector RRF · NSA IDR",
    agentOwner: "PavON™ Clinical Appeals & A/R Orchestrator",
    painPoint:
      "30–40% of >60d A/R sits in silent 276/277 black holes (CNOF/Pends); staff waste 45+ days writing appeals for 12-day Freq 7 coding fixes, generic AI hallucinates policies, and missed NSA/QIC/MA clocks forfeit 100% of claims.",
    targetCodes: ["277-A4:35", "277-P3:145", "CO-29", "CO-22", "PI-45"],
    pavonSolution:
      "Routes denials deterministically across 4 Lanes (Freq 7 vs. Policy Appeal vs. Loop 2430 COB vs. Statutory Hammer), drafts zero-hallucination pgvector policy appeals + bookmarked PDF packets, and monitors ticking NSA/MA/QIC/Prompt-Pay clocks.",
    kpiLift: "Zero Missed Statutory Cliffs",
    primaryAction: {
      label: "Open Policy Appeal Studio",
      href: "/appeals",
    },
    secondaryAction: {
      label: "Open A/R Command Center",
      href: "/ar-command",
    },
    icon: FileCheck2,
  },
  {
    stageNum: "STAGE 05",
    id: "cash-vaccine",
    shortTitle: "Cash Tie-Out & Vaccine",
    fullTitle: "835-to-Bank BPR/PLB Tie-Out, Silent Underpayments & 2FA EHR Vaccines",
    x12Standards: "X12 835 BPR02/CLP04/PLB · AES-256-GCM · HIPAA ACH EFT",
    agentOwner: "Executive Cash Sentinel & 2FA Governance Gate",
    painPoint:
      "Paid claims silently leak 1–3% via outdated fee schedules, dropped implant carve-outs, and SVC01≠SVC06 E&M downcodes; stealth PLB*WO clawbacks & 3–5% VCC skims break bank tie-out while reps serial-touch stuck claims 4–6×.",
    targetCodes: ["CO-45", "PLB*WO", "PLB*AH", "PLB*FB", "PLB*L6"],
    pavonSolution:
      "Ties Gross CLP04 - PLB + Interest = Bank ACH to $0.00, catches every short-paid contract line, triggers Supervisor takeover on >=3× serial-touched claims, maps leaks by clinic/MD, and commits 2FA-signed EHR vaccines back to Stage 01.",
    kpiLift: "$0.00 Bank Variance · 3.8× Queue Lift",
    primaryAction: {
      label: "Open Bank Tie-Out & Heatmap",
      href: "/ar-command",
    },
    secondaryAction: {
      label: "Priority Denial Queue",
      href: "/dashboard",
    },
    icon: Banknote,
  },
];

export function RcmLifecycleSection() {
  const [activeId, setActiveId] = useState<string>(RCM_STAGES[0].id);
  const current = RCM_STAGES.find((s) => s.id === activeId) ?? RCM_STAGES[0];
  const CurrentIcon = current.icon;

  const handleStageAction = (action: RcmStageDef["primaryAction"]) => {
    if (action.workbenchTab) {
      window.dispatchEvent(
        new CustomEvent("dcr:switch-workbench-tab", {
          detail: { tab: action.workbenchTab },
        })
      );
      document
        .getElementById("workspace")
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }
    if (action.anchorId) {
      document
        .getElementById(action.anchorId)
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <section
      id="rcm-cycle"
      className="scroll-mt-24 py-12 sm:py-16 bg-[#05070B] border-b border-slate-900/[0.06] dark:border-white/[0.06] relative overflow-hidden"
    >
      <div className="w-full max-w-[1160px] mx-auto px-4 sm:px-6 lg:px-8 relative z-10 space-y-7">
        {/* Section Heading */}
        <SaasReveal className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
          <div className="max-w-2xl">
            <div className="bg-slate-900/[0.06] dark:bg-white/[0.06] border border-slate-900/[0.08] dark:border-white/[0.12] inline-flex items-center gap-2 px-3 py-1 rounded-full text-sky-800 dark:text-cyan-100/85 text-[10.5px] font-mono font-semibold uppercase tracking-[0.12em] mb-3">
              <GitBranch className="w-3.5 h-3.5 text-sky-600 dark:text-[#35E8FF]" />
              Structured End-to-End US Healthcare RCM Cycle
            </div>
            <h2 className="text-[1.8rem] sm:text-4xl font-display font-bold tracking-[-0.022em] leading-[1.15] text-balance">
              <span className="heading-liquid-silver">Every Module Organized Across</span>{" "}
              <span className="text-clinical-gradient">All 5 RCM Stages.</span>
            </h2>
          </div>

          <p className="text-[14.5px] sm:text-[15px] text-slate-600 dark:text-slate-400 font-body leading-[1.65] max-w-[46ch]">
            Follow a claim from pre-service 270/278 checks through 837P scrubbing, payer edit tracking, policy-backed appeals, and 835 cash tie-out.
          </p>
        </SaasReveal>

        {/* Master Structured RCM Card */}
        <div className="apple-content-card rounded-[28px] overflow-hidden">
          {/* Specular Glossy White Top Rim */}
          <div className="h-[2px] w-full bg-gradient-to-r from-transparent via-slate-400/45 dark:via-white/85 to-transparent" />

          {/* 5-Stage Chronological Horizontal Stepper */}
          <div className="p-4 sm:p-5 bg-slate-100/90 dark:bg-[#080F1E] border-b border-slate-200 dark:border-[#1E293B]">
            <div
              role="tablist"
              aria-label="5-Stage Revenue Cycle Architecture"
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2"
            >
              {RCM_STAGES.map((stage) => {
                const Icon = stage.icon;
                const active = stage.id === activeId;
                return (
                  <motion.button
                    key={stage.id}
                    role="tab"
                    type="button"
                    aria-selected={active}
                    whileHover={{ y: -2 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setActiveId(stage.id)}
                    className={`p-3 rounded-2xl border text-left transition-all cursor-pointer flex flex-col justify-between gap-1.5 ${
                      active
                        ? "bg-[#35E8FF] text-[#070B13] border-[#35E8FF] shadow-[0_0_24px_rgba(53,232,255,0.22)]"
                        : "bg-white/90 dark:bg-[#0B1324]/85 text-slate-800 dark:text-slate-200 border-slate-300/80 dark:border-white/15 hover:border-[#35E8FF]/60"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1.5 w-full">
                      <span
                        className={`text-[10px] font-mono font-extrabold tracking-wider ${
                          active ? "text-[#070B13]" : "text-sky-700 dark:text-[#35E8FF]"
                        }`}
                      >
                        {stage.stageNum}
                      </span>
                      <Icon
                        className={`w-4 h-4 shrink-0 ${
                          active ? "text-[#070B13]" : "text-slate-500 dark:text-slate-400"
                        }`}
                      />
                    </div>
                    <div className="text-xs font-bold leading-snug">
                      {stage.shortTitle}
                    </div>
                  </motion.button>
                );
              })}
            </div>
          </div>

          {/* Active Stage Structured Problem -> Solution Control Panel */}
          <div className="p-5 sm:p-6 bg-white/85 dark:bg-[#070B13] space-y-5">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pb-4 border-b border-slate-200 dark:border-white/10">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono">
                  <span className="px-2.5 py-0.5 rounded-full bg-[#35E8FF]/15 text-sky-900 dark:text-[#35E8FF] border border-[#35E8FF]/40 font-bold">
                    {current.stageNum} · {current.agentOwner}
                  </span>
                  <span className="text-slate-500 dark:text-slate-400">
                    {current.x12Standards}
                  </span>
                </div>
                <h3 className="text-base sm:text-lg font-display font-bold text-slate-950 dark:text-white flex items-center gap-2">
                  <CurrentIcon className="w-5 h-5 text-sky-600 dark:text-[#35E8FF] shrink-0" />
                  <span>{current.fullTitle}</span>
                </h3>
              </div>

              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono font-bold bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 border border-emerald-500/35 self-start lg:self-auto shrink-0">
                <CheckCircle2 className="w-3.5 h-3.5" />
                {current.kpiLift}
              </span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
              {/* Industry Problem */}
              <div className="lg:col-span-5 rounded-xl border border-rose-500/30 bg-rose-500/[0.06] p-4 space-y-2.5">
                <div className="text-[10.5px] font-mono font-bold uppercase tracking-wider text-rose-600 dark:text-rose-400">
                  Where Cash Leaks At {current.stageNum}
                </div>
                <p className="text-xs text-slate-800 dark:text-slate-200 leading-relaxed">
                  {current.painPoint}
                </p>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {current.targetCodes.map((code) => (
                    <span
                      key={code}
                      className="px-2 py-0.5 rounded text-[10.5px] font-mono font-bold bg-rose-500/15 text-rose-700 dark:text-rose-300 border border-rose-500/30"
                    >
                      {code}
                    </span>
                  ))}
                </div>
              </div>

              {/* PavON Autonomous Solution */}
              <div className="lg:col-span-7 rounded-xl border border-slate-200 dark:border-white/15 bg-slate-50/90 dark:bg-[#0B1220] p-4 flex flex-col justify-between gap-4">
                <div className="space-y-2">
                  <div className="text-[10.5px] font-mono font-bold uppercase tracking-wider text-sky-700 dark:text-[#35E8FF] flex items-center gap-1.5">
                    <Zap className="w-3.5 h-3.5" />
                    How PavON™ Automates {current.shortTitle}
                  </div>
                  <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
                    {current.pavonSolution}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 pt-2 border-t border-slate-200 dark:border-white/10">
                  {current.primaryAction.href ? (
                    <Link
                      href={current.primaryAction.href}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#35E8FF] text-[#070B13] text-xs font-mono font-bold hover:brightness-110 transition-all"
                    >
                      <span>{current.primaryAction.label}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleStageAction(current.primaryAction)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#35E8FF] text-[#070B13] text-xs font-mono font-bold hover:brightness-110 transition-all cursor-pointer"
                    >
                      <span>{current.primaryAction.label}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  )}

                  <Link
                    href={current.secondaryAction.href}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 dark:border-white/20 bg-white dark:bg-white/[0.06] text-slate-900 dark:text-white text-xs font-mono font-semibold hover:border-[#35E8FF] transition-all"
                  >
                    <span>{current.secondaryAction.label}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </div>

            {/* Unified Site Data & Knowledge Graph Quick Bar */}
            <div className="pt-3 border-t border-slate-200 dark:border-white/10 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-slate-600 dark:text-slate-400">
              <div className="flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-sky-600 dark:text-[#35E8FF]" />
                <span>
                  <strong className="text-slate-900 dark:text-white">Organized Site Data:</strong>{" "}
                  100 CARCs · 45 RARCs · 14 PLBs · 16 277CA · 19 Prompt-Pay · 9 Payer Bots · 3 A/R Pillars · AES-256-GCM
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <Link href="/ar-command" className="text-sky-700 dark:text-[#35E8FF] font-bold hover:underline">
                  /ar-command
                </Link>
                <Link href="/appeals" className="text-sky-700 dark:text-[#35E8FF] font-bold hover:underline">
                  /appeals
                </Link>
                <Link href="/denial-codes" className="text-sky-700 dark:text-[#35E8FF] font-bold hover:underline">
                  /denial-codes
                </Link>
                <Link href="/dashboard" className="text-sky-700 dark:text-[#35E8FF] font-bold hover:underline">
                  /dashboard
                </Link>
                <Link href="/security" className="text-sky-700 dark:text-[#35E8FF] font-bold hover:underline">
                  /security
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
