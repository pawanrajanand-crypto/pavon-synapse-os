"use client";

import React, { useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  ShieldAlert,
  CheckCircle2,
  Copy,
  Check,
  Code2,
  Layers,
  Sparkles,
  Bot,
  Building2,
  Stethoscope,
} from "lucide-react";

type PayerKey = "uhc" | "aetna" | "bcbs_tx" | "medicare_mac";
type ScenarioKey = "72148_co197" | "27447_co50" | "99214_co97" | "93306_co29";

interface PayerProfile {
  id: PayerKey;
  name: string;
  ediId: string;
  timelyDays: string;
  engineTrap: string;
  authPrefix: string;
}

const PAYERS: PayerProfile[] = [
  {
    id: "uhc",
    name: "UnitedHealthcare Commercial",
    ediId: "87726",
    timelyDays: "90 Days",
    engineTrap: "Strict 278 REF*G1 matching & automated radiology auth scrubbing",
    authPrefix: "PA-UHC-884120",
  },
  {
    id: "aetna",
    name: "Aetna PPO",
    ediId: "60054",
    timelyDays: "90 Days",
    engineTrap: "CPB 0236 imaging/ortho auto-pend & PWK attachment validation",
    authPrefix: "AET-992104-PA",
  },
  {
    id: "bcbs_tx",
    name: "BCBS Texas",
    ediId: "84980",
    timelyDays: "95 Days",
    engineTrap: "Evanston-derived outpatient taxonomy + NCCI modifier lock",
    authPrefix: "BCBSTX-44109",
  },
  {
    id: "medicare_mac",
    name: "Medicare Part B (MAC)",
    ediId: "12202",
    timelyDays: "365 Days",
    engineTrap: "LCD L34001 diagnostic specificity & NCCI PTP strict enforcement",
    authPrefix: "MAC-LCD-L34001",
  },
];

interface ScenarioConfig {
  id: ScenarioKey;
  label: string;
  cpt: string;
  carc: string;
  procedure: string;
  impactUsd: string;
  confidence: string;
  rootCauseBase: string;
  patches: { step: string; segment: string; detail: string }[];
  citationTemplate: (payer: PayerProfile) => string;
  ediDiff: (payer: PayerProfile) => { type: "ctx" | "rem" | "add"; line: string }[];
}

