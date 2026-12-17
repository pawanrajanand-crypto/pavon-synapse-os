"use client";

import React, { useEffect, useState, useRef, useCallback } from "react";
import { cn } from "@/lib/utils";

export const InfiniteMovingCards = ({
  items,
  direction = "left",
  speed = "fast",
  pauseOnHover = true,
  className,
}: {
  items: {
    quote: string;
    name: string;
    title: string;
    category?: string;
  }[];
  direction?: "left" | "right";
  speed?: "fast" | "normal" | "slow";
  pauseOnHover?: boolean;
  className?: string;
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const scrollerRef = useRef<HTMLUListElement>(null);
  const [start, setStart] = useState(false);

  const getDirection = useCallback(() => {
    if (containerRef.current) {
      if (direction === "left") {
        containerRef.current.style.setProperty(
          "--animation-direction",
          "forwards"
        );
      } else {
        containerRef.current.style.setProperty(
          "--animation-direction",
          "reverse"
        );
      }
    }
  }, [direction]);

  const getSpeed = useCallback(() => {
    if (containerRef.current) {
      if (speed === "fast") {
        containerRef.current.style.setProperty("--animation-duration", "20s");
      } else if (speed === "normal") {
        containerRef.current.style.setProperty("--animation-duration", "40s");
      } else {
        containerRef.current.style.setProperty("--animation-duration", "80s");
      }
    }
  }, [speed]);

  const addAnimation = useCallback(() => {
    if (containerRef.current && scrollerRef.current) {
      const scrollerContent = Array.from(scrollerRef.current.children);

      scrollerContent.forEach((item) => {
        const duplicatedItem = item.cloneNode(true) as HTMLElement;
        duplicatedItem.setAttribute("aria-hidden", "true");
        if (scrollerRef.current) {
          scrollerRef.current.appendChild(duplicatedItem);
        }
      });

      getDirection();
      getSpeed();
      setStart(true);
    }
  }, [getDirection, getSpeed]);

  useEffect(() => {
    addAnimation();
  }, [addAnimation]);

  return (
    <div
      ref={containerRef}
      className={cn(
        "scroller relative z-20 max-w-7xl overflow-hidden [mask-image:linear-gradient(to_right,transparent,white_15%,white_85%,transparent)]",
        className
      )}
    >
      <ul
        ref={scrollerRef}
        className={cn(
          "flex min-w-full shrink-0 gap-4 py-4 w-max flex-nowrap",
          start && "animate-scroll",
          pauseOnHover && "hover:[animation-play-state:paused]"
        )}
      >
        {items.map((item, idx) => (
          <li
            key={item.name + idx}
            className="w-[280px] sm:w-[320px] max-w-full relative rounded-xl border border-[#223356] bg-[#0B1220]/90 px-5 py-4 shrink-0 transition-colors hover:border-[#2DE1C2]/40"
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-mono text-[#2DE1C2] bg-[#2DE1C2]/10 px-2 py-0.5 rounded border border-[#2DE1C2]/20">
                {item.category || "EHR / PM"}
              </span>
              <span className="text-[10px] text-slate-400 uppercase tracking-wider font-mono">
                Interoperability Spec
              </span>
            </div>
            <h4 className="font-heading text-sm font-medium text-white tracking-tight">{item.name}</h4>
            <p className="text-xs text-slate-400 mt-1 line-clamp-2 leading-relaxed">
              {item.quote}
            </p>
            <div className="mt-3 pt-2 border-t border-[#223356]/60 flex items-center justify-between text-[11px] text-slate-400 font-mono">
              <span>{item.title}</span>
              <span className="text-emerald-400 font-medium">Verified Adapter</span>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
};
