"use client";

import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { cn } from "@/lib/utils";

export const HoverEffect = ({
  items,
  className,
}: {
  items: {
    title: string;
    description: string;
    protocol: string;
    badge?: string;
  }[];
  className?: string;
}) => {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  return (
    <div
      className={cn(
        "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 py-6 gap-4",
        className
      )}
    >
      {items.map((item, idx) => (
        <div
          key={item.title}
          className="relative group block p-2 h-full w-full"
          onMouseEnter={() => setHoveredIndex(idx)}
          onMouseLeave={() => setHoveredIndex(null)}
        >
          <AnimatePresence>
            {hoveredIndex === idx && (
              <motion.span
                className="absolute inset-0 h-full w-full bg-[#15223D]/80 block rounded-2xl"
                layoutId="hoverBackground"
                initial={{ opacity: 0 }}
                animate={{
                  opacity: 1,
                  transition: { duration: 0.15 },
                }}
                exit={{
                  opacity: 0,
                  transition: { duration: 0.15, delay: 0.1 },
                }}
              />
            )}
          </AnimatePresence>
          <div className="rounded-2xl h-full w-full p-5 overflow-hidden bg-[#0B1220] border border-[#223356] group-hover:border-[#2DE1C2]/50 relative z-20 flex flex-col justify-between transition-colors">
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="text-[11px] font-mono text-[#2DE1C2] bg-[#2DE1C2]/10 border border-[#2DE1C2]/20 px-2.5 py-0.5 rounded">
                  {item.protocol}
                </span>
                {item.badge && (
                  <span className="text-[10px] font-mono text-slate-400">
                    {item.badge}
                  </span>
                )}
              </div>
              <h4 className="font-heading text-white font-medium text-base tracking-tight mb-2">
                {item.title}
              </h4>
              <p className="text-slate-400 text-xs leading-relaxed">
                {item.description}
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-[#223356]/60 flex items-center justify-between text-[11px] text-slate-500 font-mono">
              <span>Standard: HIPAA 5010</span>
              <span className="text-emerald-400 font-semibold">Active</span>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};
