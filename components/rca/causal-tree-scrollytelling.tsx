"use client";

import React, { useState, useRef } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { BrandLogo } from "@/components/ui/brand-logo";
import {
  GitFork,
  Cpu,
  Zap,
  AlertTriangle,
  CheckCircle2,
  Activity,
  Sparkles,
} from "lucide-react";

interface CausalStage {
  id: string;
  stepNumber: string;
  stageName: string;
  title: string;
  subtitle: string;
  treeRegion: "roots" | "core" | "trunk" | "canopy";
  glowColor: string;
  badge: string;
  description: string;
  upstreamFactors: { label: string; code: string; impact: string }[];
  resolutionMetric: { label: string; value: string; delta: string };
  actionTaken: string;
}

const CAUSAL_STAGES: CausalStage[] = [
  {
    id: "stage-roots",
    stepNumber: "STAGE 01",
    stageName: "Deep Circuit Roots",
    title: "Upstream Operational Breakdowns & Data Fractures",
    subtitle: "Where denials are silently seeded days or weeks before claim generation",
    treeRegion: "roots",
    glowColor: "#F43F5E",
    badge: "Origin Ingestion Layer",
    description:
      "Hospital denials do not start in the billing office—they are born in patient registration, scheduling omissions, and operative documentation gaps. The circuit roots ingest fragmented clinical and administrative signals across all intake channels.",
    upstreamFactors: [
      { label: "Front-Desk Coverage Expirations", code: "CARC CO-16", impact: "$1.42M At Risk" },
      { label: "Unauthenticated Add-On Surgical CPTs", code: "CARC CO-197", impact: "75 of 418 Claims" },
      { label: "LCD / NCCI Bundling Rule Drift", code: "CARC CO-97", impact: "343 of 418 Claims" },
    ],
    resolutionMetric: { label: "Root Prevention Potential", value: "86%", delta: "Preventable Upstream (Change Healthcare Index)" },
    actionTaken: "Roots intercept raw intake data, mapping demographic, clinical, and policy signals into the causal graph.",
  },
  {
    id: "stage-core",
    stepNumber: "STAGE 02",
    stageName: "Neural Causal Processor",
    title: "Deterministic Causal AI Core & Policy Engine",
    subtitle: "The centralized microprocessor isolating root cause breakdown mechanisms",
    treeRegion: "core",
    glowColor: "#35E8FF",
    badge: "Hardware Enclave Core",
    description:
      "At the center of the tree sits the Denial Control Room microprocessor. The silicon die evaluates multi-source EHR operative notes, clearinghouse EDI 835 remittances, and 1,200+ commercial payer policies, computing single-origin causal attribution in 0.14ms.",
    upstreamFactors: [
      { label: "Op-Note Natural Language Parsing", code: "NLP Cadence", impact: "Page 4 Operative Evidence" },
      { label: "Payer LCD Exception Verification", code: "LCD L34001", impact: "Medical Exception Match" },
      { label: "Zero-Retention Cryptographic Vault", code: "Safe Harbor Mode", impact: "Ephemeral Memory Only" },
    ],
    resolutionMetric: { label: "Causal Confidence", value: "98.4%", delta: "Zero Guesswork" },
    actionTaken: "Causal microprocessor identifies Intraoperative Add-on CPT 22853 as the deterministic root origin.",
  },
  {
    id: "stage-trunk",
    stepNumber: "STAGE 03",
    stageName: "High-Voltage Bus Highway",
    title: "Real-Time Clearinghouse Intercept & Timely Filing Bridge",
    subtitle: "High-speed vertical transmission before statutory filing windows expire",
    treeRegion: "trunk",
    glowColor: "#20D9B7",
    badge: "ANSI X12 Pipeline",
    description:
      "Triple high-voltage bus lines carry structured causal intelligence directly into electronic clearinghouse streams. Automated secondary payer discovery executes 5 days before timely filing deadlines lapse, rescuing high-dollar claims from permanent forfeiture.",
    upstreamFactors: [
      { label: "Medicare Secondary Payer Intercept", code: "EDI 270/271", impact: "Secondary MSP Located" },
      { label: "Electronic Re-Adjudication Engine", code: "ANSI 837P", impact: "4 Min Auto-Submission" },
      { label: "Timely Filing Clock Halt", code: "6 Days Left", impact: "$6,800 MRI Rescued" },
    ],
    resolutionMetric: { label: "Touch Time Reduction", value: "3.8m", delta: "-89% FTE Effort" },
    actionTaken: "Vertical bus streams electronic 837 re-adjudication and auto-generates ERISA-compliant legal appeal packets.",
  },
  {
    id: "stage-canopy",
    stepNumber: "STAGE 04",
    stageName: "Canopy of Cures & Overturns",
    title: "Downstream Cash Recovery & Permanent Recurrence Blocking",
    subtitle: "Every glowing light node represents an automated hospital resolution and paid claim",
    treeRegion: "canopy",
    glowColor: "#20D9B7",
    badge: "Overturn Network",
    description:
      "The branching canopy illuminates with glowing terminal nodes of confirmed cash recovery and permanent operational immunity. Hospital revenue cycle teams achieve autonomous overturns while automated EHR hard-stops block future recurrences forever.",
    upstreamFactors: [
      { label: "Spine Surgery CPT 22853 Overturned", code: "$8,700 Paid", impact: "94% Overturn Confirmed" },
      { label: "Lumbar MRI CO-22 Re-Adjudicated", code: "$6,800 Paid", impact: "89% Overturn Confirmed" },
      { label: "EHR Scheduling Hard-Stop Deployed", code: "Clinic B Rule", impact: "100% Recurrence Blocked" },
    ],
    resolutionMetric: { label: "Net Annual Yield", value: "+$1.84M", delta: "91.4% Overturn Velocity" },
    actionTaken: "All terminal nodes confirm payment receipt and push prophylactic hard-stops into Epic/Cerner templates.",
  },
];

