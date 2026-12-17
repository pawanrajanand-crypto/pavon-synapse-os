"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  GitCommit,
  Scale,
  Clock,
  DollarSign,
  FileCheck,
  CheckCircle2,
  ExternalLink,
  ShieldCheck,
  Sparkles,
  ArrowRight,
} from "lucide-react";

interface AppealLevel {
  level: number;
  name: string;
  adjudicator: string;
  timeLimit: string;
  amountInControversy: string;
  turnaroundTime: string;
  formName: string;
  winRateBenchmark: string;
  strategyTip: string;
}

interface AppealSystem {
  id: string;
  title: string;
  subtitle: string;
  governingLaw: string;
  levels: AppealLevel[];
}

const APPEAL_SYSTEMS: AppealSystem[] = [
  {
    id: "medicare_ffs",
    title: "Medicare Fee-For-Service (Part A & B)",
    subtitle: "Original Medicare Claims Processing Appeals (MAC ➔ QIC ➔ ALJ ➔ Appeals Council ➔ Federal Court)",
    governingLaw: "Social Security Act § 1869; 42 CFR Part 405 Subpart I; CMS Claims Processing Manual Ch 29",
    levels: [
      {
        level: 1,
        name: "Redetermination",
        adjudicator: "Medicare Administrative Contractor (MAC - Novitas, Noridian, Palmetto, NGS, First Coast)",
        timeLimit: "120 Calendar Days from Remittance Date",
        amountInControversy: "None ($0.00)",
        turnaroundTime: "60 Calendar Days",
        formName: "Form CMS-20027 or MAC Provider Portal",
        winRateBenchmark: "54% Overturn",
        strategyTip:
          "Submit complete operative notes, physician orders, and Local Coverage Determination (LCD) policy cross-references. Do not hold back clinical evidence; QIC in Level 2 restricts new evidence unless good cause is shown.",
      },
      {
        level: 2,
        name: "Reconsideration",
        adjudicator: "Qualified Independent Contractor (QIC - e.g. C2C Innovative Solutions)",
        timeLimit: "180 Calendar Days from MAC Redetermination Notice",
        amountInControversy: "None ($0.00)",
        turnaroundTime: "60 Calendar Days",
        formName: "Form CMS-20033",
        winRateBenchmark: "38% Overturn",
        strategyTip:
          "CRITICAL EVIDENCE MANDATE: All clinical records and exhibits must be submitted at or before the QIC level. Federal regulations (42 CFR § 405.966) bar providers from introducing new evidence at the ALJ level absent extraordinary good cause.",
      },
      {
        level: 3,
        name: "Administrative Law Judge (ALJ) Hearing",
        adjudicator: "Office of Medicare Hearings and Appeals (OMHA - Federal Administrative Judges)",
        timeLimit: "60 Calendar Days from QIC Reconsideration Decision",
        amountInControversy: "$180.00 Minimum (2026 CMS Annual Threshold)",
        turnaroundTime: "90 Calendar Days Statutory",
        formName: "Form OMHA-100",
        winRateBenchmark: "68% Overturn (High Yield)",
        strategyTip:
          "Highest statistical win rate for providers. An independent administrative judge reviews the case de novo (not an employee of CMS). Retain clinical experts or attending surgeon for live teleconference testimony.",
      },
      {
        level: 4,
        name: "Medicare Appeals Council Review",
        adjudicator: "Departmental Appeals Board (DAB - Department of Health & Human Services)",
        timeLimit: "60 Calendar Days from ALJ Decision",
        amountInControversy: "None (Must meet ALJ threshold)",
        turnaroundTime: "90 Calendar Days",
        formName: "Written Request for DAB Review",
        winRateBenchmark: "22% Overturn",
        strategyTip:
          "Council reviews only errors of law or abuse of discretion by the ALJ. File if the ALJ misapplied LCD criteria or committed procedural errors during testimony.",
      },
      {
        level: 5,
        name: "U.S. Federal District Court Judicial Review",
        adjudicator: "United States Federal District Court (Federal Judicial District)",
        timeLimit: "60 Calendar Days from Council Decision",
        amountInControversy: "$1,850.00 Minimum (2026 CMS Annual Threshold)",
        turnaroundTime: "12 - 24 Months",
        formName: "Federal Civil Complaint Summons",
        winRateBenchmark: "Varies (Legal Settlement Focus)",
        strategyTip:
          "Exhaustion of administrative remedies required. Effective for large-volume batch systemic claims disputes where MAC/CMS policy contradicts statutory Medicare coverage mandates.",
      },
    ],
  },
  {
    id: "erisa_commercial",
    title: "Commercial Employer Health Plans (ERISA § 502)",
    subtitle: "Self-Funded & Fully Insured Group Health Plans (UHC, Aetna, Cigna, BCBS, Humana)",
    governingLaw: "Employee Retirement Income Security Act of 1974 (29 U.S.C. § 1133); 29 CFR § 2560.503-1; ACA § 2719",
    levels: [
      {
        level: 1,
        name: "First-Level Internal Administrative Appeal",
        adjudicator: "Plan Administrator / Payer Internal Grievance Unit",
        timeLimit: "180 Calendar Days from Adverse Benefit Determination",
        amountInControversy: "None ($0.00)",
        turnaroundTime: "30 Days (Standard) / 72 Hours (Urgent Care)",
        formName: "Written ERISA Administrative Appeal Letter",
        winRateBenchmark: "62% Overturn",
        strategyTip:
          "Demand full disclosure of the claim file under 29 CFR § 2560.503-1(h)(2)(iii), including internal medical director review notes, clinical screening guidelines, and consultant qualifications.",
      },
      {
        level: 2,
        name: "Second-Level Internal Appeal (Voluntary / Mandatory)",
        adjudicator: "Payer Appeals Committee (Not involved in prior determinations)",
        timeLimit: "60 Calendar Days from Level 1 Denial Notice",
        amountInControversy: "None ($0.00)",
        turnaroundTime: "30 Calendar Days",
        formName: "Level 2 Grievance Reconsideration Filing",
        winRateBenchmark: "45% Overturn",
        strategyTip:
          "Provide rebuttal to specific medical director rationale in Level 1 denial letter. Cite Prudent Layperson Emergency Standard if emergency care or out-of-network emergency surgery was involved.",
      },
      {
        level: 3,
        name: "External Independent Review (IRO)",
        adjudicator: "Accredited Independent Review Organization (State Insurance Dept / HHS Federal IRO)",
        timeLimit: "4 Months from Final Internal Adverse Determination",
        amountInControversy: "None ($0.00)",
        turnaroundTime: "45 Days (Standard) / 72 Hours (Expedited)",
        formName: "State / Federal IRO Request Form",
        winRateBenchmark: "74% Overturn (Binding on Plan)",
        strategyTip:
          "Decision is legally binding on the insurance carrier. An independent board-certified clinical specialist in the same specialty evaluates the medical record against peer-reviewed clinical standards.",
      },
      {
        level: 4,
        name: "Federal ERISA Court Civil Action (§ 502(a)(1)(B))",
        adjudicator: "United States Federal District Court",
        timeLimit: "Contractual Plan Limitation Period (Typically 1-3 Years)",
        amountInControversy: "None",
        turnaroundTime: "Judicial Trial / Summary Judgment",
        formName: "Federal ERISA Complaint",
        winRateBenchmark: "82% Settlement Velocity",
        strategyTip:
          "Allows recovery of full accrued benefits, prejudgment interest, and mandatory statutory attorneys' fees under ERISA § 502(g). Standard of review shifts to de novo if plan violated procedural claim regulations.",
      },
    ],
  },
  {
    id: "medicare_advantage",
    title: "Medicare Advantage Plans (Part C)",
    subtitle: "Medicare Advantage Organizations (MAOs - Humana, UHC Optum, Aetna, Elevance)",
    governingLaw: "Title XVIII Social Security Act; 42 CFR Part 422 Subpart M (Grievances, Organization Determinations & Appeals)",
    levels: [
      {
        level: 1,
        name: "MAO Standard / Expedited Reconsideration",
        adjudicator: "Medicare Advantage Organization (Internal Quality Dept)",
        timeLimit: "60 Calendar Days from Organization Determination",
        amountInControversy: "None ($0.00)",
        turnaroundTime: "30 Days (Standard) / 72 Hours (Expedited)",
        formName: "Written Reconsideration Letter + Waiver of Liability (WOL)",
        winRateBenchmark: "58% Overturn",
        strategyTip:
          "Non-contracted providers MUST execute a signed CMS Waiver of Liability (WOL) agreeing not to balance bill the patient. Without a signed WOL, the MAO will reject the appeal without reviewing clinical records.",
      },
      {
        level: 2,
        name: "Automatic IRE Review (Independent Review Entity)",
        adjudicator: "Maximus Federal Services (CMS Contracted National IRE)",
        timeLimit: "AUTOMATIC (Plan must forward within 30 days if adverse)",
        amountInControversy: "None ($0.00)",
        turnaroundTime: "30 Days (Standard) / 72 Hours (Expedited)",
        formName: "Automatic Transfer by MAO",
        winRateBenchmark: "69% Overturn",
        strategyTip:
          "If the MAO does not overturn in Level 1, federal law forces the MAO to automatically transfer the case file to Maximus Federal. Follow up with Maximus within 10 days to confirm file receipt.",
      },
      {
        level: 3,
        name: "Administrative Law Judge (ALJ)",
        adjudicator: "Office of Medicare Hearings and Appeals (OMHA)",
        timeLimit: "60 Calendar Days from IRE Decision",
        amountInControversy: "$180.00 Minimum",
        turnaroundTime: "90 Calendar Days",
        formName: "Form OMHA-100",
        winRateBenchmark: "72% Overturn",
        strategyTip:
          "Argue that Medicare Advantage plans are legally prohibited from applying more restrictive coverage criteria than original Medicare Fee-for-Service under 42 CFR § 422.101.",
      },
      {
        level: 4,
        name: "Medicare Appeals Council & Federal Court",
        adjudicator: "Departmental Appeals Board / US District Court",
        timeLimit: "60 Calendar Days each",
        amountInControversy: "$1,850.00 for Federal Court",
        turnaroundTime: "1 - 2 Years",
        formName: "Federal Judicial Pleading",
        winRateBenchmark: "Settlement Focus",
        strategyTip:
          "Pursue for recurring systemic prior-authorization algorithm denials or illegal downcoding of inpatient care.",
      },
    ],
  },
];

