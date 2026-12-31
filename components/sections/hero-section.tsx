"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { motion, useScroll, useTransform } from "framer-motion";
import { SpatialFirewall3D } from "@/components/ui/spatial-firewall-3d";
import { AnimatedMetricValue } from "@/components/ui/saas-motion";
import { useAccessibility } from "@/components/context/accessibility-context";
import {
  ArrowRight,
  Terminal,
  ShieldCheck,
  Cpu,
  Activity,
  FileSpreadsheet,
  Lock,
  ShieldAlert,
  CheckCircle2,
  AlertTriangle,
} from "lucide-react";

interface OrbitDenialCardData {
  code: string;
  tag: string;
  title: string;
  amount: string;
  detail: string;
  meta: string;
  tone: "red" | "amber";
  intercepted?: boolean;
  desktopPos: string;
  depthTier: "near" | "mid" | "far";
  /** CSS 3D depth, tilt, parallax strength, and float timing */
  cssVars: React.CSSProperties;
  /** Direction of subtle teal reflection bleeding off the edge facing the center shield */
  tealReflectionSide: "right" | "left";
}

const ORBIT_DENIAL_CARDS: OrbitDenialCardData[] = [
  {
    code: "CO-197",
    tag: "PAYER BOT · DENY",
    title: "Prior Auth Missing",
    amount: "$1,420",
    detail: "CPT 29881 · REF*G1 absent",
    meta: "G2 · INTERCEPTED",
    tone: "red",
    intercepted: true,
    desktopPos: "top-[15%] left-[18px]",
    depthTier: "near",
    tealReflectionSide: "right",
    cssVars: {
      "--card-z": "64px",
      "--card-rx": "4deg",
      "--card-ry": "11deg",
      "--card-rz": "-4.5deg",
      "--card-px": "22px",
      "--card-py": "16px",
      "--float-amp": "-8px",
      "--float-rot": "0.6deg",
      "--float-dur": "6.0s",
      "--float-delay": "0s",
    } as React.CSSProperties,
  },
  {
    code: "CO-50",
    tag: "PAYER BOT · LCD",
    title: "Medical Necessity",
    amount: "$6,840",
    detail: "DX M17.11 · PWK required",
    meta: "G4 · LCD GUARD",
    tone: "red",
    desktopPos: "bottom-[14%] left-[26px]",
    depthTier: "far",
    tealReflectionSide: "right",
    cssVars: {
      "--card-z": "18px",
      "--card-rx": "-3deg",
      "--card-ry": "8deg",
      "--card-rz": "3.8deg",
      "--card-px": "10px",
      "--card-py": "7px",
      "--float-amp": "-6px",
      "--float-rot": "-0.5deg",
      "--float-dur": "7.2s",
      "--float-delay": "-1.8s",
    } as React.CSSProperties,
  },
  {
    code: "CO-16",
    tag: "PAYER BOT · EDIT",
    title: "Missing Claim Info",
    amount: "$2,140",
    detail: "2010AA · Rendering NPI",
    meta: "G6 · AUTO-CHECK",
    tone: "amber",
    desktopPos: "top-[16%] right-[18px]",
    depthTier: "mid",
    tealReflectionSide: "left",
    cssVars: {
      "--card-z": "44px",
      "--card-rx": "3.5deg",
      "--card-ry": "-10deg",
      "--card-rz": "4.2deg",
      "--card-px": "16px",
      "--card-py": "12px",
      "--float-amp": "-7px",
      "--float-rot": "-0.55deg",
      "--float-dur": "6.6s",
      "--float-delay": "-0.9s",
    } as React.CSSProperties,
  },
  {
    code: "CO-97",
    tag: "PAYER BOT · PTP",
    title: "NCCI Bundling Edit",
    amount: "$940",
    detail: "99214 + 36415 · Mod XS",
    meta: "G5 · MODIFIER HOLD",
    tone: "amber",
    desktopPos: "bottom-[15%] right-[26px]",
    depthTier: "far",
    tealReflectionSide: "left",
    cssVars: {
      "--card-z": "24px",
      "--card-rx": "-3.5deg",
      "--card-ry": "-8.5deg",
      "--card-rz": "-3.2deg",
      "--card-px": "11px",
      "--card-py": "8px",
      "--float-amp": "-5.5px",
      "--float-rot": "0.5deg",
      "--float-dur": "7.5s",
      "--float-delay": "-2.6s",
    } as React.CSSProperties,
  },
];

