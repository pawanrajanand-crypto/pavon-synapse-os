"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { PreClearinghouseSection } from "@/components/sections/pre-clearinghouse-section";
import { BattleOfBotsSection } from "@/components/sections/battle-of-bots-section";
import { InteractiveDemoSection } from "@/components/sections/interactive-demo-section";
import { FuturePreventionLab } from "@/components/sections/future-prevention-lab";
import { EdiDeveloperSection } from "@/components/sections/edi-developer-section";
import { CompareQueueSection } from "@/components/sections/compare-queue-section";
import { DenialRiskSimulator } from "@/components/sections/denial-risk-simulator";
import { PolicyAppealWorkspace } from "@/components/appeals/policy-appeal-workspace";
import { SaasReveal } from "@/components/ui/saas-motion";
import {
  ShieldCheck,
  Swords,
  Bot,
  Sparkles,
  Binary,
  Terminal,
  Activity,
  Sliders,
  FileCheck2,
} from "lucide-react";

type EngineTabId = "preflight" | "bots" | "pavon" | "appeals" | "fhir" | "edi" | "queue";

interface EngineModule {
  id: EngineTabId;
  label: string;
  shortLabel: string;
  route: string;
  badge: string;
  accentText: string;
  badgeActiveClass: string;
  latency: string;
  summary: string;
  icon: React.ComponentType<{ className?: string }>;
}

const ENGINE_MODULES: EngineModule[] = [
  {
    id: "queue",
    label: "FIFO vs Yield Queue",
    shortLabel: "Queue Yield",
    route: "engines / causal-queue-compare",
    badge: "3.8× LIFT",
    accentText: "text-[#047857] dark:text-[#34E8B8]",
    badgeActiveClass: "text-[#047857] dark:text-[#34E8B8] border-emerald-600/35 dark:border-[#34E8B8]/45 bg-emerald-500/10 dark:bg-[#34E8B8]/15",
    latency: "Expected Cash Sort · Live",
    summary: "Drag-compare legacy manual FIFO billing queues against algorithmically ranked causal recovery worklists.",
    icon: Sliders,
  },
  {
    id: "preflight",
    label: "Pre-Flight 837P Firewall",
    shortLabel: "837P Firewall",
    route: "engines / pre-flight-837p",
    badge: "6-GATE LIVE",
    accentText: "text-[#047857] dark:text-[#34E8B8]",
    badgeActiveClass: "text-[#047857] dark:text-[#34E8B8] border-emerald-600/35 dark:border-[#34E8B8]/45 bg-emerald-500/10 dark:bg-[#34E8B8]/15",
    latency: "POST /api/scrub-837p · 12ms",
    summary: "Run live ANSI X12 837P claims through CMS NPI Luhn, Prior Auth, NCCI Modifier, LCD Necessity, Timely Filing & Duplicate gates.",
    icon: ShieldCheck,
  },
  {
    id: "bots",
    label: "Counter-Bot Defense",
    shortLabel: "9-Bot Shield",
    route: "engines / counter-adjudication",
    badge: "9 BOTS · 5V",
    accentText: "text-[#be123c] dark:text-[#FB7D95]",
    badgeActiveClass: "text-[#be123c] dark:text-[#FB7D95] border-rose-600/35 dark:border-[#FB7D95]/45 bg-rose-500/10 dark:bg-[#FB7D95]/15",
    latency: "POST /api/battle-of-bots · 18ms",
    summary: "Counter all 9 real-world US payer bots (PxDx, nH Predict, eviCore, ClaimXten, E&M Downcoders, MultiPlan, Cotiviti, Carelon & Aetna CPB) across 5 autonomous payment pathways.",
    icon: Swords,
  },
  {
    id: "appeals",
    label: "Policy-Anchored Appeals",
    shortLabel: "Policy Appeals",
    route: "engines / pgvector-policy-appeals",
    badge: "RAG + PDF",
    accentText: "text-[#0369a1] dark:text-[#35E8FF]",
    badgeActiveClass: "text-[#0369a1] dark:text-[#35E8FF] border-sky-600/35 dark:border-[#35E8FF]/45 bg-sky-500/10 dark:bg-[#35E8FF]/15",
    latency: "POST /api/v1/appeals/generate",
    summary: "Drop X12 835 remittances, run pgvector Hybrid RRF policy verification with PHI scrubbing, inspect missing evidence flags, and export merged PDF packets.",
    icon: FileCheck2,
  },
  {
    id: "pavon",
    label: "PavON Clinical Studio",
    shortLabel: "PavON AI",
    route: "engines / pavon-clinical-rca",
    badge: "AUTO-APPEAL",
    accentText: "text-[#0369a1] dark:text-[#67E3F9]",
    badgeActiveClass: "text-[#0369a1] dark:text-[#67E3F9] border-sky-600/35 dark:border-[#67E3F9]/45 bg-sky-500/10 dark:bg-[#67E3F9]/15",
    latency: "POST /api/copilot · 140ms",
    summary: "Query synthetic clinical denials, upload X12 835 remits, trace root causes, and synthesize LCD/NCD appeal packets.",
    icon: Bot,
  },
  {
    id: "fhir",
    label: "2027 FHIR & Leak Lab",
    shortLabel: "2027 FHIR Lab",
    route: "engines / cms-0057-fhir-lab",
    badge: "CMS-0057-F",
    accentText: "text-[#b45309] dark:text-[#F2C97D]",
    badgeActiveClass: "text-[#b45309] dark:text-[#F2C97D] border-amber-600/35 dark:border-[#F2C97D]/45 bg-amber-500/10 dark:bg-[#F2C97D]/15",
    latency: "CRD / DTR / PAS · 82ms",
    summary: "Test CMS-0057-F 72h auth clocks, closed-loop EHR rule vaccines, silent E&M downcoding detectors, and frontline payer traps.",
    icon: Sparkles,
  },
  {
    id: "edi",
    label: "X12 835 Audit & Export",
    shortLabel: "835 Audit",
    route: "engines / x12-835-audit-export",
    badge: "PDF / CSV",
    accentText: "text-[#6d28d9] dark:text-[#B8A8FF]",
    badgeActiveClass: "text-[#6d28d9] dark:text-[#B8A8FF] border-purple-600/35 dark:border-[#B8A8FF]/45 bg-purple-500/10 dark:bg-[#B8A8FF]/15",
    latency: "Batch CLP/CAS/PLB · 6ms",
    summary: "Parse multi-claim 835 remittances, catch stealth PLB offsets, and export branded Executive PDF/CSV recovery briefs.",
    icon: Binary,
  },
];

