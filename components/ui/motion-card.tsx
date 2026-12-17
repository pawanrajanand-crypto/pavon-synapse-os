"use client";

import React from "react";
import { motion, type HTMLMotionProps } from "framer-motion";
import { cn } from "@/lib/utils";

interface MotionCardProps extends HTMLMotionProps<"div"> {
  children: React.ReactNode;
  delay?: number;
  hoverEffect?: boolean;
  glowEffect?: boolean;
}

export function MotionCard({
  children,
  className,
  delay = 0,
  hoverEffect = true,
  glowEffect = true,
  ...props
}: MotionCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0.94, y: 12, scale: 0.99 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: "some" }}
      transition={{
        duration: 0.45,
        delay,
        ease: [0.16, 1, 0.3, 1],
      }}
      whileHover={
        hoverEffect
          ? {
              y: -5,
              transition: { duration: 0.2, ease: "easeOut" },
            }
          : undefined
      }
      className={cn(
        "relative rounded-2xl bg-[#0B1220] border border-[#1E293B] transition-all duration-300",
        hoverEffect && "hover:border-[#20D9B7]/40 hover:shadow-[0_12px_36px_-10px_rgba(32,217,183,0.15)]",
        className
      )}
      {...props}
    >
      {glowEffect && (
        <div className="absolute -inset-px rounded-2xl bg-gradient-to-b from-[#20D9B7]/10 via-transparent to-transparent opacity-0 hover:opacity-100 transition-opacity pointer-events-none" />
      )}
      {children}
    </motion.div>
  );
}
