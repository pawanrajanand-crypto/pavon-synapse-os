"use client";

import React, { useRef, useState, useEffect } from "react";
import { motion, useInView } from "framer-motion";
import { MotionHeader } from "@/components/ui/motion-header";
import { DenialRadarScan } from "@/components/ui/denial-radar-scan";
import { HelpCircle, AlertCircle, ArrowDownRight, Sparkles } from "lucide-react";

interface StatItemProps {
  label: string;
  displayValue: string;
  numericTarget?: number;
  prefix?: string;
  suffix?: string;
  decimals?: number;
  subtitle: string;
  sourceCitation: string;
  colorScheme: "denial" | "atrisk" | "brand";
}

function CounterStat({
  label,
  displayValue,
  numericTarget,
  prefix = "",
  suffix = "",
  decimals = 0,
  subtitle,
  sourceCitation,
  colorScheme,
}: StatItemProps) {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, margin: "0px" });
  const [animatedVal, setAnimatedVal] = useState<number | null>(numericTarget ?? null);

  useEffect(() => {
    if (!numericTarget || !isInView) return;

    const start = 0;
    const duration = 1200; // ms
    const startTime = performance.now();

    const step = (currentTime: number) => {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const ease = 1 - Math.pow(1 - progress, 3);
      const current = start + (numericTarget - start) * ease;
      setAnimatedVal(current);

      if (progress < 1) {
        requestAnimationFrame(step);
      } else {
        setAnimatedVal(numericTarget);
      }
    };

    requestAnimationFrame(step);
  }, [isInView, numericTarget]);

  const colorStyles = {
    denial: "text-[#EF4444] border-rose-500/20 bg-rose-500/5 hover:border-rose-500/40 hover:shadow-[0_12px_32px_-10px_rgba(244,63,94,0.18)]",
    atrisk: "text-[#F59E0B] border-amber-500/20 bg-amber-500/5 hover:border-amber-500/40 hover:shadow-[0_12px_32px_-10px_rgba(245,158,11,0.18)]",
    brand: "text-[#20D9B7] border-teal-500/20 bg-teal-500/5 hover:border-teal-500/40 hover:shadow-[0_12px_32px_-10px_rgba(32,217,183,0.18)]",
  };

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 1, y: 0 }}
      whileHover={{ y: -6, scale: 1.02, transition: { duration: 0.25, ease: "easeOut" } }}
      className={`relative rounded-2xl border p-6 shadow-xl flex flex-col justify-between transition-all duration-300 ${colorStyles[colorScheme]}`}
    >
      <div>
        <div className="flex items-center justify-between gap-2 text-xs text-white/90 font-heading font-medium tracking-tight mb-3 min-h-[2rem]">
          <span className="leading-snug">{label}</span>
          <span className="font-mono text-[10px] text-slate-400 bg-[#101827] px-2 py-0.5 rounded border border-[#1E293B] whitespace-nowrap shrink-0">
            Industry Benchmark
          </span>
        </div>

        <div className="my-2">
          <span className={`text-4xl sm:text-5xl font-heading font-bold tracking-tight tabular-nums ${colorScheme === 'brand' ? 'keyword-teal' : colorScheme === 'denial' ? 'text-[#FB7D95]' : 'text-[#F2C97D]'}`}>
            {numericTarget !== undefined && animatedVal !== null
              ? `${prefix}${animatedVal.toFixed(decimals)}${suffix}`
              : displayValue}
          </span>
        </div>

        <p className="text-xs text-slate-300 font-body leading-relaxed mt-2">
          {subtitle}
        </p>
      </div>

      <div className="mt-4 pt-3 border-t border-[#1E293B] flex items-start gap-1.5 text-[10px] text-slate-400 font-mono">
        <HelpCircle className="w-3.5 h-3.5 shrink-0 mt-0.5 text-slate-400" />
        <span className="italic leading-tight">
          {sourceCitation}
        </span>
      </div>
    </motion.div>
  );
}