export function AppealsHierarchyNavigator() {
  const [selectedSystemId, setSelectedSystemId] = useState("medicare_ffs");
  const [activeLevelNumber, setActiveLevelNumber] = useState(1);

  const activeSystem = APPEAL_SYSTEMS.find((s) => s.id === selectedSystemId) || APPEAL_SYSTEMS[0];
  const activeLevel =
    activeSystem.levels.find((l) => l.level === activeLevelNumber) || activeSystem.levels[0];

  return (
    <div className="w-full rounded-2xl bg-[#060A13] border border-[#1E293B] shadow-2xl p-6 md:p-8 font-sans">
      <div className="flex flex-col md:flex-row md:items-center justify-between pb-6 mb-6 border-b border-[#1E293B] gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#20D9B7]/10 border border-[#20D9B7]/20 text-[#20D9B7] text-xs font-mono font-semibold uppercase tracking-wider mb-2">
            <Scale className="w-3.5 h-3.5" />
            Statutory Healthcare Appeals Roadmap
          </div>
          <h2 className="text-xl sm:text-2xl font-medium text-white tracking-tight font-heading">
            The 5-Level <strong className="keyword-cyan">Medicare &amp; ERISA</strong> Appeals Hierarchy
          </h2>
          <p className="text-xs text-[#A7B4C7] max-w-3xl mt-1">
            Master the exact statutory levels, filing deadlines, monetary thresholds, and high-yield legal strategies for Original Medicare, Medicare Advantage, and Commercial ERISA employer plans.
          </p>
        </div>
      </div>

      {/* System Selector Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-4 mb-6 border-b border-[#1E293B] font-mono text-xs">
        {APPEAL_SYSTEMS.map((system) => {
          const isSelected = selectedSystemId === system.id;
          return (
            <button
              key={system.id}
              type="button"
              onClick={() => {
                setSelectedSystemId(system.id);
                setActiveLevelNumber(1);
              }}
              className={`px-4 py-2 rounded-xl whitespace-nowrap transition-all font-semibold ${
                isSelected
                  ? "bg-[#20D9B7] text-[#070B13] shadow-md shadow-[#20D9B7]/20"
                  : "bg-[#0B1220] text-slate-300 border border-[#1E293B] hover:bg-[#101827]"
              }`}
            >
              {system.title}
            </button>
          );
        })}
      </div>

      {/* Active System Subtitle & Governing Law */}
      <div className="bg-[#0B1220] border border-[#1E293B] rounded-xl p-4 mb-6 font-mono text-xs space-y-1">
        <div className="text-white font-bold text-sm">{activeSystem.subtitle}</div>
        <div className="text-[#35E8FF] text-[11px]">Governing Law: {activeSystem.governingLaw}</div>
      </div>

      {/* Level Steps Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-2 mb-6">
        {activeSystem.levels.map((lvl) => {
          const isActive = activeLevelNumber === lvl.level;
          return (
            <button
              key={lvl.level}
              type="button"
              onClick={() => setActiveLevelNumber(lvl.level)}
              className={`p-3 rounded-xl border text-left transition-all font-mono ${
                isActive
                  ? "bg-[#101827] border-[#20D9B7] shadow-lg shadow-[#20D9B7]/15"
                  : "bg-[#0B1220] border-[#1E293B] hover:bg-[#0E1626]"
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="text-[10px] text-[#20D9B7] font-bold">LEVEL {lvl.level}</span>
                <span className="text-[10px] text-emerald-400 font-bold">{lvl.winRateBenchmark}</span>
              </div>
              <div className="text-xs font-bold text-white truncate">{lvl.name}</div>
            </button>
          );
        })}
      </div>

      {/* Active Level Detail Box */}
      <div className="bg-[#0B1220] border border-[#1E293B] rounded-2xl p-6 font-mono text-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-[#1E293B] gap-2">
          <div>
            <span className="text-xs text-[#20D9B7] font-bold block">
              LEVEL {activeLevel.level} PROCEEDING
            </span>
            <h3 className="text-base font-medium text-white tracking-tight mt-0.5 font-heading">
              {activeLevel.name}
            </h3>
          </div>
          <div className="flex items-center gap-2">
            <span className="px-3 py-1 rounded bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 font-bold text-xs">
              Benchmark Win Rate: {activeLevel.winRateBenchmark}
            </span>
          </div>
        </div>

        {/* 4 Key Metrics Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          <div className="p-3.5 rounded-xl bg-[#070B13] border border-[#1E293B]">
            <span className="text-slate-400 text-[10px] block mb-0.5">Adjudicating Authority:</span>
            <span className="text-white font-bold leading-tight block">{activeLevel.adjudicator}</span>
          </div>
          <div className="p-3.5 rounded-xl bg-[#070B13] border border-[#1E293B]">
            <span className="text-slate-400 text-[10px] block mb-0.5">Filing Time Limit:</span>
            <span className="text-[#35E8FF] font-bold leading-tight block">{activeLevel.timeLimit}</span>
          </div>
          <div className="p-3.5 rounded-xl bg-[#070B13] border border-[#1E293B]">
            <span className="text-slate-400 text-[10px] block mb-0.5">Threshold / Turnaround:</span>
            <span className="text-amber-400 font-bold leading-tight block">
              {activeLevel.amountInControversy} | {activeLevel.turnaroundTime}
            </span>
          </div>
          <div className="p-3.5 rounded-xl bg-[#070B13] border border-[#1E293B]">
            <span className="text-slate-400 text-[10px] block mb-0.5">Required Form / Filing:</span>
            <span className="text-emerald-400 font-bold leading-tight block">{activeLevel.formName}</span>
          </div>
        </div>

        {/* Strategic Clinical & Legal Advice Box */}
        <div className="p-4 rounded-xl bg-[#070B13] border border-[#20D9B7]/40 space-y-1.5 font-sans">
          <div className="flex items-center gap-1.5 text-xs font-mono font-bold text-[#20D9B7]">
            <Sparkles className="w-3.5 h-3.5" />
            <span>EXECUTIVE RCM STRATEGY &amp; EVIDENCE ADVICE:</span>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed font-body">
            {activeLevel.strategyTip}
          </p>
        </div>
      </div>
    </div>
  );
}
