"use client";

import React, { useState, useRef, useCallback, useEffect } from "react";
import { MoveHorizontal, Sparkles, AlertCircle, ShieldCheck } from "lucide-react";
import { cn } from "@/lib/utils";

interface CompareProps {
  firstContent: React.ReactNode;
  secondContent: React.ReactNode;
  className?: string;
  initialSliderPercentage?: number;
  autoSweep?: boolean;
}

export const Compare = ({
  firstContent,
  secondContent,
  className,
  initialSliderPercentage = 50,
  autoSweep = true,
}: CompareProps) => {
  const [sliderPosition, setSliderPosition] = useState(initialSliderPercentage);
  const [isDragging, setIsDragging] = useState(false);
  const [hasInteracted, setHasInteracted] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Introductory auto-sweep animation on first view to impress the visitor immediately
  useEffect(() => {
    if (!autoSweep || hasInteracted) return;

    let startTime: number | null = null;
    let animId: number;
    const duration = 4000; // 4 second introductory sweep

    const step = (timestamp: number) => {
      if (!startTime) startTime = timestamp;
      const progress = (timestamp - startTime) / duration;

      if (progress < 1) {
        // Smooth sine wave sweep: 50 -> 24 -> 76 -> 50
        const sweep = 50 + Math.sin(progress * Math.PI * 2) * 26;
        setSliderPosition(Math.max(10, Math.min(90, sweep)));
        animId = requestAnimationFrame(step);
      } else {
        setSliderPosition(50);
      }
    };

    // Small delay before starting sweep so user notices the motion
    const timer = setTimeout(() => {
      animId = requestAnimationFrame(step);
    }, 600);

    return () => {
      clearTimeout(timer);
      if (animId) cancelAnimationFrame(animId);
    };
  }, [autoSweep, hasInteracted]);

  const handleMove = useCallback((clientX: number) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = clientX - rect.left;
    let percentage = (x / rect.width) * 100;
    if (percentage < 4) percentage = 4;
    if (percentage > 96) percentage = 96;
    setSliderPosition(percentage);
    setHasInteracted(true);
  }, []);

  const handleTouchMove = (e: React.TouchEvent) => {
    handleMove(e.touches[0].clientX);
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    handleMove(e.clientX);
  };

  const setPreset = (percentage: number) => {
    setHasInteracted(true);
    setSliderPosition(percentage);
  };

  return (
    <div className="w-full space-y-3">
      {/* Interactive Mode Preset Quick-Buttons */}
      <div className="flex items-center justify-between text-xs font-mono px-2">
        <div className="flex items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={() => setPreset(15)}
            className={cn(
              "px-2.5 py-1 rounded-lg border transition-all flex items-center gap-1 text-[11px]",
              sliderPosition < 30
                ? "bg-rose-950/80 border-rose-500/80 text-rose-300 shadow-[0_0_12px_rgba(244,63,94,0.3)]"
                : "bg-[#09101E] border-[#1E293B] text-slate-400 hover:text-rose-300 hover:border-rose-900"
            )}
          >
            <AlertCircle className="w-3 h-3 text-rose-400" />
            <span className="hidden sm:inline">100%</span> Legacy
          </button>

          <button
            type="button"
            onClick={() => setPreset(50)}
            className={cn(
              "px-2.5 py-1 rounded-lg border transition-all flex items-center gap-1 text-[11px]",
              sliderPosition >= 30 && sliderPosition <= 70
                ? "bg-[#101D33] border-[#35E8FF]/60 text-[#35E8FF] shadow-[0_0_12px_rgba(53,232,255,0.25)]"
                : "bg-[#09101E] border-[#1E293B] text-slate-400 hover:text-white"
            )}
          >
            <MoveHorizontal className="w-3 h-3" />
            Split 50/50
          </button>

          <button
            type="button"
            onClick={() => setPreset(85)}
            className={cn(
              "px-2.5 py-1 rounded-lg border transition-all flex items-center gap-1 text-[11px]",
              sliderPosition > 70
                ? "bg-emerald-950/80 border-white/70 text-emerald-300 shadow-[0_0_12px_rgba(255,255,255,0.3)]"
                : "bg-[#09101E] border-[#1E293B] text-slate-400 hover:text-emerald-300 hover:border-white/70"
            )}
          >
            <ShieldCheck className="w-3 h-3 text-[#20D9B7]" />
            <span className="hidden sm:inline">100%</span> Causal AI
          </button>
        </div>

        <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
          <Sparkles className="w-3 h-3 text-[#35E8FF] animate-pulse" />
          <span className="hidden md:inline text-slate-400">Drag laser line to inspect:</span>
          <span className="text-[#35E8FF] font-bold">{Math.round(sliderPosition)}% AI Reveal</span>
        </div>
      </div>

      {/* Main Split Slider Stage */}
      <div
        ref={containerRef}
        className={cn(
          "relative w-full min-h-[540px] md:min-h-[500px] overflow-hidden rounded-2xl select-none border border-[#1E293B] hover:border-[#35E8FF]/40 bg-[#060A13] shadow-2xl transition-colors cursor-ew-resize",
          className
        )}
        onMouseDown={(e) => {
          setIsDragging(true);
          handleMove(e.clientX);
        }}
        onMouseUp={() => setIsDragging(false)}
        onMouseLeave={() => setIsDragging(false)}
        onMouseMove={handleMouseMove}
        onTouchStart={(e) => {
          setIsDragging(true);
          handleMove(e.touches[0].clientX);
        }}
        onTouchEnd={() => setIsDragging(false)}
        onTouchMove={handleTouchMove}
      >
        {/* Second Content (Left / Behind / "Before: Legacy Worklist") */}
        <div className="absolute inset-0 w-full h-full overflow-hidden">
          {secondContent}
        </div>

        {/* First Content (Right / Clipped / "After: Causal AI Queue") */}
        <div
          className="absolute inset-0 w-full h-full overflow-hidden"
          style={{
            clipPath: `polygon(0 0, ${sliderPosition}% 0, ${sliderPosition}% 100%, 0 100%)`,
          }}
        >
          {firstContent}
        </div>

        {/* Futuristic Laser Divider Bar with Glowing Core & Pulse */}
        <div
          className="absolute top-0 bottom-0 w-[2px] bg-gradient-to-b from-[#35E8FF] via-[#20D9B7] to-[#35E8FF] shadow-[0_0_18px_#35E8FF,0_0_30px_rgba(255,255,255,0.45)] z-30 pointer-events-none"
          style={{ left: `${sliderPosition}%` }}
        >
          {/* Laser vertical aura */}
          <div className="absolute -inset-x-1 inset-y-0 bg-[#20D9B7]/25 blur-sm" />

          {/* Central Circular Drag Handle */}
          <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-9 h-9 rounded-full bg-[#070D1A] border-2 border-[#35E8FF] flex items-center justify-center text-[#35E8FF] shadow-[0_0_20px_rgba(53,232,255,0.7)] group">
            <span className="absolute inset-0 rounded-full border border-white/70 animate-ping opacity-40" />
            <MoveHorizontal className="w-4 h-4 text-[#35E8FF] group-hover:scale-110 transition-transform" />
          </div>
        </div>
      </div>
    </div>
  );
};
