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
  ArrowUpRight,
  Sparkles,
  Search,
  FileSpreadsheet,
  UserCircle2,
  Compass,
} from "lucide-react";

const desktopNavLinks = [
  { name: "Platform", href: "/#platform" },
  { name: "AI Fleet", href: "/#agents" },
  { name: "Live Suite", href: "/#workspace" },
  { name: "Market Fit", href: "/#compare-market" },
  { name: "30-Day Pilot", href: "/#pilot" },
  { name: "Pricing", href: "/#pricing" },
];

/**
 * Apple Liquid Glass Floating Morphing Capsule Navigation
 * - Detached floating crystal capsule above the content layer
 * - Morphs & condenses gracefully when scrolling down to focus on content
 * - Concentric pill geometry (rounded-full outer -> rounded-full inner pills)
 */
export function ResizableNavbar() {
  const { user, openAuthModal } = useAuth();
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [hoveredLink, setHoveredLink] = useState<string | null>(null);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 28);
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const openAuditModal = (source = "Navbar CTA") => {
    window.dispatchEvent(new CustomEvent("dcr:open-audit-modal", { detail: { source } }));
  };

  return (
    <header className="sticky top-3 sm:top-4 z-40 w-full px-3 sm:px-5 pointer-events-none">
      {/* Detached Floating Morphing Liquid Glass Capsule */}
      <div
        className={cn(
          "pointer-events-auto mx-auto rounded-full apple-glass-nav apple-optical-lens transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]",
          scrolled
            ? "apple-glass-nav-scrolled max-w-[1180px] px-3 sm:px-4 py-1.5"
            : "max-w-[1360px] px-3.5 sm:px-5 py-2"
        )}
      >
        <div className="flex items-center justify-between gap-2 xl:gap-3">
          {/* Left: Coined PavON Brand + Compact OS Pill */}
          <Link href="/" className="flex items-center gap-2 shrink-0 group apple-gel-press">
            <motion.div
              whileHover={{ rotate: 8, scale: 1.06 }}
              transition={{ type: "spring", stiffness: 420, damping: 20 }}
            >
              <BrandLogo size={27} />
            </motion.div>
            <div className="flex items-center gap-1.5 whitespace-nowrap">
              <span className="font-display font-bold text-[15px] sm:text-base tracking-[-0.02em] pavon-wordmark-gradient">
                PavON
              </span>
              <span
                className={cn(
                  "hidden xl:inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-slate-900/5 dark:bg-white/[0.06] border border-slate-900/10 dark:border-white/[0.1] text-[10px] font-mono text-slate-600 dark:text-slate-300 transition-all duration-300",
                  scrolled ? "opacity-0 w-0 px-0 overflow-hidden border-0" : "opacity-100"
                )}
              >
                <span>Control Room</span>
                <span className="text-emerald-700 dark:text-[#34E8B8] font-bold">OS</span>
              </span>
            </div>
          </Link>

          {/* Center: Concentric Pill Navigation with Gel Spring Highlight */}
          <nav
            aria-label="Primary Navigation"
            onMouseLeave={() => setHoveredLink(null)}
            className="hidden lg:flex items-center gap-0.5 p-1 rounded-full bg-slate-900/[0.04] dark:bg-white/[0.04] border border-slate-900/[0.06] dark:border-white/[0.08] font-sans font-medium text-[12.5px]"
          >
            {desktopNavLinks.map((link) => {
              const isHovered = hoveredLink === link.name;
              return (
                <Link
                  key={link.name}
                  href={link.href}
                  onMouseEnter={() => setHoveredLink(link.name)}
                  className="apple-gel-press relative px-3 py-1.5 rounded-full text-slate-700 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white transition-colors whitespace-nowrap"
                >
                  {isHovered && (
                    <motion.span
                      layoutId="appleNavPill"
                      transition={{ type: "spring", stiffness: 460, damping: 32 }}
                      className="absolute inset-0 rounded-full bg-white dark:bg-white/[0.12] border border-slate-900/[0.08] dark:border-white/[0.16] shadow-[0_2px_8px_rgba(15,23,42,0.08),inset_0_1px_0_rgba(255,255,255,0.9)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.25)]"
                    />
                  )}
                  <span className="relative z-10">{link.name}</span>
                </Link>
              );
            })}
          </nav>

          {/* Right: Concentric Floating Controls + Primary Capsule CTA */}
          <div className="hidden lg:flex items-center gap-1.5 shrink-0">
            <ThemeTogglePill variant="compact" />

            <button
              type="button"
              onClick={() => window.dispatchEvent(new CustomEvent("dcr:start-tour"))}
              className="apple-gel-press w-[34px] h-[34px] rounded-full text-emerald-700 dark:text-[#34E8B8] hover:text-slate-950 dark:hover:text-white bg-slate-900/[0.04] dark:bg-white/[0.05] hover:bg-white dark:hover:bg-white/[0.12] border border-slate-900/[0.08] dark:border-white/[0.1] flex items-center justify-center transition-all cursor-pointer shrink-0"
              title="Start 60-Second Guided Product Tour"
              aria-label="Take 60s Tour"
            >
              <Compass className="w-3.5 h-3.5 shrink-0" />
            </button>

            <button
              type="button"
              onClick={() => window.dispatchEvent(new CustomEvent("dcr:open-cmdk"))}
              className="apple-gel-press px-2.5 h-[34px] rounded-full text-xs font-mono text-slate-700 dark:text-slate-200 hover:text-slate-950 dark:hover:text-white bg-slate-900/[0.04] dark:bg-white/[0.05] hover:bg-white dark:hover:bg-white/[0.12] border border-slate-900/[0.08] dark:border-white/[0.1] flex items-center gap-1.5 transition-all cursor-pointer shrink-0 whitespace-nowrap"
              title="Open Global Command Palette (Ctrl+K / Cmd+K)"
              aria-label="Search codes, engines, and commands"
            >
              <Search className="w-3.5 h-3.5 text-emerald-700 dark:text-[#34E8B8] shrink-0" />
              <kbd className="font-sans tracking-[0.06em] px-1.5 py-0.5 rounded-full bg-white/80 dark:bg-white/[0.08] border border-slate-900/[0.08] dark:border-white/[0.12] text-[10px] text-slate-700 dark:text-slate-200 leading-none shrink-0">
                ⌘K
              </kbd>
            </button>

            <Link
              href="/dashboard"
              className="apple-gel-press px-3 h-[34px] rounded-full text-xs font-medium text-slate-700 dark:text-slate-200 hover:text-slate-950 dark:hover:text-white bg-slate-900/[0.04] dark:bg-white/[0.05] hover:bg-white dark:hover:bg-white/[0.12] border border-slate-900/[0.08] dark:border-white/[0.1] flex items-center gap-1.5 transition-all shrink-0"
            >
              <LayoutDashboard className="w-3.5 h-3.5 text-sky-600 dark:text-[#67E3F9]" />
              <span>Queue</span>
            </Link>

            {user ? (
              <Link
                href="/account"
                className="apple-gel-press px-3 h-[34px] rounded-full text-xs font-mono font-semibold text-emerald-800 dark:text-[#34E8B8] bg-emerald-500/12 hover:bg-emerald-500/20 border border-emerald-600/25 dark:border-[#34E8B8]/35 flex items-center gap-1.5 transition-all shrink-0"
              >
                <UserCircle2 className="w-3.5 h-3.5" />
                <span>Account</span>
              </Link>
            ) : (
              <button
                type="button"
                onClick={() => openAuthModal("signin")}
                className="apple-gel-press px-3 h-[34px] rounded-full text-xs font-medium text-slate-700 dark:text-slate-200 hover:text-slate-950 dark:hover:text-white bg-slate-900/[0.04] dark:bg-white/[0.05] hover:bg-white dark:hover:bg-white/[0.12] border border-slate-900/[0.08] dark:border-white/[0.1] flex items-center gap-1.5 transition-all cursor-pointer shrink-0"
              >
                <UserCircle2 className="w-3.5 h-3.5 text-emerald-700 dark:text-[#34E8B8]" />
                <span>Sign In</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => openAuditModal("Navbar Free 835 Audit")}
              className="apple-gel-press saas-cta-shimmer px-4 h-[34px] rounded-full text-xs font-mono font-bold text-[#060B14] bg-gradient-to-r from-[#34E8B8] via-[#4EF2C9] to-[#67E3F9] hover:brightness-105 flex items-center gap-1.5 shadow-[0_6px_20px_rgba(16,185,129,0.28)] transition-all cursor-pointer shrink-0 whitespace-nowrap"
            >
              <FileSpreadsheet className="w-3.5 h-3.5" />
              <span>Free 835 Audit</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Mobile Concentric Capsule Controls */}
          <div className="lg:hidden flex items-center gap-1.5">
            <ThemeTogglePill variant="compact" />

            <button
              type="button"
              onClick={() => window.dispatchEvent(new CustomEvent("dcr:start-tour"))}
              className="apple-gel-press w-[34px] h-[34px] rounded-full text-emerald-700 dark:text-[#34E8B8] bg-slate-900/[0.04] dark:bg-white/[0.05] border border-slate-900/[0.08] dark:border-white/[0.1] flex items-center justify-center cursor-pointer"
              title="Start 60-Second Guided Product Tour"
              aria-label="Take 60s Tour"
            >
              <Compass className="w-3.5 h-3.5 shrink-0" />
            </button>

            <button
              type="button"
              onClick={() => window.dispatchEvent(new CustomEvent("dcr:open-cmdk"))}
              className="apple-gel-press w-[34px] h-[34px] rounded-full text-emerald-700 dark:text-[#34E8B8] bg-slate-900/[0.04] dark:bg-white/[0.05] border border-slate-900/[0.08] dark:border-white/[0.1] flex items-center justify-center cursor-pointer"
              aria-label="Open Command Search"
            >
              <Search className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="apple-gel-press w-[34px] h-[34px] rounded-full text-slate-800 dark:text-slate-200 bg-slate-900/[0.04] dark:bg-white/[0.05] border border-slate-900/[0.08] dark:border-white/[0.1] flex items-center justify-center cursor-pointer"
              aria-label="Toggle Navigation Menu"
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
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
                    onClick={() => setMobileMenuOpen(false)}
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
                  <span>79 CARC Index</span>
                </Link>
              </div>

              <div className="pt-2.5 border-t border-slate-900/[0.08] dark:border-white/[0.1] flex flex-col gap-2">
                <ThemeTogglePill variant="full" />

                {user ? (
                  <Link
                    href="/account"
                    onClick={() => setMobileMenuOpen(false)}
                    className="apple-gel-press w-full text-center text-xs font-mono font-semibold text-emerald-800 dark:text-[#34E8B8] bg-emerald-500/12 border border-emerald-600/30 dark:border-[#34E8B8]/35 py-2.5 rounded-full flex items-center justify-center gap-2"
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
                  className="apple-gel-press w-full text-center text-xs font-mono font-bold text-[#070B13] bg-gradient-to-r from-[#34E8B8] to-[#67E3F9] py-3 rounded-full flex items-center justify-center gap-2 cursor-pointer shadow-[0_6px_20px_rgba(16,185,129,0.25)]"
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
