"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { MultiStepLoader, LoadingStep } from "@/components/ui/multi-step-loader";
import { TextGenerateEffect } from "@/components/ui/text-generate-effect";
import { MotionHeader } from "@/components/ui/motion-header";
import {
  Terminal,
  ShieldCheck,
  Cpu,
} from "lucide-react";

const pipelineSteps: LoadingStep[] = [
  {
    text: "1. Ingesting ANSI X12 835 Remits",
    subtext: "Stream ingests CLP claim payment loops and CAS financial adjustment groups directly from clearinghouses.",
    timeEstimate: "14ms",
  },
  {
    text: "2. Mapping CARC & RARC Standardized Codes",
    subtext: "Deconstructs reason codes (e.g. CO-197) and remark codes (e.g. N704) with payer policy overrides.",
    timeEstimate: "28ms",
  },
  {
    text: "3. Clustering by Payer, CPT, Provider & Location",
    subtext: "Correlates isolated line denials into statistically significant systemic patterns across hospital departments.",
    timeEstimate: "45ms",
  },
  {
    text: "4. Diagnosing Upstream Root Cause",
    subtext: "Traces failure to exact front-end scheduling timestamp, patient access demographic mismatch, or missing clinical record.",
    timeEstimate: "62ms",
  },
  {
    text: "5. Synthesizing Appeal & Corrected Claim",
    subtext: "Drafts comprehensive appeal letter citing specific Medicare LCD/NCD guidelines and attaching indexed EHR chart notes.",
    timeEstimate: "120ms",
  },
  {
    text: "6. Routing to Prioritized Work Queue",
    subtext: "Ranks claims by recoverable cash value ($) multiplied by machine-learned probability of overturn (P_overturn).",
    timeEstimate: "140ms",
  },
];

