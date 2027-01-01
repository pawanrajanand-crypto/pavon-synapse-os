"use client";

import React, { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useAccessibility } from "@/components/context/accessibility-context";

export interface FannedCardDeckProps<T> {
  items: T[];
  centerIndex?: number;
  cardWidth?: number;
  stageHeight?: number;
  spreadX?: number;
  rotateYStep?: number;
  rotateZStep?: number;
  dropYStep?: number;
  className?: string;
  ariaLabel: string;
  initialRevealed?: boolean;
  /** Dim opacity for non-hovered neighbor cards (default 0.6) */
  neighborOpacity?: number;
  /** Optional blur for non-hovered neighbor cards (default "blur(1.5px)") */
  neighborBlur?: string;
  /** Optional Y lift on hover in px (default -10) */
  hoverLiftY?: number;
  /** Optional spread multiplier when hovering a card so it never covers neighbor titles */
  hoverSpreadXFactor?: number;
  /** Exact hero hard-rule hover: scale(1.06) rotateY(0deg) translateY(-8px) with no Z/layout jump */
  exactHoverLock?: boolean;
  /** Round 3 hero rule: scale(1.06) ONLY, keeping exact original fan rotation & position */
  scaleOnlyHover?: boolean;
  getKey: (item: T, index: number) => string;
  renderCard: (
    item: T,
    state: {
      index: number;
      offset: number;
      isCenter: boolean;
      isActive: boolean;
      isDimmed: boolean;
      isMobile: boolean;
      glassClass: string;
    }
  ) => React.ReactNode;
  onCardClick?: (item: T, index: number) => void;
}

/**
 * Apple Liquid Glass Fanned Card Deck
 * - Scroll reveal: stacked -> fanned arc with cubic-bezier(.22, 1.2, .36, 1) 700ms once per section
 * - Hover: lift forward, scale max 1.06, straighten, brighten glass, reveal detail, dim neighbours 60% + slight blur
 * - Mouse parallax: fan tilts max 4deg toward cursor + moving specular sheen across glass
 * - Mobile (< lg): swipeable stacked glass deck, tap reveals
 * - 60fps transform/opacity only, respects prefers-reduced-motion
 */
