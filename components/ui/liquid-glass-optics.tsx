"use client";

import React from "react";

/**
 * Apple Liquid Glass Optical Lensing Engine + Scroll-Edge Softening Veil
 * - Provides an sRGB `<feDisplacementMap>` perimeter lens filter (`#apple-liquid-refraction`)
 *   with a neutral 128/128 center so text stays razor-sharp while curved capsule edges
 *   physically bend light passing underneath (gracefully ignored on engines without SVG backdrop URLs).
 * - Renders Apple's signature top Scroll-Edge progressive dissolve behind floating navigation.
 */
const RADIAL_LENS_SVG = encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 64" preserveAspectRatio="none">
    <defs>
      <linearGradient id="gx" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stop-color="rgb(220,128,128)"/>
        <stop offset="10%" stop-color="rgb(128,128,128)"/>
        <stop offset="90%" stop-color="rgb(128,128,128)"/>
        <stop offset="100%" stop-color="rgb(36,128,128)"/>
      </linearGradient>
      <linearGradient id="gy" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="rgb(128,225,128)"/>
        <stop offset="22%" stop-color="rgb(128,128,128)"/>
        <stop offset="78%" stop-color="rgb(128,128,128)"/>
        <stop offset="100%" stop-color="rgb(128,31,128)"/>
      </linearGradient>
    </defs>
    <rect width="200" height="64" fill="rgb(128,128,128)"/>
    <rect width="200" height="64" fill="url(#gx)" opacity="0.5"/>
    <rect width="200" height="64" fill="url(#gy)" style="mix-blend-mode:overlay" opacity="0.65"/>
  </svg>`
);

export function LiquidGlassOptics() {
  return (
    <>
      {/* Hidden SVG Optical Lensing Definition (Zero Layout Footprint) */}
      <svg
        aria-hidden="true"
        focusable="false"
        className="pointer-events-none fixed w-0 h-0 overflow-hidden"
        style={{ position: "fixed", width: 0, height: 0 }}
      >
        <defs>
          <filter
            id="apple-liquid-refraction"
            x="-5%"
            y="-5%"
            width="110%"
            height="110%"
            colorInterpolationFilters="sRGB"
          >
            <feImage
              href={`data:image/svg+xml;charset=utf-8,${RADIAL_LENS_SVG}`}
              preserveAspectRatio="none"
              result="lensMap"
            />
            <feDisplacementMap
              in="SourceGraphic"
              in2="lensMap"
              scale="10"
              xChannelSelector="R"
              yChannelSelector="G"
              result="refracted"
            />
          </filter>
        </defs>
      </svg>

      {/* Apple Scroll-Edge Top Softening Veil (Dissolves Content Gliding Under Floating Nav) */}
      <div
        aria-hidden="true"
        className="apple-scroll-edge-top pointer-events-none fixed top-0 inset-x-0 h-24 z-30"
      />
    </>
  );
}
