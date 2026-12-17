"use client";

import React from "react";
import { BentoGrid, BentoGridItem } from "@/components/ui/bento-grid";
import { MotionHeader } from "@/components/ui/motion-header";
import {
  ShieldAlert,
  FileSignature,
  Scale,
  LineChart,
  ListOrdered,
  UserCheck,
  CheckCircle2,
} from "lucide-react";

export function BentoCapabilities({
  headingAs = "h2",
}: {
  headingAs?: "h1" | "h2";
} = {}) {
  return (
    <section id="capabilities" className="py-14 bg-[#070B13] border-b border-[#1E293B] relative overflow-hidden">
      {/* Background Micro Circuit Flow */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#0B182F_1px,transparent_1px),linear-gradient(to_bottom,#0B182F_1px,transparent_1px)] bg-[size:3.5rem_3.5rem] opacity-20 pointer-events-none" />

      <div className="w-full max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <MotionHeader
          as={headingAs}
          badgeText="Core Platform Capabilities"
          title={
            <>
              AI-Powered <strong className="keyword-cyan">Denial Prevention</strong> for Healthcare Teams
            </>
          }
          description="Six enterprise-grade modules purpose-built to stop denials before submission, automate tedious appeals, and empower RCM leadership with unvarnished payer intelligence."
          align="left"
        />

        <BentoGrid className="md:grid-cols-2 max-w-[1600px]">
          {/* Item 1: Predictive Denial Prevention */}
          <BentoGridItem
            className="md:col-span-1"
            title="Predictive Denial Prevention (Pre-Submission Scoring)"
            badge="Pre-Flight Scrub"
            description="Evaluates every ANSI X12 837 claim before transmission against 4.2M historical payer adjudications. Claims scoring over 40% denial risk are intercepted with exact recommended fixes before leaving your clearinghouse."
            icon={<ShieldAlert className="w-6 h-6 text-[#2DE1C2]" />}
            header={
              <div className="flex flex-1 w-full h-full min-h-[6rem] rounded-xl bg-[#060A13] border border-[#223356] p-4 flex-col justify-between font-mono text-xs">
                <div className="flex items-center justify-between text-slate-400">
                  <span className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                    Claim Scoring Engine · Live
                  </span>
                  <span className="text-emerald-400 font-bold">Risk Score: 12/100 (Safe)</span>
                </div>
                <div className="grid grid-cols-3 gap-2 my-2 text-[11px]">
                  <div className="bg-[#101A2F] p-2 rounded border border-[#223356]">
                    <span className="text-slate-500 block">Eligibility</span>
                    <span className="text-emerald-400 font-bold">100% Active</span>
                  </div>
                  <div className="bg-[#101A2F] p-2 rounded border border-[#223356]">
                    <span className="text-slate-500 block">Prior Auth</span>
                    <span className="text-emerald-400 font-bold">Auth # Verified</span>
                  </div>
                  <div className="bg-[#101A2F] p-2 rounded border border-[#223356]">
                    <span className="text-slate-500 block">NCCI Modifiers</span>
                    <span className="text-emerald-400 font-bold">Mod 25 Passed</span>
                  </div>
                </div>
                <div className="text-[11px] text-slate-400 flex items-center justify-between">
                  <span>Adjudication Likelihood:</span>
                  <span className="text-white font-bold">98.2% Paid on First Pass</span>
                </div>
              </div>
            }
          />

          {/* Item 2: Auto-Appeal Generation */}
          <BentoGridItem
            title="Payer-Specific Auto-Appeals"
            badge="Clinical NLP"
            description="Drafts formal, citation-backed appeal packets customized to Medicare Part B redeterminations, ERISA commercial appeals, and Medicaid fair hearings in under 10 seconds."
            icon={<FileSignature className="w-6 h-6 text-[#0EA5E9]" />}
            header={
              <div className="flex flex-1 w-full h-full min-h-[6rem] rounded-xl bg-[#060A13] border border-[#223356] p-3 flex-col justify-between text-xs font-mono">
                <div className="flex items-center justify-between text-[11px] text-slate-400">
                  <span>Appeal Packet #APP-2026</span>
                  <span className="text-[#2DE1C2]">LCD Citing</span>
                </div>
                <div className="bg-[#101A2F] p-2 rounded text-[10px] text-slate-300 font-sans border border-[#223356]">
                  &quot;Pursuant to Medicare LCD L34201, MRI Lower Extremity (73721) is medically indicated per 8-week conservative trial records attached...&quot;
                </div>
                <div className="text-emerald-400 text-[10px] font-bold">
                  ✓ Operative Notes Attached (PDF)
                </div>
              </div>
            }
          />

          {/* Item 3: Underpayment Detection */}
          <BentoGridItem
            title="Underpayment Detection vs Contracts"
            badge="Contract Variance"
            description="Detects silent revenue erosion where payers inappropriately apply CO-45 contractual write-offs exceeding contracted fee schedules or carve-out implants."
            icon={<Scale className="w-6 h-6 text-amber-400" />}
            header={
              <div className="flex flex-1 w-full h-full min-h-[6rem] rounded-xl bg-[#060A13] border border-[#223356] p-3 flex-col justify-between text-xs font-mono">
                <div className="flex items-center justify-between text-slate-400">
                  <span>Fee Schedule Audit</span>
                  <span className="text-amber-400 font-bold">Variance Flag</span>
                </div>
                <div className="flex justify-between items-baseline my-1">
                  <span className="text-slate-400 text-[11px]">Underpayment:</span>
                  <span className="text-rose-400 text-base font-bold tabular-nums">+$1,450.00</span>
                </div>
                <div className="text-[10px] text-slate-400">
                  Payer Tier 2 applied instead of Tier 1 In-Network rate.
                </div>
              </div>
            }
          />

          {/* Item 4: Payer Behavior Analytics */}
          <BentoGridItem
            title="Payer Behavior & Rule Drift Analytics"
            badge="Anomaly Detection"
            description="Detects unannounced payer policy shifts before they inflict balance-sheet damage. Surfaces sudden spikes in downcoding or auth retraction across specific payers."
            icon={<LineChart className="w-6 h-6 text-purple-400" />}
            header={
              <div className="flex flex-1 w-full h-full min-h-[6rem] rounded-xl bg-[#060A13] border border-[#223356] p-3 flex-col justify-between text-xs font-mono">
                <div className="flex items-center justify-between text-slate-400">
                  <span>Payer Drift Alert</span>
                  <span className="text-purple-400 font-bold">UnitedHealthcare</span>
                </div>
                <div className="text-[11px] text-slate-300">
                  CO-50 denials on CPT 99214 rose <span className="text-rose-400 font-bold">+42%</span> this quarter.
                </div>
                <div className="text-[10px] text-slate-500">
                  Pattern: Downcoding to 99213 without chart request.
                </div>
              </div>
            }
          />

          {/* Item 5: Work-Queue Prioritization */}
          <BentoGridItem
            className="md:col-span-2"
            title="Work-Queue Prioritization (Dollar Value × Overturn Probability)"
            badge="A/R Optimization"
            description="Stops billers from sorting worklists alphabetically or by age. Algorithmically ranks denied claims by expected net cash yield: (Recoverable Balance × P_overturn) ÷ Staff Minutes Required, putting high-yield wins first."
            icon={<ListOrdered className="w-6 h-6 text-emerald-400" />}
            header={
              <div className="flex flex-1 w-full h-full min-h-[6rem] rounded-xl bg-[#060A13] border border-[#223356] p-4 flex-col justify-between font-mono text-xs">
                <div className="flex items-center justify-between text-slate-400 pb-1 border-b border-[#223356]">
                  <span>Prioritized Denial Worklist</span>
                  <span className="text-emerald-400">Yield Sort: Optimal</span>
                </div>
                <div className="space-y-1.5 my-1 text-[11px]">
                  <div className="flex items-center justify-between bg-[#101A2F] p-1.5 rounded">
                    <span className="text-white font-semibold">1. Claim #C-011 · Spine Surgery (CO-197)</span>
                    <span className="text-emerald-400 font-bold tabular-nums">$8,700 (94% win)</span>
                  </div>
                  <div className="flex items-center justify-between bg-[#101A2F] p-1.5 rounded">
                    <span className="text-white font-semibold">2. Claim #C-006 · Joint Repl (CO-22 COB)</span>
                    <span className="text-emerald-400 font-bold tabular-nums">$12,400 (89% win)</span>
                  </div>
                </div>
                <div className="text-[10px] text-slate-400 flex items-center justify-between">
                  <span>FTE Efficiency Multiplier:</span>
                  <span className="text-[#2DE1C2] font-bold">+3.8x Cash Collected per Hour</span>
                </div>
              </div>
            }
          />

          {/* Item 6: Human-in-the-Loop & Audit Trail */}
          <BentoGridItem
            className="md:col-span-2"
            title="Human-in-the-Loop Governance & Audit Trail Simulation"
            badge="Zero Autonomous Malpractice"
            description="The AI is pure decision support. It never files an appeal, alters patient balances, or updates EHR billing masters without credentialed supervisor sign-off. Every prompt, token, recommendation, and approval is logged in an audit trail for quality review."
            icon={<UserCheck className="w-6 h-6 text-[#2DE1C2]" />}
            header={
              <div className="flex flex-1 w-full h-full min-h-[4rem] rounded-xl bg-[#060A13] border border-[#223356] p-4 items-center justify-between font-mono text-xs">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
                    <CheckCircle2 className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-white font-bold block">Supervisor Approval Gate</span>
                    <span className="text-slate-400 text-[11px]">User: pavan.raj@hospital.org · 2FA Signed</span>
                  </div>
                </div>
                <div className="hidden sm:flex items-center gap-4 text-slate-400 text-xs">
                  <span>Audit Mode: <span className="text-[#2DE1C2]">Human-in-the-Loop Signed</span></span>
                  <span className="bg-emerald-500/10 text-emerald-400 px-2 py-0.5 rounded border border-emerald-500/20 font-bold">
                    APPROVED
                  </span>
                </div>
              </div>
            }
          />
        </BentoGrid>
      </div>
    </section>
  );
}
