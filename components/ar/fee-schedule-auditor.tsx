"use client";

import React, { useMemo, useRef, useState } from "react";
import {
  SAMPLE_CONTRACT_FEE_SCHEDULE_CSV,
  SAMPLE_REMIT_LINES_CSV,
  auditFeeScheduleVariances,
  buildVarianceDisputeCsv,
  parseContractFeeScheduleCsv,
  parseRemitLinesCsv,
} from "@/lib/fee-schedule-parser";
import { parseEra835Batch } from "@/lib/era-835-audit-engine";
import { scrubX12PhiInBrowser } from "@/lib/phi-safe-harbor-scrubber";
import {
  AlertTriangle,
  CheckCircle2,
  Database,
  Download,
  FileSpreadsheet,
  Loader2,
  Upload,
} from "lucide-react";

const STORAGE_KEY = "pavon_contract_fee_schedule_csv_v1";

function fmtMoney(n: number): string {
  return n.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export function FeeScheduleAuditor() {
  const [contractCsv, setContractCsv] = useState<string>(() => {
    if (typeof window === "undefined") return SAMPLE_CONTRACT_FEE_SCHEDULE_CSV;
    try {
      return window.localStorage.getItem(STORAGE_KEY) || SAMPLE_CONTRACT_FEE_SCHEDULE_CSV;
    } catch {
      return SAMPLE_CONTRACT_FEE_SCHEDULE_CSV;
    }
  });
  const [remitCsv, setRemitCsv] = useState<string>(SAMPLE_REMIT_LINES_CSV);
  const [contractLabel, setContractLabel] = useState("Sample Commercial Fee Schedule");
  const [remitLabel, setRemitLabel] = useState("Sample Paid Remit Lines");
  const [mpfsLoading, setMpfsLoading] = useState(false);
  const [mpfsNote, setMpfsNote] = useState<string | null>(null);
  const contractInputRef = useRef<HTMLInputElement>(null);
  const remitInputRef = useRef<HTMLInputElement>(null);
  const edi835InputRef = useRef<HTMLInputElement>(null);

  const parsed = useMemo(() => {
    try {
      const rates = parseContractFeeScheduleCsv(contractCsv);
      const lines = parseRemitLinesCsv(remitCsv);
      const summary = auditFeeScheduleVariances(rates, lines);
      return { ratesCount: rates.length, summary, error: null as string | null };
    } catch (err) {
      return {
        ratesCount: 0,
        summary: null,
        error: err instanceof Error ? err.message : "Failed to parse CSV.",
      };
    }
  }, [contractCsv, remitCsv]);

  const handleContractUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setContractCsv(reader.result);
        setContractLabel(file.name);
        try {
          window.localStorage.setItem(STORAGE_KEY, reader.result);
        } catch {
          // ignore storage quota errors
        }
      }
    };
    reader.readAsText(file);
  };

  const handleRemitUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setRemitCsv(reader.result);
        setRemitLabel(file.name);
      }
    };
    reader.readAsText(file);
  };

  const handle835Upload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== "string") return;
      try {
        // Safe Harbor scrub strictly inside browser before parsing paid lines
        const safe = scrubX12PhiInBrowser(reader.result).scrubbedEdi;
        const report = parseEra835Batch(safe, file.name);
        const payerCodeGuess = report.payerName.toUpperCase().includes("UHC") ||
          report.payerName.toUpperCase().includes("UNITED")
          ? "87726"
          : report.payerName.toUpperCase().includes("AETNA")
          ? "60054"
          : report.payerName.toUpperCase().includes("CIGNA")
          ? "62308"
          : report.payerName.toUpperCase().includes("BLUE") ||
            report.payerName.toUpperCase().includes("BCBS")
          ? "00590"
          : report.payerName.toUpperCase().includes("HUMANA")
          ? "61101"
          : "87726";
        const converted = [
          "claim_id,payer_id,cpt_code,modifier,billed_amount,paid_amount",
          ...report.claims.map((c) =>
            [
              c.claimId,
              payerCodeGuess,
              c.cpt,
              "",
              c.billed.toFixed(2),
              c.paid.toFixed(2),
            ].join(",")
          ),
        ].join("\n");
        setRemitCsv(converted);
        setRemitLabel(`${file.name} (${report.claims.length} Safe Harbor 835 claims)`);
      } catch (err) {
        setRemitLabel(
          `835 parse error: ${err instanceof Error ? err.message : "invalid file"}`
        );
      }
    };
    reader.readAsText(file);
  };

  const handleUseMpfsBenchmark = async () => {
    setMpfsLoading(true);
    setMpfsNote(null);
    try {
      const lines = parseRemitLinesCsv(remitCsv);
      const uniqueKeys = new Map<string, { cpt: string; mod: string; payerId: string }>();
      for (const l of lines) {
        const mod = (l.modifier || "").trim().toUpperCase();
        const cpt = (l.cptCode || "").trim().toUpperCase();
        const payerId = (l.payerId || "").trim() || "00882";
        if (!/^[A-Z0-9]{5}$/.test(cpt)) continue;
        uniqueKeys.set(`${payerId}|${cpt}|${mod}`, { cpt, mod, payerId });
      }
      if (uniqueKeys.size === 0) {
        setMpfsNote("No valid CPT codes found in current paid lines.");
        return;
      }

      const rows: string[] = ["payer_id,cpt_code,modifier,allowed_amount,effective_date"];
      let matched = 0;
      let loadedAny = false;
      for (const item of uniqueKeys.values()) {
        const res = await fetch(
          `/api/cms-rules?rvu=${encodeURIComponent(item.cpt)}${item.mod ? `&mod=${encodeURIComponent(item.mod)}` : ""}`
        );
        if (!res.ok) continue;
        const data = (await res.json()) as {
          loaded?: boolean;
          found?: boolean;
          nonFacAllowed?: number;
        };
        if (data.loaded) loadedAny = true;
        if (data.found && typeof data.nonFacAllowed === "number" && data.nonFacAllowed > 0) {
          rows.push(`${item.payerId},${item.cpt},${item.mod},${data.nonFacAllowed.toFixed(2)},2027-01-01`);
          matched++;
        }
      }

      if (!loadedAny) {
        setMpfsNote("CY2027 MPFS RVU table is not loaded on this host — upload a contract CSV instead.");
        return;
      }
      if (matched === 0) {
        setMpfsNote("No matching MPFS RVU rates found for these CPT codes.");
        return;
      }
      setContractCsv(rows.join("\n"));
      setContractLabel(`CY2027 Medicare MPFS Benchmark (${matched} CPTs)`);
      setMpfsNote(`Loaded ${matched} CY2027 Medicare non-facility allowed rate(s) from PPRRVU2027_Jan.`);
    } catch {
      setMpfsNote("Could not reach /api/cms-rules for MPFS benchmark.");
    } finally {
      setMpfsLoading(false);
    }
  };

  const handleExportCsv = () => {
    if (!parsed.summary) return;
    const csv = buildVarianceDisputeCsv(parsed.summary);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `PavON_CO45_Contract_Variance_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="rounded-2xl border border-slate-300 dark:border-white/15 bg-white/85 dark:bg-[#0B1220]/90 backdrop-blur-2xl p-4 sm:p-6 space-y-4">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div>
          <div className="inline-flex items-center gap-1.5 text-[10px] font-mono font-bold uppercase tracking-wider text-sky-700 dark:text-[#67E3F9]">
            <FileSpreadsheet className="w-3.5 h-3.5" />
            Live Contract Fee-Schedule CSV Upload &amp; CO-45 Variance Engine
          </div>
          <h3 className="text-base sm:text-lg font-heading font-semibold text-slate-900 dark:text-white mt-0.5">
            Compare Real Paid Lines Against Your Contracted Allowed Rates
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            100% browser-local CSV audit (saved contract rates persist in localStorage — zero patient PHI needed).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 font-mono text-[11px]">
          <input
            ref={contractInputRef}
            type="file"
            accept=".csv,.txt"
            onChange={handleContractUpload}
            className="hidden"
          />
          <button
            type="button"
            disabled={mpfsLoading}
            onClick={handleUseMpfsBenchmark}
            className="px-3 py-1.5 rounded-lg bg-violet-500/15 border border-violet-500/40 text-violet-700 dark:text-violet-300 hover:bg-violet-500/25 inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
          >
            {mpfsLoading ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Database className="w-3.5 h-3.5" />
            )}
            <span>Use CY2027 MPFS Benchmark</span>
          </button>

          <button
            type="button"
            onClick={() => contractInputRef.current?.click()}
            className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-[#101A2F] border border-slate-300 dark:border-[#223356] text-slate-800 dark:text-slate-200 hover:border-[#35E8FF]/60 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5 text-[#35E8FF]" />
            <span>Upload Contract CSV</span>
          </button>

          <input
            ref={remitInputRef}
            type="file"
            accept=".csv,.txt"
            onChange={handleRemitUpload}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => remitInputRef.current?.click()}
            className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-[#101A2F] border border-slate-300 dark:border-[#223356] text-slate-800 dark:text-slate-200 hover:border-emerald-500/60 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5 text-emerald-500" />
            <span>Upload Paid CSV</span>
          </button>

          <input
            ref={edi835InputRef}
            type="file"
            accept=".835,.edi,.x12,.txt"
            onChange={handle835Upload}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => edi835InputRef.current?.click()}
            className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-[#101A2F] border border-slate-300 dark:border-[#223356] text-slate-800 dark:text-slate-200 hover:border-amber-500/60 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5 text-amber-500" />
            <span>Upload .835 ERA</span>
          </button>

          {parsed.summary && (
            <button
              type="button"
              onClick={handleExportCsv}
              className="px-3 py-1.5 rounded-lg bg-emerald-500/15 border border-emerald-500/40 text-emerald-800 dark:text-[#34E8B8] hover:bg-emerald-500/25 inline-flex items-center gap-1.5 font-semibold cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export Dispute CSV</span>
            </button>
          )}
        </div>
      </div>

      <div className="text-[10.5px] font-mono text-slate-500 dark:text-slate-400 flex flex-wrap gap-x-4 gap-y-1">
        <span>Contract: <strong className="text-slate-800 dark:text-slate-200">{contractLabel}</strong> ({parsed.ratesCount} rates)</span>
        <span>Remit: <strong className="text-slate-800 dark:text-slate-200">{remitLabel}</strong></span>
        <span>Columns: <code>payer_id,cpt_code,modifier,allowed_amount,effective_date</code></span>
      </div>

      {mpfsNote && (
        <div className="px-3 py-2 rounded-lg bg-violet-500/10 border border-violet-500/30 text-[11px] font-mono text-violet-700 dark:text-violet-300">
          {mpfsNote}
        </div>
      )}

      {parsed.error && (
        <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/35 text-xs font-mono text-rose-700 dark:text-rose-300 flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>{parsed.error}</span>
        </div>
      )}

      {parsed.summary && (
        <>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 font-mono">
            <div className="p-3 rounded-xl bg-slate-50 dark:bg-[#060A13] border border-slate-200 dark:border-white/15">
              <div className="text-[10px] uppercase text-slate-500 dark:text-slate-400">Matched Lines</div>
              <div className="text-lg font-bold text-slate-900 dark:text-white mt-0.5 tabular-nums">
                {parsed.summary.matchedLines} / {parsed.summary.totalLines}
              </div>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 dark:bg-[#060A13] border border-rose-500/30">
              <div className="text-[10px] uppercase text-rose-700 dark:text-rose-400">Total Underpaid</div>
              <div className="text-lg font-bold text-rose-700 dark:text-rose-400 mt-0.5 tabular-nums">
                {fmtMoney(parsed.summary.totalUnderpaidDollars)}
              </div>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 dark:bg-[#060A13] border border-emerald-500/30">
              <div className="text-[10px] uppercase text-emerald-700 dark:text-[#34E8B8]">Balanced Lines</div>
              <div className="text-lg font-bold text-emerald-700 dark:text-[#34E8B8] mt-0.5 tabular-nums">
                {parsed.summary.balancedCount}
              </div>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 dark:bg-[#060A13] border border-amber-500/30">
              <div className="text-[10px] uppercase text-amber-800 dark:text-amber-300">No Contract Rate</div>
              <div className="text-lg font-bold text-amber-800 dark:text-amber-300 mt-0.5 tabular-nums">
                {parsed.summary.unmatchedCount}
              </div>
            </div>
          </div>

          <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-white/15">
            <table className="w-full text-left border-collapse text-[11px] font-mono">
              <thead>
                <tr className="bg-slate-100 dark:bg-[#101A2F] text-slate-600 dark:text-slate-300 uppercase text-[10px] border-b border-slate-200 dark:border-white/10">
                  <th className="py-2 px-3">Claim</th>
                  <th className="py-2 px-3">Payer</th>
                  <th className="py-2 px-3">CPT</th>
                  <th className="py-2 px-3 text-right">Billed</th>
                  <th className="py-2 px-3 text-right">Allowed</th>
                  <th className="py-2 px-3 text-right">Paid</th>
                  <th className="py-2 px-3 text-right">CO-45 Variance</th>
                  <th className="py-2 px-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-white/10">
                {parsed.summary.results.map((r, i) => (
                  <tr key={`${r.claimId}-${i}`} className="bg-white/60 dark:bg-[#060A13]/70">
                    <td className="py-2 px-3 font-bold text-slate-900 dark:text-white whitespace-nowrap">{r.claimId}</td>
                    <td className="py-2 px-3 text-slate-700 dark:text-slate-300">{r.payerId}</td>
                    <td className="py-2 px-3 text-sky-700 dark:text-[#67E3F9]">
                      {r.cptCode}{r.modifier ? `-${r.modifier}` : ""}
                    </td>
                    <td className="py-2 px-3 text-right tabular-nums text-slate-600 dark:text-slate-400">
                      {fmtMoney(r.billedAmount)}
                    </td>
                    <td className="py-2 px-3 text-right tabular-nums text-slate-900 dark:text-white">
                      {r.expectedAllowed !== null ? fmtMoney(r.expectedAllowed) : "—"}
                    </td>
                    <td className="py-2 px-3 text-right tabular-nums text-slate-800 dark:text-slate-200">
                      {fmtMoney(r.actualPaid)}
                    </td>
                    <td
                      className={`py-2 px-3 text-right font-bold tabular-nums ${
                        r.status === "UNDERPAID"
                          ? "text-rose-700 dark:text-rose-400"
                          : r.status === "BALANCED"
                          ? "text-emerald-700 dark:text-[#34E8B8]"
                          : "text-slate-500 dark:text-slate-400"
                      }`}
                    >
                      {r.varianceDollars !== null ? fmtMoney(r.varianceDollars) : "—"}
                    </td>
                    <td className="py-2 px-3 whitespace-nowrap">
                      {r.status === "UNDERPAID" ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-rose-500/15 border border-rose-500/35 text-rose-700 dark:text-rose-300 text-[10px] font-bold">
                          UNDERPAID
                        </span>
                      ) : r.status === "BALANCED" ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-500/15 border border-emerald-500/35 text-emerald-700 dark:text-[#34E8B8] text-[10px] font-bold">
                          <CheckCircle2 className="w-3 h-3" /> BALANCED
                        </span>
                      ) : r.status === "OVERPAID" ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-sky-500/15 border border-sky-500/35 text-sky-700 dark:text-[#67E3F9] text-[10px] font-bold">
                          OVERPAID
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-amber-500/15 border border-amber-500/35 text-amber-800 dark:text-amber-300 text-[10px] font-bold">
                          NO RATE
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
