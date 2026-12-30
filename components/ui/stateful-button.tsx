"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Loader2, Check, FileSignature } from "lucide-react";
import { cn } from "@/lib/utils";

interface StatefulButtonProps {
  onClick: () => Promise<void> | void;
  children: React.ReactNode;
  className?: string;
}

export function StatefulButton({
  onClick,
  children,
  className,
}: StatefulButtonProps) {
  const [status, setStatus] = useState<"idle" | "loading" | "success">("idle");

  const handleClick = async () => {
    if (status !== "idle") return;
    setStatus("loading");
    try {
      await Promise.resolve(onClick());
      setTimeout(() => {
        setStatus("success");
        setTimeout(() => {
          setStatus("idle");
        }, 2500);
      }, 1200);
    } catch {
      setStatus("idle");
    }
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={status !== "idle"}
      className={cn(
        "relative inline-flex items-center justify-center px-4 py-2.5 rounded-xl font-semibold text-xs font-mono transition-all duration-300 min-w-[170px]",
        status === "idle" &&
          "bg-[#2DE1C2] hover:bg-[#25CBAE] text-[#04120F] shadow-[0_0_15px_rgba(255,255,255,0.3)]",
        status === "loading" &&
          "bg-[#101A2F] text-slate-300 border border-[#223356] cursor-wait",
        status === "success" &&
          "bg-emerald-500 text-[#04120F] shadow-[0_0_15px_rgba(255,255,255,0.3)]",
        className
      )}
    >
      <AnimatePresence mode="wait">
        {status === "idle" && (
          <motion.span
            key="idle"
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -5 }}
            className="flex items-center gap-1.5"
          >
            <FileSignature className="w-3.5 h-3.5" />
            {children}
          </motion.span>
        )}

        {status === "loading" && (
          <motion.span
            key="loading"
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -5 }}
            className="flex items-center gap-1.5"
          >
            <Loader2 className="w-3.5 h-3.5 animate-spin text-[#2DE1C2]" />
            Generating Appeal...
          </motion.span>
        )}

        {status === "success" && (
          <motion.span
            key="success"
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -5 }}
            className="flex items-center gap-1.5 font-bold"
          >
            <Check className="w-4 h-4 text-[#04120F]" />
            Appeal Generated!
          </motion.span>
        )}
      </AnimatePresence>
    </button>
  );
}
