"use client";

import React from "react";
import { ShieldCheck } from "lucide-react";

interface ClinicalPulseOrbProps {
  paused?: boolean;
  statusCode?: string;
  statusLabel?: string;
}

/**
 * Professional Liquid Glass Provider-Bot Guide Dock (Clippy comeback, restrained)
 * Small glass dock bottom-right, reacts per section, opens sandbox/copilot.
 */
export function ClinicalPulseOrb({
  statusCode = "SHIELD",
  statusLabel = "Open Sandbox",
}: ClinicalPulseOrbProps) {
  return (
    <div
      className="group/orb relative flex items-center gap-2 select-none"
      style={{ contain: "layout style paint" }}
    >
      <div className="lg-glass-card flex items-center gap-2.5 pl-2 pr-3 py-1.5 !rounded-full group-hover/orb:border-white/40 transition-colors">
        <div className="relative w-8 h-8 rounded-full bg-white/[0.10] border border-white/25 flex items-center justify-center text-[#14C8B4] shrink-0">
          <ShieldCheck className="w-4 h-4" />
          <span
            aria-hidden="true"
            className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-[#14C8B4] ring-2 ring-[#06121F]"
          />
        </div>
        <div className="hidden sm:flex flex-col items-start leading-tight pr-0.5">
          <span className="font-mono text-[10px] font-semibold tracking-[0.06em] text-[#14C8B4]">
            {statusCode}
          </span>
          <span className="font-sans text-[11px] text-[#F2FAF8] whitespace-nowrap">
            {statusLabel}
          </span>
        </div>
      </div>
    </div>
  );
}
