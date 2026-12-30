"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { useAccessibility } from "@/components/context/accessibility-context";

interface LayeredDeckSectionProps {
  children: React.ReactNode;
  layerNumber: string;
  layerLabel: string;
  anchorId?: string;
  zIndex: number;
  isFirst?: boolean;
  isLast?: boolean;
  showHandle?: boolean;
}

/**
 * Touch-Friendly Stacked Sliding Card-Deck Layer
 * - Each section renders as a tactile rounded sheet with rising z-index so incoming
 *   cards glide smoothly UP and OVER the previous layer.
 * - Uses ResizeObserver to compute exact sticky top offset:
 *     - Short layers pin right beneath the floating Menu Bar (`top: 76px`)
 *     - Tall layers scroll naturally through 100% of their content, then pin at their
 *       bottom edge while the next card glides over them.
 * - Includes a non-sticky flow sentinel (`data-deck-anchor`) directly above the layer
 *   so anchor links, navbar jumps, and Scroll3DHud always resolve true document offsets.
 */
export function LayeredDeckSection({
  children,
  layerNumber,
  layerLabel,
  anchorId,
  zIndex,
  isFirst = false,
  isLast = false,
  showHandle = true,
}: LayeredDeckSectionProps) {
  const { reducedMotion } = useAccessibility();
  const sheetRef = useRef<HTMLDivElement>(null);
  const anchorRef = useRef<HTMLDivElement>(null);
  const [stickyTop, setStickyTop] = useState<number | null>(null);

  useEffect(() => {
    if (reducedMotion || isLast) {
      return;
    }

    const updateStickyTop = () => {
      const el = sheetRef.current;
      if (!el) return;
      const vh = window.innerHeight;
      const h = el.offsetHeight;
      const headerClearance = window.innerWidth >= 1024 ? 76 : 68;
      // Short sheets stick right under the menu bar; tall sheets scroll fully first,
      // then stick at their bottom edge so the next sheet glides up over them.
      if (h <= vh - headerClearance) {
        setStickyTop(headerClearance);
      } else {
        setStickyTop(Math.round(vh - h));
      }
    };

    updateStickyTop();
    const ro = new ResizeObserver(updateStickyTop);
    if (sheetRef.current) {
      ro.observe(sheetRef.current);
    }
    window.addEventListener("resize", updateStickyTop, { passive: true });
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", updateStickyTop);
    };
  }, [reducedMotion, isLast]);

  // Subtle receding depth scale as the next card layer glides over this sheet
  const { scrollYProgress } = useScroll({
    target: sheetRef,
    offset: ["end end", "end start"],
  });

  const recedeScale = useTransform(scrollYProgress, [0, 1], [1, 0.968]);
  const recedeOpacity = useTransform(scrollYProgress, [0, 0.85, 1], [1, 0.92, 0.82]);

  const isStickyActive = !reducedMotion && !isLast && stickyTop !== null;

  return (
    <>
      {/* Non-sticky flow sentinel for accurate anchor scrolling & HUD telemetry */}
      <div
        ref={anchorRef}
        data-deck-anchor={anchorId ?? `layer-${layerNumber}`}
        data-deck-number={layerNumber}
        data-deck-title={layerLabel}
        className="h-0 w-full pointer-events-none"
        aria-hidden="true"
      />

      <div
        ref={sheetRef}
        data-deck-layer={layerNumber}
        style={{
          zIndex,
          position: isStickyActive ? "sticky" : "relative",
          top: isStickyActive ? `${stickyTop}px` : undefined,
        }}
        className={`w-full ${
          isFirst
            ? ""
            : "deck-layer-sheet -mt-4 sm:-mt-6 rounded-t-[28px] sm:rounded-t-[38px] overflow-x-clip border-t border-slate-900/12 dark:border-white/25"
        }`}
      >
        <motion.div
          style={
            reducedMotion || isLast || isFirst
              ? undefined
              : { scale: recedeScale, opacity: recedeOpacity }
          }
          className="w-full origin-top will-change-transform"
        >
          {/* Tactile Sheet Top Lip: iOS/Spatial Grab Handle + Layer Index */}
          {!isFirst && showHandle && (
            <div className="deck-layer-lip relative z-20 flex flex-col items-center justify-center pt-2.5 pb-1 px-4 bg-[#f5f5f7] dark:bg-[#050816] select-none">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-10 top-0 h-[1.5px] bg-gradient-to-r from-transparent via-slate-400/50 dark:via-white/80 to-transparent"
              />
              <span
                aria-hidden="true"
                className="w-11 h-1 rounded-full bg-slate-400/45 dark:bg-white/30 mb-1.5"
              />
              <span className="inline-flex items-center gap-1.5 text-[9.5px] font-mono font-semibold uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400">
                <span className="text-sky-700 dark:text-cyan-300 font-bold">
                  {layerNumber}
                </span>
                <span className="opacity-45">·</span>
                <span>{layerLabel}</span>
              </span>
            </div>
          )}

          {children}
        </motion.div>
      </div>
    </>
  );
}
