"use client";

import React from "react";
import { useAccessibility } from "@/components/context/accessibility-context";

interface ClinicalPulseOrbProps {
  paused?: boolean;
  /** Short monospace reaction code tied to the active viewport section */
  statusCode?: string;
  /** Short human-readable tooltip / section state */
  statusLabel?: string;
}

/**
 * PavON Provider Bot Guide Badge (2027 Tactical-Shield Edition)
 * Sleek, professional matte-navy + teal robotic sentinel — zero cartoon aesthetics,
 * zero rainbow glow, and zero chrome shine (chrome shine belongs only to the BrandLogo).
 */
export function ClinicalPulseOrb({
  paused = false,
  statusCode = "READY",
  statusLabel = "PavON Copilot",
}: ClinicalPulseOrbProps) {
  const { reducedMotion } = useAccessibility();
  const isPaused = paused || reducedMotion;

  return (
    <div
      className="group/orb relative flex items-center gap-2 select-none"
      style={{ contain: "layout style paint", transform: "translateZ(0)" }}
    >
      {/* Contextual mono section reaction chip (desktop/tablet) */}
      <div className="hidden sm:flex flex-col items-end px-2.5 py-1.5 rounded-lg bg-[#050A16]/94 border border-white/[0.12] group-hover/orb:border-[#34E8B8]/45 shadow-[0_8px_22px_rgba(2,6,20,0.68)] transition-colors pointer-events-none">
        <span className="text-[9px] font-mono font-bold tracking-[0.12em] text-[#34E8B8] leading-none tabular-nums keep-light-ink">
          {statusCode}
        </span>
        <span className="mt-1 text-[10px] font-mono text-slate-300 leading-none whitespace-nowrap keep-light-ink">
          {statusLabel}
        </span>
      </div>

      {/* Compact Tactical Provider Bot Unit */}
      <div className="relative flex flex-col items-center justify-center">
        {/* Outer Subtle Teal Status Ring (GPU transform/opacity only) */}
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute -inset-1 rounded-2xl border border-[#34E8B8]/35 ${
            isPaused ? "opacity-35" : "pavon-orb-pulse"
          }`}
        />

        {/* Matte Navy Armored Chassis */}
        <div
          className="relative w-[50px] h-[50px] sm:w-[54px] sm:h-[54px] rounded-2xl overflow-hidden flex flex-col items-center justify-center border border-[#34E8B8]/45 group-hover/orb:border-[#34E8B8]/85 transition-colors duration-200 shadow-[0_12px_28px_-4px_rgba(2,8,23,0.82),0_0_16px_rgba(52,232,184,0.18)]"
          style={{
            background:
              "linear-gradient(160deg, #0F1E36 0%, #071021 58%, #040812 100%)",
          }}
        >
          {/* Minimal Top Precision Notch */}
          <span
            aria-hidden="true"
            className="w-5 h-[2px] rounded-full bg-[#34E8B8]/60 mb-1.5"
          />

          {/* Professional Visor + Twin Optical Slit Sensors (Zero Cartoon Eyes) */}
          <div className="relative w-[34px] h-[16px] rounded-[5px] bg-[#02060E] border border-white/[0.14] flex items-center justify-center gap-2 shadow-[inset_0_2px_6px_rgba(0,0,0,0.85)]">
            <span
              className={`w-[7px] h-[3.5px] rounded-[1px] bg-[#34E8B8] shadow-[0_0_6px_rgba(52,232,184,0.85)] transition-transform duration-200 ${
                isPaused ? "" : "group-hover/orb:scale-x-125"
              }`}
            />
            <span
              className={`w-[7px] h-[3.5px] rounded-[1px] bg-[#34E8B8] shadow-[0_0_6px_rgba(52,232,184,0.85)] transition-transform duration-200 ${
                isPaused ? "" : "group-hover/orb:scale-x-125"
              }`}
            />
          </div>

          {/* Lower Defense Core Bar */}
          <div className="mt-1.5 flex items-center gap-1">
            <span className="w-1 h-1 rounded-full bg-[#34E8B8]" />
            <span className="w-4 h-[1.5px] bg-white/[0.22]" />
            <span className="w-1 h-1 rounded-full bg-white/[0.35]" />
          </div>
        </div>

        {/* Crisp High-Contrast Monospace Name Tag */}
        <span className="-mt-1.5 relative z-20 px-1.5 py-0.5 rounded bg-[#050A16]/96 border border-[#34E8B8]/40 text-[8.5px] font-mono font-bold tracking-[0.12em] text-[#E6FAFF] shadow-[0_4px_10px_rgba(2,6,20,0.75)] leading-none keep-light-ink">
          PAVON
        </span>
      </div>
    </div>
  );
}