export function ProblemStatsSection() {
  return (
    <section id="problem" className="py-20 bg-[#070B13] border-b border-[#1E293B] relative overflow-hidden">
      <div className="w-full max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header with High Motion */}
        <MotionHeader
          badge={
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs font-mono font-semibold uppercase tracking-wider mb-2">
              <AlertCircle className="w-3.5 h-3.5" />
              01 · The Denial Crisis in US Healthcare
            </div>
          }
          title={
            <>
              Why US Hospitals Lose <strong className="text-[#FB7D95]">3% Margin</strong> to{" "}
              <strong className="keyword-teal">Preventable Denials</strong>
            </>
          }
          description="Hospitals operate on razor-thin 1–3% operating margins. Traditional denial teams play an endless game of whack-a-mole—reworking individual claims rather than diagnosing and curing the upstream clinical and operational breakdowns causing them."
          align="left"
        />

        {/* 4 Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <CounterStat
            label="Initial Claim Denial Rate"
            displayValue="18%"
            numericTarget={18.0}
            suffix="%"
            decimals={0}
            subtitle="Of all commercial, Medicare Advantage, and Medicaid claims receive an initial rejection or denial upon first adjudication."
            sourceCitation="Optum / Change Healthcare National Denials Index & HFMA MAP Key Benchmark"
            colorScheme="denial"
          />

          <CounterStat
            label="Denials Never Reworked"
            displayValue="65%"
            numericTarget={65.0}
            suffix="%"
            decimals={0}
            subtitle="Of denied claims are permanently written off or abandoned due to high staff rework burden and administrative friction."
            sourceCitation="Advisory Board Hospital Revenue Cycle Survey & KFF Appeals Audit (only 11% appealed)"
            colorScheme="atrisk"
          />

          <CounterStat
            label="Average Cost to Rework a Claim"
            displayValue="$25–$118"
            numericTarget={118}
            prefix="$"
            decimals={0}
            subtitle="Expended in billing labor, clinical chart pulling, peer-to-peer reviews, clearinghouse fees, and appeal packages ($25 practice / $118 outpatient / $181+ inpatient)."
            sourceCitation="HFMA Claims Rework Cost Analysis & MGMA Survey Benchmark"
            colorScheme="atrisk"
          />

          <CounterStat
            label="Average Days in A/R"
            displayValue="47 Days"
            numericTarget={47.0}
            suffix=" Days"
            decimals={0}
            subtitle="Cash cycle lag tied up in secondary payer inquiries, administrative holds, and lengthy multi-level appeal cycles."
            sourceCitation="Kaufman Hall National Hospital Performance Report (HFMA MAP standard target: < 40 days)"
            colorScheme="brand"
          />
        </div>

        {/* Root Cause Callout Box with High Motion Hover */}
        <motion.div
          initial={{ opacity: 0.94, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: "some" }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          whileHover={{ y: -4, transition: { duration: 0.2 } }}
          className="mt-10 p-6 rounded-2xl bg-[#0B1220] border border-[#1E293B] hover:border-[#20D9B7]/40 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 transition-all shadow-xl hover:shadow-[0_10px_30px_-10px_rgba(32,217,183,0.12)]"
        >
          <div className="flex items-start gap-4">
            <div className="p-3 rounded-xl bg-[#20D9B7]/10 border border-[#20D9B7]/20 text-[#20D9B7] shrink-0">
              <ArrowDownRight className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-sm font-heading font-medium text-white">
                The Diagnosis: 86% of claim <strong className="text-white font-semibold">Denials</strong> are completely preventable upstream through targeted <strong className="keyword-teal">Root Cause</strong> interception
              </h4>
              <p className="text-xs text-slate-400 mt-1 max-w-3xl leading-relaxed">
                Eligibility expirations, unauthenticated add-on CPTs, and modifier omissions are generated at the scheduling desk and doctor&apos;s chart—not the billing office. Our platform intercepts the root cause before the claim ever leaves your door.
                <span className="block mt-1 font-mono text-[10px] text-slate-400">
                  Data verified by Change Healthcare Revenue Cycle Denials Index &amp; AHA Financial Review.
                </span>
              </p>
            </div>
          </div>
          <div className="shrink-0 font-mono text-xs text-[#20D9B7] bg-[#101827] px-4 py-2 rounded-lg border border-[#20D9B7]/30 flex items-center gap-1.5 shadow-inner">
            <Sparkles className="w-3.5 h-3.5 text-[#20D9B7]" />
            Zero-Loss Paradigm
          </div>
        </motion.div>

        {/* Live Subject Animation: Denial Radar Scanner of all 13 Categories */}
        <DenialRadarScan className="mt-8" />
      </div>
    </section>
  );
}
