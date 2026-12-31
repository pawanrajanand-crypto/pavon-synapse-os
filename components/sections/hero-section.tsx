"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  motion,
  AnimatePresence,
  useScroll,
  useTransform,
  useMotionValue,
  useMotionTemplate,
} from "framer-motion";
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
  Sparkles,
  Lock,
  KeyRound,
} from "lucide-react";

const CIPHER_CHARS =
  "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*()_+~`|}{[]:;?><,./-=";

const CRYPTO_RCM_TOKENS = [
  "AES256",
  "GCM",
  "45CFR",
  "HKDF",
  "HMAC",
  "TLS13",
  "837P",
  "REF*G1",
  "X12",
  "0x9F",
  "SAFE",
  "PHI0",
] as const;

const HERO_CIPHER_KEYS = [
  "AES-256-GCM",
  "SAFE-HARBOR-45CFR",
  "HKDF-SHA256",
  "ZERO-RETENTION",
] as const;

const HERO_CIPHER_LENGTH = 9000;

// Hydration-safe deterministic matrix seed (never calls Math.random during SSR/initial render)
const INITIAL_HERO_CIPHER = (() => {
  let out = "";
  const charLen = CIPHER_CHARS.length;
  for (let i = 0; i < HERO_CIPHER_LENGTH; i++) {
    if (i > 0 && i % 43 === 0) {
      out += CRYPTO_RCM_TOKENS[(i / 43) % CRYPTO_RCM_TOKENS.length];
    } else {
      out += CIPHER_CHARS[(i * 37 + 13) % charLen];
    }
  }
  return out;
})();

function generateHeroCipherMatrix(length: number): string {
  let result = "";
  const charLen = CIPHER_CHARS.length;
  for (let i = 0; i < length; i++) {
    if (i > 0 && i % 57 === 0) {
      result += CRYPTO_RCM_TOKENS[Math.floor(Math.random() * CRYPTO_RCM_TOKENS.length)];
    } else {
      result += CIPHER_CHARS.charAt(Math.floor(Math.random() * charLen));
    }
  }
  return result;
}

const HERO_KINETIC_PHRASES = [
  {
    headline: "Before Adjudication.",
    gradient: "from-[#38BDF8] via-[#34F5C5] to-[#C084FC]",
    gate: "G2 · 278 AUTH",
    patch: "REF*G1 Auto-Attached",
    saved: "+$1,420",
  },
  {
    headline: "At First-Pass Intake.",
    gradient: "from-[#34F5C5] via-[#67E3F9] to-[#FDE047]",
    gate: "G3 · 271 ELIGIBILITY",
    patch: "Hidden Secondary Caught",
    saved: "+$3,450",
  },
  {
    headline: "Against Payer Bots.",
    gradient: "from-[#67E3F9] via-[#A78BFA] to-[#FB7185]",
    gate: "G5 · NCCI EDIT",
    patch: "Modifier XS Appended",
    saved: "+$2,140",
  },
  {
    headline: "Across Every 837P.",
    gradient: "from-[#34F5C5] via-[#38BDF8] to-[#818CF8]",
    gate: "G4 · LCD NECESSITY",
    patch: "PWK M17.11 Synced",
    saved: "+$6,840",
  },
] as const;

const LIVE_TELEMETRY = [
  {
    label: "Sandbox Clean Rate",
    value: 98.4,
    suffix: "%",
    decimals: 1,
    color: "text-emerald-700 dark:text-[#34F5C5]",
    dot: "bg-[#34F5C5]",
    sub: "Simulated · synthetic claims",
  },
  {
    label: "Causal Inference",
    prefix: "<",
    value: 140,
    suffix: "ms",
    decimals: 0,
    color: "text-sky-700 dark:text-[#38BDF8]",
    dot: "bg-[#38BDF8]",
    sub: "Sandbox design target",
  },
  {
    label: "Modeled Analyst Yield",
    value: 3.8,
    suffix: "× Yield",
    decimals: 1,
    color: "text-violet-700 dark:text-[#A78BFA]",
    dot: "bg-[#A78BFA]",
    sub: "Modeled · not a customer result",
  },
  {
    label: "Denial Intelligence",
    value: 100,
    suffix: " CARC · 45 RARC",
    decimals: 0,
    color: "text-sky-800 dark:text-[#7DD3FC]",
    dot: "bg-[#38BDF8]",
    sub: "PLB · 277CA · Prompt-Pay",
  },
];

