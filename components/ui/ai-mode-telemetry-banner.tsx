"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useAiMode, AiModeType } from "@/components/context/ai-mode-context";
import {
  Sparkles,
  Cpu,
  Activity,
  Zap,
  ShieldCheck,
  Flame,
  Radio,
  Sliders,
  ChevronRight,
  TrendingUp,
  Terminal,
  CheckCircle2,
} from "lucide-react";

export function AiModeTelemetryBanner() {
  const { isAiMode, mode, setMode, toggleAiMode, telemetry } = useAiMode();
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="relative z-30 w-full bg-[#050811] border-b border-[#1E293B] text-slate-300 font-mono text-xs overflow-hidden">
      {/* Subtle Glowing Conduit Backing */}
      <div className="absolute inset-0 bg-gradient-to-r from-[#35E8FF]/5 via-[#20D9B7]/5 to-[#FF6B00]/5 pointer-events-none" />

      {/* Main Bar */}
      <div className="w-full max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex flex-wrap items-center justify-between gap-3">
        {/* Left: AI Mode Indicator & Toggle */}
        <div className="flex items-center gap-3">
          <button
            onClick={toggleAiMode}
            type="button"
            className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-[11px] font-semibold transition-all border shadow-sm ${
              isAiMode
                ? "bg-[#20D9B7]/15 text-[#20D9B7] border-[#20D9B7]/40 shadow-[0_0_12px_rgba(32,217,183,0.3)]"
                : "bg-slate-800 text-slate-400 border-slate-700"
            }`}
          >
            <span
              className={`w-2 h-2 rounded-full ${
                isAiMode ? "bg-[#20D9B7] animate-ping" : "bg-slate-500"
              }`}
            />
            <span className="font-heading tracking-wide">
              {isAiMode ? "AI MODE: ACTIVE" : "AI MODE: STANDBY"}
            </span>
          </button>

          {/* Mode Selector Radio Pills */}
          <div className="hidden md:flex items-center bg-[#0B1220] rounded-lg p-0.5 border border-[#1E293B]">
            {[
              { id: "autonomous", label: "Autonomous", icon: Zap },
              { id: "copilot", label: "PavON Bridge", icon: Sliders },
              { id: "deep_causal", label: "Deep Causal Audit", icon: Flame },
            ].map((m) => {
              const Icon = m.icon;
              const isActive = mode === m.id;
              return (
                <button
                  key={m.id}
                  onClick={() => setMode(m.id as AiModeType)}
                  className={`flex items-center gap-1.5 px-2.5 py-0.5 rounded text-[11px] transition-all ${
                    isActive
                      ? "bg-[#151F30] text-[#35E8FF] border border-[#35E8FF]/40 font-semibold shadow-inner"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  <Icon className="w-3 h-3 text-[#35E8FF]" />
                  <span>{m.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Center: Live Streaming Telemetry Oscilloscope */}
        <div className="hidden xl:flex items-center gap-6 text-[11px]">
          {/* Animated Waveform SVG */}
          <div className="flex items-center gap-2">
            <Radio className="w-3.5 h-3.5 text-[#35E8FF] animate-pulse" />
            <span className="text-slate-400">Causal Waveform:</span>
            <svg className="w-24 h-5 overflow-visible" viewBox="0 0 100 20">
              <path
                d="M0 10 Q12 0 25 10 T50 10 T75 3 T90 18 T100 10"
                fill="none"
                stroke="#35E8FF"
                strokeWidth="1.8"
                strokeDasharray="120"
                className="animate-[pulseLineForward_2s_linear_infinite]"
              />
            </svg>
          </div>

          {/* Latency Meter */}
          <div className="flex items-center gap-1.5">
            <span className="text-slate-500">Latency:</span>
            <span className="text-[#20D9B7] font-bold">{telemetry.latencyMs}ms</span>
          </div>

          {/* Ingestion Rate */}
          <div className="flex items-center gap-1.5">
            <span className="text-slate-500">835 Stream:</span>
            <span className="text-[#F3FAFF] font-bold">
              {telemetry.claimsPerSec} claims/min
            </span>
          </div>

          {/* Recovered Cash */}
          <div className="flex items-center gap-1.5">
            <span className="text-slate-500">Rescued Today:</span>
            <span className="text-emerald-400 font-bold">
              ${telemetry.totalRescued.toLocaleString()}
            </span>
          </div>
        </div>

        {/* Right: 13 Denial Categories Badge & Expand Details */}
        <div className="flex items-center gap-3">
          <div className="hidden sm:inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-[#101827] border border-[#1E293B] text-[10px] text-slate-300">
            <ShieldCheck className="w-3 h-3 text-[#20D9B7]" />
            <span className="text-[#20D9B7] font-bold">13/13</span> Denial Categories Active
          </div>

          <button
            onClick={() => setExpanded(!expanded)}
            className="text-[11px] text-[#35E8FF] hover:text-[#78F0FF] flex items-center gap-1 underline underline-offset-2 transition-colors"
          >
            <span>{expanded ? "Hide Telemetry" : "Live Stream Log"}</span>
            <ChevronRight
              className={`w-3 h-3 transition-transform ${
                expanded ? "rotate-90" : ""
              }`}
            />
          </button>
        </div>
      </div>

      {/* Expanded Live Remit Stream Drawer */}
      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="border-t border-[#1E293B] bg-[#070B13]/95 backdrop-blur-md px-4 sm:px-6 lg:px-8 py-3"
          >
            <div className="flex items-center justify-between text-[11px] text-slate-400 mb-2 font-mono">
              <span className="flex items-center gap-2">
                <Terminal className="w-3.5 h-3.5 text-[#35E8FF]" />
                REAL-TIME REMITTANCE INGESTION STREAM (ANSI X12 835 / 837)
              </span>
              <span className="text-[#20D9B7]">
                Overturn Confidence: {telemetry.overturnConfidence}%
              </span>
            </div>

            <div className="space-y-1.5">
              {telemetry.recentEvents.map((evt) => (
                <div
                  key={evt.id}
                  className="grid grid-cols-1 md:grid-cols-6 gap-2 items-center p-2 rounded bg-[#0B1220] border border-[#1E293B] text-[11px] font-mono hover:border-[#35E8FF]/30 transition-colors"
                >
                  <div className="flex items-center gap-2 text-slate-400">
                    <span className="text-[#35E8FF] font-bold">{evt.id}</span>
                    <span className="text-[10px] text-slate-500">[{evt.timestamp}]</span>
                  </div>
                  <div className="text-white font-medium">{evt.payer}</div>
                  <div className="flex items-center gap-1 text-[#FF6B00]">
                    <span className="font-bold">{evt.code}</span>
                    <span className="text-slate-400 text-[10px]">({evt.category})</span>
                  </div>
                  <div className="text-emerald-400 font-bold">{evt.amount}</div>
                  <div className="text-slate-300 md:col-span-2 flex items-center justify-between">
                    <span className="line-clamp-1 text-slate-300">{evt.action}</span>
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 shrink-0 ml-2">
                      {evt.status.toUpperCase()}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