export function AiPipelineSection() {
  const [activeSample, setActiveSample] = useState(0);

  const sampleExplanations = [
    {
      carc: "CO-197",
      title: "Clinic B · Orthopedic Surgery & MRI",
      text: "Root Cause Identified: 68% of CO-197 denials at Clinic B trace to MRI orders scheduled <48h before service without insurance auth check. Recommended fix: automated hard stop in scheduling workflow preventing appointment confirmation without verified auth number.",
      confidence: "98.4%",
      impact: "$342,000 Annual Savings",
    },
    {
      carc: "CO-50",
      title: "Cardiology Center · CPT 93306 (Echo)",
      text: "Root Cause Identified: Echo denials from UnitedHealthcare originate from non-specific ICD-10 indication R07.9 (chest pain, unspecified) rather than primary ischemic symptom documentation. Recommended fix: EHR order prompt requiring secondary etiology code.",
      confidence: "94.2%",
      impact: "$184,500 Annual Savings",
    },
    {
      carc: "CO-97",
      title: "Outpatient Ambulatory Surgery · Modifiers",
      text: "Root Cause Identified: Colonoscopy with biopsy (CPT 45385 + 45380) bundled under NCCI edit due to missing Modifier 59 on distinct anatomical lesion. Recommended fix: automated charge scrubber rule applying Modifier 59 when pathology reports cite dual polyp locations.",
      confidence: "99.1%",
      impact: "$96,200 Annual Savings",
    },
  ];

  return (
    <section id="pipeline" className="py-14 bg-[#070B13] border-b border-[#1E293B] relative overflow-hidden">
      {/* Background Micro AI Neural Matrix */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#0B182F_1px,transparent_1px),linear-gradient(to_bottom,#0B182F_1px,transparent_1px)] bg-[size:3rem_3rem] opacity-20 pointer-events-none" />

      <div className="w-full max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Section Header with Motion */}
        <MotionHeader
          badge={
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#20D9B7]/10 border border-white/30 text-[#20D9B7] text-xs font-mono font-semibold uppercase tracking-wider mb-2">
              <Cpu className="w-3.5 h-3.5" />
              03 · Sub-140ms (Target) Denial Intelligence Pipeline
            </div>
          }
          title={
            <>
              Turn <strong className="keyword-cyan">Denial Intelligence</strong> Into Lasting <strong className="keyword-teal">Revenue Recovery</strong>
            </>
          }
          description="From raw EDI 835 stream ingestion to systemic root-cause identification and 1-click appeal routing, every step is audited for clinical accuracy and financial recovery."
          align="left"
        />

        {/* 2-Column Layout: Pipeline on Left, Live Explanation on Right */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Multi Step Loader with Motion */}
          <motion.div
            initial={{ opacity: 0.94, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: "some" }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6 rounded-2xl border border-[#1E293B] hover:border-white/45 bg-[#0B1220] p-6 shadow-xl transition-all hover:shadow-[0_12px_36px_-10px_rgba(255,255,255,0.15)]"
          >
            <div className="flex items-center justify-between pb-4 mb-4 border-b border-[#1E293B] text-xs">
              <span className="font-mono text-slate-300 font-semibold flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#20D9B7] animate-ping" />
                Live Execution Sequence
              </span>
              <span className="font-mono text-[#20D9B7] bg-[#20D9B7]/10 px-2 py-0.5 rounded border border-white/30">
                Target Latency: 140ms (sandbox)
              </span>
            </div>

            <MultiStepLoader
              loadingStates={pipelineSteps}
              duration={2800}
              loop={true}
            />
          </motion.div>

          {/* Right Column: AI Root Cause Diagnostic Terminal with Motion */}
          <motion.div
            initial={{ opacity: 0.94, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: "some" }}
            transition={{ duration: 0.45, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6 flex flex-col gap-6"
          >
            <div className="rounded-2xl border border-[#1E293B] hover:border-white/45 bg-[#0B1220] p-6 shadow-xl flex flex-col justify-between transition-all hover:shadow-[0_12px_36px_-10px_rgba(255,255,255,0.15)]">
              {/* Terminal Window Header */}
              <div className="flex items-center justify-between pb-3 border-b border-[#1E293B] text-xs font-mono">
                <div className="flex items-center gap-2 text-slate-400">
                  <Terminal className="w-4 h-4 text-[#20D9B7]" />
                  <span>ai_root_cause_explanation.log</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="text-[10px] text-amber-400 bg-amber-500/10 border border-amber-500/20 px-2 py-0.5 rounded font-mono">
                    Sample Diagnostic
                  </span>
                </div>
              </div>

              {/* Sample Selector Tabs */}
              <div className="flex gap-2 my-4 overflow-x-auto pb-1">
                {sampleExplanations.map((sample, idx) => (
                  <button
                    key={sample.carc}
                    onClick={() => setActiveSample(idx)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-mono font-semibold transition-all shrink-0 ${
                      activeSample === idx
                        ? "bg-[#2DE1C2] text-[#04120F] shadow-[0_0_12px_rgba(255,255,255,0.3)]"
                        : "bg-[#101A2F] text-slate-300 border border-[#223356] hover:bg-[#15223D]"
                    }`}
                  >
                    {sample.carc} Case
                  </button>
                ))}
              </div>

              {/* Diagnostic Card Body with Text Generate Effect */}
              <div className="p-4 rounded-xl bg-[#060A13] border border-[#223356] font-mono text-xs sm:text-sm">
                <div className="flex items-center justify-between text-xs text-slate-400 pb-2 mb-3 border-b border-slate-800">
                  <span className="text-[#F3FAFF] font-heading font-semibold text-glow-white">
                    {sampleExplanations[activeSample].title}
                  </span>
                  <span className="text-emerald-400 font-bold">
                    Confidence: {sampleExplanations[activeSample].confidence}
                  </span>
                </div>

                <div className="text-slate-200">
                  <TextGenerateEffect
                    key={activeSample}
                    words={sampleExplanations[activeSample].text}
                    className="text-xs sm:text-sm"
                  />
                </div>

                <div className="mt-4 pt-3 border-t border-slate-800 flex items-center justify-between text-xs">
                  <span className="text-slate-400">Projected Financial Recovery:</span>
                  <span className="text-emerald-400 font-bold tabular-nums">
                    {sampleExplanations[activeSample].impact}
                  </span>
                </div>
              </div>

              {/* Disclaimer */}
              <div className="mt-4 text-[11px] text-slate-500 italic">
                *Illustrative synthetic diagnostic output derived from aggregated 835 claim adjustment logs. No protected health information.
              </div>
            </div>

            {/* Human in the loop callout */}
            <div className="p-4 rounded-xl bg-[#101A2F] border border-[#223356] flex items-center gap-3">
              <ShieldCheck className="w-5 h-5 text-[#2DE1C2] shrink-0" />
              <div className="text-xs text-slate-300">
                <strong className="text-white">Strict Human-in-the-Loop Safeguards:</strong> All recommended appeals and workflow hard-stops require explicit authorization by your RCM supervisor before submission or EHR commit.
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
