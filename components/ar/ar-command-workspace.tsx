"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { FeeScheduleAuditor } from "@/components/ar/fee-schedule-auditor";
import { RemitAnomalyRadar } from "@/components/ar/remit-anomaly-radar";
import {
  buildArCommandSnapshot,
  type ArCommandSnapshot,
  type DispositionLane,
} from "@/lib/ar-command-engine";
import {
  ArrowRight,
  Banknote,
  Building2,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Flame,
  Gavel,
  GitFork,
  Play,
  Radar,
  ShieldAlert,
  ShieldCheck,
  TrendingUp,
} from "lucide-react";

type PillarTab = "pillar1" | "pillar2" | "pillar3";

function laneBadgeClass(lane: DispositionLane): string {
  switch (lane) {
    case "CORRECTED_CLAIM_FREQ7":
      return "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/40";
    case "POLICY_APPEAL_275":
      return "bg-[#35E8FF]/15 text-sky-900 dark:text-[#35E8FF] border-[#35E8FF]/45";
    case "SECONDARY_COB_BALANCER":
      return "bg-amber-500/15 text-amber-800 dark:text-amber-300 border-amber-500/40";
    case "STATUTORY_LEGAL_HAMMER":
      return "bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/40";
  }
}

function urgencyBadgeClass(tier: "CRITICAL" | "HIGH" | "URGENT" | "WATCH"): string {
  if (tier === "CRITICAL") {
    return "bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/40";
  }
  if (tier === "HIGH" || tier === "URGENT") {
    return "bg-amber-500/15 text-amber-800 dark:text-amber-300 border-amber-500/40";
  }
  return "bg-[#35E8FF]/15 text-sky-900 dark:text-[#35E8FF] border-[#35E8FF]/40";
}

