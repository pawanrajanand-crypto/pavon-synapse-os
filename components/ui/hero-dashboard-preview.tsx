"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowRight,
  CheckCircle2,
  AlertTriangle,
  BrainCircuit,
  ChevronRight,
  Zap,
  Activity,
  Layers,
} from "lucide-react";
import Link from "next/link";
import { NeuralSynapseVisualizer } from "@/components/ui/neural-synapse-visualizer";

interface ProgressionStage {
  id: number;
  label: string;
  badge: string;
  status: string;
  claimId: string;
  payer: string;
  billed: string;
  code: string;
  riskScore: number;
  rootCause: string;
  probability: string;
  resolution: string;
}

const stages: ProgressionStage[] = [
  {
    id: 1,
    label: "1. Claim Received (837P)",
    badge: "Inbound Pipeline",
    status: "EDI Ingested",
    claimId: "CLM-90214",
    payer: "UnitedHealthcare Commercial",
    billed: "$4,850.00",
    code: "Pending Adjudication",
    riskScore: 24,
    rootCause:
      "Pre-submission scrub initiated. Validating CPT 73721 against medical necessity LCD policy.",
    probability: "--",
    resolution: "Scrubbing ANSI X12 837 loop elements and NCCI edit modifier pairs.",
  },
  {
    id: 2,
    label: "2. Denial Risk Analysis (835)",
    badge: "CAS Deconstruction",
    status: "Adverse Remit Triggered",
    claimId: "CLM-90214",
    payer: "UnitedHealthcare Commercial",
    billed: "$4,850.00",
    code: "CO-197 / N704",
    riskScore: 89,
    rootCause:
      "CAS group CO detected. Precertification/authorization absent for advanced musculoskeletal MRI.",
    probability: "54% Baseline",
    resolution:
      "Categorizing denial impact and checking for retrospective auth exception criteria.",
  },
  {
    id: 3,
    label: "3. Root Cause Identified",
    badge: "Causal Diagnosis",
    status: "Systemic Origin Mapped",
    claimId: "CLM-90214",
    payer: "UnitedHealthcare Commercial",
    billed: "$4,850.00",
    code: "CO-197 / N704",
    riskScore: 94,
    rootCause:
      "Clinic B scheduling lead-time failure: Urgent MRI booked <36h before encounter without payer pre-notification.",
    probability: "94% with Retro Proof",
    resolution:
      "Emergency department triage records confirm acute motor weakness; qualifies under Prudent Layperson standard.",
  },
  {
    id: 4,
    label: "4. Recommended Resolution",
    badge: "Appeal Ready",
    status: "Ready for Approval",
    claimId: "CLM-90214",
    payer: "UnitedHealthcare Commercial",
    billed: "$4,850.00",
    code: "CO-197 Reconsidered",
    riskScore: 12,
    rootCause:
      "Remedy active: Automated scheduling hard-stop committed to Cadence master file.",
    probability: "94% Win Likelihood",
    resolution:
      "ERISA Expedited Reconsideration packet generated with 3 chart citations. Ready for 1-click supervisor sign-off.",
  },
];

