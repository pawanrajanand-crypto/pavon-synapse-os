"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ShieldCheck, Zap } from "lucide-react";

interface CarcFlipItem {
  code: string;
  label: string;
  cure: string;
  codeColor: string;
  borderColor: string;
  bgColor: string;
  dotColor: string;
}

const CARC_FLIP_ITEMS: CarcFlipItem[] = [
  {
    code: "CO-4",
    label: "Modifier Mismatch",
    cure: "CPT-Modifier Edit Scrub",
    codeColor: "text-[#B8A8FF]",
    borderColor: "border-[#B8A8FF]/45",
    bgColor: "bg-[#B8A8FF]/12",
    dotColor: "bg-[#B8A8FF]",
  },
  {
    code: "CO-11",
    label: "Dx-CPT Inconsistent",
    cure: "ICD-10 Specificity Crosswalk",
    codeColor: "text-[#67E3F9]",
    borderColor: "border-[#67E3F9]/45",
    bgColor: "bg-[#67E3F9]/12",
    dotColor: "bg-[#67E3F9]",
  },
  {
    code: "CO-16",
    label: "Missing Claim Info",
    cure: "837P Pre-Drop Scrub",
    codeColor: "text-[#F2C97D]",
    borderColor: "border-[#F2C97D]/45",
    bgColor: "bg-[#F2C97D]/12",
    dotColor: "bg-[#F2C97D]",
  },
  {
    code: "CO-18",
    label: "Exact Duplicate Claim",
    cure: "SHA-256 Shield + Freq 7",
    codeColor: "text-[#F2C97D]",
    borderColor: "border-[#F2C97D]/45",
    bgColor: "bg-[#F2C97D]/12",
    dotColor: "bg-[#F2C97D]",
  },
  {
    code: "CO-22",
    label: "COB Payer Sequence",
    cure: "Primary EOB + 271 Order",
    codeColor: "text-[#67E3F9]",
    borderColor: "border-[#67E3F9]/45",
    bgColor: "bg-[#67E3F9]/12",
    dotColor: "bg-[#67E3F9]",
  },
  {
    code: "CO-27",
    label: "Coverage Terminated",
    cure: "DOS 270 / 271 Pre-Check",
    codeColor: "text-[#FB7D95]",
    borderColor: "border-[#FB7D95]/45",
    bgColor: "bg-[#FB7D95]/12",
    dotColor: "bg-[#FB7D95]",
  },
  {
    code: "CO-29",
    label: "Timely Filing Expired",
    cure: "Clearinghouse Proof + Clock",
    codeColor: "text-[#FB7D95]",
    borderColor: "border-[#FB7D95]/45",
    bgColor: "bg-[#FB7D95]/12",
    dotColor: "bg-[#FB7D95]",
  },
  {
    code: "CO-50",
    label: "Medical Necessity",
    cure: "LCD / NCD Appeal Synthesis",
    codeColor: "text-[#67E3F9]",
    borderColor: "border-[#67E3F9]/45",
    bgColor: "bg-[#67E3F9]/12",
    dotColor: "bg-[#67E3F9]",
  },
  {
    code: "CO-97",
    label: "NCCI Bundling Edit",
    cure: "Modifier 25 / 59 / XS Audit",
    codeColor: "text-[#B8A8FF]",
    borderColor: "border-[#B8A8FF]/45",
    bgColor: "bg-[#B8A8FF]/12",
    dotColor: "bg-[#B8A8FF]",
  },
  {
    code: "CO-109",
    label: "Wrong Payer / MAC",
    cure: "Auto-Route Active Carrier",
    codeColor: "text-[#F2C97D]",
    borderColor: "border-[#F2C97D]/45",
    bgColor: "bg-[#F2C97D]/12",
    dotColor: "bg-[#F2C97D]",
  },
  {
    code: "CO-151",
    label: "Frequency / MUE Cap",
    cure: "MUE Limit + Clinical Notes",
    codeColor: "text-[#B8A8FF]",
    borderColor: "border-[#B8A8FF]/45",
    bgColor: "bg-[#B8A8FF]/12",
    dotColor: "bg-[#B8A8FF]",
  },
  {
    code: "CO-185",
    label: "NPI Not Credentialed",
    cure: "Payer Roster + Taxonomy Sync",
    codeColor: "text-[#FB7D95]",
    borderColor: "border-[#FB7D95]/45",
    bgColor: "bg-[#FB7D95]/12",
    dotColor: "bg-[#FB7D95]",
  },
  {
    code: "CO-197",
    label: "Prior Auth Absent",
    cure: "278 Auth Gate + Retro-Auth",
    codeColor: "text-[#FB7D95]",
    borderColor: "border-[#FB7D95]/45",
    bgColor: "bg-[#FB7D95]/12",
    dotColor: "bg-[#FB7D95]",
  },
  {
    code: "OA-23",
    label: "Prior Payer Impact",
    cure: "Secondary EOB Crossover",
    codeColor: "text-[#34E8B8]",
    borderColor: "border-[#34E8B8]/45",
    bgColor: "bg-[#34E8B8]/12",
    dotColor: "bg-[#34E8B8]",
  },
  {
    code: "PI-242",
    label: "Out-of-Network Rate",
    cure: "NSA Open Neg + Federal IDR",
    codeColor: "text-[#67E3F9]",
    borderColor: "border-[#67E3F9]/45",
    bgColor: "bg-[#67E3F9]/12",
    dotColor: "bg-[#67E3F9]",
  },
  {
    code: "PR-204",
    label: "Service Not Covered",
    cure: "270 / 271 Benefit Intercept",
    codeColor: "text-[#34E8B8]",
    borderColor: "border-[#34E8B8]/45",
    bgColor: "bg-[#34E8B8]/12",
    dotColor: "bg-[#34E8B8]",
  },
];

