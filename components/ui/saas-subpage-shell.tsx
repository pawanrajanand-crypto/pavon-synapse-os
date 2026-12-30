"use client";

import React from "react";
import Link from "next/link";
import { ResizableNavbar } from "@/components/ui/resizable-navbar";
import { FooterSection } from "@/components/sections/footer-section";
import { ThemeTogglePill } from "@/components/ui/theme-toggle-pill";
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
  maxWidthClass = "max-w-[1360px]",
}: SaasSubpageShellProps) {
  return (
    <div className="min-h-screen bg-[#05070B] text-slate-100 flex flex-col selection:bg-[#34E8B8]/30 selection:text-white">
      <ResizableNavbar />

      {/* Unified Subpage Navigation Strip */}
      <div className="mt-2 border-y border-slate-900/[0.06] dark:border-white/[0.08] bg-white/60 dark:bg-white/[0.03] backdrop-blur-xl">
        <div
          className={`w-full ${maxWidthClass} mx-auto px-4 sm:px-6 lg:px-8 py-3 flex flex-wrap items-center justify-between gap-3 text-xs font-mono`}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-slate-500 dark:text-slate-400 hover:text-emerald-700 dark:hover:text-[#34E8B8] transition-colors shrink-0"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Home</span>
            </Link>
            <span className="text-slate-400 dark:text-slate-600">/</span>
            <span className="text-slate-900 dark:text-[#F2F6FA] font-semibold truncate">{moduleName}</span>
            <span className="hidden sm:inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-500/12 border border-white/30 text-emerald-800 dark:text-[#34E8B8] text-[10px] font-semibold">
              <Sparkles className="w-2.5 h-2.5" />
              {moduleTag}
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => window.dispatchEvent(new CustomEvent("dcr:open-cmdk"))}
              className="apple-gel-press hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full liquid-glass-pill text-slate-700 dark:text-slate-300 text-[11px] cursor-pointer"
            >
              <Search className="w-3 h-3 text-emerald-700 dark:text-[#34E8B8]" />
              <span>Jump</span>
              <kbd className="text-[10px] text-slate-500 dark:text-slate-400">⌘K</kbd>
            </button>
            <Link
              href="/#workspace"
              className="apple-gel-press inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-500/12 hover:bg-emerald-500/20 border border-white/30 dark:border-white/35 text-emerald-800 dark:text-[#34E8B8] text-[11px] font-semibold transition-colors"
            >
              <Terminal className="w-3 h-3" />
              <span>Live Sandbox</span>
            </Link>
            <div className="hidden sm:flex items-center">
              <ThemeTogglePill />
            </div>
          </div>
        </div>
      </div>

      <div className="flex-1">{children}</div>

      <FooterSection />
    </div>
  );
}