export function FannedCardDeck<T>({
  items,
  centerIndex,
  cardWidth = 276,
  stageHeight = 360,
  spreadX = 205,
  rotateYStep = 14,
  rotateZStep = 2.6,
  dropYStep = 16,
  className = "",
  ariaLabel,
  initialRevealed = false,
  neighborOpacity = 0.6,
  neighborBlur = "blur(1.5px)",
  hoverLiftY = -10,
  hoverSpreadXFactor = 0.96,
  exactHoverLock = false,
  scaleOnlyHover = false,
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
  const [mobileExpandedIdx, setMobileExpandedIdx] = useState<number | null>(null);

  // Scroll-reveal once per section (also catches instant anchor jumps cleanly)
  useEffect(() => {
    if (reducedMotion || initialRevealed || revealedState) return;
    const el = sectionRef.current;
    if (!el) return;

    const checkInView = () => {
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight + 60 && rect.bottom > -60) {
        setRevealedState(true);
        return true;
      }
      return false;
    };

    if (checkInView()) return;

    const io =
      typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver(
            ([entry]) => {
              if (entry.isIntersecting) {
                setRevealedState(true);
                io?.disconnect();
              }
            },
            { threshold: 0, rootMargin: "100px 0px 100px 0px" }
          )
        : null;
    io?.observe(el);

    const onScroll = () => {
      if (checkInView()) {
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

  // Center active initial card in mobile swipe track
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

  // Mouse parallax capped at max 4deg + moving specular glass highlight (0 React re-renders)
  const handleStageMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (reducedMotion || typeof window === "undefined") return;
    if (
      window.innerWidth < 1024 ||
      !window.matchMedia("(hover: hover) and (pointer: fine)").matches
    ) {
      return;
    }
    const el = stageRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2; // -1 .. 1
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2; // -1 .. 1
    const specX = ((e.clientX - rect.left) / rect.width) * 100;
    const specY = ((e.clientY - rect.top) / rect.height) * 100;

    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(() => {
      el.style.setProperty("--fan-mx", nx.toFixed(3));
      el.style.setProperty("--fan-my", ny.toFixed(3));
      el.style.setProperty("--fan-ry", `${(nx * 4.0).toFixed(2)}deg`); // max 4deg
      el.style.setProperty("--fan-rx", `${(-ny * 2.5).toFixed(2)}deg`);
      el.style.setProperty("--spec-x", `${specX.toFixed(1)}%`);
      el.style.setProperty("--spec-y", `${specY.toFixed(1)}%`);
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
    el.style.setProperty("--spec-x", "50%");
    el.style.setProperty("--spec-y", "35%");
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
      {/* DESKTOP (lg+): Overlapping Transparent Liquid Glass Fan */}
      <div
        ref={stageRef}
        className="hidden lg:flex items-center justify-center lg-fan-stage relative w-full select-none"
        style={{ minHeight: `${stageHeight}px` }}
        onMouseMove={handleStageMouseMove}
        onMouseLeave={handleStageMouseLeave}
      >
        <div className="lg-fan-gimbal relative flex items-center justify-center w-full h-full">
          {items.map((item, idx) => {
            const offset = idx - resolvedCenter;
            const absOffset = Math.abs(offset);
            const isCenter = offset === 0;
            const isActive = hoveredIdx === idx;
            const isDimmed = hoveredIdx !== null && hoveredIdx !== idx;

            // Stacked collapsed pre-reveal -> fanned arc with Apple spring physics
            const tx = revealed ? offset * spreadX : offset * 18;
            const ty = revealed
              ? Math.pow(absOffset, 1.4) * dropYStep
              : 40 + absOffset * 8;
            const tz = revealed
              ? Math.max(-80, 50 - absOffset * 34)
              : -absOffset * 18;
            const ry = revealed ? -offset * rotateYStep : 0;
            const rz = revealed ? offset * rotateZStep : 0;

            // Hover transform modes
            const restBase = `translate3d(${tx}px, ${ty}px, ${tz}px) rotateY(${ry}deg) rotateZ(${rz}deg)`;
            const activeTransform = scaleOnlyHover
              ? `${restBase} scale(1.06)`
              : exactHoverLock
              ? `translateX(${offset * spreadX}px) scale(1.06) rotateY(0deg) translateY(-8px)`
              : `translate3d(${offset * spreadX * hoverSpreadXFactor}px, ${hoverLiftY}px, 84px) rotateY(0deg) rotateZ(0deg) scale(1.06)`;
            const restTransform = `${restBase} scale(${
              isCenter ? 1.02 : Math.max(0.90, 1 - absOffset * 0.035)
            })`;

            const edgeClass =
              offset < 0 ? "lg-edge-left" : offset > 0 ? "lg-edge-right" : "";
            const glassClass = isActive
              ? "lg-glass-card-active"
              : isCenter
              ? "lg-glass-card-center"
              : `lg-glass-card-side ${edgeClass}`;

            const zIndex = isActive ? 45 : 25 - absOffset * 4;
            const delayMs = !revealed || reducedMotion ? 0 : absOffset * 65;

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
                  opacity: !revealed ? 0.55 : isDimmed ? neighborOpacity : 1,
                  filter: isDimmed ? neighborBlur : "none",
                  transitionDelay: hoveredIdx !== null ? "0ms" : `${delayMs}ms`,
                }}
                className={`lg-fan-card ${
                  revealed ? "lg-fan-open" : ""
                } rounded-[28px] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#14C8B4]/80 ${
                  onCardClick ? "cursor-pointer" : "cursor-default"
                }`}
              >
                <div className="relative rounded-[28px] overflow-hidden">
                  {renderCard(item, {
                    index: idx,
                    offset,
                    isCenter,
                    isActive,
                    isDimmed,
                    isMobile: false,
                    glassClass,
                  })}
                  {/* Moving specular highlight across the glass */}
                  <span
                    aria-hidden="true"
                    className={`lg-card-specular pointer-events-none absolute inset-0 rounded-[28px] transition-opacity duration-300 ${
                      isActive || isCenter ? "opacity-100" : "opacity-40"
                    }`}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* MOBILE / TABLET (< lg): Swipeable Stacked Liquid Glass Deck */}
      <div className="lg:hidden relative w-full">
        <div
          ref={mobileTrackRef}
          onScroll={handleMobileScroll}
          className="fan-swipe-track flex items-stretch gap-3.5 overflow-x-auto px-5 pb-3 pt-1"
        >
          {items.map((item, idx) => {
            const offset = idx - resolvedCenter;
            const isCenter = idx === resolvedCenter;
            const isActive = mobileExpandedIdx === idx;
            const isNear = idx === mobileIdx;
            const glassClass = isActive
              ? "lg-glass-card-active"
              : isCenter
              ? "lg-glass-card-center"
              : "lg-glass-card-side";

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
                className="shrink-0 w-[83vw] max-w-[330px] rounded-[28px] overflow-hidden focus:outline-none focus-visible:ring-2 focus-visible:ring-[#14C8B4]/80 cursor-pointer"
                style={{
                  scrollSnapAlign: "center",
                  opacity: isNear || isActive ? 1 : 0.72,
                  transform: isNear || isActive ? "scale(1) translateZ(0)" : "scale(0.95) translateZ(0)",
                  clipPath: "inset(0 round 28px)",
                  WebkitClipPath: "inset(0 round 28px)",
                  isolation: "isolate",
                  transition: reducedMotion
                    ? "none"
                    : "transform 280ms cubic-bezier(0.22,1.2,0.36,1), opacity 220ms ease",
                }}
              >
                {renderCard(item, {
                  index: idx,
                  offset,
                  isCenter,
                  isActive,
                  isDimmed: false,
                  isMobile: true,
                  glassClass,
                })}
              </div>
            );
          })}
        </div>

        {/* Glass Pill Swipe Controls */}
        <div className="mt-2 flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => scrollMobileTo(mobileIdx - 1)}
            disabled={mobileIdx <= 0}
            aria-label="Previous card"
            className="lg-btn-pill w-8 h-8 flex items-center justify-center disabled:opacity-35 cursor-pointer"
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
                    ? "w-5 bg-[#14C8B4]"
                    : "w-1.5 bg-white/25"
                }`}
              />
            ))}
          </div>

          <button
            type="button"
            onClick={() => scrollMobileTo(mobileIdx + 1)}
            disabled={mobileIdx >= count - 1}
            aria-label="Next card"
            className="lg-btn-pill w-8 h-8 flex items-center justify-center disabled:opacity-35 cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
