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
      className="relative overflow-hidden bg-[#04070f] pt-7 pb-14 sm:pt-10 sm:pb-16 border-b border-white/[0.08]"
    >
      {/* 2026 Spatial Ambient Cyan (#22d3ee) & Emerald (#10b981) Refractive Light Orbs (GPU-Accelerated) */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div
          className="animate-liquid-orb absolute -top-28 left-[18%] w-[640px] h-[440px] rounded-full blur-[96px]"
          style={{
            background:
              "radial-gradient(circle at center, rgba(34,211,238,0.24) 0%, rgba(16,185,129,0.12) 48%, transparent 74%)",
          }}
        />
        <div
          className="animate-liquid-orb absolute top-[32%] right-[12%] w-[560px] h-[420px] rounded-full blur-[100px] [animation-delay:-5s]"
          style={{
            background:
              "radial-gradient(circle at center, rgba(16,185,129,0.22) 0%, rgba(34,211,238,0.1) 52%, transparent 74%)",
          }}
        />
        <div
          className="animate-liquid-orb absolute bottom-8 left-1/2 -translate-x-1/2 w-[820px] h-[340px] rounded-full blur-[110px] [animation-delay:-9s]"
          style={{
            background:
              "radial-gradient(ellipse at center, rgba(34,211,238,0.18) 0%, rgba(16,185,129,0.16) 45%, transparent 75%)",
          }}
        />
      </div>

      {/* Fine Spatial Dot-Grid + Specular Mask */}
      <div
        aria-hidden="true"
        className="absolute inset-0 saas-noise-overlay [mask-image:radial-gradient(ellipse_75%_60%_at_50%_0%,#000_55%,transparent_100%)] opacity-80 pointer-events-none"
      />
      <div
        aria-hidden="true"
        className="hero-spatial-grid absolute inset-0 [mask-image:radial-gradient(ellipse_70%_50%_at_50%_0%,#000_60%,transparent_100%)] opacity-25 pointer-events-none"
      />

      <div className="relative z-10 w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Liquid-Glass PavON Release Pill */}
        <motion.div
          initial={{ opacity: 0.25, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="flex justify-center mb-5"
        >
          <button
            type="button"
            onClick={() =>
              window.dispatchEvent(
                new CustomEvent("dcr:open-audit-modal", { detail: { source: "Hero Release Pill" } })
              )
            }
            className="liquid-glass-pill group inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full text-xs cursor-pointer"
          >
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-gradient-to-r from-[#10B981]/25 to-[#22D3EE]/25 border border-[#22D3EE]/40 text-cyan-100 font-mono text-[10px] font-bold tracking-[0.12em] uppercase whitespace-nowrap shrink-0">
              <Sparkles className="w-3 h-3 shrink-0" />
              PavON™ OS 5.0
            </span>
            <span className="hidden sm:inline font-mono text-[#E2ECF5] text-[11px]">
              Free De-Identified 835 Leakage Audit · CMS-0057-F &amp; 6-Gate 837P Firewall
            </span>
            <span className="sm:hidden font-mono text-[#E2ECF5] text-[11px]">
              Free 835 Audit · 6-Gate Firewall
            </span>
            <ArrowRight className="w-3.5 h-3.5 text-[#67E3F9] group-hover:translate-x-0.5 transition-transform" />
          </button>
        </motion.div>

        {/* Flagship Headline */}
        <motion.div
          initial={{ opacity: 0.25, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.05, ease: [0.22, 1, 0.36, 1] }}
          className="text-center max-w-5xl mx-auto mb-6"
        >
          <h1 className="text-3xl sm:text-5xl lg:text-[4.05rem] font-extrabold font-display tracking-[-0.03em] leading-[1.08] text-balance max-w-4xl mx-auto">
            <span className="heading-liquid-silver">Prevent Claim Denials</span>{" "}
            <span className="text-clinical-gradient">Before Adjudication.</span>
          </h1>

          <p className="mt-4 text-sm sm:text-base lg:text-[17px] text-[#CBD5E1] font-body leading-[1.68] text-pretty max-w-[62ch] mx-auto">
            <strong className="text-[#F2F6FA]">PavON Denial Control Room OS</strong> is the autonomous pre-flight firewall and counter-adjudication control plane for medical billing companies, clinics, and health systems — neutralizing payer bots in{" "}
            <span className="font-mono text-[#67E3F9] font-medium">140ms</span> without EHR rip-and-replace.
          </p>
        </motion.div>

        {/* Clean 2-Action High-Contrast Hero CTA Row */}
        <motion.div
          initial={{ opacity: 0.25, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
          className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3.5 max-w-md sm:max-w-none mx-auto mb-7"
        >
          <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
            <button
              type="button"
              onClick={() =>
                window.dispatchEvent(
                  new CustomEvent("dcr:open-audit-modal", { detail: { source: "Hero Primary CTA" } })
                )
              }
              className="saas-cta-shimmer w-full sm:w-auto px-6 py-3.5 rounded-2xl font-mono font-bold text-sm text-[#060B14] bg-gradient-to-r from-[#34E8B8] via-[#4FF2C8] to-[#67E3F9] hover:brightness-110 flex items-center justify-center gap-2 shadow-[0_10px_35px_rgba(52,232,184,0.34)] transition-all cursor-pointer"
            >
              <FileSpreadsheet className="w-4 h-4 shrink-0" />
              <span>Request Free 835 Leakage Audit</span>
              <ArrowRight className="w-4 h-4 shrink-0" />
            </button>
          </motion.div>

          <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
            <Link
              href="/#workspace"
              className="liquid-glass-pill w-full sm:w-auto px-5 py-3.5 rounded-2xl text-[#F2F6FA] font-semibold text-sm flex items-center justify-center gap-2"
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

        {/* Full-Width Glass Bento Telemetry Strip (Unobstructed Below 3D Stage) */}
        <motion.div
          initial={{ opacity: 0.25, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.22, ease: [0.22, 1, 0.36, 1] }}
          className="w-full max-w-[1160px] mx-auto grid grid-cols-2 lg:grid-cols-4 gap-3.5"
        >
          {LIVE_TELEMETRY.map((metric) => (
            <div
              key={metric.label}
              className="liquid-glass p-3 sm:px-4 sm:py-3.5 rounded-2xl hover:border-cyan-300/45 flex flex-col justify-between transition-all min-w-0"
            >
              <div className="flex items-center gap-1.5 text-[10px] sm:text-[10.5px] font-mono font-semibold text-cyan-100/80 uppercase tracking-[0.12em] leading-tight">
                <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${metric.dot} animate-pulse`} />
                <span>{metric.label}</span>
              </div>
              <div className={`mt-2 font-mono text-sm sm:text-xl font-bold leading-snug break-words tabular-nums ${metric.color}`}>
                <AnimatedMetricValue
                  target={metric.value}
                  prefix={metric.prefix}
                  suffix={metric.suffix}
                  decimals={metric.decimals}
                />
              </div>
              <div className="text-[10.5px] sm:text-[11px] font-mono text-slate-200/85 mt-1 truncate">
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
