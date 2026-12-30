"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

export interface Tab {
  title: string;
  value: string;
  content?: React.ReactNode;
}

export const Tabs = ({
  tabs: propTabs,
  containerClassName,
  activeTabClassName,
  tabClassName,
  contentClassName,
}: {
  tabs: Tab[];
  containerClassName?: string;
  activeTabClassName?: string;
  tabClassName?: string;
  contentClassName?: string;
}) => {
  const [active, setActive] = useState<Tab>(propTabs[0]);

  return (
    <div className="w-full">
      <div
        className={cn(
          "flex flex-row items-center justify-start [perspective:1000px] relative overflow-auto sm:overflow-visible no-visible-scrollbar max-w-full w-full gap-2 p-1.5 rounded-2xl bg-[#0B1220] border border-[#223356]",
          containerClassName
        )}
      >
        {propTabs.map((tab) => (
          <button
            key={tab.title}
            onClick={() => {
              setActive(tab);
            }}
            className={cn(
              "tab-bubble-outpush relative px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-semibold transition-all duration-200 shrink-0 cursor-pointer",
              tabClassName,
              active.value === tab.value
                ? "tab-bubble-active text-slate-900 font-bold"
                : "text-slate-300 hover:text-white"
            )}
            style={{
              transformStyle: "preserve-3d",
            }}
          >
            {active.value === tab.value && (
              <motion.div
                layoutId="clickedbutton"
                transition={{ type: "spring", bounce: 0.42, duration: 0.52 }}
                className={cn(
                  "absolute inset-0 bg-gradient-to-b from-white via-slate-100 to-slate-200 rounded-2xl border border-white/80 shadow-[inset_0_1.5px_1px_rgba(255,255,255,0.95),0_0_20px_rgba(255,255,255,0.32)]",
                  activeTabClassName
                )}
              />
            )}
            <span className="relative block z-10">{tab.title}</span>
          </button>
        ))}
      </div>
      <div className={cn("mt-6", contentClassName)}>
        {active.content}
      </div>
    </div>
  );
};
