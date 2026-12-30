"use client";

import React, { useMemo, useRef, useState } from "react";
import {
  SAMPLE_835_BATCHES,
  parseEra835Batch,
  type Era835AuditReport,
} from "@/lib/era-835-audit-engine";
import { detectRemitAnomalies } from "@/lib/remit-anomaly-detector";
import { scrubX12PhiInBrowser } from "@/lib/phi-safe-harbor-scrubber";
import { Activity, AlertTriangle, CheckCircle2, Upload } from "lucide-react";

function fmtUsd(v: number): string {
  return v.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export function RemitAnomalyRadar() {
  const [reports, setReports] = useState<Era835AuditReport[]>(() =>
    SAMPLE_835_BATCHES.map((b) => parseEra835Batch(b.rawEdi, b.label))
  );
  const [sourceLabel, setSourceLabel] = useState("2 Built-In Synthetic 835 Batches");
  const [uploadError, setUploadError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const report = useMemo(
    () => detectRemitAnomalies(reports),
    [reports]
  );

  const handleMultiUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;
    setUploadError(null);
    const parsed: Era835AuditReport[] = [];
    for (const file of files) {
      try {
        const text = await file.text();
        // Zero-PHI Safe Harbor scrub strictly inside browser before anomaly aggregation
        const safe = scrubX12PhiInBrowser(text).scrubbedEdi;
        parsed.push(parseEra835Batch(safe, file.name));
      } catch (err) {
        setUploadError(
          `Skipped ${file.name}: ${err instanceof Error ? err.message : "invalid 835"}`
        );
      }
    }
    if (parsed.length > 0) {
      setReports(parsed);
      setSourceLabel(`${parsed.length} Uploaded .835 Batch(es) (Safe Harbor Scrubbed)`);
    }
  };

  return (
    <div className="rounded-2xl border border-slate-300 dark:border-white/15 bg-white/85 dark:bg-[#0B1220]/90 backdrop-blur-2xl p-4 sm:p-6 space-y-4">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div>
          <div className="inline-flex items-center gap-1.5 text-[10px] font-mono font-bold uppercase tracking-wider text-rose-700 dark:text-[#FB7D95]">
            <Activity className="w-3.5 h-3.5" />
            Live Multi-Batch 835 Anomaly &amp; Silent-Recoupment Radar
          </div>
          <h3 className="text-base sm:text-lg font-heading font-semibold text-slate-900 dark:text-white mt-0.5">
            Detect E&amp;M Downcoding, Micro-PLB Clawbacks &amp; CO-45 Spikes Across Batches
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            Select 1 or more real <code>.835</code> files simultaneously — scrubbed client-side, computed strictly on actual parsed claims.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 font-mono text-[11px]">
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept=".835,.edi,.x12,.txt"
            onChange={(e) => void handleMultiUpload(e)}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="px-3.5 py-2 rounded-xl bg-rose-500/15 border border-rose-500/40 text-rose-800 dark:text-[#FB7D95] font-semibold hover:bg-rose-500/25 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Scan Multiple .835 Files</span>
          </button>
        </div>
      </div>

      <div className="text-[10.5px] font-mono text-slate-500 dark:text-slate-400">
        Source: <strong className="text-slate-800 dark:text-slate-200">{sourceLabel}</strong> · {report.batchesScanned} batch(es) · {report.totalClaimsScanned} claims scanned
      </div>

      {uploadError && (
        <div className="p-2.5 rounded-lg bg-amber-500/10 border border-amber-500/35 text-[11px] font-mono text-amber-800 dark:text-amber-300">
          {uploadError}
        </div>
      )}

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 font-mono">
        <div className="p-3 rounded-xl bg-slate-50 dark:bg-[#060A13] border border-slate-200 dark:border-white/15">
          <div className="text-[10px] uppercase text-slate-500">Flags Raised</div>
          <div className="text-lg font-bold text-slate-900 dark:text-white mt-0.5 tabular-nums">
            {report.anomalyCount}
          </div>
        </div>
        <div className="p-3 rounded-xl bg-slate-50 dark:bg-[#060A13] border border-amber-500/30">
          <div className="text-[10px] uppercase text-amber-800 dark:text-amber-300">Micro-PLBs (≤$100)</div>
          <div className="text-lg font-bold text-amber-800 dark:text-amber-300 mt-0.5 tabular-nums">
            {report.microPlbCount} ({fmtUsd(report.microPlbDollars)})
          </div>
        </div>
        <div className="p-3 rounded-xl bg-slate-50 dark:bg-[#060A13] border border-rose-500/30">
          <div className="text-[10px] uppercase text-rose-700 dark:text-rose-400">All PLB Offsets</div>
          <div className="text-lg font-bold text-rose-700 dark:text-rose-400 mt-0.5 tabular-nums">
            {fmtUsd(report.allPlbDollars)}
          </div>
        </div>
        <div className="p-3 rounded-xl bg-slate-50 dark:bg-[#060A13] border border-sky-500/30">
          <div className="text-[10px] uppercase text-sky-700 dark:text-[#67E3F9]">Reversals (CLP02=22)</div>
          <div className="text-lg font-bold text-sky-700 dark:text-[#67E3F9] mt-0.5 tabular-nums">
            {report.reversalsCount}
          </div>
        </div>
      </div>

      {/* Micro-PLB Cluster Findings */}
      {report.microPlbClusters.length > 0 && (
        <div className="rounded-xl border border-amber-500/35 bg-amber-500/8 p-3.5 space-y-2 text-xs font-mono">
          <div className="font-bold text-amber-800 dark:text-amber-300 flex items-center gap-1.5">
            <AlertTriangle className="w-4 h-4" />
            Stealth Micro-PLB Clusters Detected (≤ $100 Each)
          </div>
          {report.microPlbClusters.map((c, idx) => (
            <div key={`${c.payer}-${c.reasonCode}-${idx}`} className="flex flex-wrap justify-between gap-2 text-[11px] text-slate-800 dark:text-slate-200">
              <span>
                <strong>{c.payer}</strong> · Code <code>{c.reasonCode}</code> × {c.occurrences} ({c.references.join(", ")})
              </span>
              <span className="font-bold text-rose-700 dark:text-rose-400 tabular-nums">
                -{fmtUsd(c.totalDollars)}
              </span>
            </div>
          ))}
        </div>
      )}

      {/* Payer CO-45 Adjustment Concentration */}
      {report.co45Spikes.length > 0 && (
        <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-white/15">
          <table className="w-full text-left text-[11px] font-mono border-collapse">
            <thead>
              <tr className="bg-slate-100 dark:bg-[#101A2F] text-slate-600 dark:text-slate-300 uppercase text-[10px] border-b border-slate-200 dark:border-white/10">
                <th className="py-2 px-3">Payer</th>
                <th className="py-2 px-3 text-right">Billed</th>
                <th className="py-2 px-3 text-right">CO-45 Total</th>
                <th className="py-2 px-3 text-right">% of Billed</th>
                <th className="py-2 px-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-white/10">
              {report.co45Spikes.map((row) => (
                <tr key={row.payer} className="bg-white/60 dark:bg-[#060A13]/70">
                  <td className="py-2 px-3 font-semibold text-slate-900 dark:text-white">{row.payer}</td>
                  <td className="py-2 px-3 text-right tabular-nums text-slate-600 dark:text-slate-400">{fmtUsd(row.totalBilled)}</td>
                  <td className="py-2 px-3 text-right tabular-nums text-slate-900 dark:text-white">{fmtUsd(row.co45Dollars)}</td>
                  <td className="py-2 px-3 text-right tabular-nums font-bold">{row.co45PctOfBilled.toFixed(1)}%</td>
                  <td className="py-2 px-3">
                    {row.flagged ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-rose-500/15 border border-rose-500/35 text-rose-700 dark:text-rose-300 text-[10px] font-bold">
                        SPIKE ALERT
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-500/15 border border-emerald-500/35 text-emerald-700 dark:text-[#34E8B8] text-[10px] font-bold">
                        <CheckCircle2 className="w-3 h-3" /> NORMAL
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* E&M Bell-Curve Shift Check */}
      {report.emShifts.length > 0 && (
        <div className="space-y-1.5 text-[11px] font-mono">
          <div className="text-slate-500 dark:text-slate-400 uppercase text-[10px] font-bold">
            E&amp;M Coding Distribution (Flags if ≥ 3 E&amp;M claims &amp; ≥ 65% are Level ≤ 3)
          </div>
          {report.emShifts.map((e) => (
            <div
              key={e.payer}
              className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-lg bg-slate-50 dark:bg-[#060A13] border border-slate-200 dark:border-white/15"
            >
              <span className="text-slate-900 dark:text-white font-semibold">{e.payer}</span>
              <span className="text-slate-600 dark:text-slate-300">
                Lvl ≤3: {e.level3OrLower} ({e.lowLevelSharePct}%) · Lvl ≥4: {e.level4OrHigher} ({e.highLevelSharePct}%)
              </span>
              <span
                className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                  e.flaggedDowncodingRisk
                    ? "bg-rose-500/15 text-rose-700 dark:text-rose-300 border border-rose-500/35"
                    : "bg-emerald-500/15 text-emerald-700 dark:text-[#34E8B8] border border-emerald-500/35"
                }`}
              >
                {e.flaggedDowncodingRisk ? "DOWNCODE RISK" : "IN RANGE"}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
