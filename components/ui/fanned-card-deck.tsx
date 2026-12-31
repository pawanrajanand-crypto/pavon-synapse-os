"use client";

import React, { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useAccessibility } from "@/components/context/accessibility-context";

export interface FannedCardDeckProps<T> {
  items: T[];
  /** Index of the upright center hero card (defaults to middle item) */
  centerIndex?: number;
  /** Desktop card width in px (defaults to 272) */
  cardWidth?: number;
  /** Minimum height of the desktop fanned arc stage in px */
  stageHeight?: number;
  /** Horizontal step between neighboring overlapping cards in px */
  spreadX?: number;
  /** Rotation away from center per card step (degrees) */
  rotateYStep?: number;
  /** Subtle fan tilt per card step (degrees) */
  rotateZStep?: number;
  /** Vertical arc drop per step^1.5 (px) */
  dropYStep?: number;
  /** Optional class for wrapper */
  className?: string;
  /** Accessible group label */
  ariaLabel: string;
  /** Start already revealed (e.g., Hero above the fold) */
  initialRevealed?: boolean;
  /** Optional key extractor */
  getKey: (item: T, index: number) => string;
  /** Render card body — receives interactive state so hidden details reveal on hover/tap */
  renderCard: (
    item: T,
    state: {
      index: number;
      isCenter: boolean;
      isActive: boolean;
      isDimmed: boolean;
      isMobile: boolean;
    }
  ) => React.ReactNode;
  /** Optional click handler (on mobile first tap reveals details) */
  onCardClick?: (item: T, index: number) => void;
}

const AMBIENT_MOTES = [
  { left: "12%", top: "18%", size: 4, dur: "5.2s", delay: "0s" },
  { left: "24%", top: "74%", size: 3, dur: "6.4s", delay: "-1.4s" },
  { left: "38%", top: "14%", size: 5, dur: "5.8s", delay: "-2.1s" },
  { left: "62%", top: "16%", size: 3, dur: "6.9s", delay: "-0.8s" },
  { left: "78%", top: "72%", size: 4, dur: "5.6s", delay: "-3.0s" },
  { left: "89%", top: "24%", size: 3, dur: "6.1s", delay: "-1.9s" },
] as const;

/**
 * 7D Spatial Fanned-Card / Arc Deck (Pure CSS 3D — 60fps GPU-Only, 0 WebGL)
 * - D1: 3D perspective receding grid floor + volumetric drifting teal aura
 * - D2: Live rAF mouse-move gimbal tilt parallax (0 React re-renders per mousemove)
 * - D3: Continuous staggered 3D card breathing (pauses on hovered card)
 * - D4: Optical teal light-sweep sheen + delicate scanlines + lock-on corner brackets
 * - D5: Deep-space scroll reveal (flies forward from Z=-180px rotateX(22deg) into arc)
 * - D6: Counter-rotating orbital telemetry rings + floating ambient depth motes
 * - D7: Dramatic hover separation (lifts Z=+132px flat; siblings recede & dim to 0.40)
 */
