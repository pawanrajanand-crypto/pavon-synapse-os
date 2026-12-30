"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { SaasGlowCard, SaasReveal } from "@/components/ui/saas-motion";
import {
  CheckCircle2,
  Minus,
  AlertCircle,
  Scale,
  Building2,
  Briefcase,
  Stethoscope,
  Server,
  Layers,
} from "lucide-react";

type BuyerRole = "bpo" | "cfo" | "vp_rcm" | "medical_group" | "it_cio";

interface BuyerLens {
  id: BuyerRole;
  label: string;
  headline: string;
  keyMetric: string;
  whySwitch: string;
  icon: React.ComponentType<{ className?: string }>;
}

const BUYER_LENSES: BuyerLens[] = [
  {
    id: "bpo",
    label: "Billing Co. (BPO)",
    headline: "Scale 3.8× (Modeled) More Client Clinics Without Scaling Biller Headcount",
    keyMetric: "Multi-Client EHR Frankenstack Normalized · Protect Gross Margin",
    whySwitch:
      "Independent medical billing companies lose margin every time they onboard a new clinic running a different EHR. PavON plugs across Epic, athenahealth, eCW & NextGen simultaneously — modeled at up to 3.8× more denied dollars managed per senior specialist.",
    icon: Layers,
  },
  {
    id: "cfo",
    label: "Hospital CFO",
    headline: "Flat SaaS Economics — Zero % of Collections Tax",
    keyMetric: "Payback in < 60 Days · Zero Contingency Fee Drag",
    whySwitch:
      "Traditional billing outsourcers & clearinghouse add-ons skim 4–8% of recovered cash forever. Denial Control Room runs on predictable flat software pricing with clear recovery tracking.",
    icon: Briefcase,
  },
  {
    id: "vp_rcm",
    label: "VP Revenue Cycle",
    headline: "Stop Fighting 1.2s Payer Bots Across Disconnected Silos",
    keyMetric: "Front-End 270/278 + Pre-Flight 837P + Back-End 835 in One OS",
    whySwitch:
      "Instead of bolting together 4 separate vendors (clearinghouse + coding tools + RPA scripts + appeal drafter), keep root-cause tracking and prioritized worklists in one workspace.",
    icon: Building2,
  },
  {
    id: "medical_group",
    label: "Multi-Site Group",
    headline: "Expose Site-Level Scheduling & Payer Drift Automatically",
    keyMetric: "Zero Rip-and-Replace · Multi-EHR Normalized",
    whySwitch:
      "Unify clinics running different EHR/PM stacks (Epic, athenahealth, eClinicalWorks, NextGen) into one live payer friction leaderboard and standardized appeal workflow.",
    icon: Stethoscope,
  },
  {
    id: "it_cio",
    label: "CIO / IT Security",
    headline: "Read-First SFTP/FHIR Deployment — Zero Core EHR Overhaul",
    keyMetric: "30-Day Shadow Go-Live · Zero-Retention Design",
    whySwitch:
      "Legacy enterprise implementations stall IT backlogs for 9–18 months. Start read-only via standard ANSI X12 835/837 files with HIPAA Safe Harbor tokenization and 2FA human gates.",
    icon: Server,
  },
];

type CellState = "full" | "partial" | "none";

interface MatrixRow {
  capability: string;
  dcr: { state: CellState; note: string };
  legacyClearinghouse: { state: CellState; note: string };
  codingOnlyAi: { state: CellState; note: string };
  rpaPointBots: { state: CellState; note: string };
}

