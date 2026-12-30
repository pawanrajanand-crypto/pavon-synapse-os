"use client";

import React, { useEffect, useState, useRef, useCallback } from "react";
import { motion, useMotionValue, useSpring, AnimatePresence } from "framer-motion";

interface ClickBurst {
  id: number;
  x: number;
  y: number;
  amount: string;
}

export function Cursor3D() {
  const [isVisible, setIsVisible] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [isOverBot, setIsOverBot] = useState(false);
  const [isClicking, setIsClicking] = useState(false);
  const [clickBursts, setClickBursts] = useState<ClickBurst[]>([]);
  const isOverBotRef = useRef(false);

  // Instant raw mouse coordinates
  const rawMouseX = useMotionValue(-100);
  const rawMouseY = useMotionValue(-100);

  // Velocity tracking for aerodynamic tilt & spring delay (MotionValue = zero React re-renders per mousemove)
  const lastPos = useRef({ x: 0, y: 0, time: 0 });
  const rawTilt = useMotionValue(0);
  const smoothTilt = useSpring(rawTilt, { damping: 24, stiffness: 360 });

  // 1. High-Precision Pointer Arrow: Ultra-stiff, 0ms latency hardware response
  const pointerSpringConfig = { damping: 50, stiffness: 3500, mass: 0.015 };
  const arrowX = useSpring(rawMouseX, pointerSpringConfig);
  const arrowY = useSpring(rawMouseY, pointerSpringConfig);

  // 2. Trailing Dollar ($) Satellite: Organic elastic tether spring with gentle inertia
  const satelliteSpringConfig = { damping: 28, stiffness: 550, mass: 0.06 };
  const satX = useSpring(rawMouseX, satelliteSpringConfig);
  const satY = useSpring(rawMouseY, satelliteSpringConfig);

  const burstCounter = useRef(0);

  const updateOverBotState = useCallback((target: EventTarget | null) => {
    const overBot = Boolean(
      (target as HTMLElement | null)?.closest?.('[data-pavon-bot="true"]')
    );
    if (overBot !== isOverBotRef.current) {
      isOverBotRef.current = overBot;
      setIsOverBot(overBot);
    }
  }, []);

  const handleMouseMove = useCallback(
    (e: MouseEvent) => {
      const { clientX, clientY } = e;
      rawMouseX.set(clientX);
      rawMouseY.set(clientY);

      if (!isVisible) setIsVisible(true);
      updateOverBotState(e.target);

      // Calculate instantaneous velocity for tilt
      const now = performance.now();
      const dt = Math.max(1, now - lastPos.current.time);
      const vx = (clientX - lastPos.current.x) / dt;
      lastPos.current = { x: clientX, y: clientY, time: now };

      // Aerodynamic banking tilt based on velocity (up to ±22 degrees, zero state re-render)
      const targetRotate = Math.max(-22, Math.min(22, vx * 12));
      rawTilt.set(targetRotate);
    },
    [rawMouseX, rawMouseY, rawTilt, isVisible, updateOverBotState]
  );

  const handleMouseDown = useCallback(
    (e: MouseEvent) => {
      setIsClicking(true);
      const overBot =
        isOverBotRef.current ||
        Boolean((e.target as HTMLElement | null)?.closest?.('[data-pavon-bot="true"]'));
      if (overBot) return;

      const id = ++burstCounter.current;
      const amounts = ["+$14.8k", "+$4,850", "+$6.4k", "+$9.8k", "+$3.1k", "+$$$"];
      const randomAmount = amounts[Math.floor(Math.random() * amounts.length)];

      setClickBursts((prev) => [
        ...prev.slice(-4),
        { id, x: e.clientX, y: e.clientY, amount: randomAmount },
      ]);

      setTimeout(() => {
        setClickBursts((prev) => prev.filter((b) => b.id !== id));
      }, 700);
    },
    []
  );

  const handleMouseUp = useCallback(() => {
    setIsClicking(false);
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const isTouch =
      window.innerWidth < 1024 ||
      window.matchMedia("(pointer: coarse)").matches ||
      "ontouchstart" in window;
    if (isTouch) return;

    const handleMouseLeave = () => setIsVisible(false);
    const handleMouseEnter = () => setIsVisible(true);

    const handleMouseOver = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;
      updateOverBotState(target);

      const interactive = target.closest(
        'a, button, [role="button"], input, textarea, select, [data-interactive="true"], .interactive-card, summary, .cursor-pointer'
      );

      if (interactive) {
        setIsHovered(true);
      } else {
        setIsHovered(false);
      }
    };

    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    window.addEventListener("mousedown", handleMouseDown);
    window.addEventListener("mouseup", handleMouseUp);
    document.addEventListener("mouseleave", handleMouseLeave);
    document.addEventListener("mouseenter", handleMouseEnter);
    document.addEventListener("mouseover", handleMouseOver, { passive: true });

    document.documentElement.classList.add("custom-cursor-active");

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mousedown", handleMouseDown);
      window.removeEventListener("mouseup", handleMouseUp);
      document.removeEventListener("mouseleave", handleMouseLeave);
      document.removeEventListener("mouseenter", handleMouseEnter);
      document.removeEventListener("mouseover", handleMouseOver);
      document.documentElement.classList.remove("custom-cursor-active");
    };
  }, [handleMouseMove, handleMouseDown, handleMouseUp, updateOverBotState]);

  return (
    <div
      className="hidden lg:block fixed inset-0 pointer-events-none overflow-hidden select-none transition-opacity duration-150"
      style={{ opacity: isVisible ? 1 : 0, zIndex: 2147483647 }}
      aria-hidden="true"
    >
      {/* 1. Precision Pointer Arrow (Strict 1:1 Click Tip at 0, 0) */}
      <motion.div
        style={{
          x: arrowX,
          y: arrowY,
          translateX: "0px",
          translateY: "0px",
        }}
        animate={{
          scale: isClicking ? 0.88 : isHovered ? 1.15 : 1,
        }}
        transition={{ duration: 0.08 }}
        className="absolute top-0 left-0 pointer-events-none select-none z-30"
      >
        <svg
          width="26"
          height="26"
          viewBox="0 0 24 24"
          fill="none"
          className="overflow-visible"
        >
          <defs>
            <linearGradient id="cursorArrowGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="100%" stopColor="#E2E8F0" />
            </linearGradient>
          </defs>

          {/* Geometric Precision Outer Shell */}
          <path
            d="M 1 1 L 1 19.5 L 6 14.5 L 11 23.5 L 14.5 21.8 L 9.5 12.8 L 16.5 12.8 Z"
            fill="#060A13"
            stroke={isHovered ? "#FFFFFF" : "rgba(255,255,255,0.88)"}
            strokeWidth="1.8"
            strokeLinejoin="round"
          />

          {/* Inner Neon Core Accent */}
          <path
            d="M 3 3.8 L 3 15 L 6.5 11.5 L 10.8 19.5 L 12 18.8 L 7.8 11 L 13 11 Z"
            fill="url(#cursorArrowGradient)"
            opacity={isHovered ? 1 : 0.85}
          />

          {/* Precision Tip Micro-Bead at (1, 1) */}
          <circle
            cx="1"
            cy="1"
            r={isHovered ? "2.0" : "1.5"}
            fill="#F2F6FA"
          />
        </svg>
      </motion.div>

      {/* 2. Dynamic 3D Dollar ($) Satellite with Organic Inertia & Bank Tilt (Hides Over Dollar Bot) */}
      <motion.div
        style={{
          x: satX,
          y: satY,
          translateX: "14px",
          translateY: "14px",
          rotate: smoothTilt,
        }}
        animate={{
          opacity: isOverBot ? 0 : 1,
          scale: isOverBot ? 0.3 : isClicking ? 0.82 : isHovered ? 1.25 : 1,
        }}
        transition={{ duration: 0.14 }}
        data-dollar-satellite="true"
        data-hidden-over-bot={isOverBot ? "true" : "false"}
        className="absolute top-0 left-0 pointer-events-none select-none z-20 flex items-center justify-center"
      >
        {/* Matte Precision Dollar Disc (Preserves Obsidian Medallion in Light & Dark Modes) */}
        <div
          style={{
            backgroundColor: isHovered ? "#0B1220" : "rgba(7, 11, 19, 0.94)",
          }}
          className={`w-7 h-7 rounded-full flex items-center justify-center transition-colors duration-200 ring-1 ring-slate-900/20 dark:ring-0 ${
            isHovered
              ? "border-2 border-white shadow-[0_0_12px_rgba(255,255,255,0.45)]"
              : "border border-white/75"
          }`}
        >
          {/* Vector Dollar Symbol ($) with Dual Strike-Through Spine */}
          <svg
            width="16"
            height="16"
            viewBox="-9 -9 18 18"
            fill="none"
            className="overflow-visible"
          >
            {/* Dual Spine Lines */}
            <line
              x1="-1.1"
              y1="-7.5"
              x2="-1.1"
              y2="7.5"
              stroke="#FFFFFF"
              strokeWidth={isHovered ? "1.4" : "1.2"}
              strokeLinecap="round"
            />
            <line
              x1="1.1"
              y1="-7.5"
              x2="1.1"
              y2="7.5"
              stroke="#FFFFFF"
              strokeWidth={isHovered ? "1.4" : "1.2"}
              strokeLinecap="round"
            />

            {/* S Curves with Specular Highlights */}
            <path
              d="M 3.8 -4.2 C 3.8 -6.8, -3.8 -6.8, -3.8 -3 C -3.8 -0.3, 3.8 0.3, 3.8 3 C 3.8 6.8, -3.8 6.8, -3.8 4.2"
              stroke="#FFFFFF"
              strokeWidth={isHovered ? "2.2" : "1.9"}
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            />

            {/* Inner Emerald Glow Accent */}
            <path
              d="M 3.2 -4 C 3.2 -6.2, -3.2 -6.2, -3.2 -2.8 C -3.2 -0.2, 3.2 0.2, 3.2 2.8 C 3.2 6.2, -3.2 6.2, -3.2 4"
              stroke={isHovered ? "#FFFFFF" : "#E2E8F0"}
              strokeWidth="0.8"
              strokeLinecap="round"
              fill="none"
              opacity="0.85"
            />
          </svg>
        </div>

      </motion.div>

      {/* 3. Click Monetary Yield Badges (Zero Glowing Ripples) */}
      <AnimatePresence>
        {clickBursts.map((burst) => (
          <React.Fragment key={burst.id}>
            {/* Floating Monetary Yield Badge */}
            <motion.div
              initial={{ opacity: 1, y: 0, scale: 0.85 }}
              animate={{ opacity: 0, y: -28, scale: 1.08 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.55, ease: "easeOut" }}
              style={{ left: burst.x + 8, top: burst.y - 18 }}
              className="absolute pointer-events-none font-mono text-[11px] font-bold text-[#34E8B8] tracking-tight z-40 flex items-center gap-0.5"
            >
              <span>{burst.amount}</span>
            </motion.div>
          </React.Fragment>
        ))}
      </AnimatePresence>
    </div>
  );
}
