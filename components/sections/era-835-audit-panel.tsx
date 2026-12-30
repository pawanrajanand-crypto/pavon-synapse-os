"use client";

import React, { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  SAMPLE_835_BATCHES,
  parseEra835Batch,
  buildEra835Csv,
  openExecutivePdfBrief,
  type Era835AuditReport,
} from "@/lib/era-835-audit-engine";
import { scrubX12PhiInBrowser } from "@/lib/phi-safe-harbor-scrubber";
import { useAuth } from "@/components/context/auth-context";
import {
  FileSpreadsheet,
  FileText,
  Upload,
  AlertTriangle,
  Sparkles,
  Bot,
  Code2,
  CheckCircle2,
  DollarSign,
  TrendingUp,
  ShieldCheck,
  CloudUpload,
  Scale,
} from "lucide-react";

function fmtUsd(val: number): string {
  return val.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  });
}

function priorityStyle(p: "CRITICAL" | "HIGH" | "STANDARD" | "MONITOR"): string {
  switch (p) {
    case "CRITICAL":
      return "bg-[#FB7D95]/15 text-[#FB7D95] border-[#FB7D95]/35";
    case "HIGH":
      return "bg-[#F2C97D]/15 text-[#F2C97D] border-[#F2C97D]/35";
    case "STANDARD":
      return "bg-[#67E3F9]/15 text-[#67E3F9] border-[#67E3F9]/35";
    default:
      return "bg-slate-800 text-slate-300 border-slate-700";
  }
}

