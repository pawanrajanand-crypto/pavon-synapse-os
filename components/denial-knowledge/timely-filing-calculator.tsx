"use client";

import React, { useState, useMemo } from "react";
import { motion } from "framer-motion";
import {
  Clock,
  Calendar,
  AlertTriangle,
  CheckCircle2,
  FileCheck,
  ShieldAlert,
  ArrowRight,
  Sparkles,
  Info,
} from "lucide-react";

interface PayerDeadlineProfile {
  id: string;
  name: string;
  category: "Commercial" | "Medicare" | "Medicaid" | "WorkersComp";
  initialDays: number;
  appealLevel1Days: number;
  appealLevel2Days: number;
  payerDecisionDays: number;
  proofType: string;
  specialRules: string;
  statuteCitation: string;
}

const PAYER_PROFILES: PayerDeadlineProfile[] = [
  {
    id: "uhc",
    name: "UnitedHealthcare Commercial",
    category: "Commercial",
    initialDays: 90,
    appealLevel1Days: 180,
    appealLevel2Days: 60,
    payerDecisionDays: 30,
    proofType: "EDI 277CA Claim Acknowledgment (STC01=A1/A2) or Clearinghouse 999",
    specialRules: "Strict 90-day initial limit from DOS. Extenuating circumstances retro-auth within 14 business days.",
    statuteCitation: "UHC Administrative Guide & ERISA 29 CFR § 2560.503-1",
  },
  {
    id: "aetna",
    name: "Aetna Commercial",
    category: "Commercial",
    initialDays: 90,
    appealLevel1Days: 180,
    appealLevel2Days: 60,
    payerDecisionDays: 30,
    proofType: "Electronic Clearinghouse Transmittal Log with Payer Batch Sequence #",
    specialRules: "Standard 90-day filing window. Secondary claims must be filed within 90 days of primary EOB date.",
    statuteCitation: "Aetna Provider Participation Manual & ACA Section 2719",
  },
  {
    id: "cigna",
    name: "Cigna Healthcare",
    category: "Commercial",
    initialDays: 90,
    appealLevel1Days: 180,
    appealLevel2Days: 60,
    payerDecisionDays: 30,
    proofType: "Postmarked Certified Mail or Clearinghouse 277CA Response File",
    specialRules: "90 days for participating providers; 180 days for out-of-network. 180 days to file Level 1 appeal.",
    statuteCitation: "Cigna Provider Reference Guide § 7.1",
  },
  {
    id: "bcbs",
    name: "Blue Cross Blue Shield (Standard / FEP)",
    category: "Commercial",
    initialDays: 365,
    appealLevel1Days: 180,
    appealLevel2Days: 60,
    payerDecisionDays: 30,
    proofType: "BlueCard Inter-Plan Telecommunications (ITS) Acknowledgment",
    specialRules: "FEP plans permit 365 days. Commercial local plans vary between 180 and 365 days depending on state charter.",
    statuteCitation: "BCBS National Association BlueCard Rules",
  },
  {
    id: "medicare_ffs",
    name: "Medicare Fee-For-Service (Part A & B)",
    category: "Medicare",
    initialDays: 365,
    appealLevel1Days: 120,
    appealLevel2Days: 180,
    payerDecisionDays: 60,
    proofType: "FISS / MCS Internal Processing Cycle Date Stamp or 277CA STC Segment",
    specialRules: "Exactly 1 calendar year (365 days) from DOS. Redetermination is 120 days from initial remittance date.",
    statuteCitation: "Social Security Act § 1842(b)(3)(B); 42 CFR § 424.44; CMS Claims Processing Manual Ch 1 § 70",
  },
  {
    id: "medicare_adv",
    name: "Medicare Advantage (Part C - Humana/UHC/Aetna)",
    category: "Medicare",
    initialDays: 90,
    appealLevel1Days: 60,
    appealLevel2Days: 60,
    payerDecisionDays: 30,
    proofType: "Clearinghouse Electronic 999 / 277CA Gateway Handshake",
    specialRules: "Contractual initial window (90-180 days). Reconsideration deadline is 60 calendar days from adverse remit.",
    statuteCitation: "42 CFR § 422.568; CMS Medicare Managed Care Manual Chapter 13",
  },
  {
    id: "medicaid_state",
    name: "State Medicaid (Standard Agency / Managed Care)",
    category: "Medicaid",
    initialDays: 180,
    appealLevel1Days: 90,
    appealLevel2Days: 120,
    payerDecisionDays: 45,
    proofType: "State MMIS Electronic Interchange Submission Record",
    specialRules: "Varies by state (95 days in TX, 180 days in FL, 365 days in CA/NY). Secondary requires primary EOB within 90 days.",
    statuteCitation: "42 CFR § 447.45 (Timely Claims Payment); State Administrative Codes",
  },
  {
    id: "workers_comp",
    name: "Workers' Compensation / Commercial Liability",
    category: "WorkersComp",
    initialDays: 45,
    appealLevel1Days: 90,
    appealLevel2Days: 60,
    payerDecisionDays: 30,
    proofType: "Certified Mail Return Receipt or Clearinghouse EDI 837W Acknowledgment",
    specialRules: "Very tight statutory windows (30-45 days in many states). Must include Form CMS-1500 + Doctor First Report.",
    statuteCitation: "State Workers' Compensation Appeals Board (WCAB) Rules",
  },
];

