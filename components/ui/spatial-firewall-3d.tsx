"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import {
  ShieldCheck,
  CheckCircle2,
  Pause,
  Play,
  Sparkles,
  Zap,
  Lock,
  ArrowUpRight,
} from "lucide-react";

type CarcKey = "CO-197" | "CO-50" | "CO-16" | "CO-97";

interface GateSpec {
  id: string;
  label: string;
  short: string;
}

const PRE_ADJUDICATION_GATES: GateSpec[] = [
  { id: "G1", label: "G1: X12 Schema", short: "Syntax & Luhn" },
  { id: "G2", label: "G2: 278 Auth Gate", short: "Prior Auth Sync" },
  { id: "G3", label: "G3: Eligibility 271", short: "Active Benefits" },
  { id: "G4", label: "G4: LCD Necessity", short: "Clinical Rationale" },
  { id: "G5", label: "G5: NCCI Modifiers", short: "PTP Bundling Check" },
  { id: "G6", label: "G6: Timely Filing", short: "Payer Cutoff SLA" },
];

interface CarcScenario {
  code: CarcKey;
  title: string;
  gateTag: string;
  activeGateId: string;
  patchApplied: string;
  blockedRevenue: string;
  payerExample: string;
  x12Segment: string;
}

const CARC_SCENARIOS: CarcScenario[] = [
  {
    code: "CO-197",
    title: "CO-197 Prior Auth Absent → Gate 02 • 278 Auth Gate + Retro-Auth",
    gateTag: "GATE 02 INTERCEPTED",
    activeGateId: "G2",
    patchApplied:
      "Auto-queried X12 278 clearinghouse, retrieved Auth #PA-884120, injected into Loop 2300 REF*G1",
    blockedRevenue: "+$1,420.00",
    payerExample: "UHC Commercial · CPT 72148",
    x12Segment: "REF*G1*PA-884120~",
  },
  {
    code: "CO-50",
    title: "CO-50 Medical Necessity / LCD → Gate 04 • LCD Necessity + Chart NLP",
    gateTag: "GATE 04 INTERCEPTED",
    activeGateId: "G4",
    patchApplied:
      "Extracted failed conservative PT notes from EHR and attached CMS LCD L34001 clinical addendum into Loop 2300 PWK",
    blockedRevenue: "+$3,250.00",
    payerExample: "Aetna PPO · CPT 27447",
    x12Segment: "PWK*OZ*EL*AC*01~",
  },
  {
    code: "CO-16",
    title: "CO-16 Missing Claim Info → Gate 01 • X12 Schema + NPI Checksum",
    gateTag: "GATE 01 INTERCEPTED",
    activeGateId: "G1",
    patchApplied:
      "Validated referring NPI Luhn checksum, repaired CLM05-3 bill type, and populated missing Loop 2310B PRV*PE taxonomy",
    blockedRevenue: "+$1,890.00",
    payerExample: "BCBS Texas · CPT 99215",
    x12Segment: "PRV*PE*PXC*207X00000X~",
  },
  {
    code: "CO-97",
    title: "CO-97 NCCI Bundling Edit → Gate 05 • NCCI Modifiers + Distinct Site",
    gateTag: "GATE 05 INTERCEPTED",
    activeGateId: "G5",
    patchApplied:
      "Verified separate encounter documentation against CMS NCCI PTP table and appended Modifier XS to Loop 2400 SV101-3",
    blockedRevenue: "+$2,140.00",
    payerExample: "Medicare MAC · CPT 99214 + 93000",
    x12Segment: "SV1*HC:93000:XS*165*UN*1~",
  },
];