export function CarcFlipBadge() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const timer = window.setInterval(() => {
      setIndex((prev) => (prev + 1) % CARC_FLIP_ITEMS.length);
    }, 680);
    return () => window.clearInterval(timer);
  }, [paused]);

  const current = CARC_FLIP_ITEMS[index];

  // Compact 5-item sliding window on mobile so it stays on 1 clean line
  const mobileIndices = [-2, -1, 0, 1, 2].map(
    (offset) => (index + offset + CARC_FLIP_ITEMS.length) % CARC_FLIP_ITEMS.length
  );

  return (
    <div
      aria-label="Rapid Cycling CARC Denial Code Interceptor"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className="mt-3 sm:mt-3.5 flex flex-col items-center justify-center gap-2 max-w-full"
    >
      {/* Main High-Velocity 3D Split-Flap Capsule — Fixed width prevents horizontal wobble */}
      <div
        className="inline-flex items-center justify-center gap-2 sm:gap-3 px-3 sm:px-4 py-1.5 rounded-xl bg-[#0B1220]/95 border border-[#1E293B] shadow-[0_8px_24px_rgba(0,0,0,0.4)] max-w-full overflow-hidden"
        style={{ perspective: "700px" }}
      >
        <span className="hidden sm:inline-flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-wider text-[#94A3B8] shrink-0">
          <ShieldCheck className="w-3.5 h-3.5 text-[#34E8B8]" />
          <span>Intercepting</span>
        </span>

        {/* Simultaneous Cross-Flip 3D Stage (Zero Dead Gap) */}
        <div
          className="relative h-7 sm:h-8 w-[280px] sm:w-[545px] max-w-full flex items-center justify-center overflow-hidden"
          style={{ transformStyle: "preserve-3d" }}
          aria-live="off"
        >
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.button
              key={current.code}
              type="button"
              onClick={() => setIndex((prev) => (prev + 1) % CARC_FLIP_ITEMS.length)}
              title="Hover to pause · Click to cycle CARC denial code"
              initial={{ opacity: 0, rotateX: -76, y: 14, scale: 0.96 }}
              animate={{ opacity: 1, rotateX: 0, y: 0, scale: 1 }}
              exit={{ opacity: 0, rotateX: 76, y: -14, scale: 0.96 }}
              transition={{ duration: 0.14, ease: [0.19, 1, 0.22, 1] }}
              style={{ transformOrigin: "50% 50%", backfaceVisibility: "hidden" }}
              className="absolute inset-0 w-full flex items-center justify-center gap-2 sm:gap-2.5 text-xs sm:text-[13px] font-mono whitespace-nowrap cursor-pointer"
            >
              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md border font-bold tracking-wide shrink-0 ${current.bgColor} ${current.borderColor} ${current.codeColor}`}
              >
                <span className={`w-1.5 h-1.5 rounded-full ${current.dotColor}`} />
                {current.code}
              </span>

              <span className="text-[#E2ECF5] font-medium shrink-0">
                {current.label}
              </span>

              <span className="hidden sm:inline text-slate-600 shrink-0" aria-hidden="true">
                →
              </span>

              <span className="hidden sm:inline text-[#34E8B8] font-medium shrink-0">
                {current.cure}
              </span>
            </motion.button>
          </AnimatePresence>
        </div>

        {/* Live Telemetry Counter */}
        <span className="hidden md:inline-flex items-center gap-1 pl-2.5 border-l border-[#1E293B] text-[10px] font-mono text-[#64748B] shrink-0 tabular-nums">
          <Zap className={`w-3 h-3 ${paused ? "text-[#F2C97D]" : "text-[#34E8B8]"}`} />
          <span className={paused ? "text-[#F2C97D]" : "text-[#94A3B8]"}>
            {String(index + 1).padStart(2, "0")}/{CARC_FLIP_ITEMS.length}
          </span>
        </span>
      </div>

      {/* Desktop: Single-Row 16-Code High-Velocity Rail (Sorted CO -> OA -> PI -> PR) */}
      <div
        role="tablist"
        aria-label="Top 16 US RCM CARC Denial Code Selector"
        className="hidden sm:flex items-center justify-center flex-wrap gap-1 text-[10px] font-mono max-w-5xl"
      >
        {CARC_FLIP_ITEMS.map((item, idx) => {
          const isActive = idx === index;
          const prevGroup = idx > 0 ? CARC_FLIP_ITEMS[idx - 1].code.split("-")[0] : null;
          const currGroup = item.code.split("-")[0];
          const showGroupDivider = prevGroup !== null && prevGroup !== currGroup;
          return (
            <React.Fragment key={item.code}>
              {showGroupDivider && (
                <span className="text-slate-700 px-0.5 select-none" aria-hidden="true">
                  |
                </span>
              )}
              <button
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setIndex(idx)}
                className={`px-1.5 py-0.5 rounded-md border transition-all duration-150 whitespace-nowrap ${
                  isActive
                    ? `${item.bgColor} ${item.borderColor} ${item.codeColor} font-bold scale-105`
                    : "bg-transparent border-transparent text-[#64748B] hover:text-[#CBD5E1] hover:border-[#1E293B]"
                }`}
              >
                {item.code}
              </button>
            </React.Fragment>
          );
        })}
      </div>

      {/* Mobile: Compact 5-Code Sliding Window (Always 1 Clean Line) */}
      <div
        role="tablist"
        aria-label="Active CARC Denial Codes"
        className="flex sm:hidden items-center justify-center gap-1 text-[10px] font-mono"
      >
        {mobileIndices.map((itemIdx) => {
          const item = CARC_FLIP_ITEMS[itemIdx];
          const isActive = itemIdx === index;
          return (
            <button
              key={item.code}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setIndex(itemIdx)}
              className={`px-2 py-0.5 rounded-md border transition-all duration-150 whitespace-nowrap ${
                isActive
                  ? `${item.bgColor} ${item.borderColor} ${item.codeColor} font-bold`
                  : "bg-transparent border-transparent text-[#64748B]"
              }`}
            >
              {item.code}
            </button>
          );
        })}
      </div>
    </div>
  );
}
