"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { BrandLogo } from "@/components/ui/brand-logo";
import { ThemeTogglePill } from "@/components/ui/theme-toggle-pill";
import { useAuth } from "@/components/context/auth-context";
import {
  Menu,
  X,
  ChevronRight,
  BookOpen,
  LayoutDashboard,
  Sparkles,
  Search,
  FileSpreadsheet,
  UserCircle2,
  Compass,
} from "lucide-react";

const desktopNavLinks = [
  { name: "Platform", href: "/#platform" },
  { name: "Bots", href: "/#agents" },
  { name: "Sandbox", href: "/#workspace" },
  { name: "Codes", href: "/denial-codes" },
  { name: "Pilot", href: "/#pilot" },
  { name: "Pricing", href: "/#pricing" },
];

const NAV_GATE_INDICATORS = [
  { id: "G1", label: "G1 · X12 999 Syntax", state: "pass" },
  { id: "G2", label: "G2 · 278 Prior Auth", state: "pass" },
  { id: "G3", label: "G3 · 271 Eligibility", state: "pass" },
  { id: "G4", label: "G4 · LCD / Med Nec", state: "guard" },
  { id: "G5", label: "G5 · NCCI / MUE", state: "pass" },
  { id: "G6", label: "G6 · POS / NPI", state: "pass" },
] as const;

/**
 * 2027 Command-Center Navigation Bar ("Menu Is the Moment")
 * - Chrome liquid-metal shield logo (exclusive chrome shine element)
 * - Console-style bracket hover links + G1-G6 gate-status pips + ⌘K palette
 * - Exact max-w-[1180px] alignment matching the Hero Stage Card
 */