const HeroHiddenCipher = React.memo(function HeroHiddenCipher({
  active,
  maskStyle,
}: {
  active: boolean;
  maskStyle: ReturnType<typeof useMotionTemplate>;
}) {
  const [matrix, setMatrix] = useState(INITIAL_HERO_CIPHER);

  useEffect(() => {
    if (!active) return;
    const timer = setInterval(() => {
      setMatrix(generateHeroCipherMatrix(HERO_CIPHER_LENGTH));
    }, 340);
    return () => clearInterval(timer);
  }, [active]);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none hidden md:block absolute inset-3.5 rounded-[22px] overflow-hidden opacity-0 group-hover/herostage:opacity-100 transition-opacity duration-300 z-[4]"
      style={{
        maskImage:
          "radial-gradient(ellipse 52% 56% at 50% 50%, transparent 0%, transparent 56%, rgba(0,0,0,0.45) 78%, black 100%)",
        WebkitMaskImage:
          "radial-gradient(ellipse 52% 56% at 50% 50%, transparent 0%, transparent 56%, rgba(0,0,0,0.45) 78%, black 100%)",
      }}
    >
      <motion.div
        className="absolute inset-0 bg-gradient-to-br from-[#35E8FF]/14 via-[#38BDF8]/10 to-white/10"
        style={{ maskImage: maskStyle, WebkitMaskImage: maskStyle }}
      />
      <motion.div
        className="absolute inset-0"
        style={{ maskImage: maskStyle, WebkitMaskImage: maskStyle }}
      >
        <p className="absolute inset-0 text-[10.5px] leading-[1.38] break-all font-mono font-medium text-[#7DD3FC]/42 select-none keep-light-ink">
          {matrix}
        </p>
      </motion.div>
    </div>
  );
});

