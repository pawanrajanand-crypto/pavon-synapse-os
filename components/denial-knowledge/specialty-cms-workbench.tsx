"use client";

import React, { useState } from "react";
import {
  SPECIALTY_DENIAL_PLAYBOOKS,
  CMS_0057_F_RULEBOOK,
} from "@/lib/rcm-expanded-knowledge";
import {
  Stethoscope,
  Clock,
  CheckCircle2,
  Copy,
  Check,
  Sparkles,
  AlertTriangle,
  Cpu,
  FileCode2,
} from "lucide-react";

export function SpecialtyCmsWorkbench() {
  const [selectedSpecialtyId, setSelectedSpecialtyId] = useState(
    SPECIALTY_DENIAL_PLAYBOOKS[0].id
  );
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const activeSpec =
    SPECIALTY_DENIAL_PLAYBOOKS.find((s) => s.id === selectedSpecialtyId) ??
    SPECIALTY_DENIAL_PLAYBOOKS[0];

  const copyPlaybook = () => {
    const text = `SPECIALTY DENIAL DEFENSE PLAYBOOK: ${activeSpec.specialty.toUpperCase()}
Top CPTs: ${activeSpec.topCpts.join(", ")} | Top CARCs: ${activeSpec.topCarcs.join(", ")} | Avg Denial Impact: ${activeSpec.avgDenialDollar}
Dominant Payer Trap: ${activeSpec.dominantPayerTrap}
Coding & Modifier Rule: ${activeSpec.codingModifierRule}
Pre-Flight Vaccine: ${activeSpec.preFlightVaccine}
Statutory Overturn Playbook: ${activeSpec.overturnPlaybook}`;
    navigator.clipboard?.writeText(text);
    setCopiedId(activeSpec.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="space-y-8">
      {/* PART A: 2026–2027 CMS-0057-F PRIOR AUTHORIZATION & FHIR API RULEBOOK */}
      <div className="rounded-2xl p-5 sm:p-6 bg-white/95 dark:bg-[#0B1220] border border-slate-300/90 dark:border-white/25 shadow-[inset_0_1px_0_rgba(255,255,255,0.95)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.18)] space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-white/10">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 text-[10.5px] font-mono font-bold uppercase tracking-[0.12em] text-sky-700 dark:text-[#67E3F9]">
              <Clock className="w-3.5 h-3.5" />
              <span>Federal Interoperability &amp; Prior Authorization Final Rule (89 FR 8758)</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-display font-bold text-slate-950 dark:text-white">
              2026–2027 CMS-0057-F Enforcement &amp; FHIR API Rulebook
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 max-w-3xl leading-relaxed">
              Live 2026 operational turnaround mandates (<strong className="text-slate-900 dark:text-white">72h urgent / 7d standard</strong> + mandatory specific denial reasons) and January 1, 2027 HL7 FHIR R4 Da Vinci CRD/DTR/PAS API compliance deadlines.
            </p>
          </div>
          <div className="flex items-center gap-2 font-mono text-[10.5px] shrink-0">
            <span className="px-3 py-1.5 rounded-full bg-emerald-500/12 text-emerald-800 dark:text-[#34E8B8] border border-emerald-600/30 dark:border-white/25 font-bold">
              ● 2026 Slas Live
            </span>
            <span className="px-3 py-1.5 rounded-full bg-sky-500/12 text-sky-800 dark:text-[#67E3F9] border border-sky-600/30 dark:border-white/25 font-bold">
              2027 FHIR APIs
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {CMS_0057_F_RULEBOOK.map((rule) => {
            const isLive2026 = rule.phase.includes("2026");
            return (
              <div
                key={rule.id}
                className="rounded-2xl p-4 sm:p-5 bg-slate-50/95 dark:bg-[#060C18] border border-slate-200/95 dark:border-white/15 hover:border-slate-400 dark:hover:border-white/40 transition-colors flex flex-col justify-between gap-3"
              >
                <div className="space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-1.5 font-mono text-[10px]">
                    <span
                      className={`px-2 py-0.5 rounded-full font-bold border ${
                        isLive2026
                          ? "bg-emerald-500/12 text-emerald-800 dark:text-[#34E8B8] border-emerald-600/30 dark:border-white/25"
                          : "bg-sky-500/12 text-sky-800 dark:text-[#67E3F9] border-sky-600/30 dark:border-white/25"
                      }`}
                    >
                      {rule.effectiveDate}
                    </span>
                    <span className="text-slate-500 dark:text-slate-400 font-semibold">
                      {isLive2026 ? "LIVE 2026" : "2027 API"}
                    </span>
                  </div>

                  <h3 className="text-sm font-heading font-bold text-slate-950 dark:text-white leading-snug">
                    {rule.title}
                  </h3>

                  <p className="text-[11.5px] text-slate-600 dark:text-slate-300 leading-relaxed">
                    {rule.payerObligation}
                  </p>

                  <div className="p-2.5 rounded-xl bg-emerald-500/[0.08] border border-emerald-600/20 dark:border-white/12 text-[11px] text-slate-800 dark:text-slate-200">
                    <span className="font-mono text-[9.5px] font-bold uppercase text-emerald-800 dark:text-[#34E8B8] block mb-0.5">
                      Provider Escalation Leverage
                    </span>
                    {rule.providerLeverage}
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-200 dark:border-white/10 font-mono text-[10px] text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                  <FileCode2 className="w-3.5 h-3.5 text-sky-600 dark:text-[#67E3F9] shrink-0" />
                  <span className="truncate">{rule.fhirProfile}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* PART B: 6 HIGH-DOLLAR SPECIALTY DENIAL PLAYBOOKS */}
      <div className="rounded-2xl p-5 sm:p-6 bg-white/95 dark:bg-[#0B1220] border border-slate-300/90 dark:border-white/25 shadow-[inset_0_1px_0_rgba(255,255,255,0.95)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.18)] space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-200 dark:border-white/10">
          <div>
            <div className="inline-flex items-center gap-2 text-[10.5px] font-mono font-bold uppercase tracking-[0.12em] text-emerald-700 dark:text-[#34E8B8]">
              <Stethoscope className="w-3.5 h-3.5" />
              <span>Clinical Specialty Denial Intelligence · {SPECIALTY_DENIAL_PLAYBOOKS.length} High-Yield Verticals</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-display font-bold text-slate-950 dark:text-white mt-1">
              Specialty-Specific CPT, Modifier &amp; Overturn Playbooks
            </h2>
          </div>

          <button
            type="button"
            onClick={copyPlaybook}
            className="self-start sm:self-auto px-3.5 py-2 rounded-full font-mono text-xs font-bold bg-[#35E8FF] text-[#070B13] border border-[#35E8FF] hover:brightness-105 inline-flex items-center gap-1.5 cursor-pointer transition-all whitespace-nowrap"
          >
            {copiedId === activeSpec.id ? (
              <>
                <Check className="w-3.5 h-3.5" />
                <span>Playbook Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>Copy {activeSpec.specialty.split(" ")[0]} Playbook</span>
              </>
            )}
          </button>
        </div>

        {/* Specialty Pill Selector */}
        <div className="flex flex-wrap gap-2 font-mono text-[11px]">
          {SPECIALTY_DENIAL_PLAYBOOKS.map((spec) => {
            const isSelected = spec.id === activeSpec.id;
            return (
              <button
                key={spec.id}
                type="button"
                onClick={() => setSelectedSpecialtyId(spec.id)}
                className={`px-3.5 py-2 rounded-xl border font-bold transition-all cursor-pointer ${
                  isSelected
                    ? "bg-[#35E8FF] text-[#070B13] border-[#35E8FF] shadow-sm"
                    : "bg-slate-100 dark:bg-[#060C18] text-slate-700 dark:text-slate-300 border-slate-300 dark:border-white/15 hover:border-slate-500 dark:hover:border-white/40"
                }`}
              >
                {spec.specialty}
              </button>
            );
          })}
        </div>

        {/* Active Specialty Detail Stage */}
        <div className="rounded-2xl p-5 bg-slate-50/95 dark:bg-[#060C18] border border-slate-200 dark:border-white/15 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200 dark:border-white/10">
            <div>
              <h3 className="text-lg sm:text-xl font-heading font-bold text-slate-950 dark:text-white">
                {activeSpec.specialty}
              </h3>
              <div className="flex flex-wrap items-center gap-1.5 mt-2 font-mono text-[10.5px]">
                <span className="text-slate-500 dark:text-slate-400 mr-1">High-Risk CPTs:</span>
                {activeSpec.topCpts.map((cpt) => (
                  <span
                    key={cpt}
                    className="px-2 py-0.5 rounded-md bg-white dark:bg-white/[0.08] border border-slate-300 dark:border-white/20 text-slate-900 dark:text-white font-bold"
                  >
                    {cpt}
                  </span>
                ))}
                <span className="text-slate-400 mx-1">·</span>
                <span className="text-slate-500 dark:text-slate-400 mr-1">Top CARCs:</span>
                {activeSpec.topCarcs.map((c) => (
                  <span
                    key={c}
                    className="px-2 py-0.5 rounded-md bg-rose-500/12 border border-rose-600/25 dark:border-white/25 text-rose-700 dark:text-[#FB7D95] font-bold"
                  >
                    {c}
                  </span>
                ))}
              </div>
            </div>

            <div className="px-4 py-2 rounded-xl bg-amber-500/10 border border-amber-600/25 dark:border-white/20 font-mono text-right">
              <div className="text-[9.5px] uppercase text-amber-800 dark:text-[#F2C97D] font-bold">
                Avg Denial Risk
              </div>
              <div className="text-lg font-extrabold text-slate-950 dark:text-white tabular-nums">
                {activeSpec.avgDenialDollar}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs sm:text-[13px]">
            <div className="p-4 rounded-xl bg-white dark:bg-[#0B1220] border border-slate-200 dark:border-white/15 space-y-1.5">
              <div className="font-mono text-[10px] font-bold uppercase text-rose-700 dark:text-[#FB7D95] flex items-center gap-1.5">
                <AlertTriangle className="w-3.5 h-3.5" />
                Dominant Payer Trap
              </div>
              <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                {activeSpec.dominantPayerTrap}
              </p>
            </div>

            <div className="p-4 rounded-xl bg-white dark:bg-[#0B1220] border border-slate-200 dark:border-white/15 space-y-1.5">
              <div className="font-mono text-[10px] font-bold uppercase text-sky-700 dark:text-[#67E3F9] flex items-center gap-1.5">
                <Cpu className="w-3.5 h-3.5" />
                Exact Coding, Modifier &amp; Loop Rule
              </div>
              <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                {activeSpec.codingModifierRule}
              </p>
            </div>

            <div className="p-4 rounded-xl bg-white dark:bg-[#0B1220] border border-slate-200 dark:border-white/15 space-y-1.5">
              <div className="font-mono text-[10px] font-bold uppercase text-emerald-700 dark:text-[#34E8B8] flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                Pre-Flight EHR Vaccine
              </div>
              <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                {activeSpec.preFlightVaccine}
              </p>
            </div>

            <div className="p-4 rounded-xl bg-emerald-500/[0.08] border border-emerald-600/25 dark:border-white/20 space-y-1.5">
              <div className="font-mono text-[10px] font-bold uppercase text-emerald-800 dark:text-[#34E8B8] flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Statutory Overturn Playbook
              </div>
              <p className="text-slate-800 dark:text-slate-200 leading-relaxed">
                {activeSpec.overturnPlaybook}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
