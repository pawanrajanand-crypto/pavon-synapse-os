"use client";

import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { ShieldAlert, Crosshair, Sparkles, CheckCircle2 } from "lucide-react";
import { useAiMode } from "@/components/context/ai-mode-context";

interface DenialTarget {
  id: string;
  name: string;
  code: string;
  angle: number;
  distance: number;
  risk: number;
  winRate: string;
}

const TARGETS: DenialTarget[] = [
  { id: "T1", name: "Prior Auth", code: "CO-197", angle: 25, distance: 75, risk: 88, winRate: "89%" },
  { id: "T2", name: "Missing Info", code: "CO-16", angle: 55, distance: 45, risk: 92, winRate: "94%" },
  { id: "T3", name: "Med Necessity", code: "CO-50", angle: 90, distance: 68, risk: 74, winRate: "82%" },
  { id: "T4", name: "Timely Filing", code: "CO-29", angle: 120, distance: 82, risk: 65, winRate: "78%" },
  { id: "T5", name: "NCCI Bundling", code: "CO-97", angle: 155, distance: 50, risk: 95, winRate: "96%" },
  { id: "T6", name: "Eligibility", code: "PR-27", angle: 185, distance: 70, risk: 84, winRate: "91%" },
  { id: "T7", name: "Duplicate", code: "CO-18", angle: 215, distance: 38, risk: 98, winRate: "99%" },
  { id: "T8", name: "Coordination", code: "PR-22", angle: 245, distance: 62, risk: 80, winRate: "88%" },
  { id: "T9", name: "Fee Schedule", code: "CO-45", angle: 275, distance: 55, risk: 72, winRate: "85%" },
  { id: "T10", name: "Auth Lapsed", code: "CO-15", angle: 305, distance: 78, risk: 81, winRate: "84%" },
  { id: "T11", name: "Non-Covered", code: "PR-204", angle: 335, distance: 85, risk: 60, winRate: "71%" },
  { id: "T12", name: "Billing Syntax", code: "CO-4", angle: 360, distance: 48, risk: 91, winRate: "93%" },
];

