"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  Compass,
  ChevronLeft,
  ChevronRight,
  X,
  Play,
  Pause,
  Sparkles,
  LayoutDashboard,
} from "lucide-react";

interface TourStep {
  id: string;
  targetId: string;
  workbenchTab?: "preflight" | "bots" | "pavon" | "fhir" | "edi";
  badge: string;
  title: string;
  description: string;
  highlightTip: string;
}

const TOUR_STEPS: TourStep[] = [
  {
    id: "hero",
    targetId: "hero",
    badge: "STEP 1 / 6 · CONTROL DECK",
    title: "Neural Causal Synapse & Rapid CARC Flip",
    description:
      "Denial Control Room OS traces every adverse X12 835 adjustment back to its upstream scheduling, eligibility, or clinical documentation trigger in under 140ms.",
    highlightTip: "Tip: Press ⌘K (or Ctrl+K) anytime to search all 79 CARCs, 30 RARCs, and engines.",
  },
  {
    id: "platform",
    targetId: "platform",
    badge: "STEP 2 / 6 · PLATFORM OS",
    title: "Autonomous 4-Stage Control Plane",
    description:
      "Follow claims from Multi-EHR FHIR R4 ingestion through 6 deterministic pre-flight gates, agentic counter-bot defense, and 2FA human-in-the-loop sign-off.",
    highlightTip: "Every appeal & EHR rule hard-stop requires explicit supervisor sign-off.",
  },
  {
    id: "preflight",
    targetId: "workspace",
    workbenchTab: "preflight",
    badge: "STEP 3 / 6 · LIVE ENGINE",
    title: "6-Gate Pre-Flight 837P Firewall",
    description:
      "We just opened the live X12 837P scrubber. It validates CMS NPI Luhn checksums, Prior Auth (REF*G1), NCCI modifiers, LCD necessity, timely filing, and duplicates BEFORE submission.",
    highlightTip: "Try clicking 'Run Live API Scrub' to execute POST /api/scrub-837p in real time.",
  },
  {
    id: "bots",
    targetId: "workspace",
    workbenchTab: "bots",
    badge: "STEP 4 / 6 · COUNTER-BOT AI",
    title: "Cracking the Battle of the Bots",
    description:
      "Health plans run 1.2-second batch deny-bots betting clinics abandon 65% of denials. This simulator proves how 140ms counter-AI flips the economic asymmetry by 113×.",
    highlightTip: "Toggle between Manual, Copilot, and Autonomous Shield tiers to compare recovered cash.",
  },
  {
    id: "edi",
    targetId: "workspace",
    workbenchTab: "edi",
    badge: "STEP 5 / 6 · 835 BATCH AUDIT",
    title: "Multi-Claim 835 Audit & PDF/CSV Export",
    description:
      "Drop any synthetic X12 835 file (or use the 10-claim hospital preset) to catch stealth PLB check recoupments, rank claims by cash yield, and download a branded Executive PDF Brief.",
    highlightTip: "Click 'Executive PDF Brief' or 'Export CSV Worklist' for instant client-ready reports.",
  },
  {
    id: "payer-intelligence",
    targetId: "payer-intelligence",
    badge: "STEP 6 / 6 · FRONT-END CLEARANCE",
    title: "Payer Friction Leaderboard & 270/278 Sim",
    description:
      "Compare payer denial clocks (UHC, Humana, Cigna, Aetna, BCBS, Medicare) and intercept CO-27 terminated policies & CO-197 auth traps before check-in.",
    highlightTip: "Ready to explore the full worklist? Jump into /dashboard right below!",
  },
];

