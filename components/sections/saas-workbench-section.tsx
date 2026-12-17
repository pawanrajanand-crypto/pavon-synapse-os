"use client";

import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { PreClearinghouseSection } from "@/components/sections/pre-clearinghouse-section";
import { BattleOfBotsSection } from "@/components/sections/battle-of-bots-section";
import { InteractiveDemoSection } from "@/components/sections/interactive-demo-section";
import { FuturePreventionLab } from "@/components/sections/future-prevention-lab";
import { EdiDeveloperSection } from "@/components/sections/edi-developer-section";
import { CompareQueueSection } from "@/components/sections/compare-queue-section";
import { DenialRiskSimulator } from "@/components/sections/denial-risk-simulator";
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
} from "lucide-react";

type EngineTabId = "preflight" | "bots" | "pavon" | "fhir" | "edi" | "queue";

interface EngineModule {
  id: EngineTabId;
  label: string;
  shortLabel: string;
  route: string;
  badge: string;
  accent: string;
  latency: string;
  summary: string;
  icon: React.ComponentType<{ className?: string }>;
}

const ENGINE_MODULES: EngineModule[] = [
  {
    id: "preflight",
    label: "Pre-Flight 837P Firewall",
    shortLabel: "837P Firewall",
    route: "engines / pre-flight-837p",
    badge: "6-GATE LIVE",
    accent: "#34E8B8",
    latency: "POST /api/scrub-837p · 12ms",
    summary: "Run live ANSI X12 837P claims through CMS NPI Luhn, Prior Auth, NCCI Modifier, LCD Necessity, Timely Filing & Duplicate gates.",
    icon: ShieldCheck,
  },
  {
    id: "bots",
    label: "Counter-Bot Defense",
    shortLabel: "Counter-Bot",
    route: "engines / counter-adjudication",
    badge: "113× EDGE",
    accent: "#FB7D95",
    latency: "POST /api/battle-of-bots · 18ms",
    summary: "Simulate 1.2s payer auto-deny algorithms (PxDx, nH Predict, CO-197 traps) vs. 140ms provider counter-AI.",
    icon: Swords,
  },
  {
    id: "pavon",
    label: "PavON Clinical Studio",
    shortLabel: "PavON AI",
    route: "engines / pavon-clinical-rca",
    badge: "AUTO-APPEAL",
    accent: "#67E3F9",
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
    accent: "#F2C97D",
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
    accent: "#B8A8FF",
    latency: "Batch CLP/CAS/PLB · 6ms",
    summary: "Parse multi-claim 835 remittances, catch stealth PLB offsets, and export branded Executive PDF/CSV recovery briefs.",
    icon: Binary,
  },
  {
    id: "queue",
    label: "FIFO vs Yield Queue",
    shortLabel: "Queue Yield",
    route: "engines / causal-queue-compare",
    badge: "3.8× LIFT",
    accent: "#34E8B8",
    latency: "Expected Cash Sort · Live",
    summary: "Drag-compare legacy manual FIFO billing queues against algorithmically ranked causal recovery worklists.",
    icon: Sliders,
  },
];

const HASH_TO_TAB: Record<string, EngineTabId> = {
  "#pre-clearinghouse": "preflight",
  "#battle-of-bots": "bots",
  "#demo": "pavon",
  "#future-lab": "fhir",
  "#edi-developer": "edi",
  "#compare": "queue",
  "#pipeline": "preflight",
};

