"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion, useInView } from "framer-motion";
import { cn } from "@/lib/utils";

/**
 * Animated rotating border-beam frame (Linear / Vercel / Stripe style).
 * Uses a single GPU-composited conic spin masked to a 1px crisp perimeter.
 */
export function SaasBorderBeam({
  children,
  className,
  innerClassName,
  accent = "mint",
}: {
  children: React.ReactNode;
  className?: string;
  innerClassName?: string;
  accent?: "mint" | "cyan" | "gold";
}) {
  const conicMap = {
    mint: "conic-gradient(from 0deg, transparent 0deg, transparent 250deg, #34E8B8 300deg, #67E3F9 335deg, transparent 360deg)",
    cyan: "conic-gradient(from 0deg, transparent 0deg, transparent 250deg, #67E3F9 300deg, #B8A8FF 335deg, transparent 360deg)",
    gold: "conic-gradient(from 0deg, transparent 0deg, transparent 250deg, #F2C97D 305deg, #34E8B8 340deg, transparent 360deg)",
  };

  return (
    <div
      className={cn(
        "relative rounded-2xl p-[1px] overflow-hidden bg-[#1E293B]/80",
        className
      )}
    >
      {/* Travelling perimeter light beam */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-[120%] animate-saas-beam opacity-80"
        style={{ background: conicMap[accent] }}
      />
      <div
        className={cn(
          "relative z-10 w-full h-full rounded-[15px] bg-[#090F1C]",
          innerClassName
        )}
      >
        {children}
      </div>
    </div>
  );
}

/**
 * Silky SaaS spring-physics entrance wrapper.
 * Starts at subtle opacity (0.18) with amount:"some" so sections never stall invisible.
 */
export function SaasReveal({
  children,
  className,
  delay = 0,
  y = 18,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  y?: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0.18, y, scale: 0.99 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: "some" }}
      transition={{
        duration: 0.55,
        delay,
        ease: [0.22, 1, 0.36, 1],
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * High-contrast dark-obsidian SaaS card with specular top hairline & spring lift.
 */
export function SaasGlowCard({
  children,
  className,
  hoverLift = true,
}: {
  children: React.ReactNode;
  className?: string;
  hoverLift?: boolean;
}) {
  return (
    <motion.div
      whileHover={
        hoverLift
          ? { y: -4, transition: { type: "spring", stiffness: 360, damping: 26 } }
          : undefined
      }
      className={cn(
        "relative rounded-2xl border border-[#1E293B] hover:border-[#34E8B8]/40 saas-surface overflow-hidden transition-colors duration-300",
        className
      )}
    >
      {/* Specular top glass edge */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#67E3F9]/40 to-transparent"
      />
      {children}
    </motion.div>
  );
}

/**
 * Smooth animated numeric telemetry readout.
 */
export function AnimatedMetricValue({
  target,
  prefix = "",
  suffix = "",
  decimals = 0,
  className,
}: {
  target: number;
  prefix?: string;
  suffix?: string;
  decimals?: number;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "0px" });
  const [val, setVal] = useState(target);

  useEffect(() => {
    if (!inView) return;
    const duration = 950;
    const startTime = performance.now();
    const startVal = target * 0.25;

    let rafId = 0;
    const tick = (now: number) => {
      const p = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 4);
      setVal(startVal + (target - startVal) * eased);
      if (p < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        setVal(target);
      }
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [inView, target]);

  return (
    <span ref={ref} className={cn("tabular-nums", className)}>
      {prefix}
      {val.toFixed(decimals)}
      {suffix}
    </span>
  );
}

/**
 * Animated Telemetry Pipeline Diagram:
 * EHR Ingestion -> 6-Gate Pre-Flight Firewall -> Agentic Counter-AI -> Net Cash Yield
 */
export function SaasArchitectureBeam() {
  const nodes = [
    {
      step: "01",
      tag: "INGEST",
      title: "Multi-EHR & FHIR R4",
      meta: "837P · 835 · 278 Streams",
      accent: "#67E3F9",
      latency: "14ms",
    },
    {
      step: "02",
      tag: "FIREWALL",
      title: "6-Gate Pre-Flight Scrub",
      meta: "NPI · Auth · NCCI · LCD",
      accent: "#34E8B8",
      latency: "42ms",
    },
    {
      step: "03",
      tag: "COUNTER-AI",
      title: "Agentic Payer Shield",
      meta: "CMS-0057-F · Bot Rebuttal",
      accent: "#B8A8FF",
      latency: "88ms",
    },
    {
      step: "04",
      tag: "SETTLEMENT",
      title: "First-Pass Cash Yield",
      meta: "98.4% Clean Claim Rate",
      accent: "#F2C97D",
      latency: "140ms",
    },
  ];

  return (
    <div className="relative rounded-2xl border border-[#1E293B] bg-[#080E1B]/95 p-4 sm:p-6 overflow-hidden">
      {/* Subtle architectural grid */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,#111C31_1px,transparent_1px),linear-gradient(to_bottom,#111C31_1px,transparent_1px)] bg-[size:2.5rem_2.5rem] opacity-25"
      />

      {/* Animated SVG Beam Connectors (Desktop) */}
      <svg
        aria-hidden="true"
        className="hidden lg:block pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 w-full h-16 z-0"
        viewBox="0 0 1200 64"
        preserveAspectRatio="none"
      >
        <defs>
          <linearGradient id="saasBeamGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#67E3F9" />
            <stop offset="40%" stopColor="#34E8B8" />
            <stop offset="75%" stopColor="#B8A8FF" />
            <stop offset="100%" stopColor="#F2C97D" />
          </linearGradient>
        </defs>
        <path
          d="M 120 32 L 1080 32"
          stroke="#1E293B"
          strokeWidth="2"
          fill="none"
        />
        <path
          d="M 120 32 L 1080 32"
          stroke="url(#saasBeamGrad)"
          strokeWidth="2.5"
          strokeLinecap="round"
          fill="none"
          className="animate-saas-packet"
        />
      </svg>

      <div className="relative z-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
        {nodes.map((node, idx) => (
          <motion.div
            key={node.step}
            initial={{ opacity: 0.25, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: "some" }}
            transition={{
              duration: 0.45,
              delay: idx * 0.08,
              ease: [0.22, 1, 0.36, 1],
            }}
            whileHover={{ y: -3 }}
            className="rounded-xl border border-[#1E293B] hover:border-[#34E8B8]/40 bg-[#0B1324]/95 p-4 backdrop-blur-md transition-colors"
          >
            <div className="flex items-center justify-between text-[10px] font-mono mb-2">
              <span
                className="px-2 py-0.5 rounded-md font-semibold tracking-wider border"
                style={{
                  color: node.accent,
                  borderColor: `${node.accent}40`,
                  backgroundColor: `${node.accent}14`,
                }}
              >
                {node.tag}
              </span>
              <span className="text-slate-400 tabular-nums">{node.latency}</span>
            </div>
            <div className="font-heading font-medium text-sm sm:text-[15px] text-[#F2F6FA] leading-snug">
              {node.title}
            </div>
            <div className="text-[11px] font-mono text-slate-400 mt-1">
              {node.meta}
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
