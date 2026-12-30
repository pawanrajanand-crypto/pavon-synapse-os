"use client";

import React, { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { MotionHeader } from "@/components/ui/motion-header";
import {
  PAYER_BOT_PLAYBOOKS,
  runBattleOfBotsSimulation,
  type AutonomousReactionVector,
  type BattleRoundEvent,
  type BattleSimulationResult,
  type DefenseTier,
  type PayerBotCategory,
} from "@/lib/battle-of-bots-engine";
import {
  Activity,
  Bot,
  Check,
  CheckCircle2,
  Copy,
  Cpu,
  FileWarning,
  Gavel,
  Lock,
  Play,
  Scale,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Swords,
  Zap,
} from "lucide-react";

const CATEGORY_FILTERS: Array<{ id: "ALL" | PayerBotCategory; label: string }> = [
  { id: "ALL", label: `All ${PAYER_BOT_PLAYBOOKS.length} Payer Bots` },
  { id: "CLINICAL_DENIAL", label: "Clinical Bots" },
  { id: "PRIOR_AUTH_UM", label: "Prior Auth / UM" },
  { id: "CODING_DOWNCODE", label: "E&M Downcoding" },
  { id: "REPRICING_CLAWBACK", label: "Repricing & Clawbacks" },
  { id: "PAYMENT_STALL", label: "Attachment / Stall" },
];

function eventBorderAndBadge(status: BattleRoundEvent["status"]) {
  if (status === "ATTACK" || status === "LEAKED") {
    return {
      border: "border-rose-500/35 bg-rose-500/10",
      badge: "bg-rose-500/20 text-rose-700 dark:text-rose-300 border-rose-500/40",
      delta: "text-rose-600 dark:text-rose-400",
    };
  }
  if (status === "BLOCKED_PREFLIGHT" || status === "INOCULATED") {
    return {
      border: "border-slate-300 dark:border-white/30 bg-sky-500/10 dark:bg-white/[0.05]",
      badge: "bg-sky-500/15 dark:bg-white/15 text-sky-800 dark:text-white border-sky-500/35 dark:border-white/35",
      delta: "text-sky-700 dark:text-[#35E8FF]",
    };
  }
  return {
    border: "border-[#35E8FF]/40 bg-[#35E8FF]/10",
    badge: "bg-[#35E8FF]/20 text-sky-900 dark:text-[#35E8FF] border-[#35E8FF]/45",
    delta: "text-sky-700 dark:text-[#35E8FF]",
  };
}

function vectorPhaseTag(phase: AutonomousReactionVector["phase"]) {
  switch (phase) {
    case "PRE_FLIGHT_837P":
      return { label: "PRE-FLIGHT 837P", cls: "bg-[#35E8FF]/15 text-sky-900 dark:text-[#35E8FF] border-[#35E8FF]/40" };
    case "COUNTER_AI_140MS":
      return { label: "140MS COUNTER-AI", cls: "bg-indigo-500/15 text-indigo-800 dark:text-indigo-300 border-indigo-500/40" };
    case "X12_REMIT_PATCH":
      return { label: "X12 / PLB PATCH", cls: "bg-amber-500/15 text-amber-900 dark:text-amber-300 border-amber-500/40" };
    case "STATUTORY_ESCALATION":
      return { label: "STATUTORY HAMMER", cls: "bg-rose-500/15 text-rose-800 dark:text-rose-300 border-rose-500/40" };
    case "EHR_VACCINE_2FA":
      return { label: "EHR VACCINE · 2FA", cls: "bg-slate-900/10 dark:bg-white/12 text-slate-900 dark:text-white border-slate-400/50 dark:border-white/30" };
  }
}

export function BattleOfBotsSection({ embedded = false }: { embedded?: boolean } = {}) {
  const [categoryFilter, setCategoryFilter] = useState<"ALL" | PayerBotCategory>("ALL");
  const [scenarioId, setScenarioId] = useState(PAYER_BOT_PLAYBOOKS[0].id);
  const [defenseTier, setDefenseTier] = useState<DefenseTier>("autonomous");
  const [claimVolume, setClaimVolume] = useState(500);
  const [avgClaimValue, setAvgClaimValue] = useState(1450);
  const [copiedRebuttal, setCopiedRebuttal] = useState(false);

  const [apiState, setApiState] = useState<{
    loading: boolean;
    latencyMs: number | null;
    error: string | null;
    result: BattleSimulationResult | null;
  }>({
    loading: false,
    latencyMs: null,
    error: null,
    result: null,
  });

  // Allow Command Palette (Cmd+K) or other sections to jump directly to a specific payer bot
  useEffect(() => {
    const onSelectBot = (ev: Event) => {
      const custom = ev as CustomEvent<{ scenarioId?: string }>;
      if (custom.detail?.scenarioId) {
        setCategoryFilter("ALL");
        setScenarioId(custom.detail.scenarioId);
        setApiState((p) => ({ ...p, result: null, error: null }));
      }
    };
    window.addEventListener("dcr:select-payer-bot", onSelectBot);
    return () => window.removeEventListener("dcr:select-payer-bot", onSelectBot);
  }, []);

  const visiblePlaybooks = useMemo(() => {
    if (categoryFilter === "ALL") return PAYER_BOT_PLAYBOOKS;
    return PAYER_BOT_PLAYBOOKS.filter((pb) => pb.category === categoryFilter);
  }, [categoryFilter]);

  const localSim = useMemo(
    () =>
      runBattleOfBotsSimulation({
        scenarioId,
        defenseTier,
        claimVolume,
        avgClaimValue,
      }),
    [scenarioId, defenseTier, claimVolume, avgClaimValue]
  );

  const activeSim = apiState.result ?? localSim;
  const { scenario, metrics, live837SampleCheck, events, autonomousReactionVectors } = activeSim;

  const clearApiOverride = () => {
    if (apiState.result) {
      setApiState((p) => ({ ...p, result: null, error: null }));
    }
  };

  const handleCopyRebuttal = () => {
    navigator.clipboard.writeText(scenario.sampleAppealRebuttal);
    setCopiedRebuttal(true);
    setTimeout(() => setCopiedRebuttal(false), 1800);
  };

  const handleAskPavonCounter = () => {
    window.dispatchEvent(
      new CustomEvent("dcr:ask-pavon", {
        detail: {
          query: `How does DCR automatically counter ${scenario.name} (${scenario.targetCarcs.join(", ")}) across all payment recovery vectors?`,
        },
      })
    );
  };

  const handleRunApiSkirmish = async () => {
    setApiState((p) => ({ ...p, loading: true, error: null }));
    const started = performance.now();
    try {
      const res = await fetch("/api/battle-of-bots", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          scenarioId,
          defenseTier,
          claimVolume,
          avgClaimValue,
        }),
      });
      const json = (await res.json()) as BattleSimulationResult & {
        latency_ms?: number;
        error?: string;
      };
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
        result: json,
      });
    } catch (err) {
      setApiState({
        loading: false,
        latencyMs: null,
        error: err instanceof Error ? err.message : "Simulation request failed",
        result: null,
      });
    }
  };

  return (
    <section
      id={embedded ? undefined : "battle-of-bots"}
      className={
        embedded
          ? "w-full relative"
          : "py-16 md:py-24 bg-[#070B13] border-b border-[#1E293B] relative overflow-hidden"
      }
    >
      {!embedded && (
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,rgba(244,63,94,0.08),transparent_50%),radial-gradient(ellipse_at_bottom_right,rgba(255,255,255,0.10),transparent_50%)] pointer-events-none" />
      )}

      <div className={embedded ? "w-full relative z-10" : "w-full max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 relative z-10"}>
        {!embedded && (
          <MotionHeader
            badge={
              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-rose-500/15 border border-rose-500/30 text-rose-400 text-xs font-mono font-semibold uppercase tracking-wider mb-2">
                <Swords className="w-3.5 h-3.5" />
                9-Bot Payer Counter-Intelligence · Autonomous Multi-Vector Defense
              </div>
            }
            title={
              <>
                Counter All <span className="font-mono text-rose-400">9 US Payer Bots</span> Automatically{" "}
                <strong className="text-[#35E8FF]">Toward Payment</strong>
              </>
            }
            description="Every major payer bot — Cigna PxDx, Optum nH Predict, eviCore, ClaimXten, E&M Downcoders, MultiPlan/Naviguard, Cotiviti, Carelon/Evolent, and Aetna CPB — mapped to 5 autonomous DCR recovery pathways."
          />
        )}

        {/* 3-Column Economic Asymmetry Breakdown */}
        <div className={embedded ? "grid grid-cols-1 md:grid-cols-3 gap-3.5" : "mt-10 grid grid-cols-1 md:grid-cols-3 gap-4"}>
          <div className="rounded-xl border border-rose-500/30 bg-[#0B1220] p-5 space-y-2">
            <div className="flex items-center justify-between text-xs font-mono text-rose-500 dark:text-rose-400">
              <span className="font-bold uppercase">9 Active Payer Bots</span>
              <span>0.2s–1.8s / ~$0.02</span>
            </div>
            <div className="text-lg font-bold text-slate-900 dark:text-white">Algorithmic Denial Warfare</div>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              <code className="text-rose-600 dark:text-rose-400">PxDx</code>,{" "}
              <code className="text-rose-600 dark:text-rose-400">nH Predict</code>,{" "}
              <code className="text-rose-600 dark:text-rose-400">eviCore</code>,{" "}
              <code className="text-rose-600 dark:text-rose-400">MultiPlan</code> &amp;{" "}
              <code className="text-rose-600 dark:text-rose-400">Cotiviti</code> attack claims automatically at near-zero marginal cost.
            </p>
          </div>

          <div className="rounded-xl border border-amber-500/30 bg-[#0B1220] p-5 space-y-2">
            <div className="flex items-center justify-between text-xs font-mono text-amber-700 dark:text-amber-300">
              <span className="font-bold uppercase">Legacy / Single-Path RCM</span>
              <span>34m / $43.00</span>
            </div>
            <div className="text-lg font-bold text-slate-900 dark:text-white">Trapped in Reactive Write-Offs</div>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              Manual teams miss 30-day NSA IDR clocks, silently post E&amp;M downcodes &amp; PLB offsets, and abandon 65% of denials below the $43 rework floor.
            </p>
          </div>

          <div className="rounded-xl border border-slate-300 dark:border-white/35 bg-[#0D1A28] p-5 space-y-2 shadow-[0_0_25px_rgba(255,255,255,0.10)]">
            <div className="flex items-center justify-between text-xs font-mono text-sky-700 dark:text-[#35E8FF]">
              <span className="font-bold uppercase">DCR 5-Vector Autonomous OS</span>
              <span>140ms / $0.38</span>
            </div>
            <div className="text-lg font-bold text-sky-700 dark:text-[#35E8FF]">Every Payment Route Armed</div>
            <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
              Simultaneously runs 837P Pre-Flight Blocking, 140ms Clinical Counter-AI, X12/PLB Patching, Federal NSA/CMS-0057-F/Prompt-Pay Escalation &amp; EHR Vaccines.
            </p>
          </div>
        </div>

        {/* Interactive Combat Simulator Panel */}
        <motion.div
          initial={{ opacity: 0.94, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: "some" }}
          transition={{ duration: 0.45 }}
          className="mt-6 rounded-2xl border border-[#1E293B] bg-[#0B1220] p-4 sm:p-6 md:p-7 shadow-2xl space-y-6"
        >
          {/* Step 1 + Step 2 Controls */}
          <div className="space-y-4 pb-5 border-b border-[#223356]">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
              <div className="space-y-1">
                <div className="text-[11px] font-mono uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-2">
                  <ShieldAlert className="w-3.5 h-3.5 text-rose-500 dark:text-rose-400" />
                  1. Select Adversarial Payer Bot ({PAYER_BOT_PLAYBOOKS.length} Documented US Payer Bots Wired)
                </div>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {CATEGORY_FILTERS.map((cat) => {
                    const active = categoryFilter === cat.id;
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => setCategoryFilter(cat.id)}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-mono font-semibold border transition-all cursor-pointer ${
                          active
                            ? "bg-[#35E8FF] text-[#070B13] border-[#35E8FF]"
                            : "bg-[#101A2F] text-slate-600 dark:text-slate-300 border-[#223356] hover:border-slate-400 dark:hover:border-white/40"
                        }`}
                      >
                        {cat.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-1.5 shrink-0">
                <div className="text-[11px] font-mono uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  2. Provider Defense Architecture
                </div>
                <div className="inline-flex flex-wrap rounded-xl bg-[#060A13] p-1 border border-[#223356] text-xs font-mono gap-1">
                  {(
                    [
                      { id: "manual", label: "Manual (2024)" },
                      { id: "copilot", label: "Copilot (2026)" },
                      { id: "autonomous", label: "DCR 5-Vector OS" },
                    ] as const
                  ).map((tier) => (
                    <button
                      key={tier.id}
                      type="button"
                      onClick={() => {
                        setDefenseTier(tier.id);
                        clearApiOverride();
                      }}
                      className={`px-3 py-1.5 rounded-lg font-semibold transition-all cursor-pointer ${
                        defenseTier === tier.id
                          ? tier.id === "autonomous"
                            ? "bg-[#35E8FF] text-[#070B13]"
                            : tier.id === "copilot"
                            ? "bg-amber-400 text-[#1A1102]"
                            : "bg-rose-500 text-white"
                          : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                      }`}
                    >
                      {tier.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* 9-Bot Responsive Selector Matrix */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {visiblePlaybooks.map((pb) => {
                const isSelected = scenarioId === pb.id;
                return (
                  <button
                    key={pb.id}
                    type="button"
                    onClick={() => {
                      setScenarioId(pb.id);
                      clearApiOverride();
                    }}
                    className={`p-3 rounded-xl border transition-all cursor-pointer text-left flex flex-col justify-between gap-2 ${
                      isSelected
                        ? "bg-rose-500/15 border-rose-500 shadow-[0_0_20px_rgba(244,63,94,0.16)]"
                        : "bg-[#101A2F] border-[#223356] hover:border-rose-500/50"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 w-full">
                      <span
                        className={`text-[10px] font-mono font-bold uppercase tracking-wider truncate ${
                          isSelected
                            ? "text-rose-700 dark:text-rose-300"
                            : "text-slate-500 dark:text-slate-400"
                        }`}
                      >
                        {pb.botCode}
                      </span>
                      <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-black/10 dark:bg-white/10 text-slate-700 dark:text-slate-300 shrink-0">
                        {pb.attackLatency}
                      </span>
                    </div>
                    <div className="text-xs font-bold text-slate-900 dark:text-white leading-snug">
                      {pb.name}
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-1.5">
                      <div className="flex flex-wrap gap-1">
                        {pb.targetCarcs.slice(0, 3).map((code) => (
                          <span
                            key={code}
                            className="px-1.5 py-0.5 rounded text-[10px] font-mono font-semibold bg-rose-500/10 text-rose-700 dark:text-rose-300 border border-rose-500/25"
                          >
                            {code}
                          </span>
                        ))}
                      </div>
                      <span className="text-[10px] font-mono font-bold text-sky-700 dark:text-[#35E8FF]">
                        {pb.multiVectorPaymentYieldPct}% Yield
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Sliders + API Execution + Ask PavON */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center bg-[#060A13] p-4 rounded-xl border border-[#223356]">
            <div className="md:col-span-3 space-y-1.5">
              <div className="flex justify-between text-xs font-mono">
                <span className="text-slate-500 dark:text-slate-400">Claim Batch Volume</span>
                <span className="text-slate-900 dark:text-white font-bold tabular-nums">
                  {claimVolume.toLocaleString()} claims
                </span>
              </div>
              <input
                type="range"
                min={100}
                max={3000}
                step={50}
                value={claimVolume}
                onChange={(e) => {
                  setClaimVolume(Number(e.target.value));
                  clearApiOverride();
                }}
                aria-label="Claim Batch Volume"
                className="w-full accent-[#35E8FF] cursor-pointer"
              />
            </div>

            <div className="md:col-span-3 space-y-1.5">
              <div className="flex justify-between text-xs font-mono">
                <span className="text-slate-500 dark:text-slate-400">Avg Claim Value</span>
                <span className="text-slate-900 dark:text-white font-bold tabular-nums">
                  ${avgClaimValue.toLocaleString()}
                </span>
              </div>
              <input
                type="range"
                min={250}
                max={5000}
                step={50}
                value={avgClaimValue}
                onChange={(e) => {
                  setAvgClaimValue(Number(e.target.value));
                  clearApiOverride();
                }}
                aria-label="Average Claim Value"
                className="w-full accent-[#35E8FF] cursor-pointer"
              />
            </div>

            <div className="md:col-span-6 flex flex-wrap items-center justify-start md:justify-end gap-2">
              <button
                type="button"
                onClick={handleAskPavonCounter}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 dark:border-white/30 bg-white/80 dark:bg-white/10 text-slate-900 dark:text-white text-xs font-mono font-bold hover:border-[#35E8FF] transition-all cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5 text-sky-600 dark:text-[#35E8FF]" />
                Ask PavON AI to Counter
              </button>
              <button
                type="button"
                onClick={handleRunApiSkirmish}
                disabled={apiState.loading}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#35E8FF] text-[#070B13] text-xs font-mono font-bold hover:brightness-110 transition-all cursor-pointer disabled:opacity-60"
              >
                <Play className="w-3.5 h-3.5" />
                {apiState.loading
                  ? "Simulating..."
                  : apiState.result
                  ? `Re-Run Live API (${apiState.latencyMs ?? 1}ms)`
                  : "Run /api/battle-of-bots"}
              </button>
            </div>
          </div>

          {apiState.error && (
            <div className="p-3 rounded-lg border border-rose-500/40 bg-rose-500/10 text-rose-700 dark:text-rose-300 text-xs font-mono">
              {apiState.error}
            </div>
          )}

          {/* Split-Screen Arena: Attack Autopsy (Left) + KPIs & Live Combat Log (Right) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* LEFT: Payer Bot Attack Autopsy + Rebuttal Packet */}
            <div className="lg:col-span-5 space-y-4">
              <div className="p-4 rounded-xl bg-[#060A13] border border-rose-500/35 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
                  <span className="text-rose-600 dark:text-rose-400 font-bold flex items-center gap-1.5">
                    <Bot className="w-4 h-4" />
                    {scenario.botCode}
                  </span>
                  <span className="text-slate-500 dark:text-slate-400">
                    Speed: {scenario.attackLatency}
                  </span>
                </div>
                <div className="text-sm font-bold text-slate-900 dark:text-white">
                  {scenario.payerTacticTitle}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {scenario.payerVendors.map((vendor) => (
                    <span
                      key={vendor}
                      className="px-2 py-0.5 rounded bg-slate-900/10 dark:bg-white/10 border border-slate-300 dark:border-white/20 text-slate-700 dark:text-slate-200 font-mono text-[10px] font-semibold"
                    >
                      {vendor}
                    </span>
                  ))}
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  {scenario.payerPlaybook}
                </p>

                {/* Step-by-Step How The Payer Bot Counters Your Claim */}
                <div className="pt-2 border-t border-rose-500/20 space-y-2">
                  <div className="text-[10px] font-mono font-bold uppercase tracking-wider text-rose-600 dark:text-rose-400">
                    How This Bot Counters Submitted Claims:
                  </div>
                  <ol className="space-y-1.5 text-xs text-slate-700 dark:text-slate-300">
                    {scenario.howBotCountersClaim.map((step, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="font-mono text-[10px] font-bold px-1.5 py-0.5 rounded bg-rose-500/15 text-rose-700 dark:text-rose-300 shrink-0 mt-0.5">
                          0{idx + 1}
                        </span>
                        <span className="leading-relaxed">{step}</span>
                      </li>
                    ))}
                  </ol>
                </div>

                <div className="flex flex-wrap gap-1.5 pt-1">
                  {scenario.targetCarcs.map((carc) => (
                    <span
                      key={carc}
                      className="px-2 py-0.5 rounded bg-rose-500/15 border border-rose-500/30 text-rose-700 dark:text-rose-300 font-mono text-[11px] font-semibold"
                    >
                      {carc}
                    </span>
                  ))}
                </div>
              </div>

              <div className="p-4 rounded-xl bg-[#060A13] border border-slate-300 dark:border-white/25 space-y-2.5">
                <div className="flex items-center justify-between text-xs font-mono text-sky-700 dark:text-[#35E8FF]">
                  <span className="font-bold flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4" />
                    DCR PRIMARY INTERCEPT &amp; STATUTE
                  </span>
                  <a href="#pre-clearinghouse" className="text-sky-700 dark:text-[#35E8FF] hover:underline">
                    Inspect 837P Gates &rarr;
                  </a>
                </div>
                <ul className="space-y-2 text-xs text-slate-700 dark:text-slate-300">
                  <li className="flex items-start gap-2">
                    <Zap className="w-3.5 h-3.5 text-sky-600 dark:text-[#35E8FF] shrink-0 mt-0.5" />
                    <span>
                      <strong className="text-slate-900 dark:text-white">Pre-837P Intercept:</strong>{" "}
                      {scenario.crackedByPreFlight}
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Gavel className="w-3.5 h-3.5 text-sky-600 dark:text-[#35E8FF] shrink-0 mt-0.5" />
                    <span>
                      <strong className="text-slate-900 dark:text-white">Regulatory Shield:</strong>{" "}
                      {scenario.cms0057Clause}
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Activity className="w-3.5 h-3.5 text-sky-600 dark:text-[#35E8FF] shrink-0 mt-0.5" />
                    <span>
                      <strong className="text-slate-900 dark:text-white">
                        Live Engine Catch ({live837SampleCheck.claimId}):
                      </strong>{" "}
                      {live837SampleCheck.verdict} (
                      {live837SampleCheck.caughtCarcs.join(", ") || "Clean"})
                    </span>
                  </li>
                </ul>
              </div>

              <div className="p-4 rounded-xl bg-[#060A13] border border-[#223356] space-y-2 font-mono">
                <div className="flex items-center justify-between text-[11px] gap-2">
                  <span className="text-sky-700 dark:text-[#35E8FF] font-semibold">
                    Auto-Generated Counter-Bot Rebuttal &amp; Demand Packet
                  </span>
                  <button
                    type="button"
                    onClick={handleCopyRebuttal}
                    className="inline-flex items-center gap-1 text-sky-700 dark:text-[#35E8FF] hover:underline cursor-pointer shrink-0"
                  >
                    {copiedRebuttal ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                    {copiedRebuttal ? "Copied" : "Copy Packet"}
                  </button>
                </div>
                <pre className="text-[11px] text-slate-700 dark:text-slate-300 whitespace-pre-wrap leading-relaxed font-mono max-h-44 overflow-y-auto">
                  {scenario.sampleAppealRebuttal}
                </pre>
              </div>
            </div>

            {/* RIGHT: Metrics + 4-Stage Combat Log */}
            <div className="lg:col-span-7 space-y-4">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 font-mono">
                <div className="p-3 rounded-xl bg-[#060A13] border border-slate-300 dark:border-white/30">
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">Revenue Defended</div>
                  <div className="text-lg font-bold text-sky-700 dark:text-[#35E8FF] tabular-nums mt-0.5">
                    ${metrics.netProtectedDollars.toLocaleString()}
                  </div>
                  <div className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">
                    {metrics.multiVectorPaymentRatePct}% of ${activeSim.grossAtRiskDollars.toLocaleString()}
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-[#060A13] border border-rose-500/30">
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">Permanent Write-Off</div>
                  <div className="text-lg font-bold text-rose-600 dark:text-rose-400 tabular-nums mt-0.5">
                    ${metrics.permanentLeakageDollars.toLocaleString()}
                  </div>
                  <div className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">
                    {metrics.abandonedWriteOffsCount} abandoned claims
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-[#060A13] border border-[#35E8FF]/35">
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">Cost vs $43 Manual</div>
                  <div className="text-lg font-bold text-sky-700 dark:text-[#35E8FF] tabular-nums mt-0.5">
                    ${metrics.costPerReworkDollars.toFixed(2)}
                  </div>
                  <div className="text-[10px] text-slate-600 dark:text-slate-300 mt-0.5">
                    {metrics.asymmetryMultiplier}x rework advantage
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-[#060A13] border border-[#223356]">
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">Active Vectors</div>
                  <div
                    className={`text-sm font-bold mt-1 flex items-center gap-1 ${
                      metrics.asymmetryCracked
                        ? "text-sky-700 dark:text-[#35E8FF]"
                        : "text-amber-700 dark:text-amber-300"
                    }`}
                  >
                    {metrics.asymmetryCracked ? (
                      <>
                        <Scale className="w-4 h-4" /> {metrics.activeVectorsCount}/5 ARMED
                      </>
                    ) : (
                      <>
                        <FileWarning className="w-4 h-4" /> {metrics.activeVectorsCount}/5 ONLY
                      </>
                    )}
                  </div>
                  <div className="text-[10px] text-slate-500 dark:text-slate-400 mt-1">
                    {metrics.staffHoursSaved.toLocaleString()} hrs saved
                  </div>
                </div>
              </div>

              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-slate-500 dark:text-slate-400">
                  <span>LIVE 4-STAGE PAYER-VS-DCR COMBAT LOG</span>
                  <span className="text-sky-700 dark:text-[#35E8FF] font-semibold">
                    Residual Appeal Overturn: {metrics.effectiveOverturnRatePct}%
                  </span>
                </div>

                {events.map((ev) => {
                  const cls = eventBorderAndBadge(ev.status);
                  return (
                    <div
                      key={ev.stage}
                      className={`p-3.5 rounded-xl border ${cls.border} space-y-1.5`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1.5 text-xs font-mono">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold border whitespace-nowrap shrink-0 ${cls.badge}`}>
                            {ev.status}
                          </span>
                          <span className="text-slate-900 dark:text-white font-bold">{ev.stage}</span>
                        </div>
                        <span className={`font-bold tabular-nums whitespace-nowrap shrink-0 ${cls.delta}`}>
                          {ev.financialDelta}
                        </span>
                      </div>
                      <div className="text-xs font-semibold text-slate-900 dark:text-white">{ev.headline}</div>
                      <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">{ev.detail}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* FULL-WIDTH: DCR 5-Vector Autonomous Reaction Pipeline Toward Payment */}
          <div className="pt-5 border-t border-[#223356] space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="space-y-0.5">
                <div className="text-xs font-mono font-bold uppercase tracking-wider text-sky-700 dark:text-[#35E8FF] flex items-center gap-2">
                  <Cpu className="w-4 h-4" />
                  DCR Autonomous Multi-Vector Reaction Pipeline · {scenario.name}
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  Every way Denial Control Room OS reacts automatically — from Pre-Flight 837P blocking through X12 patching, statutory legal hammers, and EHR vaccines — to drive claims to full payment.
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-mono font-bold bg-[#35E8FF]/15 text-sky-900 dark:text-[#35E8FF] border border-[#35E8FF]/40 self-start sm:self-auto shrink-0">
                <CheckCircle2 className="w-3.5 h-3.5" />
                {defenseTier === "autonomous"
                  ? "ALL 5 PAYMENT VECTORS ACTIVE"
                  : defenseTier === "copilot"
                  ? "2 OF 5 VECTORS ACTIVE (COPILOT)"
                  : "1 OF 5 VECTORS (MANUAL ONLY)"}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-3">
              {autonomousReactionVectors.map((vec, idx) => {
                const phaseStyle = vectorPhaseTag(vec.phase);
                const isVectorActive =
                  defenseTier === "autonomous" ||
                  (defenseTier === "copilot" && idx < 2) ||
                  (defenseTier === "manual" && idx === 1);

                return (
                  <div
                    key={vec.vectorId}
                    className={`rounded-xl border p-3.5 flex flex-col justify-between gap-3 transition-all ${
                      isVectorActive
                        ? "bg-[#060A13] border-slate-300 dark:border-white/25"
                        : "bg-[#060A13]/60 border-[#223356] opacity-55"
                    }`}
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-1.5">
                        <span
                          className={`px-2 py-0.5 rounded text-[9.5px] font-mono font-bold border ${phaseStyle.cls}`}
                        >
                          {phaseStyle.label}
                        </span>
                        {vec.requires2FA && (
                          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[9px] font-mono font-semibold bg-slate-900/10 dark:bg-white/10 text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-white/20">
                            <Lock className="w-2.5 h-2.5" /> 2FA
                          </span>
                        )}
                      </div>

                      <div className="text-xs font-bold text-slate-900 dark:text-white leading-snug">
                        {vec.channelLabel}
                      </div>

                      <div className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">
                        <span className="font-semibold text-rose-600 dark:text-rose-400">Trigger: </span>
                        {vec.triggerCondition}
                      </div>

                      <div className="text-[11px] text-slate-700 dark:text-slate-200 leading-relaxed">
                        <span className="font-semibold text-sky-700 dark:text-[#35E8FF]">DCR Reaction: </span>
                        {vec.autonomousAction}
                      </div>
                    </div>

                    <div className="space-y-2 pt-2 border-t border-slate-200 dark:border-white/10">
                      <div className="p-2 rounded-lg bg-slate-100 dark:bg-[#0B1220] border border-slate-200 dark:border-white/10 font-mono text-[10px] text-slate-800 dark:text-cyan-200 break-words leading-relaxed">
                        {vec.x12OrFhirPatch}
                      </div>
                      <div className="text-[10px] text-slate-500 dark:text-slate-400 leading-snug">
                        <strong className="text-slate-700 dark:text-slate-300">Authority:</strong>{" "}
                        {vec.statutoryHammer}
                      </div>
                      <div className="flex items-center justify-between pt-0.5">
                        <span className="text-[10px] font-mono font-bold text-sky-700 dark:text-[#35E8FF]">
                          {vec.paymentImpactLabel}
                        </span>
                        <span
                          className={`text-[9.5px] font-mono font-bold uppercase ${
                            isVectorActive
                              ? "text-sky-700 dark:text-[#35E8FF]"
                              : "text-rose-600 dark:text-rose-400"
                          }`}
                        >
                          {isVectorActive ? "ARMED" : "OFFLINE"}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