export function CausalTreeScrollytelling() {
  const [activeStageIndex, setActiveStageIndex] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const active = CAUSAL_STAGES[activeStageIndex];

  return (
    <div
      ref={containerRef}
      className="relative w-full max-w-[1720px] mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-20 select-none"
    >
      {/* Section Header */}
      <div className="text-center max-w-4xl mx-auto mb-12 md:mb-16">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#35E8FF]/10 border border-[#35E8FF]/30 text-[#35E8FF] text-xs font-mono font-semibold uppercase tracking-wider mb-4 shadow-[0_0_15px_rgba(53,232,255,0.2)]">
          <GitFork className="w-3.5 h-3.5 text-[#20D9B7]" />
          <span>Interactive Causal Architecture</span>
          <span className="text-slate-600">|</span>
          <span className="text-[#20D9B7]">Scrollytelling Journey</span>
        </div>

        <h2 className="text-2xl sm:text-4xl lg:text-5xl font-heading font-medium text-white tracking-tight leading-[1.2]">
          Tracing the Root Cause:{" "}
          <strong className="keyword-cyan">From Upstream Roots</strong> to{" "}
          <strong className="keyword-teal">Canopy Recovery</strong>
        </h2>

        <p className="mt-4 text-sm sm:text-base text-[#A7B4C7] max-w-2xl mx-auto font-body leading-relaxed">
          Explore how the Denial Control Room neural microprocessor connects deep administrative fractures
          at the root to automated cash recovery and clinical immunity in the canopy.
        </p>

        {/* Interactive Quick-Stage Switcher Tabs (Balanced 2x2 Mobile / 4-Col Desktop) */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 max-w-4xl mx-auto mt-8">
          {CAUSAL_STAGES.map((stg, idx) => {
            const isSelected = activeStageIndex === idx;
            return (
              <button
                key={stg.id}
                type="button"
                onClick={() => setActiveStageIndex(idx)}
                className={`px-3 py-2 rounded-xl border text-xs font-mono transition-all flex items-center justify-center gap-2 cursor-pointer ${
                  isSelected
                    ? "bg-[#0E1E34] border-[#35E8FF] text-[#35E8FF] shadow-[0_0_16px_rgba(53,232,255,0.3)] font-bold"
                    : "bg-[#070D1A] border-[#1E293B] text-slate-400 hover:text-white hover:border-[#35E8FF]/40"
                }`}
              >
                <span
                  className="w-2 h-2 rounded-full shrink-0"
                  style={{ backgroundColor: isSelected ? stg.glowColor : "#64748B" }}
                />
                <span className="text-[10px] text-slate-500 shrink-0">{stg.stepNumber}</span>
                <span className="leading-snug text-left">{stg.stageName}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Scrollytelling Stage: 2-Column Responsive Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        {/* Left Column: Interactive Causal Circuit Tree Graphic with Embedded Website Logo */}
        <div className="lg:col-span-6 lg:sticky lg:top-24">
          <div className="relative rounded-3xl bg-[#050914] border border-[#1E293B] hover:border-[#35E8FF]/40 p-4 sm:p-6 shadow-2xl overflow-hidden transition-all group">
            {/* Ambient Background Radial Glow matching active stage */}
            <div
              className="absolute inset-0 opacity-25 blur-3xl transition-colors duration-700 pointer-events-none"
              style={{
                background: `radial-gradient(circle at 50% 60%, ${active.glowColor} 0%, transparent 70%)`,
              }}
            />

            {/* Top Telemetry Bar */}
            <div className="flex items-center justify-between pb-3 mb-3 border-b border-[#1E293B] text-xs font-mono text-slate-400">
              <div className="flex items-center gap-2">
                <BrandLogo size={24} />
                <span className="text-white font-bold tracking-wider">CAUSAL ROOT TREE</span>
                <span className="px-1.5 py-0.2 rounded bg-[#0D1B2A] text-[#35E8FF] border border-[#35E8FF]/30 text-[10px]">
                  v4.2 AI CORE
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full animate-ping" style={{ backgroundColor: active.glowColor }} />
                <span className="text-slate-300 font-bold uppercase">{active.treeRegion} ACTIVE</span>
              </div>
            </div>

            {/* The Causal Circuit Tree Visual Stage */}
            <div className="relative w-full aspect-[3/4] max-h-[620px] rounded-2xl overflow-hidden bg-black/60 border border-[#1E293B]/70 flex items-center justify-center">
              {/* Underlying User Image */}
              <Image
                src="/images/causal-root-tree.jpg"
                alt="Denial Control Room Causal Root Circuit Tree"
                fill
                priority
                className="object-contain filter contrast-125 saturate-110 select-none pointer-events-none"
              />

              {/* Dynamic Animated Overlays Based on Active Stage */}
              <AnimatePresence mode="wait">
                {/* Stage 1: Roots Glow (Bottom Region) */}
                {active.treeRegion === "roots" && (
                  <motion.div
                    key="overlay-roots"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.3 }}
                    className="absolute inset-x-0 bottom-0 h-[35%] pointer-events-none flex flex-col items-center justify-end p-4"
                  >
                    <div className="absolute inset-0 bg-gradient-to-t from-[#F43F5E]/30 via-[#F43F5E]/10 to-transparent blur-md" />
                    <motion.div
                      animate={{ scale: [1, 1.05, 1], opacity: [0.8, 1, 0.8] }}
                      transition={{ duration: 2, repeat: Infinity }}
                      className="relative z-10 px-3 py-1 rounded-full bg-[#18080C]/90 border border-rose-500/60 text-rose-300 text-xs font-mono font-bold shadow-[0_0_18px_rgba(244,63,94,0.6)] flex items-center gap-1.5"
                    >
                      <AlertTriangle className="w-3.5 h-3.5 text-rose-400" />
                      <span>UPSTREAM INTAKE FRACTURES DETECTED</span>
                    </motion.div>
                  </motion.div>
                )}

                {/* Stage 2: Microprocessor Core Glow (Center Region with Personalized Website Logo) */}
                {active.treeRegion === "core" && (
                  <motion.div
                    key="overlay-core"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.3 }}
                    className="absolute inset-x-0 top-[60%] -translate-y-1/2 flex flex-col items-center justify-center pointer-events-none"
                  >
                    {/* Concentric Holographic Pulse Rings around the Processor */}
                    <div className="relative flex items-center justify-center">
                      <div className="absolute w-28 h-28 rounded-2xl border-2 border-[#35E8FF] animate-ping opacity-35" />
                      <div className="absolute w-36 h-36 rounded-full border border-dashed border-[#20D9B7]/50 animate-[spin_20s_linear_infinite]" />
                      
                      {/* Personalized Website Logo Tag On Chip */}
                      <motion.div
                        animate={{ scale: [0.95, 1.05, 0.95] }}
                        transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut" }}
                        className="relative z-20 px-3 py-1 rounded-xl bg-[#081528]/95 border-2 border-[#35E8FF] text-white shadow-[0_0_25px_rgba(53,232,255,0.8)] flex items-center gap-2"
                      >
                        <BrandLogo size={24} />
                        <div className="text-left font-mono">
                          <div className="text-[10px] font-bold text-[#35E8FF]">DCR CAUSAL CHIP</div>
                          <div className="text-[8px] text-emerald-400 font-semibold">98.4% CONFIDENCE</div>
                        </div>
                      </motion.div>
                    </div>
                  </motion.div>
                )}

                {/* Stage 3: Vertical Trunk Bus Glow (Middle Highway) */}
                {active.treeRegion === "trunk" && (
                  <motion.div
                    key="overlay-trunk"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.3 }}
                    className="absolute inset-x-0 top-[35%] bottom-[25%] pointer-events-none flex flex-col items-center justify-center"
                  >
                    <div className="w-16 h-full bg-gradient-to-t from-[#35E8FF]/30 via-[#20D9B7]/30 to-[#35E8FF]/30 blur-md animate-pulse" />
                    <div className="relative z-10 px-3 py-1 rounded-full bg-[#081B24]/90 border border-[#20D9B7] text-[#20D9B7] text-xs font-mono font-bold shadow-[0_0_20px_#20D9B7] flex items-center gap-1.5">
                      <Zap className="w-3.5 h-3.5 text-[#35E8FF] animate-bounce" />
                      <span>CLEARINGHOUSE BUS STREAMING (ANSI 837)</span>
                    </div>
                  </motion.div>
                )}

                {/* Stage 4: Canopy Nodes Glow (Top Tree Region) */}
                {active.treeRegion === "canopy" && (
                  <motion.div
                    key="overlay-canopy"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.3 }}
                    className="absolute inset-x-0 top-0 h-[48%] pointer-events-none flex flex-col items-center justify-start p-4"
                  >
                    <div className="absolute inset-0 bg-gradient-to-b from-[#20D9B7]/25 via-[#35E8FF]/15 to-transparent blur-md" />
                    <motion.div
                      animate={{ scale: [1, 1.04, 1] }}
                      transition={{ duration: 2, repeat: Infinity }}
                      className="relative z-10 px-3.5 py-1 rounded-full bg-[#041D18]/95 border border-[#20D9B7] text-white text-xs font-mono font-bold shadow-[0_0_22px_rgba(32,217,183,0.7)] flex items-center gap-2"
                    >
                      <CheckCircle2 className="w-4 h-4 text-[#20D9B7]" />
                      <span>CANOPY IMMUNITY: +$1.84M CASH RECOVERED</span>
                    </motion.div>

                    {/* Interactive Node Callout Pins */}
                    <div className="w-full flex justify-between px-2 mt-auto text-[9px] font-mono text-white">
                      <span className="px-2 py-0.5 rounded bg-[#061B16] border border-[#20D9B7]/50 text-[#20D9B7]">
                        ● Spine $8.7k (94%)
                      </span>
                      <span className="px-2 py-0.5 rounded bg-[#061B16] border border-[#20D9B7]/50 text-[#35E8FF]">
                        ● MRI $6.8k (89%)
                      </span>
                      <span className="px-2 py-0.5 rounded bg-[#061B16] border border-[#20D9B7]/50 text-white">
                        ● EHR Lockout (100%)
                      </span>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Bottom Caption */}
            <div className="mt-3 pt-3 border-t border-[#1E293B] flex items-center justify-between text-[11px] font-mono text-slate-400">
              <span className="flex items-center gap-1.5">
                <Cpu className="w-3.5 h-3.5 text-[#35E8FF]" />
                Microchip Silicon: <strong className="text-white">Denial Control Room Core</strong>
              </span>
              <span className="text-[#20D9B7] font-semibold">1,200+ Payer Rules Synthesized</span>
            </div>
          </div>
        </div>

        {/* Right Column: Progressive Scrollytelling Narrative Cards */}
        <div className="lg:col-span-6 space-y-6">
          {CAUSAL_STAGES.map((stg, idx) => {
            const isSelected = activeStageIndex === idx;

            return (
              <motion.div
                key={stg.id}
                onClick={() => setActiveStageIndex(idx)}
                initial={{ opacity: 0.85, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: "some" }}
                transition={{ duration: 0.45, delay: idx * 0.08 }}
                className={`p-6 rounded-2xl border transition-all cursor-pointer relative overflow-hidden ${
                  isSelected
                    ? "bg-[#0A1224] border-[#35E8FF]/60 shadow-[0_15px_35px_-10px_rgba(53,232,255,0.25)] ring-1 ring-[#35E8FF]/30"
                    : "bg-[#070B14] border-[#1E293B] hover:border-[#1E293B]/80 hover:bg-[#080E1C] opacity-80 hover:opacity-100"
                }`}
              >
                {/* Left Active Glow Indicator Strip */}
                {isSelected && (
                  <div
                    className="absolute left-0 inset-y-0 w-1.5 shadow-[0_0_10px_currentColor]"
                    style={{ backgroundColor: stg.glowColor }}
                  />
                )}

                {/* Card Header */}
                <div className="flex items-center justify-between gap-2 mb-2">
                  <div className="flex items-center gap-2">
                    <span
                      className="px-2.5 py-0.5 rounded text-[10px] font-mono font-bold tracking-wider"
                      style={{
                        backgroundColor: `${stg.glowColor}20`,
                        color: stg.glowColor,
                        border: `1px solid ${stg.glowColor}40`,
                      }}
                    >
                      {stg.stepNumber} · {stg.stageName}
                    </span>
                    <span className="text-[10px] font-mono text-slate-500 uppercase">
                      {stg.badge}
                    </span>
                  </div>

                  {/* Active Selection Indicator */}
                  {isSelected && (
                    <span className="flex items-center gap-1 text-[10px] font-mono text-[#35E8FF] font-bold">
                      <Sparkles className="w-3 h-3 text-[#35E8FF]" />
                      ACTIVE STAGE
                    </span>
                  )}
                </div>

                {/* Title */}
                <h3 className="text-lg sm:text-xl font-heading font-medium text-white mb-1 leading-snug">
                  {stg.title}
                </h3>
                <p className="text-xs font-mono text-slate-400 mb-3">
                  {stg.subtitle}
                </p>

                {/* Narrative Description */}
                <p className="text-xs sm:text-sm text-slate-300 font-sans leading-relaxed mb-4">
                  {stg.description}
                </p>

                {/* Factors / Signal Breakdown Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 py-3 border-t border-[#1E293B] mb-3">
                  {stg.upstreamFactors.map((fac, fIdx) => (
                    <div
                      key={fIdx}
                      className="p-2 rounded-lg bg-[#060A13] border border-[#1E293B]/70"
                    >
                      <div className="text-[10px] font-mono text-slate-400 leading-snug">
                        {fac.label}
                      </div>
                      <div className="text-xs font-mono font-bold text-white mt-0.5">
                        {fac.code}
                      </div>
                      <div
                        className="text-[10px] font-mono font-semibold mt-0.5"
                        style={{ color: stg.glowColor }}
                      >
                        {fac.impact}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Stage Resolution Metric & Action Box */}
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 p-3 rounded-xl bg-[#08101E] border border-[#1E293B]">
                  <div className="flex items-center gap-2">
                    <div
                      className="p-2 rounded-lg"
                      style={{ backgroundColor: `${stg.glowColor}15` }}
                    >
                      <Activity className="w-4 h-4" style={{ color: stg.glowColor }} />
                    </div>
                    <div>
                      <div className="text-[10px] font-mono text-slate-400 uppercase">
                        {stg.resolutionMetric.label}
                      </div>
                      <div className="text-sm font-bold font-heading text-white">
                        {stg.resolutionMetric.value}{" "}
                        <span className="text-[10px] font-mono font-semibold text-emerald-400">
                          ({stg.resolutionMetric.delta})
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="text-[11px] font-sans text-slate-300 italic border-l sm:border-l sm:pl-3 border-[#1E293B] max-w-xs">
                    &ldquo;{stg.actionTaken}&rdquo;
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
