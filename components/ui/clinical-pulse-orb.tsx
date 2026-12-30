"use client";

import React, { useId } from "react";
import { useAccessibility } from "@/components/context/accessibility-context";

interface ClinicalPulseOrbProps {
  paused?: boolean;
}

/**
 * Option A — Clinical Pulse Orb (Zero-Jank GPU Edition)
 * Uses pure GPU-composited CSS keyframes + layer containment (no animated SVG feGaussianBlur
 * or per-frame JS animation loops), staying locked at 60–120fps during heavy page scrolling.
 */
export function ClinicalPulseOrb({ paused = false }: ClinicalPulseOrbProps) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const { reducedMotion } = useAccessibility();
  const isPaused = paused || reducedMotion;
  const gradId = `pavon-ecg-${uid}`;

  return (
    <div
      className="group/orb relative flex flex-col items-center justify-center select-none w-[62px] sm:w-[68px]"
      style={{ contain: "layout style paint", transform: "translateZ(0)" }}
    >
      {/* Orb Stage */}
      <div className="relative w-[56px] h-[56px] sm:w-[62px] sm:h-[62px] flex items-center justify-center">
        {/* Outer Breathing Mint-Cyan Telemetry Ring (Pure GPU transform/opacity) */}
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute -inset-1 rounded-full border border-[#34F5C5]/55 ${
            isPaused ? "opacity-45" : "pavon-orb-pulse"
          }`}
        />

        {/* Secondary Orbiting Gate Node (Pure GPU rotate) */}
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute -inset-2 rounded-full ${
            isPaused ? "rotate-[35deg]" : "pavon-orb-orbit"
          }`}
        >
          <span className="absolute top-0 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-[#38BDF8] shadow-[0_0_8px_#38BDF8]" />
        </span>

        {/* Refractive Obsidian Clinical Glass Sphere */}
        <div
          className="relative w-full h-full rounded-full overflow-hidden flex items-center justify-center border border-[#34F5C5]/60 group-hover/orb:border-white/85 transition-colors duration-200 shadow-[0_10px_24px_-4px_rgba(2,8,23,0.72),0_0_20px_rgba(52,245,197,0.26),inset_0_1.5px_2px_rgba(255,255,255,0.45),inset_0_-6px_14px_rgba(56,189,248,0.18)]"
          style={{
            background:
              "radial-gradient(circle at 30% 22%, #18345c 0%, #0a172e 52%, #040914 100%)",
          }}
        >
          {/* Soft Upper Specular Glass Sheen */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-1.5 left-2.5 w-6 h-2.5 rounded-full bg-white/30 blur-[2px] -rotate-[22deg]"
          />

          {/* Subtle Internal Ambient Mint-Cyan Glow */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-2 rounded-full bg-[radial-gradient(circle_at_50%_58%,rgba(52,245,197,0.20),rgba(56,189,248,0.06)_55%,transparent_78%)]"
          />

          {/* Lightweight SVG ECG Pulse (No feGaussianBlur filter — pure stroke-dashoffset CSS) */}
          <svg
            viewBox="0 0 48 26"
            className="relative z-10 w-[38px] sm:w-[42px] h-[22px] overflow-visible drop-shadow-[0_0_4px_rgba(52,245,197,0.7)]"
            fill="none"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id={gradId} x1="0" y1="0" x2="48" y2="0" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#34F5C5" />
                <stop offset="58%" stopColor="#38BDF8" />
                <stop offset="100%" stopColor="#E0F2FE" />
              </linearGradient>
            </defs>

            {/* Ghost Baseline */}
            <path
              d="M2 13 H13 L17.5 4.5 L23.5 21.5 L28 9.5 L31.5 13 H46"
              stroke="rgba(255,255,255,0.2)"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {/* Pure CSS Sweeping Mint-Cyan Pulse Trace */}
            <path
              d="M2 13 H13 L17.5 4.5 L23.5 21.5 L28 9.5 L31.5 13 H46"
              stroke={`url(#${gradId})`}
              strokeWidth="2.35"
              strokeLinecap="round"
              strokeLinejoin="round"
              className={isPaused ? "" : "pavon-ecg-sweep"}
            />
          </svg>
        </div>
      </div>

      {/* Crisp High-Contrast Micro Name Badge (Readable Over Both Dark & Light Pages) */}
      <span className="-mt-1.5 relative z-20 px-2 py-0.5 rounded-full bg-[#060C1A]/95 border border-[#34F5C5]/40 text-[9px] font-mono font-bold tracking-[0.09em] text-[#E6FAFF] shadow-[0_4px_12px_rgba(2,6,20,0.65)] leading-none keep-light-ink">
        pavON
      </span>
    </div>
  );
}
