"use client";

import React, { useRef, useState } from "react";
import { useMotionValueEvent, useScroll } from "framer-motion";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

export const StickyScroll = ({
  content,
  contentClassName,
}: {
  content: {
    title: string;
    category: string;
    codes: string;
    description: string;
    remedy: string;
    content?: React.ReactNode;
  }[];
  contentClassName?: string;
}) => {
  const [activeCard, setActiveCard] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });
  const cardLength = content.length;

  useMotionValueEvent(scrollYProgress, "change", (latest) => {
    const cardsBreakpoints = content.map((_, index) => index / cardLength);
    const closestBreakpointIndex = cardsBreakpoints.reduce(
      (acc, breakpoint, index) => {
        const distance = Math.abs(latest - breakpoint);
        if (distance < Math.abs(latest - cardsBreakpoints[acc])) {
          return index;
        }
        return acc;
      },
      0
    );
    setActiveCard(closestBreakpointIndex);
  });

  return (
    <div
      ref={ref}
      className="relative flex justify-between gap-10 p-4 md:p-10 rounded-3xl border border-[#223356] bg-[#0B1220]"
    >
      {/* Left Text Column */}
      <div className="w-full lg:w-1/2 flex flex-col gap-24 py-10">
        {content.map((item, index) => (
          <div
            key={item.title + index}
            className={cn(
              "transition-opacity duration-300",
              activeCard === index ? "opacity-100" : "opacity-30"
            )}
          >
            <div className="flex items-center gap-2 mb-2">
              <span className="text-xs font-mono font-bold text-[#2DE1C2] bg-[#2DE1C2]/10 px-2.5 py-0.5 rounded border border-[#2DE1C2]/20">
                {item.category}
              </span>
              <span className="text-xs font-mono text-rose-400 bg-rose-500/10 px-2 py-0.5 rounded border border-rose-500/20">
                {item.codes}
              </span>
            </div>

            <motion.h3
              initial={{ opacity: 0 }}
              animate={{ opacity: activeCard === index ? 1 : 0.4 }}
              className="text-xl sm:text-2xl font-bold text-white tracking-tight"
            >
              {item.title}
            </motion.h3>

            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: activeCard === index ? 1 : 0.4 }}
              className="text-xs sm:text-sm text-slate-300 mt-4 leading-relaxed"
            >
              {item.description}
            </motion.p>

            <div className="mt-4 p-3 rounded-xl bg-[#101A2F] border border-[#223356] text-xs">
              <span className="font-semibold text-emerald-400 block mb-1">
                Root Cause Intervention:
              </span>
              <span className="text-slate-300">{item.remedy}</span>
            </div>

            {/* Mobile visual fallback */}
            <div className="lg:hidden mt-6 block">
              <div className="rounded-xl border border-[#223356] bg-[#060A13] p-4 overflow-hidden">
                {item.content}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Right Sticky Visual Panel */}
      <div
        className={cn(
          "hidden lg:block w-1/2 h-[420px] sticky top-28 rounded-2xl border border-[#223356] bg-[#060A13] p-6 shadow-2xl overflow-hidden",
          contentClassName
        )}
      >
        {content[activeCard].content ?? null}
      </div>
    </div>
  );
};
