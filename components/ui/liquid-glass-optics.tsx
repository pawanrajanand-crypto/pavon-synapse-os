"use client";

import React, { useEffect } from "react";
import { MotionConfig } from "framer-motion";
import { useAccessibility } from "@/components/context/accessibility-context";

/**
 * Scroll-Edge Progressive Softening + Tactile Pointer Glow
 * - Top & bottom scroll-edge soft veils dissolve scrolling content smoothly under sticky/floating controls.
 * - Lightweight delegated `pointermove` updates `--lg-px`/`--lg-py` on `[data-liquid-tactile]` elements,
 *   automatically bypassed under Reduced Motion.
 * - Wraps Framer Motion `<MotionConfig reducedMotion>` so live accessibility previews apply universally.
 */
export function LiquidGlassOptics({ children }: { children?: React.ReactNode }) {
  const { reducedMotion } = useAccessibility();

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mqReduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reducedMotion || mqReduced.matches) return;

    let rafId = 0;
    let lastEvent: PointerEvent | null = null;

    const updateGlow = () => {
      rafId = 0;
      const e = lastEvent;
      if (!e || !(e.target instanceof Element)) return;
      const el = e.target.closest("[data-liquid-tactile]") as HTMLElement | null;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      const px = (((e.clientX - rect.left) / rect.width) * 100).toFixed(1);
      const py = (((e.clientY - rect.top) / rect.height) * 100).toFixed(1);
      el.style.setProperty("--lg-px", `${px}%`);
      el.style.setProperty("--lg-py", `${py}%`);
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      lastEvent = e;
      if (!rafId) {
        rafId = requestAnimationFrame(updateGlow);
      }
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onPointerMove);
    };
  }, [reducedMotion]);

  return (
    <MotionConfig reducedMotion={reducedMotion ? "always" : "user"}>
      {/* Top Scroll-Edge Softening Veil (Dissolves Scrolling Content Beneath Sticky Floating Nav) */}
      <div
        aria-hidden="true"
        className="apple-scroll-edge-top pointer-events-none fixed top-0 inset-x-0 h-24 z-30"
      />

      {/* Bottom Scroll-Edge Softening Veil (Dissolves Scrolling Content Approaching Floating Controls) */}
      <div
        aria-hidden="true"
        className="apple-scroll-edge-bottom pointer-events-none fixed bottom-0 inset-x-0 h-20 z-30"
      />

      {children}
    </MotionConfig>
  );
}