export function Era835AuditPanel() {
  const router = useRouter();
  const { saveAuditReport, user } = useAuth();
  const [presetIdx, setPresetIdx] = useState(0);
  const [rawEdi, setRawEdi] = useState(SAMPLE_835_BATCHES[0].rawEdi);
  const [fileLabel, setFileLabel] = useState(SAMPLE_835_BATCHES[0].label);
  const [safeHarborEnabled, setSafeHarborEnabled] = useState(true);
  const [showRawEditor, setShowRawEditor] = useState(false);
  const [csvDownloaded, setCsvDownloaded] = useState(false);
  const [saveState, setSaveState] = useState<{ status: "idle" | "saving" | "saved" | "error"; note?: string }>({ status: "idle" });
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Client-side HIPAA Safe Harbor PHI redaction runs 100% inside the browser before parsing or saving
  const safeHarborResult = useMemo(() => {
    if (!safeHarborEnabled) return null;
    return scrubX12PhiInBrowser(rawEdi);
  }, [rawEdi, safeHarborEnabled]);

  const effectiveEdi = safeHarborResult ? safeHarborResult.scrubbedEdi : rawEdi;

  const parsed = useMemo<{ report: Era835AuditReport | null; error: string | null }>(() => {
    try {
      return { report: parseEra835Batch(effectiveEdi, fileLabel), error: null };
    } catch (err) {
      return {
        report: null,
        error: err instanceof Error ? err.message : "Failed to parse 835 ERA payload.",
      };
    }
  }, [effectiveEdi, fileLabel]);

  const handleSaveAudit = async () => {
    if (!parsed.report) return;
    setSaveState({ status: "saving" });
    const res = await saveAuditReport(
      parsed.report,
      safeHarborResult?.totalRedactions ?? 0
    );
    if (res.ok) {
      setSaveState({
        status: "saved",
        note: res.mode === "supabase" ? "Saved to Cloud (/account)" : "Saved Locally (/account)",
      });
      setTimeout(() => setSaveState({ status: "idle" }), 4000);
    } else {
      setSaveState({ status: "error", note: res.error || "Save failed" });
    }
  };

  const handleLoadPreset = (idx: number) => {
    setPresetIdx(idx);
    setRawEdi(SAMPLE_835_BATCHES[idx].rawEdi);
    setFileLabel(SAMPLE_835_BATCHES[idx].label);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setRawEdi(reader.result);
        setFileLabel(file.name);
        setPresetIdx(-1);
      }
    };
    reader.readAsText(file);
  };

  const handleDownloadCsv = () => {
    if (!parsed.report) return;
    const csv = buildEra835Csv(parsed.report);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `DCR_835_Recovery_Worklist_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    setCsvDownloaded(true);
    setTimeout(() => setCsvDownloaded(false), 2200);
  };

  const handleExportPdf = () => {
    if (!parsed.report) return;
    openExecutivePdfBrief(parsed.report);
  };

  return (
    <div className="space-y-5">
      {/* Top Batch Controls + Export Actions */}
      <div className="rounded-2xl border border-[#1E293B] bg-[#0B1220] p-4 sm:p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {SAMPLE_835_BATCHES.map((batch, idx) => (
              <button
                key={batch.id}
                type="button"
                onClick={() => handleLoadPreset(idx)}
                className={`px-3 py-1.5 rounded-xl text-xs font-mono font-semibold transition-all cursor-pointer ${
                  presetIdx === idx
                    ? "bg-[#34E8B8] text-[#070B13] shadow-[0_0_16px_rgba(255,255,255,0.28)]"
                    : "bg-[#101A2F] text-slate-300 border border-[#1E293B] hover:border-white/45"
                }`}
              >
                {batch.label}
              </button>
            ))}

            <input
              ref={fileInputRef}
              type="file"
              accept=".835,.edi,.txt,.x12"
              onChange={handleFileUpload}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="px-3 py-1.5 rounded-xl text-xs font-mono text-[#67E3F9] bg-[#0D182C] hover:bg-[#14233F] border border-[#67E3F9]/35 inline-flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>Upload .835 File</span>
            </button>

            <button
              type="button"
              onClick={() => setShowRawEditor((v) => !v)}
              className="px-3 py-1.5 rounded-xl text-xs font-mono text-slate-300 bg-[#0D1628] hover:bg-[#142038] border border-[#1E293B] inline-flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <Code2 className="w-3.5 h-3.5 text-[#B8A8FF]" />
              <span>{showRawEditor ? "Hide Raw 835" : "Edit Raw 835"}</span>
            </button>
          </div>

          {/* 1-Click Branded Export Actions */}
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              disabled={!parsed.report}
              onClick={handleDownloadCsv}
              className="px-3.5 py-2 rounded-xl text-xs font-mono font-semibold bg-[#101A2F] hover:bg-[#162440] border border-white/40 text-[#34E8B8] inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-40 transition-colors"
            >
              {csvDownloaded ? (
                <CheckCircle2 className="w-3.5 h-3.5" />
              ) : (
                <FileSpreadsheet className="w-3.5 h-3.5" />
              )}
              <span>{csvDownloaded ? "CSV Exported!" : "Export CSV Worklist"}</span>
            </button>

            <button
              type="button"
              disabled={!parsed.report}
              onClick={handleExportPdf}
              className="saas-cta-shimmer px-4 py-2 rounded-xl text-xs font-mono font-bold bg-[#34E8B8] hover:bg-[#4FF0C6] text-[#070B13] inline-flex items-center gap-1.5 shadow-[0_0_20px_rgba(255,255,255,0.25)] cursor-pointer disabled:opacity-40 transition-all"
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Executive PDF Brief</span>
            </button>

            <button
              type="button"
              disabled={!parsed.report || saveState.status === "saving"}
              onClick={handleSaveAudit}
              className="px-3.5 py-2 rounded-xl text-xs font-mono font-semibold bg-[#111C33] hover:bg-[#182747] border border-[#B8A8FF]/40 text-[#B8A8FF] inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-40 transition-colors"
            >
              <CloudUpload className="w-3.5 h-3.5" />
              <span>
                {saveState.status === "saving"
                  ? "Saving…"
                  : saveState.status === "saved"
                  ? saveState.note
                  : user
                  ? "Save to Cloud"
                  : "Save Audit"}
              </span>
            </button>

            <button
              type="button"
              onClick={() =>
                window.dispatchEvent(
                  new CustomEvent("dcr:open-audit-modal", {
                    detail: {
                      source: "835 Batch Audit Panel",
                      primaryPain: "Silent CO-45 Downcoding & PLB Offsets",
                    },
                  })
                )
              }
              className="px-3.5 py-2 rounded-xl text-xs font-mono font-semibold bg-[#0D182C] hover:bg-[#142542] border border-[#67E3F9]/40 text-[#67E3F9] inline-flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Audit My Own 835</span>
            </button>
          </div>
        </div>

        {/* Client-Side Browser HIPAA Safe Harbor PHI Scrubber Certificate Bar */}
        <div className="p-3 rounded-xl bg-[#070D1A] border border-white/30 flex flex-wrap items-center justify-between gap-3 text-[11px] font-mono">
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setSafeHarborEnabled((v) => !v)}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border font-bold cursor-pointer transition-colors ${
                safeHarborEnabled
                  ? "bg-[#34E8B8]/15 border-white/40 text-[#34E8B8]"
                  : "bg-[#F2C97D]/10 border-[#F2C97D]/35 text-[#F2C97D]"
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>
                Browser PHI Scrubber: {safeHarborEnabled ? "ACTIVE (45 CFR § 164.514)" : "OFF (Synthetic Raw)"}
              </span>
            </button>

            {safeHarborResult && (
              <span className="text-slate-300">
                Redacted locally in browser:{" "}
                <strong className="text-[#34E8B8]">{safeHarborResult.totalRedactions} identifiers</strong>{" "}
                ({safeHarborResult.categories.names} names · {safeHarborResult.categories.memberIds} IDs ·{" "}
                {safeHarborResult.categories.datesOfBirth} DOBs · {safeHarborResult.categories.addresses} addresses)
              </span>
            )}
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            {safeHarborResult && (
              <span className="text-[10px] text-[#67E3F9] px-2 py-0.5 rounded bg-[#0C1629] border border-[#1E293B]">
                Cert: {safeHarborResult.certificateId}
              </span>
            )}
            <Link href="/account" className="text-[10px] text-slate-400 hover:text-[#34E8B8] underline">
              View Saved Audits →
            </Link>
          </div>
        </div>

        {showRawEditor && (
          <div className="space-y-1.5">
            <div className="text-[11px] font-mono text-slate-400">
              Live ANSI X12 835 5010 Editor (CLP · CAS · SVC · LQ · PLB — updates KPIs &amp; exports in real time)
            </div>
            <textarea
              value={rawEdi}
              onChange={(e) => setRawEdi(e.target.value)}
              rows={8}
              spellCheck={false}
              className="w-full rounded-xl bg-[#060A13] border border-[#1E293B] focus:border-white/60 p-3 text-xs font-mono text-[#67E3F9] outline-none leading-relaxed"
            />
          </div>
        )}
      </div>

      {parsed.error && (
        <div className="p-4 rounded-xl bg-[#FB7D95]/10 border border-[#FB7D95]/40 text-xs font-mono text-[#FB7D95] flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>{parsed.error}</span>
        </div>
      )}

      {parsed.report && (
        <>
          {/* 4 Instant Audit KPI Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
            <div className="p-4 rounded-2xl bg-[#0B1220] border border-[#1E293B]">
              <div className="text-[10px] font-mono text-slate-400 uppercase tracking-wider">
                Batch Volume · {parsed.report.totalClaims} Claims
              </div>
              <div className="text-2xl font-heading font-semibold text-[#F2F6FA] mt-1 tabular-nums">
                {fmtUsd(parsed.report.totalBilled)}
              </div>
              <div className="text-[11px] font-mono text-slate-400 mt-1">
                Paid: <span className="text-slate-200">{fmtUsd(parsed.report.totalPaid)}</span>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-[#0B1220] border border-[#FB7D95]/30">
              <div className="text-[10px] font-mono text-[#FB7D95] uppercase tracking-wider">
                Denied / Adjusted Dollars
              </div>
              <div className="text-2xl font-heading font-semibold text-[#FB7D95] mt-1 tabular-nums">
                {fmtUsd(parsed.report.totalDenied)}
              </div>
              <div className="text-[11px] font-mono text-slate-400 mt-1">
                {parsed.report.deniedClaims} impacted claims parsed
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-[#0B1220] border border-white/35 shadow-[0_0_24px_rgba(255,255,255,0.12)]">
              <div className="text-[10px] font-mono text-[#34E8B8] uppercase tracking-wider flex items-center gap-1">
                <TrendingUp className="w-3 h-3" />
                Expected Cash Recovery
              </div>
              <div className="text-2xl font-heading font-semibold text-[#34E8B8] mt-1 tabular-nums">
                {fmtUsd(parsed.report.totalExpectedRecovery)}
              </div>
              <div className="text-[11px] font-mono text-[#67E3F9] mt-1">
                {Math.round(
                  (parsed.report.totalExpectedRecovery / Math.max(1, parsed.report.totalDenied)) *
                    100
                )}
                % weighted overturn yield
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-[#0B1220] border border-[#F2C97D]/30">
              <div className="text-[10px] font-mono text-[#F2C97D] uppercase tracking-wider flex items-center gap-1">
                <DollarSign className="w-3 h-3" />
                PLB Check Offsets
              </div>
              <div className="text-2xl font-heading font-semibold text-[#F2C97D] mt-1 tabular-nums">
                {fmtUsd(parsed.report.totalPlbOffsets)}
              </div>
              <div className="text-[11px] font-mono text-slate-400 mt-1">
                {parsed.report.plbAdjustments.length} silent recoupment(s) caught
              </div>
            </div>
          </div>

          {/* ANSI X12 835 BPR02 Bank Tie-Out Reconciliation Strip */}
          {parsed.report.reconciliation.bprAmount !== null && (
            <div
              className={`px-4 py-3 rounded-2xl border flex flex-wrap items-center justify-between gap-2.5 text-[11px] font-mono ${
                parsed.report.reconciliation.balanced
                  ? "bg-emerald-500/10 border-emerald-500/35 text-emerald-300"
                  : "bg-amber-500/10 border-amber-500/35 text-amber-300"
              }`}
            >
              <div className="flex flex-wrap items-center gap-2">
                {parsed.report.reconciliation.balanced ? (
                  <CheckCircle2 className="w-4 h-4 shrink-0 text-[#34E8B8]" />
                ) : (
                  <AlertTriangle className="w-4 h-4 shrink-0 text-[#F2C97D]" />
                )}
                <strong className="uppercase tracking-wider">
                  {parsed.report.reconciliation.balanced
                    ? "Bank Tie-Out: BALANCED ($0.00 Variance)"
                    : `Bank Tie-Out: Out of Balance (${fmtUsd(parsed.report.reconciliation.variance ?? 0)})`}
                </strong>
                <span className="text-slate-300">
                  BPR02: {parsed.report.reconciliation.bprAmount.toLocaleString("en-US", { style: "currency", currency: "USD" })} · CLP04 Sum: {parsed.report.reconciliation.sumClaimPaid.toLocaleString("en-US", { style: "currency", currency: "USD" })} − PLB: {parsed.report.reconciliation.sumPlbOffsets.toLocaleString("en-US", { style: "currency", currency: "USD" })}
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-2 text-[10px] text-slate-300">
                {parsed.report.reconciliation.paymentMethod && (
                  <span className="px-2 py-0.5 rounded bg-[#070D1A] border border-[#1E293B]">
                    {parsed.report.reconciliation.paymentMethod}
                  </span>
                )}
                {parsed.report.reconciliation.paymentDate && (
                  <span>EFT: {parsed.report.reconciliation.paymentDate}</span>
                )}
                {parsed.report.reconciliation.traceNumber && (
                  <span className="text-[#67E3F9]">
                    TRN: {parsed.report.reconciliation.traceNumber}
                  </span>
                )}
                {parsed.report.reconciliation.reversalsCount > 0 && (
                  <span className="px-2 py-0.5 rounded bg-rose-500/15 border border-rose-500/35 text-rose-300 font-bold">
                    {parsed.report.reconciliation.reversalsCount} Reversal(s) CLP02=22
                  </span>
                )}
              </div>
            </div>
          )}

          {/* PLB Alert Strip if detected */}
          {parsed.report.plbAdjustments.length > 0 && (
            <div className="p-4 rounded-2xl bg-[#F2C97D]/8 border border-[#F2C97D]/35 flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs">
              <div className="flex items-start gap-2.5">
                <AlertTriangle className="w-4 h-4 text-[#F2C97D] shrink-0 mt-0.5" />
                <div>
                  <span className="font-mono font-bold text-[#F2C97D] uppercase tracking-wider">
                    PLB Provider-Level Offset Intercepted:
                  </span>{" "}
                  <span className="text-slate-200">
                    {parsed.report.plbAdjustments
                      .map((p) => `${p.reasonCode}:${p.reference} (${fmtUsd(p.amount)})`)
                      .join(" · ")}
                  </span>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    {parsed.report.plbAdjustments[0].note}
                  </p>
                </div>
              </div>
              <span className="font-mono text-[10px] px-2.5 py-1 rounded-lg bg-[#070B13] border border-[#F2C97D]/30 text-[#F2C97D] shrink-0">
                Payer: {parsed.report.payerName}
              </span>
            </div>
          )}

          {/* CARC Concentration Bar Strip */}
          <div className="rounded-2xl border border-[#1E293B] bg-[#0B1220] p-4 sm:p-5">
            <div className="flex items-center justify-between mb-3 text-xs font-mono">
              <span className="text-[#F2F6FA] font-semibold flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-[#34E8B8]" />
                CARC Cash Concentration Breakdown
              </span>
              <span className="text-slate-400">Sorted by Recoverable Yield</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
              {parsed.report.carcBreakdown.slice(0, 8).map((item) => {
                const pct = Math.min(
                  100,
                  Math.round(
                    (item.expectedRecovery / Math.max(1, parsed.report!.totalExpectedRecovery)) * 100
                  )
                );
                return (
                  <div
                    key={item.code}
                    className="p-3 rounded-xl bg-[#070B13] border border-[#1E293B] space-y-1.5 font-mono text-xs"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-[#67E3F9]">{item.code}</span>
                      <span className="text-[#34E8B8] font-bold tabular-nums">
                        {fmtUsd(item.expectedRecovery)}
                      </span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-[#131F36] overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${Math.max(8, pct)}%` }}
                        transition={{ duration: 0.55 }}
                        className="h-full rounded-full bg-gradient-to-r from-[#34E8B8] to-[#67E3F9]"
                      />
                    </div>
                    <div className="text-[10px] text-slate-400 flex justify-between">
                      <span>{item.count} claim(s)</span>
                      <span>{pct}% of recovery</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Prioritized Recovery Worklist Table */}
          <div className="rounded-2xl border border-[#1E293B] bg-[#0B1220] overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#070B13] border-b border-[#1E293B] font-mono text-[10px] uppercase tracking-wider text-slate-400">
                  <tr>
                    <th className="px-4 py-3">Priority</th>
                    <th className="px-4 py-3">Claim / CPT</th>
                    <th className="px-4 py-3">CARC / RARC</th>
                    <th className="px-4 py-3 text-right">Denied</th>
                    <th className="px-4 py-3 text-right">Expected Yield</th>
                    <th className="px-4 py-3">Root Cause &amp; Remedy</th>
                    <th className="px-4 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#1E293B]/70">
                  {parsed.report.claims.map((cl) => (
                    <tr
                      key={cl.claimId}
                      className="hover:bg-[#10192D]/80 transition-colors"
                    >
                      <td className="px-4 py-3 align-top">
                        <span
                          className={`inline-block text-[10px] font-mono font-bold px-2 py-0.5 rounded border ${priorityStyle(
                            cl.priority
                          )}`}
                        >
                          {cl.priority}
                        </span>
                      </td>
                      <td className="px-4 py-3 align-top font-mono">
                        <div className="font-bold text-[#F2F6FA]">{cl.claimId}</div>
                        <div className="text-[11px] text-slate-400">
                          CPT {cl.cpt} · {cl.patient}
                        </div>
                      </td>
                      <td className="px-4 py-3 align-top font-mono">
                        <span className="font-bold text-[#FB7D95]">{cl.primaryCarc}</span>
                        <div className="text-[10px] text-[#B8A8FF]">{cl.rarcs.join(", ")}</div>
                      </td>
                      <td className="px-4 py-3 align-top text-right font-mono text-slate-200 tabular-nums">
                        {fmtUsd(cl.deniedAmount)}
                      </td>
                      <td className="px-4 py-3 align-top text-right font-mono tabular-nums">
                        <div className="font-bold text-[#34E8B8]">
                          {fmtUsd(cl.expectedRecovery)}
                        </div>
                        <div className="text-[10px] text-slate-400">{cl.overturnPct}% win</div>
                      </td>
                      <td className="px-4 py-3 align-top max-w-md">
                        <div className="font-medium text-[#F2F6FA]">{cl.category}</div>
                        <div className="text-[11px] text-slate-400 leading-snug mt-0.5">
                          {cl.nextAction}
                        </div>
                      </td>
                      <td className="px-4 py-3 align-top text-right">
                        <div className="inline-flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              const payerUp = cl.payer.toUpperCase();
                              const payerId =
                                payerUp.includes("UNITED") || payerUp.includes("UHC")
                                  ? "UHC_COMMERCIAL"
                                  : payerUp.includes("HUMANA")
                                  ? "HUMANA_MA"
                                  : payerUp.includes("AETNA")
                                  ? "AETNA_COMMERCIAL"
                                  : payerUp.includes("CIGNA")
                                  ? "CIGNA_COMMERCIAL"
                                  : payerUp.includes("BLUE") || payerUp.includes("BCBS")
                                  ? "BCBS_COMMERCIAL"
                                  : "MEDICARE_PART_B";
                              try {
                                window.sessionStorage.setItem(
                                  "pavon_pending_appeal_handoff_v1",
                                  JSON.stringify({
                                    claim_id: cl.claimId,
                                    payer_id: payerId,
                                    cpt_code: cl.cpt,
                                    carc_code: cl.primaryCarc,
                                    rarc_code: cl.rarcs[0] || "",
                                    billed_amount: cl.billed,
                                    denial_reason: `${cl.primaryCarc}: ${cl.rootCause}`,
                                  })
                                );
                              } catch {
                                // ignore storage restrictions
                              }
                              router.push("/appeals");
                            }}
                            title="Open pre-filled in Policy-Anchored Appeal Studio"
                            className="px-2.5 py-1.5 rounded-lg bg-[#35E8FF]/12 hover:bg-[#35E8FF]/25 border border-[#35E8FF]/40 text-[#67E3F9] font-mono text-[10px] font-semibold inline-flex items-center gap-1 cursor-pointer transition-colors whitespace-nowrap"
                          >
                            <Scale className="w-3 h-3" />
                            <span>Appeal</span>
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              window.dispatchEvent(
                                new CustomEvent("dcr:ask-pavon", {
                                  detail: {
                                    query: `Draft an appeal for ${cl.claimId} (${cl.payer}, CPT ${cl.cpt}, ${cl.primaryCarc}, ${fmtUsd(cl.deniedAmount)}): ${cl.rootCause}`,
                                  },
                                })
                              )
                            }
                            className="px-2.5 py-1.5 rounded-lg bg-[#34E8B8]/12 hover:bg-[#34E8B8]/25 border border-white/35 text-[#34E8B8] font-mono text-[10px] font-semibold inline-flex items-center gap-1 cursor-pointer transition-colors whitespace-nowrap"
                          >
                            <Bot className="w-3 h-3" />
                            <span>Draft</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
