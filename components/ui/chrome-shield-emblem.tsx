"use client";

import React, { useId } from "react";

interface ChromeShieldEmblemProps {
  size?: number;
  className?: string;
}

/**
 * Hero CO-197 Liquid-Metal Chrome Shield (minimum 140px in hero center card).
 * Silver-white-teal-violet reflections matching the approved Liquid Glass preview.
 */
export function ChromeShieldEmblem({ size = 144, className = "" }: ChromeShieldEmblemProps) {
  const uid = useId().replace(/:/g, "");
  return (
    <div
      className={`relative inline-flex items-center justify-center shrink-0 ${className}`}
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 120 132"
        fill="none"
        className="w-full h-full drop-shadow-[0_14px_28px_rgba(6,18,31,0.52)]"
      >
        <defs>
          {/* Outer brushed chrome liquid-metal rim (silver -> white -> cyan -> violet -> silver) */}
          <linearGradient id={`cmRim_${uid}`} x1="12" y1="6" x2="108" y2="122" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="18%" stopColor="#CBD5E1" />
            <stop offset="36%" stopColor="#FFFFFF" />
            <stop offset="54%" stopColor="#7DECE0" />
            <stop offset="72%" stopColor="#A5B4FC" />
            <stop offset="86%" stopColor="#64748B" />
            <stop offset="100%" stopColor="#F8FAFC" />
          </linearGradient>

          {/* Inner machined dark-bevel collar */}
          <linearGradient id={`cmCollar_${uid}`} x1="60" y1="12" x2="60" y2="118" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.92" />
            <stop offset="45%" stopColor="#334155" stopOpacity="0.88" />
            <stop offset="100%" stopColor="#E2E8F0" stopOpacity="0.95" />
          </linearGradient>

          {/* Reflective chrome shield mirror body with silver-white-teal-violet reflections */}
          <linearGradient id={`cmBody_${uid}`} x1="18" y1="18" x2="102" y2="114" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#F8FAFC" />
            <stop offset="18%" stopColor="#94A3B8" />
            <stop offset="36%" stopColor="#E2E8F0" />
            <stop offset="52%" stopColor="#14C8B4" stopOpacity="0.82" />
            <stop offset="66%" stopColor="#38BDF8" stopOpacity="0.72" />
            <stop offset="80%" stopColor="#7C6CF0" stopOpacity="0.68" />
            <stop offset="100%" stopColor="#F1F5F9" />
          </linearGradient>

          {/* Specular diagonal reflection overlay */}
          <linearGradient id={`cmSheen_${uid}`} x1="22" y1="18" x2="78" y2="96" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.85" />
            <stop offset="42%" stopColor="#FFFFFF" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
          </linearGradient>

          {/* Soft violet-teal lower facet bounce */}
          <radialGradient id={`cmGlow_${uid}`} cx="62%" cy="64%" r="52%">
            <stop offset="0%" stopColor="#14C8B4" stopOpacity="0.65" />
            <stop offset="55%" stopColor="#7C6CF0" stopOpacity="0.38" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
          </radialGradient>

          <clipPath id={`cmClip_${uid}`}>
            <path d="M60 15L101 30.5V62.5C101 91.5 82.8 110.5 60 119.5C37.2 110.5 19 91.5 19 62.5V30.5L60 15Z" />
          </clipPath>
        </defs>

        {/* Outer sculpted liquid-metal rim */}
        <path
          d="M60 5L110 24V63C110 97.5 88.2 119.2 60 128C31.8 119.2 10 97.5 10 63V24L60 5Z"
          fill={`url(#cmRim_${uid})`}
          stroke="rgba(255,255,255,0.85)"
          strokeWidth="1.2"
        />

        {/* Recessed bevel collar */}
        <path
          d="M60 10.5L105 27.5V62.8C105 94 85.2 114.2 60 123C34.8 114.2 15 94 15 62.8V27.5L60 10.5Z"
          fill={`url(#cmCollar_${uid})`}
        />

        {/* Mirror chrome face */}
        <path
          d="M60 15L101 30.5V62.5C101 91.5 82.8 110.5 60 119.5C37.2 110.5 19 91.5 19 62.5V30.5L60 15Z"
          fill={`url(#cmBody_${uid})`}
        />

        {/* Clipped liquid reflections inside shield face */}
        <g clipPath={`url(#cmClip_${uid})`}>
          {/* Curved liquid-metal reflection ribbon */}
          <path
            d="M12 72C34 52 54 78 78 52C92 36 102 32 112 28L112 126L12 126Z"
            fill={`url(#cmGlow_${uid})`}
          />
          {/* Left facet specular bevel */}
          <path
            d="M60 15L19 30.5V62.5C19 88 33 105.5 54 116L60 15Z"
            fill={`url(#cmSheen_${uid})`}
          />
          {/* Center vertical crisp chrome crest highlight */}
          <line
            x1="60"
            y1="16"
            x2="60"
            y2="118"
            stroke="rgba(255,255,255,0.62)"
            strokeWidth="1.4"
          />
          {/* Secondary crisp horizon glint */}
          <path
            d="M24 38L60 24L96 38"
            stroke="rgba(255,255,255,0.85)"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        </g>
      </svg>

      {/* Subtle exclusive chrome specular sweep */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
        style={{
          clipPath:
            "polygon(50% 4%, 91% 18%, 91% 49%, 79% 77%, 50% 97%, 21% 77%, 9% 49%, 9% 18%)",
        }}
      >
        <span className="chrome-shield-shine" />
      </span>
    </div>
  );
}
