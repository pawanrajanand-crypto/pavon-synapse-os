"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { BrandLogo } from "@/components/ui/brand-logo";
import { ThemeTogglePill } from "@/components/ui/theme-toggle-pill";
import {
  LayoutDashboard,
  ListOrdered,
  GitFork,
  Binary,
  FileSignature,
  Calculator,
  BookOpen,
  ShieldCheck,
  ArrowLeft,
  Menu,
  X,
  Search,
  Radio,
  FileSpreadsheet,
  Sparkles,
} from "lucide-react";

interface DashboardLayoutProps {
  children: React.ReactNode;
  activeView: string;
  setActiveView: (view: string) => void;
}

const LIVE_TELEMETRY_EVENTS = [
  { code: "837P", text: "CLM-90214 scrubbed · Gate G2 Prior Auth REF*G1 validated (11ms)", color: "text-[#34E8B8]" },
  { code: "CO-197", text: "835 CAS intercept · Prudent Layperson appeal synthesized for $8,700", color: "text-[#67E3F9]" },
  { code: "CO-45", text: "Silent E&M downcoding detected (99214 → 99213) · +$142 variance queued", color: "text-[#F2C97D]" },
  { code: "FHIR", text: "CMS-0057-F 72h expedited clock active · 18h remaining on CPT 72148", color: "text-[#B8A8FF]" },
];

