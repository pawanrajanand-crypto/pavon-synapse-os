"use client";

import React, { useEffect, useState } from "react";
import { Search, ShieldCheck, AlertTriangle, Loader2, Database } from "lucide-react";

interface RulesetStatus {
  icd10?: { loaded: boolean; count: number; version?: string };
  ncciPtp?: { loaded: boolean; count: number; version?: string };
  ncciOph?: { loaded: boolean; count: number; version?: string };
  muePra?: { loaded: boolean; count: number; version?: string };
  mueOph?: { loaded: boolean; count: number; version?: string };
  mueDme?: { loaded: boolean; count: number; version?: string };
  mpfsRvu?: { loaded: boolean; count: number; version?: string };
  partBAsp?: { loaded: boolean; count: number; notPayableCount?: number; version?: string };
  curatedFallbackCounts?: { deletedIcd10Codes: number; ncciModifierRules: number };
}

interface AspResult {
  ok: boolean;
  loaded?: boolean;
  found?: boolean;
  hcpcs?: string;
  description?: string;
  dosage?: string;
  paymentLimit?: number;
  coinsurancePct?: number;
  notPayableUnderPartB?: boolean;
  notPayableReason?: string;
  error?: string;
}

interface RvuResult {
  ok: boolean;
  loaded?: boolean;
  found?: boolean;
  hcpcs?: string;
  mod?: string;
  description?: string;
  statusCode?: string;
  workRvu?: number;
  nonFacAllowed?: number;
  facAllowed?: number;
  globalDays?: string;
  bilatSurg?: string;
  isAddOn?: boolean;
  error?: string;
}

interface MueResult {
  ok: boolean;
  table?: string;
  cpt?: string;
  loaded?: boolean;
  found?: boolean;
  maxUnits?: number | null;
  mai?: string | null;
  maiLabel?: string | null;
  rationale?: string | null;
  error?: string;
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

  const [mueCpt, setMueCpt] = useState("99214");
  const [mueTable, setMueTable] = useState<"pra" | "oph" | "dme">("pra");
  const [mueResult, setMueResult] = useState<MueResult | null>(null);
  const [mueLoading, setMueLoading] = useState(false);

  const [rvuCpt, setRvuCpt] = useState("27447");
  const [rvuMod, setRvuMod] = useState("");
  const [rvuResult, setRvuResult] = useState<RvuResult | null>(null);
  const [rvuLoading, setRvuLoading] = useState(false);

  const [aspCpt, setAspCpt] = useState("J9271");
  const [aspResult, setAspResult] = useState<AspResult | null>(null);
  const [aspLoading, setAspLoading] = useState(false);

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

  const checkMue = async (e?: React.FormEvent) => {
    e?.preventDefault();
    const c = mueCpt.trim().toUpperCase();
    if (!c) return;
    setMueLoading(true);
    try {
      const res = await fetch(`/api/cms-rules?mue=${encodeURIComponent(c)}&table=${mueTable}`);
      const data = (await res.json()) as MueResult;
      setMueResult(data);
    } catch {
      setMueResult({ ok: false, error: "Could not reach /api/cms-rules." });
    } finally {
      setMueLoading(false);
    }
  };

  const checkRvu = async (e?: React.FormEvent) => {
    e?.preventDefault();
    const c = rvuCpt.trim().toUpperCase();
    if (!c) return;
    setRvuLoading(true);
    try {
      const m = rvuMod.trim().toUpperCase();
      const res = await fetch(
        `/api/cms-rules?rvu=${encodeURIComponent(c)}${m ? `&mod=${encodeURIComponent(m)}` : ""}`
      );
      const data = (await res.json()) as RvuResult;
      setRvuResult(data);
    } catch {
      setRvuResult({ ok: false, error: "Could not reach /api/cms-rules." });
    } finally {
      setRvuLoading(false);
    }
  };

