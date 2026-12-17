"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

interface DenialCodeItem {
  code: string;
  name: string;
  badgeColor: string;
}

const codes: DenialCodeItem[] = [
  { code: "CO-16", name: "Billing & Info Mismatch", badgeColor: "border-sky-500/40 text-sky-400 bg-sky-500/10" },
  { code: "CO-197", name: "Prior Authorization Missing", badgeColor: "border-amber-500/40 text-amber-400 bg-amber-500/10" },
  { code: "CO-50", name: "Medical Necessity Required", badgeColor: "border-rose-500/40 text-rose-400 bg-rose-500/10" },
  { code: "CO-97", name: "Bundling & NCCI Edits", badgeColor: "border-purple-500/40 text-purple-400 bg-purple-500/10" },
  { code: "PR-204", name: "Benefit Plan Exclusions", badgeColor: "border-teal-500/40 text-teal-400 bg-teal-500/10" },
];

export function ContainerTextFlip({ className }: { className?: string }) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setIndex((prevIndex) => (prevIndex + 1) % codes.length);
    }, 2800);
    return () => clearInterval(interval);
  }, []);

  const current = codes[index];

  return (
    <div className={cn("inline-flex items-center", className)}>
      <div className="relative inline-block overflow-hidden h-[1.3em] min-w-[210px] sm:min-w-[260px] align-middle">
        <AnimatePresence mode="wait">
          <motion.span
            key={current.code}
            initial={{ y: 28, opacity: 0, filter: "blur(4px)" }}
            animate={{ y: 0, opacity: 1, filter: "blur(0px)" }}
            exit={{ y: -28, opacity: 0, filter: "blur(4px)" }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className={cn(
              "inline-flex items-center gap-2 px-3 py-0.5 rounded-lg border font-mono font-bold tracking-tight text-xl sm:text-2xl md:text-3xl",
              current.badgeColor
            )}
          >
            <span>{current.code}</span>
            <span className="hidden md:inline text-xs font-sans font-normal opacity-80 border-l border-current/30 pl-2">
              {current.name}
            </span>
          </motion.span>
        </AnimatePresence>
      </div>
    </div>
  );
}
