"use client";

import React, { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { formatCurrency, formatNumber } from "@/lib/utils";
import { MotionHeader } from "@/components/ui/motion-header";
import {
  Calculator,
  HelpCircle,
  Clock,
  ArrowRight,
  RotateCcw,
  TrendingUp,
  Zap,
  FileSpreadsheet,
} from "lucide-react";

export function RoiCalculatorSection({
  headingAs = "h2",
}: {
  headingAs?: "h1" | "h2";
} = {}) {
  // Core Executive Sliders (§2.D): Monthly Claim Volume, Avg Net Reimbursement, Current Initial Denial Rate
  const [monthlyVolume, setMonthlyVolume] = useState<number>(45000);
  const [avgReimbursement, setAvgReimbursement] = useState<number>(340);
  const [denialRate, setDenialRate] = useState<number>(11.8);
  const [captureEfficiency, setCaptureEfficiency] = useState<number>(76); // % of initial denials prevented/overturned

  const setScenario = (preset: "conservative" | "balanced" | "aggressive") => {
    if (preset === "conservative") setCaptureEfficiency(62);
    else if (preset === "balanced") setCaptureEfficiency(76);
    else setCaptureEfficiency(86);
  };

  const handleReset = () => {
    setMonthlyVolume(45000);
    setAvgReimbursement(340);
    setDenialRate(11.8);
    setCaptureEfficiency(76);
  };

  // Live Actuarial Calculations
  const metrics = useMemo(() => {
    const annualClaims = monthlyVolume * 12;
    const annualDeniedClaims = Math.round(annualClaims * (denialRate / 100));
    const annualDeniedExposure = annualClaims * avgReimbursement * (denialRate / 100);
    const annualLeakagePrevented = Math.round(
      annualDeniedExposure * (captureEfficiency / 100)
    );
    const preventedClaimsPerYear = Math.round(
      annualDeniedClaims * (captureEfficiency / 100)
    );

    const baselineCleanRate = Math.max(0, 100 - denialRate);
    const cleanClaimRateLift = Number(
      ((denialRate * captureEfficiency) / 100).toFixed(1)
    );
    const targetCleanRate = Math.min(
      99.2,
      Number((baselineCleanRate + cleanClaimRateLift).toFixed(1))
    );

    // Days in A/R acceleration proportional to rework reduction + 278 auto-clearance
    const arDaysReduction = Number(
      ((captureEfficiency / 100) * (denialRate / 100) * 90 + 4.5).toFixed(1)
    );

    // 28 min saved per prevented/reworked denial (0.467 hrs)
    const annualFteHoursReclaimed = Math.round(preventedClaimsPerYear * 0.467);
    const monthlyFteHoursReclaimed = Math.round(annualFteHoursReclaimed / 12);
    const fteEquivalent = (annualFteHoursReclaimed / 2080).toFixed(1);

    // Tier cost heuristic for modeled ROI multiple
    const modeledAnnualCost =
      monthlyVolume <= 15000 ? 17880 : monthlyVolume <= 150000 ? 58800 : 120000;
    const roiMultiple = (annualLeakagePrevented / modeledAnnualCost).toFixed(1);

    return {
      annualClaims,
      annualDeniedClaims,
      annualDeniedExposure,
      annualLeakagePrevented,
      preventedClaimsPerYear,
      baselineCleanRate,
      cleanClaimRateLift,
      targetCleanRate,
      arDaysReduction,
      annualFteHoursReclaimed,
      monthlyFteHoursReclaimed,
      fteEquivalent,
      roiMultiple,
    };
  }, [monthlyVolume, avgReimbursement, denialRate, captureEfficiency]);

  const mappedVolumeBucket = useMemo(() => {
    if (monthlyVolume < 15000) return "< 15,000 claims / mo";
    if (monthlyVolume <= 75000) return "15,000 – 75,000 claims / mo";
    if (monthlyVolume <= 250000) return "75,000 – 250,000 claims / mo";
    return "250,000+ claims / mo (Multi-Client)";
  }, [monthlyVolume]);

  const handleOpenAudit = () => {
    window.dispatchEvent(
      new CustomEvent("dcr:open-audit-modal", {
        detail: {
          source: `ROI Estimator (${formatNumber(monthlyVolume)}/mo · +${formatCurrency(metrics.annualLeakagePrevented)}/yr)`,
          monthlyVolume: mappedVolumeBucket,
          primaryPain: "CO-197 Prior Auth & Scheduling Gaps",
        },
      })
    );
  };

  return (
    <section
      id="roi"
      className="py-20 md:py-24 bg-[#05070B] border-b border-slate-900/[0.06] dark:border-white/[0.06] relative font-sans overflow-hidden"
    >
      {/* Ambient Cyan & Emerald Light Orbs behind Glass ROI Modeler */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div
          className="animate-liquid-orb absolute -top-20 left-[15%] w-[460px] h-[360px] rounded-full blur-[100px]"
          style={{ background: "radial-gradient(circle, rgba(34,211,238,0.16) 0%, transparent 72%)" }}
        />
        <div
          className="animate-liquid-orb absolute bottom-0 right-[12%] w-[480px] h-[360px] rounded-full blur-[100px] [animation-delay:-6s]"
          style={{ background: "radial-gradient(circle, rgba(16,185,129,0.16) 0%, transparent 72%)" }}
        />
      </div>

      <div className="relative z-10 w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Motion Header */}
        <MotionHeader
          as={headingAs}
          badge={
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#34E8B8]/10 border border-[#34E8B8]/30 text-[#34E8B8] text-xs font-mono font-semibold uppercase tracking-widest mb-2">
              <Calculator className="w-3.5 h-3.5" />
              835 Leakage &amp; Cash Acceleration Estimator
            </div>
          }
          title={
            <>
              Model Your <strong className="keyword-teal">Annual Leakage Prevented</strong> &amp; A/R Speed
            </>
          }
          description="Tune your monthly claim throughput, average net reimbursement per claim, and baseline denial rate to model recovered revenue and liberated FTE capacity."
        />

        {/* Scenario Capture Presets */}
        <motion.div
          initial={{ opacity: 0.95, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: "some" }}
          transition={{ duration: 0.4 }}
          className="mb-9 flex flex-wrap items-center justify-center gap-2 text-xs font-mono"
        >
          <span className="text-slate-400 mr-1">Capture Model:</span>
          {[
            { id: "conservative" as const, label: "Conservative (62%)", val: 62 },
            { id: "balanced" as const, label: "Balanced (76%)", val: 76 },
            { id: "aggressive" as const, label: "Full 6-Gate OS (86%)", val: 86 },
          ].map((p) => {
            const active = captureEfficiency === p.val;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => setScenario(p.id)}
                className={`apple-gel-press px-3.5 py-1.5 rounded-full border transition-all cursor-pointer ${
                  active
                    ? "bg-[#151F30] border-[#34E8B8]/60 text-[#34E8B8] font-bold shadow-[0_0_14px_rgba(52,232,184,0.18)]"
                    : "bg-slate-900/75 border-slate-700/70 text-slate-300 hover:text-white hover:border-[#34E8B8]/40"
                }`}
              >
                {p.label}
              </button>
            );
          })}
          <button
            type="button"
            onClick={handleReset}
            className="apple-gel-press px-3.5 py-1.5 rounded-full bg-slate-900/75 border border-slate-800 text-slate-400 hover:text-white flex items-center gap-1 transition-colors ml-1 cursor-pointer"
            title="Reset parameters to default"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Reset</span>
          </button>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: 3 Core Executive Sliders (Refractive Liquid Glass) */}
          <motion.div
            initial={{ opacity: 0.95, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: "some" }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="apple-content-card lg:col-span-6 rounded-[28px] p-6 sm:p-8 space-y-6"
          >
            <h3 className="text-base font-heading font-semibold text-white tracking-tight pb-3 border-b border-white/15 flex items-center justify-between">
              <span>Clinic &amp; Health System Inputs</span>
              <span className="text-[10.5px] font-mono uppercase tracking-[0.12em] text-cyan-100/80 font-semibold">
                Real-Time Estimator
              </span>
            </h3>

            {/* Slider 1: Monthly Claim Volume (5,000 - 250,000) */}
            <div className="space-y-2">
              <div className="flex justify-between items-center text-xs">
                <label htmlFor="roi-volume" className="text-slate-200 font-semibold">
                  Monthly Claim Volume
                </label>
                <span className="text-white font-mono font-bold text-sm tabular-nums">
                  {formatNumber(monthlyVolume)} claims / mo
                </span>
              </div>
              <input
                id="roi-volume"
                type="range"
                min={5000}
                max={250000}
                step={1000}
                value={monthlyVolume}
                onChange={(e) => setMonthlyVolume(Number(e.target.value))}
                className="w-full h-2 bg-slate-950 rounded-lg appearance-none cursor-pointer accent-[#34E8B8]"
              />
              <div className="flex justify-between text-[10px] text-slate-400 font-mono">
                <span>5,000 / mo (Boutique Group)</span>
                <span>250,000 / mo (Enterprise / BPO)</span>
              </div>
            </div>

            {/* Slider 2: Average Net Reimbursement per Claim ($85 - $1,200) */}
            <div className="space-y-2">
              <div className="flex justify-between items-center text-xs">
                <label htmlFor="roi-reimb" className="text-slate-200 font-semibold">
                  Average Net Reimbursement per Claim
                </label>
                <span className="text-cyan-300 font-mono font-bold text-sm tabular-nums">
                  {formatCurrency(avgReimbursement)} / claim
                </span>
              </div>
              <input
                id="roi-reimb"
                type="range"
                min={85}
                max={1200}
                step={5}
                value={avgReimbursement}
                onChange={(e) => setAvgReimbursement(Number(e.target.value))}
                className="w-full h-2 bg-slate-950 rounded-lg appearance-none cursor-pointer accent-[#22d3ee]"
              />
              <div className="flex justify-between text-[10px] text-slate-400 font-mono">
                <span>$85 (Primary Care / Labs)</span>
                <span>$1,200 (Specialty / Surgical / ASC)</span>
              </div>
            </div>

            {/* Slider 3: Current Initial Denial Rate (6% - 22%) */}
            <div className="space-y-2">
              <div className="flex justify-between items-center text-xs">
                <label htmlFor="roi-denial" className="text-slate-200 font-semibold">
                  Current Initial Denial Rate
                </label>
                <span className="text-rose-400 font-mono font-bold text-sm tabular-nums">
                  {denialRate.toFixed(1)}%
                </span>
              </div>
              <input
                id="roi-denial"
                type="range"
                min={6}
                max={22}
                step={0.2}
                value={denialRate}
                onChange={(e) => setDenialRate(Number(e.target.value))}
                className="w-full h-2 bg-slate-950 rounded-lg appearance-none cursor-pointer accent-rose-500"
              />
              <div className="flex justify-between text-[10px] text-slate-400 font-mono">
                <span>6.0% (High-performing)</span>
                <span>22.0% (Severe payer leakage)</span>
              </div>
            </div>

            {/* Transparent Formulas */}
            <div className="pt-4 border-t border-slate-700/70 text-xs text-slate-300">
              <div className="flex items-center gap-1.5 font-semibold text-slate-200 mb-1.5">
                <HelpCircle className="w-3.5 h-3.5 text-[#34E8B8]" />
                Transparent Actuarial Formulas:
              </div>
              <p className="text-[11px] font-mono leading-relaxed text-slate-300">
                • Annual Denied A/R = (Monthly Volume × 12) × Avg Reimbursement × Denial%<br />
                • Leakage Prevented = Annual Denied A/R × {captureEfficiency}% Interception Rate<br />
                • FTE Hours Reclaimed = (Prevented Claims × 28 min rework saved) ÷ 60 min<br />
                • ROI Multiple = Recoverable Yield ÷ Annual Investment ({metrics.roiMultiple}× Modeled)
              </p>
            </div>
          </motion.div>

          {/* Right Column: Live Outputs + Pre-Filled Audit CTA (Refractive Liquid Glass) */}
          <motion.div
            initial={{ opacity: 0.95, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: "some" }}
            transition={{ duration: 0.55, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
            className="apple-content-card lg:col-span-6 rounded-[28px] p-6 sm:p-8 flex flex-col justify-between space-y-6"
          >
            <div>
              <div className="flex items-center justify-between pb-3 border-b border-white/15">
                <span className="text-[10.5px] font-mono text-cyan-100/80 font-semibold uppercase tracking-[0.12em]">
                  Projected Cash &amp; Operations Lift
                </span>
                <span className="text-[11px] font-mono text-emerald-300 bg-emerald-500/15 border border-emerald-400/35 px-2.5 py-0.5 rounded-full font-bold tabular-nums">
                  {metrics.roiMultiple}× Projected ROI
                </span>
              </div>

              {/* Output 1: Projected Annual Leakage Prevented ($) */}
              <div className="my-5">
                <span className="text-[10.5px] font-mono font-semibold text-cyan-100/80 block mb-1 uppercase tracking-[0.12em]">
                  Projected Annual Leakage Prevented
                </span>
                <div className="text-3xl sm:text-4xl font-heading font-bold text-[#34E8B8] text-glow-teal tracking-tight tabular-nums">
                  +{formatCurrency(metrics.annualLeakagePrevented)}
                </div>
                <div className="text-xs text-slate-200/85 mt-1">
                  Out of {formatCurrency(metrics.annualDeniedExposure)}/yr exposed across{" "}
                  <span className="font-mono text-white font-semibold tabular-nums">
                    {formatNumber(metrics.preventedClaimsPerYear)}
                  </span>{" "}
                  blocked denial claims.
                </div>
              </div>

              {/* Outputs 2 & 3: Clean-Claim Rate Lift + Days in A/R Reduction */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 mb-4 font-mono">
                <div className="p-4 rounded-[16px] bg-slate-50/90 dark:bg-white/[0.03] border border-slate-900/[0.06] dark:border-white/[0.08]">
                  <div className="flex items-center gap-1.5 text-cyan-100/80 text-[10.5px] font-semibold uppercase tracking-[0.12em]">
                    <TrendingUp className="w-3.5 h-3.5 text-cyan-400" />
                    Clean-Claim Rate Lift
                  </div>
                  <div className="text-2xl font-bold text-cyan-300 tabular-nums mt-1">
                    +{metrics.cleanClaimRateLift}%
                  </div>
                  <div className="text-[11px] text-slate-300/85 mt-0.5 tabular-nums">
                    {metrics.baselineCleanRate.toFixed(1)}% → {metrics.targetCleanRate}% First-Pass
                  </div>
                </div>

                <div className="p-4 rounded-[16px] bg-slate-50/90 dark:bg-white/[0.03] border border-slate-900/[0.06] dark:border-white/[0.08]">
                  <div className="flex items-center gap-1.5 text-cyan-100/80 text-[10.5px] font-semibold uppercase tracking-[0.12em]">
                    <Zap className="w-3.5 h-3.5 text-emerald-400" />
                    Days in A/R Reduction
                  </div>
                  <div className="text-2xl font-bold text-emerald-400 tabular-nums mt-1">
                    −{metrics.arDaysReduction} Days
                  </div>
                  <div className="text-[11px] text-slate-300/85 mt-0.5">
                    Faster cash realization via 278 &amp; 837P pass
                  </div>
                </div>
              </div>

              {/* Output 4: FTE Hours Reclaimed */}
              <div className="p-4 rounded-[16px] bg-slate-50/90 dark:bg-white/[0.03] border border-slate-900/[0.06] dark:border-white/[0.08] space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-slate-200 flex items-center gap-1.5 font-semibold">
                    <Clock className="w-4 h-4 text-[#34E8B8]" />
                    FTE Hours Reclaimed
                  </span>
                  <span className="text-white font-mono font-bold text-base tabular-nums">
                    {formatNumber(metrics.monthlyFteHoursReclaimed)} hrs / mo
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs text-slate-300 font-mono">
                  <span>Annual Analyst Capacity Freed:</span>
                  <span className="text-[#34E8B8] font-bold tabular-nums">
                    {formatNumber(metrics.annualFteHoursReclaimed)} hrs ({metrics.fteEquivalent} FTEs)
                  </span>
                </div>
              </div>
            </div>

            {/* Direct CTA pre-filling Request Free 835 Leakage Audit modal */}
            <div className="pt-2">
              <button
                type="button"
                onClick={handleOpenAudit}
                className="apple-gel-press saas-cta-shimmer w-full py-3.5 px-5 rounded-full bg-gradient-to-r from-[#34E8B8] via-[#4FF2C8] to-[#67E3F9] hover:brightness-110 text-[#060B14] font-mono font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-[0_10px_30px_rgba(52,232,184,0.3)] transition-all cursor-pointer"
              >
                <FileSpreadsheet className="w-4 h-4 shrink-0" />
                <span>Request Free 835 Leakage Audit</span>
                <ArrowRight className="w-4 h-4 shrink-0" />
              </button>
              <span className="block text-[10px] text-slate-400 text-center mt-2">
                Pre-fills your {formatNumber(monthlyVolume)}/mo throughput into a custom Zero-PHI 835 Audit request.
              </span>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

export { RoiCalculatorSection as RcmRoiCalculator };