const SCENARIOS: ScenarioConfig[] = [
  {
    id: "72148_co197",
    label: "CPT 72148 (CO-197 / CO-16)",
    cpt: "72148",
    carc: "CO-197 / CO-16",
    procedure: "MRI Lumbar Spine Without Contrast",
    impactUsd: "$1,420.00",
    confidence: "99.1%",
    rootCauseBase:
      "Outbound 837P transmitted without Loop 2300 REF*G1 prior-auth number and omitted referring ordering NPI taxonomy qualifier in Loop 2310A.",
    patches: [
      {
        step: "01 · Clearinghouse 278 Sync",
        segment: "Loop 2300 REF*G1",
        detail: "Queried live 278 eligibility/auth table and injected verified authorization identifier prior to clearinghouse release.",
      },
      {
        step: "02 · Referring Provider Luhn Repair",
        segment: "NM1*DN + PRV*PE",
        detail: "Validated referring NPI checksum and populated ordering radiology taxonomy code (2085R0202X).",
      },
      {
        step: "03 · Conservative Care ICD Binding",
        segment: "HI*BK:M5450*BF:M5126",
        detail: "Bound documented 6-week physical therapy conservative failure ICD-10 pointer directly to SV107-1.",
      },
    ],
    citationTemplate: (p) =>
      `RECONSIDERATION & AUTH VERIFICATION (${p.name} · EDI ${p.ediId}): Claim CPT 72148 was screened under ${p.name} imaging policy (${p.timelyDays} timely baseline). Valid Prior Authorization #${p.authPrefix} was active on Date of Service and is transmitted in Loop 2300 REF*G1 alongside complete 6-week conservative therapy chart notes under RARC N706/MA130 compliance.`,
    ediDiff: (p) => [
      { type: "ctx", line: `NM1*87*2*DENIAL CONTROL IMAGING*****XX*1234567893~` },
      { type: "ctx", line: `CLM*M72148*1420.00***11:B:1*Y*A*Y*Y~` },
      { type: "rem", line: `- HI*BK:R519~  (Non-specific pain pointer triggers CO-16 / CO-50 scrub)` },
      { type: "add", line: `+ HI*BK:M5450*BF:M5126~  (Verified lumbar disc/low-back LCD pointer)` },
      { type: "rem", line: `- [MISSING] REF*G1 Prior Authorization Segment (Payer Trap: CO-197)` },
      { type: "add", line: `+ REF*G1*${p.authPrefix}~  (Auto-retrieved via X12 278 for ${p.ediId})` },
      { type: "add", line: `+ NM1*DN*1*PATEL*ANITA****XX*1982736451~` },
      { type: "ctx", line: `SV1*HC:72148*1420.00*UN*1***1~` },
      { type: "rem", line: `- CAS*CO*197*1420.00~  (Prevented auto-denial risk)` },
    ],
  },
  {
    id: "27447_co50",
    label: "CPT 27447 (CO-50)",
    cpt: "27447",
    carc: "CO-50",
    procedure: "Total Knee Arthroplasty (Medical Necessity)",
    impactUsd: "$6,840.00",
    confidence: "96.4%",
    rootCauseBase:
      "Surgical facility claim flagged by statistical clinical-policy bot because Kellgren-Lawrence Grade IV radiographic score and failed NSAID/injection history were left inside unstructured EHR notes.",
    patches: [
      {
        step: "01 · Clinical NLP Concept Extraction",
        segment: "Loop 2300 PWK*OZ",
        detail: "Extracted bone-on-bone compartment collapse (KL Grade IV) & >12 weeks failed conservative management from op packet.",
      },
      {
        step: "02 · ICD-10 Laterality Synchronization",
        segment: "HI*BK:M1711",
        detail: "Replaced unspecified knee osteoarthritis (M17.9) with strict laterality primary code M17.11 matching surgical side.",
      },
      {
        step: "03 · Pre-Drop Policy Packet Binding",
        segment: "X12 275 Attachment",
        detail: "Attached structured PWK transmission control reference linking signed surgeon necessity attestation before 837P dispatch.",
      },
    ],
    citationTemplate: (p) =>
      `STATUTORY MEDICAL NECESSITY APPEAL — CARC CO-50 (${p.name} · EDI ${p.ediId}): Patient underwent medically indicated CPT 27447 for severe tricompartmental osteoarthritis (ICD-10 M17.11, Kellgren-Lawrence Grade IV). Attached peer-reviewed orthopedic documentation demonstrates refractory failure of >12 weeks NSAIDs, PT, and corticosteroid injections satisfying LCD/CPB clinical necessity criteria.`,
    ediDiff: (p) => [
      { type: "ctx", line: `CLM*K27447*6840.00***22:A:1*Y*A*Y*Y~` },
      { type: "rem", line: `- HI*BK:M179~  (Unspecified laterality fails medical-necessity NLP gate)` },
      { type: "add", line: `+ HI*BK:M1711*BF:Z96652~  (Unilateral Right Primary OA + Status Code)` },
      { type: "rem", line: `- [MISSING] PWK Clinical Attachment Control Segment (Payer Trap: CO-50)` },
      { type: "add", line: `+ PWK*OZ*EL*AC*${p.authPrefix}-CHART~  (Auto-linked EHR Op & X-Ray Summary)` },
      { type: "ctx", line: `SV2*0360*HC:27447*6840.00*UN*1~` },
      { type: "rem", line: `- CAS*CO*50*6840.00~  (Neutralized via PWK Clinical Proof)` },
    ],
  },
  {
    id: "99214_co97",
    label: "CPT 99214 + 93000 (CO-97 NCCI)",
    cpt: "99214 + 93000",
    carc: "CO-97 NCCI",
    procedure: "Level 4 E&M + 12-Lead Diagnostic ECG",
    impactUsd: "$485.00",
    confidence: "98.2%",
    rootCauseBase:
      "Line 1 E&M (99214) collided with CMS NCCI Column 1/Column 2 PTP edit for same-session cardiac diagnostic procedure (93000) due to omitted Modifier 25 on SV101-3.",
    patches: [
      {
        step: "01 · CMS NCCI PTP Edit Scrub",
        segment: "Loop 2400 SV101-3:25",
        detail: "Verified separately identifiable E&M documentation (distinct HPI, medication adjustment & MDM) in visit note and appended Modifier 25.",
      },
      {
        step: "02 · Distinct Diagnosis Pointer Routing",
        segment: "SV107 Pointer Split",
        detail: "Linked I10/E11.9 chronic management to Line 1 (99214:25) and R00.2 palpitations workup separately to Line 2 (93000).",
      },
      {
        step: "03 · Carve-Out Separation Proof",
        segment: "NTE*ADD Clinical Tag",
        detail: "Injected concise NTE*ADD distinct-E&M attestation preventing automated bot NCCI recoupment.",
      },
    ],
    citationTemplate: (p) =>
      `NCCI PTP BUNDLING REBUTTAL — CARC CO-97 (${p.name} · EDI ${p.ediId}): CPT 99214 billed with Modifier 25 represents a significant, separately identifiable evaluation and management service distinct from diagnostic 12-lead ECG (CPT 93000) under AMA CPT and CMS NCCI Policy Manual Chapter 1 guidelines. Separate HPI, physical exam, and chronic disease MDM are enclosed.`,
    ediDiff: (p) => [
      { type: "ctx", line: `CLM*EM99214*485.00***11:B:1*Y*A*Y*Y~` },
      { type: "ctx", line: `HI*BK:I10*BF:R002~` },
      { type: "rem", line: `- SV1*HC:99214*320.00*UN*1***1:2~  (Omitted Modifier 25 → CO-97 Bundled)` },
      { type: "add", line: `+ SV1*HC:99214:25*320.00*UN*1***1~  (Distinct E&M Modifier + Pointer Split)` },
      { type: "ctx", line: `SV1*HC:93000*165.00*UN*1***2~` },
      { type: "add", line: `+ NTE*ADD*DISTINCT E/M MDM SEPARATE FROM ECG FOR ${p.ediId}~` },
      { type: "rem", line: `- CAS*CO*97*320.00~  (Prevented automated NCCI bundle denial)` },
    ],
  },
  {
    id: "93306_co29",
    label: "CPT 93306 (CO-29 Timely Filing)",
    cpt: "93306",
    carc: "CO-29 Timely",
    procedure: "Complete Transthoracic Echocardiogram",
    impactUsd: "$1,180.00",
    confidence: "95.7%",
    rootCauseBase:
      "Clearinghouse resubmission or payer-portal re-key omitted Frequency Code 7 (Replacement) and Loop 2300 DCN / 277CA original acceptance timestamp, triggering erroneous CO-29 cutoff.",
    patches: [
      {
        step: "01 · SLA Deadline Radar Gate",
        segment: "CLM05-3 = 7 + REF*F8",
        detail: "Matched payer timely filing SLA window and embedded Original Payer DCN in Loop 2300 REF*F8 before transmission.",
      },
      {
        step: "02 · 277CA Clearinghouse Proof Ledger",
        segment: "Trace ID Audit Trail",
        detail: "Auto-attached clearinghouse 277CA Accepted Receipt proving original batch landed inside timely window.",
      },
      {
        step: "03 · Frequency Code Guard",
        segment: "DTP*439 Audit",
        detail: "Verified Date of Service vs batch drop delta against payer-specific timely filing rule table.",
      },
    ],
    citationTemplate: (p) =>
      `TIMELY FILING PROOF OF SUBMISSION — CARC CO-29 (${p.name} · EDI ${p.ediId} · ${p.timelyDays} Rule): Original X12 837P for CPT 93306 was transmitted cleanly within ${p.name}'s ${p.timelyDays} timely filing limit as evidenced by attached clearinghouse 277CA Acceptance Receipt (#${p.authPrefix}-277CA) and original DCN REF*F8.`,
    ediDiff: (p) => [
      { type: "rem", line: `- CLM*EC93306*1180.00***11:B:1*Y*A*Y*Y~  (New Frequency 1 after SLA → CO-29)` },
      { type: "add", line: `+ CLM*EC93306*1180.00***11:B:7*Y*A*Y*Y~  (Replacement Frequency 7 + Prior Proof)` },
      { type: "rem", line: `- [MISSING] REF*F8 Original Claim Number / 277CA Receipt Reference` },
      { type: "add", line: `+ REF*F8*${p.authPrefix}-ORIG-DCN~  (Links Original Timely Accepted Claim)` },
      { type: "ctx", line: `SV1*HC:93306*1180.00*UN*1***1~` },
      { type: "rem", line: `- CAS*CO*29*1180.00~  (Blocked CO-29 Timely Cutoff)` },
    ],
  },
];

