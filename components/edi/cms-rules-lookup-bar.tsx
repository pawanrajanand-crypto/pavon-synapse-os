"use client";

import React, { useEffect, useState } from "react";
import { Search, ShieldCheck, AlertTriangle, Loader2, Database } from "lucide-react";

interface RulesetStatus {
  icd10?: { loaded: boolean; count: number; version?: string };
  ncciPtp?: { loaded: boolean; count: number; version?: string };
  ncciOph?: { loaded: boolean; count: number; version?: string };
  curatedFallbackCounts?: { deletedIcd10Codes: number; ncciModifierRules: number };
}

interface IcdResult {
  ok: boolean;
  source?: string;
  code?: string;
  valid?: boolean | null;
  description?: string | null;
  deletedReplacementHint?: string | null;
  error?: string;
}

interface NcciResult {
  ok: boolean;
  source?: string;
  table?: string;
  cptA?: string;
  cptB?: string;
  bundled?: boolean;
  ccmi?: string | null;
  bypassAllowedWithModifier?: boolean | null;
  effectiveDate?: string | null;
  requiredModifier?: string | null;
  rationale?: string | null;
  error?: string;
}

export function CmsRulesLookupBar() {
  const [status, setStatus] = useState<RulesetStatus | null>(null);
  const [icdInput, setIcdInput] = useState("M54.50");
  const [icdResult, setIcdResult] = useState<IcdResult | null>(null);
  const [icdLoading, setIcdLoading] = useState(false);

  const [cptA, setCptA] = useState("29881");
  const [cptB, setCptB] = useState("29870");
  const [ncciTable, setNcciTable] = useState<"pra" | "oph">("pra");
  const [ncciResult, setNcciResult] = useState<NcciResult | null>(null);
  const [ncciLoading, setNcciLoading] = useState(false);

  useEffect(() => {
    fetch("/api/cms-rules")
      .then((r) => r.json())
      .then((d) => setStatus(d as RulesetStatus))
      .catch(() => null);
  }, []);

  const checkIcd = async (e?: React.FormEvent) => {
    e?.preventDefault();
    const val = icdInput.trim();
    if (!val) return;
    setIcdLoading(true);
    try {
      const res = await fetch(`/api/cms-rules?icd10=${encodeURIComponent(val)}`);
      const data = (await res.json()) as IcdResult;
      setIcdResult(data);
    } catch {
      setIcdResult({ ok: false, error: "Could not reach /api/cms-rules." });
    } finally {
      setIcdLoading(false);
    }
  };

  const checkNcci = async (e?: React.FormEvent) => {
    e?.preventDefault();
    const a = cptA.trim().toUpperCase();
    const b = cptB.trim().toUpperCase();
    if (!a || !b) return;
    setNcciLoading(true);
    try {
      const res = await fetch(
        `/api/cms-rules?cptA=${encodeURIComponent(a)}&cptB=${encodeURIComponent(b)}&table=${ncciTable}`
      );
      const data = (await res.json()) as NcciResult;
      setNcciResult(data);
    } catch {
      setNcciResult({ ok: false, error: "Could not reach /api/cms-rules." });
    } finally {
      setNcciLoading(false);
    }
  };

  return (
    <div className="mb-4 p-3.5 sm:p-4 rounded-2xl bg-[#070B13] border border-[#1E293B] space-y-3 font-sans">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-mono font-semibold text-white">
          <Database className="w-3.5 h-3.5 text-[#34E8B8]" />
          <span>CMS Code &amp; NCCI PTP Lookup</span>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-[10px] font-mono">
          <span className="px-2 py-0.5 rounded bg-white/[0.05] border border-[#1E293B] text-slate-300">
            ICD-10:{" "}
            {status?.icd10?.loaded
              ? `${status.icd10.count.toLocaleString()} (${status.icd10.version})`
              : `${status?.curatedFallbackCounts?.deletedIcd10Codes ?? 4} curated`}
          </span>
          <span className="px-2 py-0.5 rounded bg-white/[0.05] border border-[#1E293B] text-slate-300">
            PRA 837P:{" "}
            {status?.ncciPtp?.loaded
              ? status.ncciPtp.count.toLocaleString()
              : `${status?.curatedFallbackCounts?.ncciModifierRules ?? 10} curated`}
          </span>
          {status?.ncciOph?.loaded && (
            <span className="px-2 py-0.5 rounded bg-white/[0.05] border border-[#1E293B] text-slate-300">
              OPH 837I: {status.ncciOph.count.toLocaleString()}
            </span>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
        {/* ICD-10-CM Check */}
        <form onSubmit={checkIcd} className="space-y-1.5">
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={icdInput}
              onChange={(e) => setIcdInput(e.target.value)}
              placeholder="ICD-10-CM (e.g. M54.50)"
              aria-label="ICD-10-CM code"
              className="flex-1 min-w-0 px-3 py-1.5 rounded-lg bg-[#0D1628] border border-[#1E293B] focus:border-[#34E8B8]/60 outline-none text-xs font-mono text-white"
            />
            <button
              type="submit"
              disabled={icdLoading}
              className="px-3 py-1.5 rounded-lg bg-[#34E8B8]/15 hover:bg-[#34E8B8]/25 border border-[#34E8B8]/40 text-[#34E8B8] text-xs font-mono font-semibold inline-flex items-center gap-1.5 cursor-pointer shrink-0 disabled:opacity-60"
            >
              {icdLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Search className="w-3.5 h-3.5" />}
              <span>Check DX</span>
            </button>
          </div>
          {icdResult && (
            <div
              className={`text-[11px] font-mono px-2.5 py-1.5 rounded-lg border flex items-start gap-1.5 ${
                !icdResult.ok || icdResult.valid === false
                  ? "bg-rose-500/10 border-rose-500/35 text-rose-300"
                  : icdResult.valid === true
                  ? "bg-emerald-500/10 border-emerald-500/35 text-emerald-300"
                  : "bg-slate-800/70 border-[#1E293B] text-slate-300"
              }`}
            >
              {icdResult.valid === true ? (
                <ShieldCheck className="w-3.5 h-3.5 shrink-0 mt-0.5" />
              ) : (
                <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
              )}
              <span>
                {!icdResult.ok
                  ? icdResult.error
                  : icdResult.valid === true
                  ? `${icdResult.code} valid — ${icdResult.description}`
                  : icdResult.valid === false
                  ? `${icdResult.code} invalid/deleted${icdResult.deletedReplacementHint ? ` (use ${icdResult.deletedReplacementHint})` : ""}`
                  : `${icdResult.code} not in curated deleted list (${icdResult.source})`}
              </span>
            </div>
          )}
        </form>

        {/* NCCI PTP Pair Check */}
        <form onSubmit={checkNcci} className="space-y-1.5">
          <div className="flex items-center gap-1.5">
            <input
              type="text"
              value={cptA}
              onChange={(e) => setCptA(e.target.value.toUpperCase())}
              placeholder="CPT 1"
              maxLength={5}
              aria-label="First CPT or HCPCS code"
              className="w-24 px-2.5 py-1.5 rounded-lg bg-[#0D1628] border border-[#1E293B] focus:border-[#67E3F9]/60 outline-none text-xs font-mono text-white"
            />
            <span className="text-slate-500 font-mono text-xs">/</span>
            <input
              type="text"
              value={cptB}
              onChange={(e) => setCptB(e.target.value.toUpperCase())}
              placeholder="CPT 2"
              maxLength={5}
              aria-label="Second CPT or HCPCS code"
              className="w-24 px-2.5 py-1.5 rounded-lg bg-[#0D1628] border border-[#1E293B] focus:border-[#67E3F9]/60 outline-none text-xs font-mono text-white"
            />
            <select
              value={ncciTable}
              onChange={(e) => setNcciTable(e.target.value === "oph" ? "oph" : "pra")}
              aria-label="NCCI table type"
              className="px-2 py-1.5 rounded-lg bg-[#0D1628] border border-[#1E293B] text-[11px] font-mono text-slate-200 outline-none cursor-pointer"
            >
              <option value="pra">PRA (837P)</option>
              <option value="oph">OPH (837I)</option>
            </select>
            <button
              type="submit"
              disabled={ncciLoading}
              className="px-3 py-1.5 rounded-lg bg-[#67E3F9]/15 hover:bg-[#67E3F9]/25 border border-[#67E3F9]/40 text-[#67E3F9] text-xs font-mono font-semibold inline-flex items-center gap-1.5 cursor-pointer shrink-0 disabled:opacity-60"
            >
              {ncciLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Search className="w-3.5 h-3.5" />}
              <span>Check Pair</span>
            </button>
          </div>
          {ncciResult && (
            <div
              className={`text-[11px] font-mono px-2.5 py-1.5 rounded-lg border flex items-start gap-1.5 ${
                !ncciResult.ok || ncciResult.ccmi === "0"
                  ? "bg-rose-500/10 border-rose-500/35 text-rose-300"
                  : ncciResult.bundled
                  ? "bg-amber-500/10 border-amber-500/35 text-amber-200"
                  : "bg-emerald-500/10 border-emerald-500/35 text-emerald-300"
              }`}
            >
              {ncciResult.bundled || !ncciResult.ok ? (
                <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
              ) : (
                <ShieldCheck className="w-3.5 h-3.5 shrink-0 mt-0.5" />
              )}
              <span>
                {!ncciResult.ok
                  ? ncciResult.error
                  : ncciResult.bundled
                  ? `${ncciResult.cptA}/${ncciResult.cptB} (${ncciResult.table?.toUpperCase() || "CURATED"}): CCMI=${ncciResult.ccmi} — ${
                      ncciResult.ccmi === "0"
                        ? "Modifier bypass NOT allowed"
                        : `Modifier required${ncciResult.requiredModifier ? ` (${ncciResult.requiredModifier})` : " (verify distinct service)"}`
                    }${ncciResult.effectiveDate ? ` · eff ${ncciResult.effectiveDate}` : ""}`
                  : `${ncciResult.cptA}/${ncciResult.cptB}: no active ${ncciResult.table?.toUpperCase() || ""} PTP edit found`}
              </span>
            </div>
          )}
        </form>
      </div>
    </div>
  );
}
