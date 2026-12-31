"use client";

import React from "react";
import { motion, useScroll, useSpring } from "framer-motion";
import { useAccessibility } from "@/components/context/accessibility-context";

/**
 * Razor-thin GPU scroll-depth laser beam pinned to the top viewport edge.
 */
export function ScrollDepthBeam() {
  const { reducedMotion } = useAccessibility();
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 240,
    damping: 32,
    restDelta: 0.001,
  });

  if (reducedMotion) return null;

  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX }}
      className="scroll-depth-bar fixed top-0 inset-x-0 h-[2px] z-[60] bg-gradient-to-r from-[#0D9488] via-[#34E8B8] to-[#8CEFD5] pointer-events-none"
    />
  );
}
