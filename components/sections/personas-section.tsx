"use client";

import React from "react";
import { Tabs, Tab } from "@/components/ui/animated-tabs";
import { MotionHeader } from "@/components/ui/motion-header";
import {
  AlertCircle,
  CheckCircle2,
  Users,
} from "lucide-react";

export function PersonasSection() {
  const personaTabs: Tab[] = [
    {
      title: "Hospitals & Health Systems",
      value: "hospitals",
      content: (
        <div className="rounded-2xl border border-[#223356] bg-[#060A13] p-6 md:p-8 shadow-2xl">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-[#223356]">
            <div>
              <span className="text-xs font-mono text-[#2DE1C2] font-semibold uppercase tracking-wider block mb-1">
                Audience: CFOs & VPs of Revenue Cycle
              </span>
              <h3 className="font-heading text-xl sm:text-2xl font-medium text-white">
                Enterprise Acute Care & Multi-Hospital Systems
              </h3>
            </div>
            <div className="flex flex-wrap gap-2">
              <span className="text-xs font-mono text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-3 py-1 rounded-full font-bold">
                +$2.4M Recovered / 500 Beds
              </span>
              <span className="text-xs font-mono text-sky-400 bg-sky-500/10 border border-sky-500/20 px-3 py-1 rounded-full">
                Epic & Cerner Native
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 my-6">
            <div className="space-y-3">
              <h4 className="text-xs font-mono font-bold text-rose-400 uppercase tracking-wider flex items-center gap-1.5">
                <AlertCircle className="w-4 h-4" /> Systemic Pain Points
              </h4>
              <ul className="text-xs sm:text-sm text-slate-300 space-y-2">
                <li className="flex items-start gap-2">
                  <span className="text-rose-500 mt-1">•</span>
                  Multi-million dollar write-offs on high-tech inpatient spinal and orthopedic cases lacking auth addendums.
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-rose-500 mt-1">•</span>
                  Siloed patient access vs billing teams—billing rework never communicates root-cause bugs back to scheduling.
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-rose-500 mt-1">•</span>
                  Operating margins squeezed between 1–3%, making denial write-offs the single largest source of cash destruction.
                </li>
              </ul>
            </div>

            <div className="space-y-3">
              <h4 className="text-xs font-mono font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" /> Clinical AI Outcomes
              </h4>
              <ul className="text-xs sm:text-sm text-slate-300 space-y-2">
                <li className="flex items-start gap-2">
                  <span className="text-emerald-400 mt-1">•</span>
                  Automated EHR work-queue writebacks routing root-cause hard stops into Cadence and Millennium.
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-emerald-400 mt-1">•</span>
                  73% drop in preventable technical denials within 90 days of deployment.
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-emerald-400 mt-1">•</span>
                  Peer-to-peer preparation packets synthesized with exact chart citations in under 60 seconds.
                </li>
              </ul>
            </div>
          </div>

          <div className="pt-4 border-t border-[#223356] flex flex-wrap gap-3 text-xs font-mono">
            <span className="text-slate-400">KPI Chips:</span>
            <span className="bg-[#101A2F] text-slate-200 px-2.5 py-1 rounded border border-[#223356]">
              -62% Days in A/R
            </span>
            <span className="bg-[#101A2F] text-slate-200 px-2.5 py-1 rounded border border-[#223356]">
              92.4% Overturn Velocity
            </span>
            <span className="bg-[#101A2F] text-slate-200 px-2.5 py-1 rounded border border-[#223356]">
              100% Audit Logging
            </span>
          </div>
        </div>
      ),
    },
    {
      title: "Physician Groups",
      value: "physicians",
      content: (
        <div className="rounded-2xl border border-[#223356] bg-[#060A13] p-6 md:p-8 shadow-2xl">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-[#223356]">
            <div>
              <span className="text-xs font-mono text-[#2DE1C2] font-semibold uppercase tracking-wider block mb-1">
                Audience: Managing Partners & Practice Administrators
              </span>
              <h3 className="font-heading text-xl sm:text-2xl font-medium text-white">
                Large Multispecialty & Independent Medical Groups
              </h3>
            </div>
            <div className="flex flex-wrap gap-2">
              <span className="text-xs font-mono text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-3 py-1 rounded-full font-bold">
                98.4% Clean Claim First Pass
              </span>
              <span className="text-xs font-mono text-purple-400 bg-purple-500/10 border border-purple-500/20 px-3 py-1 rounded-full">
                athenahealth & eCW
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 my-6">
            <div className="space-y-3">
              <h4 className="text-xs font-mono font-bold text-rose-400 uppercase tracking-wider flex items-center gap-1.5">
                <AlertCircle className="w-4 h-4" /> Common Frustrations
              </h4>
              <ul className="text-xs sm:text-sm text-slate-300 space-y-2">
                <li className="flex items-start gap-2">
                  <span className="text-rose-500 mt-1">•</span>
                  High front-desk turnover producing misspelled subscriber IDs and unverified month-end eligibility.
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-rose-500 mt-1">•</span>
                  Bundled E/M codes (99214 + 20610 / 11102) denied due to missing modifier 25 documentation nuances.
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-rose-500 mt-1">•</span>
                  Staff drowning in manual payer web portal logins and 45-minute telephone hold times.
                </li>
              </ul>
            </div>

            <div className="space-y-3">
              <h4 className="text-xs font-mono font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" /> Quantifiable Outcomes
              </h4>
              <ul className="text-xs sm:text-sm text-slate-300 space-y-2">
                <li className="flex items-start gap-2">
                  <span className="text-emerald-400 mt-1">•</span>
                  Automated card OCR check-in verifying active policy strings against 271 responses.
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-emerald-400 mt-1">•</span>
                  Pre-submission NLP modifier auditor catching bundled minor procedures before transmission.
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-emerald-400 mt-1">•</span>
                  Zero weekend rework backlogs—claims cleared and posted 14 days faster on average.
                </li>
              </ul>
            </div>
          </div>

          <div className="pt-4 border-t border-[#223356] flex flex-wrap gap-3 text-xs font-mono">
            <span className="text-slate-400">KPI Chips:</span>
            <span className="bg-[#101A2F] text-slate-200 px-2.5 py-1 rounded border border-[#223356]">
              +14 Days Faster Posting
            </span>
            <span className="bg-[#101A2F] text-slate-200 px-2.5 py-1 rounded border border-[#223356]">
              Zero Biller Turnover Fatigue
            </span>
          </div>
        </div>
      ),
    },
    {
      title: "Ambulatory Surgery Centers (ASCs)",
      value: "ascs",
      content: (
        <div className="rounded-2xl border border-[#223356] bg-[#060A13] p-6 md:p-8 shadow-2xl">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-[#223356]">
            <div>
              <span className="text-xs font-mono text-[#2DE1C2] font-semibold uppercase tracking-wider block mb-1">
                Audience: ASC Administrators & Clinical Directors
              </span>
              <h3 className="font-heading text-xl sm:text-2xl font-medium text-white">
                Outpatient Surgical Centers & Specialty Clinics
              </h3>
            </div>
            <div className="flex flex-wrap gap-2">
              <span className="text-xs font-mono text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-3 py-1 rounded-full font-bold">
                100% Carve-Out Reconciliation
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 my-6">
            <div className="space-y-3">
              <h4 className="text-xs font-mono font-bold text-rose-400 uppercase tracking-wider flex items-center gap-1.5">
                <AlertCircle className="w-4 h-4" /> ASC-Specific Headwinds
              </h4>
              <ul className="text-xs sm:text-sm text-slate-300 space-y-2">
                <li className="flex items-start gap-2">
                  <span className="text-rose-500 mt-1">•</span>
                  Implant and biological carve-out invoices inappropriately bundled into base procedural facility fees.
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-rose-500 mt-1">•</span>
                  Surgeon operative variance—scheduled for simple arthroscopy but performing complex meniscectomy without auth.
                </li>
              </ul>
            </div>

            <div className="space-y-3">
              <h4 className="text-xs font-mono font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" /> ASC Causal Solutions
              </h4>
              <ul className="text-xs sm:text-sm text-slate-300 space-y-2">
                <li className="flex items-start gap-2">
                  <span className="text-emerald-400 mt-1">•</span>
                  Contract modeling engine cross-checking invoice markup percentages against 835 CAS 45 adjustments.
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-emerald-400 mt-1">•</span>
                  Automated retro-auth escalation packaged with intraoperative photographic and pathology evidence.
                </li>
              </ul>
            </div>
          </div>

          <div className="pt-4 border-t border-[#223356] flex flex-wrap gap-3 text-xs font-mono">
            <span className="text-slate-400">KPI Chips:</span>
            <span className="bg-[#101A2F] text-slate-200 px-2.5 py-1 rounded border border-[#223356]">
              &lt;18 Days to Full Collection
            </span>
            <span className="bg-[#101A2F] text-slate-200 px-2.5 py-1 rounded border border-[#223356]">
              $0 Carve-Out Leakage
            </span>
          </div>
        </div>
      ),
    },
    {
      title: "RCM & Medical Billing Companies",
      value: "billing",
      content: (
        <div className="rounded-2xl border border-[#223356] bg-[#060A13] p-6 md:p-8 shadow-2xl">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-[#223356]">
            <div>
              <span className="text-xs font-mono text-[#2DE1C2] font-semibold uppercase tracking-wider block mb-1">
                Audience: RCM CEOs & Operations Directors
              </span>
              <h3 className="font-heading text-xl sm:text-2xl font-medium text-white">
                Revenue Cycle Outsourcers & Billing Companies
              </h3>
            </div>
            <div className="flex flex-wrap gap-2">
              <span className="text-xs font-mono text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-3 py-1 rounded-full font-bold">
                3.8x Claims Worked per FTE
              </span>
              <span className="text-xs font-mono text-amber-400 bg-amber-500/10 border border-amber-500/20 px-3 py-1 rounded-full">
                Multi-Tenant Portal
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 my-6">
            <div className="space-y-3">
              <h4 className="text-xs font-mono font-bold text-rose-400 uppercase tracking-wider flex items-center gap-1.5">
                <AlertCircle className="w-4 h-4" /> Operational Pressures
              </h4>
              <ul className="text-xs sm:text-sm text-slate-300 space-y-2">
                <li className="flex items-start gap-2">
                  <span className="text-rose-500 mt-1">•</span>
                  Rising labor costs making manual appeal letter drafting economically unfeasible for claims under $500.
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-rose-500 mt-1">•</span>
                  Client churn caused when practice owners blame the billing service for upstream provider documentation failures.
                </li>
              </ul>
            </div>

            <div className="space-y-3">
              <h4 className="text-xs font-mono font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" /> Agency-Level Capabilities
              </h4>
              <ul className="text-xs sm:text-sm text-slate-300 space-y-2">
                <li className="flex items-start gap-2">
                  <span className="text-emerald-400 mt-1">•</span>
                  White-label executive RCA reports showing medical practice owners exactly where their clinic staff made mistakes.
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-emerald-400 mt-1">•</span>
                  Multi-tenant work-queue sorting automatically surfacing high-yield overturns across dozens of client tax IDs.
                </li>
              </ul>
            </div>
          </div>

          <div className="pt-4 border-t border-[#223356] flex flex-wrap gap-3 text-xs font-mono">
            <span className="text-slate-400">KPI Chips:</span>
            <span className="bg-[#101A2F] text-slate-200 px-2.5 py-1 rounded border border-[#223356]">
              +400% Capacity Scale
            </span>
            <span className="bg-[#101A2F] text-slate-200 px-2.5 py-1 rounded border border-[#223356]">
              Synthetic Multi-Tenant Isolation
            </span>
          </div>
        </div>
      ),
    },
  ];

  return (
    <section id="personas" className="py-14 bg-[#0B1220] border-b border-[#1E293B] relative overflow-hidden">
      {/* Background Micro Circuit Flow */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#07101E_1px,transparent_1px),linear-gradient(to_bottom,#07101E_1px,transparent_1px)] bg-[size:3.5rem_3.5rem] opacity-25 pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Header with High Motion */}
        <MotionHeader
          badge={
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#20D9B7]/10 border border-[#20D9B7]/20 text-[#20D9B7] text-xs font-mono font-semibold uppercase tracking-wider mb-2">
              <Users className="w-3.5 h-3.5" />
              Tailored for Your Healthcare Setting
            </div>
          }
          title={
            <>
              Purpose-Built for Healthcare Teams: High-Yield <strong className="keyword-teal">Revenue Recovery</strong> at Scale
            </>
          }
          description="Select your organization type to explore specific operational friction points, projected recovery benchmarks, and verified integration workflows."
        />

        <Tabs tabs={personaTabs} />
      </div>
    </section>
  );
}