export function DenialRiskSimulator() {
  const [selectedPayer, setSelectedPayer] = useState<PayerKey>("uhc");
  const [selectedScenario, setSelectedScenario] = useState<ScenarioKey>("72148_co197");
  const [viewMode, setViewMode] = useState<"control" | "edi">("control");
  const [copiedCitation, setCopiedCitation] = useState(false);

  const payer = useMemo(
    () => PAYERS.find((p) => p.id === selectedPayer) ?? PAYERS[0],
    [selectedPayer]
  );
  const scenario = useMemo(
    () => SCENARIOS.find((s) => s.id === selectedScenario) ?? SCENARIOS[0],
    [selectedScenario]
  );

  const citationText = useMemo(
    () => scenario.citationTemplate(payer),
    [scenario, payer]
  );
  const ediLines = useMemo(() => scenario.ediDiff(payer), [scenario, payer]);

  const handleCopyCitation = () => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(citationText);
      setCopiedCitation(true);
      setTimeout(() => setCopiedCitation(false), 2000);
    }
  };

  return (
    <div className="apple-content-card mb-8 rounded-[28px] p-5 sm:p-7">
      {/* Section Strip Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 mb-6 border-b border-white/15">
        <div>
          <div className="bg-slate-900/[0.06] dark:bg-white/[0.06] border border-slate-900/[0.1] dark:border-white/[0.12] inline-flex items-center gap-2 px-3 py-0.5 rounded-full text-sky-800 dark:text-cyan-100/90 text-[10px] font-mono font-semibold uppercase tracking-[0.12em] mb-2">
            <Sparkles className="w-3 h-3 text-sky-600 dark:text-cyan-300" />
            Interactive Payer × CPT Claim-Denial Simulator
          </div>
          <h3 className="text-xl sm:text-2xl font-display font-bold tracking-[-0.03em] text-white">
            <span className="heading-liquid-silver">Live Pre-Flight</span>{" "}
            <span className="text-clinical-gradient">Control Room</span>{" "}
            <span className="heading-liquid-silver">vs. Raw X12 EDI Diff</span>
          </h3>
        </div>

        {/* Control Room View vs Raw X12 EDI Diff View Toggle */}
        <div
          role="group"
          aria-label="Simulator View Mode"
          className="apple-glass-segmented inline-flex items-center p-1 rounded-full font-mono text-xs self-start md:self-auto"
        >
          <button
            type="button"
            onClick={() => setViewMode("control")}
            className={`tab-bubble-outpush relative px-3.5 py-1.5 rounded-full flex items-center gap-1.5 font-semibold transition-all cursor-pointer ${
              viewMode === "control"
                ? "tab-bubble-active bg-gradient-to-b from-emerald-400/35 to-cyan-400/25 text-white border border-cyan-300/65"
                : "text-slate-400 hover:text-white border border-transparent"
            }`}
          >
            <Layers className="w-3.5 h-3.5 text-emerald-400" />
            <span>Control Room View</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode("edi")}
            className={`tab-bubble-outpush relative px-3.5 py-1.5 rounded-full flex items-center gap-1.5 font-semibold transition-all cursor-pointer ${
              viewMode === "edi"
                ? "tab-bubble-active bg-gradient-to-b from-cyan-400/35 to-emerald-400/25 text-white border border-cyan-300/65"
                : "text-slate-400 hover:text-white border border-transparent"
            }`}
          >
            <Code2 className="w-3.5 h-3.5 text-cyan-300" />
            <span>Raw X12 EDI Diff View</span>
          </button>
        </div>
      </div>

      {/* Two-Column Simulator Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Payer Ruleset & CPT/CARC Scenario Controls */}
        <div className="lg:col-span-5 space-y-5">
          {/* 1. Target Payer Ruleset */}
          <div>
            <div className="flex items-center justify-between text-[10.5px] font-mono font-semibold uppercase tracking-[0.12em] text-cyan-100/80 mb-2">
              <span className="flex items-center gap-1.5">
                <Building2 className="w-3.5 h-3.5 text-cyan-400" />
                1. Target Payer Ruleset
              </span>
              <span className="text-cyan-300">EDI {payer.ediId}</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2">
              {PAYERS.map((p) => {
                const isSelected = p.id === selectedPayer;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setSelectedPayer(p.id)}
                    className={`w-full px-3.5 py-2.5 rounded-xl border text-left transition-all cursor-pointer flex items-center justify-between gap-2 ${
                      isSelected
                        ? "bg-sky-500/[0.10] dark:bg-white/[0.09] border-sky-600/50 dark:border-cyan-300/65 text-slate-950 dark:text-white shadow-[0_4px_16px_rgba(34,211,238,0.14)]"
                        : "bg-slate-900/[0.03] dark:bg-white/[0.03] border-slate-900/[0.08] dark:border-white/15 text-slate-700 dark:text-slate-300 hover:bg-slate-900/[0.06] dark:hover:bg-white/[0.06] hover:text-slate-950 dark:hover:text-white"
                    }`}
                  >
                    <span className="text-xs font-semibold truncate">{p.name}</span>
                    <span className="text-[10px] font-mono text-slate-300/80 shrink-0">
                      {p.timelyDays}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2. CPT + CARC Scenario */}
          <div>
            <div className="flex items-center justify-between text-[10.5px] font-mono font-semibold uppercase tracking-[0.12em] text-cyan-100/80 mb-2">
              <span className="flex items-center gap-1.5">
                <Stethoscope className="w-3.5 h-3.5 text-emerald-400" />
                2. CPT + CARC Scenario
              </span>
              <span className="text-emerald-300">{scenario.impactUsd}</span>
            </div>
            <div className="space-y-2">
              {SCENARIOS.map((sc) => {
                const isSelected = sc.id === selectedScenario;
                return (
                  <button
                    key={sc.id}
                    type="button"
                    onClick={() => setSelectedScenario(sc.id)}
                    className={`w-full px-3.5 py-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                      isSelected
                        ? "bg-white/[0.10] dark:bg-white/[0.12] border-slate-900/30 dark:border-white/70 text-slate-950 dark:text-white shadow-[0_4px_16px_rgba(255,255,255,0.16)]"
                        : "bg-slate-900/[0.03] dark:bg-white/[0.03] border-slate-900/[0.08] dark:border-white/15 text-slate-700 dark:text-slate-300 hover:bg-slate-900/[0.06] dark:hover:bg-white/[0.06] hover:text-slate-950 dark:hover:text-white"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-mono font-bold text-white">{sc.label}</span>
                      <span className="text-[11px] font-mono font-bold text-emerald-300 tabular-nums">
                        {sc.impactUsd}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-300/80 mt-0.5 truncate">
                      {sc.procedure}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Column: Interactive Output (Refractive Glass Panel) */}
        <div className="lg:col-span-7 rounded-[20px] bg-slate-50/80 dark:bg-white/[0.025] border border-slate-900/[0.06] dark:border-white/[0.07] p-4 sm:p-5 space-y-4">
          {/* Active Telemetry Summary Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-800">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full bg-rose-500/15 border border-rose-400/40 text-rose-300 text-[10px] font-mono font-bold">
                {scenario.carc}
              </span>
              <span className="text-xs font-mono text-slate-200 font-semibold">
                {payer.name} · CPT {scenario.cpt}
              </span>
            </div>
            <div className="flex items-center gap-3 text-[11px] font-mono">
              <span className="text-emerald-300 font-bold">
                {scenario.confidence} Clean-Pass
              </span>
              <span className="px-2 py-0.5 rounded bg-white/10 border border-white/40 text-emerald-300 font-bold">
                +{scenario.impactUsd} Protected
              </span>
            </div>
          </div>

          {viewMode === "control" ? (
            <motion.div
              key={`ctrl-${payer.id}-${scenario.id}`}
              initial={{ opacity: 0.4, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.22 }}
              className="space-y-4"
            >
              {/* Diagnosed Root Cause */}
              <div className="p-3.5 rounded-xl bg-slate-900/90 border border-rose-500/30 space-y-1.5">
                <div className="flex items-center gap-1.5 text-[11px] font-mono font-bold uppercase tracking-wider text-rose-300">
                  <ShieldAlert className="w-3.5 h-3.5" />
                  Diagnosed Root Cause ({payer.name} Ruleset)
                </div>
                <p className="text-xs sm:text-[13px] text-slate-200 leading-relaxed">
                  {scenario.rootCauseBase} Under{" "}
                  <strong className="text-white">{payer.name}</strong> ({payer.engineTrap}), this fails adjudication automatically within 1.2s.
                </p>
              </div>

              {/* Step-by-Step 837P / EHR Patches Applied */}
              <div className="space-y-2">
                <div className="text-[11px] font-mono font-bold uppercase tracking-wider text-cyan-300">
                  Step-by-Step 837P / EHR Patches Applied
                </div>
                <div className="space-y-2">
                  {scenario.patches.map((patch) => (
                    <div
                      key={patch.step}
                      className="p-3 rounded-xl bg-slate-900/75 border border-slate-800 flex items-start gap-2.5"
                    >
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center justify-between gap-2 mb-0.5">
                          <span className="text-xs font-mono font-bold text-white">
                            {patch.step}
                          </span>
                          <span className="px-2 py-0.5 rounded bg-cyan-500/12 dark:bg-cyan-950/70 border border-cyan-600/30 dark:border-cyan-400/30 text-[10px] font-mono text-cyan-800 dark:text-cyan-300">
                            {patch.segment}
                          </span>
                        </div>
                        <p className="text-xs text-slate-300 leading-relaxed">
                          {patch.detail}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* One-Click Copyable Clinical Appeal Citation */}
              <div className="p-3.5 rounded-xl bg-[#07111F] border border-white/35 space-y-2.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.2)]">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-emerald-300">
                    Statutory Clinical Appeal Citation Ready
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        window.dispatchEvent(
                          new CustomEvent("dcr:ask-pavon", {
                            detail: {
                              query: `${payer.name} ${scenario.carc} denial on CPT ${scenario.cpt}`,
                            },
                          })
                        )
                      }
                      className="px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-[10px] font-mono font-semibold text-cyan-300 flex items-center gap-1 transition-colors cursor-pointer"
                    >
                      <Bot className="w-3 h-3" />
                      <span>Ask PavON</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleCopyCitation}
                      className="px-2.5 py-1 rounded-lg bg-white/12 hover:bg-white border border-white/50 text-[10px] font-mono font-bold text-white hover:text-slate-950 flex items-center gap-1 transition-all cursor-pointer"
                    >
                      {copiedCitation ? (
                        <>
                          <Check className="w-3 h-3" />
                          <span>Copied!</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3 h-3" />
                          <span>Copy Clinical Appeal Citation</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
                <p className="text-[11px] font-mono text-slate-200 leading-relaxed select-all">
                  {citationText}
                </p>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key={`edi-${payer.id}-${scenario.id}`}
              initial={{ opacity: 0.4, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.22 }}
              className="space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-slate-300">
                <span>ANSI X12 5010 837P / 835 Pre-Flight Segment Diff</span>
                <div className="flex items-center gap-3 text-[10px]">
                  <span className="text-rose-400">− Rejected / Missing</span>
                  <span className="text-emerald-400">+ Auto-Injected Clean</span>
                </div>
              </div>

              <div className="rounded-xl bg-white/85 dark:bg-[#040710] border border-slate-200 dark:border-slate-800 p-3.5 sm:p-4 font-mono text-[11px] sm:text-xs leading-relaxed overflow-x-auto space-y-1 shadow-inner">
                {ediLines.map((item, i) => (
                  <div
                    key={i}
                    className={`px-2.5 py-1 rounded whitespace-nowrap ${
                      item.type === "rem"
                        ? "bg-rose-500/12 text-rose-700 dark:text-rose-300 border-l-2 border-rose-500 dark:border-rose-400 font-medium"
                        : item.type === "add"
                        ? "bg-emerald-500/12 text-emerald-800 dark:text-emerald-300 border-l-2 border-white/70 dark:border-white/65 font-semibold"
                        : "text-slate-600 dark:text-slate-400"
                    }`}
                  >
                    {item.line}
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}