  const checkAsp = async (e?: React.FormEvent) => {
    e?.preventDefault();
    const c = aspCpt.trim().toUpperCase();
    if (!c) return;
    setAspLoading(true);
    try {
      const res = await fetch(`/api/cms-rules?asp=${encodeURIComponent(c)}`);
      const data = (await res.json()) as AspResult;
      setAspResult(data);
    } catch {
      setAspResult({ ok: false, error: "Could not reach /api/cms-rules." });
    } finally {
      setAspLoading(false);
    }
  };

  return (
    <div className="mb-4 p-4 sm:p-5 rounded-2xl bg-white/85 dark:bg-[#080E1A]/95 border border-slate-200 dark:border-white/[0.10] shadow-[0_12px_32px_-16px_rgba(2,6,23,0.45),inset_0_1px_0_rgba(255,255,255,0.06)] space-y-4 font-sans">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200 dark:border-white/[0.08]">
        <div className="flex items-center gap-2 text-xs font-mono font-semibold text-slate-900 dark:text-white tracking-tight">
          <span className="p-1 rounded-md bg-emerald-500/12 border border-emerald-500/25 text-emerald-600 dark:text-[#34E8B8]">
            <Database className="w-3.5 h-3.5" />
          </span>
          <span>Live CMS Ruleset Lookup</span>
        </div>
        <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-mono">
          <span className="px-2 py-0.5 rounded-full bg-slate-100 dark:bg-white/[0.04] border border-slate-200 dark:border-white/[0.08] text-slate-700 dark:text-slate-300">
            ICD-10:{" "}
            {status?.icd10?.loaded
              ? `${status.icd10.count.toLocaleString()} (${status.icd10.version})`
              : `${status?.curatedFallbackCounts?.deletedIcd10Codes ?? 4} curated`}
          </span>
          <span className="px-2 py-0.5 rounded-full bg-slate-100 dark:bg-white/[0.04] border border-slate-200 dark:border-white/[0.08] text-slate-700 dark:text-slate-300">
            PRA 837P:{" "}
            {status?.ncciPtp?.loaded
              ? status.ncciPtp.count.toLocaleString()
              : `${status?.curatedFallbackCounts?.ncciModifierRules ?? 10} curated`}
          </span>
          {status?.ncciOph?.loaded && (
            <span className="px-2 py-0.5 rounded-full bg-slate-100 dark:bg-white/[0.04] border border-slate-200 dark:border-white/[0.08] text-slate-700 dark:text-slate-300">
              OPH 837I: {status.ncciOph.count.toLocaleString()}
            </span>
          )}
          {status?.muePra?.loaded && (
            <span className="px-2 py-0.5 rounded-full bg-slate-100 dark:bg-white/[0.04] border border-slate-200 dark:border-white/[0.08] text-slate-700 dark:text-slate-300">
              MUE PRA: {status.muePra.count.toLocaleString()}
            </span>
          )}
          {status?.mpfsRvu?.loaded && (
            <span className="px-2 py-0.5 rounded-full bg-slate-100 dark:bg-white/[0.04] border border-slate-200 dark:border-white/[0.08] text-slate-700 dark:text-slate-300">
              MPFS RVU: {status.mpfsRvu.count.toLocaleString()}
            </span>
          )}
          {status?.partBAsp?.loaded && (
            <span className="px-2 py-0.5 rounded-full bg-slate-100 dark:bg-white/[0.04] border border-slate-200 dark:border-white/[0.08] text-slate-700 dark:text-slate-300">
              ASP Drugs: {status.partBAsp.count.toLocaleString()}
            </span>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
        {/* ICD-10-CM Check */}
        <form onSubmit={checkIcd} className="space-y-1.5">
          <label className="block text-[10px] font-mono uppercase tracking-[0.08em] text-slate-500 dark:text-slate-400">
            Diagnosis Validity (ICD-10-CM)
          </label>
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={icdInput}
              onChange={(e) => setIcdInput(e.target.value)}
              placeholder="ICD-10-CM (e.g. M54.50)"
              aria-label="ICD-10-CM code"
              className="flex-1 min-w-0 px-3 py-1.5 rounded-lg bg-slate-50 dark:bg-[#0D1628] border border-slate-300 dark:border-white/[0.12] focus:border-emerald-500/60 outline-none text-xs font-mono text-slate-900 dark:text-white"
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
          <label className="block text-[10px] font-mono uppercase tracking-[0.08em] text-slate-500 dark:text-slate-400">
            Bundling Edit (NCCI PTP Pair)
          </label>
          <div className="flex items-center gap-1.5">
            <input
              type="text"
              value={cptA}
              onChange={(e) => setCptA(e.target.value.toUpperCase())}
              placeholder="CPT 1"
              maxLength={5}
              aria-label="First CPT or HCPCS code"
              className="w-24 px-2.5 py-1.5 rounded-lg bg-slate-50 dark:bg-[#0D1628] border border-slate-300 dark:border-white/[0.12] focus:border-sky-500/60 outline-none text-xs font-mono text-slate-900 dark:text-white"
            />
            <span className="text-slate-500 font-mono text-xs">/</span>
            <input
              type="text"
              value={cptB}
              onChange={(e) => setCptB(e.target.value.toUpperCase())}
              placeholder="CPT 2"
              maxLength={5}
              aria-label="Second CPT or HCPCS code"
              className="w-24 px-2.5 py-1.5 rounded-lg bg-slate-50 dark:bg-[#0D1628] border border-slate-300 dark:border-white/[0.12] focus:border-sky-500/60 outline-none text-xs font-mono text-slate-900 dark:text-white"
            />
            <select
              value={ncciTable}
              onChange={(e) => setNcciTable(e.target.value === "oph" ? "oph" : "pra")}
              aria-label="NCCI table type"
              className="px-2 py-1.5 rounded-lg bg-slate-50 dark:bg-[#0D1628] border border-slate-300 dark:border-white/[0.12] text-[11px] font-mono text-slate-800 dark:text-slate-200 outline-none cursor-pointer"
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

        {/* MUE Max-Units Check */}
        <form onSubmit={checkMue} className="space-y-1.5">
          <label className="block text-[10px] font-mono uppercase tracking-[0.08em] text-slate-500 dark:text-slate-400">
            Max Units / Day (CMS MUE)
          </label>
          <div className="flex items-center gap-1.5">
            <input
              type="text"
              value={mueCpt}
              onChange={(e) => setMueCpt(e.target.value.toUpperCase())}
              placeholder="CPT/HCPCS"
              maxLength={5}
              aria-label="MUE CPT or HCPCS code"
              className="flex-1 min-w-0 px-2.5 py-1.5 rounded-lg bg-slate-50 dark:bg-[#0D1628] border border-slate-300 dark:border-white/[0.12] focus:border-amber-500/60 outline-none text-xs font-mono text-slate-900 dark:text-white"
            />
            <select
              value={mueTable}
              onChange={(e) =>
                setMueTable(
                  e.target.value === "oph" ? "oph" : e.target.value === "dme" ? "dme" : "pra"
                )
              }
              aria-label="MUE table type"
              className="px-2 py-1.5 rounded-lg bg-slate-50 dark:bg-[#0D1628] border border-slate-300 dark:border-white/[0.12] text-[11px] font-mono text-slate-800 dark:text-slate-200 outline-none cursor-pointer"
            >
              <option value="pra">PRA</option>
              <option value="oph">OPH</option>
              <option value="dme">DME</option>
            </select>
            <button
              type="submit"
              disabled={mueLoading}
              className="px-3 py-1.5 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/40 text-amber-300 text-xs font-mono font-semibold inline-flex items-center gap-1.5 cursor-pointer shrink-0 disabled:opacity-60"
            >
              {mueLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Search className="w-3.5 h-3.5" />}
              <span>Check MUE</span>
            </button>
          </div>
          {mueResult && (
            <div
              className={`text-[11px] font-mono px-2.5 py-1.5 rounded-lg border flex items-start gap-1.5 ${
                !mueResult.ok || mueResult.maxUnits === 0
                  ? "bg-rose-500/10 border-rose-500/35 text-rose-300"
                  : mueResult.found
                  ? "bg-emerald-500/10 border-emerald-500/35 text-emerald-300"
                  : "bg-slate-800/70 border-[#1E293B] text-slate-300"
              }`}
            >
              {mueResult.found && mueResult.maxUnits !== 0 ? (
                <ShieldCheck className="w-3.5 h-3.5 shrink-0 mt-0.5" />
              ) : (
                <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
              )}
              <span>
                {!mueResult.ok
                  ? mueResult.error
                  : !mueResult.loaded
                  ? `MUE ${mueResult.table?.toUpperCase()} table not loaded locally`
                  : mueResult.found
                  ? `${mueResult.cpt} (${mueResult.table?.toUpperCase()}): max ${mueResult.maxUnits} unit(s) · MAI ${mueResult.mai}${mueResult.rationale ? ` (${mueResult.rationale})` : ""}`
                  : `${mueResult.cpt}: no MUE limit published in ${mueResult.table?.toUpperCase()} table`}
              </span>
            </div>
          )}
        </form>

        {/* MPFS CY2027 RVU / Allowed / Global Days Check */}
        <form onSubmit={checkRvu} className="space-y-1.5">
          <label className="block text-[10px] font-mono uppercase tracking-[0.08em] text-slate-500 dark:text-slate-400">
            Allowed &amp; Global Days (MPFS RVU)
          </label>
          <div className="flex items-center gap-1.5">
            <input
              type="text"
              value={rvuCpt}
              onChange={(e) => setRvuCpt(e.target.value.toUpperCase())}
              placeholder="CPT (e.g. 27447)"
              maxLength={5}
              aria-label="MPFS CPT or HCPCS code"
              className="flex-1 min-w-0 px-2.5 py-1.5 rounded-lg bg-slate-50 dark:bg-[#0D1628] border border-slate-300 dark:border-white/[0.12] focus:border-violet-500/60 outline-none text-xs font-mono text-slate-900 dark:text-white"
            />
            <input
              type="text"
              value={rvuMod}
              onChange={(e) => setRvuMod(e.target.value.toUpperCase())}
              placeholder="Mod"
              maxLength={2}
              aria-label="Optional MPFS modifier (e.g. 26 or TC)"
              className="w-16 px-2 py-1.5 rounded-lg bg-slate-50 dark:bg-[#0D1628] border border-slate-300 dark:border-white/[0.12] focus:border-violet-500/60 outline-none text-xs font-mono text-slate-900 dark:text-white text-center"
            />
            <button
              type="submit"
              disabled={rvuLoading}
              className="px-3 py-1.5 rounded-lg bg-violet-500/15 hover:bg-violet-500/25 border border-violet-500/40 text-violet-300 text-xs font-mono font-semibold inline-flex items-center gap-1.5 cursor-pointer shrink-0 disabled:opacity-60"
            >
              {rvuLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Search className="w-3.5 h-3.5" />}
              <span>Check RVU</span>
            </button>
          </div>
          {rvuResult && (
            <div
              className={`text-[11px] font-mono px-2.5 py-1.5 rounded-lg border flex items-start gap-1.5 ${
                !rvuResult.ok || rvuResult.statusCode === "I"
                  ? "bg-rose-500/10 border-rose-500/35 text-rose-300"
                  : rvuResult.found
                  ? "bg-emerald-500/10 border-emerald-500/35 text-emerald-300"
                  : "bg-slate-800/70 border-[#1E293B] text-slate-300"
              }`}
            >
              {rvuResult.found && rvuResult.statusCode !== "I" ? (
                <ShieldCheck className="w-3.5 h-3.5 shrink-0 mt-0.5" />
              ) : (
                <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
              )}
              <span>
                {!rvuResult.ok
                  ? rvuResult.error
                  : !rvuResult.loaded
                  ? "MPFS RVU table not loaded locally"
                  : rvuResult.found
                  ? `${rvuResult.hcpcs}${rvuResult.mod ? `:${rvuResult.mod}` : ""} · Status ${rvuResult.statusCode}${rvuResult.isAddOn ? " (ADD-ON)" : ""} · Non-Fac $${rvuResult.nonFacAllowed?.toFixed(2)} / Fac $${rvuResult.facAllowed?.toFixed(2)} · Glob ${rvuResult.globalDays} · Bilat ${rvuResult.bilatSurg}`
                  : `${rvuResult.hcpcs}: not found in MPFS RVU table`}
              </span>
            </div>
          )}
        </form>
      </div>

      {/* Part B Drug ASP / NDRA Check */}
      <form onSubmit={checkAsp} className="space-y-1.5 pt-3 border-t border-slate-200 dark:border-white/[0.08]">
        <label className="block text-[10px] font-mono uppercase tracking-[0.08em] text-slate-500 dark:text-slate-400">
          Part B Drug Pricing &amp; NDRA Exclusion (ASP)
        </label>
        <div className="flex flex-wrap sm:flex-nowrap items-center gap-1.5">
          <input
            type="text"
            value={aspCpt}
            onChange={(e) => setAspCpt(e.target.value.toUpperCase())}
            placeholder="Part B Drug HCPCS (e.g. J9271, J0585, J0209)"
            maxLength={5}
            aria-label="Part B Drug HCPCS code"
            className="flex-1 min-w-[180px] px-2.5 py-1.5 rounded-lg bg-slate-50 dark:bg-[#0D1628] border border-slate-300 dark:border-white/[0.12] focus:border-cyan-500/60 outline-none text-xs font-mono text-slate-900 dark:text-white"
          />
          <button
            type="submit"
            disabled={aspLoading}
            className="px-3 py-1.5 rounded-lg bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-500/40 text-cyan-300 text-xs font-mono font-semibold inline-flex items-center gap-1.5 cursor-pointer shrink-0 disabled:opacity-60"
          >
            {aspLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Search className="w-3.5 h-3.5" />}
            <span>Check Part B Drug (ASP)</span>
          </button>
        </div>
        {aspResult && (
          <div
            className={`text-[11px] font-mono px-2.5 py-1.5 rounded-lg border flex items-start gap-1.5 ${
              !aspResult.ok || aspResult.notPayableUnderPartB
                ? "bg-rose-500/10 border-rose-500/35 text-rose-300"
                : aspResult.found
                ? "bg-emerald-500/10 border-emerald-500/35 text-emerald-300"
                : "bg-slate-800/70 border-[#1E293B] text-slate-300"
            }`}
          >
            {aspResult.found && !aspResult.notPayableUnderPartB ? (
              <ShieldCheck className="w-3.5 h-3.5 shrink-0 mt-0.5" />
            ) : (
              <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
            )}
            <span>
              {!aspResult.ok
                ? aspResult.error
                : !aspResult.loaded
                ? "Part B ASP table not loaded locally"
                : aspResult.notPayableUnderPartB
                ? `${aspResult.hcpcs} NOT PAYABLE under Part B — ${aspResult.notPayableReason}`
                : aspResult.found
                ? `${aspResult.hcpcs} (${aspResult.description}) · Limit $${aspResult.paymentLimit?.toFixed(3)} per ${aspResult.dosage || "unit"} · Coins ${aspResult.coinsurancePct}%`
                : `${aspResult.hcpcs}: not found in Jan 2027 Part B ASP table`}
            </span>
          </div>
        )}
      </form>
    </div>
  );
}
