"use client";

import React, { createContext, useContext, useState, useEffect, useCallback } from "react";

export type ThemeMode = "light" | "dark";

interface ThemeContextValue {
  theme: ThemeMode;
  setTheme: (theme: ThemeMode) => void;
  toggleTheme: () => void;
  mounted: boolean;
}

const STORAGE_KEY = "pavon-theme";

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

function applyThemeToDocument(next: ThemeMode) {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  root.classList.remove("light", "dark");
  root.classList.add(next);
  root.setAttribute("data-theme", next);
  root.style.colorScheme = next;
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<ThemeMode>("dark");
  const [mounted, setMounted] = useState(false);

  // Sync initial theme from pre-hydration DOM class or localStorage
  useEffect(() => {
    let cancelled = false;
    let resolved: ThemeMode = "dark";
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      const fromDom = document.documentElement.classList.contains("light") ? "light" : "dark";
      resolved = saved === "light" || saved === "dark" ? saved : fromDom;
      applyThemeToDocument(resolved);
    } catch {
      applyThemeToDocument("dark");
    }
    queueMicrotask(() => {
      if (cancelled) return;
      setThemeState(resolved);
      setMounted(true);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const setTheme = useCallback((next: ThemeMode) => {
    setThemeState(next);
    applyThemeToDocument(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Ignore storage failures in restricted contexts
    }
    window.dispatchEvent(new CustomEvent("dcr:theme-changed", { detail: { theme: next } }));
  }, []);

  const toggleTheme = useCallback(() => {
    setThemeState((prev) => {
      const next: ThemeMode = prev === "dark" ? "light" : "dark";
      applyThemeToDocument(next);
      try {
        window.localStorage.setItem(STORAGE_KEY, next);
      } catch {
        // Ignore storage failures
      }
      window.dispatchEvent(new CustomEvent("dcr:theme-changed", { detail: { theme: next } }));
      return next;
    });
  }, []);

  // Listen for global custom toggle events (e.g. from Cmd+K Command Palette)
  useEffect(() => {
    const onGlobalToggle = (ev: Event) => {
      const custom = ev as CustomEvent<{ theme?: ThemeMode }>;
      if (custom.detail?.theme === "light" || custom.detail?.theme === "dark") {
        setTheme(custom.detail.theme);
      } else {
        toggleTheme();
      }
    };
    window.addEventListener("dcr:toggle-theme", onGlobalToggle);
    return () => window.removeEventListener("dcr:toggle-theme", onGlobalToggle);
  }, [setTheme, toggleTheme]);

  return (
    <ThemeContext.Provider value={{ theme, setTheme, toggleTheme, mounted }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error("useTheme must be used within a ThemeProvider");
  }
  return ctx;
}
