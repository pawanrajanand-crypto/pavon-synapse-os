"use client";

import React from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

export const BentoGrid = ({
  className,
  children,
}: {
  className?: string;
  children?: React.ReactNode;
}) => {
  return (
    <div
      className={cn(
        "grid md:auto-rows-[19rem] grid-cols-1 md:grid-cols-3 gap-6 max-w-7xl mx-auto",
        className
      )}
    >
      {children}
    </div>
  );
};

export const BentoGridItem = ({
  className,
  title,
  description,
  header,
  icon,
  badge,
}: {
  className?: string;
  title?: string | React.ReactNode;
  description?: string | React.ReactNode;
  header?: React.ReactNode;
  icon?: React.ReactNode;
  badge?: string;
}) => {
  return (
    <motion.div
      initial={{ opacity: 0.94, y: 12, scale: 0.99 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: "some" }}
      transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
      whileHover={{
        y: -6,
        scale: 1.01,
        transition: { duration: 0.25, ease: "easeOut" },
      }}
      className={cn(
        "row-span-1 rounded-2xl group/bento transition duration-300 p-6 bg-[#0B1220] border border-[#1E293B] justify-between flex flex-col space-y-4 hover:border-[#20D9B7]/50 hover:shadow-[0_15px_35px_-10px_rgba(32,217,183,0.18)] relative overflow-hidden",
        className
      )}
    >
      {/* Glowing Border Background Highlight */}
      <div className="absolute -inset-px rounded-2xl bg-gradient-to-r from-[#20D9B7]/25 via-transparent to-[#0EA5E9]/25 opacity-0 group-hover/bento:opacity-100 transition duration-500 pointer-events-none" />

      {header}
      <div className="group-hover/bento:translate-x-1 transition duration-200 relative z-10">
        <div className="flex items-center justify-between mb-2">
          {icon}
          {badge && (
            <span className="text-[10px] font-mono text-[#20D9B7] bg-[#20D9B7]/10 border border-[#20D9B7]/20 px-2 py-0.5 rounded-full font-medium">
              {badge}
            </span>
          )}
        </div>
        <div className="font-medium text-white text-base mb-1 tracking-tight font-heading">
          {title}
        </div>
        <div className="text-slate-400 text-xs leading-relaxed">
          {description}
        </div>
      </div>
    </motion.div>
  );
};
