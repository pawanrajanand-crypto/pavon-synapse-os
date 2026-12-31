"use client";

import React, { useId } from "react";
import { cn } from "@/lib/utils";

export interface BrandLogoProps {
  className?: string;
  size?: number;
  showText?: boolean;
  variant?: "cyber-clinical" | "reference-neon";
  animated?: boolean;
}

/**
 * CircuitTreeIcon - Scalable Vector Representation of the Causal AI Circuit Tree
 * Directly derived from the high-performance processor and electronic circuit tree artwork.
 * Represents:
 *  - Roots: Deep EHR operative notes, ANSI 835 EDI feeds, and 1,200+ payer policy guidelines
 *  - Microprocessor: Deterministic Causal AI Inference Engine & Hardware Security Enclave (0.14ms attribution)
 *  - 3 Trunk Bus Conduits: Live telemetry & claims transmission pipeline with directional pulse flow
 *  - Canopy: The 7 Healthcare Denial Classification Categories branching into resolved claim outcomes & recovered dollars
 */
export function CircuitTreeIcon({
  size = 32,
  className,
  variant = "cyber-clinical",
  animated = true,
}: {
  size?: number;
  className?: string;
  variant?: "cyber-clinical" | "reference-neon";
  animated?: boolean;
}) {
  const rawId = useId();
  const id = rawId.replace(/[^a-zA-Z0-9_-]/g, "");

  const isNeon = variant === "reference-neon";

  return (
    <svg
      viewBox="0 0 626 885"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      style={{ width: size, height: (size * 885) / 626 }}
      className={cn("shrink-0 select-none", className)}
      aria-label="Denial Control Room Causal Circuit Tree Logo"
    >
      <defs>
        {/* Glow Filters (tuned radius for crisp GPU compositing at navbar/footer sizes) */}
        <filter id={`glow_${id}`} x="-25%" y="-25%" width="150%" height="150%">
          <feGaussianBlur in="SourceGraphic" stdDeviation="2.2" result="blur1" />
          <feMerge>
            <feMergeNode in="blur1" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>

        <filter id={`nodeGlow_${id}`} x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur in="SourceGraphic" stdDeviation="2" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>

        {/* Halo Gradients */}
        <radialGradient id={`halo_${id}`} cx="50%" cy="50%" r="50%">
          {isNeon ? (
            <>
              <stop offset="0%" stopColor="#FF5C93" stopOpacity="0.85" />
              <stop offset="35%" stopColor="#FF2A6D" stopOpacity="0.45" />
              <stop offset="70%" stopColor="#FF6584" stopOpacity="0.12" />
              <stop offset="100%" stopColor="#FF6584" stopOpacity="0" />
            </>
          ) : (
            <>
              <stop offset="0%" stopColor="#35E8FF" stopOpacity="0.85" />
              <stop offset="35%" stopColor="#0284C7" stopOpacity="0.4" />
              <stop offset="70%" stopColor="#20D9B7" stopOpacity="0.15" />
              <stop offset="100%" stopColor="#20D9B7" stopOpacity="0" />
            </>
          )}
        </radialGradient>

        {/* Aura Trace Gradients */}
        <linearGradient id={`auraGrad_${id}`} x1="0" y1="750" x2="0" y2="100" gradientUnits="userSpaceOnUse">
          {isNeon ? (
            <>
              <stop offset="0%" stopColor="#FF5388" />
              <stop offset="40%" stopColor="#FFA2BE" />
              <stop offset="75%" stopColor="#E0F2FE" />
              <stop offset="100%" stopColor="#BAE6FD" />
            </>
          ) : (
            <>
              <stop offset="0%" stopColor="#FF6B00" />
              <stop offset="22%" stopColor="#FF8A00" />
              <stop offset="48%" stopColor="#35E8FF" />
              <stop offset="82%" stopColor="#20D9B7" />
              <stop offset="100%" stopColor="#FFFFFF" />
            </>
          )}
        </linearGradient>

        {/* Metallic Chip Sheen */}
        <linearGradient id={`chipSheen_${id}`} x1="275" y1="565" x2="350" y2="635" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.95" />
          <stop offset="25%" stopColor="#BAE6FD" stopOpacity="0.85" />
          <stop offset="55%" stopColor="#0284C7" stopOpacity="0.75" />
          <stop offset="100%" stopColor="#03254C" stopOpacity="0.98" />
        </linearGradient>

        {/* Master Circuit Geometry */}
        <g id={`circuitGeom_${id}`}>
          {/* 3 Trunk Conduits */}
          <line x1="295" y1="565" x2="295" y2="395" />
          <line x1="313" y1="565" x2="313" y2="290" />
          <line x1="331" y1="565" x2="331" y2="395" />

          {/* Twin Crown Spires */}
          <path d="M 313 290 L 297 274 L 297 150 L 311 136 L 311 100" />
          <path d="M 313 290 L 329 274 L 329 150 L 315 136 L 315 100" />

          {/* Crown Spire Horns */}
          <path d="M 297 195 L 273 171 L 273 125" />
          <path d="M 329 195 L 353 171 L 353 125" />

          {/* Crown Mid Spurs */}
          <path d="M 297 245 L 273 269 L 273 235" />
          <path d="M 329 245 L 353 269 L 353 235" />

          {/* Left Inner Branch */}
          <path d="M 295 395 L 265 365 L 265 285" />
          <path d="M 265 285 L 285 265 L 285 210" />
          <path d="M 265 285 L 225 245 L 225 185" />
          <path d="M 225 220 L 245 200 L 245 155" />

          {/* Right Inner Branch */}
          <path d="M 331 395 L 361 365 L 361 285" />
          <path d="M 361 285 L 341 265 L 341 210" />
          <path d="M 361 285 L 401 245 L 401 185" />
          <path d="M 401 220 L 381 200 L 381 155" />

          {/* Left Outer Canopy Wings */}
          <path d="M 265 365 L 210 310 L 210 250 L 170 210 L 170 160" />
          <path d="M 210 280 L 180 250 L 180 220" />
          <path d="M 265 365 L 180 365 L 140 325 L 140 245" />
          <path d="M 180 365 L 150 395 L 120 395 L 95 370 L 95 285" />
          <path d="M 140 295 L 115 270 L 115 240" />

          {/* Right Outer Canopy Wings */}
          <path d="M 361 365 L 416 310 L 416 250 L 456 210 L 456 160" />
          <path d="M 416 280 L 446 250 L 446 220" />
          <path d="M 361 365 L 446 365 L 486 325 L 486 245" />
          <path d="M 446 365 L 476 395 L 506 395 L 531 370 L 531 285" />
          <path d="M 486 295 L 511 270 L 511 240" />

          {/* Lateral Roots Left (EHR, 835 Remits, Clinical Notes) */}
          <path d="M 276 580 L 245 580 L 220 605 L 175 605" />
          <path d="M 276 600 L 255 600 L 230 625 L 195 625" />
          <path d="M 276 620 L 245 620 L 225 640 L 225 675" />

          {/* Lateral Roots Right (Payer Rules, NCD/LCD, Contracts) */}
          <path d="M 350 580 L 381 580 L 406 605 L 451 605" />
          <path d="M 350 600 L 371 600 L 396 625 L 431 625" />
          <path d="M 350 620 L 381 620 L 401 640 L 401 675" />

          {/* Taproot (Deterministic single-origin lineage) */}
          <path d="M 305 635 L 305 658 L 313 670 L 313 705" />
          <path d="M 321 635 L 321 658 L 313 670" />

          <path d="M 313 705 L 295 723 L 295 760 L 313 778 L 313 810" />
          <path d="M 313 705 L 331 723 L 331 760 L 313 778" />

          <path d="M 295 723 L 270 748 L 270 780" />
          <path d="M 331 723 L 356 748 L 356 780" />

          <path d="M 288 635 L 288 662 L 260 690 L 260 725 L 240 745" />
          <path d="M 338 635 L 338 662 L 366 690 L 366 725 L 386 745" />
        </g>
      </defs>

      {/* Ambient Processor Core Glow */}
      <circle cx="313" cy="600" r="130" fill={`url(#halo_${id})`} className={animated ? "animate-pulse" : ""} style={{ animationDuration: "3s" }} />

      {/* Ghost Architectural Circuit Tracks */}
      <g stroke={isNeon ? "#182E4B" : "#0E2F4C"} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" opacity="0.45" fill="none">
        <path d="M 313 395 L 230 312 L 140 312 L 85 257 L 85 180" />
        <circle cx="85" cy="180" r="3" fill={isNeon ? "#182E4B" : "#0E2F4C"} />
        <path d="M 313 395 L 396 312 L 486 312 L 541 257 L 541 180" />
        <circle cx="541" cy="180" r="3" fill={isNeon ? "#182E4B" : "#0E2F4C"} />
        <path d="M 230 312 L 230 225 L 170 165 L 170 100" />
        <circle cx="170" cy="100" r="3" fill={isNeon ? "#182E4B" : "#0E2F4C"} />
        <path d="M 396 312 L 396 225 L 456 165 L 456 100" />
        <circle cx="456" cy="100" r="3" fill={isNeon ? "#182E4B" : "#0E2F4C"} />
        <path d="M 313 290 L 313 180 L 255 122 L 255 60" />
        <circle cx="255" cy="60" r="3" fill={isNeon ? "#182E4B" : "#0E2F4C"} />
        <path d="M 313 290 L 313 180 L 371 122 L 371 60" />
        <circle cx="371" cy="60" r="3" fill={isNeon ? "#182E4B" : "#0E2F4C"} />
      </g>

      {/* Circuit Tree Glow Layer */}
      <use
        href={`#circuitGeom_${id}`}
        stroke={`url(#auraGrad_${id})`}
        strokeWidth="11"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
        opacity="0.65"
        filter={`url(#glow_${id})`}
      />

      {/* Mid-Tone Definition Line */}
      <use
        href={`#circuitGeom_${id}`}
        stroke={isNeon ? "#FFA2BE" : "#35E8FF"}
        strokeWidth="5"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
        opacity="0.85"
      />

      {/* Hot White Conduction Core */}
      <use
        href={`#circuitGeom_${id}`}
        stroke="#FFFFFF"
        strokeWidth="2.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />

      {/* Data Conduction Directional Chevrons */}
      <g stroke={isNeon ? "#FFAAC3" : "#35E8FF"} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" fill="none" opacity="0.95">
        <path d="M 300 525 L 304 520 L 308 525" />
        <path d="M 318 525 L 322 520 L 326 525" />
        <path d="M 300 475 L 304 470 L 308 475" />
        <path d="M 318 475 L 322 470 L 326 475" />
        <path d="M 300 425 L 304 420 L 308 425" />
        <path d="M 318 425 L 322 420 L 326 425" />
      </g>

      {/* Terminal Decision Nodes (Halos) */}
      <g fill={`url(#auraGrad_${id})`} opacity="0.8" filter={`url(#nodeGlow_${id})`}>
        <circle cx="311" cy="100" r="13" />
        <circle cx="315" cy="100" r="13" />
        <circle cx="273" cy="125" r="12" />
        <circle cx="353" cy="125" r="12" />
        <circle cx="245" cy="155" r="12" />
        <circle cx="381" cy="155" r="12" />
        <circle cx="170" cy="160" r="12" />
        <circle cx="456" cy="160" r="12" />
        <circle cx="225" cy="185" r="12" />
        <circle cx="401" cy="185" r="12" />
        <circle cx="285" cy="210" r="11" />
        <circle cx="341" cy="210" r="11" />
        <circle cx="180" cy="220" r="11" />
        <circle cx="446" cy="220" r="11" />
        <circle cx="115" cy="240" r="12" />
        <circle cx="511" cy="240" r="12" />
        <circle cx="273" cy="235" r="11" />
        <circle cx="353" cy="235" r="11" />
        <circle cx="140" cy="245" r="12" />
        <circle cx="486" cy="245" r="12" />
        <circle cx="95" cy="285" r="13" />
        <circle cx="531" cy="285" r="13" />

        <circle cx="175" cy="605" r="11" />
        <circle cx="451" cy="605" r="11" />
        <circle cx="195" cy="625" r="11" />
        <circle cx="431" cy="625" r="11" />
        <circle cx="225" cy="675" r="10" />
        <circle cx="401" cy="675" r="10" />
        <circle cx="240" cy="745" r="11" />
        <circle cx="386" cy="745" r="11" />
        <circle cx="270" cy="780" r="11" />
        <circle cx="356" cy="780" r="11" />
        <circle cx="313" cy="810" r="13" />
      </g>

      {/* Terminal Decision Nodes (Radiant Rings) */}
      <g fill={isNeon ? "#FFA2BE" : "#20D9B7"} opacity="0.95">
        <circle cx="311" cy="100" r="8" fill={isNeon ? "#E0F2FE" : "#35E8FF"} />
        <circle cx="315" cy="100" r="8" fill={isNeon ? "#E0F2FE" : "#35E8FF"} />
        <circle cx="273" cy="125" r="7.5" fill={isNeon ? "#E0F2FE" : "#35E8FF"} />
        <circle cx="353" cy="125" r="7.5" fill={isNeon ? "#E0F2FE" : "#35E8FF"} />
        <circle cx="245" cy="155" r="7.5" fill={isNeon ? "#E0F2FE" : "#35E8FF"} />
        <circle cx="381" cy="155" r="7.5" fill={isNeon ? "#E0F2FE" : "#35E8FF"} />
        <circle cx="170" cy="160" r="7.5" />
        <circle cx="456" cy="160" r="7.5" />
        <circle cx="225" cy="185" r="7.5" />
        <circle cx="401" cy="185" r="7.5" />
        <circle cx="285" cy="210" r="7" />
        <circle cx="341" cy="210" r="7" />
        <circle cx="180" cy="220" r="7" />
        <circle cx="446" cy="220" r="7" />
        <circle cx="115" cy="240" r="7.5" />
        <circle cx="511" cy="240" r="7.5" />
        <circle cx="273" cy="235" r="7" />
        <circle cx="353" cy="235" r="7" />
        <circle cx="140" cy="245" r="7.5" />
        <circle cx="486" cy="245" r="7.5" />
        <circle cx="95" cy="285" r="8" />
        <circle cx="531" cy="285" r="8" />

        {/* Root Ingestion Terminals */}
        <circle cx="175" cy="605" r="7" fill={isNeon ? "#FFA2BE" : "#FF8A00"} />
        <circle cx="451" cy="605" r="7" fill={isNeon ? "#FFA2BE" : "#FF8A00"} />
        <circle cx="195" cy="625" r="7" fill={isNeon ? "#FFA2BE" : "#FF8A00"} />
        <circle cx="431" cy="625" r="7" fill={isNeon ? "#FFA2BE" : "#FF8A00"} />
        <circle cx="225" cy="675" r="6.5" fill={isNeon ? "#FFA2BE" : "#FF8A00"} />
        <circle cx="401" cy="675" r="6.5" fill={isNeon ? "#FFA2BE" : "#FF8A00"} />
        <circle cx="240" cy="745" r="7" fill={isNeon ? "#FFA2BE" : "#FF8A00"} />
        <circle cx="386" cy="745" r="7" fill={isNeon ? "#FFA2BE" : "#FF8A00"} />
        <circle cx="270" cy="780" r="7" fill={isNeon ? "#FFA2BE" : "#FF8A00"} />
        <circle cx="356" cy="780" r="7" fill={isNeon ? "#FFA2BE" : "#FF8A00"} />
        <circle cx="313" cy="810" r="8" fill={isNeon ? "#FFA2BE" : "#FF8A00"} />
      </g>

      {/* Terminal Decision Nodes (Pure White Hot Centers) */}
      <g fill="#FFFFFF">
        <circle cx="311" cy="100" r="5" />
        <circle cx="315" cy="100" r="5" />
        <circle cx="273" cy="125" r="4.5" />
        <circle cx="353" cy="125" r="4.5" />
        <circle cx="245" cy="155" r="4.5" />
        <circle cx="381" cy="155" r="4.5" />
        <circle cx="170" cy="160" r="4.5" />
        <circle cx="456" cy="160" r="4.5" />
        <circle cx="225" cy="185" r="4.5" />
        <circle cx="401" cy="185" r="4.5" />
        <circle cx="285" cy="210" r="4" />
        <circle cx="341" cy="210" r="4" />
        <circle cx="180" cy="220" r="4" />
        <circle cx="446" cy="220" r="4" />
        <circle cx="115" cy="240" r="4.5" />
        <circle cx="511" cy="240" r="4.5" />
        <circle cx="273" cy="235" r="4" />
        <circle cx="353" cy="235" r="4" />
        <circle cx="140" cy="245" r="4.5" />
        <circle cx="486" cy="245" r="4.5" />
        <circle cx="95" cy="285" r="5" />
        <circle cx="531" cy="285" r="5" />

        <circle cx="175" cy="605" r="4" />
        <circle cx="451" cy="605" r="4" />
        <circle cx="195" cy="625" r="4" />
        <circle cx="431" cy="625" r="4" />
        <circle cx="225" cy="675" r="3.8" />
        <circle cx="401" cy="675" r="3.8" />
        <circle cx="240" cy="745" r="4" />
        <circle cx="386" cy="745" r="4" />
        <circle cx="270" cy="780" r="4" />
        <circle cx="356" cy="780" r="4" />
        <circle cx="313" cy="810" r="5" />
      </g>

      {/* Causal AI Microprocessor Core Enclave */}
      <g id={`microprocessor_${id}`}>
        {/* Radiance Halo */}
        <rect
          x="274"
          y="565"
          width="78"
          height="70"
          rx="8"
          fill={isNeon ? "#FF4D8D" : "#35E8FF"}
          opacity={isNeon ? "0.55" : "0.5"}
          filter={`url(#glow_${id})`}
        />

        {/* IC Housing */}
        <rect
          x="274"
          y="565"
          width="78"
          height="70"
          rx="6"
          fill="#0A162B"
          stroke={isNeon ? "#FFA2BE" : "#35E8FF"}
          strokeWidth="2.5"
        />

        {/* Lead Frame Connector Pins (Left & Right) */}
        <line x1="264" y1="578" x2="274" y2="578" stroke="#FFFFFF" strokeWidth="2.5" />
        <line x1="264" y1="590" x2="274" y2="590" stroke="#FFFFFF" strokeWidth="2.5" />
        <line x1="264" y1="600" x2="274" y2="600" stroke="#FFFFFF" strokeWidth="2.5" />
        <line x1="264" y1="610" x2="274" y2="610" stroke="#FFFFFF" strokeWidth="2.5" />
        <line x1="264" y1="622" x2="274" y2="622" stroke="#FFFFFF" strokeWidth="2.5" />

        <line x1="352" y1="578" x2="362" y2="578" stroke="#FFFFFF" strokeWidth="2.5" />
        <line x1="352" y1="590" x2="362" y2="590" stroke="#FFFFFF" strokeWidth="2.5" />
        <line x1="352" y1="600" x2="362" y2="600" stroke="#FFFFFF" strokeWidth="2.5" />
        <line x1="352" y1="610" x2="362" y2="610" stroke="#FFFFFF" strokeWidth="2.5" />
        <line x1="352" y1="622" x2="362" y2="622" stroke="#FFFFFF" strokeWidth="2.5" />

        {/* Top Pins */}
        <line x1="295" y1="557" x2="295" y2="565" stroke="#FFFFFF" strokeWidth="3" />
        <line x1="313" y1="557" x2="313" y2="565" stroke="#FFFFFF" strokeWidth="3.5" />
        <line x1="331" y1="557" x2="331" y2="565" stroke="#FFFFFF" strokeWidth="3" />

        {/* Bottom Pins */}
        <line x1="288" y1="635" x2="288" y2="643" stroke="#FFFFFF" strokeWidth="2.5" />
        <line x1="305" y1="635" x2="305" y2="643" stroke="#FFFFFF" strokeWidth="2.5" />
        <line x1="321" y1="635" x2="321" y2="643" stroke="#FFFFFF" strokeWidth="2.5" />
        <line x1="338" y1="635" x2="338" y2="643" stroke="#FFFFFF" strokeWidth="2.5" />

        {/* Beveled Silicon Die */}
        <rect
          x="281"
          y="571"
          width="64"
          height="58"
          rx="4"
          fill={`url(#chipSheen_${id})`}
          stroke="#BAE6FD"
          strokeWidth="1.8"
        />

        {/* Specular Diagonal Die Glint */}
        <polygon points="283,573 328,573 292,627 283,627" fill="#FFFFFF" opacity="0.45" />

        {/* Clinical / Causal Nexus Micro-Cross */}
        <g stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" opacity="0.95">
          <line x1="313" y1="592" x2="313" y2="608" />
          <line x1="305" y1="600" x2="321" y2="600" />
          <circle cx="313" cy="600" r="1.5" fill="#FFFFFF" />
        </g>
      </g>
    </svg>
  );
}

