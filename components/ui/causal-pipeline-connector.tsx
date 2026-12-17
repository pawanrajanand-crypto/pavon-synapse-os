"use client";

import React, { useId } from "react";
import { motion } from "framer-motion";
import { Zap, GitCommit, Binary, Activity, Sparkles } from "lucide-react";
import { useAiMode } from "@/components/context/ai-mode-context";

interface CausalPipelineConnectorProps {
  label?: string;
  source?: string;
  target?: string;
  code?: string;
  className?: string;
}

export function CausalPipelineConnector({
  label = "CAUSAL REASONING BUS",
  source = "ANSI 837 Inbound",
  target = "Autonomous Remediation",
  code = "0.14ms ATTRIBUTION",
  className = "",
}: CausalPipelineConnectorProps) {
  const uid = useId();
  const { isAiMode, mode } = useAiMode();
  const glowColor = mode === "deep_causal" ? "#FF6B00" : isAiMode ? "#35E8FF" : "#20D9B7";

  return (
    <div className={`relative w-full py-4 overflow-hidden select-none bg-[#060A13] ${className}`}>
      {/* Background Micro Grid */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#0B132B_1px,transparent_1px),linear-gradient(to_bottom,#0B132B_1px,transparent_1px)] bg-[size:2rem_2rem] opacity-30 pointer-events-none" />

      {/* Center Illuminated Conduit Line */}
      <div className="relative w-full max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
        {/* Source Station */}
        <div className="flex items-center gap-2 px-3 py-1 rounded-md bg-[#0B1220] border border-[#1E293B] text-[11px] font-mono text-slate-300 shrink-0 shadow-sm">
          <Binary className="w-3.5 h-3.5 text-[#35E8FF]" />
          <span>{source}</span>
        </div>

        {/* Animated Laser Fiber Bus */}
        <div className="relative flex-1 h-6 flex items-center">
          {/* Base Track */}
          <div className="w-full h-[2px] bg-[#1E293B] relative" />
          
          {/* Glowing Animated Beam */}
          <div
            className="absolute inset-x-0 h-[2px] bg-gradient-to-r from-transparent via-[#35E8FF] to-transparent opacity-80"
            style={{
              boxShadow: `0 0 12px ${glowColor}`,
            }}
          />

          {/* Moving High-Speed Data Packet */}
          <motion.div
            className="absolute top-1/2 -translate-y-1/2 w-8 h-2 rounded-full bg-[#FFFFFF]"
            style={{
              boxShadow: `0 0 14px ${glowColor}, 0 0 24px ${glowColor}`,
            }}
            animate={{
              left: ["0%", "100%"],
              opacity: [0, 1, 1, 0],
            }}
            transition={{
              duration: 2.2,
              repeat: Infinity,
              ease: "linear",
            }}
          />

          {/* Center Micro-HUD Badge */}
          <div className="absolute left-1/2 -translate-x-1/2 top-1/2 -translate-y-1/2 px-2.5 py-0.5 rounded-full bg-[#070B13] border border-[#35E8FF]/40 text-[10px] font-mono text-[#35E8FF] flex items-center gap-1.5 shadow-lg shadow-black/80">
            <Zap className="w-3 h-3 text-[#20D9B7] animate-pulse" />
            <span className="font-semibold">{label}</span>
            <span className="text-slate-500">|</span>
            <span className="text-white">{code}</span>
          </div>
        </div>

        {/* Target Station */}
        <div className="flex items-center gap-2 px-3 py-1 rounded-md bg-[#0B1220] border border-[#1E293B] text-[11px] font-mono text-slate-300 shrink-0 shadow-sm">
          <Activity className="w-3.5 h-3.5 text-[#20D9B7]" />
          <span>{target}</span>
        </div>
      </div>
    </div>
  );
}
