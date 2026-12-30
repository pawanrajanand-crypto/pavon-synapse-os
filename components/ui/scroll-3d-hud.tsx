"use client";

import React, { useState, useEffect } from "react";
import { motion, useScroll, useSpring } from "framer-motion";
import { Compass, ChevronUp, ChevronDown } from "lucide-react";

interface SectionMarker {
  id: string;
  label: string;
  code: string;
}

const SECTIONS: SectionMarker[] = [
  { id: "hero", label: "Control Deck", code: "01" },
  { id: "rcm-cycle", label: "5-Stage RCM Map", code: "02" },
  { id: "payer-intelligence", label: "Access 270/278", code: "03" },
  { id: "workspace", label: "Live 7-Engine Deck", code: "04" },
  { id: "roi", label: "ROI & Pilot", code: "05" },
  { id: "security", label: "Crypto & Trust", code: "06" },
];

export function DepthScrollRail() {
  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    damping: 38,
    stiffness: 750,
  });

  const [activeSection, setActiveSection] = useState("hero");
  const [scrollDepth, setScrollDepth] = useState(0);
  const [hoveredSection, setHoveredSection] = useState<string | null>(null);
  const [isScrolling, setIsScrolling] = useState(false);
  const [isHoveringRail, setIsHoveringRail] = useState(false);

  useEffect(() => {
    let hideTimer: ReturnType<typeof setTimeout> | null = null;
    let rafId = 0;
    let lastY = typeof window !== "undefined" ? window.scrollY : 0;

    const handleScroll = () => {
      if (rafId) return;
      rafId = requestAnimationFrame(() => {
        rafId = 0;
        const currentY = window.scrollY;
        if (Math.abs(currentY - lastY) < 2) return;
        lastY = currentY;
        setIsScrolling((prev) => (prev ? prev : true));
        if (hideTimer) clearTimeout(hideTimer);
        hideTimer = setTimeout(() => {
          setIsScrolling(false);
        }, 1050);
      });
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", handleScroll);
      if (rafId) cancelAnimationFrame(rafId);
      if (hideTimer) clearTimeout(hideTimer);
    };
  }, []);

  useEffect(() => {
    // Cache section positions on mount & resize (zero forced reflow per scroll pixel!)
    let positions: { id: string; top: number }[] = [];
    let rafId = 0;

    const measure = () => {
      positions = SECTIONS.map((s) => {
        const el = document.getElementById(s.id);
        return { id: s.id, top: el ? el.offsetTop : Infinity };
      });
    };

    const update = () => {
      rafId = 0;
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const pct = Math.min(100, Math.max(0, Math.round((window.scrollY / maxScroll) * 100)));
      setScrollDepth((prev) => (prev === pct ? prev : pct));

      const scrollPos = window.scrollY + window.innerHeight * 0.35;
      let nextActive = SECTIONS[0].id;
      for (let i = positions.length - 1; i >= 0; i--) {
        if (positions[i].top <= scrollPos) {
          nextActive = positions[i].id;
          break;
        }
      }
      setActiveSection((prev) => (prev === nextActive ? prev : nextActive));
    };

    const onScroll = () => {
      if (!rafId) rafId = requestAnimationFrame(update);
    };

    measure();
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", measure, { passive: true });
    const recheck = setTimeout(measure, 800);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", measure);
      if (rafId) cancelAnimationFrame(rafId);
      clearTimeout(recheck);
    };
  }, []);

  const isRailVisible = isScrolling || isHoveringRail;

  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const stepLayer = (delta: number) => {
    const idx = Math.max(0, SECTIONS.findIndex((s) => s.id === activeSection));
    const nextIdx = Math.min(SECTIONS.length - 1, Math.max(0, idx + delta));
    if (nextIdx === 0 && delta < 0) {
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    scrollTo(SECTIONS[nextIdx].id);
  };

  const scrollToTop = () => stepLayer(-1);

  const scrollToBottom = () => stepLayer(1);

  return (
    <>
    <aside
      aria-label="3D Depth Scroll Rail"
      aria-hidden={!isRailVisible}
      onMouseEnter={() => setIsHoveringRail(true)}
      onMouseLeave={() => setIsHoveringRail(false)}
      className={`fixed right-3 top-[102px] z-30 hidden xl:flex flex-col items-center select-none ${
        isRailVisible ? "pointer-events-auto" : "pointer-events-none"
      }`}
      style={{
        perspective: "1000px",
      }}
    >
      {/* Scroll-Triggered Glassmorphic HUD Capsule (Hidden at Rest; Appears Only While Scrolling Up/Down) */}
      <motion.div
        initial={{ opacity: 0, x: 28 }}
        animate={{
          opacity: isRailVisible ? 1 : 0,
          x: isRailVisible ? 0 : 28,
        }}
        transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
        whileHover={{ scale: 1.03 }}
        className="liquid-glass-regular apple-optical-lens relative px-1 py-2 rounded-full flex flex-col items-center gap-1.5"
        style={{
          transformStyle: "preserve-3d",
        }}
      >
        {/* Top 3D Quick Scroll To Top Button */}
        <button
          type="button"
          onClick={scrollToTop}
          title="Return to Control Deck"
          className="p-1 rounded-lg text-slate-400 hover:text-[#35E8FF] hover:bg-[#101D33] transition-colors"
        >
          <ChevronUp className="w-3.5 h-3.5" />
        </button>

        {/* 3D Depth Gauge Telemetry */}
        <div className="flex flex-col items-center text-center py-1 border-b border-[#1E293B] w-full">
          <Compass className="w-3.5 h-3.5 text-[#35E8FF] animate-spin [animation-duration:18s]" />
          <span className="text-[9px] font-mono font-bold text-white tabular-nums mt-0.5">
            {scrollDepth}%
          </span>
          <span className="text-[8px] font-mono font-semibold text-cyan-100/80 uppercase tracking-[0.12em]">
            DEPTH
          </span>
        </div>

        {/* Section Navigation Pips with 3D Elevation */}
        <div className="flex flex-col items-center gap-2 py-2 relative">
          {/* Continuous Glowing Progress Track in Background */}
          <div className="absolute top-2 bottom-2 w-[2px] bg-[#101A2C] rounded-full overflow-hidden">
            <motion.div
              style={{
                scaleY: smoothProgress,
                transformOrigin: "top",
              }}
              className="w-full h-full bg-gradient-to-b from-[#35E8FF] via-[#20D9B7] to-[#35E8FF] shadow-[0_0_8px_#35E8FF]"
            />
          </div>

          {SECTIONS.map((sec) => {
            const isActive = activeSection === sec.id;
            const isHovered = hoveredSection === sec.id;

            return (
              <div
                key={sec.id}
                className="relative flex items-center justify-center group"
                onMouseEnter={() => setHoveredSection(sec.id)}
                onMouseLeave={() => setHoveredSection(null)}
              >
                {/* 3D Pip Button */}
                <button
                  type="button"
                  onClick={() => scrollTo(sec.id)}
                  aria-label={`Jump to ${sec.label}`}
                  className="relative z-10 w-6 h-6 rounded-full flex items-center justify-center transition-transform hover:scale-125"
                  style={{
                    transform: isActive ? "translateZ(15px)" : "translateZ(0px)",
                  }}
                >
                  {/* Outer Active Glowing Halo */}
                  {isActive && (
                    <motion.div
                      layoutId="activeHudGlow"
                      className="absolute inset-0 rounded-full border border-white/85 bg-white/20 shadow-[0_0_14px_rgba(255,255,255,0.65)]"
                      transition={{ type: "spring", stiffness: 350, damping: 28 }}
                    />
                  )}

                  {/* Pip Inner Dot */}
                  <span
                    className={`rounded-full transition-all duration-300 ${
                      isActive
                        ? "w-2.5 h-2.5 bg-[#F3FAFF] shadow-[0_0_8px_#35E8FF]"
                        : isHovered
                        ? "w-2 h-2 bg-[#35E8FF]"
                        : "w-1.5 h-1.5 bg-slate-600 group-hover:bg-slate-400"
                    }`}
                  />
                </button>

                {/* 3D Floating Flyout Label on Left (Shown on Hover to Avoid Overlapping Content at 1440px) */}
                {isHovered && (
                  <motion.div
                    initial={{ opacity: 0, x: 10, scale: 0.9 }}
                    animate={{ opacity: 1, x: 0, scale: 1 }}
                    exit={{ opacity: 0, x: 10 }}
                    transition={{ duration: 0.15 }}
                    className={`absolute right-9 px-2 py-0.5 rounded-lg border text-[10px] font-mono whitespace-nowrap shadow-xl pointer-events-none ${
                      isActive
                        ? "bg-[#0B1528] border-white/75 text-white font-bold shadow-[0_0_16px_rgba(255,255,255,0.28)]"
                        : "bg-[#070D1A]/95 border-[#1E293B] text-slate-300"
                    }`}
                    style={{
                      transform: "translateZ(25px)",
                    }}
                  >
                    <span className="text-[#35E8FF] font-bold mr-1.5">
                      {sec.code}
                    </span>
                    <span>{sec.label}</span>
                  </motion.div>
                )}
              </div>
            );
          })}
        </div>

        {/* Bottom 3D Quick Scroll To Next Layer Button */}
        <button
          type="button"
          onClick={scrollToBottom}
          title="Next Deck Layer"
          className="p-1.5 rounded-lg text-slate-400 hover:text-[#20D9B7] hover:bg-[#101D33] transition-colors cursor-pointer"
        >
          <ChevronDown className="w-3.5 h-3.5" />
        </button>
      </motion.div>
    </aside>

    {/* Touch-Friendly Mobile / Tablet Floating Layer Stepper (Bottom-Left, Auto-Hides at Rest, Clear of Bot) */}
    <div
      aria-label="Touch Layer Navigator"
      aria-hidden={!isScrolling}
      className={`fixed left-2.5 bottom-3 z-30 xl:hidden select-none max-sm:scale-[0.88] max-sm:origin-bottom-left ${
        isScrolling ? "pointer-events-auto" : "pointer-events-none"
      }`}
    >
      <motion.div
        initial={{ opacity: 0, y: 18, scale: 0.94 }}
        animate={{
          opacity: isScrolling ? 1 : 0,
          y: isScrolling ? 0 : 18,
          scale: isScrolling ? 1 : 0.94,
        }}
        transition={{ type: "spring", stiffness: 360, damping: 28 }}
        className="bg-white/94 dark:bg-[#070E1C]/94 backdrop-blur-xl border border-slate-900/15 dark:border-white/25 rounded-full px-1.5 py-1 flex items-center gap-1 shadow-[0_12px_30px_-6px_rgba(0,0,0,0.55)]"
      >
        <button
          type="button"
          onClick={scrollToTop}
          aria-label="Previous card layer"
          className="w-9 h-9 rounded-full flex items-center justify-center text-slate-700 dark:text-slate-200 hover:bg-white/20 active:scale-90 transition-transform cursor-pointer"
        >
          <ChevronUp className="w-4 h-4" />
        </button>
        <span className="px-1.5 font-mono text-[10px] font-bold text-slate-900 dark:text-white tabular-nums whitespace-nowrap">
          {SECTIONS.find((s) => s.id === activeSection)?.code ?? "01"}/06
        </span>
        <button
          type="button"
          onClick={scrollToBottom}
          aria-label="Next card layer"
          className="w-9 h-9 rounded-full flex items-center justify-center text-slate-700 dark:text-slate-200 hover:bg-white/20 active:scale-90 transition-transform cursor-pointer"
        >
          <ChevronDown className="w-4 h-4" />
        </button>
      </motion.div>
    </div>
    </>
  );
}

export { DepthScrollRail as Scroll3DHud };
