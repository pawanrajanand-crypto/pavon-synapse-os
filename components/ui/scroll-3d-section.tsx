"use client";

import React, { useRef } from "react";
import { motion, useScroll, useTransform, useSpring } from "framer-motion";
import { cn } from "@/lib/utils";

interface Scroll3DSectionProps {
  children: React.ReactNode;
  className?: string;
  depth?: number;
  tiltAngle?: number;
}

export function Scroll3DSection({
  children,
  className,
  depth = 40,
  tiltAngle = 6,
}: Scroll3DSectionProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "end start"],
  });

  // Ultra-Fast high-responsiveness springs for instant 3D scroll movement
  const smoothProgress = useSpring(scrollYProgress, {
    damping: 38,
    stiffness: 750,
  });

  const gentleTilt = tiltAngle * 0.45;
  const rotateX = useTransform(smoothProgress, [0, 0.3, 0.7, 1], [gentleTilt, 0, 0, -gentleTilt]);
  const translateZ = useTransform(smoothProgress, [0, 0.3, 0.7, 1], [-depth * 0.4, 0, 0, -depth * 0.4]);
  const scale = useTransform(smoothProgress, [0, 0.3, 0.7, 1], [0.985, 1, 1, 0.985]);
  const opacity = useTransform(smoothProgress, [0, 0.15, 0.85, 1], [0.92, 1, 1, 0.92]);

  return (
    <div
      ref={containerRef}
      className={cn("relative w-full overflow-visible", className)}
      style={{
        perspective: "1200px",
      }}
    >
      <motion.div
        style={{
          rotateX,
          translateZ,
          scale,
          opacity,
          transformStyle: "preserve-3d",
        }}
        className="w-full h-full will-change-transform"
      >
        {children}
      </motion.div>
    </div>
  );
}
