"use client";

import React, { useMemo, useState } from "react";
import {
  Building2,
  CheckCircle2,
  Clock,
  FileWarning,
  Gavel,
  Layers,
  Scale,
  ShieldAlert,
  Sparkles,
} from "lucide-react";
import {
  NSA_IDR_PLAYBOOK,
  PAYER_DENIAL_PLAYBOOKS,
  SPECIALTY_MODIFIER_GUIDE,
  type SpecialtyModifierRule,
} from "@/lib/denial-knowledge-base";

export function PayerPlaybookNsaWorkbench() {
  const [selectedPayerId, setSelectedPayerId] = useState(PAYER_DENIAL_PLAYBOOKS[0].id);
  const [modifierDomain, setModifierDomain] = useState<string>("All");

  const activePlaybook = useMemo(
    () =>
      PAYER_DENIAL_PLAYBOOKS.find((p) => p.id === selectedPayerId) ||
      PAYER_DENIAL_PLAYBOOKS[0],
    [selectedPayerId]
  );

  const modifierDomains = useMemo(
    () => [
      "All",
      ...Array.from(new Set(SPECIALTY_MODIFIER_GUIDE.map((m) => m.domain))),
    ],
    []
  );

  const filteredModifiers = useMemo(
    () =>
      modifierDomain === "All"
        ? SPECIALTY_MODIFIER_GUIDE
        : SPECIALTY_MODIFIER_GUIDE.filter(
            (m: SpecialtyModifierRule) => m.domain === modifierDomain
          ),
    [modifierDomain]
  );

  return (
    <div className="space-y-8 font-body">
      {/* 1. Payer-Specific Bot Traps & Win Playbooks */}
      <div className="rounded-2xl bg-[#0B1220] border border-[#1E293B] p-6 space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-[#20D9B7]/10 border border-[#20D9B7]/30 text-[#20D9B7] text-[11px] font-mono mb-2">
              <Building2 className="w-3.5 h-3.5" />
              <span>US PAYER DENIAL INTELLIGENCE PLAYBOOK (8 MAJOR CARRIERS)</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-heading font-medium text-white tracking-tight">
              Carrier-Specific Denial Policies &amp; Counter-Bot Tactics
            </h2>
            <p className="text-xs text-[#A7B4C7] mt-1">
              Each US carrier runs distinct algorithmic claim traps (<code className="text-[#35E8FF]">Cigna PxDx</code>, <code className="text-[#35E8FF]">Humana nH Predict</code>, <code className="text-[#35E8FF]">BCBS BlueCard Host/Home</code>, <code className="text-[#35E8FF]">UHC SmartEdits</code>). Select a payer to inspect exact clocks and winning escalation scripts.
            </p>
          </div>
        </div>

        {/* Payer Pills */}
        <div className="flex flex-wrap gap-2 font-mono text-xs">
          {PAYER_DENIAL_PLAYBOOKS.map((payer) => {
            const active = payer.id === selectedPayerId;
            return (
              <button
                key={payer.id}
                type="button"
                onClick={() => setSelectedPayerId(payer.id)}
                className={`px-3.5 py-2 rounded-xl border transition-all ${
                  active
                    ? "bg-[#20D9B7] text-[#070B13] border-[#20D9B7] font-bold shadow-md shadow-[#20D9B7]/20"
                    : "bg-[#101827] text-slate-300 border-[#1E293B] hover:border-[#20D9B7]/50"
                }`}
              >
                {payer.payerName.split(" (")[0]}
              </button>
            );
          })}
        </div>

        {/* Active Payer Breakdown */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <div className="lg:col-span-2 p-5 rounded-xl bg-[#070B13] border border-[#1E293B] space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#1E293B] pb-3">
              <div>
                <h3 className="text-lg font-heading font-medium text-white">
                  {activePlaybook.payerName}
                </h3>
                <span className="text-[11px] font-mono text-[#35E8FF]">
                  EDI Payer ID: {activePlaybook.ediPayerId} · {activePlaybook.ediChannels}
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5 font-mono">
                {activePlaybook.topCarcs.map((carc) => (
                  <span
                    key={carc}
                    className="carc-code px-2 py-0.5 rounded bg-[#101827] border border-rose-500/30 text-rose-400 text-[11px]"
                  >
                    {carc}
                  </span>
                ))}
              </div>
            </div>

            <div className="p-4 rounded-xl bg-rose-500/5 border border-rose-500/25 space-y-1.5">
              <div className="flex items-center gap-2 text-rose-400 font-mono text-xs uppercase tracking-wider">
                <ShieldAlert className="w-4 h-4" />
                <span>Dominant Payer Bot / Audit Trap</span>
              </div>
              <p className="text-xs text-slate-200 leading-relaxed">
                {activePlaybook.dominantBotOrAuditTrap}
              </p>
            </div>

            <div className="space-y-2.5">
              <span className="text-xs font-mono text-[#20D9B7] uppercase tracking-wider block">
                Proven Denial Countermeasures
              </span>
              {activePlaybook.winPlaybook.map((tactic, idx) => (
                <div
                  key={idx}
                  className="p-3 rounded-xl bg-[#0B1220] border border-[#1E293B] flex items-start gap-2.5 text-xs text-slate-200"
                >
                  <CheckCircle2 className="w-4 h-4 text-[#20D9B7] shrink-0 mt-0.5" />
                  <span className="leading-relaxed">{tactic}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="p-5 rounded-xl bg-[#070B13] border border-[#1E293B] space-y-4 flex flex-col justify-between">
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-[#35E8FF] font-mono text-xs uppercase tracking-wider">
                <Clock className="w-4 h-4" />
                <span>Statutory Filing &amp; Appeal Clocks</span>
              </div>

              <div className="p-3 rounded-xl bg-[#0B1220] border border-[#1E293B]">
                <span className="text-[10px] font-mono text-slate-400 uppercase block">
                  Initial Timely Filing
                </span>
                <span className="text-xs font-mono text-white font-bold">
                  {activePlaybook.timelyFilingInitial}
                </span>
              </div>

              <div className="p-3 rounded-xl bg-[#0B1220] border border-[#1E293B]">
                <span className="text-[10px] font-mono text-slate-400 uppercase block">
                  Corrected Claim Window (<code className="text-[#35E8FF]">CLM05-3 = 7</code>)
                </span>
                <span className="text-xs font-mono text-[#20D9B7] font-bold">
                  {activePlaybook.correctedClaimWindow}
                </span>
              </div>

              <div className="p-3 rounded-xl bg-[#0B1220] border border-[#1E293B]">
                <span className="text-[10px] font-mono text-slate-400 uppercase block">
                  Formal Appeal Window
                </span>
                <span className="text-xs font-mono text-amber-400 font-bold">
                  {activePlaybook.appealWindow}
                </span>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-[#101827] border border-[#35E8FF]/30 text-[11px] font-mono text-[#35E8FF]">
              <span className="text-slate-400 block mb-1">Escalation Authority:</span>
              {activePlaybook.escalationCitation}
            </div>
          </div>
        </div>
      </div>

      {/* 2. Specialty Modifier Decision Guide */}
      <div className="rounded-2xl bg-[#0B1220] border border-[#1E293B] p-6 space-y-5">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-[#35E8FF]/10 border border-[#35E8FF]/30 text-[#35E8FF] text-[11px] font-mono mb-2">
              <Layers className="w-3.5 h-3.5" />
              <span>HIGH-RISK CPT / HCPCS MODIFIER MATRIX</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-heading font-medium text-white tracking-tight">
              Surgical, Telehealth, DMEPOS &amp; 340B Modifier Playbook
            </h2>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {modifierDomains.map((dom) => (
              <button
                key={dom}
                type="button"
                onClick={() => setModifierDomain(dom)}
                className={`px-3 py-1.5 rounded-xl text-[11px] font-mono border transition-all ${
                  modifierDomain === dom
                    ? "bg-[#35E8FF]/15 text-[#35E8FF] border-[#35E8FF]"
                    : "bg-[#101827] text-slate-400 border-[#1E293B] hover:text-white"
                }`}
              >
                {dom}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredModifiers.map((mod) => (
            <div
              key={mod.modifier}
              className="p-5 rounded-xl bg-[#070B13] border border-[#1E293B] space-y-3"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-sm font-bold px-2.5 py-1 rounded-lg bg-[#101827] border border-[#20D9B7]/40 text-[#20D9B7]">
                  {mod.modifier}
                </span>
                <span className="text-[11px] font-mono text-[#35E8FF]">
                  {mod.domain}
                </span>
              </div>

              <h3 className="text-sm font-heading font-medium text-white">
                {mod.title}
              </h3>

              <p className="text-xs text-[#A7B4C7] leading-relaxed">
                {mod.usageRule}
              </p>

              <div className="p-2.5 rounded-lg bg-rose-500/5 border border-rose-500/20 text-[11px] text-rose-300 font-mono">
                <FileWarning className="w-3.5 h-3.5 inline mr-1.5 text-rose-400" />
                {mod.denialTriggeredIfMissed}
              </div>

              <div className="p-2.5 rounded-lg bg-[#0B1220] border border-[#1E293B] text-[11px] text-slate-300">
                <span className="font-mono text-emerald-400 font-bold">Audit Proof: </span>
                {mod.documentationMustProve}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 3. Federal No Surprises Act (NSA) & IDR Arbitration Roadmap */}
      <div className="rounded-2xl bg-[#0B1220] border border-[#1E293B] p-6 space-y-5">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 text-[11px] font-mono mb-2">
              <Gavel className="w-3.5 h-3.5" />
              <span>FEDERAL NO SURPRISES ACT (45 CFR § 149.510)</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-heading font-medium text-white tracking-tight">
              Out-of-Network QPA Audit &amp; Federal IDR Arbitration Clocks
            </h2>
            <p className="text-xs text-[#A7B4C7] mt-1">
              Never write off OON emergency or hospital-based ancillary reductions (<code className="text-rose-300">PI-45</code>, <code className="text-rose-300">OA-121</code>, <code className="text-rose-300">N770</code>) — win 81%+ of eligible QPA disputes via batched Federal IDR arbitration.
            </p>
          </div>
          <div className="px-3.5 py-2 rounded-xl bg-[#070B13] border border-[#20D9B7]/40 font-mono text-xs text-[#20D9B7] flex items-center gap-2 shrink-0">
            <Scale className="w-4 h-4" />
            <span>30d Negotiation + 4d IDR Window</span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
          {NSA_IDR_PLAYBOOK.map((stage) => (
            <div
              key={stage.step}
              className="p-4 rounded-xl bg-[#070B13] border border-[#1E293B] flex flex-col justify-between gap-3"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between font-mono text-xs">
                  <span className="px-2 py-0.5 rounded bg-[#20D9B7]/15 text-[#20D9B7] font-bold">
                    STEP {stage.step}
                  </span>
                  <Sparkles className="w-3.5 h-3.5 text-[#35E8FF]" />
                </div>
                <h3 className="text-xs font-heading font-medium text-white leading-snug">
                  {stage.phase}
                </h3>
                <div className="text-[10px] font-mono text-amber-400 bg-amber-500/10 border border-amber-500/20 px-2 py-1 rounded">
                  {stage.statutoryClock}
                </div>
                <p className="text-[11px] text-[#A7B4C7] leading-relaxed">
                  {stage.actionRequired}
                </p>
              </div>
              <div className="pt-2 border-t border-[#1E293B] text-[10px] font-mono text-[#35E8FF]">
                {stage.citation}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