export function SaasWorkbenchSection() {
  const [activeTab, setActiveTab] = useState<EngineTabId>("preflight");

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
      className="py-16 sm:py-22 bg-[#04070f] border-b border-white/10 relative overflow-hidden"
    >
      {/* Hidden backward-compatible anchor landmarks so direct hashes never break */}
      <div id="pre-clearinghouse" className="sr-only" aria-hidden="true" />
      <div id="battle-of-bots" className="sr-only" aria-hidden="true" />
      <div id="demo" className="sr-only" aria-hidden="true" />
      <div id="edi-developer" className="sr-only" aria-hidden="true" />
      <div id="compare" className="sr-only" aria-hidden="true" />
      <div id="pipeline" className="sr-only" aria-hidden="true" />

      {/* Ambient Cyan & Emerald Light Orbs + Depth Grid */}
      <div
        aria-hidden="true"
        className="animate-liquid-orb pointer-events-none absolute -top-24 left-[18%] w-[520px] h-[360px] rounded-full blur-[110px]"
        style={{ background: "radial-gradient(circle, rgba(34,211,238,0.16) 0%, transparent 72%)" }}
      />
      <div
        aria-hidden="true"
        className="animate-liquid-orb pointer-events-none absolute bottom-10 right-[12%] w-[520px] h-[380px] rounded-full blur-[110px] [animation-delay:-7s]"
        style={{ background: "radial-gradient(circle, rgba(16,185,129,0.15) 0%, transparent 72%)" }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,#0D1628_1px,transparent_1px),linear-gradient(to_bottom,#0D1628_1px,transparent_1px)] bg-[size:3.5rem_3.5rem] opacity-20"
      />

      <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Crisp SaaS Product Suite Header */}
        <SaasReveal className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 mb-8">
          <div className="max-w-2xl">
            <div className="liquid-glass-pill inline-flex items-center gap-2 px-3 py-1 rounded-full text-cyan-100/85 text-[10.5px] font-mono font-semibold uppercase tracking-[0.12em] mb-3">
              <Terminal className="w-3.5 h-3.5 text-[#22D3EE]" />
              Interactive Cloud Sandbox
            </div>
            <h2 className="text-3xl sm:text-4xl lg:text-[2.75rem] font-display font-bold tracking-[-0.03em] leading-[1.12] text-balance">
              <span className="heading-liquid-silver">Test Every</span>{" "}
              <span className="text-clinical-gradient">Autonomous Engine</span>{" "}
              <span className="heading-liquid-silver">Live.</span>
            </h2>
          </div>

          <p className="text-sm sm:text-[15px] text-slate-400 font-body leading-[1.68] max-w-[48ch] text-pretty">
            Switch instantaneously across all six live RCM modules inside one unified control deck — backed by real X12 837P/835 parsers and Next.js API endpoints.
          </p>
        </SaasReveal>

        {/* Interactive Payer x CPT Simulator (Control Room vs Raw X12 EDI Diff) */}
        <DenialRiskSimulator />

        {/* Unified Cloud Console App Frame (Refractive Liquid Glass) */}
        <div className="liquid-glass rounded-3xl overflow-hidden">
          {/* Specular Top Accent Line */}
          <div
            className="h-[2px] w-full transition-all duration-500"
            style={{
              background: `linear-gradient(90deg, transparent, ${currentModule.accent}, #67E3F9, transparent)`,
            }}
          />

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

            <div className="flex items-center gap-2.5 text-[11px] font-mono">
              <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#0D1526] border border-[#1E293B] text-slate-300">
                <Activity className="w-3.5 h-3.5 text-[#34E8B8]" />
                {currentModule.latency}
              </span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#34E8B8]/10 border border-[#34E8B8]/30 text-[#34E8B8] font-semibold">
                <span className="w-1.5 h-1.5 rounded-full bg-[#34E8B8] animate-pulse" />
                Zero-PHI Sandbox
              </span>
            </div>
          </div>

          {/* Magnetic Spring Segmented Engine Dock */}
          <div className="px-4 sm:px-6 pt-4 pb-3 bg-[#080F1E] border-b border-[#1E293B]">
            <div
              role="tablist"
              aria-label="Live RCM Engines"
              className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2"
            >
              {ENGINE_MODULES.map((mod) => {
                const Icon = mod.icon;
                const isActive = activeTab === mod.id;
                return (
                  <button
                    key={mod.id}
                    role="tab"
                    type="button"
                    aria-selected={isActive}
                    onClick={() => setActiveTab(mod.id)}
                    className={`relative flex flex-col items-start justify-between gap-2 px-3.5 py-2.5 rounded-xl text-left transition-colors cursor-pointer border min-w-0 ${
                      isActive
                        ? "border-[#34E8B8]/40 text-[#F2F6FA]"
                        : "border-[#1E293B]/80 bg-[#0B1324]/70 text-slate-400 hover:text-slate-200 hover:border-slate-700"
                    }`}
                  >
                    {isActive && (
                      <motion.div
                        layoutId="saasWorkbenchTab"
                        transition={{ type: "spring", stiffness: 380, damping: 32 }}
                        className="absolute inset-0 rounded-xl bg-[#111E35] shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_0_24px_rgba(52,232,184,0.12)]"
                      />
                    )}
                    <div className="relative z-10 w-full flex items-center justify-between gap-1.5">
                      <span
                        className="shrink-0"
                        style={{ color: isActive ? mod.accent : "#64748B" }}
                      >
                        <Icon className="w-4 h-4" />
                      </span>
                      <span
                        className={`text-[9px] font-mono font-bold px-1.5 py-0.5 rounded border shrink-0 whitespace-nowrap ${
                          isActive
                            ? ""
                            : "bg-slate-200/75 dark:bg-[#09101E] border-slate-300/90 dark:border-[#1E293B] text-slate-600 dark:text-slate-400"
                        }`}
                        style={
                          isActive
                            ? {
                                color: mod.accent,
                                borderColor: `${mod.accent}45`,
                                backgroundColor: `${mod.accent}18`,
                              }
                            : undefined
                        }
                      >
                        {mod.badge}
                      </span>
                    </div>
                    <span className="relative z-10 text-xs font-semibold leading-snug">
                      {mod.shortLabel}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Active Engine Context Strip */}
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
              <p className="font-body leading-snug text-pretty">
                <span
                  className="font-mono font-semibold mr-2"
                  style={{ color: currentModule.accent }}
                >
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
