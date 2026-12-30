"use client";

import React, { createContext, useContext, useState, useEffect, useCallback } from "react";

export interface AccessibilityState {
  reducedTransparency: boolean;
  increasedContrast: boolean;
  reducedMotion: boolean;
}

interface AccessibilityContextValue extends AccessibilityState {
  toggleReducedTransparency: () => void;
  toggleIncreasedContrast: () => void;
  toggleReducedMotion: () => void;
  resetAccessibility: () => void;
  mounted: boolean;
}

const STORAGE_KEY = "pavon-a11y-prefs";

const DEFAULT_STATE: AccessibilityState = {
  reducedTransparency: false,
  increasedContrast: false,
  reducedMotion: false,
};

const AccessibilityContext = createContext<AccessibilityContextValue | undefined>(undefined);

function syncAttributes(state: AccessibilityState) {
  if (typeof document === "undefined") return;
  const root = document.documentElement;

  if (state.reducedTransparency) {
    root.setAttribute("data-reduced-transparency", "true");
  } else {
    root.removeAttribute("data-reduced-transparency");
  }

  if (state.increasedContrast) {
    root.setAttribute("data-increased-contrast", "true");
  } else {
    root.removeAttribute("data-increased-contrast");
  }

  if (state.reducedMotion) {
    root.setAttribute("data-reduced-motion", "true");
  } else {
    root.removeAttribute("data-reduced-motion");
  }
}

export function AccessibilityProvider({ children }: { children: React.ReactNode }) {
  const [prefs, setPrefs] = useState<AccessibilityState>(DEFAULT_STATE);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    let cancelled = false;
    let next = { ...DEFAULT_STATE };
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as Partial<AccessibilityState>;
        next = {
          reducedTransparency: Boolean(parsed.reducedTransparency),
          increasedContrast: Boolean(parsed.increasedContrast),
          reducedMotion: Boolean(parsed.reducedMotion),
        };
      } else {
        next = {
          reducedTransparency: window.matchMedia("(prefers-reduced-transparency: reduce)").matches,
          increasedContrast: window.matchMedia("(prefers-contrast: more)").matches,
          reducedMotion: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
        };
      }
    } catch {
      // Ignore storage read failures
    }
    syncAttributes(next);
    queueMicrotask(() => {
      if (cancelled) return;
      setPrefs(next);
      setMounted(true);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const persist = useCallback((next: AccessibilityState) => {
    setPrefs(next);
    syncAttributes(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage write failures
    }
  }, []);

  const toggleReducedTransparency = useCallback(() => {
    setPrefs((prev) => {
      const next = { ...prev, reducedTransparency: !prev.reducedTransparency };
      syncAttributes(next);
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore
      }
      return next;
    });
  }, []);

  const toggleIncreasedContrast = useCallback(() => {
    setPrefs((prev) => {
      const next = { ...prev, increasedContrast: !prev.increasedContrast };
      syncAttributes(next);
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore
      }
      return next;
    });
  }, []);

  const toggleReducedMotion = useCallback(() => {
    setPrefs((prev) => {
      const next = { ...prev, reducedMotion: !prev.reducedMotion };
      syncAttributes(next);
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore
      }
      return next;
    });
  }, []);

  const resetAccessibility = useCallback(() => {
    persist(DEFAULT_STATE);
  }, [persist]);

  return (
    <AccessibilityContext.Provider
      value={{
        ...prefs,
        toggleReducedTransparency,
        toggleIncreasedContrast,
        toggleReducedMotion,
        resetAccessibility,
        mounted,
      }}
    >
      {children}
    </AccessibilityContext.Provider>
  );
}

export function useAccessibility() {
  const ctx = useContext(AccessibilityContext);
  if (!ctx) {
    throw new Error("useAccessibility must be used within an AccessibilityProvider");
  }
  return ctx;
}