export function SpatialFirewall3D() {
  const stageRef = useRef<HTMLDivElement>(null);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [isAutoCycling, setIsAutoCycling] = useState(true);
  const [isSpatialEnabled, setIsSpatialEnabled] = useState(false);

  const activeScenario = CARC_SCENARIOS[selectedIndex] ?? CARC_SCENARIOS[0];

  // Auto-cycle CARCs every 4.5s until visitor clicks any code
  useEffect(() => {
    if (!isAutoCycling) return;
    const timer = setInterval(() => {
      setSelectedIndex((prev) => (prev + 1) % CARC_SCENARIOS.length);
    }, 4500);
    return () => clearInterval(timer);
  }, [isAutoCycling]);

  // Enable smooth rAF CSS 3D parallax strictly on desktop (>=768px) and non-reduced-motion
  useEffect(() => {
    if (typeof window === "undefined") return;
    const mqDesktop = window.matchMedia("(min-width: 768px)");
    const mqReduced = window.matchMedia("(prefers-reduced-motion: reduce)");

    const updateMode = () => {
      setIsSpatialEnabled(mqDesktop.matches && !mqReduced.matches);
    };
    updateMode();
    mqDesktop.addEventListener("change", updateMode);
    mqReduced.addEventListener("change", updateMode);

    let rafId = 0;
    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;

    const tick = () => {
      currentX += (targetX - currentX) * 0.1;
      currentY += (targetY - currentY) * 0.1;
      if (stageRef.current) {
        if (mqDesktop.matches && !mqReduced.matches) {
          stageRef.current.style.transform = `rotateX(${currentY.toFixed(2)}deg) rotateY(${currentX.toFixed(2)}deg)`;
        } else {
          stageRef.current.style.transform = "none";
        }
      }
      if (Math.abs(targetX - currentX) > 0.01 || Math.abs(targetY - currentY) > 0.01) {
        rafId = requestAnimationFrame(tick);
      } else {
        rafId = 0;
      }
    };

    const schedule = () => {
      if (!rafId) rafId = requestAnimationFrame(tick);
    };

    const handleMove = (e: MouseEvent) => {
      if (!stageRef.current || !mqDesktop.matches || mqReduced.matches) return;
      const rect = stageRef.current.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      const nx = (e.clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
      const ny = (e.clientY - (rect.top + rect.height / 2)) / (rect.height / 2);
      const clampedX = Math.max(-1, Math.min(1, nx));
      const clampedY = Math.max(-1, Math.min(1, ny));
      targetX = clampedX * 1.6;
      targetY = -clampedY * 1.4;
      schedule();
    };

    const handleLeave = () => {
      targetX = 0;
      targetY = 0;
      schedule();
    };

    const node = stageRef.current;
    node?.addEventListener("mousemove", handleMove, { passive: true });
    node?.addEventListener("mouseleave", handleLeave);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      node?.removeEventListener("mousemove", handleMove);
      node?.removeEventListener("mouseleave", handleLeave);
      mqDesktop.removeEventListener("change", updateMode);
      mqReduced.removeEventListener("change", updateMode);
    };
  }, []);

  const handleSelectCarc = (idx: number) => {
    setSelectedIndex(idx);
    setIsAutoCycling(false);
  };

  return (
    <div
      className="relative w-full max-w-[1160px] mx-auto pt-0 pb-0"
      style={{ perspective: isSpatialEnabled ? "1400px" : "none" }}
    >
      {/* Ambient Cyan & Emerald Refractive Orbs Behind 3D 6-Gate Firewall */}
      <div aria-hidden="true" className="pointer-events-none absolute -inset-x-6 inset-y-0 overflow-visible">
        <div
          className="animate-liquid-orb absolute -top-10 left-[12%] w-80 h-80 rounded-full blur-3xl"
          style={{ background: "radial-gradient(circle, rgba(34,211,238,0.22) 0%, transparent 70%)" }}
        />
        <div
          className="animate-liquid-orb absolute -bottom-8 right-[14%] w-80 h-80 rounded-full blur-3xl [animation-delay:-7s]"
          style={{ background: "radial-gradient(circle, rgba(255,255,255,0.12) 0%, transparent 70%)" }}
        />
      </div>

      <div
        ref={stageRef}
        className="relative w-full space-y-3 transition-shadow duration-300"
      >
        {/* CARD 1: 6-Gate 837P Pre-Adjudication Chassis (Serene Content Layer · Concentric 28px -> 16px Radii) */}
        <div className="apple-content-card relative z-10 rounded-[28px] p-5 sm:p-6 overflow-hidden">
          {/* Subtle Horizontal Laser Scan Sweep (Strictly Clipped Inside Card 1) */}
          <motion.div
            aria-hidden="true"
            animate={{ x: ["-30%", "130%"] }}
            transition={{
              duration: 4.8,
              repeat: Infinity,
              ease: "linear",
            }}
            className="pointer-events-none absolute inset-y-0 w-32 bg-gradient-to-r from-transparent via-cyan-500/[0.06] dark:via-cyan-400/[0.07] to-transparent"
          />

          {/* Chassis Top Bar: Fluid Apple Capsule Segmented CARC Control */}
          <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-3 pb-4 border-b border-slate-900/[0.07] dark:border-white/[0.08]">
            <div className="flex items-start sm:items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-[12px] bg-sky-500/10 dark:bg-cyan-400/10 border border-sky-500/20 dark:border-cyan-400/25 flex items-center justify-center shrink-0">
                <ShieldCheck className="w-4 h-4 text-sky-700 dark:text-cyan-400" />
              </div>
              <div className="text-left min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <div className="text-[10.5px] font-mono font-semibold uppercase tracking-[0.11em] text-slate-800 dark:text-cyan-100/90">
                    6-Gate 837P Pre-Adjudication Chassis
                  </div>
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/[0.08] border border-slate-900/15 dark:border-white/35 max-w-full">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 dark:bg-emerald-400 animate-pulse shrink-0" />
                    <CheckCircle2 className="w-3 h-3 text-emerald-600 dark:text-emerald-300 shrink-0 hidden sm:inline-block" />
                    <span className="text-[9px] sm:text-[9.5px] font-mono font-semibold tracking-[0.06em] sm:tracking-[0.09em] uppercase text-emerald-700 dark:text-emerald-200 leading-tight sm:whitespace-nowrap">
                      CLEARINGHOUSE RELEASED · Zero-PHI Safe Harbor
                    </span>
                  </div>
                </div>
                <div className="text-[11px] font-sans text-slate-500 dark:text-slate-400 mt-0.5">
                  ANSI X12 5010 Outbound Scrub · Clean-Pass Verified Interception
                </div>
              </div>
            </div>

            {/* Fluid Apple Liquid Glass Capsule Segmented Control (Pauses Auto-Cycle on Click) */}
            <div className="flex flex-wrap items-center gap-2">
              <div
                className="apple-glass-segmented inline-flex items-center p-1 rounded-full gap-0.5"
                role="group"
                aria-label="Select CARC Code to Inspect"
              >
                {CARC_SCENARIOS.map((sc, idx) => {
                  const isActive = idx === selectedIndex;
                  return (
                    <button
                      key={sc.code}
                      type="button"
                      onClick={() => handleSelectCarc(idx)}
                      className={`tab-bubble-outpush relative px-3 py-1 rounded-full font-mono text-[11px] font-bold transition-colors cursor-pointer ${
                        isActive
                          ? "tab-bubble-active text-slate-950 dark:text-white"
                          : "text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white"
                      }`}
                    >
                      {isActive && (
                        <motion.span
                          layoutId="appleCarcThumb"
                          transition={{ type: "spring", stiffness: 520, damping: 20 }}
                          className="absolute inset-0 rounded-full bg-gradient-to-b from-white via-slate-50 to-slate-100 dark:from-white/30 dark:via-white/20 dark:to-white/15 border border-slate-900/20 dark:border-white/70 shadow-[0_3px_10px_rgba(15,23,42,0.18),inset_0_1.5px_0_rgba(255,255,255,1)] dark:shadow-[0_0_18px_rgba(255,255,255,0.32),inset_0_1.5px_0_rgba(255,255,255,0.55)]"
                        />
                      )}
                      <span className="relative z-10">{sc.code}</span>
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => setIsAutoCycling((v) => !v)}
                data-no-nested-blur="true"
                data-liquid-tactile="true"
                className="apple-gel-press bg-slate-100/90 dark:bg-white/[0.06] hover:bg-slate-200/80 dark:hover:bg-white/[0.12] border border-slate-900/[0.08] dark:border-white/[0.1] inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full text-[10px] font-mono font-semibold text-slate-700 dark:text-slate-200 hover:text-slate-950 dark:hover:text-white cursor-pointer"
                title={isAutoCycling ? "Auto-cycling active (click to pause)" : "Paused (click to resume auto-cycle)"}
              >
                {isAutoCycling ? (
                  <>
                    <Pause className="w-2.5 h-2.5 text-emerald-600 dark:text-emerald-400" />
                    <span className="hidden md:inline">Auto</span>
                  </>
                ) : (
                  <>
                    <Play className="w-2.5 h-2.5 text-amber-600 dark:text-amber-400" />
                    <span className="hidden md:inline">Paused</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* 6 Concentric Pre-Adjudication Gate Tiles (R_inner = 16px inside R_outer = 28px) */}
          <div className="relative z-10 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 mt-4">
            {PRE_ADJUDICATION_GATES.map((gate) => {
              const isIntercepted = gate.id === activeScenario.activeGateId;
              return (
                <div
                  key={gate.id}
                  className={`relative p-3 rounded-[16px] border text-left transition-all ${
                    isIntercepted
                      ? "bg-sky-500/[0.09] dark:bg-cyan-400/[0.12] border-sky-500/45 dark:border-cyan-300/55 shadow-[0_6px_18px_rgba(2,132,199,0.10)] dark:shadow-[0_0_20px_rgba(34,211,238,0.16)]"
                      : "bg-slate-50/90 dark:bg-white/[0.03] border-slate-900/[0.06] dark:border-white/[0.08] text-slate-700 dark:text-slate-200"
                  }`}
                >
                  <div className="flex items-center justify-between gap-1 mb-1.5">
                    <span
                      className={`text-[10px] font-mono font-bold ${
                        isIntercepted ? "text-sky-700 dark:text-cyan-300" : "text-slate-400 dark:text-slate-500"
                      }`}
                    >
                      {gate.id}
                    </span>
                    <span
                      className={`w-2 h-2 rounded-full ${
                        isIntercepted
                          ? "bg-amber-500 dark:bg-amber-400 shadow-[0_0_8px_#f59e0b] animate-pulse"
                          : "bg-emerald-500/85 dark:bg-emerald-400/80"
                      }`}
                    />
                  </div>
                  <div className="text-[11.5px] font-mono font-semibold text-slate-900 dark:text-[#F5F5F7] leading-tight">
                    {gate.label.replace(/^G\d:\s*/, "")}
                  </div>
                  <div className="text-[10.5px] font-sans text-slate-500 dark:text-slate-400 mt-0.5">
                    {isIntercepted ? "Patching Live" : gate.short}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* CARD 2: Separate Active Interception & Auto-Patch Content Card (Concentric 28px -> 16px, Zero Overlap) */}
        <div className="apple-content-card relative z-10 rounded-[28px] overflow-hidden">
          {/* Subtle 1.5px Conic Perimeter Specular Accent */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-[28px] p-[1.5px] overflow-hidden opacity-85"
            style={{
              WebkitMask:
                "linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)",
              WebkitMaskComposite: "xor",
              maskComposite: "exclude",
            }}
          >
            <div
              className="w-[200%] h-[200%] -translate-x-1/4 -translate-y-1/4 animate-spin [animation-duration:6s]"
              style={{
                background:
                  "conic-gradient(from 0deg, transparent 0deg 230deg, rgba(255,255,255,0.95) 290deg, rgba(226,240,255,0.75) 335deg, transparent 360deg)",
              }}
            />
          </div>

          <div className="relative z-10 p-5 sm:p-6 text-left">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
              <div className="space-y-3 min-w-0 flex-1">
                {/* Concentric Capsule Status Badges */}
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-500/12 border border-amber-500/35 dark:border-amber-400/40 text-amber-800 dark:text-amber-300 text-[10px] font-mono font-bold tracking-wider uppercase">
                    <Zap className="w-3 h-3" />
                    {activeScenario.gateTag}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-white/[0.06] border border-slate-900/[0.08] dark:border-white/[0.1] text-slate-700 dark:text-slate-300 text-[10px] font-mono">
                    {activeScenario.payerExample}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-sky-500/10 dark:bg-cyan-950/60 border border-sky-600/25 dark:border-cyan-400/35 text-sky-800 dark:text-cyan-300 text-[10px] font-mono">
                    {activeScenario.x12Segment}
                  </span>
                </div>

                {/* Active CARC Heading */}
                <h2 className="text-base sm:text-lg lg:text-[1.2rem] font-display font-bold tracking-[-0.025em] text-slate-900 dark:text-[#F5F5F7] leading-snug">
                  {activeScenario.title}
                </h2>

                {/* Concentric Auto-Patch Callout (R_inner = 16px) */}
                <div className="p-3 sm:p-3.5 rounded-[16px] bg-white/[0.06] dark:bg-white/[0.05] border border-slate-900/15 dark:border-white/30 flex items-start gap-2.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.22)]">
                  <Sparkles className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                  <div className="text-xs font-mono text-slate-800 dark:text-slate-200 leading-relaxed break-words min-w-0">
                    <span className="text-emerald-700 dark:text-emerald-300 font-bold">Auto-Patch Applied: </span>
                    {activeScenario.patchApplied}
                  </div>
                </div>
              </div>

              {/* Right Blocked Revenue Telemetry + Apple Capsule CTA */}
              <div className="lg:w-56 shrink-0 flex flex-col sm:flex-row lg:flex-col items-start sm:items-center lg:items-end justify-between gap-3 pt-4 lg:pt-0 border-t lg:border-t-0 lg:border-l border-slate-900/[0.07] dark:border-white/[0.08] lg:pl-6">
                <div className="text-left lg:text-right">
                  <div className="text-[10px] font-mono font-semibold uppercase tracking-[0.11em] text-slate-500 dark:text-slate-400">
                    Blocked Denial Leakage
                  </div>
                  <div className="text-2xl sm:text-3xl font-mono font-bold text-emerald-700 dark:text-emerald-400 tabular-nums mt-0.5">
                    {activeScenario.blockedRevenue}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    window.dispatchEvent(
                      new CustomEvent("dcr:ask-pavon", {
                        detail: {
                          query: `Explain the ${activeScenario.code} pre-adjudication auto-patch (${activeScenario.x12Segment}) and appeal strategy.`,
                        },
                      })
                    )
                  }
                  className="apple-gel-press inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white/[0.12] hover:bg-white text-slate-900 dark:text-white hover:text-slate-950 border border-slate-900/20 dark:border-white/45 font-mono font-bold text-[11px] shadow-[inset_0_1px_0_rgba(255,255,255,0.45),0_0_16px_rgba(255,255,255,0.12)] transition-all cursor-pointer whitespace-nowrap"
                >
                  <Lock className="w-3 h-3" />
                  <span>Inspect in PavON AI</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
