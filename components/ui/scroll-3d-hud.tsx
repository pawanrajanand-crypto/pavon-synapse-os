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
  { id: "platform", label: "6-Gate Engine", code: "02" },
  { id: "workspace", label: "Live 835/837 Sandbox", code: "03" },
  { id: "roi", label: "Leakage & ROI", code: "04" },
  { id: "security", label: "Trust & Interop", code: "05" },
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

  useEffect(() => {
    const unsubscribe = scrollYProgress.on("change", (latest) => {
      setScrollDepth(Math.round(latest * 100));

      // Calculate active section based on scroll position
      const scrollPos = window.scrollY + window.innerHeight * 0.35;
      for (let i = SECTIONS.length - 1; i >= 0; i--) {
        const el = document.getElementById(SECTIONS[i].id);
        if (el && el.offsetTop <= scrollPos) {
          setActiveSection(SECTIONS[i].id);
          break;
        }
      }
    });

    return () => unsubscribe();
  }, [scrollYProgress]);

  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const scrollToBottom = () => {
    window.scrollTo({ top: document.body.scrollHeight, behavior: "smooth" });
  };

  return (
    <aside
      aria-label="3D Depth Scroll Rail"
      className="fixed right-4 top-1/2 -translate-y-1/2 z-40 hidden xl:flex flex-col items-center pointer-events-auto select-none"
      style={{
        perspective: "1000px",
      }}
    >
      {/* 3D Glassmorphic HUD Capsule tilted in spatial perspective */}
      <motion.div
        initial={{ opacity: 0, x: 25, rotateY: -15 }}
        animate={{ opacity: 1, x: 0, rotateY: -10 }}
        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        whileHover={{ rotateY: 0, scale: 1.02 }}
        className="liquid-glass-elevated relative hover:border-cyan-300/50 p-2.5 rounded-2xl flex flex-col items-center gap-2 transition-all"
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
                      className="absolute inset-0 rounded-full border border-[#20D9B7] bg-[#20D9B7]/20 shadow-[0_0_12px_#20D9B7]"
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
                        ? "bg-[#0B1528] border-[#20D9B7]/60 text-white font-bold shadow-[0_0_14px_rgba(32,217,183,0.3)]"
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

        {/* Bottom 3D Quick Scroll To Bottom Button */}
        <button
          type="button"
          onClick={scrollToBottom}
          title="Jump to Final Conversion"
          className="p-1 rounded-lg text-slate-400 hover:text-[#20D9B7] hover:bg-[#101D33] transition-colors"
        >
          <ChevronDown className="w-3.5 h-3.5" />
        </button>
      </motion.div>
    </aside>
  );
}

export { DepthScrollRail as Scroll3DHud };