export function FannedCardDeck<T>({
  items,
  centerIndex,
  cardWidth = 272,
  stageHeight = 420,
  spreadX = 192,
  rotateYStep = 14,
  rotateZStep = 3.2,
  dropYStep = 18,
  className = "",
  ariaLabel,
  initialRevealed = false,
  getKey,
  renderCard,
  onCardClick,
}: FannedCardDeckProps<T>) {
  const { reducedMotion } = useAccessibility();
  const sectionRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const mobileTrackRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef<number>(0);

  const count = items.length;
  const resolvedCenter =
    centerIndex !== undefined ? centerIndex : Math.floor((count - 1) / 2);

  const [revealedState, setRevealedState] = useState(
    () =>
      initialRevealed ||
      reducedMotion ||
      (typeof window !== "undefined" && typeof IntersectionObserver === "undefined")
  );
  const revealed = revealedState || reducedMotion || initialRevealed;
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [mobileIdx, setMobileIdx] = useState<number>(resolvedCenter);
  const [mobileExpandedIdx, setMobileExpandedIdx] = useState<number | null>(
    resolvedCenter
  );

  // Scroll-reveal fan expansion (deep-space fly-in into curved 3D arc)
  // Also handles instant anchor jumps (#gates, #offers, etc.) cleanly.
  useEffect(() => {
    if (reducedMotion || initialRevealed || revealedState) return;
    const el = sectionRef.current;
    if (!el) return;

    const checkIfInView = () => {
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight + 80 && rect.bottom > -80) {
        setRevealedState(true);
        return true;
      }
      return false;
    };

    if (checkIfInView()) return;

    const io =
      typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver(
            ([entry]) => {
              if (entry.isIntersecting) {
                setRevealedState(true);
                io?.disconnect();
              }
            },
            { threshold: 0, rootMargin: "120px 0px 120px 0px" }
          )
        : null;
    io?.observe(el);

    const onScroll = () => {
      if (checkIfInView()) {
        io?.disconnect();
        window.removeEventListener("scroll", onScroll);
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      io?.disconnect();
      window.removeEventListener("scroll", onScroll);
    };
  }, [reducedMotion, initialRevealed, revealedState]);

  // Center the initial mobile card cleanly inside the swipe track
  useEffect(() => {
    const track = mobileTrackRef.current;
    if (!track) return;
    const child = track.children[resolvedCenter] as HTMLElement | undefined;
    if (child) {
      const targetLeft =
        child.offsetLeft - (track.clientWidth - child.clientWidth) / 2;
      track.scrollLeft = Math.max(0, targetLeft);
    }
  }, [resolvedCenter]);

  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  // Live rAF 7D gimbal parallax writing CSS vars straight to DOM (0 state updates!)
  const handleStageMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (reducedMotion || typeof window === "undefined") return;
    if (window.innerWidth < 1024 || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
      return;
    }
    const el = stageRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2; // -1 .. 1
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2; // -1 .. 1

    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(() => {
      el.style.setProperty("--fan-mx", nx.toFixed(3));
      el.style.setProperty("--fan-my", ny.toFixed(3));
      el.style.setProperty("--fan-ry", `${(nx * 5.2).toFixed(2)}deg`);
      el.style.setProperty("--fan-rx", `${(-ny * 3.4).toFixed(2)}deg`);
    });
  };

  const handleStageMouseLeave = () => {
    setHoveredIdx(null);
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    const el = stageRef.current;
    if (!el) return;
    el.style.setProperty("--fan-mx", "0");
    el.style.setProperty("--fan-my", "0");
    el.style.setProperty("--fan-rx", "0deg");
    el.style.setProperty("--fan-ry", "0deg");
  };

  const scrollMobileTo = (nextIdx: number) => {
    const clamped = Math.max(0, Math.min(count - 1, nextIdx));
    setMobileIdx(clamped);
    setMobileExpandedIdx(clamped);
    const track = mobileTrackRef.current;
    const child = track?.children[clamped] as HTMLElement | undefined;
    if (track && child) {
      const targetLeft =
        child.offsetLeft - (track.clientWidth - child.clientWidth) / 2;
      track.scrollTo({
        left: Math.max(0, targetLeft),
        behavior: reducedMotion ? "auto" : "smooth",
      });
    }
  };

  const handleMobileScroll = () => {
    const track = mobileTrackRef.current;
    if (!track) return;
    const center = track.scrollLeft + track.clientWidth / 2;
    let closest = 0;
    let bestDist = Infinity;
    Array.from(track.children).forEach((node, idx) => {
      const el = node as HTMLElement;
      const elCenter = el.offsetLeft + el.clientWidth / 2;
      const dist = Math.abs(elCenter - center);
      if (dist < bestDist) {
        bestDist = dist;
        closest = idx;
      }
    });
    if (closest !== mobileIdx) setMobileIdx(closest);
  };

  return (
    <div ref={sectionRef} className={`relative w-full ${className}`} aria-label={ariaLabel}>
      {/* DESKTOP (lg+): 7D Spatial Perspective Stage */}
      <div
        ref={stageRef}
        className="hidden lg:flex items-center justify-center fan-stage-perspective relative w-full select-none overflow-visible"
        style={{ minHeight: `${stageHeight}px` }}
        onMouseMove={handleStageMouseMove}
        onMouseLeave={handleStageMouseLeave}
      >
        {/* D1: Volumetric Drifting Teal Aurora Pool */}
        <div
          aria-hidden="true"
          className="fan-aurora pointer-events-none absolute inset-x-[14%] bottom-[-24px] h-[260px] rounded-full blur-3xl"
          style={{
            background:
              "radial-gradient(ellipse at center, rgba(52,232,184,0.22) 0%, rgba(14,165,164,0.08) 45%, transparent 74%)",
          }}
        />

        {/* D1: Receding 3D Perspective Grid Floor */}
        <div
          aria-hidden="true"
          className="fan-3d-floor pointer-events-none absolute inset-x-[-10%] bottom-[-76px] h-[340px]"
        />

        {/* D6: Counter-Rotating 3D Orbital Telemetry Rings */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-visible"
        >
          <div className="fan-orbit-ring absolute w-[760px] h-[760px] rounded-full border border-dashed border-[#34E8B8]/40">
            <span className="absolute -top-1.5 left-1/2 -translate-x-1/2 w-2.5 h-2.5 rounded-full bg-[#34E8B8] shadow-[0_0_16px_rgba(52,232,184,0.95)]" />
            <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-2 h-2 rounded-full bg-[#F2C97D] shadow-[0_0_12px_rgba(242,201,125,0.85)]" />
          </div>
          <div className="fan-orbit-ring-rev absolute w-[960px] h-[960px] rounded-full border border-[#34E8B8]/22">
            <span className="absolute top-1/2 -left-1.5 -translate-y-1/2 w-2 h-2 rounded-full bg-[#FB7D95] shadow-[0_0_12px_rgba(251,125,149,0.9)]" />
            <span className="absolute top-1/2 -right-1.5 -translate-y-1/2 w-2 h-2 rounded-full bg-[#34E8B8] shadow-[0_0_12px_rgba(52,232,184,0.9)]" />
          </div>
        </div>

        {/* D6: Floating Ambient Depth Motes */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          {AMBIENT_MOTES.map((mote, i) => (
            <span
              key={i}
              style={{
                left: mote.left,
                top: mote.top,
                width: `${mote.size}px`,
                height: `${mote.size}px`,
                ["--mote-dur" as string]: mote.dur,
                ["--mote-delay" as string]: mote.delay,
              }}
              className="fan-mote absolute rounded-full bg-[#34E8B8]/80 shadow-[0_0_10px_rgba(52,232,184,0.9)]"
            />
          ))}
        </div>

        {/* D2: Live Cursor-Tilt 3D Gimbal Holding the Overlapping Card Arc */}
        <div className="fan-gimbal relative flex items-center justify-center w-full h-full z-10">
          {items.map((item, idx) => {
            const offset = idx - resolvedCenter;
            const absOffset = Math.abs(offset);
            const isCenter = offset === 0;
            const isActive = hoveredIdx === idx;
            const isDimmed = hoveredIdx !== null && hoveredIdx !== idx;

            // D5: Deep-space collapsed entry vs wide fanned 3D arc
            const tx = revealed
              ? offset * spreadX
              : offset * Math.min(26, spreadX * 0.12);
            const ty = revealed
              ? Math.pow(absOffset, 1.45) * dropYStep
              : 84 + absOffset * 14;
            const tz = revealed
              ? isDimmed
                ? Math.max(-150, 12 - absOffset * 48)
                : Math.max(-96, 70 - absOffset * 42)
              : -180 - absOffset * 32;
            const rx = revealed ? 0 : 22;
            const ry = revealed ? -offset * rotateYStep : -offset * 6;
            const rz = revealed ? offset * rotateZStep : offset * 1.2;

            // D7: Dramatic hover separation — lift +132px forward, flatten, scale up
            const activeTransform =
              `translate3d(${offset * spreadX * 0.92}px, -22px, 132px) rotateX(0deg) rotateY(0deg) rotateZ(0deg) scale(1.075)`;
            const restTransform =
              `translate3d(${tx}px, ${ty}px, ${tz}px) rotateX(${rx}deg) rotateY(${ry}deg) rotateZ(${rz}deg) scale(${
                isDimmed
                  ? Math.max(0.84, 0.94 - absOffset * 0.04)
                  : isCenter
                  ? 1.03
                  : Math.max(0.88, 1 - absOffset * 0.04)
              })`;

            const zIndex = isActive ? 60 : 30 - absOffset * 5;
            const delayMs = !revealed || reducedMotion ? 0 : absOffset * 55;

            const breatheVars = {
              ["--b-amp" as string]: `${-(6 + (idx % 3) * 3)}px`,
              ["--b-z" as string]: `${6 + (idx % 2) * 8}px`,
              ["--b-rot" as string]: `${offset >= 0 ? 0.65 : -0.65}deg`,
              ["--b-dur" as string]: `${5.0 + (idx % 4) * 0.7}s`,
              ["--b-delay" as string]: `${-(idx * 1.1)}s`,
            } as React.CSSProperties;

            return (
              <div
                key={getKey(item, idx)}
                onMouseEnter={() => setHoveredIdx(idx)}
                onFocus={() => setHoveredIdx(idx)}
                onBlur={(e) => {
                  if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
                    setHoveredIdx((prev) => (prev === idx ? null : prev));
                  }
                }}
                onClick={() => onCardClick?.(item, idx)}
                tabIndex={0}
                role={onCardClick ? "button" : "article"}
                style={{
                  position: "absolute",
                  width: `${cardWidth}px`,
                  zIndex,
                  transform: isActive ? activeTransform : restTransform,
                  opacity: !revealed ? 0.55 : isDimmed ? 0.42 : 1,
                  filter: isDimmed ? "saturate(0.6) brightness(0.82)" : "none",
                  transitionDelay: hoveredIdx !== null ? "0ms" : `${delayMs}ms`,
                }}
                className={`fan-card-item ${
                  revealed ? "fan-revealed" : ""
                } rounded-2xl focus:outline-none focus-visible:ring-2 focus-visible:ring-[#34E8B8]/80 ${
                  onCardClick ? "cursor-pointer" : "cursor-default"
                }`}
              >
                {/* D3: Organic staggered 3D float (pauses cleanly when active/hovered) */}
                <div
                  style={breatheVars}
                  className={`fan-breathe-inner relative rounded-2xl overflow-hidden ${
                    isActive ? "fan-breathe-paused" : ""
                  }`}
                >
                  {renderCard(item, {
                    index: idx,
                    isCenter,
                    isActive,
                    isDimmed,
                    isMobile: false,
                  })}

                  {/* D4: Delicate scanline grain + moving teal glass glint on center / active */}
                  <span
                    aria-hidden="true"
                    className="fan-scanlines pointer-events-none absolute inset-0 rounded-2xl opacity-50"
                  />
                  {(isCenter || isActive) && (
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 overflow-hidden rounded-2xl"
                    >
                      <span className="fan-glass-sweep" />
                    </span>
                  )}

                  {/* D4: Precision corner lock-on brackets flare when card is active */}
                  {isActive && (
                    <>
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute top-1.5 left-1.5 w-3.5 h-3.5 border-t-2 border-l-2 border-[#34E8B8] rounded-tl-[4px]"
                      />
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute top-1.5 right-1.5 w-3.5 h-3.5 border-t-2 border-r-2 border-[#34E8B8] rounded-tr-[4px]"
                      />
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute bottom-1.5 left-1.5 w-3.5 h-3.5 border-b-2 border-l-2 border-[#34E8B8] rounded-bl-[4px]"
                      />
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute bottom-1.5 right-1.5 w-3.5 h-3.5 border-b-2 border-r-2 border-[#34E8B8] rounded-br-[4px]"
                      />
                    </>
                  )}
                </div>

                {/* D7: Soft floating floor reflection shadow beneath active/center card */}
                <span
                  aria-hidden="true"
                  className={`pointer-events-none absolute inset-x-4 -bottom-5 h-5 rounded-full blur-xl transition-opacity duration-300 ${
                    isActive
                      ? "opacity-90 bg-[#34E8B8]/40"
                      : isCenter
                      ? "opacity-45 bg-[#34E8B8]/25"
                      : "opacity-0"
                  }`}
                />
              </div>
            );
          })}
        </div>
      </div>

      {/* MOBILE / TABLET (< lg): Swipeable Stacked Deck with Tap-to-Reveal */}
      <div className="lg:hidden relative w-full">
        <div
          ref={mobileTrackRef}
          onScroll={handleMobileScroll}
          className="fan-swipe-track flex items-stretch gap-3.5 overflow-x-auto px-6 pb-4 pt-2"
        >
          {items.map((item, idx) => {
            const isCenter = idx === resolvedCenter;
            const isActive = mobileExpandedIdx === idx;
            const isNear = idx === mobileIdx;

            return (
              <div
                key={getKey(item, idx)}
                onClick={() => {
                  setMobileExpandedIdx((prev) => (prev === idx ? null : idx));
                  setMobileIdx(idx);
                  onCardClick?.(item, idx);
                }}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setMobileExpandedIdx((prev) => (prev === idx ? null : idx));
                    onCardClick?.(item, idx);
                  }
                }}
                style={{
                  scrollSnapAlign: "center",
                  opacity: isNear || isActive ? 1 : 0.72,
                  transform: isNear || isActive ? "scale(1)" : "scale(0.95)",
                  transition: reducedMotion ? "none" : "transform 220ms ease, opacity 220ms ease",
                }}
                className="shrink-0 w-[82vw] max-w-[324px] rounded-2xl focus:outline-none focus-visible:ring-2 focus-visible:ring-[#34E8B8]/80 cursor-pointer"
              >
                {renderCard(item, {
                  index: idx,
                  isCenter,
                  isActive,
                  isDimmed: false,
                  isMobile: true,
                })}
              </div>
            );
          })}
        </div>

        {/* Clean Swipe Controls + Indicator Dots */}
        <div className="mt-2 flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => scrollMobileTo(mobileIdx - 1)}
            disabled={mobileIdx <= 0}
            aria-label="Previous card"
            className="w-8 h-8 rounded-lg bg-[#081122] border border-white/[0.12] text-slate-300 disabled:opacity-35 flex items-center justify-center cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <div className="flex items-center gap-1.5" role="tablist" aria-label="Deck position">
            {items.map((item, idx) => (
              <button
                key={getKey(item, idx)}
                type="button"
                role="tab"
                aria-selected={idx === mobileIdx}
                aria-label={`Card ${idx + 1} of ${count}`}
                onClick={() => scrollMobileTo(idx)}
                className={`h-1.5 rounded-full transition-all cursor-pointer ${
                  idx === mobileIdx
                    ? "w-5 bg-[#34E8B8]"
                    : "w-1.5 bg-white/[0.22]"
                }`}
              />
            ))}
          </div>

          <button
            type="button"
            onClick={() => scrollMobileTo(mobileIdx + 1)}
            disabled={mobileIdx >= count - 1}
            aria-label="Next card"
            className="w-8 h-8 rounded-lg bg-[#081122] border border-white/[0.12] text-slate-300 disabled:opacity-35 flex items-center justify-center cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
        <p className="mt-1.5 text-center text-[10px] font-mono text-slate-400 uppercase tracking-[0.10em]">
          Swipe · Tap card to inspect
        </p>
      </div>
    </div>
  );
}
