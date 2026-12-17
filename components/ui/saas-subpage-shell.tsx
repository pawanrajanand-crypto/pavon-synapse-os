"use client";

import React from "react";
import Link from "next/link";
import { StickyBanner } from "@/components/ui/sticky-banner";
import { ResizableNavbar } from "@/components/ui/resizable-navbar";
import { FooterSection } from "@/components/sections/footer-section";
import { ArrowLeft, Search, Terminal, Sparkles } from "lucide-react";

interface SaasSubpageShellProps {
  moduleName: string;
  moduleTag: string;
  children: React.ReactNode;
  maxWidthClass?: string;
}

export function SaasSubpageShell({
  moduleName,
  moduleTag,
  children,
  maxWidthClass = "max-w-[1600px]",
}: SaasSubpageShellProps) {
  return (
    <div className="min-h-screen bg-[#060A13] text-slate-100 flex flex-col selection:bg-[#34E8B8]/30 selection:text-white">
      <StickyBanner />
      <ResizableNavbar />

      {/* Unified OS 4.2 Subpage Command Strip */}
      <div className="border-b border-[#1E293B] bg-[#080F1D]/90 backdrop-blur-md">
        <div
          className={`w-full ${maxWidthClass} mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs font-mono`}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-slate-400 hover:text-[#34E8B8] transition-colors shrink-0"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Control Plane</span>
            </Link>
            <span className="text-slate-600">/</span>
            <span className="text-[#F2F6FA] font-semibold truncate">{moduleName}</span>
            <span className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#34E8B8]/12 border border-[#34E8B8]/30 text-[#34E8B8] text-[10px]">
              <Sparkles className="w-2.5 h-2.5" />
              {moduleTag}
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => window.dispatchEvent(new CustomEvent("dcr:open-cmdk"))}
              className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#0D1628] hover:bg-[#142038] border border-[#1E293B] text-slate-300 text-[11px] cursor-pointer transition-colors"
            >
              <Search className="w-3 h-3 text-[#34E8B8]" />
              <span>Jump</span>
              <kbd className="text-[10px] text-slate-400">⌘K</kbd>
            </button>
            <Link
              href="/#workspace"
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#34E8B8]/12 hover:bg-[#34E8B8]/20 border border-[#34E8B8]/35 text-[#34E8B8] text-[11px] font-semibold transition-colors"
            >
              <Terminal className="w-3 h-3" />
              <span>Live Sandbox</span>
            </Link>
          </div>
        </div>
      </div>

      <div className="flex-1">{children}</div>

      <FooterSection />
    </div>
  );
}
