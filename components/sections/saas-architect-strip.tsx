"use client";

import React from "react";
import Image from "next/image";
import { SaasGlowCard, SaasReveal } from "@/components/ui/saas-motion";
import {
  Calendar,
  Download,
  Mail,
  MapPin,
  ShieldCheck,
  Sparkles,
  Workflow,
  Cpu,
} from "lucide-react";
import { Linkedin } from "@/components/ui/social-icons";

export function SaasArchitectStrip() {
  return (
    <section
      id="about"
      className="py-14 sm:py-18 bg-[#070B13] border-b border-[#1E293B] relative overflow-hidden"
    >
      <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <SaasReveal>
          <SaasGlowCard hoverLift={false} className="p-6 sm:p-8 lg:p-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              {/* Left: Founder / Architect Identity */}
              <div className="lg:col-span-4 flex flex-col sm:flex-row lg:flex-col items-center sm:items-center lg:items-start gap-5 text-center sm:text-left">
                <div className="relative w-24 h-24 sm:w-28 sm:h-28 rounded-2xl overflow-hidden border border-[#34E8B8]/40 bg-[#101827] shadow-[0_0_28px_rgba(52,232,184,0.16)] shrink-0">
                  <Image
                    src="/images/pavan_headshot.png"
                    alt="Pavan Raj. G — Founder & RCM Systems Architect"
                    fill
                    sizes="112px"
                    className="object-cover object-top"
                  />
                </div>
                <div>
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#F2C97D]/12 border border-[#F2C97D]/30 text-[#F2C97D] text-[10px] font-mono font-semibold uppercase tracking-wider mb-2">
                    <Sparkles className="w-3 h-3" />
                    Product Architect
                  </div>
                  <h3 className="text-2xl font-heading font-medium text-[#F2F6FA]">
                    Pavan Raj. G
                  </h3>
                  <p className="text-xs font-mono text-[#34E8B8] mt-0.5">
                    Founder · Healthcare RCM &amp; Denial Intelligence Systems
                  </p>
                  <div className="mt-2 inline-flex items-center gap-1.5 text-[11px] font-mono text-slate-400">
                    <MapPin className="w-3.5 h-3.5 text-[#67E3F9]" />
                    <span>UAE · US EST / CST / PST Operations Ready</span>
                  </div>
                </div>
              </div>

              {/* Right: Executive Product Vision & Direct Contact */}
              <div className="lg:col-span-8 lg:border-l lg:border-[#1E293B] lg:pl-8 space-y-5">
                <h2 className="text-xl sm:text-2xl font-heading font-medium text-[#F2F6FA] leading-[1.28] text-balance">
                  Engineered from frontline RCM operations — uniting{" "}
                  <span className="text-[#34E8B8]">Multi-EHR workflows</span>,{" "}
                  <span className="text-[#67E3F9]">ANSI X12 EDI</span>, and{" "}
                  <span className="text-[#F2C97D]">deterministic AI</span>.
                </h2>

                <p className="text-xs sm:text-sm text-slate-300 leading-[1.7] max-w-[68ch] text-pretty">
                  Denial Control Room was architected by <strong className="text-[#F2F6FA]">Pavan Raj. G</strong> to solve the exact front-end scheduling, prior authorization (278), 837P pre-flight scrubbing, and 835 causal appeal bottlenecks experienced across high-volume US &amp; international outpatient clinics.
                </p>

                {/* Crisp Stack Tags */}
                <div className="flex flex-wrap gap-2 text-[11px] font-mono">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-[#0D1628] border border-[#1E293B] text-slate-300">
                    <Workflow className="w-3.5 h-3.5 text-[#34E8B8]" />
                    Epic · Oracle Health · athenahealth · MEDITECH
                  </span>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-[#0D1628] border border-[#1E293B] text-slate-300">
                    <Cpu className="w-3.5 h-3.5 text-[#67E3F9]" />
                    X12 837P / 835 / 270 / 278 · FHIR R4
                  </span>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-[#0D1628] border border-[#1E293B] text-slate-300">
                    <ShieldCheck className="w-3.5 h-3.5 text-[#F2C97D]" />
                    Prior Auth · Denials RCA · A/R Recovery
                  </span>
                </div>

                {/* Direct Action Row */}
                <div className="flex flex-wrap items-center gap-2.5 pt-1">
                  <a
                    href="https://calendly.com/pavanraj-rcm/15min"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-4 py-2.5 rounded-xl text-xs font-mono font-bold text-[#070B13] bg-[#34E8B8] hover:bg-[#4FF0C6] inline-flex items-center gap-1.5 transition-all"
                  >
                    <Calendar className="w-3.5 h-3.5" />
                    <span>Book Architecture Walkthrough</span>
                  </a>
                  <a
                    href="mailto:pavanraj.rcm@gmail.com"
                    className="px-4 py-2.5 rounded-xl text-xs font-medium text-slate-200 hover:text-white bg-[#101827] border border-[#1E293B] hover:border-[#34E8B8]/40 inline-flex items-center gap-1.5 transition-all"
                  >
                    <Mail className="w-3.5 h-3.5 text-[#34E8B8]" />
                    <span>pavanraj.rcm@gmail.com</span>
                  </a>
                  <a
                    href="/resume.pdf"
                    download="Pavan_Raj_G_RCM_Resume.pdf"
                    className="px-3.5 py-2.5 rounded-xl text-xs font-mono text-slate-300 hover:text-white bg-[#0B1220] border border-[#1E293B] hover:border-slate-500 inline-flex items-center gap-1.5 transition-all"
                  >
                    <Download className="w-3.5 h-3.5 text-[#67E3F9]" />
                    <span>Founder Dossier (PDF)</span>
                  </a>
                  <a
                    href="https://www.linkedin.com/in/pavan-raj-rcm/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-2.5 rounded-xl bg-[#0B1220] border border-[#1E293B] text-sky-400 hover:text-white hover:border-sky-500/40 transition-colors"
                    title="LinkedIn Profile"
                  >
                    <Linkedin className="w-4 h-4" />
                  </a>
                </div>
              </div>
            </div>
          </SaasGlowCard>
        </SaasReveal>
      </div>
    </section>
  );
}