export function ResizableNavbar() {
  const { user, openAuthModal } = useAuth();
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    let rafId = 0;
    const update = () => {
      rafId = 0;
      const next = window.scrollY > 28;
      setScrolled((prev) => (prev === next ? prev : next));
    };
    const handleScroll = () => {
      if (!rafId) rafId = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  const openAuditModal = (source = "Navbar CTA") => {
    window.dispatchEvent(new CustomEvent("dcr:open-audit-modal", { detail: { source } }));
  };

  const handleAnchorNavClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    href: string
  ) => {
    if (!href.startsWith("/#") || window.location.pathname !== "/") return;
    const id = href.slice(2);
    const target = document.getElementById(id);
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: "smooth", block: "start" });
      window.history.replaceState(null, "", `#${id}`);
      setMobileMenuOpen(false);
    }
  };

  return (
    <header className="pavon-top-header sticky z-40 w-full pointer-events-none">
      {/* Exact Hero-Card-Matched Container (max-w-[1360px] px-4 sm:px-6 lg:px-8 -> max-w-[1180px] mx-auto) */}
      <div className="w-full max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8">
      <div
        className={cn(
          "pointer-events-auto w-full max-w-[1180px] mx-auto min-w-0 rounded-2xl apple-glass-nav apple-optical-lens transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
          scrolled
            ? "apple-glass-nav-scrolled px-3 sm:px-4 py-1.5"
            : "px-3 sm:px-4 py-2"
        )}
      >
        <div className="flex items-center justify-between gap-2 xl:gap-3 min-w-0">
          {/* Left: Chrome Liquid-Metal Shield Logo + Architectural Wordmark */}
          <Link href="/" className="flex items-center gap-2 sm:gap-2.5 shrink-0 group apple-gel-press min-w-0">
            <BrandLogo size={28} className="sm:w-[32px] sm:h-[32px]" />
            <div className="relative flex flex-col justify-center whitespace-nowrap">
              <span className="denial-nav-backlight keep-light-ink relative z-10 font-display text-[9.5px] sm:text-[13px] xl:text-[14px] tracking-[0.04em] sm:tracking-[0.11em] uppercase flex items-baseline gap-1 sm:gap-1.5 leading-none">
                <span className="font-extrabold">DENIAL</span>
                <span className="font-normal opacity-80">CONTROL</span>
                <span className="font-extrabold">ROOM</span>
              </span>
              <span className="hidden sm:flex items-center gap-1.5 mt-1 text-[8.5px] font-mono tracking-[0.14em] text-slate-500 dark:text-[#34E8B8]/85 uppercase leading-none">
                <span className="w-1 h-1 rounded-full bg-[#34E8B8]" aria-hidden="true" />
                PAVON · CMD DECK
              </span>
            </div>
          </Link>

          {/* Center: Console-Style Command Navigation ([ link ] hover brackets) */}
          <nav
            aria-label="Primary Navigation"
            className="hidden lg:flex items-center gap-0.5 px-2 py-1 rounded-xl bg-slate-900/[0.04] dark:bg-[#050A16]/75 border border-slate-900/[0.08] dark:border-white/[0.10] font-mono text-[11px] uppercase tracking-[0.08em]"
          >
            {desktopNavLinks.map((link) => (
              <Link
                key={link.name}
                href={link.href}
                onClick={(e) => handleAnchorNavClick(e, link.href)}
                className="nav-console-link relative px-2 py-1 rounded-lg text-slate-700 dark:text-slate-300 hover:text-slate-950 dark:hover:text-[#34E8B8] hover:bg-slate-900/[0.05] dark:hover:bg-[#34E8B8]/[0.08] transition-colors duration-150 whitespace-nowrap"
              >
                {link.name}
              </Link>
            ))}
          </nav>

          {/* Right Inside Command Deck: G1–G6 Gate Status Strip + ⌘K + Queue + Auth */}
          <div className="hidden lg:flex items-center gap-1.5 shrink-0">
            {/* Compact Live G1-G6 Gate Status Readout */}
            <Link
              href="/#firewall-stage"
              onClick={(e) => handleAnchorNavClick(e, "/#firewall-stage")}
              className="hidden xl:flex items-center gap-1.5 px-2.5 h-[32px] rounded-lg bg-slate-900/[0.04] dark:bg-[#050A16]/85 border border-slate-900/[0.08] dark:border-white/[0.10] hover:border-[#34E8B8]/40 transition-colors shrink-0"
              title="6-Gate Pre-Submission Firewall: G1–G6 Active"
              aria-label="6-Gate Pre-Submission Firewall status"
            >
              <span className="text-[9.5px] font-mono font-semibold tracking-[0.09em] text-slate-500 dark:text-slate-400">
                G1–G6
              </span>
              <span className="flex items-center gap-1" aria-hidden="true">
                {NAV_GATE_INDICATORS.map((gate) => (
                  <span
                    key={gate.id}
                    title={gate.label}
                    className={cn(
                      "w-1.5 h-1.5 rounded-[2px]",
                      gate.state === "guard"
                        ? "bg-[#F2C97D] shadow-[0_0_5px_rgba(242,201,125,0.65)]"
                        : "bg-[#34E8B8] shadow-[0_0_5px_rgba(52,232,184,0.65)]"
                    )}
                  />
                ))}
              </span>
            </Link>

            <button
              type="button"
              onClick={() => window.dispatchEvent(new CustomEvent("dcr:start-tour"))}
              data-no-nested-blur="true"
              className="apple-gel-press px-2.5 h-[32px] rounded-lg text-slate-700 dark:text-slate-200 hover:text-slate-950 dark:hover:text-[#34E8B8] bg-slate-900/[0.04] dark:bg-white/[0.045] hover:bg-slate-900/[0.08] dark:hover:bg-[#34E8B8]/[0.10] border border-slate-900/[0.08] dark:border-white/[0.12] flex items-center gap-1.5 transition-colors cursor-pointer shrink-0 whitespace-nowrap"
              title="Start 60-Second Guided Product Tour"
              aria-label="Take 60s Tour"
            >
              <Compass className="w-3.5 h-3.5 shrink-0 text-teal-700 dark:text-[#34E8B8]" />
              <span className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.06em]">
                Tour
              </span>
            </button>

            <button
              type="button"
              onClick={() => window.dispatchEvent(new CustomEvent("dcr:open-cmdk"))}
              data-no-nested-blur="true"
              className="apple-gel-press px-2.5 h-[32px] rounded-lg text-[10.5px] font-mono text-slate-800 dark:text-slate-100 hover:text-slate-950 dark:hover:text-[#34E8B8] bg-slate-900/[0.05] dark:bg-[#050A16]/90 hover:bg-white dark:hover:bg-[#34E8B8]/[0.10] border border-slate-900/[0.12] dark:border-[#34E8B8]/30 flex items-center gap-1.5 transition-colors cursor-pointer shrink-0 whitespace-nowrap"
              title="Open Global Command Palette (Ctrl+K / Cmd+K)"
              aria-label="Search codes, engines, and commands"
            >
              <Search className="w-3.5 h-3.5 shrink-0 text-teal-700 dark:text-[#34E8B8]" />
              <kbd className="font-mono font-bold tracking-[0.06em] text-[10px] text-slate-700 dark:text-[#34E8B8] leading-none shrink-0">
                ⌘K
              </kbd>
            </button>

            <Link
              href="/dashboard"
              data-no-nested-blur="true"
              className="apple-gel-press px-2.5 h-[32px] rounded-lg text-[10.5px] font-mono uppercase tracking-[0.06em] font-semibold text-slate-700 dark:text-slate-200 hover:text-slate-950 dark:hover:text-white bg-slate-900/[0.045] dark:bg-white/[0.05] hover:bg-white dark:hover:bg-white/[0.10] border border-slate-900/[0.08] dark:border-white/[0.12] flex items-center gap-1.5 transition-colors shrink-0"
            >
              <LayoutDashboard className="w-3.5 h-3.5" />
              <span>Queue</span>
            </Link>

            {user ? (
              <Link
                href="/account"
                data-no-nested-blur="true"
                className="apple-gel-press px-2.5 h-[32px] rounded-lg text-[10.5px] font-mono uppercase tracking-[0.06em] font-semibold text-[#050816] bg-[#34E8B8] hover:brightness-105 border border-[#34E8B8]/60 flex items-center gap-1.5 transition-all shrink-0"
              >
                <UserCircle2 className="w-3.5 h-3.5" />
                <span>Account</span>
              </Link>
            ) : (
              <button
                type="button"
                onClick={() => openAuthModal("signin")}
                data-no-nested-blur="true"
                className="apple-gel-press px-2.5 h-[32px] rounded-lg text-[10.5px] font-mono uppercase tracking-[0.06em] font-semibold text-slate-700 dark:text-slate-200 hover:text-slate-950 dark:hover:text-white bg-slate-900/[0.045] dark:bg-white/[0.05] hover:bg-white dark:hover:bg-white/[0.10] border border-slate-900/[0.08] dark:border-white/[0.12] flex items-center gap-1.5 transition-colors cursor-pointer shrink-0"
              >
                <UserCircle2 className="w-3.5 h-3.5" />
                <span>Sign In</span>
              </button>
            )}
          </div>

          {/* Mobile Command Controls (Clean, Zero Overlap at 390px) */}
          <div className="lg:hidden flex items-center gap-1.5 shrink-0">
            <div className="hidden sm:flex">
              <ThemeTogglePill variant="compact" thumbLayoutId="iosThemeThumbMobileCapsule" />
            </div>

            <button
              type="button"
              onClick={() => window.dispatchEvent(new CustomEvent("dcr:start-tour"))}
              data-no-nested-blur="true"
              className="apple-gel-press relative w-[30px] h-[30px] sm:w-[32px] sm:h-[32px] rounded-lg text-teal-800 dark:text-[#34E8B8] bg-slate-900/[0.045] dark:bg-[#050A16]/90 border border-slate-900/[0.10] dark:border-[#34E8B8]/30 flex items-center justify-center cursor-pointer"
              title="Start 60-Second Guided Product Tour"
              aria-label="Take 60s Tour"
            >
              <Compass className="w-3.5 h-3.5 shrink-0" />
            </button>

            <button
              type="button"
              onClick={() => window.dispatchEvent(new CustomEvent("dcr:open-cmdk"))}
              data-no-nested-blur="true"
              className="apple-gel-press w-[30px] h-[30px] sm:w-[32px] sm:h-[32px] rounded-lg text-slate-700 dark:text-slate-200 bg-slate-900/[0.045] dark:bg-white/[0.06] border border-slate-900/[0.08] dark:border-white/[0.12] flex items-center justify-center cursor-pointer"
              aria-label="Open Command Search"
            >
              <Search className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="apple-gel-press w-[30px] h-[30px] sm:w-[32px] sm:h-[32px] rounded-lg text-slate-800 dark:text-slate-200 bg-slate-900/[0.04] dark:bg-white/[0.05] border border-slate-900/[0.08] dark:border-white/[0.12] flex items-center justify-center cursor-pointer"
              aria-label="Toggle Navigation Menu"
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </div>
      </div>

      {/* Detached Floating Apple Liquid Glass Mobile Sheet (Morphs From Capsule) */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.97 }}
            transition={{ type: "spring", stiffness: 420, damping: 32 }}
            className="pointer-events-auto lg:hidden mx-auto max-w-[540px] mt-2.5 rounded-[28px] liquid-glass-elevated overflow-hidden"
          >
            <div className="p-4 space-y-3">
              <div className="px-3.5 py-2 rounded-xl bg-slate-900/[0.04] dark:bg-[#050A16]/85 border border-slate-900/[0.08] dark:border-white/[0.10] text-xs font-mono flex items-center justify-between">
                <span className="text-teal-700 dark:text-[#34E8B8] flex items-center gap-1.5 font-semibold">
                  <Sparkles className="w-3.5 h-3.5" />
                  PavON · Command Deck
                </span>
                <span className="text-slate-600 dark:text-[#34E8B8] font-bold tabular-nums">6-GATE</span>
              </div>

              <div className="grid grid-cols-2 gap-2">
                {desktopNavLinks.map((link) => (
                  <Link
                    key={link.name}
                    href={link.href}
                    onClick={(e) => {
                      handleAnchorNavClick(e, link.href);
                      setMobileMenuOpen(false);
                    }}
                    className="apple-gel-press flex items-center justify-between text-xs font-medium text-slate-800 dark:text-slate-100 bg-white/80 dark:bg-white/[0.05] border border-slate-900/[0.08] dark:border-white/[0.1] px-3.5 py-2.5 rounded-2xl"
                  >
                    <span>{link.name}</span>
                    <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                  </Link>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-2">
                <Link
                  href="/dashboard"
                  onClick={() => setMobileMenuOpen(false)}
                  className="apple-gel-press flex items-center justify-center gap-1.5 text-xs font-medium text-slate-800 dark:text-slate-100 bg-white/80 dark:bg-white/[0.05] border border-slate-900/[0.08] dark:border-white/[0.1] px-3 py-2.5 rounded-2xl"
                >
                  <LayoutDashboard className="w-3.5 h-3.5 text-sky-600 dark:text-[#67E3F9]" />
                  <span>Priority Queue</span>
                </Link>
                <Link
                  href="/denial-codes"
                  onClick={() => setMobileMenuOpen(false)}
                  className="apple-gel-press flex items-center justify-center gap-1.5 text-xs font-medium text-slate-800 dark:text-slate-100 bg-white/80 dark:bg-white/[0.05] border border-slate-900/[0.08] dark:border-white/[0.1] px-3 py-2.5 rounded-2xl"
                >
                  <BookOpen className="w-3.5 h-3.5 text-emerald-700 dark:text-[#34E8B8]" />
                  <span>100 CARC Index</span>
                </Link>
              </div>

              <div className="pt-2.5 border-t border-slate-900/[0.08] dark:border-white/[0.1] flex flex-col gap-2">
                <ThemeTogglePill variant="full" />

                {user ? (
                  <Link
                    href="/account"
                    onClick={() => setMobileMenuOpen(false)}
                    className="apple-gel-press w-full text-center text-xs font-mono font-semibold text-emerald-800 dark:text-[#34E8B8] bg-emerald-500/12 border border-white/30 dark:border-white/35 py-2.5 rounded-full flex items-center justify-center gap-2"
                  >
                    <UserCircle2 className="w-4 h-4" />
                    <span>Cloud Account &amp; Billing</span>
                  </Link>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      openAuthModal("signin");
                    }}
                    className="apple-gel-press w-full text-center text-xs font-mono font-semibold text-slate-800 dark:text-[#F2F6FA] bg-white/80 dark:bg-white/[0.06] border border-slate-900/[0.1] dark:border-white/[0.12] py-2.5 rounded-full flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <UserCircle2 className="w-4 h-4 text-emerald-700 dark:text-[#34E8B8]" />
                    <span>Sign In / Create Account</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    openAuditModal("Mobile Drawer Audit CTA");
                  }}
                  className="apple-gel-press w-full text-center text-xs font-mono font-bold text-[#050816] bg-[#34E8B8] py-3 rounded-xl flex items-center justify-center gap-2 cursor-pointer"
                >
                  <FileSpreadsheet className="w-4 h-4" />
                  <span>Request Free De-Identified 835 Audit</span>
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