export function DashboardLayout({
  children,
  activeView,
  setActiveView,
}: DashboardLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [eventIdx, setEventIdx] = useState(0);

  useEffect(() => {
    const id = setInterval(() => {
      setEventIdx((prev) => (prev + 1) % LIVE_TELEMETRY_EVENTS.length);
    }, 3800);
    return () => clearInterval(id);
  }, []);

  const navItems = [
    { id: "worklist", label: "Priority Work Queue", icon: ListOrdered, badge: "30 Live" },
    { id: "era-audit", label: "835 Batch Audit", icon: FileSpreadsheet, badge: "PDF/CSV" },
    { id: "kpi", label: "Executive Telemetry", icon: LayoutDashboard },
    { id: "rca", label: "Causal RCA Graph", icon: GitFork },
    { id: "edi", label: "ANSI 835 Terminal", icon: Binary },
    { id: "appeals", label: "AI Appeal Studio", icon: FileSignature },
    { id: "roi", label: "ROI Yield Modeler", icon: Calculator },
    { id: "glossary", label: "100 CARC / RARC Index", icon: BookOpen },
    { id: "security", label: "Trust Enclave", icon: ShieldCheck },
  ];

  const liveEvent = LIVE_TELEMETRY_EVENTS[eventIdx];

  return (
    <div className="min-h-screen bg-[#060A13] text-[#F2F6FA] flex font-sans selection:bg-[#34E8B8]/30 selection:text-white">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex flex-col w-64 bg-[#080F1D] border-r border-[#1E293B] shrink-0 justify-between">
        <div>
          {/* Brand */}
          <div className="p-5 border-b border-[#1E293B] flex items-center justify-between">
            <Link href="/" className="flex items-center gap-2.5 group">
              <BrandLogo size={30} />
              <div className="flex flex-col">
                <span className="font-heading font-semibold text-sm text-[#F2F6FA] group-hover:text-[#34E8B8] transition-colors tracking-tight">
                  Denial Control Room
                </span>
                <span className="text-[10px] text-[#67E3F9] font-mono">
                  Denial Workspace
                </span>
              </div>
            </Link>
          </div>

          {/* Quick Command Search inside Sidebar */}
          <div className="px-3 pt-3">
            <button
              type="button"
              onClick={() => window.dispatchEvent(new CustomEvent("dcr:open-cmdk"))}
              className="w-full px-3 py-2 rounded-xl bg-[#0D1628] hover:bg-[#131F36] border border-[#1E293B] hover:border-white/45 flex items-center justify-between text-xs font-mono text-slate-400 hover:text-slate-200 transition-colors cursor-pointer"
            >
              <span className="flex items-center gap-2">
                <Search className="w-3.5 h-3.5 text-[#34E8B8]" />
                <span>Quick jump…</span>
              </span>
              <kbd className="px-1.5 py-0.5 rounded bg-[#070B13] border border-[#1E293B] text-[10px] text-slate-400">
                ⌘K
              </kbd>
            </button>
          </div>

          {/* Navigation Links with Spring Indicator */}
          <nav className="p-3 space-y-1">
            <span className="text-[10px] font-mono font-bold text-slate-500 uppercase tracking-widest px-3 py-1.5 block">
              Workspace Modules
            </span>

            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveView(item.id)}
                  className={`tab-bubble-outpush relative w-full flex items-center justify-between px-3 py-2.5 rounded-2xl text-xs font-medium transition-all cursor-pointer ${
                    isActive
                      ? "tab-bubble-active text-[#047857] dark:text-[#34E8B8] font-semibold"
                      : "text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-[#F2F6FA] hover:bg-slate-200/75 dark:hover:bg-[#0D1628]"
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="dashboardSidebarActive"
                      transition={{ type: "spring", stiffness: 500, damping: 20 }}
                      className="absolute inset-0 rounded-2xl bg-gradient-to-b from-white to-[#EEF2F6] border border-slate-300/95 shadow-[inset_0_1.5px_1px_rgba(255,255,255,0.95),0_6px_16px_-4px_rgba(15,23,42,0.14)] dark:from-[#1A2D4F] dark:to-[#111E35] dark:border-white/55 dark:shadow-[inset_0_1.5px_1px_rgba(255,255,255,0.22),0_0_20px_rgba(255,255,255,0.2)]"
                    />
                  )}
                  <div className="relative z-10 flex items-center gap-2.5">
                    <Icon
                      className={`w-4 h-4 ${
                        isActive ? "text-[#34E8B8]" : "text-slate-500"
                      }`}
                    />
                    <span>{item.label}</span>
                  </div>
                  {item.badge && (
                    <span className="relative z-10 text-[9px] font-mono font-bold px-1.5 py-0.5 rounded-md bg-[#34E8B8]/12 text-[#34E8B8] border border-white/30">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Environment & Return Footer */}
        <div className="p-4 border-t border-[#1E293B] space-y-3">
          <div className="bg-[#0C1424] p-3 rounded-xl border border-[#1E293B]">
            <div className="flex items-center justify-between text-[10px] font-mono text-slate-400 mb-1">
              <span>Enclave Mode</span>
              <span className="text-[#34E8B8] font-bold">ZERO-PHI</span>
            </div>
            <div className="text-xs text-[#F2F6FA] font-semibold">Synthetic Sandbox</div>
            <div className="text-[10px] text-slate-500 mt-0.5">
              HIPAA Safe Harbor Architecture
            </div>
          </div>

          <Link
            href="/"
            className="w-full py-2 px-3 rounded-xl bg-[#0D1628] hover:bg-[#142038] border border-[#1E293B] text-xs font-semibold text-slate-300 hover:text-white flex items-center justify-center gap-1.5 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Home</span>
          </Link>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Workspace Header */}
        <header className="h-15 bg-white/80 dark:bg-[#070B13]/92 backdrop-blur-2xl backdrop-saturate-180 border-b border-slate-900/[0.08] dark:border-[#1E293B] px-4 sm:px-6 flex items-center justify-between sticky top-0 z-30 gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="lg:hidden p-2 rounded-xl bg-[#101827] border border-[#1E293B] text-slate-300"
              aria-label="Toggle Navigation"
            >
              {sidebarOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>

            {/* Breadcrumb */}
            <div className="flex items-center gap-2 text-xs font-mono shrink-0">
              <span className="text-slate-500 hidden sm:inline">PavON</span>
              <span className="text-slate-600 hidden sm:inline">/</span>
              <span className="text-[#F2F6FA] font-bold uppercase tracking-wider">
                {navItems.find((i) => i.id === activeView)?.label || "Command Deck"}
              </span>
            </div>

            {/* Live Simulated Remittance Telemetry Stream */}
            <div className="hidden xl:flex items-center gap-2 ml-4 px-3 py-1 rounded-xl bg-[#0B1220] border border-[#1E293B] max-w-lg overflow-hidden">
              <Radio className="w-3.5 h-3.5 text-[#34E8B8] animate-pulse shrink-0" />
              <AnimatePresence mode="wait">
                <motion.div
                  key={eventIdx}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.2 }}
                  className="flex items-center gap-2 text-[11px] font-mono truncate"
                >
                  <span className={`font-bold shrink-0 ${liveEvent.color}`}>
                    [{liveEvent.code}]
                  </span>
                  <span className="text-slate-300 truncate">{liveEvent.text}</span>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <ThemeTogglePill variant="compact" />

            <button
              type="button"
              onClick={() => window.dispatchEvent(new CustomEvent("dcr:open-cmdk"))}
              className="lg:hidden p-2 rounded-xl bg-[#101827] border border-[#1E293B] text-[#34E8B8]"
              aria-label="Command Palette"
            >
              <Search className="w-4 h-4" />
            </button>

            <div className="hidden md:flex items-center gap-1.5 font-mono text-[11px] text-[#34E8B8] bg-[#34E8B8]/10 px-2.5 py-1 rounded-lg border border-white/30">
              <Sparkles className="w-3 h-3" />
              <span>Sandbox Active</span>
            </div>

            <div className="flex items-center gap-2 pl-2 border-l border-[#1E293B]">
              <div className="w-7 h-7 rounded-full bg-[#34E8B8]/18 border border-white/40 flex items-center justify-center text-[#34E8B8] font-bold text-xs font-mono">
                PR
              </div>
              <div className="hidden sm:flex flex-col text-right">
                <span className="text-xs font-semibold text-[#F2F6FA] leading-tight">
                  Pavan Raj. G
                </span>
                <span className="text-[10px] text-slate-400 leading-tight font-mono">
                  RCM Architect
                </span>
              </div>
            </div>
          </div>
        </header>

        {/* Mobile Navigation Drawer */}
        <AnimatePresence>
          {sidebarOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="lg:hidden overflow-hidden bg-[#080F1D] border-b border-[#1E293B]"
            >
              <div className="p-4 space-y-1">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setActiveView(item.id);
                        setSidebarOpen(false);
                      }}
                      className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-medium ${
                        activeView === item.id
                          ? "bg-[#111E35] text-[#34E8B8] border border-white/35 font-bold"
                          : "text-slate-300 hover:bg-[#101827]"
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <Icon className="w-4 h-4" />
                        <span>{item.label}</span>
                      </div>
                      {item.badge && (
                        <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-[#34E8B8]/15 text-[#34E8B8]">
                          {item.badge}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Dynamic Page Body (Bottom clearance for PavON FAB) */}
        <main className="flex-1 p-4 sm:p-6 lg:p-7 pb-32 overflow-y-auto space-y-6">
          {children}
        </main>
      </div>
    </div>
  );
}