const HASH_TO_TAB: Record<string, EngineTabId> = {
  "#pre-clearinghouse": "preflight",
  "#battle-of-bots": "bots",
  "#policy-appeals": "appeals",
  "#demo": "pavon",
  "#future-lab": "fhir",
  "#edi-developer": "edi",
  "#compare": "queue",
  "#pipeline": "preflight",
};

export function SaasWorkbenchSection() {
  const [activeTab, setActiveTab] = useState<EngineTabId>("queue");

  // Automatically switch active SaaS engine tab when navigating via legacy/direct anchor hashes
  useEffect(() => {
    const syncHash = () => {
      const hash = window.location.hash;
      const mapped = HASH_TO_TAB[hash];
      if (mapped) {
        setActiveTab(mapped);
        const workspace = document.getElementById("workspace");
        if (workspace) {
          workspace.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      }
    };
    syncHash();
    const onSwitchTab = (ev: Event) => {
      const custom = ev as CustomEvent<{ tab?: EngineTabId }>;
      if (custom.detail?.tab) {
        setActiveTab(custom.detail.tab);
      }
    };
    window.addEventListener("hashchange", syncHash);
    window.addEventListener("dcr:switch-workbench-tab", onSwitchTab);
    return () => {
      window.removeEventListener("hashchange", syncHash);
      window.removeEventListener("dcr:switch-workbench-tab", onSwitchTab);
    };
  }, []);

  const currentModule =
    ENGINE_MODULES.find((m) => m.id === activeTab) ?? ENGINE_MODULES[0];

  return (
    <section
      id="workspace"
      className="py-12 sm:py-16 bg-[#05070B] border-b border-slate-900/[0.06] dark:border-white/[0.06] relative overflow-hidden"
    >
      {/* Hidden backward-compatible anchor landmarks so direct hashes never break */}
      <div id="pre-clearinghouse" className="sr-only" aria-hidden="true" />
      <div id="battle-of-bots" className="sr-only" aria-hidden="true" />
      <div id="policy-appeals" className="sr-only" aria-hidden="true" />
      <div id="demo" className="sr-only" aria-hidden="true" />
      <div id="edi-developer" className="sr-only" aria-hidden="true" />
      <div id="compare" className="sr-only" aria-hidden="true" />
      <div id="pipeline" className="sr-only" aria-hidden="true" />

      {/* Ambient Cyan & Emerald Light Orbs + Depth Grid */}
      <div
        aria-hidden="true"
        className="animate-liquid-orb pointer-events-none absolute -top-24 left-[18%] w-[520px] h-[360px] rounded-full blur-3xl"
        style={{ background: "radial-gradient(circle, rgba(34,211,238,0.16) 0%, transparent 72%)" }}
      />
      <div
        aria-hidden="true"
        className="animate-liquid-orb pointer-events-none absolute bottom-10 right-[12%] w-[520px] h-[380px] rounded-full blur-3xl [animation-delay:-7s]"
        style={{ background: "radial-gradient(circle, rgba(255,255,255,0.12) 0%, transparent 72%)" }}
      />

      <div className="w-full max-w-[1160px] mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Crisp SaaS Product Suite Header */}
        <SaasReveal className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl">
            <div className="bg-slate-900/[0.06] dark:bg-white/[0.06] border border-slate-900/[0.08] dark:border-white/[0.12] inline-flex items-center gap-2 px-3 py-1 rounded-full text-sky-800 dark:text-cyan-100/85 text-[10.5px] font-mono font-semibold uppercase tracking-[0.12em] mb-3.5">
              <Terminal className="w-3.5 h-3.5 text-sky-600 dark:text-[#22D3EE]" />
              Interactive Cloud Sandbox
            </div>
            <h2 className="text-[1.85rem] sm:text-4xl lg:text-[2.65rem] font-display font-bold tracking-[-0.022em] leading-[1.15] text-balance">
              <span className="heading-liquid-silver">Test Every</span>{" "}
              <span className="text-clinical-gradient">Autonomous Engine</span>{" "}
              <span className="heading-liquid-silver">Live.</span>
            </h2>
          </div>

          <p className="text-[15px] sm:text-base text-slate-400 font-body leading-[1.68] max-w-[46ch] text-pretty">
            Switch instantaneously across all seven live RCM modules inside one unified control deck — backed by real X12 837P/835 parsers and Next.js API endpoints.
          </p>
        </SaasReveal>

        {/* Interactive Payer x CPT Simulator (Control Room vs Raw X12 EDI Diff) */}
        <DenialRiskSimulator />

        {/* Unified Cloud Console App Frame (Refractive Liquid Glass) */}
        <div className="apple-content-card rounded-[28px] overflow-hidden">
          {/* Specular Top Accent Line */}
          <div className="h-[2px] w-full bg-gradient-to-r from-transparent via-slate-400/45 dark:via-white/85 to-transparent transition-all duration-500" />

          {/* Console Chrome Header */}
          <div className="px-4 sm:px-6 py-3 bg-[#060B15] border-b border-[#1E293B] flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="flex items-center gap-1.5 shrink-0">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-500/75" />
                <span className="w-2.5 h-2.5 rounded-full bg-amber-400/75" />
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400/75" />
              </div>
              <div className="flex items-center gap-1.5 px-3 py-1 rounded-lg bg-[#0D1526] border border-[#1E293B] text-[11px] font-mono text-slate-400 truncate">
                <span className="text-slate-500">app.denialcontrolroom.io /</span>
                <span className="text-[#F2F6FA] font-medium truncate">
                  {currentModule.route}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2 text-[11px] font-mono">
              <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#0D1526] border border-[#1E293B] text-slate-300">
                <Activity className="w-3.5 h-3.5 text-[#34E8B8]" />
                {currentModule.latency}
              </span>
              <Link
                href="/ar-command"
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#35E8FF] text-[#070B13] font-bold hover:brightness-110 transition-all"
              >
                <span>A/R Command ↗</span>
              </Link>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/[0.06] border border-white/30 text-[#34E8B8] font-semibold">
                <span className="w-1.5 h-1.5 rounded-full bg-[#34E8B8] animate-pulse" />
                Zero-PHI Sandbox
              </span>
            </div>
          </div>

          {/* Magnetic Spring Segmented Engine Dock */}
          <div className="px-4 sm:px-6 pt-4 pb-3 bg-slate-100/90 dark:bg-[#080F1E] border-b border-slate-200 dark:border-[#1E293B]">
            <div
              role="tablist"
              aria-label="Live RCM Engines"
              className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2"
            >
              {ENGINE_MODULES.map((mod) => {
                const Icon = mod.icon;
                const isActive = activeTab === mod.id;
                return (
                  <motion.button
                    key={mod.id}
                    role="tab"
                    type="button"
                    aria-selected={isActive}
                    whileHover={{ y: -4, scale: 1.035 }}
                    whileTap={{ y: 2, scale: 0.96 }}
                    transition={{ type: "spring", stiffness: 520, damping: 20 }}
                    onClick={() => setActiveTab(mod.id)}
                    className={`tab-bubble-outpush relative flex flex-col items-start justify-between gap-2 px-3.5 py-2.5 rounded-2xl text-left transition-colors cursor-pointer border min-w-0 ${
                      isActive
                        ? "tab-bubble-active border-slate-300 dark:border-white/65 text-slate-950 dark:text-[#F2F6FA]"
                        : "border-slate-300/80 bg-white/90 text-slate-600 hover:text-slate-950 hover:border-slate-400 dark:border-white/15 dark:bg-[#0B1324]/80 dark:text-slate-400 dark:hover:text-slate-100 dark:hover:border-white/45"
                    }`}
                  >
                    {isActive && (
                      <motion.div
                        layoutId="saasWorkbenchTab"
                        transition={{ type: "spring", stiffness: 500, damping: 20 }}
                        className="absolute inset-0 rounded-2xl bg-gradient-to-b from-white via-[#F1F5F9] to-[#E2E8F0] border border-slate-300/95 shadow-[inset_0_1.5px_1px_rgba(255,255,255,0.95),0_8px_20px_-6px_rgba(15,23,42,0.16)] dark:from-[#1A2D4F] dark:via-[#13223D] dark:to-[#0E192E] dark:border-white/60 dark:shadow-[inset_0_1.5px_1px_rgba(255,255,255,0.42),0_0_24px_rgba(255,255,255,0.20)]"
                      />
                    )}
                    <div className="relative z-10 w-full flex items-center justify-between gap-1.5">
                      <span
                        className={`shrink-0 ${isActive ? mod.accentText : "text-slate-500"}`}
                      >
                        <Icon className="w-4 h-4" />
                      </span>
                      <span
                        className={`text-[9px] font-mono font-bold px-1.5 py-0.5 rounded border shrink-0 whitespace-nowrap ${
                          isActive
                            ? mod.badgeActiveClass
                            : "bg-slate-200/75 dark:bg-[#09101E] border-slate-300/90 dark:border-[#1E293B] text-slate-600 dark:text-slate-400"
                        }`}
                      >
                        {mod.badge}
                      </span>
                    </div>
                    <span className="relative z-10 text-xs font-semibold leading-snug">
                      {mod.shortLabel}
                    </span>
                  </motion.button>
                );
              })}
            </div>

            {/* Active Engine Context Strip */}
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-400">
              <p className="font-body leading-snug text-pretty">
                <span className={`font-mono font-semibold mr-2 ${currentModule.accentText}`}>
                  [{currentModule.shortLabel}]
                </span>
                {currentModule.summary}
              </p>
            </div>
          </div>

          {/* Animated Live Module Viewport */}
          <div className="p-4 sm:p-6 bg-[#070B13]">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0.2, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0.1, y: -6 }}
                transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              >
                {activeTab === "preflight" && <PreClearinghouseSection embedded />}
                {activeTab === "bots" && <BattleOfBotsSection embedded />}
                {activeTab === "appeals" && <PolicyAppealWorkspace embedded />}
                {activeTab === "pavon" && <InteractiveDemoSection embedded />}
                {activeTab === "fhir" && <FuturePreventionLab embedded />}
                {activeTab === "edi" && <EdiDeveloperSection embedded />}
                {activeTab === "queue" && <CompareQueueSection embedded />}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