const COMPARISON_ROWS: MatrixRow[] = [
  {
    capability: "6-Gate Pre-Submission 837P Scrubbing",
    dcr: { state: "full", note: "NPI, Auth, NCCI, ICD-10, Timely, Dup" },
    legacyClearinghouse: { state: "partial", note: "Static syntax edits only" },
    codingOnlyAi: { state: "partial", note: "Coding only, no 837 gates" },
    rpaPointBots: { state: "none", note: "Post-denial scraping" },
  },
  {
    capability: "Front-End 270/271 Eligibility & 278 Auth Checks",
    dcr: { state: "full", note: "Pre-submission 270/278 workflow" },
    legacyClearinghouse: { state: "partial", note: "Raw 271 dump, no workflow hold" },
    codingOnlyAi: { state: "none", note: "Out of mid-cycle scope" },
    rpaPointBots: { state: "partial", note: "Fragile portal UI bots" },
  },
  {
    capability: "Payer Denial Pattern & CMS-0057-F Deadline Tracking",
    dcr: { state: "full", note: "CRD/DTR/PAS readiness & tracking" },
    legacyClearinghouse: { state: "none", note: "Passive claim pipe" },
    codingOnlyAi: { state: "none", note: "No payer clock enforcement" },
    rpaPointBots: { state: "partial", note: "Status check only" },
  },
  {
    capability: "E&M Downcoding (CO-45) & PLB Offset Detection",
    dcr: { state: "full", note: "Live 835 batch audit + PDF/CSV" },
    legacyClearinghouse: { state: "partial", note: "Delayed monthly BI reports" },
    codingOnlyAi: { state: "partial", note: "Pre-bill CDI focus only" },
    rpaPointBots: { state: "none", note: "Misses check-level PLBs" },
  },
  {
    capability: "Root-Cause Tracking for Repeat Denials",
    dcr: { state: "full", note: "Groups repeat denials by site & payer" },
    legacyClearinghouse: { state: "none", note: "Claim-by-claim rework" },
    codingOnlyAi: { state: "partial", note: "Physician query only" },
    rpaPointBots: { state: "none", note: "Repeats broken workflow faster" },
  },
  {
    capability: "Time-to-Value & Commercial Pricing Model",
    dcr: { state: "full", note: "30-Day Read-First · Flat SaaS" },
    legacyClearinghouse: { state: "partial", note: "6–12 mo + per-tx fees" },
    codingOnlyAi: { state: "partial", note: "4–9 mo EHR deep build" },
    rpaPointBots: { state: "partial", note: "Bot maintenance overhead" },
  },
];

