"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { SpatialFirewall3D } from "@/components/ui/spatial-firewall-3d";
import { AnimatedMetricValue } from "@/components/ui/saas-motion";
import {
  ArrowRight,
  Terminal,
  Sparkles,
  ShieldCheck,
  Cpu,
  Activity,
  FileSpreadsheet,
} from "lucide-react";

const LIVE_TELEMETRY = [
  {
    label: "First-Pass Clean Rate",
    value: 98.4,
    suffix: "%",
    decimals: 1,
    color: "text-[#34E8B8]",
    dot: "bg-[#34E8B8]",
    sub: "+14.2% vs baseline",
  },
  {
    label: "Causal Inference",
    prefix: "<",
    value: 140,
    suffix: "ms",
    decimals: 0,
    color: "text-[#67E3F9]",
    dot: "bg-[#67E3F9]",
    sub: "Real-time X12 + FHIR",
  },
  {
    label: "Analyst Capacity",
    value: 3.8,
    suffix: "× Yield",
    decimals: 1,
    color: "text-[#B8A8FF]",
    dot: "bg-[#B8A8FF]",
    sub: "Zero extra headcount",
  },
  {
    label: "Denial Intelligence",
    value: 79,
    suffix: " CARC · 30 RARC",
    decimals: 0,
    color: "text-[#F2C97D]",
    dot: "bg-[#F2C97D]",
    sub: "Open ⌘K Knowledge",
  },
];