export function ProductTour() {
  const [active, setActive] = useState(false);
  const [stepIdx, setStepIdx] = useState(0);
  const [autoPlay, setAutoPlay] = useState(false);

  const navigateToStep = (index: number) => {
    const step = TOUR_STEPS[index];
    if (!step) return;
    setStepIdx(index);

    if (step.workbenchTab) {
      window.dispatchEvent(
        new CustomEvent("dcr:switch-workbench-tab", {
          detail: { tab: step.workbenchTab },
        })
      );
    }

    setTimeout(() => {
      const el = document.getElementById(step.targetId);
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }, 60);
  };

  // Start tour event listener
  useEffect(() => {
    const onStartTour = () => {
      setActive(true);
      setAutoPlay(false);
      navigateToStep(0);
    };
    window.addEventListener("dcr:start-tour", onStartTour);
    return () => window.removeEventListener("dcr:start-tour", onStartTour);
  }, []);

  // Optional 10-second auto-advance mode (6 steps × 10s = 60s guided tour)
  useEffect(() => {
    if (!active || !autoPlay) return;
    const timer = setInterval(() => {
      setStepIdx((prev) => {
        const next = prev + 1;
        if (next >= TOUR_STEPS.length) {
          setAutoPlay(false);
          return prev;
        }
        navigateToStep(next);
        return next;
      });
    }, 10000);
    return () => clearInterval(timer);
  }, [active, autoPlay]);

  // Keyboard navigation while tour is active
  useEffect(() => {
    if (!active) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setActive(false);
        setAutoPlay(false);
      } else if (e.key === "ArrowRight") {
        if (stepIdx < TOUR_STEPS.length - 1) navigateToStep(stepIdx + 1);
      } else if (e.key === "ArrowLeft") {
        if (stepIdx > 0) navigateToStep(stepIdx - 1);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [active, stepIdx]);

  const current = TOUR_STEPS[stepIdx];
  const progressPct = ((stepIdx + 1) / TOUR_STEPS.length) * 100;

  return (
    <AnimatePresence>
      {active && (
        <motion.div
          initial={{ opacity: 0, y: 24, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 20, scale: 0.96 }}
          transition={{ type: "spring", stiffness: 360, damping: 30 }}
          className="fixed bottom-4 left-4 right-4 sm:right-auto sm:w-[430px] z-[60] rounded-2xl border border-[#34E8B8]/45 bg-[#081020]/96 backdrop-blur-xl shadow-[0_24px_70px_rgba(0,0,0,0.85),0_0_32px_rgba(52,232,184,0.16)] overflow-hidden"
          role="dialog"
          aria-label="Interactive 60-Second Product Tour"
        >
          {/* Animated Progress Bar */}
          <div className="h-1 w-full bg-[#121F36]">
            <motion.div
              animate={{ width: `${progressPct}%` }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              className="h-full bg-gradient-to-r from-[#34E8B8] via-[#67E3F9] to-[#B8A8FF]"
            />
          </div>

          <div className="p-4 sm:p-5 space-y-3">
            {/* Header Row */}
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-[10px] font-mono font-bold text-[#34E8B8] uppercase tracking-wider">
                <Compass className="w-3.5 h-3.5" />
                {current.badge}
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setAutoPlay((v) => !v)}
                  className={`px-2 py-1 rounded-lg text-[10px] font-mono border inline-flex items-center gap-1 cursor-pointer transition-colors ${
                    autoPlay
                      ? "bg-[#34E8B8]/15 border-[#34E8B8]/40 text-[#34E8B8]"
                      : "bg-[#0E1729] border-[#1E293B] text-slate-400 hover:text-white"
                  }`}
                  title="Auto-advance every 10 seconds"
                >
                  {autoPlay ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
                  <span>{autoPlay ? "Auto" : "60s Play"}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setActive(false);
                    setAutoPlay(false);
                  }}
                  className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-[#142038] cursor-pointer"
                  aria-label="Close product tour"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Step Content */}
            <AnimatePresence mode="wait">
              <motion.div
                key={current.id}
                initial={{ opacity: 0.2, x: 8 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0.2, x: -8 }}
                transition={{ duration: 0.18 }}
                className="space-y-2"
              >
                <h4 className="text-base font-heading font-medium text-[#F2F6FA] leading-snug">
                  {current.title}
                </h4>
                <p className="text-xs text-slate-300 leading-relaxed font-body">
                  {current.description}
                </p>
                <div className="p-2.5 rounded-xl bg-[#0D1628] border border-[#1E293B] text-[11px] font-mono text-[#67E3F9] flex items-start gap-2">
                  <Sparkles className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#34E8B8]" />
                  <span>{current.highlightTip}</span>
                </div>
              </motion.div>
            </AnimatePresence>

            {/* Step Dots + Controls */}
            <div className="pt-2 border-t border-[#1E293B] flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                {TOUR_STEPS.map((st, idx) => (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => navigateToStep(idx)}
                    aria-label={`Go to step ${idx + 1}`}
                    className={`h-1.5 rounded-full transition-all cursor-pointer ${
                      idx === stepIdx
                        ? "w-5 bg-[#34E8B8]"
                        : idx < stepIdx
                        ? "w-2 bg-[#67E3F9]/60"
                        : "w-1.5 bg-slate-700 hover:bg-slate-500"
                    }`}
                  />
                ))}
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={stepIdx === 0}
                  onClick={() => navigateToStep(stepIdx - 1)}
                  className="px-2.5 py-1.5 rounded-lg bg-[#0E1729] border border-[#1E293B] text-xs font-mono text-slate-300 hover:text-white disabled:opacity-35 inline-flex items-center gap-1 cursor-pointer"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                  <span>Back</span>
                </button>

                {stepIdx < TOUR_STEPS.length - 1 ? (
                  <button
                    type="button"
                    onClick={() => navigateToStep(stepIdx + 1)}
                    className="px-3.5 py-1.5 rounded-lg bg-[#34E8B8] hover:bg-[#4FF0C6] text-[#070B13] text-xs font-mono font-bold inline-flex items-center gap-1 cursor-pointer"
                  >
                    <span>Next</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                ) : (
                  <Link
                    href="/dashboard"
                    onClick={() => setActive(false)}
                    className="px-3.5 py-1.5 rounded-lg bg-[#34E8B8] hover:bg-[#4FF0C6] text-[#070B13] text-xs font-mono font-bold inline-flex items-center gap-1.5"
                  >
                    <LayoutDashboard className="w-3.5 h-3.5" />
                    <span>Open Queue</span>
                  </Link>
                )}
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