const LIVE_TELEMETRY = [
  {
    label: "Sandbox Clean Rate",
    value: 98.4,
    suffix: "%",
    decimals: 1,
    color: "text-teal-700 dark:text-[#34E8B8]",
    dot: "bg-[#34E8B8]",
    sub: "Simulated · synthetic claims",
  },
  {
    label: "Causal Inference",
    prefix: "<",
    value: 140,
    suffix: "ms",
    decimals: 0,
    color: "text-slate-800 dark:text-[#E2E8F0]",
    dot: "bg-[#34E8B8]",
    sub: "Sandbox design target",
  },
  {
    label: "Modeled Analyst Yield",
    value: 3.8,
    suffix: "× Yield",
    decimals: 1,
    color: "text-amber-700 dark:text-[#F2C97D]",
    dot: "bg-[#F2C97D]",
    sub: "Modeled · not a customer result",
  },
  {
    label: "Denial Intelligence",
    value: 100,
    suffix: " CARC · 45 RARC",
    decimals: 0,
    color: "text-rose-700 dark:text-[#FB7D95]",
    dot: "bg-[#FB7D95]",
    sub: "PLB · 277CA · Prompt-Pay",
  },
];

const LIVE_SCRUB_FEED = [
  { gate: "G2 · 278 AUTH", code: "CO-197", patch: "REF*G1 Auto-Attached", saved: "+$1,420" },
  { gate: "G4 · LCD NEC", code: "CO-50", patch: "PWK M17.11 Synced", saved: "+$6,840" },
  { gate: "G6 · NPI EDIT", code: "CO-16", patch: "2010AA Validated", saved: "+$2,140" },
  { gate: "G5 · NCCI PTP", code: "CO-97", patch: "Modifier XS Queued", saved: "+$940" },
] as const;

