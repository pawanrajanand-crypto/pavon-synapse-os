"use client";

import React from "react";
import { motion } from "framer-motion";
import { Sun, Moon } from "lucide-react";
import { useTheme } from "@/components/context/theme-context";
import { cn } from "@/lib/utils";

interface ThemeTogglePillProps {
  variant?: "compact" | "full";
  className?: string;
  thumbLayoutId?: string;
}

/**
 * Apple iOS 27.3 Liquid Glass Segmented Light / Dark Switcher
 */
export function ThemeTogglePill({
  variant = "compact",
  className,
  thumbLayoutId = "iosThemeThumbCompact",
}: ThemeTogglePillProps) {
  const { theme, setTheme, toggleTheme, mounted } = useTheme();
  const isLight = mounted ? theme === "light" : false;

  if (variant === "full") {
    return (
      <div
        role="group"
        aria-label="Appearance Theme"
        data-no-nested-blur="true"
        className={cn(
          "apple-glass-segmented inline-flex items-center p-1 rounded-2xl w-full gap-1 font-mono text-xs",
          className
        )}
      >
        <button
          type="button"
          onClick={() => setTheme("light")}
          aria-pressed={isLight}
          className={cn(
            "relative flex-1 py-2 px-3 rounded-xl flex items-center justify-center gap-1.5 font-semibold transition-colors cursor-pointer",
            isLight ? "text-slate-900" : "text-slate-400 hover:text-white"
          )}
        >
          {isLight && (
            <motion.span
              layoutId="iosThemeThumbFull"
              transition={{ type: "spring", stiffness: 460, damping: 32 }}
              className="keep-light-surface absolute inset-0 rounded-xl bg-white shadow-[0_2px_10px_rgba(15,23,42,0.12),inset_0_1px_0_rgba(255,255,255,1)] border border-slate-900/10"
            />
          )}
          <Sun className={cn("relative z-10 w-3.5 h-3.5", isLight ? "text-amber-500" : "text-amber-300/80")} />
          <span className="relative z-10">Light Glass</span>
        </button>

        <button
          type="button"
          onClick={() => setTheme("dark")}
          aria-pressed={!isLight}
          className={cn(
            "relative flex-1 py-2 px-3 rounded-xl flex items-center justify-center gap-1.5 font-semibold transition-colors cursor-pointer",
            !isLight ? "text-white" : "text-slate-600 hover:text-slate-900"
          )}
        >
          {!isLight && (
            <motion.span
              layoutId="iosThemeThumbFull"
              transition={{ type: "spring", stiffness: 460, damping: 32 }}
              className="absolute inset-0 rounded-xl bg-white/[0.13] border border-white/30 shadow-[0_2px_6px_rgba(2,6,23,0.35),inset_0_1px_0_rgba(255,255,255,0.28)]"
            />
          )}
          <Moon className={cn("relative z-10 w-3.5 h-3.5", !isLight ? "text-cyan-300" : "text-slate-500")} />
          <span className="relative z-10">Obsidian Dark</span>
        </button>
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={toggleTheme}
      role="switch"
      aria-checked={isLight}
      aria-label={isLight ? "Switch to Obsidian Dark mode" : "Switch to iOS Light Glass mode"}
      title={isLight ? "Light Glass Active · Click for Dark Mode" : "Obsidian Dark Active · Click for Light Glass"}
      data-no-nested-blur="true"
      className={cn(
        "apple-glass-segmented relative inline-flex items-center p-0.5 rounded-full h-[34px] gap-0.5 cursor-pointer select-none shrink-0",
        className
      )}
    >
      {/* Light Slot */}
      <span
        className={cn(
          "relative z-10 w-7 h-7 rounded-full flex items-center justify-center transition-colors",
          isLight ? "text-amber-600" : "text-slate-400 hover:text-amber-200"
        )}
      >
        {isLight && (
          <motion.span
            layoutId={thumbLayoutId}
            transition={{ type: "spring", stiffness: 480, damping: 30 }}
            className="keep-light-surface absolute inset-0 rounded-full bg-white shadow-[0_2px_8px_rgba(15,23,42,0.14),inset_0_1px_0_rgba(255,255,255,1)] border border-slate-900/10"
          />
        )}
        <Sun className="relative z-10 w-3.5 h-3.5" />
      </span>

      {/* Dark Slot */}
      <span
        className={cn(
          "relative z-10 w-7 h-7 rounded-full flex items-center justify-center transition-colors",
          !isLight ? "text-cyan-300" : "text-slate-500 hover:text-slate-900"
        )}
      >
        {!isLight && (
          <motion.span
            layoutId={thumbLayoutId}
            transition={{ type: "spring", stiffness: 480, damping: 30 }}
            className="absolute inset-0 rounded-full bg-white/[0.14] border border-white/30 shadow-[0_2px_6px_rgba(2,6,23,0.35),inset_0_1px_0_rgba(255,255,255,0.28)]"
          />
        )}
        <Moon className="relative z-10 w-3.5 h-3.5" />
      </span>
    </button>
  );
}