export function HeroDashboardPreview() {
  const [viewMode, setViewMode] = useState<"synapse" | "workflow" | "split">("synapse");
  const [currentStageIndex, setCurrentStageIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentStageIndex((prev) => (prev + 1) % stages.length);
    }, 4200);
    return () => clearInterval(timer);
  }, []);

  const current = stages[currentStageIndex];

  return (
    <div className="relative w-full rounded-[15px] bg-[#0B1220] overflow-hidden font-sans">
      {/* Signature Core-Theme Top Accent Line */}
      <div className="h-[2px] w-full bg-gradient-to-r from-[#34E8B8]/20 via-[#67E3F9] to-[#34E8B8]/20" />

      {/* Top Application Bar with Mode Tabs */}
      <div className="bg-[#070B13] border-b border-[#1E293B] px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs text-[#A7B4C7]">
        {/* Left: Window Dots & App URL */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-500/80" />
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500/80" />
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/80" />
          </div>
          <span className="hidden sm:inline-block font-mono text-slate-400 text-[11px] border-l border-[#1E293B] pl-3">
            app.denialcontrolroom.io/neural-synapse-v6
          </span>
        </div>

        {/* Center: Interactive Mode Switcher (Zero Mobile Wrap/Occlusion) */}
        <div className="flex items-center gap-1 p-1 rounded-xl bg-[#0F172A] border border-[#1E293B] max-w-full">
          <button
            type="button"
            onClick={() => setViewMode("synapse")}
            className={`px-2.5 sm:px-3 py-1 rounded-lg text-[11px] sm:text-xs font-mono transition-all flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
              viewMode === "synapse"
                ? "bg-gradient-to-r from-[#34E8B8] to-[#67E3F9] text-[#070B13] font-bold shadow-[0_0_12px_rgba(103,227,249,0.35)]"
                : "text-slate-400 hover:text-white"
            }`}
          >
            <Zap className="w-3 h-3 fill-current shrink-0" />
            <span className="hidden sm:inline">Neural Synapse v6</span>
            <span className="sm:hidden">Synapse v6</span>
          </button>

          <button
            type="button"
            onClick={() => setViewMode("workflow")}
            className={`px-2.5 sm:px-3 py-1 rounded-lg text-[11px] sm:text-xs font-mono transition-all flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
              viewMode === "workflow"
                ? "bg-[#1E293B] text-[#67E3F9] font-bold border border-[#67E3F9]/40 shadow-sm"
                : "text-slate-400 hover:text-white"
            }`}
          >
            <Activity className="w-3 h-3 shrink-0" />
            <span className="hidden sm:inline">Remittance Flow</span>
            <span className="sm:hidden">Remit Flow</span>
          </button>

          <button
            type="button"
            onClick={() => setViewMode("split")}
            className={`hidden lg:flex px-3 py-1 rounded-lg text-xs font-mono transition-all items-center gap-1.5 whitespace-nowrap cursor-pointer ${
              viewMode === "split"
                ? "bg-[#1E293B] text-[#34E8B8] font-bold border border-[#34E8B8]/40 shadow-sm"
                : "text-slate-400 hover:text-white"
            }`}
          >
            <Layers className="w-3 h-3 shrink-0" />
            <span>Split Deck</span>
          </button>
        </div>

        {/* Right: Live Stream Status */}
        <div className="flex items-center gap-3 text-[11px] font-mono">
          <span className="flex items-center gap-1.5 text-[#34E8B8]">
            <span className="w-1.5 h-1.5 rounded-full bg-[#34E8B8] animate-ping" />
            Live ANSI 835 Stream
          </span>
          <span className="text-[#64748B] hidden md:inline">|</span>
          <span className="text-slate-400 hidden md:inline">Safe Harbor Active</span>
        </div>
      </div>

      {/* Main Theme Spotlight Strip — Anchors the Entire Site's Thesis Inside the Hero Card */}
      <div className="bg-gradient-to-r from-[#091529] via-[#0B1D36] to-[#081629] border-b border-[#1E3468]/70 px-4 py-2.5 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-2.5 text-xs">
        <div className="flex flex-wrap items-center gap-2.5 min-w-0">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-[#34E8B8]/15 border border-[#34E8B8]/35 text-[#34E8B8] font-mono font-bold text-[10px] uppercase tracking-wider shrink-0 whitespace-nowrap">
            <BrainCircuit className="w-3 h-3" />
            Control Plane · Upstream Denial OS
          </span>
          <span className="text-[#E2ECF5] font-body text-xs sm:text-[13px] leading-relaxed text-pretty">
            Trace every <span className="font-mono text-[#FB7D95] font-semibold">835</span> denial back to{" "}
            <span className="text-[#67E3F9] font-medium">Scheduling &amp; Prior Auth</span> — and cure the root cause before claims drop.
          </span>
        </div>

        <div className="hidden xl:flex items-center gap-2 font-mono text-[10px] shrink-0">
          <span className="px-2 py-0.5 rounded bg-[#070B13]/80 border border-[#1E293B] text-[#67E3F9]">
            140ms Causal RCA
          </span>
          <span className="px-2 py-0.5 rounded bg-[#070B13]/80 border border-[#1E293B] text-[#34E8B8]">
            6-Gate 837P Guard
          </span>
          <span className="px-2 py-0.5 rounded bg-[#070B13]/80 border border-[#1E293B] text-[#F2C97D]">
            79 CARCs · 8 Payers
          </span>
        </div>
      </div>

      {/* Mode 1: Full Neural Synapse v6.0 Clinical Neuro-RCM Engine */}
      {viewMode === "synapse" && (
        <motion.div
          key="mode-synapse"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          className="p-3 sm:p-5 bg-[#040B28] bg-[radial-gradient(ellipse_at_center,rgba(12,33,99,0.55)_0%,rgba(4,11,40,1)_85%)]"
        >
          <NeuralSynapseVisualizer />
        </motion.div>
      )}

      {/* Mode 2: Remittance Workflow (Stages 1-4) */}
      {viewMode === "workflow" && (
        <motion.div
          key="mode-workflow"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
        >
          {/* Progression Stepper Bar */}
          <div className="bg-[#101827] border-b border-[#1E293B] px-4 py-2.5 overflow-x-auto scrollbar-none">
            <div className="flex items-center justify-between min-w-[580px] gap-2">
              {stages.map((stage, idx) => (
                <button
                  key={stage.id}
                  onClick={() => setCurrentStageIndex(idx)}
                  className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-mono transition-all cursor-pointer ${
                    currentStageIndex === idx
                      ? "bg-[#151F30] text-[#20D9B7] border border-[#20D9B7]/40 shadow-sm"
                      : "text-[#A7B4C7] hover:text-white"
                  }`}
                >
                  <span
                    className={`w-4 h-4 rounded-full flex items-center justify-center text-[10px] font-bold ${
                      currentStageIndex === idx
                        ? "bg-[#20D9B7] text-[#070B13]"
                        : "bg-[#1E293B] text-slate-400"
                    }`}
                  >
                    {stage.id}
                  </span>
                  <span className="whitespace-nowrap font-medium">{stage.label}</span>
                  {idx < stages.length - 1 && (
                    <ChevronRight className="w-3.5 h-3.5 text-slate-600 ml-1" />
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Main Dashboard Canvas Area */}
          <div className="p-4 sm:p-6 bg-[#070B13]">
            <AnimatePresence mode="wait">
              <motion.div
                key={current.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.3 }}
                className="space-y-4"
              >
                {/* Top Stat Strip */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="bg-[#101827] border border-[#1E293B] p-3 rounded-xl">
                    <span className="text-[11px] text-[#A7B4C7] block font-mono">Claim ID</span>
                    <span className="text-white font-mono font-bold text-sm">
                      {current.claimId}
                    </span>
                  </div>
                  <div className="bg-[#101827] border border-[#1E293B] p-3 rounded-xl">
                    <span className="text-[11px] text-[#A7B4C7] block font-mono">Billed Amount</span>
                    <span className="text-white font-mono font-bold text-sm tabular-nums">
                      {current.billed}
                    </span>
                  </div>
                  <div className="bg-[#101827] border border-[#1E293B] p-3 rounded-xl">
                    <span className="text-[11px] text-[#A7B4C7] block font-mono">
                      Denial Risk Score
                    </span>
                    <span
                      className={`font-mono font-bold text-sm tabular-nums ${
                        current.riskScore > 50 ? "text-[#F87171]" : "text-[#22C55E]"
                      }`}
                    >
                      {current.riskScore}/100 ({current.riskScore > 50 ? "Critical" : "Mitigated"})
                    </span>
                  </div>
                  <div className="bg-[#101827] border border-[#1E293B] p-3 rounded-xl">
                    <span className="text-[11px] text-[#A7B4C7] block font-mono">
                      Recovery Probability
                    </span>
                    <span className="text-[#20D9B7] font-mono font-bold text-sm tabular-nums">
                      {current.probability}
                    </span>
                  </div>
                </div>

                {/* Central Diagnostic Card */}
                <div className="bg-[#0B1220] border border-[#1E293B] rounded-xl p-4 sm:p-5">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 mb-3 border-b border-[#1E293B]">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono text-[#A7B4C7]">Payer:</span>
                      <span className="text-xs font-bold text-white">{current.payer}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] font-mono text-[#F87171] bg-rose-500/10 border border-rose-500/20 px-2 py-0.5 rounded">
                        Code: {current.code}
                      </span>
                      <span className="text-[11px] font-mono text-[#20D9B7] bg-[#20D9B7]/10 border border-[#20D9B7]/20 px-2 py-0.5 rounded font-bold">
                        {current.status}
                      </span>
                    </div>
                  </div>

                  {/* Identified Root Cause */}
                  <div className="space-y-3 font-mono text-xs">
                    <div className="p-3 rounded-lg bg-[#101827] border border-[#1E293B]">
                      <span className="text-amber-400 font-bold mb-1 flex items-center gap-1.5">
                        <AlertTriangle className="w-3.5 h-3.5" />
                        Systemic Root Cause:
                      </span>
                      <p className="text-slate-300 font-sans text-xs leading-relaxed">
                        {current.rootCause}
                      </p>
                    </div>

                    {/* Recommended Resolution */}
                    <div className="p-3 rounded-lg bg-[#070B13] border border-[#20D9B7]/30">
                      <span className="text-[#20D9B7] font-bold mb-1 flex items-center gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        AI Recommended Resolution & Action:
                      </span>
                      <p className="text-slate-200 font-sans text-xs leading-relaxed">
                        {current.resolution}
                      </p>
                    </div>
                  </div>

                  {/* Action Footer */}
                  <div className="mt-4 pt-3 border-t border-[#1E293B] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
                    <div className="flex items-center gap-2 text-slate-400 font-mono text-[11px]">
                      <BrainCircuit className="w-4 h-4 text-[#20D9B7]" />
                      <span>AI Confidence: 98.4% · LCD L34201 Validated</span>
                    </div>

                    <div className="flex items-center gap-2 w-full sm:w-auto">
                      <Link
                        href="/dashboard"
                        className="w-full sm:w-auto px-4 py-2 rounded-lg bg-[#20D9B7] hover:bg-[#00BFA5] text-[#070B13] font-bold text-xs flex items-center justify-center gap-1.5 transition-all shadow-md"
                      >
                        <span>Inspect in Work Queue</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </motion.div>
      )}

      {/* Mode 3: Unified Split Command Deck (Both Side-by-Side) */}
      {viewMode === "split" && (
        <motion.div
          key="mode-split"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          className="p-4 sm:p-6 bg-[#040B28] bg-[radial-gradient(ellipse_at_center,rgba(12,33,99,0.55)_0%,rgba(4,11,40,1)_85%)] grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
        >
          {/* Left Column: Neural Synapse */}
          <div className="lg:col-span-7">
            <NeuralSynapseVisualizer />
          </div>

          {/* Right Column: Tactical Remittance Diagnostic */}
          <div className="lg:col-span-5 space-y-4">
            <div className="bg-[#0B1220] border border-[#1E293B] rounded-xl p-4">
              <div className="flex items-center justify-between pb-3 mb-3 border-b border-[#1E293B]">
                <span className="text-xs font-mono text-white font-bold flex items-center gap-1.5">
                  <Activity className="w-3.5 h-3.5 text-[#20D9B7]" />
                  Active Claim Synapse
                </span>
                <span className="text-[10px] font-mono text-[#F87171] bg-rose-500/10 border border-rose-500/20 px-2 py-0.5 rounded">
                  {current.code}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2 mb-3 font-mono text-xs">
                <div className="p-2 rounded bg-[#101827] border border-[#1E293B]">
                  <div className="text-[10px] text-slate-400">Claim ID</div>
                  <div className="text-white font-bold">{current.claimId}</div>
                </div>
                <div className="p-2 rounded bg-[#101827] border border-[#1E293B]">
                  <div className="text-[10px] text-slate-400">Billed</div>
                  <div className="text-white font-bold">{current.billed}</div>
                </div>
              </div>

              <div className="p-3 rounded-lg bg-[#101827] border border-[#1E293B] mb-3">
                <span className="text-amber-400 font-mono text-[11px] font-bold block mb-1">
                  Root Cause Diagnosis:
                </span>
                <p className="text-slate-300 font-sans text-xs leading-relaxed">
                  {current.rootCause}
                </p>
              </div>

              <div className="p-3 rounded-lg bg-[#070B13] border border-[#20D9B7]/30 mb-4">
                <span className="text-[#20D9B7] font-mono text-[11px] font-bold block mb-1">
                  Automated Overturn Action:
                </span>
                <p className="text-slate-200 font-sans text-xs leading-relaxed">
                  {current.resolution}
                </p>
              </div>

              <Link
                href="/dashboard"
                className="w-full py-2 px-3 rounded-lg bg-[#20D9B7] hover:bg-[#00BFA5] text-[#070B13] font-bold text-xs flex items-center justify-center gap-1.5 transition-all shadow-md"
              >
                <span>Launch Full Adjudication Suite</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
}
