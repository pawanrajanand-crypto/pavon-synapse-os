"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  SaasArchitectureBeam,
  SaasGlowCard,
  SaasReveal,
  AnimatedMetricValue,
} from "@/components/ui/saas-motion";
import {
  ShieldCheck,
  Swords,
  Scale,
  FileSignature,
  ListOrdered,
  Lock,
  ArrowUpRight,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  Zap,
  TrendingDown,
} from "lucide-react";

const TELEMETRY_DELTAS = [
  {
    metric: "Initial Denial Rate",
    before: "18.0% Baseline",
    target: 2.1,
    prefix: "<",
    suffix: "%",
    decimals: 1,
    delta: "-88% Leakage",
    accent: "text-[#34E8B8]",
    badgeClass: "bg-[#34E8B8]/12 text-[#34E8B8] border-[#34E8B8]/30",
  },
  {
    metric: "First-Pass Auto-Cure",
    before: "65% Abandoned",
    target: 94.2,
    prefix: "",
    suffix: "%",
    decimals: 1,
    delta: "AI Triaged",
    accent: "text-[#67E3F9]",
    badgeClass: "bg-[#67E3F9]/12 text-[#67E3F9] border-[#67E3F9]/30",
  },
  {
    metric: "Cost Per Reworked Claim",
    before: "$118 Manual",
    target: 4.2,
    prefix: "$",
    suffix: "",
    decimals: 2,
    delta: "28× Faster",
    accent: "text-[#B8A8FF]",
    badgeClass: "bg-[#B8A8FF]/12 text-[#B8A8FF] border-[#B8A8FF]/30",
  },
  {
    metric: "Days in Net A/R",
    before: "47d Industry Avg",
    target: 29,
    prefix: "",
    suffix: " Days",
    decimals: 0,
    delta: "-18d Velocity",
    accent: "text-[#F2C97D]",
    badgeClass: "bg-[#F2C97D]/12 text-[#F2C97D] border-[#F2C97D]/30",
  },
];

const PREFLIGHT_GATES = [
  { id: "G1", name: "CMS NPI Luhn & Roster", status: "PASS", code: "CO-16 / CO-185" },
  { id: "G2", name: "Prior Auth REF*G1", status: "BLOCKED", code: "CO-197" },
  { id: "G3", name: "NCCI Modifier Matrix", status: "AUTO-FIX", code: "CO-97 / Mod 25" },
  { id: "G4", name: "LCD Medical Necessity", status: "HOLD AI", code: "CO-50" },
  { id: "G5", name: "Timely Filing Window", status: "PASS", code: "CO-29 Guard" },
  { id: "G6", name: "SHA-256 Duplicate Shield", status: "PASS", code: "CO-18" },
];

