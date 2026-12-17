"use client";

import React, { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { MotionHeader } from "@/components/ui/motion-header";
import {
  PAYER_BOT_PLAYBOOKS,
  runBattleOfBotsSimulation,
  type BattleRoundEvent,
  type BattleSimulationResult,
  type DefenseTier,
} from "@/lib/battle-of-bots-engine";
import {
  Activity,
  Bot,
  Check,
  Copy,
  FileWarning,
  Gavel,
  Play,
  Scale,
  ShieldCheck,
  Swords,
  Zap,
} from "lucide-react";

function eventBorderAndBadge(status: BattleRoundEvent["status"]) {
  if (status === "ATTACK" || status === "LEAKED") {
    return {
      border: "border-rose-500/35 bg-rose-500/10",
      badge: "bg-rose-500/20 text-rose-300 border-rose-500/40",
      delta: "text-rose-400",
    };
  }
  if (status === "BLOCKED_PREFLIGHT" || status === "INOCULATED") {
    return {
      border: "border-emerald-500/35 bg-emerald-500/10",
      badge: "bg-emerald-500/20 text-emerald-300 border-emerald-500/40",
      delta: "text-emerald-400",
    };
  }
  return {
    border: "border-[#35E8FF]/35 bg-[#35E8FF]/10",
    badge: "bg-[#35E8FF]/20 text-[#35E8FF] border-[#35E8FF]/40",
    delta: "text-[#35E8FF]",
  };
}

export function BattleOfBotsSection({ embedded = false }: { embedded?: boolean } = {}) {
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
  const { scenario, metrics, live837SampleCheck, events } = activeSim;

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
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,rgba(244,63,94,0.08),transparent_50%),radial-gradient(ellipse_at_bottom_right,rgba(32,217,183,0.08),transparent_50%)] pointer-events-none" />
      )}

      <div className={embedded ? "w-full relative z-10" : "w-full max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 relative z-10"}>
        {!embedded && (
          <MotionHeader
            badge={
              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-rose-500/15 border border-rose-500/30 text-rose-400 text-xs font-mono font-semibold uppercase tracking-wider mb-2">
                <Swords className="w-3.5 h-3.5" />
                Agentic Counter-Adjudication · Payer AI vs Provider Shield
              </div>
            }
            title={
              <>
                Stop Fighting <span className="font-mono text-rose-400">1.2s</span> Payer Bots With{" "}
                <strong className="text-rose-400">$43 Manual</strong> Appeals
              </>
            }
            description="Health plans run automated deny-bots (PxDx, nH Predict, CO-197 traps, micro-PLB offsets) betting you will abandon 65% of denials. Crack their economic asymmetry live with pre-clearinghouse 837P gates + 140ms CMS-0057-F counter-appeals."
          />
        )}

        {/* 3-Column Economic Asymmetry Breakdown */}
        <div className={embedded ? "grid grid-cols-1 md:grid-cols-3 gap-3.5" : "mt-10 grid grid-cols-1 md:grid-cols-3 gap-4"}>
          <div className="rounded-xl border border-rose-500/30 bg-[#0B1220] p-5 space-y-2">
            <div className="flex items-center justify-between text-xs font-mono text-rose-400">
              <span className="font-bold uppercase">Payer Deny-Bots</span>
              <span>1.2s / ~$0.02</span>
            </div>
            <div className="text-lg font-bold text-white">Asymmetric Bulk Rejection</div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Batch algorithms trigger <code className="text-rose-400">CO-50</code>,{" "}
              <code className="text-rose-400">CO-197</code>, and sub-$45 <code className="text-rose-400">PLB</code>{" "}
              offsets at zero marginal cost — banking on low human appeal rates.
            </p>
          </div>

          <div className="rounded-xl border border-amber-500/30 bg-[#0B1220] p-5 space-y-2">
            <div className="flex items-center justify-between text-xs font-mono text-amber-300">
              <span className="font-bold uppercase">Legacy / Copilot RCM</span>
              <span>34m / $43.00</span>
            </div>
            <div className="text-lg font-bold text-white">Trapped in Reactive Rework</div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Even with basic letter-drafting copilots, billing offices react 30+ days too late and
              write off up to 65% of denials when rework cost beats recovery.
            </p>
          </div>

          <div className="rounded-xl border border-[#20D9B7]/40 bg-[#0D1A28] p-5 space-y-2 shadow-[0_0_25px_rgba(32,217,183,0.1)]">
            <div className="flex items-center justify-between text-xs font-mono text-[#2DE1C2]">
              <span className="font-bold uppercase">DCR Autonomous Shield</span>
              <span>140ms / $0.38</span>
            </div>
            <div className="text-lg font-bold text-[#2DE1C2]">Asymmetry Cracked (113x Edge)</div>
            <p className="text-xs text-slate-300 leading-relaxed">
              Blocks 78% of triggers pre-837P (0 days A/R), auto-counters residual denials under
              CMS-0057-F at $0.38/claim, and patches scheduling upstream.
            </p>
          </div>
        </div>

        {/* Interactive Combat Simulator Panel */}
        <motion.div
          initial={{ opacity: 0.94, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: "some" }}
          transition={{ duration: 0.45 }}
          className="mt-8 rounded-2xl border border-[#1E293B] bg-[#0B1220] p-5 md:p-8 shadow-2xl space-y-6"
        >
          {/* Controls Header */}
          <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4 pb-5 border-b border-[#223356]">
            <div className="space-y-2 flex-1">
              <div className="text-[11px] font-mono uppercase tracking-wider text-slate-400">
                1. Choose Adversarial Payer Bot Playbook
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-w-2xl">
                {PAYER_BOT_PLAYBOOKS.map((pb) => (
                  <button
                    key={pb.id}
                    type="button"
                    onClick={() => {
                      setScenarioId(pb.id);
                      clearApiOverride();
                    }}
                    className={`px-3 py-1.5 rounded-lg text-xs font-mono font-semibold border transition-all cursor-pointer text-left truncate ${
                      scenarioId === pb.id
                        ? "bg-rose-500/20 text-rose-300 border-rose-500"
                        : "bg-[#101A2F] text-slate-300 border-[#223356] hover:border-rose-500/50"
                    }`}
                  >
                    {pb.name}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2 shrink-0">
              <div className="text-[11px] font-mono uppercase tracking-wider text-slate-400">
                2. Toggle Provider Defense Architecture
              </div>
              <div className="inline-flex flex-wrap rounded-xl bg-[#060A13] p-1 border border-[#223356] text-xs font-mono gap-1">
                {(
                  [
                    { id: "manual", label: "Manual (2024)" },
                    { id: "copilot", label: "Copilot (2026)" },
                    { id: "autonomous", label: "DCR Shield (2027)" },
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
                          ? "bg-[#2DE1C2] text-[#04120F]"
                          : tier.id === "copilot"
                          ? "bg-amber-400 text-[#1A1102]"
                          : "bg-rose-500 text-white"
                        : "text-slate-400 hover:text-white"
                    }`}
                  >
                    {tier.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Sliders + API Execution */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center bg-[#060A13] p-4 rounded-xl border border-[#223356]">
            <div className="md:col-span-4 space-y-1.5">
              <div className="flex justify-between text-xs font-mono">
                <span className="text-slate-400">Claim Batch Volume</span>
                <span className="text-white font-bold tabular-nums">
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
                className="w-full accent-[#2DE1C2] cursor-pointer"
              />
            </div>

            <div className="md:col-span-4 space-y-1.5">
              <div className="flex justify-between text-xs font-mono">
                <span className="text-slate-400">Avg Claim Value</span>
                <span className="text-white font-bold tabular-nums">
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

            <div className="md:col-span-4 flex flex-wrap items-center justify-end gap-2">
              <button
                type="button"
                onClick={handleRunApiSkirmish}
                disabled={apiState.loading}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#35E8FF] text-[#041219] text-xs font-mono font-bold hover:brightness-110 transition-all cursor-pointer disabled:opacity-60"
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
            <div className="p-3 rounded-lg border border-rose-500/40 bg-rose-500/10 text-rose-300 text-xs font-mono">
              {apiState.error}
            </div>
          )}

          {/* Split-Screen Arena */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* LEFT */}
            <div className="lg:col-span-5 space-y-4">
              <div className="p-4 rounded-xl bg-[#060A13] border border-rose-500/30 space-y-2.5">
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="text-rose-400 font-bold flex items-center gap-1.5">
                    <Bot className="w-4 h-4" />
                    {scenario.botCode}
                  </span>
                  <span className="text-slate-400">Speed: {scenario.attackLatency}</span>
                </div>
                <div className="text-sm font-bold text-white">{scenario.payerTacticTitle}</div>
                <p className="text-xs text-slate-400 leading-relaxed">{scenario.payerPlaybook}</p>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {scenario.targetCarcs.map((carc) => (
                    <span
                      key={carc}
                      className="px-2 py-0.5 rounded bg-rose-500/15 border border-rose-500/30 text-rose-300 font-mono text-[11px] font-semibold"
                    >
                      {carc}
                    </span>
                  ))}
                </div>
              </div>

              <div className="p-4 rounded-xl bg-[#060A13] border border-[#20D9B7]/30 space-y-2.5">
                <div className="flex items-center justify-between text-xs font-mono text-[#2DE1C2]">
                  <span className="font-bold flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4" />
                    HOW DCR CRACKS THIS BOT
                  </span>
                  <a href="#pre-clearinghouse" className="text-[#35E8FF] hover:underline">
                    Inspect 837P Gates &rarr;
                  </a>
                </div>
                <ul className="space-y-2 text-xs text-slate-300">
                  <li className="flex items-start gap-2">
                    <Zap className="w-3.5 h-3.5 text-[#2DE1C2] shrink-0 mt-0.5" />
                    <span>
                      <strong className="text-white">Pre-837P Intercept:</strong>{" "}
                      {scenario.crackedByPreFlight}
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Gavel className="w-3.5 h-3.5 text-[#35E8FF] shrink-0 mt-0.5" />
                    <span>
                      <strong className="text-white">Regulatory Shield:</strong>{" "}
                      {scenario.cms0057Clause}
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Activity className="w-3.5 h-3.5 text-[#2DE1C2] shrink-0 mt-0.5" />
                    <span>
                      <strong className="text-white">
                        Live Engine Catch ({live837SampleCheck.claimId}):
                      </strong>{" "}
                      {live837SampleCheck.verdict} (
                      {live837SampleCheck.caughtCarcs.join(", ") || "Clean"})
                    </span>
                  </li>
                </ul>
              </div>

              <div className="p-4 rounded-xl bg-[#060A13] border border-[#223356] space-y-2 font-mono">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-[#35E8FF] font-semibold">
                    CMS-0057-F &amp; Clinical Counter-Appeal Packet
                  </span>
                  <button
                    type="button"
                    onClick={handleCopyRebuttal}
                    className="inline-flex items-center gap-1 text-[#2DE1C2] hover:underline cursor-pointer"
                  >
                    {copiedRebuttal ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                    {copiedRebuttal ? "Copied" : "Copy Packet"}
                  </button>
                </div>
                <pre className="text-[11px] text-slate-300 whitespace-pre-wrap leading-relaxed font-mono max-h-40 overflow-y-auto">
                  {scenario.sampleAppealRebuttal}
                </pre>
              </div>
            </div>

            {/* RIGHT */}
            <div className="lg:col-span-7 space-y-4">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 font-mono">
                <div className="p-3 rounded-xl bg-[#060A13] border border-emerald-500/30">
                  <div className="text-[11px] text-slate-400">Revenue Defended</div>
                  <div className="text-lg font-bold text-emerald-400 tabular-nums mt-0.5">
                    ${metrics.netProtectedDollars.toLocaleString()}
                  </div>
                  <div className="text-[10px] text-slate-400 mt-0.5">
                    of ${activeSim.grossAtRiskDollars.toLocaleString()} targeted
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-[#060A13] border border-rose-500/30">
                  <div className="text-[11px] text-slate-400">Permanent Write-Off</div>
                  <div className="text-lg font-bold text-rose-400 tabular-nums mt-0.5">
                    ${metrics.permanentLeakageDollars.toLocaleString()}
                  </div>
                  <div className="text-[10px] text-slate-400 mt-0.5">
                    {metrics.abandonedWriteOffsCount} abandoned claims
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-[#060A13] border border-[#35E8FF]/30">
                  <div className="text-[11px] text-slate-400">Cost vs $43 Manual</div>
                  <div className="text-lg font-bold text-[#35E8FF] tabular-nums mt-0.5">
                    ${metrics.costPerReworkDollars.toFixed(2)}
                  </div>
                  <div className="text-[10px] text-emerald-400 mt-0.5">
                    {metrics.asymmetryMultiplier}x rework advantage
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-[#060A13] border border-[#223356]">
                  <div className="text-[11px] text-slate-400">Asymmetry Status</div>
                  <div
                    className={`text-sm font-bold mt-1 flex items-center gap-1 ${
                      metrics.asymmetryCracked ? "text-emerald-400" : "text-amber-300"
                    }`}
                  >
                    {metrics.asymmetryCracked ? (
                      <>
                        <Scale className="w-4 h-4" /> CRACKED
                      </>
                    ) : (
                      <>
                        <FileWarning className="w-4 h-4" /> VULNERABLE
                      </>
                    )}
                  </div>
                  <div className="text-[10px] text-slate-400 mt-1">
                    {metrics.staffHoursSaved.toLocaleString()} hrs saved
                  </div>
                </div>
              </div>

              <div className="space-y-2.5">
                <div className="flex items-center justify-between text-xs font-mono text-slate-400">
                  <span>LIVE 4-STAGE PAYER-VS-PROVIDER COMBAT LOG (SYNTHETIC SIMULATION)</span>
                  <span className="text-[#2DE1C2]">
                    Overturn: {metrics.effectiveOverturnRatePct}%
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
                          <span className="text-white font-bold">{ev.stage}</span>
                        </div>
                        <span className={`font-bold tabular-nums whitespace-nowrap shrink-0 ${cls.delta}`}>
                          {ev.financialDelta}
                        </span>
                      </div>
                      <div className="text-xs font-semibold text-white">{ev.headline}</div>
                      <p className="text-xs text-slate-300 leading-relaxed">{ev.detail}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
