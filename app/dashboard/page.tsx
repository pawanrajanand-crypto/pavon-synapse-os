"use client";

import React, { useState } from "react";
import { DashboardLayout } from "@/components/dashboard/dashboard-layout";
import { KpiGrid } from "@/components/dashboard/kpi-grid";
import { WorkQueueTable } from "@/components/dashboard/work-queue-table";
import { getAllClaims } from "@/lib/cases";
import { RcaDeepdiveSection } from "@/components/sections/rca-deepdive-section";
import { EdiDeveloperSection } from "@/components/sections/edi-developer-section";
import { InteractiveDemoSection } from "@/components/sections/interactive-demo-section";
import { RoiCalculatorSection } from "@/components/sections/roi-calculator-section";
import { SecurityComplianceSection } from "@/components/sections/security-compliance-section";
import { AppealLetterGenerator } from "@/components/denial-knowledge/appeal-letter-generator";
import { TimelyFilingCalculator } from "@/components/denial-knowledge/timely-filing-calculator";
import { NcciBundlingMatrix } from "@/components/denial-knowledge/ncci-bundling-matrix";
import { Era835AuditPanel } from "@/components/sections/era-835-audit-panel";
import carcData from "@/data/carc-rarc.json";

export default function DashboardPage() {
  const [activeView, setActiveView] = useState("worklist");
  const [appealsTab, setAppealsTab] = useState<"drafter" | "interactive" | "timely" | "ncci">("drafter");
  const claims = getAllClaims();

  return (
    <DashboardLayout activeView={activeView} setActiveView={setActiveView}>
      {activeView === "worklist" && (
        <div className="space-y-6">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h1 className="page-title text-2xl sm:text-[1.75rem] font-display font-bold text-[#F3FAFF] tracking-[-0.02em]">
                Prioritized <strong className="keyword-cyan">Denial</strong> Work Queue &amp; <strong className="keyword-teal">Revenue Recovery</strong>
              </h1>
              <p className="text-[13.5px] sm:text-sm font-body text-[#A7B4C7] mt-1.5 leading-[1.6] max-w-[68ch]">
                30 active claim adjustments ranked by expected cash yield: (Recoverable $ × Overturn P(win)) ÷ Staff Minutes.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setActiveView("era-audit")}
                className="px-3.5 py-1.5 rounded-xl bg-[#34E8B8]/15 hover:bg-[#34E8B8]/25 border border-[#34E8B8]/40 text-[#34E8B8] text-xs font-mono font-semibold cursor-pointer transition-colors"
              >
                835 Audit &amp; PDF Export
              </button>
              <button
                type="button"
                onClick={() => setActiveView("kpi")}
                className="px-3.5 py-1.5 rounded-xl bg-[#101827] hover:bg-[#151F30] border border-[#1E293B] text-slate-300 text-xs font-semibold cursor-pointer transition-colors"
              >
                Executive Telemetry
              </button>
            </div>
          </div>

          {/* Quick KPI Strip */}
          <KpiGrid />

          {/* Full Work Queue Table */}
          <WorkQueueTable initialClaims={claims} />
        </div>
      )}

      {activeView === "era-audit" && (
        <div className="space-y-5">
          <div>
            <h1 className="page-title text-2xl sm:text-[1.75rem] font-display font-bold text-[#F2F6FA] tracking-[-0.02em]">
              Multi-Claim <strong className="keyword-teal">X12 835 ERA</strong> Audit &amp; Executive Export
            </h1>
            <p className="text-[13.5px] sm:text-sm font-body text-slate-400 mt-1.5 leading-[1.6] max-w-[68ch]">
              Upload or edit synthetic ANSI X12 835 remittances to detect PLB offsets, rank claims by cash yield, and download CSV worklists or print-ready PDF audit briefs.
            </p>
          </div>
          <Era835AuditPanel />
        </div>
      )}

      {activeView === "kpi" && (
        <div className="space-y-6">
          <div>
            <h1 className="page-title text-2xl sm:text-[1.75rem] font-display font-bold text-[#F3FAFF] tracking-[-0.02em]">
              Executive <strong className="keyword-cyan">Denial Intelligence</strong> &amp; RCM Dashboard
            </h1>
            <p className="text-[13.5px] sm:text-sm font-body text-[#A7B4C7] mt-1.5 leading-[1.6] max-w-[68ch]">
              Real-time monitoring of initial denial velocity, recoverable cash yield, and first-pass acceptance across health plan contracts.
            </p>
          </div>
          <KpiGrid />
          <div className="mt-8">
            <WorkQueueTable initialClaims={claims} />
          </div>
        </div>
      )}

      {activeView === "rca" && (
        <div className="space-y-4">
          <div>
            <h1 className="page-title text-xl sm:text-2xl font-heading font-medium text-[#F3FAFF] tracking-tight">
              <strong className="keyword-cyan">Root Cause Analysis</strong> (RCA) Causal Trees
            </h1>
            <p className="text-xs font-body text-[#A7B4C7] mt-1">
              Trace claim adjustments back to upstream clinic scheduling, prior-authorization, and documentation workflows.
            </p>
          </div>
          <RcaDeepdiveSection />
        </div>
      )}

      {activeView === "edi" && (
        <div className="space-y-4">
          <div>
            <h1 className="page-title text-xl sm:text-2xl font-heading font-medium text-[#F3FAFF] tracking-tight">
              ANSI X12 835 Remittance Parser &amp; <strong className="keyword-teal">Claim Risk</strong> Analysis
            </h1>
            <p className="text-xs font-body text-[#A7B4C7] mt-1">
              Deconstruct cryptic CLP loops and CAS segments into human-readable billing remedies.
            </p>
          </div>
          <EdiDeveloperSection />
        </div>
      )}

      {activeView === "appeals" && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h1 className="page-title text-xl sm:text-2xl font-heading font-medium text-[#F3FAFF] tracking-tight">
                AI <strong className="keyword-cyan">Appeals</strong> Studio &amp; <strong className="keyword-teal">Statutory Legal Drafter</strong>
              </h1>
              <p className="text-xs font-body text-[#A7B4C7] mt-1">
                Synthesize citation-backed ERISA and Medicare appeal packets, calculate filing deadlines, and verify NCCI procedural bundles.
              </p>
            </div>

            <div className="flex items-center gap-1.5 bg-[#0B1220] p-1 rounded-xl border border-[#1E293B] font-mono text-xs overflow-x-auto">
              {(
                [
                  { id: "drafter", label: "Legal Letter Drafter" },
                  { id: "interactive", label: "Clinical Studio" },
                  { id: "timely", label: "Timely Filing Clock" },
                  { id: "ncci", label: "NCCI Bundling Matrix" },
                ] as const
              ).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setAppealsTab(t.id)}
                  className={`px-3 py-1.5 rounded-lg whitespace-nowrap transition-all font-semibold ${
                    appealsTab === t.id
                      ? "bg-[#20D9B7] text-[#070B13] shadow-md shadow-[#20D9B7]/20"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          {appealsTab === "drafter" && <AppealLetterGenerator initialCode="CO-197" />}
          {appealsTab === "interactive" && <InteractiveDemoSection />}
          {appealsTab === "timely" && <TimelyFilingCalculator />}
          {appealsTab === "ncci" && <NcciBundlingMatrix />}
        </div>
      )}

      {activeView === "roi" && (
        <div className="space-y-4">
          <div>
            <h1 className="page-title text-2xl sm:text-[1.75rem] font-display font-bold text-[#F3FAFF] tracking-[-0.02em]">
              Financial Impact &amp; <strong className="keyword-teal">Recoverable Revenue</strong> Modeling
            </h1>
            <p className="text-[13.5px] sm:text-sm font-body text-[#A7B4C7] mt-1.5 leading-[1.6] max-w-[68ch]">
              Model annual recovered revenue and labor capacity gains based on hospital NPR and initial denial rates.
            </p>
          </div>
          <RoiCalculatorSection />
        </div>
      )}

      {activeView === "glossary" && (
        <div className="space-y-6">
          <div>
            <h1 className="page-title text-2xl sm:text-[1.75rem] font-display font-bold text-[#F3FAFF] tracking-[-0.02em] text-glow-cyan">
              Official CARC / RARC Code Glossary
            </h1>
            <p className="text-[13.5px] sm:text-sm font-body text-[#A7B4C7] mt-1.5 leading-[1.6] max-w-[68ch]">
              Quick dictionary mapping Claim Adjustment Reason Codes to root causes and appeal win rates.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {carcData.map((item) => (
              <div
                key={item.code}
                className="bg-[#0B1220] border border-[#1E293B] p-4 rounded-xl space-y-2 text-xs font-mono"
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-white bg-[#101827] px-2 py-0.5 rounded border border-[#1E293B]">
                    {item.code}
                  </span>
                  <span className="text-emerald-400 font-bold">{item.appealSuccessRate} Win</span>
                </div>
                <h4 className="text-white font-heading font-medium text-xs">{item.name}</h4>
                <p className="text-[#A7B4C7] font-body text-xs">{item.description}</p>
                <div className="p-2 rounded bg-[#070B13] border border-[#1E293B] text-[11px] text-[#20D9B7]">
                  Fix: {item.prevention}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeView === "security" && (
        <div className="space-y-4">
          <div>
            <h1 className="page-title text-2xl sm:text-[1.75rem] font-display font-bold text-[#F3FAFF] tracking-[-0.02em] text-glow-cyan">
              Enterprise Security &amp; HIPAA Controls
            </h1>
            <p className="text-[13.5px] sm:text-sm font-body text-[#A7B4C7] mt-1.5 leading-[1.6] max-w-[68ch]">
              Cryptographic safeguards, role-based access, and zero PHI retention guarantees.
            </p>
          </div>
          <SecurityComplianceSection />
        </div>
      )}
    </DashboardLayout>
  );
}
