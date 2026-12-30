"use client";

import { useMotionValue } from "framer-motion";
import React, { useState, useEffect, MouseEvent, useId } from "react";
import { useMotionTemplate, motion, MotionValue } from "framer-motion";
import { cn } from "@/lib/utils";
import { Lock, ShieldCheck, Key } from "lucide-react";

const characters =
  "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*()_+~`|}{[]:;?><,./-=";

const initialDeterministicString = characters.repeat(20);

export const EvervaultCard = ({
  text = "PHI ENCRYPTED",
  className,
}: {
  text?: string;
  className?: string;
}) => {
  const mouseX = useMotionValue(200);
  const mouseY = useMotionValue(200);

  const [randomString, setRandomString] = useState(initialDeterministicString);
  const [activeKey, setActiveKey] = useState("AES-256-GCM");
  const patternId = useId();

  const cardRef = React.useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);

  // Only scramble ciphertext while visible in the viewport (zero off-screen scroll CPU drain)
  useEffect(() => {
    const el = cardRef.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold: 0.05 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!inView) return;
    const cipherInterval = setInterval(() => {
      setRandomString(generateRandomString(1600));
    }, 220);

    // Dynamic rotating key simulation every 3 seconds
    const keyInterval = setInterval(() => {
      const keys = ["AES-256-GCM", "SAFE-HARBOR-45CFR", "CHACHA20-POLY", "HMAC-SHA512"];
      setActiveKey((prev) => {
        const nextIdx = (keys.indexOf(prev) + 1) % keys.length;
        return keys[nextIdx];
      });
    }, 3000);

    return () => {
      clearInterval(cipherInterval);
      clearInterval(keyInterval);
    };
  }, [inView]);

  function onMouseMove({ currentTarget, clientX, clientY }: MouseEvent<HTMLDivElement>) {
    const { left, top } = currentTarget.getBoundingClientRect();
    mouseX.set(clientX - left);
    mouseY.set(clientY - top);
  }

  return (
    <div
      ref={cardRef}
      className={cn(
        "p-0.5 bg-transparent aspect-square flex items-center justify-center w-full h-full relative select-none",
        className
      )}
    >
      <div
        onMouseMove={onMouseMove}
        className="group/card rounded-3xl w-full relative overflow-hidden bg-[#050811] border border-[#1E293B] hover:border-[#35E8FF]/50 flex items-center justify-center h-full shadow-2xl transition-all hover:shadow-[0_0_35px_rgba(53,232,255,0.18)]"
      >
        {/* Cybernetic Corner Brackets */}
        <div className="absolute top-2.5 left-2.5 w-3 h-3 border-t-2 border-l-2 border-[#35E8FF]/60 pointer-events-none z-20" />
        <div className="absolute top-2.5 right-2.5 w-3 h-3 border-t-2 border-r-2 border-[#35E8FF]/60 pointer-events-none z-20" />
        <div className="absolute bottom-2.5 left-2.5 w-3 h-3 border-b-2 border-l-2 border-white/60 pointer-events-none z-20" />
        <div className="absolute bottom-2.5 right-2.5 w-3 h-3 border-b-2 border-r-2 border-white/60 pointer-events-none z-20" />

        {/* Ambient background matrix visible immediately on first visit */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none opacity-25 group-hover/card:opacity-40 transition-opacity" aria-hidden="true">
          <p className="absolute inset-0 text-[10px] leading-3 break-words font-mono font-bold text-[#35E8FF]/60 select-none" aria-hidden="true">
            {randomString}
          </p>
        </div>

        {/* Vertical laser scanline passing through */}
        <div className="absolute inset-x-0 h-24 bg-gradient-to-b from-transparent via-[#20D9B7]/15 to-transparent pointer-events-none animate-pulse -translate-y-full [animation:scanline_5s_ease-in-out_infinite]" />

        {/* Interactive hover spotlight enhancement */}
        <CardPattern
          patternId={patternId}
          mouseX={mouseX}
          mouseY={mouseY}
          randomString={randomString}
        />

        {/* Center Holographic Cryptographic Enclave Emblem */}
        <div className="relative z-10 flex items-center justify-center pointer-events-none">
          <div className="relative h-48 w-48 sm:h-52 sm:w-52 rounded-full flex items-center justify-center text-white">
            {/* Outer rotating dashed ring */}
            <div className="absolute inset-0 rounded-full border border-dashed border-[#35E8FF]/40 animate-[spin_24s_linear_infinite]" />
            
            {/* Inner counter-rotating dotted ring */}
            <div className="absolute inset-2.5 rounded-full border border-dotted border-white/50 animate-[spin_18s_linear_infinite_reverse]" />

            {/* Glowing radial core */}
            <div className="absolute inset-5 rounded-full bg-gradient-to-b from-[#0B1528] to-[#040812] border border-[#35E8FF]/30 shadow-[0_0_30px_rgba(53,232,255,0.25)] backdrop-blur-md" />

            {/* Content inside the core */}
            <div className="relative z-20 flex flex-col items-center justify-center text-center p-3">
              {/* Pulsing Lock Icon with Radiant Halo */}
              <div className="relative mb-2">
                <span className="absolute -inset-1 rounded-full bg-[#20D9B7]/30 blur-md animate-ping" />
                <div className="relative p-2.5 rounded-full bg-[#081324] border border-white/50 text-[#20D9B7] shadow-[0_0_15px_rgba(255,255,255,0.45)]">
                  <Lock className="w-6 h-6 text-[#35E8FF]" />
                </div>
              </div>

              {/* PHI Encrypted Badge */}
              <div className="px-3 py-0.5 rounded-md bg-[#0D242B] border border-white/40 shadow-inner mb-1">
                <span className="text-[#F3FAFF] text-xs sm:text-sm font-mono font-bold tracking-wider text-glow-cyan uppercase">
                  {text}
                </span>
              </div>

              {/* Zero Retention Mode */}
              <div className="flex items-center gap-1 text-[10px] font-mono text-emerald-400 font-semibold">
                <ShieldCheck className="w-3 h-3 text-[#20D9B7]" />
                <span>Zero Retention Mode</span>
              </div>

              {/* Dynamic Enclave Key Chip */}
              <div className="mt-1.5 flex items-center gap-1 px-2 py-0.5 rounded bg-[#09101E] border border-[#1E293B] text-[9px] font-mono text-[#35E8FF]/80">
                <Key className="w-2.5 h-2.5 text-[#35E8FF]" />
                <span>{activeKey}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export function CardPattern({
  mouseX,
  mouseY,
  randomString,
}: {
  patternId: string;
  mouseX: MotionValue<number>;
  mouseY: MotionValue<number>;
  randomString: string;
}) {
  const maskImage = useMotionTemplate`radial-gradient(280px at ${mouseX}px ${mouseY}px, white, transparent 80%)`;
  const style = { maskImage, WebkitMaskImage: maskImage };

  return (
    <div className="pointer-events-none" aria-hidden="true">
      <motion.div
        className="absolute inset-0 rounded-2xl bg-gradient-to-r from-[#20D9B7] to-[#35E8FF] opacity-0 group-hover/card:opacity-100 backdrop-blur-md transition-opacity duration-300"
        style={style}
      />
      <motion.div
        className="absolute inset-0 rounded-2xl opacity-0 mix-blend-overlay group-hover/card:opacity-100 transition-opacity duration-300 overflow-hidden"
        style={style}
      >
        <p className="absolute inset-0 text-[10px] leading-3 break-words font-mono font-bold text-white" aria-hidden="true">
          {randomString}
        </p>
      </motion.div>
    </div>
  );
}

export const generateRandomString = (length: number) => {
  let result = "";
  for (let i = 0; i < length; i++) {
    result += characters.charAt(Math.floor(Math.random() * characters.length));
  }
  return result;
};