function StatusCell({ state, note, highlight = false }: { state: CellState; note: string; highlight?: boolean }) {
  return (
    <div className="flex items-start gap-2">
      {state === "full" ? (
        <CheckCircle2 className={`w-4 h-4 shrink-0 mt-0.5 ${highlight ? "text-[#34E8B8]" : "text-emerald-400"}`} />
      ) : state === "partial" ? (
        <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-[#F2C97D]" />
      ) : (
        <Minus className="w-4 h-4 shrink-0 mt-0.5 text-slate-600" />
      )}
      <span className={`text-[11.5px] leading-snug ${highlight ? "text-[#F2F6FA] font-medium" : "text-slate-400"}`}>
        {note}
      </span>
    </div>
  );
}

export function CompetitorComparisonSection() {
  const [role, setRole] = useState<BuyerRole>("bpo");
  const activeLens = BUYER_LENSES.find((b) => b.id === role) ?? BUYER_LENSES[0];

  return (
    <section
      id="compare-market"
      className="py-12 sm:py-16 bg-[#070B13] border-b border-[#1E293B] relative overflow-hidden"
    >
      <div className="w-full max-w-[1160px] mx-auto px-4 sm:px-6 lg:px-8 relative z-10 space-y-10">
        {/* Header */}
        <SaasReveal className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#67E3F9]/12 border border-[#67E3F9]/30 text-[#67E3F9] text-[11px] font-mono font-semibold uppercase tracking-widest mb-3.5">
              <Scale className="w-3.5 h-3.5" />
              Market Positioning &amp; Buyer Fit
            </div>
            <h2 className="text-[1.85rem] sm:text-4xl lg:text-[2.65rem] font-display font-bold text-[#F2F6FA] tracking-[-0.022em] leading-[1.15] text-balance">
              One Workspace Instead of{" "}
              <span className="text-clinical-gradient">Four Separate Tools.</span>
            </h2>
          </div>

          <p className="text-sm text-slate-400 font-body leading-[1.68] max-w-[48ch] text-pretty">
            Side-by-side comparison across common US RCM buyer criteria: one unified workspace versus legacy clearinghouses, coding-only tools, and portal automation scripts.
          </p>
        </SaasReveal>

        {/* Buyer Role Perspective Selector */}
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {BUYER_LENSES.map((lens) => {
              const Icon = lens.icon;
              const isSelected = lens.id === role;
              return (
                <button
                  key={lens.id}
                  type="button"
                  onClick={() => setRole(lens.id)}
                  className={`tab-bubble-outpush relative px-4 py-2.5 rounded-2xl text-xs font-mono font-semibold inline-flex items-center gap-2 transition-all cursor-pointer border ${
                    isSelected
                      ? "tab-bubble-active border-white/75 text-[#070B13]"
                      : "bg-[#0B1220] border-white/15 text-slate-300 hover:text-white hover:border-white/40"
                  }`}
                >
                  {isSelected && (
                    <motion.span
                      layoutId="buyerLensPill"
                      transition={{ type: "spring", stiffness: 500, damping: 20 }}
                      className="absolute inset-0 rounded-2xl bg-gradient-to-b from-[#5FF5CE] via-[#34E8B8] to-[#26C6A0] shadow-[inset_0_1.5px_1px_rgba(255,255,255,0.6)]"
                    />
                  )}
                  <Icon className="relative z-10 w-3.5 h-3.5" />
                  <span className="relative z-10">{lens.label}</span>
                </button>
              );
            })}
          </div>

          <SaasGlowCard hoverLift={false} className="p-5 sm:p-6">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="space-y-1.5 max-w-3xl">
                <div className="text-[11px] font-mono text-[#34E8B8] font-bold uppercase tracking-wider">
                  {activeLens.label} Buyer Priority · {activeLens.keyMetric}
                </div>
                <h3 className="text-lg sm:text-xl font-heading font-medium text-[#F2F6FA]">
                  {activeLens.headline}
                </h3>
                <p className="text-xs sm:text-[13.5px] text-slate-300 leading-relaxed">
                  {activeLens.whySwitch}
                </p>
              </div>
              <a
                href="#pilot"
                className="shrink-0 px-4 py-2.5 rounded-xl bg-[#101B30] hover:bg-[#172644] border border-white/40 text-[#34E8B8] font-mono text-xs font-semibold text-center transition-colors"
              >
                Configure 14-Day Pilot →
              </a>
            </div>
          </SaasGlowCard>
        </div>

        {/* Executive Feature Comparison Matrix */}
        <SaasReveal>
          <div className="md:hidden mb-2 flex items-center justify-end gap-1.5 text-[10.5px] font-mono text-sky-700 dark:text-[#67E3F9]">
            <span>← Swipe table to compare all 5 columns →</span>
          </div>
          <div className="rounded-2xl border border-[#1E293B] bg-[#090F1D] overflow-hidden shadow-2xl">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs min-w-[760px]">
                <thead className="bg-[#060B15] border-b border-[#1E293B] font-mono text-[10.5px] uppercase tracking-wider">
                  <tr>
                    <th className="px-5 py-4 text-slate-400 w-[26%]">Buyer Requirement</th>
                    <th className="px-5 py-4 text-[#34E8B8] bg-[#34E8B8]/8 border-x border-white/30 w-[22%]">
                      Denial Control Room OS
                    </th>
                    <th className="px-5 py-4 text-slate-400 w-[18%]">
                      Legacy Clearinghouses
                      <span className="block text-[9px] text-slate-500 normal-case font-normal">
                        e.g. Waystar / Optum Pipes
                      </span>
                    </th>
                    <th className="px-5 py-4 text-slate-400 w-[17%]">
                      Mid-Cycle Coding AI
                      <span className="block text-[9px] text-slate-500 normal-case font-normal">
                        e.g. AKASA / SmarterDx
                      </span>
                    </th>
                    <th className="px-5 py-4 text-slate-400 w-[17%]">
                      RPA Point Bots
                      <span className="block text-[9px] text-slate-500 normal-case font-normal">
                        e.g. Portal Scraping Agents
                      </span>
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#1E293B]/80">
                  {COMPARISON_ROWS.map((row) => (
                    <tr key={row.capability} className="hover:bg-[#0D1628]/70 transition-colors">
                      <td className="px-5 py-4 font-medium text-[#F2F6FA] text-xs sm:text-[13px]">
                        {row.capability}
                      </td>
                      <td className="px-5 py-4 bg-[#34E8B8]/5 border-x border-white/30">
                        <StatusCell state={row.dcr.state} note={row.dcr.note} highlight />
                      </td>
                      <td className="px-5 py-4">
                        <StatusCell state={row.legacyClearinghouse.state} note={row.legacyClearinghouse.note} />
                      </td>
                      <td className="px-5 py-4">
                        <StatusCell state={row.codingOnlyAi.state} note={row.codingOnlyAi.note} />
                      </td>
                      <td className="px-5 py-4">
                        <StatusCell state={row.rpaPointBots.state} note={row.rpaPointBots.note} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="px-5 py-3 bg-[#060B15] border-t border-[#1E293B] text-[10.5px] font-mono text-slate-500 flex flex-wrap items-center justify-between gap-2">
              <span>
                Illustrative architectural comparison based on publicly documented category capabilities (not an independent KLAS or HFMA audit).
              </span>
              <span className="text-[#34E8B8]">Zero Rip-and-Replace · Complements Existing Clearinghouses</span>
            </div>
          </div>
        </SaasReveal>
      </div>
    </section>
  );
}