export function DenialRadarScan({ className = "" }: { className?: string }) {
  const { isAiMode, mode } = useAiMode();
  const [selectedTarget, setSelectedTarget] = useState<DenialTarget>(TARGETS[0]);

  // Rotate selected target every 3.5s automatically if not interacting
  useEffect(() => {
    const timer = setInterval(() => {
      setSelectedTarget((prev) => {
        const nextIndex = (TARGETS.findIndex((t) => t.id === prev.id) + 1) % TARGETS.length;
        return TARGETS[nextIndex];
      });
    }, 3200);
    return () => clearInterval(timer);
  }, []);

  return (
    <div
      className={`relative rounded-2xl bg-[#060A13] border border-[#1E293B] p-5 overflow-hidden flex flex-col md:flex-row items-center gap-6 shadow-2xl ${className}`}
    >
      {/* Top Background Glow */}
      <div className="absolute -top-24 -left-24 w-60 h-60 bg-[#35E8FF]/10 rounded-full blur-3xl pointer-events-none" />

      {/* Circular Radar Screen */}
      <div className="relative w-64 h-64 shrink-0 flex items-center justify-center">
        {/* Concentric Radar Rings */}
        <div className="absolute inset-0 rounded-full border border-[#1E293B]" />
        <div className="absolute inset-8 rounded-full border border-[#1E293B]/70" />
        <div className="absolute inset-16 rounded-full border border-[#1E293B]/50" />
        <div className="absolute inset-24 rounded-full border border-[#20D9B7]/20" />

        {/* Crosshair Lines */}
        <div className="absolute inset-x-0 top-1/2 h-[1px] bg-[#1E293B]" />
        <div className="absolute inset-y-0 left-1/2 w-[1px] bg-[#1E293B]" />

        {/* Rotating Radar Scanner Beam */}
        <motion.div
          className="absolute inset-0 rounded-full pointer-events-none"
          style={{
            background:
              "conic-gradient(from 0deg, transparent 0deg, transparent 280deg, rgba(53, 232, 255, 0.25) 360deg)",
          }}
          animate={{ rotate: 360 }}
          transition={{ duration: 4.5, repeat: Infinity, ease: "linear" }}
        />

        {/* Center Scanner Core */}
        <div className="relative z-10 w-4 h-4 rounded-full bg-[#35E8FF] shadow-[0_0_12px_#35E8FF] flex items-center justify-center">
          <div className="w-1.5 h-1.5 rounded-full bg-white" />
        </div>

        {/* Target Blips */}
        {TARGETS.map((t) => {
          const rad = (t.angle * Math.PI) / 180;
          // Scale distance from center (center is at 128px, max radius ~115px)
          const r = (t.distance / 100) * 105;
          const x = 128 + r * Math.cos(rad);
          const y = 128 + r * Math.sin(rad);
          const isSelected = selectedTarget.id === t.id;

          return (
            <button
              key={t.id}
              onClick={() => setSelectedTarget(t)}
              className="absolute group -translate-x-1/2 -translate-y-1/2 transition-transform hover:scale-125 focus:outline-none z-20"
              style={{ left: `${x}px`, top: `${y}px` }}
              title={`${t.code}: ${t.name}`}
            >
              <div
                className={`w-3 h-3 rounded-full flex items-center justify-center transition-all ${
                  isSelected
                    ? "bg-[#35E8FF] shadow-[0_0_12px_#35E8FF] scale-125"
                    : "bg-[#20D9B7]/80 hover:bg-white"
                }`}
              >
                <div className="w-1 h-1 rounded-full bg-white" />
              </div>
              {isSelected && (
                <div className="absolute -top-6 left-1/2 -translate-x-1/2 px-1.5 py-0.5 rounded bg-[#0B1220] border border-[#35E8FF] text-[9px] font-mono text-[#35E8FF] whitespace-nowrap shadow-md pointer-events-none">
                  {t.code}
                </div>
              )}
            </button>
          );
        })}
      </div>

      {/* Target Details Panel */}
      <div className="flex-1 w-full font-mono">
        <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
          <span className="flex items-center gap-1.5 text-[#35E8FF] font-semibold">
            <Crosshair className="w-3.5 h-3.5 animate-spin" style={{ animationDuration: "8s" }} />
            RADAR TARGET LOCK [13/13 CATEGORIES]
          </span>
          <span className="text-[10px] px-2 py-0.5 rounded bg-[#101827] border border-[#1E293B] text-slate-400">
            AUTO-REMEDIATION READY
          </span>
        </div>

        <div className="p-3.5 rounded-xl bg-[#0B1220] border border-[#1E293B] space-y-2">
          <div className="flex items-center justify-between">
            <div className="text-base font-bold text-white flex items-center gap-2">
              <span className="text-[#35E8FF]">{selectedTarget.code}</span>
              <span className="text-slate-300 font-heading font-medium text-sm">
                {selectedTarget.name}
              </span>
            </div>
            <div className="text-xs px-2 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 font-bold">
              {selectedTarget.winRate} Overturn Likelihood
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 text-[11px] pt-1">
            <div className="bg-[#101827] p-2 rounded border border-[#1E293B]/60">
              <span className="text-slate-500 block text-[10px]">Causal Origin</span>
              <span className="text-slate-200 font-semibold">
                {selectedTarget.code === "CO-197"
                  ? "Scheduling Lead-Time <36h"
                  : selectedTarget.code === "CO-16"
                  ? "Box 24J NPI Mismatch"
                  : selectedTarget.code === "CO-97"
                  ? "Missing NCCI Modifier 59"
                  : "LCD/NCD Documentation Gap"}
              </span>
            </div>
            <div className="bg-[#101827] p-2 rounded border border-[#1E293B]/60">
              <span className="text-slate-500 block text-[10px]">Autonomous Action</span>
              <span className="text-[#20D9B7] font-semibold">
                {selectedTarget.code === "CO-197"
                  ? "ERISA Retro-Auth Packet"
                  : selectedTarget.code === "CO-16"
                  ? "Auto-Reconciled & Re-Billed"
                  : selectedTarget.code === "CO-97"
                  ? "Distinct Site Added"
                  : "LCD Citation Appended"}
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between text-[10px] text-slate-500 mt-2 px-1">
          <span>Scan Velocity: 482 claims/min</span>
          <span className="text-[#35E8FF]">Causal Attribution: 0.14ms</span>
        </div>
      </div>
    </div>
  );
}
