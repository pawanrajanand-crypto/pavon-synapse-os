"use client";

import React, { useId, useState } from "react";
import { motion } from "framer-motion";
import { useAiMode } from "@/components/context/ai-mode-context";
import { Sparkles, Cpu, Activity, Zap, CheckCircle2 } from "lucide-react";

interface CircuitTreeMatrixProps {
  className?: string;
  variant?: "backdrop" | "standalone" | "interactive";
  size?: "sm" | "md" | "lg" | "full";
  showLabels?: boolean;
}

export function CircuitTreeMatrix({
  className = "",
  variant = "backdrop",
  size = "full",
  showLabels = true,
}: CircuitTreeMatrixProps) {
  const { isAiMode, mode } = useAiMode();
  const uid = useId();
  const [activeNode, setActiveNode] = useState<string | null>(null);

  // Speed and glow multipliers based on active AI mode
  const pulseSpeed = mode === "deep_causal" ? "1.8s" : isAiMode ? "2.5s" : "6s";
  const glowColor = mode === "deep_causal" ? "#FF6B00" : isAiMode ? "#35E8FF" : "#20D9B7";

  const nodes = [
    { id: "node-1", cx: 200, cy: 300, label: "CO-197: Prior Auth", desc: "Hard-stop in scheduling prevented 42 unverified MRIs" },
    { id: "node-2", cx: 250, cy: 260, label: "CO-16: Missing Info", desc: "Auto-reconciled NPI Box 24J against NPPES registry" },
    { id: "node-3", cx: 310, cy: 220, label: "CO-50: Med Necessity", desc: "Indexed LCD 34914 clinical chart citations attached" },
    { id: "node-4", cx: 370, cy: 170, label: "CO-97: NCCI Bundling", desc: "Modifier 59 appended to distinct anatomical site" },
    { id: "node-5", cx: 430, cy: 130, label: "PR-27: Terminated Coverage", desc: "Sub-second 270/271 polling identified Medicare MSP" },
    { id: "node-6", cx: 500, cy: 90,  label: "ANSI 835 Remit Engine", desc: "Direct CLP/CAS stream parsing with 0.14ms attribution" },
    { id: "node-7", cx: 570, cy: 130, label: "CO-29: Timely Filing", desc: "Clearinghouse 999 batch timestamp proves submission" },
    { id: "node-8", cx: 630, cy: 170, label: "CO-45: Fee Schedule", desc: "Contract allowable variance scrubbed before rebill" },
    { id: "node-9", cx: 690, cy: 220, label: "CO-15: Auth Lapsed", desc: "Automated retroactive auth filed within 48h window" },
    { id: "node-10", cx: 750, cy: 260, label: "CO-18: Duplicate Claim", desc: "Auto-voided duplicate 837P batch to avoid payer block" },
    { id: "node-11", cx: 800, cy: 300, label: "PR-22: Coordination of Benefits", desc: "Primary EOB auto-attached to secondary payer" },
  ];

  return (
    <div
      className={`relative select-none pointer-events-auto ${className} ${
        variant === "backdrop" ? "opacity-40 hover:opacity-60 transition-opacity duration-700" : ""
      }`}
    >
      {/* Circuit Tree SVG Canvas */}
      <svg
        viewBox="0 0 1000 1100"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full max-h-[900px] overflow-visible drop-shadow-[0_0_35px_rgba(53,232,255,0.15)]"
      >
        <defs>
          {/* Silicon Core Gradients */}
          <linearGradient id={`chip-grad-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#1E293B" />
            <stop offset="50%" stopColor="#0B132B" />
            <stop offset="100%" stopColor="#060A13" />
          </linearGradient>

          <linearGradient id={`laser-grad-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#35E8FF" stopOpacity="0.9" />
            <stop offset="50%" stopColor="#20D9B7" stopOpacity="0.8" />
            <stop offset="100%" stopColor="#FF6B00" stopOpacity="0.7" />
          </linearGradient>

          <linearGradient id={`trunk-glow-${uid}`} x1="50%" y1="100%" x2="50%" y2="0%">
            <stop offset="0%" stopColor="#35E8FF" stopOpacity="0.9" />
            <stop offset="50%" stopColor="#20D9B7" stopOpacity="0.8" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="1" />
          </linearGradient>

          <filter id={`neon-glow-${uid}`} x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="6" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>

          <filter id={`core-glow-${uid}`} x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="14" result="blur1" />
            <feGaussianBlur stdDeviation="28" result="blur2" />
            <feMerge>
              <feMergeNode in="blur2" />
              <feMergeNode in="blur1" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>

          {/* Pulse Animations */}
          <style>{`
            @keyframes pulseLineForward {
              0% { stroke-dashoffset: 400; opacity: 0.2; }
              50% { opacity: 1; }
              100% { stroke-dashoffset: 0; opacity: 0.2; }
            }
            @keyframes pulseRootPwr {
              0%, 100% { transform: scale(1); opacity: 0.85; }
              50% { transform: scale(1.08); opacity: 1; filter: drop-shadow(0 0 25px rgba(53,232,255,0.8)); }
            }
            @keyframes photonTravel {
              0% { offset-distance: 0%; opacity: 0; }
              10% { opacity: 1; }
              90% { opacity: 1; }
              100% { offset-distance: 100%; opacity: 0; }
            }
            .circuit-pulse-line {
              stroke-dasharray: 40 120;
              animation: pulseLineForward ${pulseSpeed} linear infinite;
            }
            .chip-core-pulse {
              animation: pulseRootPwr 3s ease-in-out infinite;
              transform-origin: 500px 790px;
            }
          `}</style>
        </defs>

        {/* Ambient Radial Backdrop Glow */}
        <circle cx="500" cy="500" r="420" fill="url(#laser-grad-${uid})" opacity="0.04" />
        <circle cx="500" cy="790" r="160" fill="#35E8FF" opacity="0.12" filter="blur(40px)" />

        {/* ======================================================== */}
        {/* 1. SILICON MICROPROCESSOR ROOT (The Causal AI Root Origin) */}
        {/* ======================================================== */}
        <g id="microprocessor-root">
          {/* Root Sub-Circuit Conduits Spreading Down into Hospital Core Systems */}
          <g stroke="#1E293B" strokeWidth="2.5" strokeLinecap="round" opacity="0.8">
            {/* Left Downward Roots */}
            <path d="M460 850 L460 880 L420 920 L380 920 L350 950 L310 950" />
            <path d="M470 850 L470 890 L440 930 L440 970 L410 1000 L380 1000" />
            <path d="M480 850 L480 910 L470 930 L470 990 L450 1030 L430 1030" />
            {/* Center Downward Taproot */}
            <path d="M500 850 L500 1040" strokeWidth="3.5" stroke="#35E8FF" opacity="0.9" />
            <circle cx="500" cy="1045" r="5" fill="#35E8FF" filter={`url(#neon-glow-${uid})`} />
            {/* Right Downward Roots */}
            <path d="M520 850 L520 910 L530 930 L530 990 L550 1030 L570 1030" />
            <path d="M530 850 L530 890 L560 930 L560 970 L590 1000 L620 1000" />
            <path d="M540 850 L540 880 L580 920 L620 920 L650 950 L690 950" />
          </g>

          {/* Glowing Animated Root Pulses */}
          <g stroke="#35E8FF" strokeWidth="2.5" strokeLinecap="round" className="circuit-pulse-line">
            <path d="M460 850 L460 880 L420 920 L380 920 L350 950 L310 950" />
            <path d="M540 850 L540 880 L580 920 L620 920 L650 950 L690 950" />
            <path d="M500 850 L500 1040" stroke="#20D9B7" />
          </g>

          {/* Root Terminal Pads */}
          {[
            { cx: 310, cy: 950, label: "EMR / Resolute" },
            { cx: 380, cy: 1000, label: "Cadence Intake" },
            { cx: 430, cy: 1030, label: "Charge Master" },
            { cx: 570, cy: 1030, label: "Clearinghouse" },
            { cx: 620, cy: 1000, label: "Payer Gateway" },
            { cx: 690, cy: 950, label: "ANSI 835 Feed" },
          ].map((pad, idx) => (
            <g key={idx}>
              <circle cx={pad.cx} cy={pad.cy} r="4.5" fill="#070B13" stroke="#35E8FF" strokeWidth="2" />
              <circle cx={pad.cx} cy={pad.cy} r="2" fill="#FFFFFF" />
            </g>
          ))}

          {/* Microprocessor Base Pins (Left & Right) */}
          <g stroke="#35E8FF" strokeWidth="2" opacity="0.8">
            {/* Left Pins */}
            {[-40, -25, -10, 5, 20, 35].map((offset, i) => (
              <line key={`lp-${i}`} x1="430" y1={790 + offset} x2="415" y2={790 + offset} />
            ))}
            {/* Right Pins */}
            {[-40, -25, -10, 5, 20, 35].map((offset, i) => (
              <line key={`rp-${i}`} x1="570" y1={790 + offset} x2="585" y2={790 + offset} />
            ))}
          </g>

          {/* Main Silicon Chip Package */}
          <rect
            x="430"
            y="730"
            width="140"
            height="120"
            rx="14"
            fill={`url(#chip-grad-${uid})`}
            stroke="#35E8FF"
            strokeWidth="2.5"
            filter={`url(#neon-glow-${uid})`}
          />

          {/* Metallic Heat Spreader & Laser Inner Glass */}
          <rect
            x="445"
            y="745"
            width="110"
            height="90"
            rx="8"
            fill="#0F172A"
            stroke="#20D9B7"
            strokeWidth="1.5"
            className="chip-core-pulse"
          />

          {/* Diagonal Laser Sheen on Die */}
          <path
            d="M450 820 L510 750 L535 750 L475 820 Z"
            fill="#FFFFFF"
            opacity="0.18"
          />

          {/* Microprocessor Core Indicator */}
          <circle cx="500" cy="790" r="18" fill="url(#laser-grad-${uid})" opacity="0.85" filter={`url(#core-glow-${uid})`} />
          <circle cx="500" cy="790" r="9" fill="#FFFFFF" />
          <text
            x="500"
            y="826"
            textAnchor="middle"
            fill="#35E8FF"
            fontSize="10"
            fontWeight="bold"
            fontFamily="monospace"
            letterSpacing="1"
          >
            CAUSAL AI DIE
          </text>
        </g>

        {/* ======================================================== */}
        {/* 2. THE MULTI-LANE ILLUMINATED TRUNK (Ascending Conduits)  */}
        {/* ======================================================== */}
        <g id="circuit-trunk">
          {/* Static Background Trunk Bus Lines */}
          <line x1="475" y1="730" x2="475" y2="480" stroke="#1E293B" strokeWidth="3" />
          <line x1="500" y1="730" x2="500" y2="420" stroke="#1E293B" strokeWidth="4.5" />
          <line x1="525" y1="730" x2="525" y2="480" stroke="#1E293B" strokeWidth="3" />

          {/* Glowing Energized Core Trunk Lines */}
          <line
            x1="475"
            y1="730"
            x2="475"
            y2="480"
            stroke="#FF6B00"
            strokeWidth="2"
            opacity="0.9"
            filter={`url(#neon-glow-${uid})`}
          />
          <line
            x1="500"
            y1="730"
            x2="500"
            y2="420"
            stroke={`url(#trunk-glow-${uid})`}
            strokeWidth="3.5"
            filter={`url(#core-glow-${uid})`}
          />
          <line
            x1="525"
            y1="730"
            x2="525"
            y2="480"
            stroke="#35E8FF"
            strokeWidth="2"
            opacity="0.9"
            filter={`url(#neon-glow-${uid})`}
          />

          {/* Animated Ascending High-Speed Data Pulses on Trunk */}
          <line
            x1="475"
            y1="730"
            x2="475"
            y2="480"
            stroke="#FFFFFF"
            strokeWidth="3"
            strokeLinecap="round"
            className="circuit-pulse-line"
          />
          <line
            x1="500"
            y1="730"
            x2="500"
            y2="420"
            stroke="#FFFFFF"
            strokeWidth="4"
            strokeLinecap="round"
            className="circuit-pulse-line"
            style={{ animationDelay: "-0.7s" }}
          />
          <line
            x1="525"
            y1="730"
            x2="525"
            y2="480"
            stroke="#FFFFFF"
            strokeWidth="3"
            strokeLinecap="round"
            className="circuit-pulse-line"
            style={{ animationDelay: "-1.4s" }}
          />
        </g>

        {/* ======================================================== */}
        {/* 3. BRANCHING CIRCUIT TREE PATHWAYS (45-Degree Bends)     */}
        {/* ======================================================== */}
        <g id="circuit-branches" stroke="#1E293B" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          {/* LEFT SUB-BRANCHES */}
          {/* Branch L1 - Lowest tier: Prior Auth / CO-197 */}
          <path d="M475 640 L450 615 L320 615 L280 575 L280 430 L230 380 L230 320 L200 300" />
          <path d="M280 500 L250 470 L250 350 L250 260" />
          <path d="M320 615 L320 480 L350 450 L350 320 L310 280 L310 220" />

          {/* Branch L2 - Mid tier: Missing Info & Medical Necessity */}
          <path d="M475 550 L430 505 L430 380 L370 320 L370 170" />
          <path d="M430 440 L400 410 L400 280 L430 250 L430 130" />

          {/* Branch L3 - Upper tier: Central Remit Ingestion Apex */}
          <path d="M500 420 L480 400 L480 240 L500 220 L500 90" strokeWidth="3" />

          {/* RIGHT SUB-BRANCHES (Symmetrical Counterpart) */}
          {/* Branch R1 - Lowest tier: Coordination of Benefits & Duplicate */}
          <path d="M525 640 L550 615 L680 615 L720 575 L720 430 L770 380 L770 320 L800 300" />
          <path d="M720 500 L750 470 L750 350 L750 260" />
          <path d="M680 615 L680 480 L650 450 L650 320 L690 280 L690 220" />

          {/* Branch R2 - Mid tier: Timely Filing & Fee Schedule */}
          <path d="M525 550 L570 505 L570 380 L630 320 L630 170" />
          <path d="M570 440 L600 410 L600 280 L570 250 L570 130" />
        </g>

        {/* ======================================================== */}
        {/* 4. ENERGIZED GLOWING PATHWAYS (Active AI Mode Pulses)    */}
        {/* ======================================================== */}
        <g
          id="circuit-active-pulses"
          stroke={glowColor}
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="circuit-pulse-line"
          filter={`url(#neon-glow-${uid})`}
        >
          {/* Left Flow */}
          <path d="M475 640 L450 615 L320 615 L280 575 L280 430 L230 380 L230 320 L200 300" />
          <path d="M280 500 L250 470 L250 350 L250 260" style={{ animationDelay: "-0.5s" }} />
          <path d="M320 615 L320 480 L350 450 L350 320 L310 280 L310 220" style={{ animationDelay: "-1.1s" }} />
          <path d="M475 550 L430 505 L430 380 L370 320 L370 170" style={{ animationDelay: "-0.8s" }} />
          <path d="M430 440 L400 410 L400 280 L430 250 L430 130" style={{ animationDelay: "-1.4s" }} />

          {/* Center Apex Flow */}
          <path d="M500 420 L480 400 L480 240 L500 220 L500 90" stroke="#FFFFFF" strokeWidth="3" style={{ animationDelay: "-0.3s" }} />

          {/* Right Flow */}
          <path d="M525 640 L550 615 L680 615 L720 575 L720 430 L770 380 L770 320 L800 300" style={{ animationDelay: "-0.4s" }} />
          <path d="M720 500 L750 470 L750 350 L750 260" style={{ animationDelay: "-0.9s" }} />
          <path d="M680 615 L680 480 L650 450 L650 320 L690 280 L690 220" style={{ animationDelay: "-1.3s" }} />
          <path d="M525 550 L570 505 L570 380 L630 320 L630 170" style={{ animationDelay: "-0.7s" }} />
          <path d="M570 440 L600 410 L600 280 L570 250 L570 130" style={{ animationDelay: "-1.6s" }} />
        </g>

        {/* ======================================================== */}
        {/* 5. LUMINOUS TERMINAL NODES (Glowing Spheres at Branch Ends)*/}
        {/* ======================================================== */}
        <g id="terminal-nodes">
          {nodes.map((node) => {
            const isHovered = activeNode === node.id;
            return (
              <g
                key={node.id}
                className="cursor-pointer transition-all duration-200"
                onMouseEnter={() => setActiveNode(node.id)}
                onMouseLeave={() => setActiveNode(null)}
              >
                {/* Outer Radiant Halo */}
                <circle
                  cx={node.cx}
                  cy={node.cy}
                  r={isHovered ? "22" : "15"}
                  fill={glowColor}
                  opacity={isHovered ? "0.45" : "0.22"}
                  filter={`url(#core-glow-${uid})`}
                />
                {/* Secondary Border Ring */}
                <circle
                  cx={node.cx}
                  cy={node.cy}
                  r={isHovered ? "11" : "8"}
                  fill="#070B13"
                  stroke={glowColor}
                  strokeWidth="2.5"
                />
                {/* Radiant Brilliant Core White Light */}
                <circle
                  cx={node.cx}
                  cy={node.cy}
                  r={isHovered ? "5.5" : "4"}
                  fill="#FFFFFF"
                />

                {/* Optional Node Identifier Badge on Hover / Standalone */}
                {showLabels && (
                  <g opacity={isHovered ? 1 : 0.8} className="transition-opacity">
                    <rect
                      x={node.cx < 500 ? node.cx - 150 : node.cx + 14}
                      y={node.cy - 12}
                      width="135"
                      height="24"
                      rx="6"
                      fill="#0B1220"
                      stroke={isHovered ? glowColor : "#1E293B"}
                      strokeWidth="1"
                    />
                    <text
                      x={node.cx < 500 ? node.cx - 82 : node.cx + 81}
                      y={node.cy + 4}
                      textAnchor="middle"
                      fill="#F3FAFF"
                      fontSize="9.5"
                      fontWeight="600"
                      fontFamily="monospace"
                    >
                      {node.label.split(":")[0]}
                    </text>
                  </g>
                )}
              </g>
            );
          })}
        </g>
      </svg>

      {/* Floating Active Node Diagnostic Tooltip */}
      {activeNode && (
        <motion.div
          initial={{ opacity: 0, y: 8, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 8 }}
          className="absolute bottom-6 left-1/2 -translate-x-1/2 z-30 max-w-md w-full bg-[#0B1220]/95 backdrop-blur-md border border-[#35E8FF]/50 rounded-xl p-4 shadow-2xl shadow-[#35E8FF]/20 text-xs"
        >
          {(() => {
            const n = nodes.find((item) => item.id === activeNode);
            if (!n) return null;
            return (
              <div>
                <div className="flex items-center justify-between text-[#35E8FF] font-mono font-bold mb-1">
                  <span className="flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5" />
                    {n.label}
                  </span>
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#35E8FF]/10 border border-[#35E8FF]/30">
                    Causal Terminal Active
                  </span>
                </div>
                <p className="text-slate-300 leading-relaxed font-body mt-1">
                  {n.desc}
                </p>
                <div className="flex items-center justify-between text-[10px] text-slate-400 mt-2.5 pt-2 border-t border-white/10 font-mono">
                  <span>Upstream Origin: Silicon Die Core</span>
                  <span className="text-[#20D9B7]">Attribution Latency: 0.14ms</span>
                </div>
              </div>
            );
          })()}
        </motion.div>
      )}
    </div>
  );
}