export function HeroSection() {
  return (
    <section
      id="hero"
      className="relative overflow-hidden bg-[#05070B] pt-8 pb-16 sm:pt-12 sm:pb-20 border-b border-slate-900/[0.06] dark:border-white/[0.06]"
    >
      {/* Whisper-Soft Apple Ambient Luminance Veil (Provides Living Color Behind Floating Liquid Glass Capsules) */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div
          className="animate-liquid-orb absolute -top-36 left-[16%] w-[620px] h-[400px] rounded-full blur-[120px] opacity-65 dark:opacity-80"
          style={{
            background:
              "radial-gradient(circle at center, rgba(34,211,238,0.18) 0%, rgba(16,185,129,0.08) 50%, transparent 74%)",
          }}
        />
        <div
          className="animate-liquid-orb absolute top-[28%] right-[10%] w-[540px] h-[380px] rounded-full blur-[120px] opacity-60 dark:opacity-75 [animation-delay:-6s]"
          style={{
            background:
              "radial-gradient(circle at center, rgba(16,185,129,0.16) 0%, rgba(56,189,248,0.08) 52%, transparent 74%)",
          }}
        />
      </div>

      <div className="relative z-10 w-full max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Apple Floating Liquid Glass Eyebrow Capsule (Consolidates v5.0 Live Status + Zero-PHI Audit) */}
        <motion.div
          initial={{ opacity: 0.25, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="flex justify-center mb-6"
        >
          <div className="liquid-glass-pill inline-flex flex-wrap items-center justify-center gap-2 px-2.5 py-1.5 rounded-full text-xs">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/35 text-emerald-800 dark:text-[#34E8B8] font-mono text-[10px] font-bold tracking-[0.1em] uppercase whitespace-nowrap shrink-0">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 dark:bg-[#34E8B8] animate-pulse" />
              PavON™ OS 5.0 LIVE
            </span>
            <button
              type="button"
              onClick={() =>
                window.dispatchEvent(
                  new CustomEvent("dcr:open-audit-modal", { detail: { source: "Hero Release Pill" } })
                )
              }
              className="group inline-flex items-center gap-1.5 px-1.5 font-mono text-slate-700 dark:text-[#E2ECF5] hover:text-slate-950 dark:hover:text-white text-[11px] transition-colors cursor-pointer"
            >
              <span className="hidden sm:inline">
                Zero-PHI Safe Harbor · 6-Gate 837P Firewall &amp; CMS-0057-F
              </span>
              <span className="sm:hidden">Zero-PHI · 6-Gate Firewall</span>
              <ArrowRight className="w-3.5 h-3.5 text-sky-700 dark:text-[#67E3F9] group-hover:translate-x-0.5 transition-transform" />
            </button>
            <span className="hidden md:inline h-3.5 w-px bg-slate-900/10 dark:bg-white/15" />
            <Link
              href="/security"
              className="hidden md:inline-flex items-center gap-1 pr-1.5 font-mono text-[10.5px] font-semibold text-sky-700 dark:text-[#67E3F9] hover:underline"
            >
              <ShieldCheck className="w-3 h-3" />
              <span>Trust Spec</span>
            </Link>
          </div>
        </motion.div>

        {/* Flagship Apple Optical Display Headline */}
        <motion.div
          initial={{ opacity: 0.25, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.05, ease: [0.22, 1, 0.36, 1] }}
          className="text-center max-w-4xl mx-auto mb-8"
        >
          <h1 className="hero-title text-[2.15rem] sm:text-5xl lg:text-[4.15rem] font-extrabold font-display tracking-[-0.032em] leading-[1.07] text-balance max-w-4xl mx-auto">
            <span className="heading-liquid-silver">Prevent Claim Denials</span>{" "}
            <span className="text-clinical-gradient">Before Adjudication.</span>
          </h1>

          <p className="mt-5 text-[15px] sm:text-base lg:text-[17.5px] text-slate-600 dark:text-[#CBD5E1] font-sans leading-[1.68] text-pretty max-w-[58ch] mx-auto">
            <strong className="text-slate-900 dark:text-[#F5F5F7]">PavON Denial Control Room OS</strong> is the autonomous pre-flight firewall and counter-adjudication control plane for medical billing companies, clinics, and health systems — neutralizing payer bots in{" "}
            <span className="font-mono text-sky-700 dark:text-[#67E3F9] font-semibold">140ms</span> without EHR rip-and-replace.
          </p>
        </motion.div>

        {/* Tactile Apple Capsule CTA Row */}
        <motion.div
          initial={{ opacity: 0.25, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
          className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3.5 max-w-md sm:max-w-none mx-auto mb-9"
        >
          <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}>
            <button
              type="button"
              onClick={() =>
                window.dispatchEvent(
                  new CustomEvent("dcr:open-audit-modal", { detail: { source: "Hero Primary CTA" } })
                )
              }
              className="apple-gel-press saas-cta-shimmer w-full sm:w-auto px-7 py-3.5 rounded-full font-mono font-bold text-sm text-[#060B14] bg-gradient-to-r from-[#34E8B8] via-[#4FF2C8] to-[#67E3F9] hover:brightness-105 flex items-center justify-center gap-2 shadow-[0_10px_30px_rgba(16,185,129,0.28)] transition-all cursor-pointer"
            >
              <FileSpreadsheet className="w-4 h-4 shrink-0" />
              <span>Request Free 835 Leakage Audit</span>
              <ArrowRight className="w-4 h-4 shrink-0" />
            </button>
          </motion.div>

          <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}>
            <Link
              href="/#workspace"
              className="apple-gel-press liquid-glass-pill w-full sm:w-auto px-6 py-3.5 rounded-full text-slate-900 dark:text-[#F5F5F7] font-semibold text-sm flex items-center justify-center gap-2"
            >
              <Terminal className="w-4 h-4 text-[#22D3EE] shrink-0" />
              <span>Try Live 6-Engine Sandbox</span>
            </Link>
          </motion.div>
        </motion.div>

        {/* Interactive 3-Layer 3D Spatial Firewall Centerpiece */}
        <motion.div
          initial={{ opacity: 0.3, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
          className="mb-8"
        >
          <SpatialFirewall3D />
        </motion.div>

        {/* Full-Width Apple Content-Layer Bento Telemetry Strip (Serene Un-Glassed Data Surface) */}
        <motion.div
          initial={{ opacity: 0.25, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.22, ease: [0.22, 1, 0.36, 1] }}
          className="w-full max-w-[1160px] mx-auto grid grid-cols-2 lg:grid-cols-4 gap-4"
        >
          {LIVE_TELEMETRY.map((metric) => (
            <div
              key={metric.label}
              className="apple-content-card p-4 sm:px-5 sm:py-4 rounded-[24px] flex flex-col justify-between min-w-0"
            >
              <div className="flex items-center gap-1.5 text-[10px] sm:text-[10.5px] font-mono font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-[0.11em] leading-tight">
                <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${metric.dot}`} />
                <span>{metric.label}</span>
              </div>
              <div className={`mt-2.5 font-mono text-base sm:text-xl font-bold leading-snug break-words tabular-nums ${metric.color}`}>
                <AnimatedMetricValue
                  target={metric.value}
                  prefix={metric.prefix}
                  suffix={metric.suffix}
                  decimals={metric.decimals}
                />
              </div>
              <div className="text-[11px] font-sans text-slate-500 dark:text-slate-400 mt-1 truncate">
                {metric.sub}
              </div>
            </div>
          ))}
        </motion.div>

        {/* Minimal Trust Strip */}
        <div className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-[11px] font-mono text-slate-400">
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-[#34E8B8]" />
            HIPAA Safe Harbor Design · Zero-PHI Mode
          </span>
          <span className="hidden sm:inline text-slate-700">·</span>
          <span className="inline-flex items-center gap-1.5">
            <Cpu className="w-3.5 h-3.5 text-[#67E3F9]" />
            Built for Billing Companies (BPOs), Clinics &amp; Hospitals
          </span>
          <span className="hidden sm:inline text-slate-700">·</span>
          <span className="inline-flex items-center gap-1.5">
            <Activity className="w-3.5 h-3.5 text-[#F2C97D]" />
            Human-in-the-Loop 2FA Governance Gate
          </span>
        </div>
      </div>
    </section>
  );
}
