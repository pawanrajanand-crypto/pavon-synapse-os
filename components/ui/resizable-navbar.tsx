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

export function ResizableNavbar() {
  const { user, openAuthModal } = useAuth();
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [hoveredLink, setHoveredLink] = useState<string | null>(null);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 18);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const openAuditModal = (source = "Navbar CTA") => {
    window.dispatchEvent(new CustomEvent("dcr:open-audit-modal", { detail: { source } }));
  };

  return (
    <header
      className={cn(
        "sticky top-0 z-40 w-full transition-all duration-300 border-b backdrop-blur-2xl backdrop-saturate-150",
        scrolled
          ? "py-2 bg-white/[0.05] border-white/15 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.22),0_14px_45px_rgba(0,0,0,0.65)]"
          : "py-3 bg-white/[0.03] border-white/10 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.16)]"
      )}
    >
      <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-5 flex items-center justify-between gap-2 xl:gap-3">
        {/* Left: Coined PavON Brand + Denial Control Room OS Descriptor */}
        <Link href="/" className="flex items-center gap-2.5 shrink-0 group">
          <motion.div
            whileHover={{ rotate: 8, scale: 1.06 }}
            transition={{ type: "spring", stiffness: 420, damping: 20 }}
          >
            <BrandLogo size={29} />
          </motion.div>
          <div className="flex items-center gap-2 whitespace-nowrap">
            <span className="font-heading font-semibold text-base sm:text-[17px] tracking-[-0.015em] pavon-wordmark-gradient">
              PavON
            </span>
            <span className="hidden sm:inline-flex items-center gap-1.5 px-2 py-0.5 rounded-lg liquid-glass-pill border border-white/[0.09] text-[10.5px] font-mono text-slate-300 group-hover:border-[#34E8B8]/40 transition-colors">
              <span>Denial Control Room</span>
              <span className="text-[#34E8B8] font-bold">OS</span>
            </span>
          </div>
        </Link>

        {/* Center: Liquid-Glass Magnetic Pill Navigation */}
        <nav
          aria-label="Primary Navigation"
          onMouseLeave={() => setHoveredLink(null)}
          className="hidden lg:flex items-center gap-0.5 p-1 rounded-2xl liquid-glass-pill border border-white/[0.08] font-body font-medium text-[13px]"
        >
          {desktopNavLinks.map((link) => {
            const isHovered = hoveredLink === link.name;
            return (
              <Link
                key={link.name}
                href={link.href}
                onMouseEnter={() => setHoveredLink(link.name)}
                className="relative px-2.5 xl:px-3 py-1.5 rounded-xl text-slate-300 hover:text-[#F2F6FA] transition-colors whitespace-nowrap"
              >
                {isHovered && (
                  <motion.span
                    layoutId="saasNavPill"
                    transition={{ type: "spring", stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-xl bg-white/[0.08] border border-[#34E8B8]/30 shadow-[inset_0_1px_0_rgba(255,255,255,0.12)]"
                  />
                )}
                <span className="relative z-10">{link.name}</span>
              </Link>
            );
          })}
        </nav>

        {/* Right: Theme Switcher + Tour + Cmd+K + Queue + Free 835 Audit Primary CTA */}
        <div className="hidden lg:flex items-center gap-1.5 shrink-0">
          <ThemeTogglePill variant="compact" />

          <button
            type="button"
            onClick={() => window.dispatchEvent(new CustomEvent("dcr:start-tour"))}
            className="px-2.5 py-2 rounded-xl text-xs font-mono text-[#34E8B8] hover:text-white bg-white/[0.03] hover:bg-[#34E8B8]/15 border border-white/[0.09] hover:border-[#34E8B8]/40 flex items-center gap-1.5 transition-all cursor-pointer shrink-0"
            title="Start 60-Second Guided Product Tour"
            aria-label="Take 60s Tour"
          >
            <Compass className="w-3.5 h-3.5 shrink-0" />
            <span className="hidden 2xl:inline">60s Tour</span>
          </button>

          <button
            type="button"
            onClick={() => window.dispatchEvent(new CustomEvent("dcr:open-cmdk"))}
            className="px-2.5 py-2 rounded-xl text-xs font-mono text-slate-300 hover:text-[#F2F6FA] bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.12] hover:border-[#34E8B8]/40 flex items-center gap-2 transition-all cursor-pointer shrink-0 whitespace-nowrap"
            title="Open Global Command Palette (Ctrl+K / Cmd+K)"
            aria-label="Search codes, engines, and commands"
          >
            <Search className="w-3.5 h-3.5 text-[#34E8B8] shrink-0" />
            <kbd className="font-sans tracking-[0.06em] px-1.5 py-0.5 rounded bg-[#0C1426] border border-white/[0.12] text-[10px] text-slate-200 leading-none shrink-0">
              ⌘K
            </kbd>
          </button>

          <Link
            href="/dashboard"
            className="px-3 py-2 rounded-xl text-xs font-medium text-slate-200 hover:text-[#F2F6FA] bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.09] hover:border-[#67E3F9]/40 flex items-center gap-1.5 transition-all"
          >
            <LayoutDashboard className="w-3.5 h-3.5 text-[#67E3F9]" />
            <span>Queue</span>
          </Link>

          {user ? (
            <Link
              href="/account"
              className="px-3 py-2 rounded-xl text-xs font-mono font-semibold text-[#34E8B8] bg-[#34E8B8]/10 hover:bg-[#34E8B8]/18 border border-[#34E8B8]/35 flex items-center gap-1.5 transition-all"
            >
              <UserCircle2 className="w-3.5 h-3.5" />
              <span>Account</span>
            </Link>
          ) : (
            <button
              type="button"
              onClick={() => openAuthModal("signin")}
              className="px-3 py-2 rounded-xl text-xs font-medium text-slate-200 hover:text-[#F2F6FA] bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.09] hover:border-[#34E8B8]/40 flex items-center gap-1.5 transition-all cursor-pointer"
            >
              <UserCircle2 className="w-3.5 h-3.5 text-[#34E8B8]" />
              <span>Sign In</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => openAuditModal("Navbar Free 835 Audit")}
            className="saas-cta-shimmer px-3.5 py-2 rounded-xl text-xs font-mono font-bold text-[#060B14] bg-gradient-to-r from-[#34E8B8] via-[#4EF2C9] to-[#67E3F9] hover:brightness-110 flex items-center gap-1.5 shadow-[0_0_26px_rgba(52,232,184,0.32)] transition-all cursor-pointer shrink-0 whitespace-nowrap"
          >
            <FileSpreadsheet className="w-3.5 h-3.5" />
            <span>Free 835 Audit</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Mobile Theme Switch + Search + Hamburger */}
        <div className="lg:hidden flex items-center gap-1.5">
          <ThemeTogglePill variant="compact" />

          <button
            type="button"
            onClick={() => window.dispatchEvent(new CustomEvent("dcr:start-tour"))}
            className="px-2.5 py-2 rounded-xl text-xs font-mono text-[#34E8B8] hover:text-white bg-white/[0.03] hover:bg-[#34E8B8]/15 border border-white/[0.09] hover:border-[#34E8B8]/40 flex items-center gap-1.5 transition-all cursor-pointer"
            title="Start 60-Second Guided Product Tour"
            aria-label="Take 60s Tour"
          >
            <Compass className="w-3.5 h-3.5 shrink-0" />
            <span className="hidden xl:inline">60s Tour</span>
          </button>

          <button
            type="button"
            onClick={() => window.dispatchEvent(new CustomEvent("dcr:open-cmdk"))}
            className="p-2 text-[#34E8B8] hover:text-white rounded-xl bg-white/[0.04] border border-white/[0.09]"
            aria-label="Open Command Search"
          >
            <Search className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 text-slate-200 hover:text-white rounded-xl bg-white/[0.04] border border-white/[0.09]"
            aria-label="Toggle Navigation Menu"
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Animated Mobile SaaS Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="lg:hidden overflow-hidden bg-[#070B13]/95 backdrop-blur-2xl border-t border-b border-[#1E293B]"
          >
            <div className="px-4 pt-3 pb-6 space-y-3">
              <div className="px-3 py-2 rounded-xl bg-[#0B1220] border border-[#34E8B8]/25 text-xs font-mono flex items-center justify-between">
                <span className="text-[#34E8B8] flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" />
                  PavON · Denial Control Room OS
                </span>
                <span className="text-[#67E3F9]">v5.0</span>
              </div>

              <div className="grid grid-cols-2 gap-2">
                {desktopNavLinks.map((link) => (
                  <Link
                    key={link.name}
                    href={link.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center justify-between text-xs font-medium text-slate-200 hover:text-white bg-[#101827] border border-[#1E293B] px-3 py-2.5 rounded-xl"
                  >
                    <span>{link.name}</span>
                    <ChevronRight className="w-3.5 h-3.5 text-slate-500" />
                  </Link>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-2 pt-1">
                <Link
                  href="/dashboard"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-center gap-1.5 text-xs font-medium text-slate-200 bg-[#101827] border border-[#1E293B] px-3 py-2.5 rounded-xl"
                >
                  <LayoutDashboard className="w-3.5 h-3.5 text-[#67E3F9]" />
                  <span>Priority Queue</span>
                </Link>
                <Link
                  href="/denial-codes"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-center gap-1.5 text-xs font-medium text-slate-200 bg-[#101827] border border-[#1E293B] px-3 py-2.5 rounded-xl"
                >
                  <BookOpen className="w-3.5 h-3.5 text-[#34E8B8]" />
                  <span>79 CARC Denial Index</span>
                </Link>
              </div>

              <div className="pt-3 border-t border-[#1E293B] flex flex-col gap-2">
                <ThemeTogglePill variant="full" />

                {user ? (
                  <Link
                    href="/account"
                    onClick={() => setMobileMenuOpen(false)}
                    className="w-full text-center text-xs font-mono font-semibold text-[#34E8B8] bg-[#34E8B8]/12 border border-[#34E8B8]/35 py-2.5 rounded-xl flex items-center justify-center gap-2"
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
                    className="w-full text-center text-xs font-mono font-semibold text-[#F2F6FA] bg-[#101827] border border-[#1E293B] hover:border-[#34E8B8]/45 py-2.5 rounded-xl flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <UserCircle2 className="w-4 h-4 text-[#34E8B8]" />
                    <span>Sign In / Create Account</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    openAuditModal("Mobile Drawer Audit CTA");
                  }}
                  className="w-full text-center text-xs font-mono font-bold text-[#070B13] bg-gradient-to-r from-[#34E8B8] to-[#67E3F9] py-3 rounded-xl flex items-center justify-center gap-2 cursor-pointer"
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