/**
 * BrandLogo - Primary Brand Presentation Component
 * Chrome liquid-metal shield logo (specular chrome sweep reserved exclusively for this mark)
 * framing a deep navy shield plate and teal defense emblem.
 */
export function BrandLogo({
  className,
  size = 32,
  showText = false,
  animated = true,
}: BrandLogoProps) {
  const uid = useId().replace(/:/g, "");
  const shieldClipPath = "M16 1.6L28.6 6.2V14.7C28.6 22.8 23.1 28.4 16 30.8C8.9 28.4 3.4 22.8 3.4 14.7V6.2L16 1.6Z";
  const innerShieldPath = "M16 3.9L26.3 7.7V14.5C26.3 21.1 21.8 25.9 16 28.1C10.2 25.9 5.7 21.1 5.7 14.5V7.7L16 3.9Z";

  return (
    <div className={cn("inline-flex items-center gap-2.5 select-none", className)}>
      {/* Chrome Liquid-Metal Shield Mark (ONLY element with chrome shine across the app) */}
      <div
        className="relative flex items-center justify-center shrink-0 transition-transform duration-300 group-hover:scale-[1.04]"
        style={{ width: size, height: size }}
      >
        <svg
          viewBox="0 0 32 32"
          fill="none"
          aria-hidden="true"
          className="w-full h-full drop-shadow-[0_4px_12px_rgba(2,6,23,0.65)]"
        >
          <defs>
            <linearGradient id={`chromeRim_${uid}`} x1="3" y1="2" x2="29" y2="30" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#F8FAFC" />
              <stop offset="20%" stopColor="#94A3B8" />
              <stop offset="44%" stopColor="#FFFFFF" />
              <stop offset="68%" stopColor="#475569" />
              <stop offset="86%" stopColor="#CBD5E1" />
              <stop offset="100%" stopColor="#F1F5F9" />
            </linearGradient>
            <linearGradient id={`navyPlate_${uid}`} x1="16" y1="4" x2="16" y2="28" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#0E1B33" />
              <stop offset="55%" stopColor="#060D1C" />
              <stop offset="100%" stopColor="#030710" />
            </linearGradient>
            <linearGradient id={`tealCore_${uid}`} x1="10" y1="9" x2="22" y2="23" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#8CEFD5" />
              <stop offset="55%" stopColor="#34E8B8" />
              <stop offset="100%" stopColor="#0D9488" />
            </linearGradient>
          </defs>

          {/* Outer brushed liquid-metal chrome shield */}
          <path
            d={shieldClipPath}
            fill={`url(#chromeRim_${uid})`}
            stroke="rgba(255,255,255,0.65)"
            strokeWidth="0.6"
          />

          {/* Inner deep navy matte plate */}
          <path
            d={innerShieldPath}
            fill={`url(#navyPlate_${uid})`}
            stroke="rgba(148,163,184,0.35)"
            strokeWidth="0.6"
          />

          {/* Top machined chrome bevel highlight */}
          <path
            d="M7.1 8.4L16 5.1L24.9 8.4"
            stroke="rgba(255,255,255,0.52)"
            strokeWidth="0.8"
            strokeLinecap="round"
          />

          {/* Provider Bot Teal Defense Emblem (minimal geometric shield gate chevron + node) */}
          <path
            d="M16 9.6V22.4"
            stroke={`url(#tealCore_${uid})`}
            strokeWidth="1.9"
            strokeLinecap="round"
          />
          <path
            d="M10.4 13.8L16 10.6L21.6 13.8"
            stroke={`url(#tealCore_${uid})`}
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M11.6 18.4L16 21.1L20.4 18.4"
            stroke="#34E8B8"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeOpacity="0.85"
          />
          <circle cx="16" cy="15.7" r="1.5" fill="#F8FAFC" />
        </svg>

        {/* Exclusive diagonal liquid-metal chrome specular sweep clipped to the shield */}
        {animated && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 overflow-hidden"
            style={{
              clipPath:
                "polygon(50% 5%, 89% 19%, 89% 46%, 79% 73%, 50% 96%, 21% 73%, 11% 46%, 11% 19%)",
            }}
          >
            <span className="chrome-shield-shine" />
          </span>
        )}
      </div>

      {showText && (
        <div className="flex items-center gap-2 whitespace-nowrap">
          <span className="font-display font-bold text-base tracking-tight text-[#F2F6FA] group-hover:text-[#34E8B8] transition-colors">
            Denial Control Room
          </span>
          <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-mono font-semibold bg-[#0A1324] text-[#34E8B8] border border-[#34E8B8]/30 tabular-nums">
            6-GATE
          </span>
        </div>
      )}
    </div>
  );
}
