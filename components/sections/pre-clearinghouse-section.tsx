"use client";

import React, { useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import { MotionHeader } from "@/components/ui/motion-header";
import {
  SAMPLE_837P_PRESETS,
  scrubEdi837pBatch,
  DEMO_EVALUATION_DATE,
  type AlertSeverity,
  type GateStatusValue,
  type GateVerdict,
  type ScrubBatchResponse,
} from "@/lib/pre-clearinghouse-engine";
import { scrubX12PhiInBrowser } from "@/lib/phi-safe-harbor-scrubber";
import { EdiAutoFixPanel } from "@/components/edi/edi-autofix-panel";
import { CmsRulesLookupBar } from "@/components/edi/cms-rules-lookup-bar";
import {
  AlertTriangle,
  Bot,
  Check,
  CheckCircle2,
  Code2,
  Copy,
  FileCode2,
  Play,
  ShieldCheck,
  Upload,
  Wrench,
} from "lucide-react";

function verdictBadgeClasses(verdict: GateVerdict): string {
  if (verdict === "BLOCK_BEFORE_CLEARINGHOUSE") {
    return "bg-rose-500/15 text-rose-400 border-rose-500/35";
  }
  if (verdict === "HOLD_FOR_AI_POLICY_REVIEW") {
    return "bg-amber-500/15 text-amber-300 border-amber-500/35";
  }
  return "bg-emerald-500/15 text-emerald-400 border-white/35";
}

function gateStatusClasses(status: GateStatusValue): string {
  if (status === "BLOCK") {
    return "bg-rose-500/15 border-rose-500/40 text-rose-300";
  }
  if (status === "HOLD_FOR_AI" || status === "WARN") {
    return "bg-amber-500/15 border-amber-500/40 text-amber-300";
  }
  return "bg-emerald-500/12 border-white/35 text-emerald-400";
}

function severityClasses(severity: AlertSeverity): string {
  if (severity === "BLOCK") {
    return "bg-rose-500/15 text-rose-400 border-rose-500/30";
  }
  if (severity === "HOLD_FOR_AI") {
    return "bg-[#35E8FF]/15 text-[#35E8FF] border-[#35E8FF]/30";
  }
  return "bg-amber-500/15 text-amber-300 border-amber-500/30";
}

export function PreClearinghouseSection({ embedded = false }: { embedded?: boolean } = {}) {
  const [activePresetIdx, setActivePresetIdx] = useState(0);
  const [rawEdi, setRawEdi] = useState(SAMPLE_837P_PRESETS[0].rawEdi);
  const [evaluationDate, setEvaluationDate] = useState(DEMO_EVALUATION_DATE);
  const [selectedClaimIdx, setSelectedClaimIdx] = useState(0);
  const [viewMode, setViewMode] = useState<"structured" | "json">("structured");
  const [copied, setCopied] = useState(false);

  const [apiState, setApiState] = useState<{
    loading: boolean;
    latencyMs: number | null;
    error: string | null;
    response: ScrubBatchResponse | null;
  }>({
    loading: false,
    latencyMs: null,
    error: null,
    response: null,
  });

  const [npiLookup, setNpiLookup] = useState<{
    loading: boolean;
    npi: string;
    message: string | null;
    tone: "ok" | "warn" | "error";
  }>({ loading: false, npi: "", message: null, tone: "ok" });

  const [lcdLookup, setLcdLookup] = useState<{
    loading: boolean;
    cpt: string;
    message: string | null;
    lcds: Array<{ lcdId: string; docType?: string; title: string; contractor: string; url: string | null }>;
    error: string | null;
  }>({ loading: false, cpt: "", message: null, lcds: [], error: null });

  const [persistCrossBatch, setPersistCrossBatch] = useState(false);
  const [fpStoreCount, setFpStoreCount] = useState<number | null>(null);

  const handleLookupLcdLive = async (cpt: string) => {
    setLcdLookup({ loading: true, cpt, message: null, lcds: [], error: null });
    try {
      const res = await fetch(`/api/lcd-lookup?cpt=${encodeURIComponent(cpt)}&state=TX`);
      const json = (await res.json()) as {
        ok?: boolean;
        matchMode?: string;
        matchCount?: number;
        totalStateFinalLcds?: number;
        totalStateArticles?: number;
        lcds?: Array<{ lcdId: string; docType?: string; title: string; contractor: string; url: string | null }>;
        error?: string;
      };
      if (!res.ok || !json.ok) {
        setLcdLookup({
          loading: false,
          cpt,
          message: null,
          lcds: [],
          error: json.error || `CMS Coverage API returned HTTP ${res.status}`,
        });
        return;
      }
      const modeLabel =
        json.matchMode === "keyword-lcd-and-article"
          ? `${json.matchCount ?? 0} TX LCD/Article matches for CPT ${cpt} (${json.totalStateFinalLcds ?? 0} LCDs + ${json.totalStateArticles ?? 0} Articles)`
          : `CMS TX Final LCDs (${json.totalStateFinalLcds ?? 0} active)`;
      setLcdLookup({
        loading: false,
        cpt,
        message: modeLabel,
        lcds: (json.lcds ?? []).slice(0, 3),
        error: null,
      });
    } catch {
      setLcdLookup({
        loading: false,
        cpt,
        message: null,
        lcds: [],
        error: "Network error contacting /api/lcd-lookup.",
      });
    }
  };

  const handleClearFingerprints = async () => {
    await fetch("/api/scrub-837p/fingerprints", { method: "DELETE" });
    setFpStoreCount(0);
  };

  const handleVerifyNpiLive = async (npi: string) => {
    setNpiLookup({ loading: true, npi, message: null, tone: "ok" });
    try {
      const res = await fetch(`/api/npi-verify?npi=${encodeURIComponent(npi)}`);
      const json = (await res.json()) as {
        ok?: boolean;
        luhnValid?: boolean;
        found?: boolean;
        name?: string;
        entityType?: string;
        status?: string;
        taxonomy?: { code: string; description: string } | null;
        location?: { city: string; state: string } | null;
        error?: string;
      };
      if (!res.ok || !json.ok) {
        setNpiLookup({
          loading: false,
          npi,
          message: json.error || `CMS NPPES returned HTTP ${res.status}`,
          tone: "error",
        });
        return;
      }
      if (!json.luhnValid) {
        setNpiLookup({
          loading: false,
          npi,
          message: "Failed CMS Luhn checksum (invalid 10-digit NPI).",
          tone: "error",
        });
        return;
      }
      if (!json.found) {
        setNpiLookup({
          loading: false,
          npi,
          message: "Luhn-valid checksum, but not found in live CMS NPPES v2.1 registry.",
          tone: "warn",
        });
        return;
      }
      const loc = json.location ? ` · ${json.location.city}, ${json.location.state}` : "";
      const tax = json.taxonomy?.description ? ` · ${json.taxonomy.description}` : "";
      setNpiLookup({
        loading: false,
        npi,
        message: `CMS Active (${json.status}): ${json.name} · ${json.entityType}${tax}${loc}`,
        tone: "ok",
      });
    } catch {
      setNpiLookup({
        loading: false,
        npi,
        message: "Network error contacting /api/npi-verify.",
        tone: "error",
      });
    }
  };

  const fileInputRef = useRef<HTMLInputElement>(null);

  const localScrub = useMemo(() => {
    try {
      return {
        data: scrubEdi837pBatch(rawEdi, evaluationDate),
        error: null as string | null,
      };
    } catch (err) {
      return {
        data: null as ScrubBatchResponse | null,
        error: err instanceof Error ? err.message : "Invalid X12 837P payload",
      };
    }
  }, [rawEdi, evaluationDate]);

  const activeBatch = apiState.response ?? localScrub.data;
  const activeClaims = activeBatch?.results ?? [];
  const safeClaimIdx =
    selectedClaimIdx < activeClaims.length ? selectedClaimIdx : 0;
  const activeClaim = activeClaims[safeClaimIdx] ?? null;

  const handleSelectPreset = (idx: number) => {
    setActivePresetIdx(idx);
    setRawEdi(SAMPLE_837P_PRESETS[idx].rawEdi);
    setSelectedClaimIdx(0);
    setApiState((prev) => ({ ...prev, response: null, error: null }));
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(rawEdi);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        // Zero-PHI Safe Harbor: scrub NM1*QC/IL names, DMG DOBs, N3/N4 addresses & SSNs locally in browser
        const safe = scrubX12PhiInBrowser(reader.result);
        setRawEdi(safe.scrubbedEdi);
        setSelectedClaimIdx(0);
        setApiState((prev) => ({ ...prev, response: null, error: null }));
      }
    };
    reader.readAsText(file);
  };

  const handleRunApi = async () => {
    setApiState((prev) => ({ ...prev, loading: true, error: null }));
    const started = performance.now();
    try {
      // Zero-PHI Safe Harbor: always de-identify X12 patient segments locally before network transit
      const safePayload = scrubX12PhiInBrowser(rawEdi).scrubbedEdi;
      const res = await fetch("/api/scrub-837p", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          rawEdi: safePayload,
          evaluationDate,
          persistFingerprints: persistCrossBatch,
        }),
      });
      const json = (await res.json()) as ScrubBatchResponse & {
        error?: string;
        latency_ms?: number;
        fingerprint_store?: { added: number; total: number };
      };
      if (json.fingerprint_store) {
        setFpStoreCount(json.fingerprint_store.total);
      }
      if (!res.ok) {
        throw new Error(json.error || `HTTP ${res.status}`);
      }
      setApiState({
        loading: false,
        latencyMs:
          typeof json.latency_ms === "number"
            ? json.latency_ms
            : Number((performance.now() - started).toFixed(1)),
        error: null,
        response: json,
      });
    } catch (err) {
      setApiState({
        loading: false,
        latencyMs: null,
        error: err instanceof Error ? err.message : "API scrub failed",
        response: null,
      });
    }
  };

  const jsonPreview = useMemo(() => {
    if (!activeBatch) return "";
    const formatted = activeBatch.results.map((r) => ({
      claim_id: r.claim_id,
      payer_id: r.payer_id,
      total_charge: r.total_charge,
      verdict: r.verdict,
      alert_count: r.alert_count,
      fingerprint: r.fingerprint,
      alerts: r.alerts,
    }));
    return JSON.stringify(formatted, null, 2);
  }, [activeBatch]);

  return (
    <section
      id={embedded ? undefined : "pre-clearinghouse"}
      className={
        embedded
          ? "w-full relative"
          : "py-16 md:py-24 bg-[#070B13] border-b border-[#1E293B] relative overflow-hidden"
      }
    >
      {!embedded && (
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#07101E_1px,transparent_1px),linear-gradient(to_bottom,#07101E_1px,transparent_1px)] bg-[size:3.5rem_3.5rem] opacity-25 pointer-events-none" />
      )}

      <div className={embedded ? "w-full relative z-10" : "w-full max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 relative z-10"}>
        {!embedded && (
          <MotionHeader
            badge={
              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#20D9B7]/10 border border-white/30 text-[#20D9B7] text-xs font-mono font-semibold uppercase tracking-wider mb-2">
                <ShieldCheck className="w-3.5 h-3.5" />
                6-Gate Pre-Flight Firewall · X12 837P
              </div>
            }
            title={
              <>
                Upstream <strong className="keyword-teal">837P Scrubber</strong>: Block Denials Before Clearinghouse
              </>
            }
            description="Live ANSI X12 837P parser & 6-gate scrubber checking CMS NPI Luhn checksums, payer enrollment, Prior Auth (REF*G1), NCCI Modifiers, LCD Medical Necessity, Timely Filing & Duplicate Shield."
          />
        )}

        <motion.div
          initial={{ opacity: 0.94, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: "some" }}
          transition={{ duration: 0.45 }}
          className={
            embedded
              ? "rounded-2xl border border-[#1E293B] bg-[#0B1220] p-4 sm:p-6 shadow-xl"
              : "mt-10 rounded-2xl border border-[#1E293B] hover:border-white/45 bg-[#0B1220] p-5 md:p-8 shadow-2xl transition-all"
          }
        >
          {/* Top Controls */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-[#223356]">
            <div className="flex flex-wrap items-center gap-2">
              {SAMPLE_837P_PRESETS.map((preset, idx) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => handleSelectPreset(idx)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-mono font-semibold transition-all cursor-pointer ${
                    activePresetIdx === idx
                      ? "bg-[#2DE1C2] text-[#04120F] shadow-[0_0_14px_rgba(255,255,255,0.3)]"
                      : "bg-[#101A2F] text-slate-300 border border-[#223356] hover:bg-[#15223D]"
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2.5 text-xs font-mono">
              <label className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-[#101A2F] border border-[#223356] text-slate-400">
                <span>Ref Date:</span>
                <input
                  type="date"
                  value={evaluationDate}
                  onChange={(e) => {
                    setEvaluationDate(e.target.value || "2026-12-05");
                    setApiState((p) => ({ ...p, response: null }));
                  }}
                  aria-label="Evaluation Reference Date"
                  className="bg-transparent text-white focus:outline-none cursor-pointer"
                />
              </label>

              <input
                ref={fileInputRef}
                type="file"
                accept=".edi,.x12,.837,.txt"
                onChange={handleFileUpload}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#101A2F] border border-[#223356] text-slate-200 hover:border-[#35E8FF]/60 transition-colors cursor-pointer"
              >
                <Upload className="w-3.5 h-3.5 text-[#35E8FF]" />
                Load .837
              </button>

              <button
                type="button"
                onClick={handleRunApi}
                disabled={apiState.loading}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#35E8FF] text-[#041219] font-bold hover:brightness-110 transition-all cursor-pointer disabled:opacity-60"
              >
                <Play className="w-3.5 h-3.5" />
                {apiState.loading ? "Scrubbing..." : "Run /api/scrub-837p"}
              </button>

              <label className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#101A2F] border border-[#223356] text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={persistCrossBatch}
                  onChange={(e) => setPersistCrossBatch(e.target.checked)}
                  className="accent-[#20D9B7] cursor-pointer"
                />
                <span>Cross-Batch Dup{fpStoreCount !== null ? ` (${fpStoreCount})` : ""}</span>
              </label>

              {fpStoreCount !== null && fpStoreCount > 0 && (
                <button
                  type="button"
                  onClick={handleClearFingerprints}
                  className="px-2 py-1.5 rounded-lg bg-[#101A2F] border border-rose-500/35 text-rose-300 hover:bg-rose-500/15 cursor-pointer"
                >
                  Clear Store
                </button>
              )}
            </div>
          </div>

          <p className="mt-3 text-xs text-slate-400">
            {SAMPLE_837P_PRESETS[activePresetIdx]?.description}
          </p>

          <div className="mt-4">
            <CmsRulesLookupBar />
          </div>

          {/* Split-Screen Engine Workspace */}
          <div className="mt-5 grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* LEFT: Raw 837P Input */}
            <div className="lg:col-span-5 rounded-xl bg-[#060A13] border border-[#223356] p-4 flex flex-col justify-between font-mono text-xs">
              <div className="flex-1 flex flex-col">
                <div className="flex items-center justify-between pb-2.5 mb-3 border-b border-slate-800 text-[11px] text-slate-400">
                  <span className="flex items-center gap-1.5">
                    <FileCode2 className="w-3.5 h-3.5 text-[#2DE1C2]" />
                    Inbound X12 837P Stream (Editable)
                  </span>
                  <button
                    type="button"
                    onClick={handleCopy}
                    className="inline-flex items-center gap-1 text-[#2DE1C2] hover:underline cursor-pointer"
                  >
                    {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                    {copied ? "Copied" : "Copy 837P"}
                  </button>
                </div>

                <textarea
                  value={rawEdi}
                  onChange={(e) => {
                    setRawEdi(e.target.value);
                    setApiState((p) => ({ ...p, response: null, error: null }));
                  }}
                  spellCheck={false}
                  rows={16}
                  aria-label="Raw ANSI X12 837P Input"
                  className="w-full flex-1 bg-transparent text-emerald-400 leading-relaxed focus:outline-none resize-y font-mono text-[11px]"
                />
              </div>

              <div className="mt-3 pt-2.5 border-t border-slate-800 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400">
                {activeBatch ? (
                  <span>
                    ISA Delimiters: elem{" "}
                    <code className="text-white">{activeBatch.isa_delimiters.element}</code> · sub{" "}
                    <code className="text-white">{activeBatch.isa_delimiters.subElement}</code> · seg{" "}
                    <code className="text-white">{activeBatch.isa_delimiters.segment}</code>
                  </span>
                ) : (
                  <span className="text-rose-400">Missing valid 106-char ISA header</span>
                )}
                <span className="text-[#35E8FF]">
                  {activeClaims.length} CLM {activeClaims.length === 1 ? "claim" : "claims"}
                </span>
              </div>
            </div>

            {/* RIGHT: 6-Gate Output */}
            <div className="lg:col-span-7 rounded-xl bg-[#101A2F] border border-[#223356] p-4 sm:p-5 flex flex-col justify-between space-y-4">
              {(localScrub.error || apiState.error) && (
                <div className="p-3.5 rounded-lg border border-rose-500/40 bg-rose-500/10 text-rose-300 text-xs font-mono flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-rose-400" />
                  <span>{apiState.error || localScrub.error}</span>
                </div>
              )}

              {activeBatch && (
                <>
                  {/* Batch Summary Strip */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 font-mono text-xs">
                    <div className="p-2.5 rounded-lg bg-[#0B1220] border border-rose-500/30">
                      <span className="text-[11px] text-slate-400 block">Blocked Pre-Flight</span>
                      <span className="text-base font-bold text-rose-400 tabular-nums">
                        {activeBatch.summary.blocked} (${activeBatch.summary.blocked_dollars.toLocaleString()})
                      </span>
                    </div>
                    <div className="p-2.5 rounded-lg bg-[#0B1220] border border-amber-500/30">
                      <span className="text-[11px] text-slate-400 block">AI Policy Hold</span>
                      <span className="text-base font-bold text-amber-300 tabular-nums">
                        {activeBatch.summary.held_for_ai} (${activeBatch.summary.held_dollars.toLocaleString()})
                      </span>
                    </div>
                    <div className="p-2.5 rounded-lg bg-[#0B1220] border border-white/30">
                      <span className="text-[11px] text-slate-400 block">Passed Clean</span>
                      <span className="text-base font-bold text-emerald-400 tabular-nums">
                        {activeBatch.summary.passed} (${activeBatch.summary.clean_dollars.toLocaleString()})
                      </span>
                    </div>
                    <div className="p-2.5 rounded-lg bg-[#0B1220] border border-[#223356] min-w-0">
                      <span className="text-[11px] text-slate-400 block">Engine Mode</span>
                      <span className="text-xs sm:text-sm font-bold text-[#35E8FF] break-words leading-tight block mt-0.5">
                        {apiState.response
                          ? `API 200 (${apiState.latencyMs ?? 1}ms)`
                          : "Zero-Retention"}
                      </span>
                    </div>
                  </div>

                  {/* Claim Selector Tabs + JSON Toggle */}
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#223356]">
                    <div className="flex flex-wrap gap-2">
                      {activeClaims.map((claim, idx) => (
                        <button
                          key={`${claim.claim_id}-${idx}`}
                          type="button"
                          onClick={() => setSelectedClaimIdx(idx)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-mono font-semibold border transition-all cursor-pointer flex items-center gap-2 ${
                            safeClaimIdx === idx
                              ? "bg-[#15223D] text-white border-[#35E8FF]"
                              : "bg-[#0B1220] text-slate-400 border-[#223356] hover:text-white"
                          }`}
                        >
                          <span
                            className={`w-2 h-2 rounded-full ${
                              claim.verdict === "BLOCK_BEFORE_CLEARINGHOUSE"
                                ? "bg-rose-400"
                                : claim.verdict === "HOLD_FOR_AI_POLICY_REVIEW"
                                ? "bg-amber-400"
                                : "bg-emerald-400"
                            }`}
                          />
                          {claim.claim_id} (${claim.total_charge.toFixed(0)})
                        </button>
                      ))}
                    </div>

                    <div className="inline-flex rounded-lg border border-[#223356] bg-[#0B1220] p-0.5 text-xs font-mono">
                      <button
                        type="button"
                        onClick={() => setViewMode("structured")}
                        className={`px-2.5 py-1 rounded-md cursor-pointer ${
                          viewMode === "structured"
                            ? "bg-[#20D9B7]/20 text-[#20D9B7] font-semibold"
                            : "text-slate-400"
                        }`}
                      >
                        Alerts ({activeClaim?.alert_count ?? 0})
                      </button>
                      <button
                        type="button"
                        onClick={() => setViewMode("json")}
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md cursor-pointer ${
                          viewMode === "json"
                            ? "bg-[#20D9B7]/20 text-[#20D9B7] font-semibold"
                            : "text-slate-400"
                        }`}
                      >
                        <Code2 className="w-3 h-3" />
                        JSON
                      </button>
                    </div>
                  </div>

                  {viewMode === "json" ? (
                    <pre className="p-4 rounded-lg bg-[#060A13] border border-[#223356] text-[11px] font-mono text-emerald-400 overflow-x-auto max-h-[380px] overflow-y-auto leading-relaxed">
                      {jsonPreview}
                    </pre>
                  ) : (
                    activeClaim && (
                      <div className="space-y-4">
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono bg-[#0B1220] p-3 rounded-lg border border-[#223356]">
                          <div className="space-y-1">
                            <div className="text-white">
                              <strong>{activeClaim.claim_id}</strong> · {activeClaim.payer_name} (
                              {activeClaim.payer_id}) · Freq{" "}
                              <span className="text-[#35E8FF]">{activeClaim.freq_code}</span>
                            </div>
                            <div className="text-[11px] text-slate-400 flex flex-wrap items-center gap-1.5">
                              <span>
                                NPI: <span className="text-white">{activeClaim.active_npi}</span>
                              </span>
                              <button
                                type="button"
                                onClick={() => handleVerifyNpiLive(activeClaim.active_npi)}
                                disabled={npiLookup.loading}
                                className="px-1.5 py-0.5 rounded bg-[#102447] hover:bg-[#183466] border border-[#35E8FF]/40 text-[10px] text-[#67E3F9] font-semibold cursor-pointer disabled:opacity-50"
                              >
                                {npiLookup.loading && npiLookup.npi === activeClaim.active_npi
                                  ? "Checking CMS…"
                                  : "Verify NPI (Live CMS)"}
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  const cptMatch = rawEdi.match(/SV1\*HC:([A-Z0-9]{5})/i)?.[1] || "72148";
                                  void handleLookupLcdLive(cptMatch.toUpperCase());
                                }}
                                disabled={lcdLookup.loading}
                                className="px-1.5 py-0.5 rounded bg-[#0D242B] hover:bg-[#143742] border border-emerald-500/40 text-[10px] text-[#34E8B8] font-semibold cursor-pointer disabled:opacity-50"
                              >
                                {lcdLookup.loading ? "Querying LCD…" : "Lookup LCD (Live CMS)"}
                              </button>
                              <span>
                                · Auth:{" "}
                                <span className="text-white">
                                  {activeClaim.prior_auth || "NONE"}
                                </span>{" "}
                                · SHA-256:{" "}
                                <span className="text-[#35E8FF]">{activeClaim.fingerprint}</span>
                              </span>
                            </div>
                            {lcdLookup.error && (
                              <div className="text-[10.5px] font-mono px-2 py-1 rounded border bg-rose-500/10 border-rose-500/35 text-rose-300">
                                {lcdLookup.error}
                              </div>
                            )}
                            {lcdLookup.message && lcdLookup.lcds.length > 0 && (
                              <div className="text-[10px] font-mono px-2.5 py-1.5 rounded border bg-emerald-500/10 border-emerald-500/35 text-emerald-200 space-y-1">
                                <div className="font-bold text-[#34E8B8]">{lcdLookup.message}</div>
                                {lcdLookup.lcds.map((l) => (
                                  <div key={l.lcdId} className="flex flex-wrap items-center gap-1.5">
                                    <span className="text-[#67E3F9] font-bold">{l.lcdId}</span>
                                    {l.url ? (
                                      <a
                                        href={l.url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="underline hover:text-white"
                                      >
                                        {l.title}
                                      </a>
                                    ) : (
                                      <span>{l.title}</span>
                                    )}
                                  </div>
                                ))}
                              </div>
                            )}
                            {npiLookup.npi === activeClaim.active_npi && npiLookup.message && (
                              <div
                                className={`text-[10.5px] font-mono px-2 py-1 rounded border ${
                                  npiLookup.tone === "ok"
                                    ? "bg-emerald-500/10 border-emerald-500/35 text-emerald-300"
                                    : npiLookup.tone === "warn"
                                    ? "bg-amber-500/10 border-amber-500/35 text-amber-300"
                                    : "bg-rose-500/10 border-rose-500/35 text-rose-300"
                                }`}
                              >
                                {npiLookup.message}
                              </div>
                            )}
                          </div>
                          <span
                            className={`px-2.5 py-1 rounded-md text-[11px] font-bold border ${verdictBadgeClasses(
                              activeClaim.verdict
                            )}`}
                          >
                            {activeClaim.verdict}
                          </span>
                        </div>

                        {/* 6-Gate Status Pipeline Strip */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 text-[10.5px] font-mono">
                          {activeClaim.gate_statuses.map((g) => (
                            <div
                              key={g.gate}
                              className={`px-2.5 py-2 rounded-lg border flex items-center justify-between gap-2 min-w-0 ${gateStatusClasses(
                                g.status
                              )}`}
                            >
                              <span className="font-medium leading-tight">{g.gate}</span>
                              <span className="font-bold shrink-0 text-[10px]">
                                {g.status === "HOLD_FOR_AI" ? "HOLD AI" : g.status}
                              </span>
                            </div>
                          ))}
                        </div>

                        {activeClaim.alerts.length === 0 ? (
                          <div className="p-4 rounded-xl border border-white/35 bg-emerald-500/10 flex items-start gap-3">
                            <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                            <div className="space-y-1 text-xs">
                              <div className="font-bold text-emerald-400">
                                Cleared for Clearinghouse Transmission (0 Alerts)
                              </div>
                              <p className="text-slate-300 leading-relaxed">
                                Verified CMS NPI Luhn checksum ({activeClaim.active_npi}), payer
                                enrollment, Prior Auth ({activeClaim.prior_auth || "N/A"}), NCCI
                                modifiers, ICD-10 LCD alignment ({activeClaim.diagnoses.join(", ")}),
                                timely filing window, and registered SHA-256 duplicate fingerprint{" "}
                                <code className="font-mono text-emerald-400">
                                  {activeClaim.fingerprint}
                                </code>
                                .
                              </p>
                            </div>
                          </div>
                        ) : (
                          <div className="space-y-2.5 max-h-[300px] overflow-y-auto pr-1">
                            {activeClaim.alerts.map((alert, idx) => (
                              <div
                                key={`${alert.gate}-${alert.segment}-${idx}`}
                                className="p-3 rounded-lg bg-[#0B1220] border border-[#223356] space-y-1.5 text-xs"
                              >
                                <div className="flex flex-wrap items-center justify-between gap-2 font-mono">
                                  <div className="flex items-center gap-2">
                                    <span
                                      className={`px-2 py-0.5 rounded text-[10px] font-bold border ${severityClasses(
                                        alert.severity
                                      )}`}
                                    >
                                      {alert.severity}
                                    </span>
                                    <span className="font-bold text-white">{alert.gate}</span>
                                    <span className="text-slate-400">· {alert.segment}</span>
                                  </div>
                                  <span className="text-[11px] font-bold text-amber-300">
                                    Predicted: {alert.predicted_carc}
                                  </span>
                                </div>
                                <p className="text-slate-300">{alert.reason}</p>
                                <div className="flex items-start gap-1.5 text-[11px] text-[#2DE1C2] pt-1 border-t border-slate-800">
                                  {alert.severity === "HOLD_FOR_AI" ? (
                                    <Bot className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#35E8FF]" />
                                  ) : (
                                    <Wrench className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                                  )}
                                  <span className={alert.severity === "HOLD_FOR_AI" ? "text-[#35E8FF]" : ""}>
                                    {alert.fix_action}
                                  </span>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                        <EdiAutoFixPanel
                          rawEdi={rawEdi}
                          evaluationDate={evaluationDate}
                          onApplyToEditor={(fixedEdi) => {
                            setRawEdi(fixedEdi);
                            setApiState((prev) => ({ ...prev, response: null, error: null }));
                          }}
                        />
                      </div>
                    )
                  )}
                </>
              )}
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