export function ArCommandWorkspace() {
  const [activePillar, setActivePillar] = useState<PillarTab>("pillar1");
  const [contractMultiplierPct, setContractMultiplierPct] = useState(145);
  const [stateCode, setStateCode] = useState("TX");
  const [laneFilter, setLaneFilter] = useState<"ALL" | DispositionLane>("ALL");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const [apiState, setApiState] = useState<{
    loading: boolean;
    latencyMs: number | null;
    snapshot: ArCommandSnapshot | null;
  }>({
    loading: false,
    latencyMs: null,
    snapshot: null,
  });

  const localSnapshot = useMemo(
    () =>
      buildArCommandSnapshot({
        contractMultiplierPct,
        statePromptPayCode: stateCode,
      }),
    [contractMultiplierPct, stateCode]
  );

  const data = apiState.snapshot ?? localSnapshot;

  const filteredRoutes = useMemo(() => {
    if (laneFilter === "ALL") return data.routedClaims;
    return data.routedClaims.filter((c) => c.lane === laneFilter);
  }, [data.routedClaims, laneFilter]);

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1800);
  };

  const handleRunLiveApi = async () => {
    setApiState((p) => ({ ...p, loading: true }));
    const started = performance.now();
    try {
      const res = await fetch("/api/ar-command", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contractMultiplierPct,
          statePromptPayCode: stateCode,
        }),
      });
      const json = (await res.json()) as ArCommandSnapshot & { latency_ms?: number };
      if (res.ok && json.ok) {
        setApiState({
          loading: false,
          latencyMs:
            typeof json.latency_ms === "number"
              ? json.latency_ms
              : Number((performance.now() - started).toFixed(1)),
          snapshot: json,
        });
        return;
      }
    } catch {
      // Fallback to local snapshot
    }
    setApiState({ loading: false, latencyMs: null, snapshot: null });
  };

  const maxHeatmapDollars = Math.max(
    ...data.attributionHeatmap.map((row) => row.dollarsAtRisk),
    1
  );

  return (
    <div className="w-full space-y-6">
      {/* Top Executive A/R Command Banner */}
      <div className="rounded-2xl border border-slate-300 dark:border-white/15 bg-white/85 dark:bg-[#0B1220]/90 backdrop-blur-2xl p-4 sm:p-6 space-y-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.22)]">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10.5px] font-mono font-bold uppercase tracking-wider bg-[#35E8FF]/15 text-sky-900 dark:text-[#35E8FF] border border-[#35E8FF]/40">
                <TrendingUp className="w-3 h-3" />
                3-Pillar A/R Recovery &amp; Cash Control OS
              </span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10.5px] font-mono font-bold bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 border border-emerald-500/35">
                <ShieldCheck className="w-3 h-3" />
                100% Synthetic Zero-PHI Command Deck
              </span>
            </div>
            <h1 className="text-xl sm:text-2xl font-display font-bold text-slate-950 dark:text-white tracking-tight">
              A/R Command Center — Underpayments, 276/277 Radar &amp; Cash Tie-Out
            </h1>
            <p className="text-xs text-slate-600 dark:text-slate-400 max-w-3xl">
              Eliminate the 3 biggest blind spots in US healthcare A/R: silent fee-schedule underpayments &amp; wrong-lane appeals, 276/277 black-hole claims aging past CO-29/IDR clocks, and unreconciled 835/PLB cash variance with serial-touched rep queues.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              disabled={apiState.loading}
              onClick={() => void handleRunLiveApi()}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#35E8FF] text-[#070B13] text-xs font-mono font-bold hover:brightness-110 transition-all cursor-pointer disabled:opacity-60"
            >
              <Play className="w-3.5 h-3.5" />
              {apiState.loading
                ? "Computing..."
                : apiState.snapshot
                ? `Re-Run /api/ar-command (${apiState.latencyMs ?? 1}ms)`
                : "Run Live /api/ar-command"}
            </button>
            <Link
              href="/appeals"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 dark:border-white/20 bg-white dark:bg-white/[0.06] text-xs font-mono font-bold text-slate-900 dark:text-white hover:border-[#35E8FF] transition-all"
            >
              Policy Appeals Studio
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        {/* 5 Top Executive KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 font-mono">
          <div className="rounded-xl border border-slate-200 dark:border-white/15 bg-slate-50/90 dark:bg-[#060A13] p-3.5">
            <div className="text-[10.5px] uppercase text-slate-500 dark:text-slate-400">
              Total Recoverable Pipeline
            </div>
            <div className="text-xl font-extrabold text-sky-700 dark:text-[#35E8FF] tabular-nums mt-0.5">
              ${data.summaryKpis.totalRecoverableCashPipeline.toLocaleString()}
            </div>
            <div className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">
              Across all 3 A/R pillars
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-white/15 bg-slate-50/90 dark:bg-[#060A13] p-3.5">
            <div className="text-[10.5px] uppercase text-slate-500 dark:text-slate-400">
              Silent Underpayments
            </div>
            <div className="text-xl font-extrabold text-amber-700 dark:text-amber-300 tabular-nums mt-0.5">
              ${data.summaryKpis.silentUnderpaymentsDollars.toLocaleString()}
            </div>
            <div className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">
              {data.summaryKpis.silentUnderpaymentCount} paid claims short-paid
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-white/15 bg-slate-50/90 dark:bg-[#060A13] p-3.5">
            <div className="text-[10.5px] uppercase text-slate-500 dark:text-slate-400">
              276/277 Black-Hole A/R
            </div>
            <div className="text-xl font-extrabold text-rose-600 dark:text-rose-400 tabular-nums mt-0.5">
              ${data.summaryKpis.blackHoleAtRiskDollars.toLocaleString()}
            </div>
            <div className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">
              {data.summaryKpis.payerCallHoursEliminated}h payer hold saved
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-white/15 bg-slate-50/90 dark:bg-[#060A13] p-3.5">
            <div className="text-[10.5px] uppercase text-slate-500 dark:text-slate-400">
              835-to-Bank Variance
            </div>
            <div className="text-xl font-extrabold text-emerald-600 dark:text-emerald-400 tabular-nums mt-0.5">
              ${data.summaryKpis.bankTieOutDelta.toFixed(2)}
            </div>
            <div className="text-[10px] text-rose-600 dark:text-rose-400 mt-0.5">
              ${data.summaryKpis.plbClawbackAndSkimDollars.toLocaleString()} PLB clawbacks caught
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-white/15 bg-slate-50/90 dark:bg-[#060A13] p-3.5 col-span-2 lg:col-span-1">
            <div className="text-[10.5px] uppercase text-slate-500 dark:text-slate-400">
              Serial-Touch Alerts
            </div>
            <div className="text-xl font-extrabold text-rose-600 dark:text-rose-400 tabular-nums mt-0.5">
              {data.summaryKpis.serialTouchedCount} Claims
            </div>
            <div className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">
              {data.summaryKpis.criticalDeadlinesCount} critical clocks &lt;= 7d
            </div>
          </div>
        </div>

        {/* 3-Pillar Segmented Navigation */}
        <div
          role="tablist"
          aria-label="A/R Command Pillars"
          className="grid grid-cols-1 md:grid-cols-3 gap-2.5 pt-1"
        >
          {(
            [
              {
                id: "pillar1",
                tag: "PRIORITY 1",
                title: "Underpayments & 4-Lane Router",
                sub: "Contract Fee-Schedule Variance + Freq 7 vs. Appeal vs. COB",
                icon: GitFork,
              },
              {
                id: "pillar2",
                tag: "PRIORITY 2",
                title: "276/277 Radar & Escalation Clocks",
                sub: "CNOF / Pended Unstall + NSA IDR / MA / Prompt-Pay Timers",
                icon: Radar,
              },
              {
                id: "pillar3",
                tag: "PRIORITY 3",
                title: "835 Bank Tie-Out & Serial-Touch Heatmap",
                sub: "BPR/PLB Penny Reconciliation + Expected-Cash Queue & Attribution",
                icon: Banknote,
              },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const active = activePillar === tab.id;
            return (
              <button
                key={tab.id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => setActivePillar(tab.id)}
                className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer space-y-1 ${
                  active
                    ? "bg-[#35E8FF] text-[#070B13] border-[#35E8FF] shadow-[0_0_24px_rgba(53,232,255,0.22)]"
                    : "bg-slate-100/90 dark:bg-[#060A13] text-slate-800 dark:text-slate-200 border-slate-300 dark:border-white/15 hover:border-[#35E8FF]/60"
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-[10px] font-mono font-bold uppercase tracking-wider">
                  <span className="inline-flex items-center gap-1.5">
                    <Icon className="w-3.5 h-3.5" />
                    {tab.tag}
                  </span>
                </div>
                <div className="text-sm font-bold leading-snug">{tab.title}</div>
                <div
                  className={`text-[11px] leading-snug ${
                    active ? "text-[#070B13]/80" : "text-slate-500 dark:text-slate-400"
                  }`}
                >
                  {tab.sub}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* ================================================================= */}
      {/* PILLAR 1: CONTRACT UNDERPAYMENTS + 4-LANE A/R DISPOSITION ROUTER  */}
      {/* ================================================================= */}
      {activePillar === "pillar1" && (
        <div className="space-y-6">
          {/* Live Contract Fee-Schedule CSV Upload & Real CO-45 Variance Engine */}
          <FeeScheduleAuditor />

          {/* Contract Fee-Schedule Variance Auditor */}
          <div className="rounded-2xl border border-slate-300 dark:border-white/15 bg-white/85 dark:bg-[#0B1220]/90 backdrop-blur-2xl p-4 sm:p-6 space-y-4">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-white/12">
              <div>
                <div className="text-[10.5px] font-mono font-bold uppercase tracking-wider text-sky-700 dark:text-[#35E8FF]">
                  1A · Contract Fee-Schedule &amp; Silent Underpayment Sentinel
                </div>
                <h2 className="text-base sm:text-lg font-bold text-slate-950 dark:text-white">
                  Catches Paid Claims (
                  <code className="px-1.5 py-0.5 rounded bg-slate-200 dark:bg-white/10 font-mono text-xs text-sky-800 dark:text-[#35E8FF]">
                    CLP02 = 1
                  </code>
                  ) That Silently Short-Paid Your Contract
                </h2>
              </div>

              <div className="flex flex-wrap items-center gap-4 bg-slate-100 dark:bg-[#060A13] px-4 py-2.5 rounded-xl border border-slate-200 dark:border-white/15">
                <div className="space-y-1 min-w-[190px]">
                  <div className="flex justify-between text-[11px] font-mono">
                    <span className="text-slate-600 dark:text-slate-400">Contract % of Medicare</span>
                    <span className="font-bold text-slate-950 dark:text-white">
                      {contractMultiplierPct}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={110}
                    max={200}
                    step={5}
                    value={contractMultiplierPct}
                    onChange={(e) => {
                      setContractMultiplierPct(Number(e.target.value));
                      setApiState((p) => ({ ...p, snapshot: null }));
                    }}
                    aria-label="Contract Multiplier Percent of Medicare"
                    className="w-full accent-[#35E8FF] cursor-pointer"
                  />
                </div>

                <label className="space-y-1">
                  <span className="block text-[10px] font-mono uppercase text-slate-500 dark:text-slate-400">
                    State Statute
                  </span>
                  <select
                    value={stateCode}
                    onChange={(e) => {
                      setStateCode(e.target.value);
                      setApiState((p) => ({ ...p, snapshot: null }));
                    }}
                    className="rounded-lg border border-slate-300 dark:border-white/15 bg-white dark:bg-[#0B1220] px-2.5 py-1 text-xs font-mono font-bold text-slate-950 dark:text-white"
                  >
                    {["TX", "CA", "NY", "FL", "IL"].map((st) => (
                      <option key={st} value={st}>
                        {st} Prompt-Pay
                      </option>
                    ))}
                  </select>
                </label>
              </div>
            </div>

            <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-white/15">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-100 dark:bg-[#060A13] text-[10.5px] font-mono uppercase text-slate-600 dark:text-slate-400 border-b border-slate-200 dark:border-white/15">
                    <th className="py-2.5 px-3">Claim / Payer</th>
                    <th className="py-2.5 px-3">Billed → Paid CPT</th>
                    <th className="py-2.5 px-3">Variance Trap</th>
                    <th className="py-2.5 px-3 text-right">Contracted</th>
                    <th className="py-2.5 px-3 text-right">Remitted</th>
                    <th className="py-2.5 px-3 text-right">Short-Pay</th>
                    <th className="py-2.5 px-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-white/10 bg-white dark:bg-[#08101E]">
                  {data.underpayments.map((row) => {
                    const isDowncode = row.billedCpt !== row.paidCpt;
                    return (
                      <tr key={row.id}>
                        <td className="py-3 px-3 align-top">
                          <div className="font-mono font-bold text-slate-950 dark:text-white">
                            {row.claimId}
                          </div>
                          <div className="text-[11px] text-slate-500 dark:text-slate-400">
                            {row.payerName} · {row.dos}
                          </div>
                        </td>
                        <td className="py-3 px-3 font-mono align-top whitespace-nowrap">
                          <span className="font-bold text-slate-950 dark:text-white">
                            {row.billedCpt}
                          </span>
                          {row.modifiers.length > 0 && (
                            <span className="text-slate-500">:{row.modifiers.join(",")}</span>
                          )}
                          {isDowncode && (
                            <span className="ml-1.5 px-1.5 py-0.5 rounded bg-rose-500/15 text-rose-700 dark:text-rose-300 border border-rose-500/35 text-[10px] font-bold">
                              → {row.paidCpt} SWAP
                            </span>
                          )}
                        </td>
                        <td className="py-3 px-3 align-top max-w-xs">
                          <div className="text-[10.5px] font-mono font-bold text-amber-800 dark:text-amber-300">
                            {row.varianceType.replace(/_/g, " ")}
                          </div>
                          <div className="text-[11px] text-slate-600 dark:text-slate-400 leading-snug">
                            {row.contractRuleApplied}
                          </div>
                        </td>
                        <td className="py-3 px-3 text-right font-mono font-bold text-slate-900 dark:text-white tabular-nums align-top">
                          ${row.expectedContracted.toLocaleString()}
                        </td>
                        <td className="py-3 px-3 text-right font-mono text-slate-600 dark:text-slate-400 tabular-nums align-top">
                          ${row.actualPaid.toLocaleString()}
                        </td>
                        <td className="py-3 px-3 text-right font-mono font-extrabold text-rose-600 dark:text-rose-400 tabular-nums align-top">
                          -${row.varianceDollars.toLocaleString()}
                        </td>
                        <td className="py-3 px-3 text-right align-top whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => handleCopy(row.id, row.demandPacket)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#35E8FF] text-[#070B13] text-[10.5px] font-mono font-bold hover:brightness-110 cursor-pointer"
                          >
                            {copiedId === row.id ? (
                              <>
                                <Check className="w-3 h-3" /> Copied
                              </>
                            ) : (
                              <>
                                <Copy className="w-3 h-3" /> Copy Demand
                              </>
                            )}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* 4-Lane A/R Disposition Router */}
          <div className="rounded-2xl border border-slate-300 dark:border-white/15 bg-white/85 dark:bg-[#0B1220]/90 backdrop-blur-2xl p-4 sm:p-6 space-y-4">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
              <div>
                <div className="text-[10.5px] font-mono font-bold uppercase tracking-wider text-sky-700 dark:text-[#35E8FF]">
                  1B · Deterministic 4-Lane A/R Disposition Router
                </div>
                <h2 className="text-base sm:text-lg font-bold text-slate-950 dark:text-white">
                  Stops Staff From Wasting 45 Days Appealing a 12-Day Corrected Claim (or Causing CO-18 Loops)
                </h2>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    { id: "ALL", label: "All 4 Lanes" },
                    { id: "CORRECTED_CLAIM_FREQ7", label: "Lane A · Freq 7" },
                    { id: "POLICY_APPEAL_275", label: "Lane B · Policy Appeal" },
                    { id: "SECONDARY_COB_BALANCER", label: "Lane C · COB" },
                    { id: "STATUTORY_LEGAL_HAMMER", label: "Lane D · Statutory" },
                  ] as const
                ).map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setLaneFilter(f.id)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-mono font-bold border transition-all cursor-pointer ${
                      laneFilter === f.id
                        ? "bg-[#35E8FF] text-[#070B13] border-[#35E8FF]"
                        : "bg-slate-100 dark:bg-[#060A13] text-slate-700 dark:text-slate-300 border-slate-300 dark:border-white/15"
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
              {filteredRoutes.map((item) => (
                <div
                  key={item.id}
                  className="rounded-xl border border-slate-200 dark:border-white/15 bg-slate-50/90 dark:bg-[#060A13] p-4 space-y-2.5 flex flex-col justify-between"
                >
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold border ${laneBadgeClass(
                          item.lane
                        )}`}
                      >
                        {item.laneLabel}
                      </span>
                      <span className="text-[11px] font-mono font-bold text-slate-700 dark:text-slate-300">
                        ~{item.expectedDaysToCash}d to Cash ·{" "}
                        <span className="text-rose-600 dark:text-rose-400">
                          ${item.deniedAmount.toLocaleString()}
                        </span>
                      </span>
                    </div>

                    <div className="text-xs font-mono font-bold text-slate-950 dark:text-white">
                      {item.claimId} · {item.payerId} · CPT {item.cpt} ·{" "}
                      <span className="text-rose-600 dark:text-rose-400">
                        {item.carc} / {item.rarc}
                      </span>
                    </div>

                    <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                      {item.whyThisLane}
                    </p>

                    <div className="p-2.5 rounded-lg bg-white dark:bg-[#0B1220] border border-slate-200 dark:border-white/12 font-mono text-[10.5px] text-sky-900 dark:text-cyan-200 break-words leading-relaxed">
                      {item.exactActionArtifact}
                    </div>

                    {item.cobBalanceCheck && (
                      <div className="flex flex-wrap items-center gap-2 text-[10.5px] font-mono text-emerald-700 dark:text-emerald-300">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>
                          Loop 2430 Zero-Balance Verified: Billed ${item.cobBalanceCheck.billed} - CAS $
                          {item.cobBalanceCheck.primaryCasTotal} = Paid ${item.cobBalanceCheck.primaryPaid} (Delta $0.00)
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-200 dark:border-white/10 text-[11px]">
                    <span className="text-emerald-700 dark:text-emerald-300 font-medium">
                      ✓ {item.avoidedMistake}
                    </span>
                    <div className="flex items-center gap-2">
                      {item.lane === "POLICY_APPEAL_275" && (
                        <Link
                          href="/appeals"
                          className="px-2.5 py-1 rounded-lg bg-[#35E8FF] text-[#070B13] font-mono text-[10.5px] font-bold"
                        >
                          Open /appeals →
                        </Link>
                      )}
                      <button
                        type="button"
                        onClick={() => handleCopy(item.id, item.exactActionArtifact)}
                        className="px-2.5 py-1 rounded-lg border border-slate-300 dark:border-white/20 text-slate-800 dark:text-slate-200 font-mono text-[10.5px] font-bold cursor-pointer hover:border-[#35E8FF]"
                      >
                        {copiedId === item.id ? "Copied" : "Copy Patch"}
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* PILLAR 2: 276/277 BLACK-HOLE RADAR + STATUTORY ESCALATION CLOCKS  */}
      {/* ================================================================= */}
      {activePillar === "pillar2" && (
        <div className="space-y-6">
          {/* 276/277 Black-Hole Aging Radar */}
          <div className="rounded-2xl border border-slate-300 dark:border-white/15 bg-white/85 dark:bg-[#0B1220]/90 backdrop-blur-2xl p-4 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-[10.5px] font-mono font-bold uppercase tracking-wider text-rose-600 dark:text-rose-400">
                  2A · X12 276/277 Black-Hole Aging Radar &amp; Payer-Call Eliminator
                </div>
                <h2 className="text-base sm:text-lg font-bold text-slate-950 dark:text-white">
                  Unpaid Claims With Zero 835 Remittance — Intercepted Before the 90-Day CO-29 Cliff
                </h2>
              </div>
              <span className="px-3 py-1 rounded-full text-[11px] font-mono font-bold bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 border border-emerald-500/35">
                {data.summaryKpis.payerCallHoursEliminated} hrs of IVR phone holds eliminated
              </span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
              {data.blackHoleClaims.map((bh) => (
                <div
                  key={bh.id}
                  className="rounded-xl border border-slate-200 dark:border-white/15 bg-slate-50/90 dark:bg-[#060A13] p-4 space-y-2.5 flex flex-col justify-between"
                >
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold border ${urgencyBadgeClass(
                          bh.riskTier
                        )}`}
                      >
                        {bh.riskTier} · STC*{bh.stcCategory}:{bh.stcStatus}
                      </span>
                      <span className="font-mono text-xs font-extrabold text-rose-600 dark:text-rose-400">
                        Day {bh.daysSinceSubmit} Silent · {bh.daysLeftBeforeCO29}d to CO-29
                      </span>
                    </div>

                    <div className="text-xs font-mono font-bold text-slate-950 dark:text-white">
                      {bh.claimId} · {bh.payerName} · CPT {bh.cpt} ·{" "}
                      <span className="text-sky-700 dark:text-[#35E8FF]">
                        ${bh.billedAmount.toLocaleString()}
                      </span>
                    </div>

                    <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                      <strong className="text-slate-950 dark:text-white">277 Status:</strong>{" "}
                      {bh.stcMeaning}
                    </p>

                    <div className="p-2.5 rounded-lg bg-white dark:bg-[#0B1220] border border-slate-200 dark:border-white/12 font-mono text-[10.5px] text-slate-700 dark:text-slate-300 space-y-1">
                      <div>
                        <span className="text-slate-500">277 Trace:</span> {bh.last277TraceId}
                      </div>
                      <div className="text-emerald-700 dark:text-emerald-300">
                        <span className="text-slate-500">Immutable POTF:</span>{" "}
                        {bh.clearinghouse277caReceipt}
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-200 dark:border-white/10">
                    <span className="text-[11px] font-mono text-slate-600 dark:text-slate-400">
                      Saves ~{bh.eliminatedCallMinutes} min IVR hold
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCopy(bh.id, bh.potfPacket)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#35E8FF] text-[#070B13] text-[11px] font-mono font-bold hover:brightness-110 cursor-pointer"
                    >
                      {copiedId === bh.id ? (
                        <>
                          <Check className="w-3.5 h-3.5" /> Packet Copied
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" /> {bh.autoActionLabel}
                        </>
                      )}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Statutory Countdown Escalation State Machine */}
          <div className="rounded-2xl border border-slate-300 dark:border-white/15 bg-white/85 dark:bg-[#0B1220]/90 backdrop-blur-2xl p-4 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-[10.5px] font-mono font-bold uppercase tracking-wider text-sky-700 dark:text-[#35E8FF]">
                  2B · Multi-Level Statutory Countdown Escalation Engine
                </div>
                <h2 className="text-base sm:text-lg font-bold text-slate-950 dark:text-white">
                  Zero Missed NSA IDR, MAXIMUS IRE, Medicare QIC/ALJ, or Prompt-Pay Clocks
                </h2>
              </div>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-mono font-bold bg-rose-500/15 text-rose-700 dark:text-rose-300 border border-rose-500/35">
                <Clock className="w-3.5 h-3.5" />
                {data.summaryKpis.criticalDeadlinesCount} Critical Clocks &lt;= 7 Days
              </span>
            </div>

            <div className="space-y-3">
              {data.escalationCases.map((esc) => (
                <div
                  key={esc.id}
                  className="rounded-xl border border-slate-200 dark:border-white/15 bg-slate-50/90 dark:bg-[#060A13] p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                >
                  <div className="space-y-1.5 max-w-3xl">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold border ${urgencyBadgeClass(
                          esc.urgency
                        )}`}
                      >
                        {esc.urgency} · T-{esc.daysRemaining} DAYS LEFT
                      </span>
                      <span className="font-mono text-xs font-bold text-slate-950 dark:text-white">
                        {esc.claimId} · {esc.payerId} · {esc.cpt} ({esc.carc})
                      </span>
                      <span className="font-mono text-xs font-extrabold text-sky-700 dark:text-[#35E8FF]">
                        ${esc.atRiskDollars.toLocaleString()} · {esc.overturnProbabilityPct}% Est. Win
                      </span>
                    </div>
                    <div className="text-xs text-slate-700 dark:text-slate-300">
                      <strong className="text-slate-950 dark:text-white">Current:</strong>{" "}
                      {esc.currentStage} <span className="mx-1 text-sky-600 dark:text-[#35E8FF]">→</span>{" "}
                      <strong className="text-slate-950 dark:text-white">Auto-Escalate To:</strong>{" "}
                      {esc.nextEscalationStage}
                    </div>
                    <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                      <Gavel className="w-3.5 h-3.5 text-sky-600 dark:text-[#35E8FF] shrink-0" />
                      <span>{esc.statuteCitation}</span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleCopy(esc.id, esc.escalationPacket)}
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-[#35E8FF] text-[#070B13] text-xs font-mono font-bold hover:brightness-110 shrink-0 cursor-pointer"
                  >
                    {copiedId === esc.id ? (
                      <>
                        <Check className="w-3.5 h-3.5" /> Escalation Copied
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" /> Copy Escalation Brief
                      </>
                    )}
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* PILLAR 3: 835 BANK TIE-OUT + SERIAL-TOUCH QUEUE + ATTRIBUTION     */}
      {/* ================================================================= */}
      {activePillar === "pillar3" && (
        <div className="space-y-6">
          {/* Live Multi-Batch 835 Anomaly & Silent-Recoupment Radar */}
          <RemitAnomalyRadar />

          {/* 835-to-Bank BPR/PLB Penny-Accurate Cash Reconciler */}
          <div className="rounded-2xl border border-slate-300 dark:border-white/15 bg-white/85 dark:bg-[#0B1220]/90 backdrop-blur-2xl p-4 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-[10.5px] font-mono font-bold uppercase tracking-wider text-sky-700 dark:text-[#35E8FF]">
                  3A · 835-to-Bank EFT Cash Tie-Out &amp; PLB Clawback Ledger
                </div>
                <h2 className="text-base sm:text-lg font-bold text-slate-950 dark:text-white">
                  {data.bankReconciliation.payerName} · Trace {data.bankReconciliation.remitTraceNumber}
                </h2>
              </div>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-mono font-bold bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/35">
                <CheckCircle2 className="w-3.5 h-3.5" />
                BANK ACH TIED OUT ($0.00 VARIANCE)
              </span>
            </div>

            {/* Accounting Equation Bar */}
            <div className="grid grid-cols-2 lg:grid-cols-5 gap-2.5 font-mono">
              <div className="p-3 rounded-xl bg-slate-100 dark:bg-[#060A13] border border-slate-200 dark:border-white/15">
                <div className="text-[10px] text-slate-500 uppercase">Gross CLP04 Paid</div>
                <div className="text-base font-bold text-slate-950 dark:text-white tabular-nums">
                  ${data.bankReconciliation.grossClaimPaymentsClp04.toLocaleString()}
                </div>
              </div>
              <div className="p-3 rounded-xl bg-rose-500/8 border border-rose-500/30">
                <div className="text-[10px] text-rose-700 dark:text-rose-300 uppercase">
                  - PLB Clawbacks/Skims
                </div>
                <div className="text-base font-bold text-rose-600 dark:text-rose-400 tabular-nums">
                  -${data.bankReconciliation.totalPlbDeductions.toLocaleString()}
                </div>
              </div>
              <div className="p-3 rounded-xl bg-emerald-500/8 border border-emerald-500/30">
                <div className="text-[10px] text-emerald-700 dark:text-emerald-300 uppercase">
                  + PLB*L6 Interest
                </div>
                <div className="text-base font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
                  +${data.bankReconciliation.totalPlbInterestCredits.toLocaleString()}
                </div>
              </div>
              <div className="p-3 rounded-xl bg-slate-100 dark:bg-[#060A13] border border-slate-200 dark:border-white/15">
                <div className="text-[10px] text-slate-500 uppercase">= BPR02 Expected ACH</div>
                <div className="text-base font-bold text-sky-700 dark:text-[#35E8FF] tabular-nums">
                  ${data.bankReconciliation.expectedBankDepositBpr02.toLocaleString()}
                </div>
              </div>
              <div className="p-3 rounded-xl bg-emerald-500/12 border border-emerald-500/40 col-span-2 lg:col-span-1">
                <div className="text-[10px] text-emerald-800 dark:text-emerald-300 uppercase">
                  Bank Deposit Match
                </div>
                <div className="text-base font-extrabold text-emerald-700 dark:text-emerald-300 tabular-nums">
                  ${data.bankReconciliation.actualBankAchDeposit.toLocaleString()}
                </div>
              </div>
            </div>

            <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-white/15">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-100 dark:bg-[#060A13] text-[10.5px] font-mono uppercase text-slate-600 dark:text-slate-400 border-b border-slate-200 dark:border-white/15">
                    <th className="py-2.5 px-3">PLB Code</th>
                    <th className="py-2.5 px-3">Reference ICN / Age</th>
                    <th className="py-2.5 px-3">Lookback Statute</th>
                    <th className="py-2.5 px-3 text-right">Cash Impact</th>
                    <th className="py-2.5 px-3">Automated Finance Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-white/10 bg-white dark:bg-[#08101E]">
                  {data.bankReconciliation.plbLines.map((plb) => (
                    <tr key={plb.id}>
                      <td className="py-3 px-3 font-mono font-bold text-slate-950 dark:text-white whitespace-nowrap">
                        PLB*{plb.plbCode}
                        <div className="text-[10.5px] font-sans font-normal text-slate-500 dark:text-slate-400">
                          {plb.plbLabel}
                        </div>
                      </td>
                      <td className="py-3 px-3 font-mono text-slate-700 dark:text-slate-300 whitespace-nowrap">
                        {plb.referenceIcn}
                        <div className="text-[10.5px] text-slate-500">
                          Orig Paid: {plb.originalPaymentDate} ({plb.monthsElapsed} mo ago)
                        </div>
                      </td>
                      <td className="py-3 px-3 font-mono whitespace-nowrap">
                        {plb.exceedsLookbackCap ? (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-500/15 text-rose-700 dark:text-rose-300 border border-rose-500/40">
                            EXCEEDS {plb.stateLookbackCapMonths}MO CAP
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-200 dark:bg-white/10 text-slate-700 dark:text-slate-300">
                            Within {plb.stateLookbackCapMonths}mo
                          </span>
                        )}
                      </td>
                      <td
                        className={`py-3 px-3 text-right font-mono font-extrabold tabular-nums whitespace-nowrap ${
                          plb.amount > 0
                            ? "text-rose-600 dark:text-rose-400"
                            : "text-emerald-600 dark:text-emerald-400"
                        }`}
                      >
                        {plb.amount > 0
                          ? `-$${plb.amount.toLocaleString()}`
                          : `+$${Math.abs(plb.amount).toLocaleString()}`}
                      </td>
                      <td className="py-3 px-3 text-slate-700 dark:text-slate-300 leading-snug">
                        {plb.actionRequired}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Expected-Cash Priority Worklist & Anti-Serial-Touch Radar */}
          <div className="rounded-2xl border border-slate-300 dark:border-white/15 bg-white/85 dark:bg-[#0B1220]/90 backdrop-blur-2xl p-4 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-[10.5px] font-mono font-bold uppercase tracking-wider text-sky-700 dark:text-[#35E8FF]">
                  3B · Expected-Cash Priority Queue &amp; Anti-Serial-Touch Radar
                </div>
                <h2 className="text-base sm:text-lg font-bold text-slate-950 dark:text-white">
                  Ranked by (Expected Net Cash × Overturn %) ÷ Days to Statutory Cliff
                </h2>
              </div>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-mono font-bold bg-rose-500/15 text-rose-700 dark:text-rose-300 border border-rose-500/35">
                <Flame className="w-3.5 h-3.5" />
                {data.summaryKpis.serialTouchedCount} Accounts Flagged (&gt;= 3 Touches Without Movement)
              </span>
            </div>

            <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-white/15">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-100 dark:bg-[#060A13] text-[10.5px] font-mono uppercase text-slate-600 dark:text-slate-400 border-b border-slate-200 dark:border-white/15">
                    <th className="py-2.5 px-3">Priority Score</th>
                    <th className="py-2.5 px-3">Claim / Clinic / MD</th>
                    <th className="py-2.5 px-3">Root-Cause Owner</th>
                    <th className="py-2.5 px-3 text-right">Expected Cash</th>
                    <th className="py-2.5 px-3 text-right">Cliff</th>
                    <th className="py-2.5 px-3">Touch Audit</th>
                    <th className="py-2.5 px-3">Next Route</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-white/10 bg-white dark:bg-[#08101E]">
                  {data.priorityQueue.map((acc) => (
                    <tr key={acc.id}>
                      <td className="py-3 px-3 font-mono font-extrabold text-sky-700 dark:text-[#35E8FF] tabular-nums">
                        {acc.priorityScore.toLocaleString()}
                      </td>
                      <td className="py-3 px-3">
                        <div className="font-mono font-bold text-slate-950 dark:text-white">
                          {acc.claimId} · {acc.cpt} ({acc.carc})
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400">
                          {acc.clinicSite} · {acc.renderingProvider}
                        </div>
                      </td>
                      <td className="py-3 px-3 font-mono text-[11px] text-slate-700 dark:text-slate-300">
                        {acc.rootCauseOwner}
                      </td>
                      <td className="py-3 px-3 text-right font-mono font-bold text-slate-950 dark:text-white tabular-nums">
                        ${acc.expectedNetCash.toLocaleString()}
                        <div className="text-[10px] text-emerald-600 dark:text-emerald-400">
                          {acc.overturnProbabilityPct}% win
                        </div>
                      </td>
                      <td className="py-3 px-3 text-right font-mono font-bold text-rose-600 dark:text-rose-400 whitespace-nowrap">
                        {acc.daysUntilCliff}d left
                      </td>
                      <td className="py-3 px-3 whitespace-nowrap">
                        {acc.serialTouchFlagged ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-rose-500/15 text-rose-700 dark:text-rose-300 border border-rose-500/40">
                            <ShieldAlert className="w-3 h-3" />
                            {acc.touchCount}× SERIAL TOUCH
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 border border-emerald-500/35">
                            {acc.touchCount} touch · Clean
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-3 text-[11px] font-semibold text-slate-800 dark:text-slate-200">
                        {acc.recommendedAssignee}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Upstream Clinic Site & Failure-Owner Attribution Heatmap */}
          <div className="rounded-2xl border border-slate-300 dark:border-white/15 bg-white/85 dark:bg-[#0B1220]/90 backdrop-blur-2xl p-4 sm:p-6 space-y-4">
            <div className="flex items-center gap-2">
              <Building2 className="w-4 h-4 text-sky-600 dark:text-[#35E8FF]" />
              <div>
                <div className="text-[10.5px] font-mono font-bold uppercase tracking-wider text-sky-700 dark:text-[#35E8FF]">
                  3C · Upstream Root-Cause Attribution Heatmap (Clinic Sites &amp; Operational Owners)
                </div>
                <h2 className="text-base sm:text-lg font-bold text-slate-950 dark:text-white">
                  Pinpoint Exactly Which Facility &amp; Workflow Leaks Next Month&apos;s Revenue
                </h2>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {data.attributionHeatmap.map((row) => {
                const pct = Math.max(12, Math.round((row.dollarsAtRisk / maxHeatmapDollars) * 100));
                return (
                  <div
                    key={`${row.groupType}-${row.name}`}
                    className="rounded-xl border border-slate-200 dark:border-white/15 bg-slate-50/90 dark:bg-[#060A13] p-4 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded text-[9.5px] font-mono font-bold bg-slate-200 dark:bg-white/10 text-slate-800 dark:text-slate-200">
                          {row.groupType}
                        </span>
                        <span className="text-xs font-bold text-slate-950 dark:text-white">
                          {row.name}
                        </span>
                      </div>
                      <span className="font-mono text-xs font-extrabold text-rose-600 dark:text-rose-400">
                        ${row.dollarsAtRisk.toLocaleString()}
                      </span>
                    </div>

                    <div className="h-2 w-full rounded-full bg-slate-200 dark:bg-white/10 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#35E8FF] to-rose-500"
                        style={{ width: `${pct}%` }}
                      />
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 text-[10.5px] font-mono text-slate-500 dark:text-slate-400">
                      <span>
                        {row.claimCount} claims · Avg {row.avgTouches} touches
                      </span>
                      <span className="text-amber-700 dark:text-amber-300 font-semibold">
                        Top Code: {row.dominantCarc}
                      </span>
                    </div>

                    <div className="text-[11px] text-slate-700 dark:text-slate-300 leading-snug pt-0.5">
                      <strong className="text-sky-700 dark:text-[#35E8FF]">Upstream Vaccine:</strong>{" "}
                      {row.preventiveFix}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