export function SaasBentoSection() {
  return (
    <section
      id="platform"
      className="py-16 sm:py-20 lg:py-24 bg-[#070B13] border-b border-[#1E293B] relative overflow-hidden"
    >
      {/* Subtle top-down architectural glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 w-[900px] h-[280px] bg-[radial-gradient(ellipse_at_top,rgba(103,227,249,0.08),transparent_70%)]"
      />

      <div className="w-full max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 relative z-10 space-y-10">
        {/* Crisp SaaS Product Header */}
        <SaasReveal className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#34E8B8]/10 border border-[#34E8B8]/25 text-[#34E8B8] text-[11px] font-mono font-semibold uppercase tracking-widest mb-3.5">
              <Sparkles className="w-3.5 h-3.5" />
              Autonomous Control Plane
            </div>
            <h2 className="text-[1.85rem] sm:text-4xl lg:text-[2.65rem] font-display font-bold text-[#F2F6FA] tracking-[-0.022em] leading-[1.15] text-balance">
              One OS to Intercept Denials, Defeat Payer Bots, and{" "}
              <span className="text-clinical-gradient">Accelerate Cash.</span>
            </h2>
          </div>

          <p className="text-[15px] sm:text-base text-slate-400 font-body leading-[1.68] max-w-[46ch] text-pretty">
            Replace fragmented billing queues with deterministic pre-flight validation, real-time FHIR R4 policy intelligence, and automated appeal synthesis.
          </p>
        </SaasReveal>

        {/* Live Animated 4-Stage Telemetry Packet Beam */}
        <SaasArchitectureBeam />

        {/* Compact Scannable KPI Delta Strip (Before vs Post-Control OS) */}
        <div id="problem" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {TELEMETRY_DELTAS.map((item, idx) => (
            <SaasReveal key={item.metric} delay={idx * 0.05}>
              <SaasGlowCard className="p-5 h-full flex flex-col justify-between">
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="text-xs font-medium text-slate-300">
                    {item.metric}
                  </span>
                  <span
                    className={`text-[10px] font-mono font-semibold px-2 py-0.5 rounded-full border ${item.badgeClass}`}
                  >
                    {item.delta}
                  </span>
                </div>
                <div className={`text-3xl sm:text-[2.15rem] font-heading font-semibold tracking-tight ${item.accent}`}>
                  <AnimatedMetricValue
                    target={item.target}
                    prefix={item.prefix}
                    suffix={item.suffix}
                    decimals={item.decimals}
                  />
                </div>
                <div className="mt-2.5 pt-2.5 border-t border-[#1E293B]/80 flex items-center justify-between text-[11px] font-mono text-slate-400">
                  <span className="flex items-center gap-1">
                    <TrendingDown className="w-3 h-3 text-slate-500" />
                    vs {item.before}
                  </span>
                  <span className="text-slate-500">Modeled</span>
                </div>
              </SaasGlowCard>
            </SaasReveal>
          ))}
        </div>

        {/* Flagship 6-Tile Linear/Stripe SaaS Bento Matrix */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
          {/* Tile 1 (Span 2): 6-Gate Deterministic 837P Firewall */}
          <SaasReveal className="lg:col-span-2">
            <SaasGlowCard className="p-6 h-full flex flex-col justify-between gap-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 rounded-xl bg-[#34E8B8]/12 border border-[#34E8B8]/30 text-[#34E8B8]">
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-lg font-heading font-medium text-[#F2F6FA]">
                        6-Gate Pre-Flight 837P Firewall
                      </h3>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-[#34E8B8]/12 text-[#34E8B8] border border-[#34E8B8]/30">
                        LIVE ENGINE
                      </span>
                    </div>
                    <p className="text-xs sm:text-[13px] text-slate-400 mt-0.5">
                      Intercepts NPI, Prior Auth, NCCI bundling, LCD necessity, timely filing, and duplicate anomalies before clearinghouse drop.
                    </p>
                  </div>
                </div>
                <Link
                  href="/#pre-clearinghouse"
                  className="inline-flex items-center gap-1 text-xs font-mono text-[#67E3F9] hover:text-[#F2F6FA] transition-colors shrink-0"
                >
                  <span>Run Scrubber</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              {/* Animated Live Gate Telemetry Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 font-mono text-xs">
                {PREFLIGHT_GATES.map((gate, i) => {
                  const tone =
                    gate.status === "PASS"
                      ? "border-[#34E8B8]/25 bg-[#34E8B8]/8 text-[#34E8B8]"
                      : gate.status === "BLOCKED"
                      ? "border-[#FB7D95]/35 bg-[#FB7D95]/10 text-[#FB7D95]"
                      : "border-[#F2C97D]/30 bg-[#F2C97D]/10 text-[#F2C97D]";

                  return (
                    <motion.div
                      key={gate.id}
                      initial={{ opacity: 0.3, y: 6 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: "some" }}
                      transition={{ duration: 0.35, delay: i * 0.05 }}
                      className="rounded-xl bg-[#070C17] border border-[#1E293B] p-3 flex flex-col justify-between gap-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[10px] text-slate-500 font-bold">
                          {gate.id} · {gate.code}
                        </span>
                        <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded border ${tone}`}>
                          {gate.status}
                        </span>
                      </div>
                      <div className="text-[11.5px] font-sans font-medium text-slate-200 truncate">
                        {gate.name}
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </SaasGlowCard>
          </SaasReveal>

          {/* Tile 2 (Span 1): Agentic Counter-Adjudication */}
          <SaasReveal delay={0.06}>
            <SaasGlowCard className="p-6 h-full flex flex-col justify-between gap-5">
              <div>
                <div className="flex items-center justify-between mb-3">
                  <div className="p-2.5 rounded-xl bg-[#FB7D95]/12 border border-[#FB7D95]/30 text-[#FB7D95]">
                    <Swords className="w-5 h-5" />
                  </div>
                  <Link
                    href="/#battle-of-bots"
                    className="inline-flex items-center gap-1 text-[11px] font-mono text-[#FB7D95] hover:text-white transition-colors"
                  >
                    <span>Simulate</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
                <h3 className="text-lg font-heading font-medium text-[#F2F6FA]">
                  Agentic Counter-Bot Shield
                </h3>
                <p className="text-xs sm:text-[13px] text-slate-400 mt-1">
                  Neutralizes payer batch auto-denial algorithms and enforces CMS-0057-F 72h urgent auth clocks.
                </p>
              </div>

              {/* Micro Battle Telemetry */}
              <div className="rounded-xl bg-[#070C17] border border-[#1E293B] p-3.5 space-y-2.5 font-mono text-[11px]">
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">Payer Batch Bot</span>
                  <span className="text-[#FB7D95] font-semibold">1.2s Auto-Deny</span>
                </div>
                <div className="h-1.5 w-full rounded-full bg-[#152036] overflow-hidden">
                  <motion.div
                    initial={{ width: "20%" }}
                    whileInView={{ width: "92%" }}
                    viewport={{ once: true, amount: "some" }}
                    transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
                    className="h-full rounded-full bg-gradient-to-r from-[#34E8B8] to-[#67E3F9]"
                  />
                </div>
                <div className="flex items-center justify-between text-[10px]">
                  <span className="text-[#34E8B8] font-semibold">Counter-AI Win Rate</span>
                  <span className="text-[#F2F6FA] font-bold tabular-nums">92.4% Neutralized</span>
                </div>
              </div>
            </SaasGlowCard>
          </SaasReveal>

          {/* Tile 3: Silent Downcoding & CO-45 Sentinel */}
          <SaasReveal delay={0.08}>
            <SaasGlowCard className="p-6 h-full flex flex-col justify-between gap-4">
              <div>
                <div className="flex items-center justify-between mb-3">
                  <div className="p-2.5 rounded-xl bg-[#F2C97D]/12 border border-[#F2C97D]/30 text-[#F2C97D]">
                    <Scale className="w-5 h-5" />
                  </div>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-[#F2C97D]/10 text-[#F2C97D] border border-[#F2C97D]/30">
                    CO-45 AUDIT
                  </span>
                </div>
                <h3 className="text-lg font-heading font-medium text-[#F2F6FA]">
                  Silent Downcoding Sentinel
                </h3>
                <p className="text-xs sm:text-[13px] text-slate-400 mt-1">
                  Detects stealth E&amp;M level reductions (`99214 → 99213`) and fee-schedule variances hidden inside routine 835 ERAs.
                </p>
              </div>

              <div className="rounded-xl bg-[#070C17] border border-[#1E293B] p-3.5 font-mono text-[11px] space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-slate-400 flex items-center gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5 text-[#F2C97D]" />
                    Variance Detected
                  </span>
                  <span className="text-[#34E8B8] font-bold">+$1,450.00</span>
                </div>
                <div className="text-[10px] text-slate-400 bg-[#0E1626] px-2.5 py-1.5 rounded-lg border border-[#1E293B]">
                  CPT 99214 paid at Tier-2 99213 rate · Auto-rebuttal queued
                </div>
              </div>
            </SaasGlowCard>
          </SaasReveal>

          {/* Tile 4: Autonomous Clinical Appeal Synthesis */}
          <SaasReveal delay={0.1}>
            <SaasGlowCard className="p-6 h-full flex flex-col justify-between gap-4">
              <div>
                <div className="flex items-center justify-between mb-3">
                  <div className="p-2.5 rounded-xl bg-[#67E3F9]/12 border border-[#67E3F9]/30 text-[#67E3F9]">
                    <FileSignature className="w-5 h-5" />
                  </div>
                  <Link
                    href="/#demo"
                    className="inline-flex items-center gap-1 text-[11px] font-mono text-[#67E3F9] hover:text-white transition-colors"
                  >
                    <span>Open PavON</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
                <h3 className="text-lg font-heading font-medium text-[#F2F6FA]">
                  Citation-Backed Auto-Appeals
                </h3>
                <p className="text-xs sm:text-[13px] text-slate-400 mt-1">
                  Synthesizes payer-specific clinical appeals citing Medicare LCD/NCDs, ERISA statutes, and indexed chart notes in under 10s.
                </p>
              </div>

              <div className="rounded-xl bg-[#070C17] border border-[#1E293B] p-3.5 font-mono text-[10.5px] space-y-1.5">
                <div className="flex items-center justify-between text-[#67E3F9]">
                  <span>CMS-20027 · LCD L34201</span>
                  <span className="text-[#34E8B8]">Ready</span>
                </div>
                <p className="text-slate-400 font-sans text-[11px] leading-snug line-clamp-2">
                  &ldquo;Enclosed 8-week conservative PT logs &amp; positive McMurray test satisfy LCD coverage criteria...&rdquo;
                </p>
              </div>
            </SaasGlowCard>
          </SaasReveal>

          {/* Tile 5: Yield-Weighted Autonomous Work Queue */}
          <SaasReveal delay={0.12}>
            <SaasGlowCard className="p-6 h-full flex flex-col justify-between gap-4">
              <div>
                <div className="flex items-center justify-between mb-3">
                  <div className="p-2.5 rounded-xl bg-[#B8A8FF]/12 border border-[#B8A8FF]/30 text-[#B8A8FF]">
                    <ListOrdered className="w-5 h-5" />
                  </div>
                  <Link
                    href="/dashboard"
                    className="inline-flex items-center gap-1 text-[11px] font-mono text-[#B8A8FF] hover:text-white transition-colors"
                  >
                    <span>Live Queue</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
                <h3 className="text-lg font-heading font-medium text-[#F2F6FA]">
                  Expected-Yield Queue Ranking
                </h3>
                <p className="text-xs sm:text-[13px] text-slate-400 mt-1">
                  Prioritizes every claim by Net Cash Yield × Overturn Probability ÷ Effort — delivering 3.8× cash per analyst hour.
                </p>
              </div>

              <div className="rounded-xl bg-[#070C17] border border-[#1E293B] p-3 font-mono text-[10.5px] space-y-1.5">
                <div className="flex items-center justify-between px-2 py-1 rounded bg-[#0E1729]">
                  <span className="text-slate-200 truncate">#C-011 · Spine (CO-197)</span>
                  <span className="text-[#34E8B8] font-bold shrink-0">$8,700 · 94%</span>
                </div>
                <div className="flex items-center justify-between px-2 py-1 rounded bg-[#0E1729]">
                  <span className="text-slate-200 truncate">#C-006 · Ortho (CO-22)</span>
                  <span className="text-[#67E3F9] font-bold shrink-0">$12,400 · 89%</span>
                </div>
              </div>
            </SaasGlowCard>
          </SaasReveal>

          {/* Tile 6 (Span 3): Human-in-the-Loop Policy Gate Bar */}
          <SaasReveal delay={0.14} className="md:col-span-2 lg:col-span-3">
            <div className="rounded-2xl border border-[#34E8B8]/25 bg-gradient-to-r from-[#0B1525] via-[#0A1322] to-[#0B1525] p-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <div className="p-2.5 rounded-xl bg-[#34E8B8]/12 border border-[#34E8B8]/30 text-[#34E8B8] shrink-0">
                  <Lock className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-sm sm:text-base font-heading font-medium text-[#F2F6FA]">
                      Zero Autonomous Malpractice · Human-in-the-Loop Cryptographic Gate
                    </h3>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-[#34E8B8]/12 text-[#34E8B8] border border-[#34E8B8]/30">
                      2FA SIGNED
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Every appeal letter, modifier change, and EHR scheduling hard-stop requires explicit credentialed supervisor sign-off before commit.
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3 shrink-0 font-mono text-[11px]">
                <span className="inline-flex items-center gap-1.5 text-[#34E8B8]">
                  <CheckCircle2 className="w-4 h-4" />
                  Audit Log Active
                </span>
                <Link
                  href="/platform/root-cause-analysis"
                  className="px-3.5 py-2 rounded-xl bg-[#101A2F] hover:bg-[#172440] border border-[#1E293B] text-[#F2F6FA] inline-flex items-center gap-1.5 transition-colors"
                >
                  <Zap className="w-3.5 h-3.5 text-[#67E3F9]" />
                  <span>Explore Causal RCA</span>
                </Link>
              </div>
            </div>
          </SaasReveal>
        </div>
      </div>
    </section>
  );
}