export function HeroSection() {
  const { reducedMotion } = useAccessibility();
  const [phraseIdx, setPhraseIdx] = useState(0);
  const [cipherKeyIdx, setCipherKeyIdx] = useState(0);
  const [isHoveringHero, setIsHoveringHero] = useState(false);
  const [isHeroVisible, setIsHeroVisible] = useState(true);
  const heroStageRef = useRef<HTMLDivElement>(null);

  const cursorX = useMotionValue(-400);
  const cursorY = useMotionValue(-400);
  const hiddenCipherLensMask = useMotionTemplate`radial-gradient(230px at ${cursorX}px ${cursorY}px, white, transparent 78%)`;

  const { scrollYProgress } = useScroll({
    target: heroStageRef,
    offset: ["start start", "end start"],
  });
  const heroScale = useTransform(scrollYProgress, [0, 1], [1, 0.965]);
  const heroY = useTransform(scrollYProgress, [0, 1], [0, 26]);
  const firewallParallaxY = useTransform(scrollYProgress, [0, 0.85], [14, -8]);

  // Pause Hero timers when scrolled off-screen so zero JS runs during deep page scrolling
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
    const phraseTimer = setInterval(() => {
      setPhraseIdx((prev) => (prev + 1) % HERO_KINETIC_PHRASES.length);
    }, 3200);
    const keyTimer = setInterval(() => {
      setCipherKeyIdx((prev) => (prev + 1) % HERO_CIPHER_KEYS.length);
    }, 3200);
    return () => {
      clearInterval(phraseTimer);
      clearInterval(keyTimer);
    };
  }, [reducedMotion, isHeroVisible]);

  const activePhrase = reducedMotion ? HERO_KINETIC_PHRASES[0] : HERO_KINETIC_PHRASES[phraseIdx];
  const activeCipherKey = reducedMotion ? HERO_CIPHER_KEYS[0] : HERO_CIPHER_KEYS[cipherKeyIdx];

  const handleStageMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (reducedMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const localX = e.clientX - rect.left;
    const localY = e.clientY - rect.top;
    cursorX.set(localX);
    cursorY.set(localY);
    const px = (localX / rect.width) * 100;
    const py = (localY / rect.height) * 100;
    e.currentTarget.style.setProperty("--hero-mx", `${px.toFixed(1)}%`);
    e.currentTarget.style.setProperty("--hero-my", `${py.toFixed(1)}%`);
  };

  return (
    <section
      id="hero"
      className="relative overflow-hidden bg-[#f5f5f7] dark:bg-[#050816] pt-3 sm:pt-4 pb-12 sm:pb-16 border-b border-slate-900/[0.06] dark:border-white/[0.06]"
    >
      {/* Eye-Catching Main-Subject Page Aura Spotlight */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div
          className="animate-liquid-orb absolute -top-24 left-1/2 -translate-x-1/2 w-[920px] h-[520px] rounded-full blur-3xl opacity-85"
          style={{
            background:
              "radial-gradient(ellipse at center, rgba(255,255,255,0.20) 0%, rgba(56,189,248,0.22) 45%, rgba(148,163,184,0.14) 72%, transparent 88%)",
          }}
        />
      </div>

      <div className="relative z-10 w-full max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Option 3 Refined: Calm Clear-Glass Hero at Rest + Hidden Outer-Margin Cryptographic Cursor Reveal + Integrated Top Live Scrub Bar */}
        <motion.div
          ref={heroStageRef}
          data-hero-media-stage="true"
          onMouseEnter={() => {
            if (!reducedMotion) setIsHoveringHero(true);
          }}
          onMouseLeave={() => setIsHoveringHero(false)}
          onMouseMove={handleStageMouseMove}
          style={reducedMotion ? undefined : { scale: heroScale, y: heroY }}
          className="liquid-glass-clear pavon-hero-fold group/herostage relative w-full max-w-[1160px] mx-auto flex flex-col justify-between rounded-[32px] overflow-hidden shadow-[0_32px_84px_-16px_rgba(3,10,28,0.65)] px-4 py-5 sm:px-10 sm:py-7 mb-4 bg-[#060C22]/78 will-change-transform"
        >
          {/* Optical Horizon Hairline Rim Light (Glossy White Specular Lining) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-10 top-0 h-[1.5px] bg-gradient-to-r from-transparent via-white/95 via-50% to-transparent z-20"
          />

          {/* Whisper-Thin Precision Corner Ticks (Quiet at Rest, Soft Cyan Accent on Hover) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-3.5 left-3.5 w-3.5 h-3.5 border-t border-l border-white/25 group-hover/herostage:border-[#35E8FF]/60 rounded-tl-[3px] transition-colors duration-500 z-20"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-3.5 right-3.5 w-3.5 h-3.5 border-t border-r border-white/25 group-hover/herostage:border-[#35E8FF]/60 rounded-tr-[3px] transition-colors duration-500 z-20"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-3.5 left-3.5 w-3.5 h-3.5 border-b border-l border-white/20 group-hover/herostage:border-white/50 rounded-bl-[3px] transition-colors duration-500 z-20"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-3.5 right-3.5 w-3.5 h-3.5 border-b border-r border-white/20 group-hover/herostage:border-white/50 rounded-br-[3px] transition-colors duration-500 z-20"
          />

          {/* Soft Optical Bokeh Media + Crisp Architectural Dot Grid + Cursor Spotlight + Mesh Glow */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-cover bg-center scale-115 blur-xl opacity-45 saturate-150"
            style={{
              backgroundImage: "url('/images/Healthcare Denial Management AI Dashboard.png')",
            }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 hero-spatial-grid opacity-80 [mask-image:radial-gradient(ellipse_78%_68%_at_50%_46%,black_30%,transparent_95%)]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 hero-mouse-spotlight opacity-0 group-hover/herostage:opacity-100"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "radial-gradient(ellipse 68% 58% at 50% 16%, rgba(56,189,248,0.32), transparent 62%), radial-gradient(ellipse 56% 52% at 18% 80%, rgba(255,255,255,0.14), transparent 62%), radial-gradient(ellipse 58% 54% at 86% 74%, rgba(168,85,247,0.26), transparent 62%), linear-gradient(145deg, rgba(6,13,36,0.68) 0%, rgba(7,24,46,0.50) 50%, rgba(8,14,34,0.74) 100%)",
            }}
          />
          {/* Localized Dark Dimming Scrim Guaranteeing High-Contrast Foreground Legibility */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-black/25" />

          {/* Isolated Hidden Cryptographic Watermark — ONLY scrambles while hovering Hero (0 idle re-renders!) */}
          {!reducedMotion && (
            <HeroHiddenCipher
              active={isHoveringHero && isHeroVisible}
              maskStyle={hiddenCipherLensMask}
            />
          )}

          {/* Unified Top Calibration Bar: 6-GATE X12 (Left) — Integrated Live Scrub + Trust Spec (Center) — CMS-0057-F · PHI ENCRYPTED (Right) */}
          <div className="relative z-10 flex flex-wrap lg:flex-nowrap items-center justify-between gap-2.5 text-[9.5px] sm:text-[10px] font-mono uppercase tracking-[0.12em] text-white/65 keep-light-ink px-1">
            {/* Left Anchor */}
            <span className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 keep-light-ink select-none">
              <span className="w-1.5 h-1.5 rounded-full bg-[#34F5C5] animate-pulse" aria-hidden="true" />
              PAVON · 6-GATE 837P SCRUBBER
            </span>

            {/* Subtle Left Hairline */}
            <span
              className="hidden xl:inline-block h-px flex-1 min-w-[20px] bg-gradient-to-r from-white/15 to-white/25"
              aria-hidden="true"
            />

            {/* Center Integrated Live Scrub + Trust Spec Inline Capsule */}
            <div className="order-3 lg:order-none w-full lg:w-auto flex justify-center">
              <div className="inline-flex flex-wrap items-center justify-center gap-x-2 gap-y-0.5 px-3 py-1 rounded-full bg-[#070E22]/72 border border-white/15 shadow-[0_4px_16px_rgba(3,10,28,0.4),inset_0_1px_0_rgba(255,255,255,0.18)] normal-case tracking-normal max-w-full">
                <span className="inline-flex items-center gap-1.5 text-[9.5px] font-mono font-bold uppercase tracking-[0.11em] text-[#34F5C5] keep-light-ink shrink-0">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#34F5C5] animate-pulse shrink-0" />
                  LIVE SCRUB
                </span>
                <span className="h-2.5 w-px bg-white/20 hidden sm:inline-block" aria-hidden="true" />
                <AnimatePresence mode="wait">
                  <motion.span
                    key={activePhrase.gate}
                    initial={reducedMotion ? false : { opacity: 0, y: 4, filter: "blur(3px)" }}
                    animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                    exit={reducedMotion ? undefined : { opacity: 0, y: -4, filter: "blur(3px)" }}
                    transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                    className="inline-flex items-center gap-1.5 text-[10px] font-mono text-slate-200 keep-light-ink"
                  >
                    <span className="text-[#7DD3FC] font-semibold keep-light-ink">
                      {activePhrase.gate}
                    </span>
                    <span className="text-white/40 hidden sm:inline keep-light-ink">·</span>
                    <span className="hidden sm:inline keep-light-ink">{activePhrase.patch}</span>
                    <span className="px-1.5 py-0.5 rounded-full bg-white/14 border border-white/[0.14] text-white font-bold text-[9.5px] leading-none keep-light-ink">
                      {activePhrase.saved}
                    </span>
                  </motion.span>
                </AnimatePresence>
                <span className="h-2.5 w-px bg-white/20 hidden sm:inline-block" aria-hidden="true" />
                <Link
                  href="/security"
                  className="inline-flex items-center gap-1 text-[10px] font-mono font-semibold text-[#7DD3FC] hover:text-white keep-light-ink transition-colors whitespace-nowrap"
                >
                  <ShieldCheck className="w-2.5 h-2.5 shrink-0" />
                  <span>Trust Spec</span>
                </Link>
              </div>
            </div>

            {/* Subtle Right Hairline */}
            <span
              className="hidden xl:inline-block h-px flex-1 min-w-[20px] bg-gradient-to-r from-white/25 to-white/15"
              aria-hidden="true"
            />

            {/* Right Anchor */}
            <span className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 keep-light-ink select-none">
              <Lock className="w-2.5 h-2.5 text-[#35E8FF] shrink-0" />
              <span className="text-white/85 font-semibold keep-light-ink">CMS-0057-F</span>
              <span className="hidden sm:inline text-white/40 keep-light-ink">·</span>
              <span className="hidden sm:inline text-[#7DD3FC] keep-light-ink">{activeCipherKey}</span>
            </span>
          </div>

          {/* Center Executive Hero Stage (Symmetrically Centered with Generous Breathing Room) */}
          <div className="relative z-10 py-6 sm:py-8 my-auto">
            {/* Flagship Display Headline (Crisp First-Frame Entry — Zero Dim Flash) */}
            <motion.div
              initial={reducedMotion ? false : { opacity: 0.9, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              className="text-center max-w-5xl mx-auto mb-8 sm:mb-9"
            >
              <h1 className="hero-title text-[2.15rem] sm:text-[3.35rem] lg:text-[4.65rem] font-extrabold font-display tracking-[-0.035em] leading-[1.05] max-w-5xl mx-auto">
                <span className="block bg-gradient-to-b from-white via-[#F0F7FF] to-[#BAE6FD] bg-clip-text text-transparent keep-light-ink drop-shadow-[0_6px_28px_rgba(56,189,248,0.20)]">
                  Prevent Claim Denials
                </span>
                <span className="mt-1 sm:mt-1.5 flex justify-center overflow-hidden min-h-[1.18em]">
                  <AnimatePresence initial={false} mode="wait">
                    <motion.span
                      key={activePhrase.headline}
                      initial={
                        reducedMotion
                          ? false
                          : { opacity: 0.55, y: 14, filter: "blur(3px)", scale: 0.99 }
                      }
                      animate={{ opacity: 1, y: 0, filter: "blur(0px)", scale: 1 }}
                      exit={
                        reducedMotion
                          ? undefined
                          : { opacity: 0, y: -12, filter: "blur(3px)", scale: 0.99 }
                      }
                      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                      className={`inline-block sm:whitespace-nowrap bg-gradient-to-r ${activePhrase.gradient} hero-kinetic-gradient bg-clip-text text-transparent keep-light-ink drop-shadow-[0_8px_32px_rgba(255,255,255,0.22)] pb-1`}
                    >
                      {activePhrase.headline}
                    </motion.span>
                  </AnimatePresence>
                </span>
              </h1>

              <p className="mt-5 sm:mt-6 text-[14.5px] sm:text-[16.5px] lg:text-[18.5px] media-ink-muted font-sans leading-[1.7] text-pretty max-w-[63ch] mx-auto">
                <strong className="media-ink-white font-semibold">PavON Denial Control Room</strong> helps medical billing teams, clinics, and health systems catch missing authorizations, bundling edits, and coding errors before submission — and turn 835 denials into{" "}
                <span className="text-[#7DD3FC] font-medium keep-light-ink">
                  policy-backed appeals
                </span>{" "}
                with{" "}
                <span className="text-[#BAE6FD] font-semibold keep-light-ink">
                  no EHR replacement required.
                </span>
              </p>
            </motion.div>

            {/* Bubbly Out-Push CTA Pair: 1 Vibrant Primary Bubble CTA + 1 Clear Glass Bubble CTA */}
            <motion.div
              initial={reducedMotion ? false : { opacity: 0.9, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: 0.06, ease: [0.22, 1, 0.36, 1] }}
              className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3.5 max-w-md sm:max-w-none mx-auto"
            >
              <button
                type="button"
                data-liquid-tactile="true"
                onClick={() =>
                  window.dispatchEvent(
                    new CustomEvent("dcr:open-audit-modal", { detail: { source: "Hero Primary CTA" } })
                  )
                }
                className="tab-bubble-outpush tab-bubble-active saas-cta-shimmer w-full sm:w-auto px-7 py-3.5 rounded-full font-mono font-bold text-sm text-[#050816] bg-gradient-to-r from-[#34F5C5] via-[#38BDF8] to-[#7DD3FC] hover:brightness-105 border border-white/[0.16] flex items-center justify-center gap-2 transition-all cursor-pointer"
              >
                <FileSpreadsheet className="w-4 h-4 shrink-0 relative z-10" />
                <span className="relative z-10">Request Free 835 Leakage Audit</span>
                <ArrowRight className="w-4 h-4 shrink-0 relative z-10" />
              </button>

              <Link
                href="/#workspace"
                data-liquid-tactile="true"
                className="tab-bubble-outpush liquid-glass-clear w-full sm:w-auto px-6 py-3.5 rounded-full media-ink-white font-semibold text-sm flex items-center justify-center gap-2"
              >
                <Terminal className="w-4 h-4 media-ink-white shrink-0 relative z-10" />
                <span className="relative z-10">Open Interactive Sandbox</span>
              </Link>
            </motion.div>
          </div>

          {/* Clean Bottom Executive Micro-Proof Footer Strip (Symmetrical Anchor Inside Hero Card, Mobile Right-Cleared From Bot) */}
          <motion.div
            initial={reducedMotion ? false : { opacity: 0.9 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.35, delay: 0.1 }}
            className="relative z-10 pr-20 sm:pr-0 pb-0.5 flex flex-wrap items-center justify-start sm:justify-center gap-x-5 gap-y-1.5 text-[10.5px] sm:text-[11px] font-mono media-ink-muted"
          >
            <span className="inline-flex items-center gap-1.5 media-ink-muted">
              <Sparkles className="w-3 h-3 text-[#34F5C5] shrink-0" />
              <span>FY2026 ICD-10-CM &amp; NCCI Ready</span>
            </span>
            <span className="text-white/35 keep-light-ink hidden sm:inline" aria-hidden="true">•</span>
            <span className="inline-flex items-center gap-1.5 media-ink-muted">
              <ShieldCheck className="w-3 h-3 text-[#7DD3FC] shrink-0" />
              <span>Browser Safe Harbor Zero-PHI</span>
            </span>
            <span className="text-white/35 keep-light-ink hidden sm:inline" aria-hidden="true">•</span>
            <span className="inline-flex items-center gap-1.5 media-ink-muted">
              <KeyRound className="w-3 h-3 text-[#35E8FF] shrink-0" />
              <span>Live CMS NPPES &amp; LCD Lookup</span>
            </span>
            <span className="text-white/35 keep-light-ink hidden md:inline" aria-hidden="true">•</span>
            <span className="hidden md:inline-flex items-center gap-1.5 media-ink-muted">
              <Activity className="w-3 h-3 text-[#C4B5FD] shrink-0" />
              <span>30-Day Read-Only Pilot</span>
            </span>
          </motion.div>
        </motion.div>

        {/* Clean Non-Glass Content Layer: Interactive 3-Layer 3D Spatial Firewall Centerpiece */}
        <motion.div
          id="firewall-stage"
          initial={{ opacity: 0.92, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          style={reducedMotion ? undefined : { y: firewallParallaxY }}
          transition={{ duration: 0.38, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
          className="mb-3 sm:mb-4 scroll-mt-28"
        >
          <SpatialFirewall3D />
        </motion.div>

        {/* Full-Width Content-Layer Bento Telemetry Strip (Solid Elevated Surface — Zero Glass) */}
        <motion.div
          initial={{ opacity: 0.92, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
          className="w-full max-w-[1160px] mx-auto grid grid-cols-2 lg:grid-cols-4 gap-3"
        >
          {LIVE_TELEMETRY.map((metric) => (
            <div
              key={metric.label}
              className="apple-content-card p-4 sm:px-5 sm:py-4 rounded-[24px] flex flex-col justify-between min-w-0"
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
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-[#34F5C5]" />
            HIPAA Safe Harbor Design · Zero-PHI Mode
          </span>
          <span className="hidden sm:inline text-slate-400 dark:text-slate-700">·</span>
          <span className="inline-flex items-center gap-1.5">
            <Cpu className="w-3.5 h-3.5 text-sky-600 dark:text-[#38BDF8]" />
            Built for Billing Companies (BPOs), Clinics &amp; Hospitals
          </span>
          <span className="hidden sm:inline text-slate-400 dark:text-slate-700">·</span>
          <span className="inline-flex items-center gap-1.5">
            <Activity className="w-3.5 h-3.5 text-violet-600 dark:text-[#A78BFA]" />
            Human-in-the-Loop 2FA Governance Gate
          </span>
        </div>
      </div>
    </section>
  );
}
