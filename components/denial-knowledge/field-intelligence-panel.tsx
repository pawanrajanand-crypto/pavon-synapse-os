"use client";

import React, { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  INDUSTRY_2026_BENCHMARKS,
  FRONTLINE_PAYER_TRAPS,
  type FieldTrapDomain,
} from "@/lib/field-intelligence-data";
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Copy,
  Globe2,
  Radio,
  ShieldCheck,
  TrendingUp,
} from "lucide-react";

const DOMAIN_FILTERS: Array<"All" | FieldTrapDomain> = [
  "All",
  "Clearinghouse & Portals",
  "Medicare Advantage & Audits",
  "Credentialing & Eligibility",
  "PLB, COB & Telehealth",
];

function accentClass(accent: "coral" | "champagne" | "cyan" | "mint") {
  if (accent === "coral") return "text-[#FB7D95] border-[#FB7D95]/30";
  if (accent === "champagne") return "text-[#F2C97D] border-[#F2C97D]/30";
  if (accent === "cyan") return "text-[#67E3F9] border-[#67E3F9]/30";
  return "text-[#34E8B8] border-[#34E8B8]/30";
}

export function FieldIntelligencePanel() {
  const [domainFilter, setDomainFilter] = useState<"All" | FieldTrapDomain>("All");
  const [selectedTrapId, setSelectedTrapId] = useState<string>(FRONTLINE_PAYER_TRAPS[0].id);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const visibleTraps = useMemo(() => {
    if (domainFilter === "All") return FRONTLINE_PAYER_TRAPS;
    return FRONTLINE_PAYER_TRAPS.filter((t) => t.domain === domainFilter);
  }, [domainFilter]);

  const activeTrap = useMemo(() => {
    return (
      visibleTraps.find((t) => t.id === selectedTrapId) ||
      visibleTraps[0] ||
      FRONTLINE_PAYER_TRAPS[0]
    );
  }, [visibleTraps, selectedTrapId]);

  const handleCopy = (id: string, text: string) => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
    setCopiedId(id);
    window.setTimeout(() => setCopiedId(null), 1800);
  };

  return (
    <div className="space-y-6">
      {/* Section A: Verified 2025-2026 Industry Benchmarks Strip */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
          <span className="inline-flex items-center gap-1.5 text-[#67E3F9] font-bold uppercase tracking-wider">
            <TrendingUp className="w-3.5 h-3.5" />
            Verified 2025–2026 US Healthcare Denial Benchmarks
          </span>
          <span className="text-[#94A3B8] text-[11px]">
            Sources: Experian Health · Kodiak Solutions · AHA · KFF · HFMA · Becker&apos;s
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {INDUSTRY_2026_BENCHMARKS.map((stat) => (
            <div
              key={stat.id}
              className={`p-3.5 rounded-xl bg-[#0B1220] border ${accentClass(stat.accent).split(" ")[1]} flex flex-col justify-between gap-1.5`}
            >
              <div className="flex items-baseline justify-between gap-2">
                <span className={`text-xl font-heading font-semibold tabular-nums ${accentClass(stat.accent).split(" ")[0]}`}>
                  {stat.metric}
                </span>
                <span className="text-[10px] font-mono text-[#94A3B8] text-right">
                  {stat.source}
                </span>
              </div>
              <div className="text-xs font-semibold text-[#F2F6FA]">{stat.label}</div>
              <p className="text-[11px] text-[#94A3B8] leading-relaxed font-body">
                {stat.detail}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Section B: Frontline Practitioner Payer Traps (Reddit, AAPC, Blogs, HFMA) */}
      <div className="space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pt-2 border-t border-[#1E293B]">
          <div className="flex items-center gap-2 text-xs font-mono">
            <Radio className="w-3.5 h-3.5 text-[#34E8B8]" />
            <span className="text-[#F2F6FA] font-bold uppercase tracking-wider">
              8 Real Frontline RCM Traps &amp; Proven Counter-Playbooks
            </span>
          </div>

          {/* Domain Filters */}
          <div className="flex flex-wrap gap-1.5">
            {DOMAIN_FILTERS.map((dom) => (
              <button
                key={dom}
                type="button"
                onClick={() => {
                  setDomainFilter(dom);
                  const nextFirst =
                    dom === "All"
                      ? FRONTLINE_PAYER_TRAPS[0]
                      : FRONTLINE_PAYER_TRAPS.find((t) => t.domain === dom);
                  if (nextFirst) setSelectedTrapId(nextFirst.id);
                }}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-mono border cursor-pointer transition-all ${
                  domainFilter === dom
                    ? "bg-[#34E8B8]/15 border-[#34E8B8]/55 text-[#34E8B8] font-bold"
                    : "bg-[#0B1220] border-[#1E293B] text-[#94A3B8] hover:text-[#F2F6FA]"
                }`}
              >
                {dom === "All" ? `All (${FRONTLINE_PAYER_TRAPS.length})` : dom}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          {/* Left: Selectable Frontline Traps List */}
          <div className="lg:col-span-5 space-y-2">
            {visibleTraps.map((trap) => {
              const isSelected = trap.id === activeTrap.id;
              return (
                <button
                  key={trap.id}
                  type="button"
                  onClick={() => setSelectedTrapId(trap.id)}
                  className={`w-full text-left p-3.5 rounded-xl border transition-all cursor-pointer ${
                    isSelected
                      ? "bg-[#101C33] border-[#67E3F9]/60 shadow-[0_0_20px_rgba(103,227,249,0.12)]"
                      : "bg-[#0B1220] border-[#1E293B] hover:border-[#34E8B8]/40 hover:bg-[#0D1628]"
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-1.5 mb-1">
                    <span className="text-[10px] font-mono uppercase tracking-wider text-[#67E3F9]">
                      {trap.domain}
                    </span>
                    <div className="flex flex-wrap gap-1">
                      {trap.carcCodes.map((code) => (
                        <span
                          key={code}
                          className="px-1.5 py-0.5 rounded bg-[#070B13] border border-[#1E293B] text-[10px] font-mono font-bold text-[#F2C97D]"
                        >
                          {code}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div
                    className={`text-xs sm:text-[13px] font-semibold leading-snug ${
                      isSelected ? "text-[#F2F6FA]" : "text-[#CBD5E1]"
                    }`}
                  >
                    {trap.title}
                  </div>
                  <div className="text-[10px] font-mono text-[#94A3B8] mt-1 flex items-center gap-1.5">
                    <Globe2 className="w-3 h-3 text-[#34E8B8] shrink-0" />
                    <span className="truncate">{trap.sourceSignal}</span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Right: Active Trap Deep-Dive & Copyable Playbook */}
          <div className="lg:col-span-7">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTrap.id}
                initial={{ opacity: 0.92, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.18 }}
                className="p-5 rounded-2xl bg-[#0B1220] border border-[#1E293B] space-y-4 h-full flex flex-col justify-between"
              >
                <div className="space-y-4">
                  {/* Trap Header */}
                  <div className="pb-3 border-b border-[#1E293B] space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono">
                      <span className="text-[#67E3F9] font-semibold">
                        Signal: {activeTrap.sourceSignal}
                      </span>
                      <span className="px-2 py-0.5 rounded bg-[#FB7D95]/15 border border-[#FB7D95]/35 text-[#FB7D95] font-bold">
                        {activeTrap.financialRisk}
                      </span>
                    </div>
                    <h4 className="text-lg font-heading font-medium text-[#F2F6FA] leading-snug">
                      {activeTrap.title}
                    </h4>
                  </div>

                  {/* Reality vs Why Teams Lose */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div className="p-3.5 rounded-xl bg-[#070B13] border border-[#1E293B] space-y-1.5">
                      <div className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#F2C97D] flex items-center gap-1.5">
                        <AlertTriangle className="w-3.5 h-3.5" />
                        <span>Frontline Payer Reality</span>
                      </div>
                      <p className="text-xs text-[#CBD5E1] leading-relaxed font-body">
                        {activeTrap.frontlineReality}
                      </p>
                    </div>

                    <div className="p-3.5 rounded-xl bg-[#070B13] border border-[#FB7D95]/25 space-y-1.5">
                      <div className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#FB7D95] flex items-center gap-1.5">
                        <AlertTriangle className="w-3.5 h-3.5" />
                        <span>Why Standard Teams Lose</span>
                      </div>
                      <p className="text-xs text-[#CBD5E1] leading-relaxed font-body">
                        {activeTrap.whyTeamsLose}
                      </p>
                    </div>
                  </div>

                  {/* 3-Step Proven Counter-Playbook */}
                  <div className="p-4 rounded-xl bg-[#070B13] border border-[#34E8B8]/30 space-y-2">
                    <div className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#34E8B8] flex items-center gap-1.5">
                      <ShieldCheck className="w-4 h-4" />
                      <span>Proven RCM Counter-Playbook</span>
                    </div>
                    <ul className="space-y-1.5 text-xs text-[#E2ECF5] font-body">
                      {activeTrap.provenCounterPlaybook.map((step) => (
                        <li key={step} className="flex items-start gap-2">
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#34E8B8] shrink-0 mt-0.5" />
                          <span>{step}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Copyable Action Template */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-[11px] font-mono">
                      <span className="text-[#94A3B8] uppercase">Ready-to-Use Escalation / Audit Template</span>
                      <button
                        type="button"
                        onClick={() => handleCopy(activeTrap.id, activeTrap.copyableActionTemplate)}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#34E8B8]/15 border border-[#34E8B8]/40 text-[#34E8B8] hover:bg-[#34E8B8] hover:text-[#070B13] font-bold transition-colors cursor-pointer"
                      >
                        {copiedId === activeTrap.id ? (
                          <>
                            <Check className="w-3 h-3" />
                            <span>Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3 h-3" />
                            <span>Copy Template</span>
                          </>
                        )}
                      </button>
                    </div>
                    <div className="p-3 rounded-xl bg-[#050811] border border-[#1E293B] text-[11px] font-mono text-[#CBD5E1] whitespace-pre-wrap leading-relaxed">
                      {activeTrap.copyableActionTemplate}
                    </div>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
}
