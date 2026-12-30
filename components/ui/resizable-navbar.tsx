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
  { name: "Workflows", href: "/#agents" },
  { name: "Sandbox", href: "/#workspace" },
  { name: "Knowledge", href: "/denial-codes" },
  { name: "Market Fit", href: "/#compare-market" },
  { name: "Pilot", href: "/#pilot" },
  { name: "Pricing", href: "/#pricing" },
];

/**
 * Apple Liquid Glass Floating Morphing Capsule Navigation
 * - Exact max-w-[1160px] alignment matching the Hero Stage Card & 6-Gate Firewall Card
 * - Detached floating crystal capsule below the slim sticky utility bar
 * - Concentric pill geometry (rounded-full outer -> rounded-full inner pills)
 */
export function ResizableNavbar() {
  const { user, openAuthModal } = useAuth();
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [hoveredLink, setHoveredLink] = useState<string | null>(null);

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
      {/* Exact Hero-Card-Matched Container (max-w-[1360px] px-4 sm:px-6 lg:px-8 -> max-w-[1160px] mx-auto) */}
      <div className="w-full max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8">
      <div
        className={cn(
          "pointer-events-auto w-full max-w-[1160px] mx-auto min-w-0 rounded-full apple-glass-nav apple-optical-lens transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]",
          scrolled
            ? "apple-glass-nav-scrolled px-3 sm:px-4 py-1.5"
            : "px-3 sm:px-4 py-2"
        )}
      >
        <div className="flex items-center justify-between gap-2 xl:gap-3 min-w-0">
          {/* Left: Crisp Architectural Two-Weight DENIAL CONTROL ROOM Brand */}
          <Link href="/" className="flex items-center gap-2 sm:gap-2.5 shrink-0 group apple-gel-press min-w-0">
            <motion.div
              whileHover={{ rotate: 8, scale: 1.06 }}
              transition={{ type: "spring", stiffness: 420, damping: 20 }}
            >
              <BrandLogo size={25} className="sm:w-[30px] sm:h-[30px]" />
            </motion.div>
            <div className="relative flex items-center whitespace-nowrap">
              <span className="denial-nav-backlight keep-light-ink relative z-10 font-display text-[9.5px] sm:text-[13.5px] xl:text-[15.5px] tracking-[0.03em] sm:tracking-[0.10em] xl:tracking-[0.13em] uppercase flex items-baseline gap-1 sm:gap-1.5">
                <span className="font-extrabold">DENIAL</span>
                <span className="font-normal opacity-80">CONTROL</span>
                <span className="font-extrabold">ROOM</span>
              </span>
            </div>
          </Link>

          {/* Center: Clean Frosted Segmented Navigation (Weightless at Rest, Satin Pill on Hover) */}
          <nav
            aria-label="Primary Navigation"
            onMouseLeave={() => setHoveredLink(null)}
            className="hidden lg:flex items-center gap-0.5 p-1 rounded-full bg-slate-900/[0.04] dark:bg-white/[0.035] border border-slate-900/[0.06] dark:border-white/[0.08] font-sans font-medium text-[11.5px] xl:text-[12px]"
          >
            {desktopNavLinks.map((link) => {
              const isHovered = hoveredLink === link.name;
              return (
                <Link
                  key={link.name}
                  href={link.href}
                  onMouseEnter={() => setHoveredLink(link.name)}
                  onClick={(e) => handleAnchorNavClick(e, link.href)}
                  className="relative px-2 xl:px-2.5 py-1.5 rounded-full text-slate-700 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white transition-colors duration-150 whitespace-nowrap"
                >
                  {isHovered && (
                    <motion.span
                      layoutId="appleNavPill"
                      transition={{ type: "spring", stiffness: 520, damping: 28 }}
                      className="absolute inset-0 rounded-full bg-white/90 dark:bg-white/[0.11] border border-slate-900/12 dark:border-white/[0.22] shadow-[0_1px_4px_rgba(15,23,42,0.08),inset_0_1px_0_rgba(255,255,255,0.9)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.22),0_2px_6px_rgba(0,0,0,0.22)]"
                    />
                  )}
                  <span className="relative z-10">{link.name}</span>
                </Link>
              );
            })}
          </nav>

          {/* Right Inside Glass Capsule: Refined Utility Controls (No Harsh Outer Backlight) */}
          <div className="hidden lg:flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => window.dispatchEvent(new CustomEvent("dcr:start-tour"))}
              data-no-nested-blur="true"
              className="apple-gel-press group/tour relative px-2.5 h-[34px] rounded-full text-sky-900 dark:text-slate-100 hover:text-sky-950 dark:hover:text-white bg-sky-500/[0.09] dark:bg-white/[0.09] hover:bg-sky-500/[0.16] dark:hover:bg-white/[0.16] border border-sky-700/20 dark:border-white/[0.24] shadow-[0_1px_3px_rgba(15,23,42,0.08),inset_0_1px_0_rgba(255,255,255,0.8)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.22),0_1px_3px_rgba(2,6,23,0.24)] flex items-center gap-1.5 transition-all cursor-pointer shrink-0 whitespace-nowrap"
              title="Start 60-Second Guided Product Tour"
              aria-label="Take 60s Tour"
            >
              <span className="relative flex h-2 w-2 shrink-0" aria-hidden="true">
                <span className="motion-reduce:hidden animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-55" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-sky-500 dark:bg-cyan-300" />
              </span>
              <Compass className="w-3.5 h-3.5 shrink-0 relative z-10 text-sky-700 dark:text-cyan-200 motion-reduce:animate-none animate-[spin_10s_linear_infinite]" />
              <span className="relative z-10 font-mono text-[11px] font-semibold tracking-[0.04em]">
                Tour
              </span>
            </button>

            <button
              type="button"
              onClick={() => window.dispatchEvent(new CustomEvent("dcr:open-cmdk"))}
              data-no-nested-blur="true"
              className="apple-gel-press px-2.5 h-[34px] rounded-full text-xs font-mono text-slate-700 dark:text-slate-200 hover:text-slate-950 dark:hover:text-white bg-slate-900/[0.045] dark:bg-white/[0.055] hover:bg-white dark:hover:bg-white/[0.12] border border-slate-900/[0.08] dark:border-white/[0.12] flex items-center gap-1.5 transition-all cursor-pointer shrink-0 whitespace-nowrap"
              title="Open Global Command Palette (Ctrl+K / Cmd+K)"
              aria-label="Search codes, engines, and commands"
            >
              <Search className="w-3.5 h-3.5 shrink-0 relative z-10" />
              <kbd className="relative z-10 font-sans tracking-[0.06em] px-1.5 py-0.5 rounded-full bg-white/80 dark:bg-white/[0.08] border border-slate-900/[0.08] dark:border-white/[0.12] text-[10px] text-slate-700 dark:text-slate-200 leading-none shrink-0">
                ⌘K
              </kbd>
            </button>

            <Link
              href="/dashboard"
              data-no-nested-blur="true"
              className="apple-gel-press px-3 h-[34px] rounded-full text-xs font-medium text-slate-700 dark:text-slate-200 hover:text-slate-950 dark:hover:text-white bg-slate-900/[0.045] dark:bg-white/[0.055] hover:bg-white dark:hover:bg-white/[0.12] border border-slate-900/[0.08] dark:border-white/[0.12] flex items-center gap-1.5 transition-all shrink-0"
            >
              <LayoutDashboard className="w-3.5 h-3.5 relative z-10" />
              <span className="relative z-10">Queue</span>
            </Link>

            {user ? (
              <Link
                href="/account"
                data-no-nested-blur="true"
                className="apple-gel-press px-3 h-[34px] rounded-full text-xs font-mono font-semibold text-slate-800 dark:text-slate-100 bg-slate-900/[0.06] dark:bg-white/[0.08] hover:bg-white dark:hover:bg-white/[0.14] border border-slate-900/[0.12] dark:border-white/[0.15] flex items-center gap-1.5 transition-all shrink-0"
              >
                <UserCircle2 className="w-3.5 h-3.5 relative z-10" />
                <span className="relative z-10">Account</span>
              </Link>
            ) : (
              <button
                type="button"
                onClick={() => openAuthModal("signin")}
                data-no-nested-blur="true"
                className="apple-gel-press px-3 h-[34px] rounded-full text-xs font-medium text-slate-700 dark:text-slate-200 hover:text-slate-950 dark:hover:text-white bg-slate-900/[0.045] dark:bg-white/[0.055] hover:bg-white dark:hover:bg-white/[0.12] border border-slate-900/[0.08] dark:border-white/[0.12] flex items-center gap-1.5 transition-all cursor-pointer shrink-0"
              >
                <UserCircle2 className="w-3.5 h-3.5 relative z-10" />
                <span className="relative z-10">Sign In</span>
              </button>
            )}
          </div>

          {/* Mobile Concentric Capsule Controls (Monochrome Neutral) */}
          <div className="lg:hidden flex items-center gap-1.5 shrink-0">
            <div className="hidden sm:flex">
              <ThemeTogglePill variant="compact" thumbLayoutId="iosThemeThumbMobileCapsule" />
            </div>

            <button
              type="button"
              onClick={() => window.dispatchEvent(new CustomEvent("dcr:start-tour"))}
              data-no-nested-blur="true"
              className="apple-gel-press relative w-[30px] h-[30px] sm:w-[34px] sm:h-[34px] rounded-full text-sky-900 dark:text-slate-100 bg-sky-500/[0.10] dark:bg-white/[0.09] border border-sky-700/20 dark:border-white/[0.24] shadow-[inset_0_1px_0_rgba(255,255,255,0.22),0_1px_3px_rgba(2,6,23,0.22)] flex items-center justify-center cursor-pointer"
              title="Start 60-Second Guided Product Tour"
              aria-label="Take 60s Tour"
            >
              <span
                aria-hidden="true"
                className="motion-reduce:hidden absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-cyan-400 ring-2 ring-white dark:ring-[#070B16] animate-pulse"
              />
              <Compass className="w-3.5 h-3.5 shrink-0 motion-reduce:animate-none animate-[spin_10s_linear_infinite]" />
            </button>

            <button
              type="button"
              onClick={() => window.dispatchEvent(new CustomEvent("dcr:open-cmdk"))}
              data-no-nested-blur="true"
              className="apple-gel-press w-[30px] h-[30px] sm:w-[34px] sm:h-[34px] rounded-full text-slate-700 dark:text-slate-200 bg-slate-900/[0.045] dark:bg-white/[0.06] border border-slate-900/[0.08] dark:border-white/[0.1] flex items-center justify-center cursor-pointer"
              aria-label="Open Command Search"
            >
              <Search className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="apple-gel-press w-[30px] h-[30px] sm:w-[34px] sm:h-[34px] rounded-full text-slate-800 dark:text-slate-200 bg-slate-900/[0.04] dark:bg-white/[0.05] border border-slate-900/[0.08] dark:border-white/[0.1] flex items-center justify-center cursor-pointer"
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
              <div className="px-3.5 py-2 rounded-2xl bg-slate-900/[0.04] dark:bg-white/[0.05] border border-slate-900/[0.08] dark:border-white/[0.1] text-xs font-mono flex items-center justify-between">
                <span className="text-emerald-700 dark:text-[#34E8B8] flex items-center gap-1.5 font-semibold">
                  <Sparkles className="w-3.5 h-3.5" />
                  PavON · Denial Control Room OS
                </span>
                <span className="text-sky-700 dark:text-[#67E3F9] font-bold">v5.0</span>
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
                  className="apple-gel-press w-full text-center text-xs font-mono font-bold text-[#070B13] bg-gradient-to-r from-[#34E8B8] to-[#67E3F9] py-3 rounded-full flex items-center justify-center gap-2 cursor-pointer shadow-[0_4px_14px_rgba(2,6,23,0.32),inset_0_1px_0_rgba(255,255,255,0.5)]"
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
