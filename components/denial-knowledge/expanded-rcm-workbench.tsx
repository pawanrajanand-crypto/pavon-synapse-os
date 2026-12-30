"use client";

import React, { useMemo, useState } from "react";
import {
  PLB_RECOUPMENT_CODES,
  CLEARINGHOUSE_277CA_REJECTIONS,
  STATE_PROMPT_PAY_STATUTES,
  type PlbCodeRule,
} from "@/lib/rcm-expanded-knowledge";
import {
  Search,
  Copy,
  Check,
  AlertTriangle,
  ShieldAlert,
  TrendingUp,
  Scale,
  Calculator,
  Terminal,
  Landmark,
  Wrench,
  FileWarning,
  ArrowRight,
} from "lucide-react";

/* ============================================================================
 * 1. ANSI X12 835 PLB (Provider-Level Balance) Recoupment & Offset Decoder
 * ============================================================================ */
export function PlbRecoupmentDecoder() {
  const [query, setQuery] = useState("");
  const [impactFilter, setImpactFilter] = useState<
    "ALL" | PlbCodeRule["cashImpact"]
  >("ALL");
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return PLB_RECOUPMENT_CODES.filter((item) => {
      const matchesFilter =
        impactFilter === "ALL" || item.cashImpact === impactFilter;
      const matchesQ =
        !q ||
        item.code.toLowerCase().includes(q) ||
        item.title.toLowerCase().includes(q) ||
        item.whatItMeans.toLowerCase().includes(q) ||
        item.stealthTrap.toLowerCase().includes(q) ||
        item.statutoryCitation.toLowerCase().includes(q);
      return matchesFilter && matchesQ;
    });
  }, [query, impactFilter]);

  const copyDemandSnippet = (item: PlbCodeRule) => {
    const snippet = `FORMAL PLB (${item.code}) RECOUPMENT & ITEMIZATION DEMAND\nSegment Reference: ${item.x12Example}\nReason Code: PLB*${item.code} — ${item.title}\nStatutory Basis: ${item.statutoryCitation}\nDemand Action: ${item.recoveryAction}`;
    navigator.clipboard?.writeText(snippet);
    setCopiedCode(item.code);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="rounded-2xl p-5 sm:p-6 bg-white/95 dark:bg-[#0B1220] border border-slate-300/90 dark:border-white/25 shadow-[inset_0_1px_0_rgba(255,255,255,0.9)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.18)] flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-2 text-[10.5px] font-mono font-bold uppercase tracking-[0.12em] text-rose-700 dark:text-[#FB7D95]">
            <ShieldAlert className="w-3.5 h-3.5" />
            <span>ANSI X12 835 PLB Segment Forensics · {PLB_RECOUPMENT_CODES.length} Master Codes</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-display font-bold text-slate-950 dark:text-white">
            PLB Recoupment, Stealth Clawback &amp; EFT Offset Decoder
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 max-w-3xl leading-relaxed">
            Auto-posting bots skip the bottom-of-file <code className="font-mono text-sky-700 dark:text-[#67E3F9]">PLB*</code> segment — letting payers silently claw back cash via <code className="font-mono">WO</code>, <code className="font-mono">FB</code>, <code className="font-mono">CS</code>, and <code className="font-mono">AH</code> Virtual Credit Card fees. Inspect every PLB code and copy statutory anti-offsetting demands.
          </p>
        </div>

        <div className="grid grid-cols-3 gap-2 shrink-0 font-mono text-center">
          <div className="px-3 py-2 rounded-xl bg-rose-500/10 border border-rose-600/25 dark:border-white/20">
            <div className="text-base font-bold text-rose-700 dark:text-[#FB7D95]">
              {PLB_RECOUPMENT_CODES.filter((c) => c.cashImpact === "CLAWBACK_RISK").length}
            </div>
            <div className="text-[9.5px] text-slate-600 dark:text-slate-400">CLAWBACKS</div>
          </div>
          <div className="px-3 py-2 rounded-xl bg-emerald-500/10 border border-emerald-600/25 dark:border-white/20">
            <div className="text-base font-bold text-emerald-700 dark:text-[#34E8B8]">
              {PLB_RECOUPMENT_CODES.filter((c) => c.cashImpact === "CASH_GAIN").length}
            </div>
            <div className="text-[9.5px] text-slate-600 dark:text-slate-400">CASH GAINS</div>
          </div>
          <div className="px-3 py-2 rounded-xl bg-sky-500/10 border border-sky-600/25 dark:border-white/20">
            <div className="text-base font-bold text-sky-700 dark:text-[#67E3F9]">
              {PLB_RECOUPMENT_CODES.filter((c) => c.cashImpact === "RECONCILIATION").length}
            </div>
            <div className="text-[9.5px] text-slate-600 dark:text-slate-400">GL RECON</div>
          </div>
        </div>
      </div>

      {/* Search & Impact Filter Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search PLB code (WO, FB, L6, AH, IR, cross-plan)..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white dark:bg-[#0B1220] border border-slate-300 dark:border-white/20 text-xs sm:text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-sky-500 dark:focus:border-white/60"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5 font-mono text-[11px]">
          {(
            [
              { id: "ALL", label: "All PLB (14)" },
              { id: "CLAWBACK_RISK", label: "Clawback Risk" },
              { id: "CASH_GAIN", label: "Cash Gain (-)" },
              { id: "RECONCILIATION", label: "GL Reconciliation" },
            ] as const
          ).map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setImpactFilter(f.id)}
              className={`px-3 py-2 rounded-xl border font-semibold transition-all cursor-pointer ${
                impactFilter === f.id
                  ? "bg-[#35E8FF] text-[#070B13] border-[#35E8FF] font-bold shadow-sm"
                  : "bg-white dark:bg-[#0B1220] text-slate-700 dark:text-slate-300 border-slate-300 dark:border-white/15 hover:border-slate-500 dark:hover:border-white/40"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* PLB Cards Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {filtered.map((item) => {
          const isClawback = item.cashImpact === "CLAWBACK_RISK";
          const isGain = item.cashImpact === "CASH_GAIN";
          return (
            <div
              key={item.code}
              className="rounded-2xl p-5 bg-white/95 dark:bg-[#0B1220] border border-slate-300/90 dark:border-white/20 hover:border-slate-500 dark:hover:border-white/50 transition-all flex flex-col justify-between gap-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.85)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.14)]"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <span className="px-3 py-1 rounded-xl font-mono text-sm font-extrabold bg-cyan-600 dark:bg-white/[0.12] text-white border border-cyan-700 dark:border-white/40">
                      PLB*{item.code}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase border ${
                        isClawback
                          ? "bg-rose-500/12 text-rose-700 dark:text-[#FB7D95] border-rose-600/30 dark:border-white/25"
                          : isGain
                          ? "bg-emerald-500/12 text-emerald-700 dark:text-[#34E8B8] border-emerald-600/30 dark:border-white/25"
                          : "bg-sky-500/12 text-sky-700 dark:text-[#67E3F9] border-sky-600/30 dark:border-white/25"
                      }`}
                    >
                      {isClawback ? "Clawback Risk" : isGain ? "Cash Gain (-)" : "GL Reconcile"}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => copyDemandSnippet(item)}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[10.5px] font-mono font-semibold bg-slate-100 hover:bg-slate-200 dark:bg-white/[0.08] dark:hover:bg-white/[0.16] text-slate-800 dark:text-white border border-slate-300 dark:border-white/25 transition-colors cursor-pointer shrink-0"
                  >
                    {copiedCode === item.code ? (
                      <>
                        <Check className="w-3 h-3 text-emerald-600 dark:text-[#34E8B8]" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3" />
                        <span>Copy Demand</span>
                      </>
                    )}
                  </button>
                </div>

                <div>
                  <h3 className="text-sm sm:text-base font-heading font-bold text-slate-950 dark:text-white">
                    {item.title}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
                    {item.whatItMeans}
                  </p>
                </div>

                {/* Exact X12 PLB Sample */}
                <div className="px-3 py-2 rounded-xl bg-slate-100 dark:bg-[#050A14] border border-slate-200 dark:border-white/15 font-mono text-[11px] text-sky-800 dark:text-[#67E3F9] overflow-x-auto">
                  {item.x12Example}
                </div>

                {/* Stealth Trap & Action */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-[11.5px]">
                  <div className="p-3 rounded-xl bg-amber-500/[0.08] border border-amber-600/25 dark:border-white/15">
                    <div className="font-mono text-[10px] font-bold uppercase text-amber-800 dark:text-[#F2C97D] mb-1 flex items-center gap-1">
                      <AlertTriangle className="w-3 h-3" />
                      Stealth Trap
                    </div>
                    <p className="text-slate-700 dark:text-slate-300 leading-snug">
                      {item.stealthTrap}
                    </p>
                  </div>

                  <div className="p-3 rounded-xl bg-emerald-500/[0.08] border border-emerald-600/25 dark:border-white/15">
                    <div className="font-mono text-[10px] font-bold uppercase text-emerald-800 dark:text-[#34E8B8] mb-1 flex items-center gap-1">
                      <TrendingUp className="w-3 h-3" />
                      Recovery Protocol
                    </div>
                    <p className="text-slate-700 dark:text-slate-300 leading-snug">
                      {item.recoveryAction}
                    </p>
                  </div>
                </div>
              </div>

              <div className="pt-2.5 border-t border-slate-200 dark:border-white/10 text-[10.5px] font-mono text-slate-600 dark:text-slate-400">
                <strong className="text-slate-900 dark:text-slate-200">Authority: </strong>
                {item.statutoryCitation}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ============================================================================
 * 2. Clearinghouse ANSI X12 277CA Front-End Rejection Matrix (A3 / A7 / A8)
 * ============================================================================ */
export function Rejection277caMatrix() {
  const [query, setQuery] = useState("");
  const [catFilter, setCatFilter] = useState<"ALL" | "A3" | "A7" | "A8">("ALL");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return CLEARINGHOUSE_277CA_REJECTIONS.filter((r) => {
      const matchesCat = catFilter === "ALL" || r.categoryCode === catFilter;
      const matchesQ =
        !q ||
        r.comboKey.toLowerCase().includes(q) ||
        r.title.toLowerCase().includes(q) ||
        r.failingLoop.toLowerCase().includes(q) ||
        r.clearinghouseTrigger.toLowerCase().includes(q) ||
        r.exactFix60Sec.toLowerCase().includes(q);
      return matchesCat && matchesQ;
    });
  }, [query, catFilter]);

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="rounded-2xl p-5 sm:p-6 bg-white/95 dark:bg-[#0B1220] border border-slate-300/90 dark:border-white/25 shadow-[inset_0_1px_0_rgba(255,255,255,0.9)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.18)] flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-2 text-[10.5px] font-mono font-bold uppercase tracking-[0.12em] text-sky-700 dark:text-[#67E3F9]">
            <Terminal className="w-3.5 h-3.5" />
            <span>ANSI X12 277CA Front-End Clearinghouse Rejections · {CLEARINGHOUSE_277CA_REJECTIONS.length} Critical Codes</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-display font-bold text-slate-950 dark:text-white">
            277CA Clearinghouse Rejection Decoder (A3 · A7 · A8)
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 max-w-3xl leading-relaxed">
            Unlike 835 payer denials, <strong className="text-slate-900 dark:text-white">277CA rejections bounce BEFORE reaching the payer&apos;s adjudication engine</strong> — meaning timely-filing clocks keep ticking with zero claim on file. Fix the exact failing 837P Loop/Segment in 60 seconds and retransmit as a fresh claim.
          </p>
        </div>

        <div className="flex items-center gap-2 font-mono text-[11px] shrink-0">
          {(["ALL", "A3", "A7", "A8"] as const).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCatFilter(cat)}
              className={`px-3 py-2 rounded-xl border font-bold transition-all cursor-pointer ${
                catFilter === cat
                  ? "bg-[#35E8FF] text-[#070B13] border-[#35E8FF] shadow-sm"
                  : "bg-slate-100 dark:bg-[#070C17] text-slate-700 dark:text-slate-300 border-slate-300 dark:border-white/15 hover:border-slate-500 dark:hover:border-white/40"
              }`}
            >
              {cat === "ALL"
                ? `All (${CLEARINGHOUSE_277CA_REJECTIONS.length})`
                : cat === "A3"
                ? "A3 Unprocessable"
                : cat === "A7"
                ? "A7 Invalid Data"
                : "A8 Relational"}
            </button>
          ))}
        </div>
      </div>

      {/* Search */}
      <div className="relative max-w-md">
        <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search 277CA code, Loop (2010AA, 2310B, NDC, CLIA, MBI)..."
          className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white dark:bg-[#0B1220] border border-slate-300 dark:border-white/20 text-xs sm:text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-sky-500 dark:focus:border-white/60"
        />
      </div>

      {/* Rejection Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filtered.map((rej) => (
          <div
            key={rej.comboKey}
            className="rounded-2xl p-5 bg-white/95 dark:bg-[#0B1220] border border-slate-300/90 dark:border-white/20 hover:border-slate-500 dark:hover:border-white/50 transition-all flex flex-col justify-between gap-3.5"
          >
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-1 rounded-lg font-mono text-xs font-extrabold bg-cyan-600 dark:bg-white/[0.12] text-white border border-cyan-700 dark:border-white/40">
                    STC*{rej.comboKey}
                  </span>
                  <span className="px-2 py-0.5 rounded-md font-mono text-[10px] font-bold bg-sky-500/12 text-sky-800 dark:text-[#67E3F9] border border-sky-600/25 dark:border-white/20">
                    {rej.failingLoop}
                  </span>
                </div>
                <span className="text-[10px] font-mono font-semibold text-emerald-700 dark:text-[#34E8B8]">
                  {rej.preventiveGate}
                </span>
              </div>

              <h3 className="text-sm sm:text-[15px] font-heading font-bold text-slate-950 dark:text-white">
                {rej.title}
              </h3>

              <div className="p-3 rounded-xl bg-slate-100/90 dark:bg-[#060B15] border border-slate-200 dark:border-white/10 text-xs text-slate-700 dark:text-slate-300">
                <span className="font-mono text-[10px] uppercase font-bold text-amber-800 dark:text-[#F2C97D] block mb-1 flex items-center gap-1">
                  <FileWarning className="w-3 h-3" />
                  Clearinghouse Rejection Trigger
                </span>
                {rej.clearinghouseTrigger}
              </div>

              <div className="p-3 rounded-xl bg-emerald-500/[0.08] border border-emerald-600/25 dark:border-white/15 text-xs text-slate-800 dark:text-slate-200">
                <span className="font-mono text-[10px] uppercase font-bold text-emerald-800 dark:text-[#34E8B8] block mb-1 flex items-center gap-1">
                  <Wrench className="w-3 h-3" />
                  60-Second 837P Fix
                </span>
                {rej.exactFix60Sec}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ============================================================================
 * 3. US State Prompt-Pay Interest Penalty Calculator & Statute Matrix (19 Jurisdictions)
 * ============================================================================ */
export function PromptPayStatuteWorkbench() {
  const [selectedState, setSelectedState] = useState("TX");
  const [claimAmount, setClaimAmount] = useState(14500);
  const [daysSinceCleanFiling, setDaysSinceCleanFiling] = useState(72);
  const [searchState, setSearchState] = useState("");
  const [copiedDemand, setCopiedDemand] = useState(false);

  const activeStatute =
    STATE_PROMPT_PAY_STATUTES.find((s) => s.stateCode === selectedState) ??
    STATE_PROMPT_PAY_STATUTES[0];

  const daysLate = Math.max(0, daysSinceCleanFiling - activeStatute.electronicDays);
  const estimatedInterest =
    daysLate > 0
      ? (claimAmount * (activeStatute.annualAprEstimate / 100) * daysLate) / 365
      : 0;

  // Texas tiered billed-charge statutory penalty indicator
  const texasTieredPenalty =
    activeStatute.stateCode === "TX" && daysLate > 0
      ? daysLate <= 45
        ? Math.min(claimAmount * 0.5, 100000)
        : Math.min(claimAmount, 200000)
      : 0;

  const totalStatutoryDemand = claimAmount + estimatedInterest + texasTieredPenalty;

  const demandText = `STATUTORY PROMPT-PAY INTEREST DEMAND (${activeStatute.jurisdiction.toUpperCase()})
Pursuant to ${activeStatute.statuteCitation}, clean electronic claims must be adjudicated and paid within ${activeStatute.electronicDays} calendar days of receipt.
This clean claim in the amount of $${claimAmount.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} has remained unpaid for ${daysSinceCleanFiling} days (${daysLate} days past the ${activeStatute.electronicDays}-day statutory window).
We hereby demand immediate remittance of principal ($${claimAmount.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}) plus accrued statutory interest at ${activeStatute.interestRateLabel} (est. $${estimatedInterest.toFixed(2)}${texasTieredPenalty > 0 ? ` + TX statutory tiered penalty est. $${texasTieredPenalty.toFixed(2)}` : ""}), payable via standard ACH EFT (PLB*L6). Failure to remit within 10 business days will trigger formal Department of Insurance / regulatory enforcement escalation. (${activeStatute.erisaNote})`;

  const copyDemand = () => {
    navigator.clipboard?.writeText(demandText);
    setCopiedDemand(true);
    setTimeout(() => setCopiedDemand(false), 2200);
  };

  const filteredStates = useMemo(() => {
    const q = searchState.trim().toLowerCase();
    if (!q) return STATE_PROMPT_PAY_STATUTES;
    return STATE_PROMPT_PAY_STATUTES.filter(
      (s) =>
        s.stateCode.toLowerCase().includes(q) ||
        s.jurisdiction.toLowerCase().includes(q) ||
        s.statuteCitation.toLowerCase().includes(q) ||
        s.recoupmentLookback.toLowerCase().includes(q)
    );
  }, [searchState]);

  return (
    <div className="space-y-6">
      {/* Interactive Statutory Prompt-Pay Calculator Card */}
      <div className="rounded-2xl p-5 sm:p-6 bg-white/95 dark:bg-[#0B1220] border border-slate-300/90 dark:border-white/30 shadow-[inset_0_1px_0_rgba(255,255,255,0.95)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.2)] space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-white/10">
          <div>
            <div className="inline-flex items-center gap-2 text-[10.5px] font-mono font-bold uppercase tracking-[0.12em] text-emerald-700 dark:text-[#34E8B8]">
              <Calculator className="w-3.5 h-3.5" />
              <span>Interactive Prompt-Pay Penalty &amp; Lookback Engine · {STATE_PROMPT_PAY_STATUTES.length} Jurisdictions</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-display font-bold text-slate-950 dark:text-white mt-1">
              State Prompt-Pay Interest Calculator &amp; Recoupment Lookback Shield
            </h2>
          </div>

          <button
            type="button"
            onClick={copyDemand}
            className="self-start lg:self-auto px-4 py-2.5 rounded-full font-mono text-xs font-bold bg-gradient-to-r from-[#34F5C5] via-[#4EF2C9] to-[#38BDF8] text-[#050816] border border-white/60 inline-flex items-center gap-1.5 cursor-pointer shadow-md whitespace-nowrap"
          >
            {copiedDemand ? (
              <>
                <Check className="w-3.5 h-3.5" />
                <span>Statutory Demand Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>Copy Statutory Demand Paragraph</span>
              </>
            )}
          </button>
        </div>

        {/* Inputs + Live Calculated Output */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-5 space-y-4">
            <div>
              <label className="block text-[11px] font-mono font-bold uppercase text-slate-600 dark:text-slate-300 mb-1.5">
                Jurisdiction / State Law
              </label>
              <select
                value={selectedState}
                onChange={(e) => setSelectedState(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#060B15] border border-slate-300 dark:border-white/25 text-sm font-mono text-slate-900 dark:text-white focus:outline-none focus:border-sky-500"
              >
                {STATE_PROMPT_PAY_STATUTES.map((s) => (
                  <option key={s.stateCode} value={s.stateCode}>
                    {s.stateCode} — {s.jurisdiction} ({s.electronicDays}d · {s.annualAprEstimate}% APR)
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-mono font-bold uppercase text-slate-600 dark:text-slate-300 mb-1.5">
                  Clean Claim ($)
                </label>
                <input
                  type="number"
                  min={100}
                  max={2000000}
                  step={250}
                  value={claimAmount}
                  onChange={(e) => setClaimAmount(Math.max(0, Number(e.target.value) || 0))}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#060B15] border border-slate-300 dark:border-white/25 text-sm font-mono font-bold text-slate-900 dark:text-white tabular-nums focus:outline-none focus:border-sky-500"
                />
              </div>

              <div>
                <label className="block text-[11px] font-mono font-bold uppercase text-slate-600 dark:text-slate-300 mb-1.5">
                  Days Unpaid
                </label>
                <input
                  type="number"
                  min={1}
                  max={730}
                  value={daysSinceCleanFiling}
                  onChange={(e) =>
                    setDaysSinceCleanFiling(Math.max(0, Number(e.target.value) || 0))
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#060B15] border border-slate-300 dark:border-white/25 text-sm font-mono font-bold text-slate-900 dark:text-white tabular-nums focus:outline-none focus:border-sky-500"
                />
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-100/90 dark:bg-[#060B15] border border-slate-200 dark:border-white/15 space-y-1 text-xs">
              <div className="font-mono text-[10.5px] font-bold text-sky-700 dark:text-[#67E3F9]">
                {activeStatute.statuteCitation}
              </div>
              <p className="text-slate-600 dark:text-slate-300 leading-snug">
                {activeStatute.enforcementLeverage}
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 italic">
                {activeStatute.erisaNote}
              </p>
            </div>
          </div>

          <div className="lg:col-span-7 space-y-3">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 font-mono">
              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#060B15] border border-slate-200 dark:border-white/15">
                <div className="text-[10px] text-slate-500 uppercase">Deadline</div>
                <div className="text-lg font-bold text-slate-950 dark:text-white mt-0.5 tabular-nums">
                  {activeStatute.electronicDays}d EDI
                </div>
                <div className="text-[10px] text-slate-500">{activeStatute.paperDays}d paper</div>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#060B15] border border-slate-200 dark:border-white/15">
                <div className="text-[10px] text-slate-500 uppercase">Days Late</div>
                <div
                  className={`text-lg font-bold mt-0.5 tabular-nums ${
                    daysLate > 0
                      ? "text-rose-700 dark:text-[#FB7D95]"
                      : "text-emerald-700 dark:text-[#34E8B8]"
                  }`}
                >
                  {daysLate > 0 ? `+${daysLate}d` : "On Time"}
                </div>
                <div className="text-[10px] text-slate-500">{activeStatute.annualAprEstimate}% APR</div>
              </div>

              <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-600/30 dark:border-white/25">
                <div className="text-[10px] text-emerald-800 dark:text-[#34E8B8] uppercase font-bold">
                  Est. Interest
                </div>
                <div className="text-lg font-extrabold text-emerald-800 dark:text-[#34E8B8] mt-0.5 tabular-nums">
                  +${estimatedInterest.toLocaleString("en-US", { maximumFractionDigits: 2 })}
                </div>
                <div className="text-[10px] text-slate-600 dark:text-slate-400">
                  {texasTieredPenalty > 0
                    ? `+$${texasTieredPenalty.toLocaleString()} TX pen.`
                    : "PLB*L6 owed"}
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-sky-500/10 border border-sky-600/30 dark:border-white/25">
                <div className="text-[10px] text-sky-800 dark:text-[#67E3F9] uppercase font-bold">
                  Total Demand
                </div>
                <div className="text-lg font-extrabold text-slate-950 dark:text-white mt-0.5 tabular-nums">
                  ${totalStatutoryDemand.toLocaleString("en-US", { maximumFractionDigits: 0 })}
                </div>
                <div className="text-[10px] text-slate-600 dark:text-slate-400">
                  Cap: {activeStatute.recoupmentLookback.split(" ")[0]}{" "}
                  {activeStatute.recoupmentLookback.split(" ")[1]}
                </div>
              </div>
            </div>

            {/* Live Statutory Demand Preview */}
            <div className="p-4 rounded-xl bg-slate-100/90 dark:bg-[#050A14] border border-slate-200 dark:border-white/15 font-mono text-[11px] text-slate-800 dark:text-slate-200 leading-relaxed whitespace-pre-line">
              {demandText}
            </div>
          </div>
        </div>
      </div>

      {/* Full 19-Jurisdiction Searchable Matrix */}
      <div className="space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200">
            <Landmark className="w-4 h-4 text-sky-600 dark:text-[#67E3F9]" />
            <span>50-State Priority &amp; Federal Medicare Prompt-Pay Matrix</span>
          </div>
          <div className="relative w-full sm:w-72">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchState}
              onChange={(e) => setSearchState(e.target.value)}
              placeholder="Filter state or statute..."
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-white dark:bg-[#0B1220] border border-slate-300 dark:border-white/20 text-xs text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-sky-500"
            />
          </div>
        </div>

        <div className="rounded-2xl border border-slate-300/90 dark:border-white/20 bg-white/95 dark:bg-[#0B1220] overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 dark:border-white/12 bg-slate-100/80 dark:bg-[#070D19] font-mono text-[10px] uppercase tracking-wider text-slate-600 dark:text-slate-400">
                <th className="py-3 px-4">State</th>
                <th className="py-3 px-3">EDI / Paper</th>
                <th className="py-3 px-3">Statutory Interest</th>
                <th className="py-3 px-3">Recoupment Cap</th>
                <th className="py-3 px-4">Statute Citation</th>
                <th className="py-3 px-3 text-right">Calc</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/80 dark:divide-white/[0.08]">
              {filteredStates.map((s) => {
                const isSelected = s.stateCode === selectedState;
                return (
                  <tr
                    key={s.stateCode}
                    className={`transition-colors ${
                      isSelected
                        ? "bg-sky-500/[0.08] dark:bg-white/[0.06]"
                        : "hover:bg-slate-50 dark:hover:bg-white/[0.03]"
                    }`}
                  >
                    <td className="py-3 px-4 font-semibold text-slate-950 dark:text-white whitespace-nowrap">
                      <span className="font-mono font-bold text-sky-700 dark:text-[#67E3F9] mr-2">
                        {s.stateCode}
                      </span>
                      {s.jurisdiction}
                    </td>
                    <td className="py-3 px-3 font-mono text-slate-800 dark:text-slate-200 whitespace-nowrap tabular-nums">
                      {s.electronicDays}d / {s.paperDays}d
                    </td>
                    <td className="py-3 px-3 font-mono font-semibold text-emerald-700 dark:text-[#34E8B8]">
                      {s.interestRateLabel}
                    </td>
                    <td className="py-3 px-3 font-mono text-amber-800 dark:text-[#F2C97D] whitespace-nowrap">
                      {s.recoupmentLookback}
                    </td>
                    <td className="py-3 px-4 font-mono text-[11px] text-slate-600 dark:text-slate-300">
                      {s.statuteCitation}
                    </td>
                    <td className="py-3 px-3 text-right">
                      <button
                        type="button"
                        onClick={() => setSelectedState(s.stateCode)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg font-mono text-[10.5px] font-bold bg-slate-100 hover:bg-sky-700 hover:text-white dark:bg-white/[0.08] dark:hover:bg-white dark:hover:text-[#070B13] text-slate-800 dark:text-white border border-slate-300 dark:border-white/20 transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <span>Load</span>
                        <ArrowRight className="w-3 h-3" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Statutory Disclaimer */}
      <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-slate-100/80 dark:bg-white/[0.03] border border-slate-200 dark:border-white/10 text-[11px] text-slate-600 dark:text-slate-400">
        <Scale className="w-4 h-4 text-sky-600 dark:text-[#67E3F9] shrink-0 mt-0.5" />
        <p>
          Reference guidance for US Healthcare RCM revenue recovery operations. State prompt-pay statutes apply primarily to state-regulated fully insured commercial plans &amp; HMOs; self-funded employer plans governed by federal ERISA preempt state prompt-pay penalties (invoke ERISA 29 CFR § 2560.503-1 and contract prompt-pay terms instead).
        </p>
      </div>
    </div>
  );
}
