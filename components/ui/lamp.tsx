"use client";

import React from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

export const LampContainer = ({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) => {
  return (
    <div
      className={cn(
        "relative flex flex-col items-center justify-center overflow-x-clip bg-[#060A13] w-full z-0 pt-14 sm:pt-20 pb-14 sm:pb-20",
        className
      )}
    >
      {/* Clean Top Horizon Beam + Radial Ambient Glow (Zero Negative-Margin Clipping) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 flex flex-col items-center overflow-hidden h-56"
      >
        <motion.div
          initial={{ width: "14rem", opacity: 0.7 }}
          whileInView={{ width: "30rem", opacity: 1 }}
          viewport={{ once: true, amount: "some" }}
          transition={{ duration: 0.7, ease: "easeOut" }}
          className="h-[2px] max-w-[85vw] bg-gradient-to-r from-transparent via-[#34E8B8] to-transparent"
        />
        <div className="w-[26rem] max-w-[90vw] h-32 -mt-6 rounded-full bg-[#34E8B8]/20 blur-3xl" />
        <div className="w-[18rem] max-w-[75vw] h-20 -mt-24 rounded-full bg-[#67E3F9]/20 blur-2xl" />
      </div>

      {/* Main Content Stack — Always 100% Unclipped on Desktop & Mobile */}
      <div className="relative z-10 w-full flex flex-col items-center px-5">
        {children}
      </div>
    </div>
  );
};