function OrbitDenialCard({
  card,
  compact = false,
}: {
  card: OrbitDenialCardData;
  compact?: boolean;
}) {
  const isRed = card.tone === "red";
  const accentText = isRed ? "text-[#FB7D95]" : "text-[#F2C97D]";
  const accentBorder = card.intercepted
    ? "border-[#FB7D95]/45"
    : isRed
    ? "border-[#FB7D95]/30"
    : "border-[#F2C97D]/30";
  const accentBg = isRed ? "bg-[#FB7D95]/10" : "bg-[#F2C97D]/10";
  const ToneIcon = isRed ? ShieldAlert : AlertTriangle;

  const depthClass = compact
    ? "shadow-[0_14px_28px_-10px_rgba(2,6,20,0.82)]"
    : card.depthTier === "near"
    ? "hero-glass-depth-near"
    : card.depthTier === "mid"
    ? "hero-glass-depth-mid"
    : "hero-glass-depth-far";

  const cardSurface = (
    <div
      className={`relative min-w-0 rounded-xl hero-glass-card-3d border ${accentBorder} ${depthClass} ${
        compact ? "p-2.5 sm:p-3" : "p-3.5 w-[204px]"
      } text-left keep-light-ink overflow-visible`}
    >
      {/* Subtle Top Glass Specular Rim */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-3 top-0 h-px bg-gradient-to-r from-transparent via-white/30 to-transparent"
      />

      {/* Teal Glow Reflection Bleeding Along Inner Edge Facing Center Shield */}
      {!compact && (
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute inset-y-2 w-10 rounded-xl ${
            card.tealReflectionSide === "right"
              ? "right-0 bg-gradient-to-l from-[#34E8B8]/[0.18] to-transparent"
              : "left-0 bg-gradient-to-r from-[#34E8B8]/[0.16] to-transparent"
          }`}
        />
      )}

      {/* Top Payer Bot Eyebrow Row */}
      <div className="relative z-10 flex items-center justify-between gap-1.5 mb-1.5 min-w-0">
        <span
          className={`inline-flex items-center gap-1 text-[8.5px] sm:text-[9px] font-mono font-bold tracking-[0.07em] sm:tracking-[0.10em] uppercase min-w-0 overflow-hidden ${accentText}`}
        >
          <ToneIcon className="w-2.5 h-2.5 shrink-0" />
          <span className="truncate">
            {compact ? card.tag.replace("PAYER BOT · ", "") : card.tag}
          </span>
        </span>
        <span className="text-[10px] font-mono font-bold tabular-nums text-white/90 shrink-0 whitespace-nowrap">
          {card.amount}
        </span>
      </div>

      {/* Prominent Monospace CARC Code */}
      <div className="relative z-10 flex items-baseline justify-between gap-2">
        <span
          className={`font-mono text-base sm:text-lg font-extrabold tracking-tight tabular-nums ${accentText}`}
        >
          {card.code}
        </span>
        <span
          className={`px-1.5 py-0.5 rounded text-[8.5px] font-mono font-semibold ${accentBg} ${accentText} border ${accentBorder} uppercase tracking-[0.06em] shrink-0`}
        >
          {isRed ? "DENY" : "HOLD"}
        </span>
      </div>

      <div className="relative z-10 mt-1 text-[11.5px] font-sans font-semibold text-slate-100 leading-snug">
        {card.title}
      </div>
      <div className="relative z-10 mt-0.5 text-[10px] font-mono text-slate-300/80 tabular-nums leading-snug truncate">
        {card.detail}
      </div>

      {/* Bottom Gate Defense Readout */}
      <div className="relative z-10 mt-2 pt-1.5 border-t border-white/[0.10] flex items-center justify-between gap-1 text-[8.5px] sm:text-[9px] font-mono uppercase tracking-[0.06em] sm:tracking-[0.08em] min-w-0">
        <span
          className={`min-w-0 truncate ${
            card.intercepted
              ? "text-[#34E8B8] font-bold flex items-center gap-1"
              : "text-slate-400"
          }`}
        >
          {card.intercepted && <CheckCircle2 className="w-2.5 h-2.5 shrink-0" />}
          <span className="truncate">{card.meta}</span>
        </span>
        <span className="text-slate-400 shrink-0">837P</span>
      </div>

      {/* Teal Shield Gate Interception Beam ONLY on CO-197 */}
      {card.intercepted && !compact && (
        <>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-2.5 -top-3 -bottom-3 w-[3px] rounded-full bg-gradient-to-b from-transparent via-[#34E8B8] to-transparent shadow-[0_0_20px_rgba(52,232,184,0.95)]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-[22px] top-1/2 -translate-y-1/2 w-7 h-7 rounded-lg bg-[#05161E] border border-[#34E8B8]/85 shadow-[0_0_22px_rgba(52,232,184,0.62)] flex items-center justify-center"
          >
            <ShieldCheck className="w-3.5 h-3.5 text-[#34E8B8]" />
          </div>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-2.5 right-3 px-2 py-0.5 rounded bg-[#05191C] border border-[#34E8B8]/75 text-[8.5px] font-mono font-bold tracking-[0.10em] text-[#34E8B8] uppercase shadow-[0_6px_14px_rgba(0,0,0,0.72)]"
          >
            SHIELD GATE · BLOCKED
          </div>
        </>
      )}

      {/* Compact Shield Gate badge for mobile/tablet CO-197 */}
      {card.intercepted && compact && (
        <div
          aria-hidden="true"
          className="pointer-events-none mt-2 px-1.5 py-1 rounded bg-[#05191C] border border-[#34E8B8]/55 text-[8px] sm:text-[8.5px] font-mono font-bold tracking-[0.06em] text-[#34E8B8] uppercase flex items-center justify-center gap-1 whitespace-nowrap"
        >
          <ShieldCheck className="w-2.5 h-2.5 shrink-0" />
          <span>Shield Gate Blocked</span>
        </div>
      )}
    </div>
  );

  if (compact) return cardSurface;

  return (
    <div className="hero-3d-float" style={card.cssVars}>
      {cardSurface}
    </div>
  );
}

export function HeroSection() {
  const { reducedMotion } = useAccessibility();
  const [feedIdx, setFeedIdx] = useState(0);
  const [isHeroVisible, setIsHeroVisible] = useState(true);
  const heroStageRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef<number>(0);

  const { scrollYProgress } = useScroll({
    target: heroStageRef,
    offset: ["start start", "end start"],
  });
  const heroScale = useTransform(scrollYProgress, [0, 1], [1, 0.975]);
  const heroY = useTransform(scrollYProgress, [0, 1], [0, 20]);
  const firewallParallaxY = useTransform(scrollYProgress, [0, 0.85], [12, -6]);

  useEffect(() => {
    const el = heroStageRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      ([entry]) => setIsHeroVisible(entry.isIntersecting),
      { threshold: 0.05 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (reducedMotion || !isHeroVisible) return;
    const timer = setInterval(() => {
      setFeedIdx((prev) => (prev + 1) % LIVE_SCRUB_FEED.length);
    }, 3200);
    return () => clearInterval(timer);
  }, [reducedMotion, isHeroVisible]);

  // Zero-re-render mouse parallax writing CSS 3D custom properties via rAF (desktop fine pointer only)
  const handleStageMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (reducedMotion || typeof window === "undefined") return;
    if (window.innerWidth < 1280 || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
      return;
    }
    const el = heroStageRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2; // -1 .. 1
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2; // -1 .. 1
    const spotX = ((e.clientX - rect.left) / rect.width) * 100;
    const spotY = ((e.clientY - rect.top) / rect.height) * 100;

    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(() => {
      el.style.setProperty("--h3d-mx", nx.toFixed(3));
      el.style.setProperty("--h3d-my", ny.toFixed(3));
      el.style.setProperty("--h3d-ry", `${(nx * 2.1).toFixed(2)}deg`);
      el.style.setProperty("--h3d-rx", `${(-ny * 1.6).toFixed(2)}deg`);
      el.style.setProperty("--h3d-spot-x", `${spotX.toFixed(1)}%`);
      el.style.setProperty("--h3d-spot-y", `${spotY.toFixed(1)}%`);
    });
  };

  const handleStageMouseLeave = () => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    const el = heroStageRef.current;
    if (!el) return;
    el.style.setProperty("--h3d-mx", "0");
    el.style.setProperty("--h3d-my", "0");
    el.style.setProperty("--h3d-rx", "0deg");
    el.style.setProperty("--h3d-ry", "0deg");
    el.style.setProperty("--h3d-spot-x", "50%");
    el.style.setProperty("--h3d-spot-y", "44%");
  };

  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const activeFeed = reducedMotion ? LIVE_SCRUB_FEED[0] : LIVE_SCRUB_FEED[feedIdx];

  return (
    <section
      id="hero"
      className="relative overflow-hidden bg-[#f5f5f7] dark:bg-[#04070F] pt-3 sm:pt-4 pb-12 sm:pb-16 border-b border-slate-900/[0.06] dark:border-white/[0.06]"
    >
      {/* Restrained Navy + Teal Ambient Backdrop (Zero Rainbow Glows) */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div
          className="absolute -top-24 left-1/2 -translate-x-1/2 w-[920px] h-[480px] rounded-full blur-3xl opacity-75"
          style={{
            background:
              "radial-gradient(ellipse at center, rgba(52,232,184,0.14) 0%, rgba(15,23,42,0.12) 55%, transparent 82%)",
          }}
        />
      </div>

      <div className="relative z-10 w-full max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Going Off Grid 3D Glass Hero Stage — CSS 3D Perspective + Floating Depth Cards + Cursor Parallax */}
        <motion.div
          ref={heroStageRef}
          data-hero-media-stage="true"
          onMouseMove={handleStageMouseMove}
          onMouseLeave={handleStageMouseLeave}
          style={reducedMotion ? undefined : { scale: heroScale, y: heroY }}
          className="pavon-hero-fold hero-3d-stage relative w-full max-w-[1180px] mx-auto flex flex-col justify-between rounded-[28px] overflow-hidden border border-white/[0.12] shadow-[0_30px_80px_-18px_rgba(2,6,20,0.78)] px-4 py-5 sm:px-8 sm:py-6 mb-5 bg-[#050A16] will-change-transform"
        >
          {/* Matte Technical Grid + Battle-of-Bots Side Glows */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 hero-spatial-grid opacity-60 [mask-image:radial-gradient(ellipse_78%_72%_at_50%_48%,black_30%,transparent_96%)]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "radial-gradient(ellipse 52% 48% at 50% 42%, rgba(52,232,184,0.14), transparent 68%), radial-gradient(ellipse 36% 42% at 10% 35%, rgba(251,125,149,0.12), transparent 65%), radial-gradient(ellipse 34% 40% at 90% 35%, rgba(242,201,125,0.09), transparent 65%), linear-gradient(160deg, rgba(6,13,28,0.90) 0%, rgba(4,7,15,0.95) 55%, rgba(5,12,24,0.93) 100%)",
            }}
          />

          {/* Cursor-following soft teal reflection across the stage surface (desktop fine pointer) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 hero-3d-cursor-glow z-[1]"
          />

          {/* Translucent 3D Shield Vector Silhouette Behind Headline (Reacts to Cursor Parallax) */}
          <div
            aria-hidden="true"
            className="pointer-events-none hidden xl:flex absolute inset-0 items-center justify-center z-[2]"
          >
            <div className="hero-3d-shield-halo opacity-[0.22]">
              <svg
                viewBox="0 0 240 280"
                className="w-[340px] h-[396px] drop-shadow-[0_0_52px_rgba(52,232,184,0.34)]"
                fill="none"
              >
                <defs>
                  <linearGradient id="heroShieldGlassGrad" x1="120" y1="10" x2="120" y2="270" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#34E8B8" stopOpacity="0.34" />
                    <stop offset="48%" stopColor="#0D9488" stopOpacity="0.09" />
                    <stop offset="100%" stopColor="#34E8B8" stopOpacity="0.02" />
                  </linearGradient>
                  <linearGradient id="heroShieldEdgeGrad" x1="20" y1="20" x2="220" y2="260" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#34E8B8" stopOpacity="0.7" />
                    <stop offset="50%" stopColor="#94A3B8" stopOpacity="0.18" />
                    <stop offset="100%" stopColor="#34E8B8" stopOpacity="0.45" />
                  </linearGradient>
                </defs>
                <path
                  d="M120 12L218 48V122C218 194 175 244 120 266C65 244 22 194 22 122V48L120 12Z"
                  fill="url(#heroShieldGlassGrad)"
                  stroke="url(#heroShieldEdgeGrad)"
                  strokeWidth="1.4"
                />
                <path
                  d="M120 34L198 63V121C198 180 163 221 120 240C77 221 42 180 42 121V63L120 34Z"
                  stroke="#34E8B8"
                  strokeOpacity="0.22"
                  strokeWidth="1"
                  strokeDasharray="4 6"
                />
              </svg>
            </div>
          </div>

          {/* Top Corner Precision Hairline Ticks */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-3.5 left-3.5 w-3.5 h-3.5 border-t border-l border-[#34E8B8]/40 rounded-tl-[2px] z-20"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-3.5 right-3.5 w-3.5 h-3.5 border-t border-r border-[#34E8B8]/40 rounded-tr-[2px] z-20"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-3.5 left-3.5 w-3.5 h-3.5 border-b border-l border-white/20 rounded-bl-[2px] z-20"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-3.5 right-3.5 w-3.5 h-3.5 border-b border-r border-white/20 rounded-br-[2px] z-20"
          />

          {/* Top Command Calibration Strip */}
          <div className="relative z-20 flex flex-wrap lg:flex-nowrap items-center justify-between gap-2 text-[9.5px] sm:text-[10px] font-mono uppercase tracking-[0.12em] text-slate-300 keep-light-ink px-1">
            <span className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 select-none">
              <span className="w-1.5 h-1.5 rounded-full bg-[#34E8B8]" aria-hidden="true" />
              <span className="text-slate-200 font-semibold">PAVON · 6-GATE 837P SCRUBBER</span>
            </span>

            {/* Center Live Scrub Ticker (Strict Navy + Teal + Red/Amber) */}
            <div className="order-3 lg:order-none w-full lg:w-auto flex justify-center">
              <div className="inline-flex flex-wrap items-center justify-center gap-x-2 gap-y-0.5 px-3 py-1 rounded-lg bg-[#040812]/90 border border-white/[0.12] normal-case tracking-normal max-w-full">
                <span className="inline-flex items-center gap-1.5 text-[9.5px] font-mono font-bold uppercase tracking-[0.10em] text-[#34E8B8] shrink-0">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#34E8B8] animate-pulse shrink-0" />
                  LIVE
                </span>
                <span className="h-2.5 w-px bg-white/15 hidden sm:inline-block" aria-hidden="true" />
                <span className="inline-flex items-center gap-1.5 text-[10px] font-mono text-slate-200 tabular-nums">
                  <span className="text-[#FB7D95] font-bold">{activeFeed.code}</span>
                  <span className="text-white/30">→</span>
                  <span className="text-[#34E8B8] font-semibold">{activeFeed.gate}</span>
                  <span className="hidden sm:inline text-white/30">·</span>
                  <span className="hidden sm:inline text-slate-300">{activeFeed.patch}</span>
                  <span className="px-1.5 py-0.5 rounded bg-[#34E8B8]/12 border border-[#34E8B8]/35 text-[#34E8B8] font-bold text-[9.5px] leading-none">
                    {activeFeed.saved}
                  </span>
                </span>
              </div>
            </div>

            <span className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 select-none">
              <Lock className="w-2.5 h-2.5 text-[#34E8B8] shrink-0" />
              <span className="text-slate-200 font-semibold">CMS-0057-F</span>
              <span className="hidden sm:inline text-white/30">·</span>
              <span className="hidden sm:inline text-slate-400">SAFE HARBOR</span>
            </span>
          </div>

          {/* 3D Perspective Plane holding Orbiting Glass Cards + Centered Focal Copy */}
          <div className="hero-3d-plane relative z-10 flex-1 flex flex-col justify-center my-auto">
            {/* Orbiting Glass Denial Cards at Different Z Depths — Desktop Only (xl+) */}
            <div aria-label="Payer Bot Denial Scenarios" className="hidden xl:block">
              {ORBIT_DENIAL_CARDS.map((card) => (
                <div
                  key={card.code}
                  style={card.cssVars}
                  className={`hero-3d-card-wrapper absolute ${card.desktopPos} z-10 hover:z-30`}
                >
                  <OrbitDenialCard card={card} />
                </div>
              ))}
            </div>

            {/* Centered Executive Focal Stack: Eyebrow -> Exact 2-Line Headline -> Subcopy -> CTA */}
            <div className="relative z-20 py-7 sm:py-9 my-auto max-w-[700px] mx-auto text-center">
              <div className="inline-flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3 py-1 rounded-md bg-[#0A1324] border border-white/[0.12] mb-5 eyebrow-mono text-[9.5px] sm:text-[10px] font-semibold text-slate-300 keep-light-ink max-w-full">
                <span className="text-[#FB7D95]">PAYER BOTS DENY</span>
                <span className="text-white/25">/</span>
                <span className="text-[#34E8B8]">PROVIDER BOT DEFENDS</span>
              </div>

              <motion.h1
                initial={reducedMotion ? false : { opacity: 0.92, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                className="hero-title text-[1.95rem] sm:text-[3.05rem] lg:text-[3.6rem] xl:text-[3.85rem] font-extrabold font-display tracking-[-0.035em] leading-[1.06] keep-light-ink"
              >
                <span className="block sm:whitespace-nowrap text-[#F2F6FA] drop-shadow-[0_10px_28px_rgba(2,6,20,0.65)]">
                  Prevent Claim Denials
                </span>
                <span className="block sm:whitespace-nowrap mt-1 text-[#34E8B8] drop-shadow-[0_8px_28px_rgba(52,232,184,0.22)]">
                  Before Adjudication.
                </span>
              </motion.h1>

              <p className="mt-5 text-[14.5px] sm:text-[16px] lg:text-[17px] text-slate-300 font-sans leading-[1.68] text-pretty max-w-[56ch] mx-auto keep-light-ink">
                <strong className="text-white font-semibold">PavON Denial Control Room</strong> helps medical billing teams, clinics, and health systems catch missing authorizations, bundling edits, and coding errors before submission — and turn <span className="font-mono text-[#F2C97D] font-semibold">835</span> denials into{" "}
                <span className="text-[#34E8B8] font-medium">policy-backed appeals</span> with no EHR replacement required.
              </p>

              {/* Clean Primary & Secondary CTAs (Zero Chrome Shimmer — Chrome Reserved for Shield Logo Only) */}
              <motion.div
                initial={reducedMotion ? false : { opacity: 0.92, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: 0.05, ease: [0.22, 1, 0.36, 1] }}
                className="mt-7 flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 max-w-md sm:max-w-none mx-auto"
              >
                <button
                  type="button"
                  onClick={() =>
                    window.dispatchEvent(
                      new CustomEvent("dcr:open-audit-modal", { detail: { source: "Hero Primary CTA" } })
                    )
                  }
                  className="apple-gel-press w-full sm:w-auto px-6 py-3.5 rounded-xl font-mono font-bold text-[12.5px] uppercase tracking-[0.04em] text-[#04070F] bg-[#34E8B8] hover:brightness-105 border border-[#34E8B8]/70 flex items-center justify-center gap-2 transition-all cursor-pointer shadow-[0_12px_30px_-8px_rgba(52,232,184,0.48)]"
                >
                  <FileSpreadsheet className="w-4 h-4 shrink-0" />
                  <span>Request Free 835 Audit</span>
                  <ArrowRight className="w-4 h-4 shrink-0" />
                </button>

                <Link
                  href="/#workspace"
                  className="apple-gel-press w-full sm:w-auto px-6 py-3.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.11] border border-white/[0.16] text-white font-mono font-semibold text-[12.5px] uppercase tracking-[0.04em] flex items-center justify-center gap-2 transition-colors keep-light-ink"
                >
                  <Terminal className="w-4 h-4 text-[#34E8B8] shrink-0" />
                  <span>Open Interactive Sandbox</span>
                </Link>
              </motion.div>

              {/* Mobile / Tablet Compact Denial Card Deck (Zero Overlap, Zero Clipping Below CTA) */}
              <div className="xl:hidden mt-6 grid grid-cols-2 gap-2 sm:gap-2.5 text-left min-w-0">
                {ORBIT_DENIAL_CARDS.map((card) => (
                  <OrbitDenialCard key={card.code} card={card} compact />
                ))}
              </div>
            </div>
          </div>

          {/* Bottom Calibration Proof Bar */}
          <div className="relative z-20 pr-0 sm:pr-20 xl:pr-0 pt-2 border-t border-white/[0.08] flex flex-wrap items-center justify-center gap-x-5 gap-y-1.5 text-[10px] sm:text-[10.5px] font-mono text-slate-400 keep-light-ink">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="w-3 h-3 text-[#34E8B8] shrink-0" />
              <span>FY2027 ICD-10-CM &amp; NCCI Ready</span>
            </span>
            <span className="hidden sm:inline text-white/25" aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1.5">
              <Lock className="w-3 h-3 text-[#34E8B8] shrink-0" />
              <span>Browser Safe Harbor Zero-PHI</span>
            </span>
            <span className="hidden sm:inline text-white/25" aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1.5">
              <Activity className="w-3 h-3 text-[#F2C97D] shrink-0" />
              <span>30-Day Read-Only Pilot</span>
            </span>
          </div>
        </motion.div>

        {/* Interactive 3-Layer 3D Spatial Firewall Centerpiece */}
        <motion.div
          id="firewall-stage"
          initial={{ opacity: 0.94, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          style={reducedMotion ? undefined : { y: firewallParallaxY }}
          transition={{ duration: 0.38, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
          className="mb-3 sm:mb-4 scroll-mt-28"
        >
          <SpatialFirewall3D />
        </motion.div>

        {/* Full-Width Monospace Telemetry Strip */}
        <motion.div
          initial={{ opacity: 0.94, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
          className="w-full max-w-[1180px] mx-auto grid grid-cols-2 lg:grid-cols-4 gap-3"
        >
          {LIVE_TELEMETRY.map((metric) => (
            <div
              key={metric.label}
              className="apple-content-card p-4 sm:px-5 sm:py-4 rounded-2xl flex flex-col justify-between min-w-0"
            >
              <div className="flex items-center gap-1.5 text-[10px] sm:text-[10.5px] font-mono font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-[0.11em] leading-tight">
                <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${metric.dot}`} />
                <span>{metric.label}</span>
              </div>
              <div className={`mt-2.5 font-mono text-base sm:text-xl font-bold leading-snug break-words tabular-nums ${metric.color}`}>
                <AnimatedMetricValue
                  target={metric.value}
                  prefix={metric.prefix}
                  suffix={metric.suffix}
                  decimals={metric.decimals}
                />
              </div>
              <div className="text-[11px] font-sans text-slate-500 dark:text-slate-400 mt-1 leading-snug">
                {metric.sub}
              </div>
            </div>
          ))}
        </motion.div>

        {/* Minimal Trust Strip */}
        <div className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-[11px] font-mono text-slate-500 dark:text-slate-400">
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-teal-600 dark:text-[#34E8B8]" />
            HIPAA Safe Harbor Design · Zero-PHI Mode
          </span>
          <span className="hidden sm:inline text-slate-400 dark:text-slate-700">·</span>
          <span className="inline-flex items-center gap-1.5">
            <Cpu className="w-3.5 h-3.5 text-slate-600 dark:text-slate-300" />
            Built for Billing Companies (BPOs), Clinics &amp; Hospitals
          </span>
          <span className="hidden sm:inline text-slate-400 dark:text-slate-700">·</span>
          <span className="inline-flex items-center gap-1.5">
            <Activity className="w-3.5 h-3.5 text-amber-600 dark:text-[#F2C97D]" />
            Human-in-the-Loop 2FA Governance Gate
          </span>
        </div>
      </div>
    </section>
  );
}
