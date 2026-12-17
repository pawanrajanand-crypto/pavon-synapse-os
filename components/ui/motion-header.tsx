"use client";

import React from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface MotionHeaderProps {
  badge?: React.ReactNode;
  badgeText?: string;
  badgeIcon?: React.ReactNode;
  title: React.ReactNode;
  description?: React.ReactNode;
  align?: "center" | "left";
  as?: "h1" | "h2";
  className?: string;
  titleClassName?: string;
}

export function MotionHeader({
  badge,
  badgeText,
  badgeIcon,
  title,
  description,
  align = "center",
  as = "h2",
  className,
  titleClassName,
}: MotionHeaderProps) {
  const isCenter = align === "center";
  const HeadingTag = as;

  return (
    <div
      className={cn(
        "relative mb-10 sm:mb-12",
        isCenter ? "text-center mx-auto max-w-4xl" : "text-left max-w-3xl",
        className
      )}
    >
      {/* Background ambient subtle glow */}
      <div
        className={cn(
          "absolute -top-10 w-96 h-32 bg-gradient-to-r from-[#20D9B7]/10 via-[#0EA5E9]/10 to-transparent blur-3xl pointer-events-none rounded-full",
          isCenter ? "left-1/2 -translate-x-1/2" : "left-0"
        )}
      />

      {/* Eyebrow Badge */}
      {(badge || badgeText) && (
        <motion.div
          initial={{ opacity: 0.92, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: "some" }}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          className={cn("inline-flex items-center mb-3.5", isCenter && "justify-center")}
        >
          {badge ? (
            badge
          ) : (
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/[0.06] backdrop-blur-xl border border-white/15 text-[10.5px] font-mono font-semibold uppercase tracking-[0.12em] text-cyan-100/80 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.22)]">
              {badgeIcon && <span className="text-[#22D3EE]">{badgeIcon}</span>}
              <span className="w-1.5 h-1.5 rounded-full bg-[#10B981] animate-pulse" />
              <span>{badgeText}</span>
            </div>
          )}
        </motion.div>
      )}

      {/* Main Title with crisp slide-up (no blur/opacity:0 stall on anchor jumps) */}
      <motion.div
        initial={{ opacity: 0.94, y: 14 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: "some" }}
        transition={{ duration: 0.45, delay: 0.05, ease: [0.16, 1, 0.3, 1] }}
      >
        <HeadingTag
          className={cn(
            "text-[1.85rem] sm:text-4xl lg:text-[2.65rem] font-display font-bold tracking-[-0.024em] heading-liquid-silver leading-[1.14] text-balance",
            titleClassName
          )}
        >
          {title}
        </HeadingTag>
      </motion.div>

      {/* Subtitle / Description (Optimal 60ch editorial reading measure) */}
      {description && (
        <motion.p
          initial={{ opacity: 0.92, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: "some" }}
          transition={{ duration: 0.45, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
          className={cn(
            "mt-3.5 sm:mt-4 text-[15px] sm:text-base lg:text-[17px] text-slate-300 font-body font-normal leading-[1.68] text-pretty",
            isCenter ? "max-w-[60ch] mx-auto" : "max-w-[60ch]"
          )}
        >
          {description}
        </motion.p>
      )}
    </div>
  );
}
