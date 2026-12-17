"use client";

import React from "react";
import { Compare } from "@/components/ui/compare-slider";
import { MotionHeader } from "@/components/ui/motion-header";
import {
  AlertTriangle,
  CheckCircle2,
  Sliders,
  Clock,
  TrendingUp,
  Zap,
  ArrowRight,
  FileText,
  ShieldAlert,
  Flame,
} from "lucide-react";

export function CompareQueueSection({ embedded = false }: { embedded?: boolean } = {}) {
  // Before: Legacy Unprioritized Worklist
  const beforeContent = (
    <div className="w-full h-full bg-[#14080B] p-5 sm:p-7 flex flex-col justify-between font-mono text-xs select-none border border-rose-950/50">
      <div>
        {/* Header Bar */}
        <div className="flex items-center justify-between pb-3.5 border-b border-rose-900/40 mb-4">
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-400">
              <AlertTriangle className="w-4 h-4 animate-pulse" />
            </span>
            <div>
              <span className="text-rose-300 font-bold uppercase tracking-wider block text-xs sm:text-sm">
                Before: Legacy Manual Worklist
              </span>
              <span className="text-[10px] text-rose-400/70 font-sans hidden sm:block">
                Unranked FIFO queue · Staff guesses priority alphabetically
              </span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="bg-rose-950/80 border border-rose-800/60 text-rose-300 px-2.5 py-1 rounded-full text-[11px] font-bold flex items-center gap-1 shadow-[0_0_10px_rgba(244,63,94,0.2)]">
              <Flame className="w-3 h-3 text-rose-400" />
              65% Abandoned / Written Off
            </span>
          </div>
        </div>

        {/* Aligned Claim Row 1: Spine Surgery */}
        <div className="space-y-3">
          <div className="bg-[#200A10] p-3.5 rounded-xl border border-rose-900/40 relative overflow-hidden">
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded text-[10px] bg-rose-950 text-rose-400 border border-rose-800/50 font-bold">
                  Queue #48 (FIFO)
                </span>
                <span className="font-bold text-white text-xs sm:text-sm truncate">
                  Claim #C-011 · Spine Surgery
                </span>
              </div>
              <div className="text-right shrink-0">
                <span className="text-slate-300 font-bold">$8,700.00</span>
                <span className="text-rose-400 text-[10px] block flex items-center gap-1 justify-end">
                  <Clock className="w-3 h-3" /> Aging: 89 Days
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-[11px] text-rose-300 mb-2">
              <span className="px-1.5 py-0.5 rounded bg-rose-900/30 border border-rose-700/40 text-rose-200">
                CARC CO-197: Missing Pre-Auth
              </span>
              <span className="text-rose-400/90 text-[10px]">
                UnitedHealthcare Commercial
              </span>
            </div>

            <div className="p-2 rounded-lg bg-[#2A0E16] border border-rose-900/30 text-[11px] text-rose-300 font-sans flex items-start gap-1.5">
              <ShieldAlert className="w-3.5 h-3.5 text-rose-400 shrink-0 mt-0.5" />
              <span>
                <strong>Manual Stall:</strong> Biller spent 45 mins on phone hold with payer. Marked &quot;Unworkable - Awaiting Op-Notes&quot; by night shift.
              </span>
            </div>
          </div>

          {/* Aligned Claim Row 2: Lumbar MRI */}
          <div className="bg-[#200A10] p-3.5 rounded-xl border border-rose-900/40 relative overflow-hidden">
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded text-[10px] bg-rose-950 text-rose-400 border border-rose-800/50 font-bold">
                  Queue #29 (FIFO)
                </span>
                <span className="font-bold text-white text-xs sm:text-sm truncate">
                  Claim #C-007 · Lumbar Spine MRI
                </span>
              </div>
              <div className="text-right shrink-0">
                <span className="text-slate-300 font-bold">$6,800.00</span>
                <span className="text-rose-400 text-[10px] block font-bold flex items-center gap-1 justify-end animate-pulse">
                  <Clock className="w-3 h-3" /> 6 Days to Timely Filing!
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-[11px] text-rose-300 mb-2">
              <span className="px-1.5 py-0.5 rounded bg-rose-900/30 border border-rose-700/40 text-rose-200">
                CARC CO-22: Coordination of Benefits
              </span>
              <span className="text-rose-400/90 text-[10px]">
                Aetna Select Open Access
              </span>
            </div>

            <div className="p-2 rounded-lg bg-[#2A0E16] border border-rose-900/30 text-[11px] text-rose-300 font-sans flex items-start gap-1.5">
              <ShieldAlert className="w-3.5 h-3.5 text-rose-400 shrink-0 mt-0.5" />
              <span>
                <strong>Manual Stall:</strong> Mailed postal letter to patient requesting other insurance info. No reply; $6,800 about to expire permanently.
              </span>
            </div>
          </div>

          {/* Aligned Claim Row 3: Knee MRI */}
          <div className="bg-[#200A10] p-3.5 rounded-xl border border-rose-900/40 relative overflow-hidden">
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded text-[10px] bg-rose-950 text-rose-400 border border-rose-800/50 font-bold">
                  Queue #74 (FIFO)
                </span>
                <span className="font-bold text-white text-xs sm:text-sm truncate">
                  Claim #C-001 · Complex Knee Recon
                </span>
              </div>
              <div className="text-right shrink-0">
                <span className="text-slate-300 font-bold">$3,450.00</span>
                <span className="text-rose-400 text-[10px] block flex items-center gap-1 justify-end">
                  <Clock className="w-3 h-3" /> Aging: 62 Days
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-[11px] text-rose-300 mb-2">
              <span className="px-1.5 py-0.5 rounded bg-rose-900/30 border border-rose-700/40 text-rose-200">
                CARC CO-16: Lacks Info / Eligibility
              </span>
              <span className="text-rose-400/90 text-[10px]">
                Blue Cross Blue Shield
              </span>
            </div>

            <div className="p-2 rounded-lg bg-[#2A0E16] border border-rose-900/30 text-[11px] text-rose-300 font-sans flex items-start gap-1.5">
              <ShieldAlert className="w-3.5 h-3.5 text-rose-400 shrink-0 mt-0.5" />
              <span>
                <strong>Manual Stall:</strong> Payer portal returned coverage inactive. Claim written off to collection agency for pennies on the dollar.
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Footer Metrics */}
      <div className="pt-3.5 border-t border-rose-900/40 flex flex-wrap items-center justify-between text-[11px] text-rose-400 gap-2 mt-4">
        <span className="flex items-center gap-1">
          <Clock className="w-3.5 h-3.5" />
          Avg Touch Time: <strong className="text-white">34 mins / claim</strong>
        </span>
        <span className="flex items-center gap-1">
          Net Recovery: <strong className="text-rose-300">&lt;35% Baseline</strong>
        </span>
        <span className="text-rose-400/80">Manual Fax &amp; Portal Ingestion</span>
      </div>
    </div>
  );

  // After: Causal AI Prioritized Queue
  const afterContent = (
    <div className="w-full h-full bg-[#051412] p-5 sm:p-7 flex flex-col justify-between font-mono text-xs select-none border border-emerald-900/50">
      <div>
        {/* Header Bar */}
        <div className="flex items-center justify-between pb-3.5 border-b border-emerald-900/40 mb-4">
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-[#20D9B7]/15 border border-[#20D9B7]/40 text-[#20D9B7]">
              <CheckCircle2 className="w-4 h-4 text-[#20D9B7] animate-pulse" />
            </span>
            <div>
              <span className="text-[#F3FAFF] font-bold uppercase tracking-wider block text-xs sm:text-sm text-glow-teal">
                After: Causal AI Command Queue
              </span>
              <span className="text-[10px] text-[#20D9B7]/80 font-sans hidden sm:block">
                Ranked by recoverable net revenue &amp; root cause fixability
              </span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="bg-emerald-950/80 border border-emerald-500/60 text-emerald-300 px-2.5 py-1 rounded-full text-[11px] font-bold flex items-center gap-1 shadow-[0_0_12px_rgba(32,217,183,0.3)]">
              <TrendingUp className="w-3 h-3 text-[#20D9B7]" />
              +28.4% Net Yield (+$1.84M)
            </span>
          </div>
        </div>

        {/* Aligned Claim Row 1: Spine Surgery */}
        <div className="space-y-3">
          <div className="bg-[#081F1A] p-3.5 rounded-xl border border-emerald-500/30 hover:border-emerald-400/50 transition-colors relative overflow-hidden">
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded text-[10px] bg-[#0E352C] text-[#35E8FF] border border-[#35E8FF]/40 font-bold">
                  Rank #1 · Priority
                </span>
                <span className="font-bold text-white text-xs sm:text-sm truncate">
                  Claim #C-011 · Spine Surgery
                </span>
              </div>
              <div className="text-right shrink-0">
                <span className="text-white font-bold">$8,700.00</span>
                <span className="text-[#20D9B7] text-[10px] block font-bold flex items-center gap-1 justify-end">
                  <Zap className="w-3 h-3 text-[#35E8FF]" /> 94% Overturn Confirmed
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-[11px] mb-2">
              <span className="px-1.5 py-0.5 rounded bg-emerald-950 text-[#20D9B7] border border-emerald-700/50 font-bold">
                RCA: Intraoperative Add-on CPT 22853
              </span>
              <span className="text-[#35E8FF] text-[10px]">
                LCD L34001 Exception Validated
              </span>
            </div>

            <div className="p-2 rounded-lg bg-[#0C2922] border border-emerald-500/30 text-[11px] text-emerald-200 font-sans flex items-start gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#20D9B7] shrink-0 mt-0.5" />
              <span>
                <strong className="text-white">Autonomous Action:</strong> Matched operative note page 4 narrative. Appeal packet auto-synthesized with LCD citations in 0.8s. Ready for 1-click batch submit.
              </span>
            </div>
          </div>

          {/* Aligned Claim Row 2: Lumbar MRI */}
          <div className="bg-[#081F1A] p-3.5 rounded-xl border border-emerald-500/30 hover:border-emerald-400/50 transition-colors relative overflow-hidden">
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded text-[10px] bg-[#0E352C] text-[#35E8FF] border border-[#35E8FF]/40 font-bold">
                  Rank #2 · Urgent
                </span>
                <span className="font-bold text-white text-xs sm:text-sm truncate">
                  Claim #C-007 · Lumbar Spine MRI
                </span>
              </div>
              <div className="text-right shrink-0">
                <span className="text-white font-bold">$6,800.00</span>
                <span className="text-[#20D9B7] text-[10px] block font-bold flex items-center gap-1 justify-end">
                  <Zap className="w-3 h-3 text-[#35E8FF]" /> 89% Overturn Confirmed
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-[11px] mb-2">
              <span className="px-1.5 py-0.5 rounded bg-emerald-950 text-[#20D9B7] border border-emerald-700/50 font-bold">
                RCA: Secondary MSP Discovered
              </span>
              <span className="text-[#35E8FF] text-[10px]">
                Electronic Bridge Intercept
              </span>
            </div>

            <div className="p-2 rounded-lg bg-[#0C2922] border border-emerald-500/30 text-[11px] text-emerald-200 font-sans flex items-start gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#20D9B7] shrink-0 mt-0.5" />
              <span>
                <strong className="text-white">Autonomous Action:</strong> Queried Medicare Secondary Payer clearinghouse database. Auto-generated secondary 837 claim &amp; submitted 5 days before filing deadline.
              </span>
            </div>
          </div>

          {/* Aligned Claim Row 3: Knee MRI */}
          <div className="bg-[#081F1A] p-3.5 rounded-xl border border-emerald-500/30 hover:border-emerald-400/50 transition-colors relative overflow-hidden">
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded text-[10px] bg-[#0E352C] text-[#35E8FF] border border-[#35E8FF]/40 font-bold">
                  Rank #3 · Resolved
                </span>
                <span className="font-bold text-white text-xs sm:text-sm truncate">
                  Claim #C-001 · Complex Knee Recon
                </span>
              </div>
              <div className="text-right shrink-0">
                <span className="text-white font-bold">$3,450.00</span>
                <span className="text-[#20D9B7] text-[10px] block font-bold flex items-center gap-1 justify-end">
                  <Zap className="w-3 h-3 text-[#35E8FF]" /> 92% Overturn Confirmed
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-[11px] mb-2">
              <span className="px-1.5 py-0.5 rounded bg-emerald-950 text-[#20D9B7] border border-emerald-700/50 font-bold">
                RCA: Retroactive COBRA Active
              </span>
              <span className="text-[#35E8FF] text-[10px]">
                270/271 Real-Time Clearance
              </span>
            </div>

            <div className="p-2 rounded-lg bg-[#0C2922] border border-emerald-500/30 text-[11px] text-emerald-200 font-sans flex items-start gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#20D9B7] shrink-0 mt-0.5" />
              <span>
                <strong className="text-white">Autonomous Action:</strong> Re-verified eligibility window with BCBS gateway. Coverage verified active on date-of-service. Overturned and paid in 48 hours.
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Footer Metrics */}
      <div className="pt-3.5 border-t border-emerald-900/40 flex flex-wrap items-center justify-between text-[11px] text-[#20D9B7] gap-2 mt-4">
        <span className="flex items-center gap-1">
          <Clock className="w-3.5 h-3.5 text-[#35E8FF]" />
          Avg Touch Time: <strong className="text-white">3.8 mins / claim</strong> (-89%)
        </span>
        <span className="flex items-center gap-1">
          Net Recovery: <strong className="text-[#35E8FF]">&gt;91.4% Overturn</strong>
        </span>
        <span className="text-emerald-300/90 font-bold flex items-center gap-1">
          <FileText className="w-3 h-3 text-[#20D9B7]" />
          Automated 278/835 Loop
        </span>
      </div>
    </div>
  );

  return (
    <section
      id={embedded ? undefined : "compare"}
      className={
        embedded
          ? "w-full relative"
          : "py-14 md:py-16 bg-[#070B13] border-b border-[#1E293B] relative overflow-hidden"
      }
    >
      {!embedded && (
        <>
          <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[700px] h-[350px] bg-[#20D9B7]/5 blur-[120px] pointer-events-none rounded-full" />
          <div className="absolute bottom-0 right-10 w-[400px] h-[250px] bg-[#35E8FF]/5 blur-[100px] pointer-events-none rounded-full" />
        </>
      )}

      <div className={embedded ? "w-full relative z-10" : "w-full max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 relative z-10"}>
        {!embedded && (
          <MotionHeader
            badge={
              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#34E8B8]/10 border border-[#34E8B8]/30 text-[#34E8B8] text-xs font-mono font-semibold uppercase tracking-widest mb-2">
                <Sliders className="w-3.5 h-3.5" />
                Autonomous Queue Engine
              </div>
            }
            title={
              <>
                Legacy FIFO Worklists vs.{" "}
                <strong className="keyword-teal">Causal Yield Ranking</strong>
              </>
            }
            description="Drag to compare manual alphabetical billing queues against expected-yield prioritization with automated root causes attached."
          />
        )}

        {/* Main Split Slider Stage */}
        <div className="max-w-4xl mx-auto">
          <Compare
            firstContent={afterContent}
            secondContent={beforeContent}
            initialSliderPercentage={50}
            autoSweep={true}
          />

          {/* Under-Slider Productivity Benchmark Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6">
            <div className="p-3.5 rounded-xl bg-[#09101E] border border-[#1E293B] text-center">
              <div className="text-[10px] font-mono text-slate-400 uppercase tracking-wider">
                Staff Touch Time
              </div>
              <div className="text-lg sm:text-xl font-bold font-heading text-white mt-0.5">
                34m <ArrowRight className="inline w-3 h-3 text-[#20D9B7]" /> 3.8m
              </div>
              <div className="text-[10px] text-emerald-400 font-mono mt-0.5 font-semibold">
                89% Reduction
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-[#09101E] border border-[#1E293B] text-center">
              <div className="text-[10px] font-mono text-slate-400 uppercase tracking-wider">
                Daily Throughput
              </div>
              <div className="text-lg sm:text-xl font-bold font-heading text-white mt-0.5">
                14 <ArrowRight className="inline w-3 h-3 text-[#35E8FF]" /> 53
              </div>
              <div className="text-[10px] text-[#35E8FF] font-mono mt-0.5 font-semibold">
                3.8x Speed Multiplier
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-[#09101E] border border-[#1E293B] text-center">
              <div className="text-[10px] font-mono text-slate-400 uppercase tracking-wider">
                Net Overturn Rate
              </div>
              <div className="text-lg sm:text-xl font-bold font-heading text-white mt-0.5">
                32% <ArrowRight className="inline w-3 h-3 text-[#20D9B7]" /> 91.4%
              </div>
              <div className="text-[10px] text-emerald-400 font-mono mt-0.5 font-semibold">
                +59.4% Overturn Delta
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-[#09101E] border border-[#1E293B] text-center">
              <div className="text-[10px] font-mono text-slate-400 uppercase tracking-wider">
                Net Annual Yield
              </div>
              <div className="text-lg sm:text-xl font-bold font-heading text-[#20D9B7] text-glow-teal mt-0.5">
                +$1.84M
              </div>
              <div className="text-[10px] text-slate-400 font-mono mt-0.5">
                Per 500-Bed Facility
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