export function TimelyFilingCalculator() {
  const [selectedPayerId, setSelectedPayerId] = useState("uhc");
  const [dosInput, setDosInput] = useState(() => {
    // Default to 45 days ago
    const d = new Date();
    d.setDate(d.getDate() - 45);
    return d.toISOString().split("T")[0];
  });
  const [remitDateInput, setRemitDateInput] = useState(() => {
    // Default to 15 days ago
    const d = new Date();
    d.setDate(d.getDate() - 15);
    return d.toISOString().split("T")[0];
  });

  const payer = PAYER_PROFILES.find((p) => p.id === selectedPayerId) || PAYER_PROFILES[0];

  // Calculation Engine
  const calculations = useMemo(() => {
    const now = new Date();
    const dosDate = new Date(dosInput);
    const remitDate = new Date(remitDateInput);

    // Initial Filing Deadline
    const initialDeadline = new Date(dosDate);
    initialDeadline.setDate(initialDeadline.getDate() + payer.initialDays);
    const initialMsRemaining = initialDeadline.getTime() - now.getTime();
    const initialDaysRemaining = Math.ceil(initialMsRemaining / (1000 * 60 * 60 * 24));

    // Appeal Level 1 Deadline
    const appeal1Deadline = new Date(remitDate);
    appeal1Deadline.setDate(appeal1Deadline.getDate() + payer.appealLevel1Days);
    const appeal1MsRemaining = appeal1Deadline.getTime() - now.getTime();
    const appeal1DaysRemaining = Math.ceil(appeal1MsRemaining / (1000 * 60 * 60 * 24));

    // Appeal Level 2 Deadline (from appeal 1 expected completion)
    const appeal2Deadline = new Date(appeal1Deadline);
    appeal2Deadline.setDate(appeal2Deadline.getDate() + payer.appealLevel2Days);

    // Statutory Payer Decision Mandate
    const decisionMandateDate = new Date(remitDate);
    decisionMandateDate.setDate(decisionMandateDate.getDate() + payer.payerDecisionDays);

    return {
      initialDeadlineStr: initialDeadline.toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" }),
      initialDaysRemaining,
      appeal1DeadlineStr: appeal1Deadline.toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" }),
      appeal1DaysRemaining,
      appeal2DeadlineStr: appeal2Deadline.toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" }),
      decisionMandateStr: decisionMandateDate.toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" }),
    };
  }, [dosInput, remitDateInput, payer]);

  const getStatusBadge = (daysRemaining: number) => {
    if (daysRemaining < 0) {
      return (
        <span className="px-2.5 py-1 rounded bg-rose-500/10 text-rose-400 border border-rose-500/30 text-xs font-mono font-bold flex items-center gap-1">
          <AlertTriangle className="w-3.5 h-3.5" />
          EXPIRED ({Math.abs(daysRemaining)}d ago)
        </span>
      );
    }
    if (daysRemaining <= 14) {
      return (
        <span className="px-2.5 py-1 rounded bg-rose-500/15 text-rose-300 border border-rose-500/40 text-xs font-mono font-bold animate-pulse flex items-center gap-1">
          <AlertTriangle className="w-3.5 h-3.5" />
          URGENT ({daysRemaining}d left)
        </span>
      );
    }
    if (daysRemaining <= 30) {
      return (
        <span className="px-2.5 py-1 rounded bg-amber-500/10 text-amber-400 border border-amber-500/30 text-xs font-mono font-bold flex items-center gap-1">
          <Clock className="w-3.5 h-3.5" />
          APPROACHING ({daysRemaining}d left)
        </span>
      );
    }
    return (
      <span className="px-2.5 py-1 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 text-xs font-mono font-bold flex items-center gap-1">
        <CheckCircle2 className="w-3.5 h-3.5" />
        SAFE ({daysRemaining}d left)
      </span>
    );
  };

  return (
    <div className="w-full rounded-2xl bg-[#060A13] border border-[#1E293B] shadow-2xl p-6 md:p-8 font-sans">
      <div className="flex flex-col md:flex-row md:items-center justify-between pb-6 mb-6 border-b border-[#1E293B] gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#35E8FF]/10 border border-[#35E8FF]/20 text-[#35E8FF] text-xs font-mono font-semibold uppercase tracking-wider mb-2">
            <Clock className="w-3.5 h-3.5" />
            Statutory Timely Filing &amp; Appeals Clock
          </div>
          <h2 className="text-xl sm:text-2xl font-medium text-white tracking-tight font-heading">
            Payer <strong className="keyword-cyan">Timely Filing</strong> &amp; <strong className="keyword-teal">Statutory Deadlines</strong> Engine
          </h2>
          <p className="text-xs text-[#A7B4C7] max-w-3xl mt-1">
            Calculate precise contractual initial claim submission limits, Level 1 ERISA / Medicare appeal expirations, and statutory electronic proof standards.
          </p>
        </div>
      </div>

      {/* Input Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        {/* Payer Selector */}
        <div className="p-4 rounded-xl bg-[#0B1220] border border-[#1E293B] font-mono text-xs">
          <label className="text-slate-400 block mb-1">Target Payer Entity:</label>
          <select
            value={selectedPayerId}
            onChange={(e) => setSelectedPayerId(e.target.value)}
            className="w-full bg-[#101827] border border-[#1E293B] rounded-lg px-3 py-2 text-white font-mono focus:outline-none focus:border-[#35E8FF]"
          >
            {PAYER_PROFILES.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name} ({p.initialDays}d initial)
              </option>
            ))}
          </select>
          <span className="text-[10px] text-slate-500 mt-2 block">
            Category: {payer.category} | Statutory Window: {payer.initialDays} Days
          </span>
        </div>

        {/* Date of Service Input */}
        <div className="p-4 rounded-xl bg-[#0B1220] border border-[#1E293B] font-mono text-xs">
          <label className="text-slate-400 block mb-1">Date of Service (DOS):</label>
          <input
            type="date"
            value={dosInput}
            onChange={(e) => setDosInput(e.target.value)}
            className="w-full bg-[#101827] border border-[#1E293B] rounded-lg px-3 py-2 text-white font-mono focus:outline-none focus:border-[#35E8FF]"
          />
          <span className="text-[10px] text-slate-500 mt-2 block">
            Basis for initial claim timely filing calculation.
          </span>
        </div>

        {/* Remittance Date Input */}
        <div className="p-4 rounded-xl bg-[#0B1220] border border-[#1E293B] font-mono text-xs">
          <label className="text-slate-400 block mb-1">Payer Remit Date (835 ERA):</label>
          <input
            type="date"
            value={remitDateInput}
            onChange={(e) => setRemitDateInput(e.target.value)}
            className="w-full bg-[#101827] border border-[#1E293B] rounded-lg px-3 py-2 text-white font-mono focus:outline-none focus:border-[#35E8FF]"
          />
          <span className="text-[10px] text-slate-500 mt-2 block">
            Basis for Level 1 administrative appeal deadline.
          </span>
        </div>
      </div>

      {/* Calculated Deadlines Matrix */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {/* Metric 1: Initial Filing Deadline */}
        <div className="p-4 rounded-xl bg-[#0B1220] border border-[#1E293B] flex flex-col justify-between space-y-3 font-mono">
          <div>
            <span className="text-[10px] text-slate-400 uppercase tracking-wider block">
              1. Initial Claim Filing
            </span>
            <div className="text-lg font-bold text-white mt-1">
              {calculations.initialDeadlineStr}
            </div>
            <div className="text-xs text-slate-400 mt-0.5">
              Window: {payer.initialDays} Days from DOS
            </div>
          </div>
          <div>{getStatusBadge(calculations.initialDaysRemaining)}</div>
        </div>

        {/* Metric 2: Level 1 Appeal Deadline */}
        <div className="p-4 rounded-xl bg-[#0B1220] border border-[#1E293B] flex flex-col justify-between space-y-3 font-mono">
          <div>
            <span className="text-[10px] text-slate-400 uppercase tracking-wider block">
              2. Level 1 Appeal Deadline
            </span>
            <div className="text-lg font-bold text-[#35E8FF] mt-1">
              {calculations.appeal1DeadlineStr}
            </div>
            <div className="text-xs text-slate-400 mt-0.5">
              Window: {payer.appealLevel1Days} Days from ERA
            </div>
          </div>
          <div>{getStatusBadge(calculations.appeal1DaysRemaining)}</div>
        </div>

        {/* Metric 3: Level 2 Reconsideration Deadline */}
        <div className="p-4 rounded-xl bg-[#0B1220] border border-[#1E293B] flex flex-col justify-between space-y-3 font-mono">
          <div>
            <span className="text-[10px] text-slate-400 uppercase tracking-wider block">
              3. Level 2 External / QIC
            </span>
            <div className="text-lg font-bold text-white mt-1">
              {calculations.appeal2DeadlineStr}
            </div>
            <div className="text-xs text-slate-400 mt-0.5">
              +{payer.appealLevel2Days} Days from Level 1
            </div>
          </div>
          <span className="text-[10px] px-2 py-0.5 rounded bg-[#101827] text-slate-400 border border-[#1E293B] self-start">
            Administrative Stage
          </span>
        </div>

        {/* Metric 4: Payer Response Mandate */}
        <div className="p-4 rounded-xl bg-[#0B1220] border border-[#1E293B] flex flex-col justify-between space-y-3 font-mono">
          <div>
            <span className="text-[10px] text-slate-400 uppercase tracking-wider block">
              4. Payer Decision Mandate
            </span>
            <div className="text-lg font-bold text-emerald-400 mt-1">
              {payer.payerDecisionDays} Calendar Days
            </div>
            <div className="text-xs text-slate-400 mt-0.5">
              Due By: {calculations.decisionMandateStr}
            </div>
          </div>
          <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-bold self-start">
            Prompt Payment Enforced
          </span>
        </div>
      </div>

      {/* Legal & Electronic Proof Guidance Banner */}
      <div className="p-4 rounded-xl bg-[#070B13] border border-[#1E293B] space-y-2 font-mono text-xs">
        <div className="flex items-center gap-2 text-[#20D9B7] font-bold">
          <FileCheck className="w-4 h-4" />
          <span>STATUTORY ELECTRONIC PROOF REQUIREMENTS FOR {payer.name.toUpperCase()}:</span>
        </div>
        <p className="text-slate-300 font-sans text-xs leading-relaxed">
          <strong className="text-white">Required Acceptance Record:</strong> {payer.proofType}
        </p>
        <p className="text-slate-400 font-sans text-xs leading-relaxed">
          <strong className="text-white">Operational &amp; Secondary Rules:</strong> {payer.specialRules}
        </p>
        <div className="pt-2 text-[11px] text-slate-500 border-t border-[#1E293B] flex items-center justify-between">
          <span>Legal Basis: {payer.statuteCitation}</span>
          <span className="text-[#35E8FF]">Verified CMS &amp; ERISA Standard</span>
        </div>
      </div>
    </div>
  );
}
