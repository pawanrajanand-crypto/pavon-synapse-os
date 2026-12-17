"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, X, ShieldCheck } from "lucide-react";

export function StickyBanner() {
  const [isVisible, setIsVisible] = useState(true);

  if (!isVisible) return null;

  return (
    <div
      role="region"
      aria-label="Sandbox Environment Telemetry"
      className="relative isolate z-50 w-full bg-[#060B14] border-b border-[#1E293B] text-[#CBD5E1] text-[10px] sm:text-[11px] font-mono selection:bg-[#34E8B8]/30 selection:text-white"
    >
      <div className="w-full max-w-[1440px] mx-auto px-3 sm:px-6 py-1.5 flex items-center justify-between gap-3">
        <div className="flex-1 min-w-0 flex items-center justify-center gap-2.5 text-center leading-snug">
          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-[#34E8B8]/10 border border-[#34E8B8]/30 text-[#34E8B8] text-[10px] font-semibold shrink-0">
            <span className="w-1.5 h-1.5 rounded-full bg-[#34E8B8] animate-pulse" />
            v5.0 LIVE
          </span>
          <span className="hidden md:inline truncate text-slate-300">
            Interactive Zero-PHI Sandbox · 100% Synthetic X12 835/837P &amp; FHIR R4 Telemetry · HIPAA Safe Harbor Architecture (Non-Production Demo)
          </span>
          <span className="md:hidden truncate text-slate-300">
            Zero-PHI Interactive Sandbox · Safe Harbor Architecture
          </span>
          <Link
            href="/security"
            className="hidden lg:inline-flex items-center gap-1 shrink-0 text-[#67E3F9] hover:text-[#F2F6FA] text-[10px] font-semibold transition-colors"
          >
            <ShieldCheck className="w-3 h-3" />
            <span>Trust Spec</span>
            <ArrowRight className="w-2.5 h-2.5" />
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setIsVisible(false)}
          aria-label="Dismiss sandbox status bar"
          className="shrink-0 min-w-[26px] min-h-[26px] flex items-center justify-center rounded-md text-slate-400 hover:text-[#F2F6FA] hover:bg-[#101827] border border-transparent hover:border-[#1E293B] transition-colors cursor-pointer"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
