"use client";

import React, { createContext, useContext, useState, useEffect, useMemo } from "react";

export type AiModeType = "autonomous" | "copilot" | "deep_causal";

export interface RemitEvent {
  id: string;
  timestamp: string;
  payer: string;
  code: string;
  category: string;
  amount: string;
  action: string;
  status: "remediated" | "appealed" | "intercepted" | "approved";
  latency: string;
}

interface AiModeContextType {
  isAiMode: boolean;
  mode: AiModeType;
  toggleAiMode: () => void;
  setMode: (mode: AiModeType) => void;
  telemetry: {
    claimsPerSec: number;
    totalRescued: number;
    latencyMs: number;
    overturnConfidence: number;
    activeCausalNodes: number;
    activeCategories: number;
    recentEvents: RemitEvent[];
  };
}

const INITIAL_EVENTS: RemitEvent[] = [
  {
    id: "EVT-8921",
    timestamp: "Just now",
    payer: "UnitedHealthcare",
    code: "CO-197",
    category: "Prior Authorization",
    amount: "$4,850.00",
    action: "Retro-Auth Exception Packet Synthesized",
    status: "appealed",
    latency: "0.14ms",
  },
  {
    id: "EVT-8922",
    timestamp: "12s ago",
    payer: "Aetna Commercial",
    code: "CO-16",
    category: "Missing Information",
    amount: "$1,240.00",
    action: "Box 24J NPI Mismatch Reconciled via NPPES",
    status: "remediated",
    latency: "0.11ms",
  },
  {
    id: "EVT-8923",
    timestamp: "24s ago",
    payer: "Humana Medicare Adv",
    code: "CO-50",
    category: "Medical Necessity",
    amount: "$7,320.00",
    action: "LCD 34914 Operative Evidence Attached",
    status: "approved",
    latency: "0.16ms",
  },
  {
    id: "EVT-8924",
    timestamp: "38s ago",
    payer: "Blue Cross Blue Shield",
    code: "CO-97",
    category: "Bundling & NCCI",
    amount: "$890.00",
    action: "Modifier 59 Anatomical Distinct Site Appended",
    status: "remediated",
    latency: "0.09ms",
  },
  {
    id: "EVT-8925",
    timestamp: "51s ago",
    payer: "Cigna Health",
    code: "CO-27",
    category: "Eligibility & Coverage",
    amount: "$3,100.00",
    action: "Coordination of Benefits 270/271 Polled",
    status: "intercepted",
    latency: "0.13ms",
  },
];

const AiModeContext = createContext<AiModeContextType | undefined>(undefined);

export function AiModeProvider({ children }: { children: React.ReactNode }) {
  const [isAiMode, setIsAiMode] = useState<boolean>(true);
  const [mode, setMode] = useState<AiModeType>("autonomous");
  const [totalRescued, setTotalRescued] = useState<number>(4892340);
  const [claimsPerSec, setClaimsPerSec] = useState<number>(482);
  const [activeCausalNodes, setActiveCausalNodes] = useState<number>(14280);
  const [recentEvents, setRecentEvents] = useState<RemitEvent[]>(INITIAL_EVENTS);

  // Live dynamic telemetry updates to simulate real-time AI control room
  useEffect(() => {
    if (!isAiMode) return;

    const interval = setInterval(() => {
      // Simulate ticking dollars rescued
      setTotalRescued((prev) => prev + Math.floor(Math.random() * 85) + 15);
      
      // Jitter claims rate slightly
      setClaimsPerSec((prev) => {
        const delta = Math.floor(Math.random() * 9) - 4;
        return Math.max(440, Math.min(520, prev + delta));
      });

      // Fluctuate causal nodes evaluated
      setActiveCausalNodes((prev) => {
        const delta = Math.floor(Math.random() * 21) - 10;
        return Math.max(14150, Math.min(14450, prev + delta));
      });
    }, 2800);

    return () => clearInterval(interval);
  }, [isAiMode]);

  const toggleAiMode = () => setIsAiMode((prev) => !prev);

  const value = useMemo(
    () => ({
      isAiMode,
      mode,
      toggleAiMode,
      setMode,
      telemetry: {
        claimsPerSec,
        totalRescued,
        latencyMs: mode === "deep_causal" ? 0.38 : 0.14,
        overturnConfidence: mode === "deep_causal" ? 98.4 : 94.8,
        activeCausalNodes,
        activeCategories: 12,
        recentEvents,
      },
    }),
    [isAiMode, mode, claimsPerSec, totalRescued, activeCausalNodes, recentEvents]
  );

  return <AiModeContext.Provider value={value}>{children}</AiModeContext.Provider>;
}

export function useAiMode() {
  const context = useContext(AiModeContext);
  if (!context) {
    throw new Error("useAiMode must be used within an AiModeProvider");
  }
  return context;
}
