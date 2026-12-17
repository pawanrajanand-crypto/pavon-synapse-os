"use client";

import React, { useState, useEffect } from "react";
import { cn } from "@/lib/utils";
import { CheckCircle2, Loader2 } from "lucide-react";

export interface LoadingStep {
  text: string;
  subtext: string;
  timeEstimate?: string;
}

export const MultiStepLoader = ({
  loadingStates,
  duration = 2000,
  loop = true,
}: {
  loadingStates: LoadingStep[];
  duration?: number;
  loop?: boolean;
}) => {
  const [currentState, setCurrentState] = useState(0);

  useEffect(() => {
    const timeout = setTimeout(() => {
      setCurrentState((prev) =>
        prev === loadingStates.length - 1 ? (loop ? 0 : prev) : prev + 1
      );
    }, duration);

    return () => clearTimeout(timeout);
  }, [currentState, duration, loop, loadingStates.length]);

  return (
    <div className="flex flex-col gap-3">
      {loadingStates.map((state, index) => {
        const isCompleted = index < currentState;
        const isCurrent = index === currentState;

        return (
          <div
            key={state.text}
            className={cn(
              "flex items-start gap-3.5 p-3.5 rounded-xl border transition-all duration-300",
              isCurrent
                ? "bg-[#101A2F] border-[#2DE1C2]/60 shadow-[0_0_15px_rgba(45,225,194,0.15)]"
                : isCompleted
                ? "bg-[#0B1220]/70 border-[#223356]/60 opacity-80"
                : "bg-transparent border-transparent opacity-40"
            )}
          >
            <div className="mt-0.5 shrink-0">
              {isCompleted ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-400" />
              ) : isCurrent ? (
                <Loader2 className="w-5 h-5 text-[#2DE1C2] animate-spin" />
              ) : (
                <div className="w-5 h-5 rounded-full border border-slate-600 flex items-center justify-center text-[10px] text-slate-500 font-mono">
                  {index + 1}
                </div>
              )}
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <span
                  className={cn(
                    "text-xs sm:text-sm font-semibold tracking-tight",
                    isCurrent
                      ? "text-white"
                      : isCompleted
                      ? "text-slate-300"
                      : "text-slate-500"
                  )}
                >
                  {state.text}
                </span>
                {state.timeEstimate && (
                  <span className="text-[10px] font-mono text-slate-500">
                    {state.timeEstimate}
                  </span>
                )}
              </div>
              <p
                className={cn(
                  "text-xs mt-0.5 leading-relaxed",
                  isCurrent ? "text-slate-300" : "text-slate-500"
                )}
              >
                {state.subtext}
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
};
