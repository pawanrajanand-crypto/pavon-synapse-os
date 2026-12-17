"use client";

import React from "react";
import Link from "next/link";
import { BrandLogo } from "@/components/ui/brand-logo";
import { Mail, Calendar, Download } from "lucide-react";
import { Linkedin, Github } from "@/components/ui/social-icons";

export function FooterSection() {
  return (
    <footer className="bg-[#040810] border-t border-[#1E293B] text-slate-400 text-xs">
      <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-12 pb-28 sm:pb-32">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10">
          {/* Brand Column */}
          <div className="lg:col-span-2 space-y-4">
            <Link href="/" className="flex items-center gap-2.5 group w-fit">
              <BrandLogo size={30} />
              <div className="flex flex-col">
                <span className="font-heading font-semibold text-sm pavon-wordmark-gradient tracking-tight">
                  PavON™ · Denial Control Room OS
                </span>
                <span className="text-[11px] font-mono text-[#34E8B8]">
                  Autonomous RCM Control Plane · OS 5.0
                </span>
              </div>
            </Link>
            <p className="text-slate-400 text-xs sm:text-[13px] leading-[1.68] max-w-[44ch] font-body text-pretty">
              Deterministic pre-flight 837P scrubbing, agentic payer-bot defense, CMS-0057-F FHIR automation, and causal 835 remittance intelligence for multi-EHR healthcare organizations.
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
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0D1526] border border-[#1E293B] text-slate-200 hover:border-[#34E8B8]/50 transition-colors"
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
                  Control Plane Overview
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
                <Link href="/dashboard" className="hover:text-[#34E8B8] transition-colors text-slate-200 font-medium">
                  Priority Denial Queue
                </Link>
              </li>
              <li>
                <Link href="/denial-codes" className="hover:text-[#34E8B8] transition-colors inline-flex items-center gap-1.5">
                  <span>79 CARC &amp; RARC Index</span>
                  <span className="text-[10px] font-mono text-[#34E8B8] bg-[#34E8B8]/10 px-1.5 py-0.5 rounded">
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
                  Zero-Retention Enclave Spec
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

        {/* Bottom Governance & Status Bar */}
        <div className="mt-12 pt-7 border-t border-[#1E293B] flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 text-[11px] text-slate-500 pr-0 xl:pr-72">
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
              All Systems Operational
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
