"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, ArrowRight, FileCheck2, AlertTriangle, ShieldCheck } from "lucide-react";

export type PlaybookScenario = {
  codeBadge: string;
  title: string;
  facilityModel: string;
  rootCause: string;
  intervention: string;
  x12Trace: string;
  kpi: string;
  benchmarkNote: string;
};

export const AnimatedTestimonials = ({
  scenarios,
}: {
  scenarios: PlaybookScenario[];
}) => {
  const [active, setActive] = useState(0);

  const handleNext = () => {
    setActive((prev) => (prev + 1) % scenarios.length);
  };

  const handlePrev = () => {
    setActive((prev) => (prev - 1 + scenarios.length) % scenarios.length);
  };

  const current = scenarios[active];

  return (
    <div className="max-w-4xl mx-auto px-4">
      <div className="relative rounded-3xl border border-[#223356] bg-[#0B1220] p-6 sm:p-8 md:p-10 shadow-2xl">
        {/* Top Playbook Header + Modeled KPI */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-6 border-b border-[#223356] text-xs font-mono">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#FB7D95]/15 border border-[#FB7D95]/35 text-[#FB7D95] font-bold">
              {current.codeBadge}
            </span>
            <span className="text-[#94A3B8] hidden sm:inline">
              Playbook {active + 1} of {scenarios.length}
            </span>
          </div>
          <span className="text-[#F2C97D] font-bold bg-[#F2C97D]/10 border border-[#F2C97D]/25 px-3 py-1 rounded-md">
            {current.kpi}
          </span>
        </div>

        {/* Scenario Selector Tabs */}
        <div className="flex flex-wrap gap-2 mb-6">
          {scenarios.map((sc, idx) => (
            <button
              key={sc.codeBadge}
              type="button"
              onClick={() => setActive(idx)}
              className={`px-3 py-1.5 rounded-lg text-xs font-mono font-medium transition-all border ${
                idx === active
                  ? "bg-[#34E8B8]/15 border-[#34E8B8]/50 text-[#34E8B8]"
                  : "bg-[#070B13] border-[#1E293B] text-[#94A3B8] hover:text-[#F2F6FA] hover:border-[#34E8B8]/30"
              }`}
            >
              {sc.codeBadge}
            </button>
          ))}
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={active}
            initial={{ opacity: 0.9, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.28, ease: "easeOut" }}
            className="space-y-5"
          >
            <div>
              <h3 className="font-heading text-xl sm:text-2xl font-medium text-[#F2F6FA] tracking-tight">
                {current.title}
              </h3>
              <p className="text-xs font-mono text-[#67E3F9] mt-1">
                {current.facilityModel}
              </p>
            </div>

            {/* Structured Root Cause -> Intervention Split */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 rounded-2xl bg-[#070B13] border border-[#FB7D95]/25 space-y-2">
                <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-[#FB7D95]">
                  <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                  <span>Upstream Root Cause</span>
                </div>
                <p className="text-sm text-[#CBD5E1] leading-relaxed font-body">
                  {current.rootCause}
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-[#070B13] border border-[#34E8B8]/30 space-y-2">
                <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-[#34E8B8]">
                  <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                  <span>DCR Autonomous Cure</span>
                </div>
                <p className="text-sm text-[#E2ECF5] leading-relaxed font-body">
                  {current.intervention}
                </p>
              </div>
            </div>

            {/* ANSI X12 / FHIR Trace Bar */}
            <div className="px-4 py-3 rounded-xl bg-[#070B13] border border-[#1E293B] font-mono text-xs text-[#67E3F9] overflow-x-auto">
              <span className="text-[#94A3B8] mr-2">X12 / FHIR TRACE:</span>
              <span>{current.x12Trace}</span>
            </div>

            {/* Footer Controls */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-4 border-t border-[#223356]/60">
              <div className="flex items-center gap-2 text-xs font-mono text-[#94A3B8]">
                <FileCheck2 className="w-4 h-4 text-[#34E8B8] shrink-0" />
                <span>{current.benchmarkNote}</span>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handlePrev}
                  className="w-9 h-9 rounded-xl bg-[#101A2F] border border-[#223356] flex items-center justify-center text-slate-300 hover:text-white hover:border-[#34E8B8]/60 transition-colors"
                  aria-label="Previous Playbook"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={handleNext}
                  className="w-9 h-9 rounded-xl bg-[#101A2F] border border-[#223356] flex items-center justify-center text-slate-300 hover:text-white hover:border-[#34E8B8]/60 transition-colors"
                  aria-label="Next Playbook"
                >
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
};
