"use client";

import React from "react";
import Link from "next/link";
import { BrandLogo } from "@/components/ui/brand-logo";
import { useAccessibility } from "@/components/context/accessibility-context";
import {
  Mail,
  Calendar,
  Download,
  EyeOff,
  Contrast,
  PauseCircle,
  RotateCcw,
} from "lucide-react";
import { Linkedin, Github } from "@/components/ui/social-icons";

export function FooterSection() {
  const {
    reducedTransparency,
    increasedContrast,
    reducedMotion,
    toggleReducedTransparency,
    toggleIncreasedContrast,
    toggleReducedMotion,
    resetAccessibility,
  } = useAccessibility();

  const hasAnyA11yOverride = reducedTransparency || increasedContrast || reducedMotion;

  return (
    <footer className="bg-[#040810] transition-colors border-t border-slate-900/[0.08] dark:border-[#1E293B] text-slate-600 dark:text-slate-400 text-xs">
      <div className="w-full max-w-[1160px] mx-auto px-4 sm:px-6 lg:px-8 py-14 pb-28 sm:pb-32">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10">
          {/* Brand Column */}
          <div className="lg:col-span-2 space-y-4">
            <Link href="/" className="flex items-center gap-2.5 group w-fit">
              <BrandLogo size={30} />
              <div className="flex flex-col">
                <span className="font-heading font-semibold text-sm pavon-wordmark-gradient tracking-tight">
                  PavON · Denial Control Room
                </span>
                <span className="text-[11px] font-mono text-[#34E8B8]">
                  Pre-Submission Scrubbing &amp; Denial Recovery
                </span>
              </div>
            </Link>
            <p className="text-slate-400 text-xs sm:text-[13px] leading-[1.68] max-w-[44ch] font-body text-pretty">
              X12 837P pre-submission checks, 835 remittance auditing, live CMS ICD-10-CM &amp; LCD lookups, and policy-backed appeal drafting for US billing teams.
            </p>

            {/* Architect Attribution & Direct Links */}
            <div className="space-y-2 pt-1 text-xs font-mono">
              <div className="text-slate-300">
                Architected by{" "}
                <span className="text-[#F2C97D] font-semibold">Pavan Raj. G</span>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <a
                  href="mailto:pavanraj.rcm@gmail.com"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0D1526] border border-[#1E293B] text-slate-200 hover:border-white/[0.24] transition-colors"
                >
                  <Mail className="w-3.5 h-3.5 text-[#34E8B8]" />
                  <span>pavanraj.rcm@gmail.com</span>
                </a>
                <a
                  href="https://calendly.com/pavanraj-rcm/15min"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0D1526] border border-[#1E293B] text-slate-200 hover:border-[#67E3F9]/50 transition-colors"
                >
                  <Calendar className="w-3.5 h-3.5 text-[#67E3F9]" />
                  <span>Book Demo</span>
                </a>
                <a
                  href="https://www.linkedin.com/in/pavan-raj-rcm/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-1.5 rounded-lg bg-[#0D1526] border border-[#1E293B] text-sky-400 hover:text-white hover:border-sky-500 transition-colors"
                  title="LinkedIn"
                >
                  <Linkedin className="w-4 h-4" />
                </a>
                <a
                  href="https://github.com/pavanraj"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-1.5 rounded-lg bg-[#0D1526] border border-[#1E293B] text-slate-300 hover:text-white hover:border-slate-500 transition-colors"
                  title="GitHub"
                >
                  <Github className="w-4 h-4" />
                </a>
              </div>
            </div>
          </div>

          {/* Column 1: Product */}
          <div className="space-y-3">
            <h4 className="text-[#F2F6FA] font-semibold text-xs uppercase tracking-wider font-mono">
              Product
            </h4>
            <ul className="space-y-2.5">
              <li>
                <Link href="/#platform" className="hover:text-[#34E8B8] transition-colors">
                  Platform Overview
                </Link>
              </li>
              <li>
                <Link href="/#workspace" className="hover:text-[#34E8B8] transition-colors">
                  Interactive Sandbox Suite
                </Link>
              </li>
              <li>
                <Link href="/#compare" className="hover:text-[#34E8B8] transition-colors">
                  Queue Yield Comparison
                </Link>
              </li>
              <li>
                <Link href="/#roi" className="hover:text-[#34E8B8] transition-colors">
                  ROI &amp; Cash Modeler
                </Link>
              </li>
              <li>
                <Link href="/#pricing" className="hover:text-[#34E8B8] transition-colors">
                  Deployment Plans
                </Link>
              </li>
              <li>
                <Link href="/#about" className="hover:text-[#34E8B8] transition-colors">
                  Product Architect
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 2: Autonomous Engines */}
          <div className="space-y-3">
            <h4 className="text-[#F2F6FA] font-semibold text-xs uppercase tracking-wider font-mono">
              Engines &amp; Workspaces
            </h4>
            <ul className="space-y-2.5">
              <li>
                <Link href="/ar-command" className="hover:text-[#35E8FF] transition-colors inline-flex items-center gap-1.5 text-slate-200 font-medium">
                  <span>A/R Command Center</span>
                  <span className="text-[10px] font-mono text-[#35E8FF] bg-[#35E8FF]/10 px-1.5 py-0.5 rounded whitespace-nowrap shrink-0">
                    3-Pillar
                  </span>
                </Link>
              </li>
              <li>
                <Link href="/appeals" className="hover:text-[#35E8FF] transition-colors inline-flex items-center gap-1.5 text-slate-200 font-medium">
                  <span>Policy-Anchored Appeal Studio</span>
                  <span className="text-[10px] font-mono text-[#34E8B8] bg-[#34E8B8]/10 px-1.5 py-0.5 rounded whitespace-nowrap shrink-0">
                    RAG+PDF
                  </span>
                </Link>
              </li>
              <li>
                <Link href="/dashboard" className="hover:text-[#34E8B8] transition-colors text-slate-200 font-medium">
                  Priority Denial Queue
                </Link>
              </li>
              <li>
                <Link href="/denial-codes" className="hover:text-[#34E8B8] transition-colors inline-flex items-center gap-1.5">
                  <span>100 CARC · 45 RARC · PLB Index</span>
                  <span className="text-[10px] font-mono text-[#34E8B8] bg-[#34E8B8]/10 px-1.5 py-0.5 rounded whitespace-nowrap shrink-0">
                    Live
                  </span>
                </Link>
              </li>
              <li>
                <Link href="/platform/root-cause-analysis" className="hover:text-[#34E8B8] transition-colors">
                  Causal RCA Graph
                </Link>
              </li>
              <li>
                <Link href="/platform/denial-prevention" className="hover:text-[#34E8B8] transition-colors">
                  Pre-Flight Prevention Suite
                </Link>
              </li>
              <li>
                <Link href="/security" className="hover:text-[#34E8B8] transition-colors">
                  Security &amp; Safe Harbor
                </Link>
              </li>
              <li>
                <a
                  href="/resume.pdf"
                  download="Pavan_Raj_G_RCM_Resume.pdf"
                  className="text-[#67E3F9] hover:text-white inline-flex items-center gap-1 transition-colors"
                >
                  <Download className="w-3 h-3" />
                  <span>Architect Dossier (PDF)</span>
                </a>
              </li>
            </ul>
          </div>

          {/* Column 3: Trust & Standards */}
          <div className="space-y-3">
            <h4 className="text-[#F2F6FA] font-semibold text-xs uppercase tracking-wider font-mono">
              Trust &amp; Standards
            </h4>
            <ul className="space-y-2.5">
              <li>
                <span className="text-slate-400">HIPAA Safe Harbor Design</span>
              </li>
              <li>
                <span className="text-slate-400">Zero-Retention In-Memory Mode</span>
              </li>
              <li>
                <span className="text-slate-400">ANSI X12 5010 &amp; HL7 FHIR R4</span>
              </li>
              <li>
                <span className="text-slate-400">CMS-0057-F Interoperability Ready</span>
              </li>
              <li>
                <span className="text-[#F2C97D] font-medium">
                  Synthetic Sandbox · Not SOC 2 / HIPAA Certified
                </span>
              </li>
            </ul>
          </div>
        </div>

        {/* Subtle Live Accessibility Material Preview Bar */}
        <div
          role="region"
          aria-label="Accessibility Material Preview"
          className="mt-10 p-3.5 sm:px-5 rounded-2xl bg-white/80 dark:bg-white/[0.03] border border-slate-900/[0.08] dark:border-white/[0.08] flex flex-col md:flex-row md:items-center justify-between gap-3"
        >
          <div className="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-3">
            <span className="font-mono text-[10.5px] font-bold uppercase tracking-[0.11em] text-slate-800 dark:text-slate-200">
              Accessibility Modes
            </span>
            <span className="text-[11px] font-sans text-slate-500 dark:text-slate-400">
              Auto-syncs OS preferences or preview live optical material overrides:
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              role="switch"
              aria-checked={reducedTransparency}
              onClick={toggleReducedTransparency}
              data-liquid-tactile="true"
              className={`apple-gel-press inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-mono font-medium border transition-colors cursor-pointer ${
                reducedTransparency
                  ? "a11y-switch-active"
                  : "bg-slate-900/[0.04] dark:bg-white/[0.04] border-slate-900/[0.1] dark:border-white/[0.12] text-slate-700 dark:text-slate-300 hover:bg-slate-900/[0.08] dark:hover:bg-white/[0.09]"
              }`}
            >
              <EyeOff className="w-3.5 h-3.5 shrink-0" />
              <span>Reduced Transparency</span>
            </button>

            <button
              type="button"
              role="switch"
              aria-checked={increasedContrast}
              onClick={toggleIncreasedContrast}
              data-liquid-tactile="true"
              className={`apple-gel-press inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-mono font-medium border transition-colors cursor-pointer ${
                increasedContrast
                  ? "a11y-switch-active"
                  : "bg-slate-900/[0.04] dark:bg-white/[0.04] border-slate-900/[0.1] dark:border-white/[0.12] text-slate-700 dark:text-slate-300 hover:bg-slate-900/[0.08] dark:hover:bg-white/[0.09]"
              }`}
            >
              <Contrast className="w-3.5 h-3.5 shrink-0" />
              <span>Increased Contrast</span>
            </button>

            <button
              type="button"
              role="switch"
              aria-checked={reducedMotion}
              onClick={toggleReducedMotion}
              data-liquid-tactile="true"
              className={`apple-gel-press inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-mono font-medium border transition-colors cursor-pointer ${
                reducedMotion
                  ? "a11y-switch-active"
                  : "bg-slate-900/[0.04] dark:bg-white/[0.04] border-slate-900/[0.1] dark:border-white/[0.12] text-slate-700 dark:text-slate-300 hover:bg-slate-900/[0.08] dark:hover:bg-white/[0.09]"
              }`}
            >
              <PauseCircle className="w-3.5 h-3.5 shrink-0" />
              <span>Reduced Motion</span>
            </button>

            {hasAnyA11yOverride && (
              <button
                type="button"
                onClick={resetAccessibility}
                className="apple-gel-press inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full text-[10.5px] font-mono text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white underline cursor-pointer"
                title="Reset all accessibility overrides"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Reset</span>
              </button>
            )}
          </div>
        </div>

        {/* Bottom Governance & Status Bar */}
        <div className="mt-7 pt-7 border-t border-slate-900/[0.08] dark:border-[#1E293B] flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 text-[11px] text-slate-500 pr-0 xl:pr-20">
          <p className="max-w-3xl leading-relaxed">
            <strong className="text-slate-300">Sandbox Notice:</strong> Denial Control Room is an interactive healthcare RCM SaaS architecture built by Pavan Raj. G. All claim batches, payers, patient records, and pricing tiers operate strictly on 100% synthetic data. No live Protected Health Information (PHI) is processed or retained.
          </p>
          <div className="flex items-center gap-3 shrink-0 font-mono text-[10px] sm:text-[11px] text-slate-400">
            <span>X12 5010</span>
            <span>·</span>
            <span>FHIR R4</span>
            <span>·</span>
            <span className="text-[#34E8B8] inline-flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-[#34E8B8] animate-pulse" />
              Local Sandbox Active
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
