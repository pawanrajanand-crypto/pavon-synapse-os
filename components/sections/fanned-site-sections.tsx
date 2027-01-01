"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { FannedCardDeck } from "@/components/ui/fanned-card-deck";
import { ChromeShieldEmblem } from "@/components/ui/chrome-shield-emblem";
import {
  ArrowRight,
  ShieldCheck,
  Terminal,
  Swords,
  FileCheck2,
  Binary,
  Sliders,
  CheckCircle2,
  Calendar,
  Mail,
  Download,
  MapPin,
  Lock,
  Cpu,
  Database,
  Workflow,
  Briefcase,
  UserCheck,
  Layers,
} from "lucide-react";
import { Linkedin } from "@/components/ui/social-icons";

function openAudit(
  source: string,
  extra?: { orgType?: string; monthlyVolume?: string; primaryPain?: string; planInterest?: string }
) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(
    new CustomEvent("dcr:open-audit-modal", {
      detail: { source, ...extra },
    })
  );
}

function openSandboxTab(
  tab?: "queue" | "preflight" | "bots" | "appeals" | "pavon" | "fhir" | "edi"
) {
  if (typeof window === "undefined") return;
  if (tab) {
    window.dispatchEvent(new CustomEvent("dcr:switch-workbench-tab", { detail: { tab } }));
  }
  const el = document.getElementById("workspace");
  if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
}

function scrollToId(id: string) {
  if (typeof window === "undefined") return;
  const el = document.getElementById(id);
  if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
}

/* Shared Single Background Aurora Layer (z-index 0, exact Round 3 radial-gradients on #06121F) */
function SectionAuroraGlow() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0"
      style={{
        zIndex: 0,
        background:
          "radial-gradient(600px circle at 25% 65%, rgba(20,200,180,0.55), transparent 70%), radial-gradient(600px circle at 50% 60%, rgba(56,189,248,0.55), transparent 70%), radial-gradient(600px circle at 75% 65%, rgba(124,108,240,0.55), transparent 70%), #06121F",
      }}
    />
  );
}

/* Shared Section Header — 40% tighter Apple rhythm */
function GlassSectionHeader({
  eyebrow,
  title,
  accent,
  subtitle,
}: {
  eyebrow: string;
  title: string;
  accent?: string;
  subtitle: string;
}) {
  return (
    <div className="max-w-2xl mx-auto text-center mb-5 sm:mb-7 px-4">
      <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/[0.07] border border-white/[0.18] font-mono text-[11px] font-medium text-[#14C8B4] tracking-[0.08em] uppercase mb-3">
        <span className="w-1.5 h-1.5 rounded-full bg-[#14C8B4]" aria-hidden="true" />
        {eyebrow}
      </div>
      <h2 className="text-[1.75rem] sm:text-[2.35rem] lg:text-[2.6rem] font-display font-bold text-[#F2FAF8] tracking-[-0.03em] leading-[1.08] text-balance">
        {title}{" "}
        {accent && <span className="text-[#14C8B4]">{accent}</span>}
      </h2>
      <p className="mt-2.5 text-[14px] sm:text-[15.5px] font-sans text-[#B9D2DC] leading-[1.6] max-w-[56ch] mx-auto">
        {subtitle}
      </p>
    </div>
  );
}

/* ============================================================================
   1. HERO — Floating Glass Gate Orbs (G1-G6) + Fanned Denial Code Cards
   ============================================================================ */
const HERO_GATE_ORBS = [
  { id: "G1", left: "6%", top: "14%", dur: "7.2s", delay: "0s", amber: false },
  { id: "G2", left: "14%", top: "34%", dur: "6.4s", delay: "-1.6s", amber: false },
  { id: "G3", left: "86%", top: "14%", dur: "7.8s", delay: "-0.8s", amber: false },
  { id: "G4", left: "90%", top: "34%", dur: "6.9s", delay: "-2.3s", amber: true },
  { id: "G5", left: "3%", top: "54%", dur: "8.1s", delay: "-1.2s", amber: false },
  { id: "G6", left: "93%", top: "54%", dur: "7.5s", delay: "-2.9s", amber: false },
] as const;

interface DenialCardItem {
  code: string;
  title: string;
  oneLine: string;
  gate: string;
  metric: string;
  cause: string;
  fix: string;
  isCenterShield?: boolean;
}

const HERO_DENIAL_CARDS: DenialCardItem[] = [
  {
    code: "CO-50",
    title: "Medical Necessity",
    oneLine: "Non-covered service; necessity not established.",
    gate: "G4 · LCD",
    metric: "Modeled — synthetic sandbox",
    cause: "Submitted ICD-10 diagnosis does not align with payer LCD/NCD coverage rationale.",
    fix: "Verify coverage criteria before release and include PWK documentation when required.",
  },
  {
    code: "CO-16",
    title: "Missing Claim Info",
    oneLine: "Claim lacks required billing information.",
    gate: "G6 · NPI",
    metric: "Modeled — synthetic sandbox",
    cause: "Incomplete Loop 2010AA/2300 fields, invalid NPI checksum, or omitted qualifier.",
    fix: "Validate NPI Luhn check and required segments prior to clearinghouse upload.",
  },
  {
    code: "CO-197",
    title: "Prior Auth Absent",
    oneLine: "Precertification or authorization is absent.",
    gate: "G2 · 278",
    metric: "Modeled — synthetic sandbox",
    cause: "Procedure billed without an active prior authorization attached in Loop 2300 REF*G1.",
    fix: "Block release until 278 authorization status is verified and REF*G1 is populated.",
    isCenterShield: true,
  },
  {
    code: "CO-97",
    title: "NCCI Bundling Edit",
    oneLine: "Benefit included in another billed service.",
    gate: "G5 · PTP",
    metric: "Modeled — synthetic sandbox",
    cause: "Same-DOS procedure pair triggers an NCCI Procedure-to-Procedure bundling edit.",
    fix: "Evaluate CCMI indicator (0 vs 1) before submission and flag modifier review.",
  },
  {
    code: "CO-29",
    title: "Timely Filing Expired",
    oneLine: "The time limit for filing has expired.",
    gate: "G6 · SLA",
    metric: "Modeled — synthetic sandbox",
    cause: "Initial claim or corrected resubmission passed the payer filing window from DOS.",
    fix: "Monitor approaching claim age against payer windows and retain proof of submission.",
  },
];

export function FannedHeroSection() {
  return (
    <section
      id="hero"
      className="relative overflow-hidden min-h-[calc(100svh-56px)] flex flex-col justify-center pt-2 sm:pt-3 pb-4 sm:pb-6"
    >
      {/* ONE background aurora layer behind fan, z-index 0 (exact radial-gradients on #06121F) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          zIndex: 0,
          background:
            "radial-gradient(600px circle at 25% 65%, rgba(20,200,180,0.55), transparent 70%), radial-gradient(600px circle at 50% 60%, rgba(56,189,248,0.55), transparent 70%), radial-gradient(600px circle at 75% 65%, rgba(124,108,240,0.55), transparent 70%), #06121F",
        }}
      />

      {/* Luminous Clear Glass Gate Orbs (G1-G6 Trinkets, Desktop Only) */}
      <div aria-hidden="true" className="hidden lg:block pointer-events-none absolute inset-0 z-[1]">
        {HERO_GATE_ORBS.map((orb) => (
          <div
            key={orb.id}
            style={{
              left: orb.left,
              top: orb.top,
              ["--orb-dur" as string]: orb.dur,
              ["--orb-delay" as string]: orb.delay,
            }}
            className="lg-gate-orb-luminous absolute w-12 h-12 rounded-full flex items-center justify-center gap-1"
          >
            <span
              className={`w-1.5 h-1.5 rounded-full shadow-[0_0_8px_currentColor] ${
                orb.amber ? "bg-[#F5B544] text-[#F5B544]" : "bg-[#14C8B4] text-[#14C8B4]"
              }`}
            />
            <span className="font-mono text-[10px] font-bold text-[#F2FAF8]">
              {orb.id}
            </span>
          </div>
        ))}
      </div>

      <div className="relative w-full max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8" style={{ zIndex: 2 }}>
        {/* Compact Centered Headline + CTA Stack (fits full fan + modeled labels inside 100vh @ 1920x852) */}
        <div className="max-w-[760px] mx-auto text-center mb-2.5 sm:mb-3.5">
          <div className="inline-flex items-center gap-2 px-3 py-0.5 rounded-full bg-white/[0.08] border border-white/[0.24] font-mono text-[10.5px] text-[#F2FAF8]/90 tracking-[0.06em] mb-2 backdrop-blur-md">
            <span className="w-1.5 h-1.5 rounded-full bg-[#14C8B4]" />
            <span>X12 837P · Pre-Submission Controls</span>
          </div>

          <h1 className="text-[2rem] sm:text-[2.85rem] lg:text-[3.35rem] font-display font-bold tracking-[-0.035em] leading-[1.04] text-[#F2FAF8] text-balance drop-shadow-[0_4px_24px_rgba(6,18,31,0.45)]">
            Prevent Claim Denials{" "}
            <span className="block text-[#14C8B4]">Before Adjudication.</span>
          </h1>

          <p className="mt-2 text-[14px] sm:text-[15px] font-sans text-[#B9D2DC] leading-[1.5] max-w-[54ch] mx-auto">
            Catch missing authorizations, NCCI bundling pairs, NPI errors, and LCD gaps before clearinghouse release — with clear, policy-backed denial workflows.
          </p>

          {/* Liquid Glass Pill CTA Pair */}
          <div className="mt-3.5 flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-2.5 max-w-md sm:max-w-none mx-auto">
            <button
              type="button"
              onClick={() =>
                openAudit("Hero — $30 Denial Queue Review", {
                  planInterest: "$30 Denial Queue Review",
                })
              }
              className="lg-btn-teal w-full sm:w-auto px-5 py-2.5 sm:py-3 font-sans font-semibold text-[14px] flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>Book $30 Denial Queue Review</span>
              <ArrowRight className="w-4 h-4 shrink-0" />
            </button>

            <button
              type="button"
              onClick={() => scrollToId("sandbox")}
              className="lg-btn-pill w-full sm:w-auto px-5 py-2.5 sm:py-3 font-sans font-medium text-[14px] flex items-center justify-center gap-2 cursor-pointer"
            >
              <Terminal className="w-4 h-4 text-[#14C8B4] shrink-0" />
              <span>Try Live Sandbox</span>
            </button>
          </div>
        </div>

        {/* Hero Clear Transparent Liquid Glass Fan (CO-197 center w/ 160px chrome shield) */}
        <FannedCardDeck
          items={HERO_DENIAL_CARDS}
          centerIndex={2}
          cardWidth={256}
          stageHeight={316}
          spreadX={236}
          rotateYStep={14}
          rotateZStep={2.6}
          dropYStep={10}
          neighborOpacity={0.75}
          neighborBlur="blur(2px)"
          scaleOnlyHover
          initialRevealed
          ariaLabel="Fanned Denial Code Cards"
          getKey={(c) => c.code}
          renderCard={(card, { isCenter, isActive }) => {
            const heroGlass = isActive
              ? "lg-hero-glass-active"
              : isCenter
              ? "lg-hero-glass-center"
              : "lg-hero-glass-card";

            return (
              <div
                style={{
                  background: "rgba(255,255,255,0.07)",
                  backdropFilter: "blur(20px) saturate(200%)",
                  WebkitBackdropFilter: "blur(20px) saturate(200%)",
                }}
                className={`${heroGlass} h-[282px] p-4 flex flex-col justify-between relative overflow-hidden ${
                  card.isCenterShield ? "text-center items-center" : "text-left"
                }`}
              >
                {/* Resting layer (cross-fades out via opacity only — zero height/width change on hover) */}
                <div
                  className={`flex-1 w-full flex flex-col ${
                    card.isCenterShield
                      ? "items-center justify-center"
                      : "justify-center"
                  } transition-opacity duration-250 ${
                    isActive ? "opacity-0" : "opacity-100"
                  }`}
                >
                  {card.isCenterShield ? (
                    <>
                      {/* 160px Chrome Liquid-Metal Shield Centered (no dark badge) */}
                      <ChromeShieldEmblem size={160} />
                      <div className="mt-1 font-mono text-[1.75rem] font-bold tracking-tight text-[#FF6B7A] leading-none tabular-nums">
                        {card.code}
                      </div>
                      <h3 className="mt-0.5 font-display text-[14.5px] font-semibold text-[#F2FAF8] leading-snug">
                        {card.title}
                      </h3>
                    </>
                  ) : (
                    <>
                      <span className="font-mono text-[11px] font-medium text-[#14C8B4] tracking-[0.06em] mb-2">
                        {card.gate}
                      </span>
                      <div className="font-mono text-[1.85rem] font-bold tracking-tight text-[#FF6B7A] leading-none tabular-nums">
                        {card.code}
                      </div>
                      <h3 className="mt-2 font-display text-[16px] font-semibold text-[#F2FAF8] leading-snug">
                        {card.title}
                      </h3>
                      <p className="mt-1.5 font-sans text-[13px] text-[#F2FAF8]/85 leading-snug">
                        {card.oneLine}
                      </p>
                    </>
                  )}
                </div>

                {/* Hover / Tap Detail Layer — reveals INSIDE exact same card size via opacity ONLY */}
                <div
                  aria-hidden={!isActive}
                  className={`absolute inset-x-5 top-5 bottom-12 flex flex-col justify-center text-left transition-opacity duration-250 ${
                    isActive ? "opacity-100" : "opacity-0 pointer-events-none"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="font-mono text-[1.25rem] font-bold text-[#FF6B7A] leading-none tabular-nums">
                      {card.code}
                    </span>
                    <span className="font-mono text-[10.5px] font-medium text-[#14C8B4]">
                      {card.gate}
                    </span>
                  </div>
                  <h4 className="font-display text-[15px] font-semibold text-[#F2FAF8] leading-snug">
                    {card.title}
                  </h4>
                  <p className="mt-2 font-sans text-[12.5px] text-[#F2FAF8]/95 leading-snug">
                    <span className="text-[#B9D2DC]">Cause: </span>
                    {card.cause}
                  </p>
                  <p className="mt-2 font-sans text-[12.5px] text-[#14C8B4] leading-snug">
                    Fix: {card.fix}
                  </p>
                </div>

                <div className="relative z-10 w-full pt-2 border-t border-white/[0.18] flex items-center justify-between gap-2 font-mono text-[10px] text-[#F2FAF8]/78">
                  <span className="truncate">{card.metric}</span>
                  <span className="text-[#F2FAF8] shrink-0">
                    {isActive ? "Open" : "Inspect"}
                  </span>
                </div>
              </div>
            );
          }}
        />
      </div>
    </section>
  );
}

/* ============================================================================
   2. 6 GATES — Fanned Liquid Glass Deck
   ============================================================================ */
interface GateItem {
  id: string;
  title: string;
  oneLine: string;
  segment: string;
  detail: string;
  action: string;
}

const SIX_GATES: GateItem[] = [
  {
    id: "G1",
    title: "X12 999 Syntax",
    oneLine: "Checks envelope structure and loop completeness.",
    segment: "ISA / GS / ST",
    detail: "Validates SV101/SV102/SV104/SV107 line fields, charge totals, and required delimiters.",
    action: "Block on syntax error",
  },
  {
    id: "G2",
    title: "278 Prior Auth",
    oneLine: "Flags missing prior authorization references.",
    segment: "LOOP 2300 · REF*G1",
    detail: "Detects auth-required procedures missing an attached REF*G1 authorization number.",
    action: "Block until verified",
  },
  {
    id: "G3",
    title: "271 Eligibility",
    oneLine: "Confirms active member ID and COB signals.",
    segment: "LOOP 2000B",
    detail: "Checks coverage date windows, subscriber identifiers, and potential secondary payer risk.",
    action: "Hold for review",
  },
  {
    id: "G4",
    title: "LCD Necessity",
    oneLine: "Checks ICD-10-CM codes and LCD rationale.",
    segment: "HI*ABK / PWK",
    detail: "Validates raw ICD-10-CM format against loaded tables and prompts PWK documentation review.",
    action: "Hold for policy check",
  },
  {
    id: "G5",
    title: "NCCI / MUE Edits",
    oneLine: "Screens same-DOS bundling pairs and units.",
    segment: "SV1 · MOD 59 / XS",
    detail: "Checks effective-dated CCMI=0/1 bundling indicators, split-line MUE sums, and add-on rules.",
    action: "Block CCMI=0 · Hold CCMI=1",
  },
  {
    id: "G6",
    title: "POS / NPI & SLA",
    oneLine: "Validates NPI Luhn checks and filing age.",
    segment: "NM1*85 / 82",
    detail: "Verifies billing/rendering NPIs, bilateral Mod 50 rules, NDRA drug flags, and timely deadlines.",
    action: "Block bad NPI · Warn SLA",
  },
];

export function FannedGatesSection() {
  return (
    <section id="gates" className="relative overflow-hidden py-10 sm:py-12">
      <SectionAuroraGlow />
      <div className="relative z-10 w-full max-w-[1300px] mx-auto px-4 sm:px-6 lg:px-8">
        <GlassSectionHeader
          eyebrow="6 Gates · Modeled — synthetic sandbox"
          title="Six Pre-Submission Checks,"
          accent="One Glass Arc."
          subtitle="Each card guards a specific X12 837P failure mode. Hover or tap to inspect segment checks and release behavior."
        />

        <FannedCardDeck
          items={SIX_GATES}
          centerIndex={2}
          cardWidth={248}
          stageHeight={320}
          spreadX={196}
          rotateYStep={13}
          rotateZStep={2.4}
          dropYStep={12}
          neighborOpacity={0.75}
          neighborBlur="blur(2px)"
          scaleOnlyHover
          ariaLabel="6 Pre-Submission Gates"
          getKey={(g) => g.id}
          renderCard={(gate, { isCenter, isActive }) => {
            const cardGlass = isActive
              ? "lg-hero-glass-active"
              : isCenter
              ? "lg-hero-glass-center"
              : "lg-hero-glass-card";
            return (
              <div className={`${cardGlass} p-5 min-h-[240px] flex flex-col justify-between text-left`}>
              <div>
                <div className="flex items-center justify-between gap-2 mb-2.5">
                  <span className="font-mono text-[12px] font-bold text-[#F2FAF8] drop-shadow-[0_1px_6px_rgba(6,18,31,0.45)]">
                    {gate.id}
                  </span>
                  <span className="font-mono text-[10.5px] text-[#F2FAF8]/85 drop-shadow-[0_1px_6px_rgba(6,18,31,0.45)]">
                    {gate.segment}
                  </span>
                </div>
                <h3 className="font-display text-[17px] font-semibold text-[#F2FAF8]">
                  {gate.title}
                </h3>
                <p className="mt-1.5 font-sans text-[13.5px] text-[#F2FAF8]/90 leading-snug">
                  {gate.oneLine}
                </p>
              </div>

              <div
                className={`transition-all duration-300 overflow-hidden ${
                  isActive
                    ? "max-h-28 opacity-100 mt-3 pt-3 border-t border-white/[0.16]"
                    : "max-h-0 opacity-0 mt-0 pt-0 border-t border-transparent"
                }`}
              >
                <p className="font-sans text-[13px] text-[#F2FAF8] leading-snug">
                  {gate.detail}
                </p>
              </div>

              <div className="mt-3 pt-2.5 border-t border-white/[0.16] flex items-center justify-between font-mono text-[11px] text-[#F2FAF8]/85">
                <span className="text-[#F2FAF8]/95 truncate">{gate.action}</span>
                <span className="text-[#F2FAF8] font-medium shrink-0">{isActive ? "Open" : "Detail"}</span>
              </div>
            </div>
            );
          }}
        />
      </div>
    </section>
  );
}

/* ============================================================================
   3. SANDBOX — Fanned Engine Launchers Connected to Working Workbench Below
   ============================================================================ */
interface SandboxCardItem {
  id: "preflight" | "bots" | "queue" | "appeals" | "edi";
  code: string;
  title: string;
  oneLine: string;
  detail: string;
  icon: React.ComponentType<{ className?: string }>;
}

const SANDBOX_ITEMS: SandboxCardItem[] = [
  {
    id: "edi",
    code: "835",
    title: "Remittance Auditor",
    oneLine: "Parse X12 835 remittances and PLB adjustments.",
    detail: "Works with synthetic or de-identified files and exports clean CSV worklists.",
    icon: Binary,
  },
  {
    id: "bots",
    code: "SIM",
    title: "Counter-Bot Lab",
    oneLine: "Explore modeled responses to common payer edits.",
    detail: "Compare documentation and routing patterns in a synthetic sandbox scenario.",
    icon: Swords,
  },
  {
    id: "preflight",
    code: "837P",
    title: "837P Scrubber",
    oneLine: "Run real 6-gate checks on sample X12 claims.",
    detail: "Tests NPI Luhn, auth presence, ICD-10-CM format, NCCI pairs, and MUE units.",
    icon: ShieldCheck,
  },
  {
    id: "appeals",
    code: "DRAFT",
    title: "Policy Appeals",
    oneLine: "Draft structured appeal outlines with citations.",
    detail: "Includes client-side de-identification helpers before text is processed.",
    icon: FileCheck2,
  },
  {
    id: "queue",
    code: "SORT",
    title: "Queue Yield View",
    oneLine: "Compare FIFO queues vs value-ranked worklists.",
    detail: "Interactive illustration — modeled — synthetic sandbox, not a guaranteed outcome.",
    icon: Sliders,
  },
];

export function FannedSandboxHeaderSection() {
  return (
    <section id="sandbox" className="relative overflow-hidden pt-10 sm:pt-12 pb-6">
      <SectionAuroraGlow />
      <div className="relative z-10 w-full max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
        <GlassSectionHeader
          eyebrow="Sandbox · Modeled — synthetic sandbox"
          title="Pick an Engine,"
          accent="Run It Live Below."
          subtitle="Click any glass card to open that interactive scrubber or simulator in the live workbench underneath."
        />

        <FannedCardDeck
          items={SANDBOX_ITEMS}
          centerIndex={2}
          cardWidth={258}
          stageHeight={315}
          spreadX={224}
          rotateYStep={14}
          rotateZStep={2.6}
          dropYStep={14}
          neighborOpacity={0.75}
          neighborBlur="blur(2px)"
          scaleOnlyHover
          ariaLabel="Interactive Sandbox Engines"
          getKey={(s) => s.id}
          onCardClick={(item) => openSandboxTab(item.id)}
          renderCard={(item, { isCenter, isActive }) => {
            const Icon = item.icon;
            const cardGlass = isActive
              ? "lg-hero-glass-active"
              : isCenter
              ? "lg-hero-glass-center"
              : "lg-hero-glass-card";
            return (
              <div className={`${cardGlass} p-5 min-h-[236px] flex flex-col justify-between text-left`}>
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <div className="w-9 h-9 rounded-full bg-white/[0.10] border border-white/[0.22] text-[#14C8B4] flex items-center justify-center">
                      <Icon className="w-4 h-4" />
                    </div>
                    <span className="font-mono text-[11px] font-semibold text-[#14C8B4]">
                      {item.code}
                    </span>
                  </div>
                  <h3 className="font-display text-[17px] font-semibold text-[#F2FAF8]">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 font-sans text-[13.5px] text-[#B9D2DC] leading-snug">
                    {item.oneLine}
                  </p>
                </div>

                <div
                  className={`transition-all duration-300 overflow-hidden ${
                    isActive
                      ? "max-h-24 opacity-100 mt-3 pt-2.5 border-t border-white/[0.16]"
                      : "max-h-0 opacity-0 mt-0 pt-0 border-t border-transparent"
                  }`}
                >
                  <p className="font-sans text-[13px] text-[#F2FAF8] leading-snug">
                    {item.detail}
                  </p>
                </div>

                <div className="mt-3 pt-2.5 border-t border-white/[0.12] flex items-center justify-between font-mono text-[11px]">
                  <span className="text-[#7E9AA8]">Interactive</span>
                  <span className="text-[#14C8B4] font-semibold inline-flex items-center gap-1">
                    Open <ArrowRight className="w-3 h-3" />
                  </span>
                </div>
              </div>
            );
          }}
        />
      </div>
    </section>
  );
}

/* ============================================================================
   4. OFFERS — $25/hr, $299, $30 Queue Review, $599, $999
   ============================================================================ */
interface OfferItem {
  id: string;
  price: string;
  unit: string;
  tag?: string;
  title: string;
  oneLine: string;
  points: string[];
  detail: string;
  cta: string;
  popular?: boolean;
}

const OFFERS: OfferItem[] = [
  {
    id: "hourly",
    price: "$25",
    unit: "/ hr",
    title: "RCM Specialist",
    oneLine: "Hands-on analyst support inside your queue.",
    points: ["Denial triage & appeals", "Prior auth follow-up", "EST / CST / PST overlap"],
    detail: "Flexible hourly scope with zero percentage-of-collections fee.",
    cta: "Request $25/hr Support",
  },
  {
    id: "audit-299",
    price: "$299",
    unit: "one-time",
    title: "Focused 835 Audit",
    oneLine: "One specialty or payer slice reviewed cleanly.",
    points: ["Up to 1,000 claim lines", "CARC / RARC breakdown", "PDF + CSV summary brief"],
    detail: "De-identified data only. Clear list of preventable vs payer-side edits.",
    cta: "Request $299 Audit",
  },
  {
    id: "review-30",
    price: "$30",
    unit: "flat review",
    tag: "POPULAR",
    title: "Denial Queue Review",
    oneLine: "30-min live walkthrough of your top denials.",
    points: ["Live screen-share review", "CO-197 / CO-50 / CO-97 triage", "3-step action checklist"],
    detail: "Bring redacted examples or summary counts — no patient identifiers needed.",
    cta: "Book $30 Denial Queue Review",
    popular: true,
  },
  {
    id: "audit-599",
    price: "$599",
    unit: "one-time",
    title: "Full Specialty Audit",
    oneLine: "Multi-payer review covering edits and aging.",
    points: ["Up to 5,000 claim lines", "NCCI / MUE risk summary", "45-min walkthrough call"],
    detail: "Well suited for independent clinics and specialty groups.",
    cta: "Request $599 Audit",
  },
  {
    id: "audit-999",
    price: "$999",
    unit: "one-time",
    title: "Multi-Site / BPO Audit",
    oneLine: "Portfolio audit and 30-day workflow plan.",
    points: ["Up to 15,000 claim lines", "Payer denial matrix", "30-day action roadmap"],
    detail: "Built for billing companies and multi-location clinic groups.",
    cta: "Request $999 Audit",
  },
];

export function FannedOffersSection() {
  return (
    <section id="offers" className="relative overflow-hidden py-10 sm:py-12">
      <SectionAuroraGlow />
      <div className="relative z-10 w-full max-w-[1300px] mx-auto px-4 sm:px-6 lg:px-8">
        <GlassSectionHeader
          eyebrow="Offers · Flat-Fee Entry"
          title="Start Small,"
          accent="Scope Clearly."
          subtitle="Choose a $30 queue review, a flat-fee de-identified 835 audit, or $25/hr hands-on RCM analyst support."
        />

        <FannedCardDeck
          items={OFFERS}
          centerIndex={2}
          cardWidth={272}
          stageHeight={375}
          spreadX={232}
          rotateYStep={14}
          rotateZStep={2.6}
          dropYStep={15}
          neighborOpacity={0.75}
          neighborBlur="blur(2px)"
          scaleOnlyHover
          ariaLabel="Service Offers"
          getKey={(o) => o.id}
          renderCard={(offer, { isCenter, isActive }) => {
            const cardGlass = isActive
              ? "lg-hero-glass-active"
              : isCenter
              ? "lg-hero-glass-center"
              : "lg-hero-glass-card";
            return (
              <div className={`${cardGlass} p-5 min-h-[302px] flex flex-col justify-between text-left`}>
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  {/* Amber strictly for price/popular */}
                  <div className="flex items-baseline gap-1.5">
                    <span className="font-mono text-[2rem] font-bold text-[#F5B544] leading-none tabular-nums">
                      {offer.price}
                    </span>
                    <span className="font-mono text-[11px] text-[#B9D2DC]">
                      {offer.unit}
                    </span>
                  </div>
                  {offer.popular ? (
                    <span className="px-2 py-0.5 rounded-full bg-[#F5B544]/18 border border-[#F5B544]/50 font-mono text-[10px] font-semibold text-[#F5B544]">
                      {offer.tag}
                    </span>
                  ) : (
                    <Briefcase className="w-4 h-4 text-[#7E9AA8]" />
                  )}
                </div>

                <h3 className="font-display text-[17px] font-semibold text-[#F2FAF8]">
                  {offer.title}
                </h3>
                <p className="mt-1 font-sans text-[13.5px] text-[#B9D2DC] leading-snug">
                  {offer.oneLine}
                </p>

                <ul className="mt-3 space-y-1.5">
                  {offer.points.map((pt) => (
                    <li key={pt} className="flex items-start gap-2 font-sans text-[13px] text-[#F2FAF8]/90">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#14C8B4] shrink-0 mt-0.5" />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div
                className={`transition-all duration-300 overflow-hidden ${
                  isActive
                    ? "max-h-20 opacity-100 mt-2.5 pt-2.5 border-t border-white/[0.16]"
                    : "max-h-0 opacity-0 mt-0 pt-0 border-t border-transparent"
                }`}
              >
                <p className="font-sans text-[12.5px] text-[#B9D2DC] leading-snug">
                  {offer.detail}
                </p>
              </div>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  openAudit(`Offer — ${offer.title} (${offer.price} ${offer.unit})`, {
                    planInterest: `${offer.title} (${offer.price} ${offer.unit})`,
                  });
                }}
                className={`mt-4 w-full py-2.5 px-3 font-sans font-semibold text-[13px] flex items-center justify-center gap-1.5 cursor-pointer ${
                  offer.popular ? "lg-btn-teal" : "lg-btn-pill"
                }`}
              >
                <span className="truncate">{offer.cta}</span>
              </button>
            </div>
            );
          }}
        />
      </div>
    </section>
  );
}

/* ============================================================================
   5. PRICING — Pilot Waitlist Only (No Stripe / Self-Serve / Most Deployed)
   ============================================================================ */
interface PricingItem {
  id: string;
  name: string;
  monthly: string;
  annual: string;
  tag?: string;
  oneLine: string;
  points: string[];
  detail: string;
}

const PRICING_ITEMS: PricingItem[] = [
  {
    id: "sandbox",
    name: "Sandbox",
    monthly: "$0",
    annual: "$0",
    oneLine: "Synthetic evaluation directly in browser.",
    points: ["Sample 837P 6-gate checks", "CARC / RARC lookup index", "No account required"],
    detail: "Modeled — synthetic sandbox. Explore workflows without uploading real claim data.",
  },
  {
    id: "biller",
    name: "Pro Biller Seat",
    monthly: "$99",
    annual: "$79",
    tag: "POPULAR",
    oneLine: "Individual billing analyst & auditor seat.",
    points: ["De-identification helpers", "Appeal letter drafts", "CSV & brief exports"],
    detail: "Pilot waitlist pricing — billed monthly or annually when pilot onboarding opens.",
  },
  {
    id: "clinic",
    name: "Clinic Growth",
    monthly: "$1,850",
    annual: "$1,490",
    oneLine: "Multi-seat workflow for specialty clinics.",
    points: ["Up to 15,000 claims / mo", "All 6 pre-submission checks", "Shared worklist queue"],
    detail: "Modeled capacity target — scoped individually during 30-day pilot discovery.",
  },
  {
    id: "system",
    name: "Health System",
    monthly: "$6,100",
    annual: "$4,900",
    oneLine: "Custom pilot scope for large billing teams.",
    points: ["High-volume 837P / 835", "Custom payer rule tuning", "Dedicated onboarding"],
    detail: "Requires written pilot agreement and security review before any production data use.",
  },
];

export function FannedPricingSection() {
  const [billing, setBilling] = useState<"annual" | "monthly">("annual");

  return (
    <section id="pricing" className="relative overflow-hidden py-10 sm:py-12">
      <SectionAuroraGlow />
      <div className="relative z-10 w-full max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
        <GlassSectionHeader
          eyebrow="Pricing · Modeled — synthetic sandbox"
          title="Pilot Pricing,"
          accent="Join Waitlist."
          subtitle="Flat seat and team pricing concepts with zero percent-of-collections fee. Final pilot scope is agreed in writing before onboarding."
        />

        <div className="flex justify-center mb-5">
          <div className="inline-flex items-center p-1 rounded-full bg-white/[0.07] border border-white/[0.20] backdrop-blur-xl">
            {(["annual", "monthly"] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => setBilling(mode)}
                className={`px-4 py-1.5 rounded-full font-mono text-[11.5px] font-medium transition-all cursor-pointer ${
                  billing === mode
                    ? "bg-[#14C8B4]/28 border border-[#14C8B4]/60 text-[#F2FAF8]"
                    : "text-[#B9D2DC] border border-transparent hover:text-[#F2FAF8]"
                }`}
              >
                {mode === "annual" ? "Annual" : "Monthly"}
              </button>
            ))}
          </div>
        </div>

        <FannedCardDeck
          items={PRICING_ITEMS}
          centerIndex={1}
          cardWidth={278}
          stageHeight={365}
          spreadX={252}
          rotateYStep={13}
          rotateZStep={2.4}
          dropYStep={14}
          neighborOpacity={0.75}
          neighborBlur="blur(2px)"
          scaleOnlyHover
          ariaLabel="Pilot Pricing Plans"
          getKey={(p) => p.id}
          renderCard={(plan, { isCenter, isActive }) => {
            const price = billing === "annual" ? plan.annual : plan.monthly;
            const cardGlass = isActive
              ? "lg-hero-glass-active"
              : isCenter
              ? "lg-hero-glass-center"
              : "lg-hero-glass-card";
            return (
              <div className={`${cardGlass} p-5 min-h-[296px] flex flex-col justify-between text-left`}>
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <div className="flex items-baseline gap-1">
                      <span className="font-mono text-[1.95rem] font-bold text-[#F5B544] leading-none tabular-nums">
                        {price}
                      </span>
                      <span className="font-mono text-[11px] text-[#7E9AA8]">/ mo</span>
                    </div>
                    {plan.tag && (
                      <span className="px-2 py-0.5 rounded-full bg-[#F5B544]/18 border border-[#F5B544]/50 font-mono text-[10px] font-semibold text-[#F5B544]">
                        {plan.tag}
                      </span>
                    )}
                  </div>

                  <h3 className="font-display text-[17px] font-semibold text-[#F2FAF8]">
                    {plan.name}
                  </h3>
                  <p className="mt-1 font-sans text-[13.5px] text-[#B9D2DC] leading-snug">
                    {plan.oneLine}
                  </p>

                  <ul className="mt-3 space-y-1.5">
                    {plan.points.map((pt) => (
                      <li key={pt} className="flex items-start gap-2 font-sans text-[13px] text-[#F2FAF8]/90">
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#14C8B4] shrink-0 mt-0.5" />
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div
                  className={`transition-all duration-300 overflow-hidden ${
                    isActive
                      ? "max-h-20 opacity-100 mt-2.5 pt-2.5 border-t border-white/[0.16]"
                      : "max-h-0 opacity-0 mt-0 pt-0 border-t border-transparent"
                  }`}
                >
                  <p className="font-sans text-[12.5px] text-[#B9D2DC] leading-snug">
                    {plan.detail}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    openAudit(`Waitlist — ${plan.name} (${price}/mo ${billing})`, {
                      planInterest: `${plan.name} — Pilot Waitlist (${price}/mo ${billing})`,
                    });
                  }}
                  className={`mt-4 w-full py-2.5 px-3 font-sans font-semibold text-[13px] flex items-center justify-center gap-1.5 cursor-pointer ${
                    plan.tag ? "lg-btn-teal" : "lg-btn-pill"
                  }`}
                >
                  <span>Pilot pricing — join waitlist</span>
                </button>
              </div>
            );
          }}
        />
      </div>
    </section>
  );
}

/* ============================================================================
   6. FOUNDER + VERIFIABLE PROOF CARDS
   ============================================================================ */
interface ProofItem {
  id: string;
  isFounder?: boolean;
  label: string;
  metric: string;
  title: string;
  oneLine: string;
  detail: string;
  icon: React.ComponentType<{ className?: string }>;
}

const FOUNDER_PROOF: ProofItem[] = [
  {
    id: "cms",
    label: "RULES",
    metric: "FY2027",
    title: "CMS Table Support",
    oneLine: "Built to load official ICD-10-CM and NCCI tables locally.",
    detail: "Modeled — synthetic sandbox. Public demos run with safe synthetic sample claims.",
    icon: Database,
  },
  {
    id: "phi",
    label: "PRIVACY",
    metric: "Zero-PHI",
    title: "De-Identification Helpers",
    oneLine: "Client-side redaction helpers for safer review workflows.",
    detail: "Bring summary counts or redacted examples; no EHR credentials required to try the sandbox.",
    icon: Lock,
  },
  {
    id: "founder",
    isFounder: true,
    label: "FOUNDER",
    metric: "US RCM",
    title: "Pavan Raj. G",
    oneLine: "Built from hands-on healthcare revenue cycle work.",
    detail: "Experience spanning Epic, Oracle Health, athenahealth, and MEDITECH workflows.",
    icon: UserCheck,
  },
  {
    id: "tests",
    label: "TESTS",
    metric: "20 / 20",
    title: "Unit Test Suites",
    oneLine: "Core parsers, NPI checks, and edit rules are tested.",
    detail: "Modeled — synthetic sandbox. Every demo metric is labeled transparently.",
    icon: Cpu,
  },
  {
    id: "interop",
    label: "FORMATS",
    metric: "X12 + FHIR",
    title: "Standard File Workflows",
    oneLine: "Works beside existing EHRs via standard exports.",
    detail: "Supports read-only shadow pilots before changing any live billing step.",
    icon: Workflow,
  },
];

export function FannedFounderProofSection() {
  return (
    <section id="proof" className="relative overflow-hidden py-10 sm:py-12">
      <SectionAuroraGlow />
      <div className="relative z-10 w-full max-w-[1300px] mx-auto px-4 sm:px-6 lg:px-8">
        <GlassSectionHeader
          eyebrow="Founder & Architecture · Modeled — synthetic sandbox"
          title="Built by a Practitioner,"
          accent="Grounded in Code."
          subtitle="No fabricated customer testimonials — meet the founder and review the verifiable design choices behind the project."
        />

        <FannedCardDeck
          items={FOUNDER_PROOF}
          centerIndex={2}
          cardWidth={272}
          stageHeight={345}
          spreadX={234}
          rotateYStep={14}
          rotateZStep={2.6}
          dropYStep={14}
          neighborOpacity={0.75}
          neighborBlur="blur(2px)"
          scaleOnlyHover
          ariaLabel="Founder and Architecture Proof Cards"
          getKey={(c) => c.id}
          renderCard={(card, { isCenter, isActive }) => {
            const Icon = card.icon;
            const cardGlass = isActive
              ? "lg-hero-glass-active"
              : isCenter
              ? "lg-hero-glass-center"
              : "lg-hero-glass-card";
            if (card.isFounder) {
              return (
                <div className={`${cardGlass} p-5 min-h-[296px] flex flex-col justify-between items-center text-center`}>
                  <div className="flex flex-col items-center">
                    <div className="relative w-20 h-20 rounded-full overflow-hidden border border-white/30 bg-[#06121F] shadow-[0_12px_28px_rgba(2,8,18,0.65)] mb-3">
                      <Image
                        src="/images/pavan_headshot.png"
                        alt="Pavan Raj. G — Founder"
                        fill
                        priority
                        sizes="80px"
                        className="object-cover object-top"
                      />
                    </div>
                    <span className="font-mono text-[11px] font-semibold text-[#F2FAF8]/95 tracking-[0.08em] drop-shadow-[0_1px_6px_rgba(6,18,31,0.55)]">
                      {card.label} · {card.metric}
                    </span>
                    <h3 className="mt-1 font-display text-[21px] font-bold text-[#F2FAF8] drop-shadow-[0_1px_8px_rgba(6,18,31,0.4)]">
                      {card.title}
                    </h3>
                    <p className="mt-1.5 font-sans text-[13.5px] text-[#F2FAF8]/92 leading-snug">
                      {card.oneLine}
                    </p>
                    <div className="mt-2 inline-flex items-center gap-1 font-mono text-[11px] text-[#F2FAF8]/88 drop-shadow-[0_1px_6px_rgba(6,18,31,0.5)]">
                      <MapPin className="w-3 h-3 text-[#F2FAF8]" />
                      UAE · US Time Zones
                    </div>
                  </div>

                  <div
                    className={`transition-all duration-300 overflow-hidden ${
                      isActive
                        ? "max-h-20 opacity-100 mt-2.5 pt-2.5 border-t border-white/[0.16]"
                        : "max-h-0 opacity-0 mt-0 pt-0 border-t border-transparent"
                    }`}
                  >
                    <p className="font-sans text-[12.5px] text-[#F2FAF8] leading-snug">
                      {card.detail}
                    </p>
                  </div>

                  <div className="mt-3 flex items-center justify-center gap-2">
                    <a
                      href="https://calendly.com/pavanraj-rcm/15min"
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="lg-btn-teal px-3 py-1.5 font-sans text-[12px] font-semibold inline-flex items-center gap-1"
                    >
                      <Calendar className="w-3.5 h-3.5" /> Call
                    </a>
                    <a
                      href="mailto:pavanraj.rcm@gmail.com"
                      onClick={(e) => e.stopPropagation()}
                      className="lg-btn-pill px-3 py-1.5 font-sans text-[12px] inline-flex items-center gap-1"
                    >
                      <Mail className="w-3.5 h-3.5 text-[#14C8B4]" /> Email
                    </a>
                    <a
                      href="/resume.pdf"
                      download="Pavan_Raj_G_RCM_Resume.pdf"
                      onClick={(e) => e.stopPropagation()}
                      className="lg-btn-pill w-8 h-8 flex items-center justify-center"
                      aria-label="Download Resume PDF"
                    >
                      <Download className="w-3.5 h-3.5 text-[#14C8B4]" />
                    </a>
                    <a
                      href="https://www.linkedin.com/in/pavan-raj-rcm/"
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="lg-btn-pill w-8 h-8 flex items-center justify-center text-[#38BDF8]"
                      aria-label="LinkedIn"
                    >
                      <Linkedin className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </div>
              );
            }

            return (
              <div className={`${cardGlass} p-5 min-h-[238px] flex flex-col justify-between text-left`}>
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="font-mono text-[11px] text-[#7E9AA8] tracking-[0.08em]">
                      {card.label}
                    </span>
                    <Icon className="w-4 h-4 text-[#14C8B4]" />
                  </div>
                  <div className="font-mono text-[1.6rem] font-bold text-[#14C8B4] tabular-nums leading-none">
                    {card.metric}
                  </div>
                  <h3 className="mt-2 font-display text-[17px] font-semibold text-[#F2FAF8]">
                    {card.title}
                  </h3>
                  <p className="mt-1.5 font-sans text-[13.5px] text-[#B9D2DC] leading-snug">
                    {card.oneLine}
                  </p>
                </div>

                <div
                  className={`transition-all duration-300 overflow-hidden ${
                    isActive
                      ? "max-h-24 opacity-100 mt-3 pt-2.5 border-t border-white/[0.16]"
                      : "max-h-0 opacity-0 mt-0 pt-0 border-t border-transparent"
                  }`}
                >
                  <p className="font-sans text-[12.5px] text-[#F2FAF8] leading-snug">
                    {card.detail}
                  </p>
                </div>
              </div>
            );
          }}
        />
      </div>
    </section>
  );
}

/* ============================================================================
   7. FINAL CTA — Fanned 3-Card Closing Liquid Glass Deck
   ============================================================================ */
interface CtaItem {
  id: string;
  isMain?: boolean;
  label: string;
  title: string;
  oneLine: string;
  detail: string;
}

const FINAL_CTA_ITEMS: CtaItem[] = [
  {
    id: "left",
    label: "NO EHR SWAP",
    title: "Keep Your Stack",
    oneLine: "Plug in with standard X12 exports alongside any EHR.",
    detail: "Review findings in read-only mode before changing live queues.",
  },
  {
    id: "main",
    isMain: true,
    label: "START HERE",
    title: "Prevent Claim Denials Before Adjudication.",
    oneLine: "Book a $30 Denial Queue Review or explore the live sandbox right now.",
    detail: "No sales lock-in, no percent-of-collections fee.",
  },
  {
    id: "right",
    label: "TRANSPARENT",
    title: "Clear Labels Only",
    oneLine: "Official CARC meanings with modeled sandbox disclaimers.",
    detail: "Built for teams who want honest, inspectable controls.",
  },
];

export function FannedFinalCtaSection() {
  return (
    <section id="cta" className="relative overflow-hidden py-10 sm:py-14">
      <SectionAuroraGlow />
      <div className="relative z-10 w-full max-w-[1160px] mx-auto px-4 sm:px-6 lg:px-8">
        <FannedCardDeck
          items={FINAL_CTA_ITEMS}
          centerIndex={1}
          cardWidth={372}
          stageHeight={320}
          spreadX={310}
          rotateYStep={15}
          rotateZStep={2.4}
          dropYStep={14}
          neighborOpacity={0.75}
          neighborBlur="blur(2px)"
          scaleOnlyHover
          ariaLabel="Final Call to Action"
          getKey={(c) => c.id}
          renderCard={(card, { isCenter, isActive }) => {
            const cardGlass = isActive
              ? "lg-hero-glass-active"
              : isCenter
              ? "lg-hero-glass-center"
              : "lg-hero-glass-card";
            if (card.isMain) {
              return (
                <div className={`${cardGlass} px-7 py-6 sm:px-8 sm:py-7 min-h-[268px] flex flex-col justify-between text-center`}>
                  <div>
                    <span className="font-mono text-[11px] font-medium text-[#F2FAF8]/90 tracking-[0.08em]">
                      {card.label}
                    </span>
                    <h2 className="mt-2 font-display text-[1.45rem] sm:text-[1.58rem] font-bold text-[#F2FAF8] leading-[1.18] tracking-[-0.02em] text-balance">
                      {card.title}
                    </h2>
                    <p className="mt-2.5 font-sans text-[13.5px] text-[#F2FAF8]/88 leading-snug">
                      {card.oneLine}
                    </p>
                  </div>

                  <div className="mt-5 flex flex-col gap-2.5">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        openAudit("Final CTA — $30 Denial Queue Review", {
                          planInterest: "$30 Denial Queue Review",
                        });
                      }}
                      className="lg-btn-teal w-full py-3 px-4 font-sans font-semibold text-[14px] flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <span>Book $30 Denial Queue Review</span>
                      <ArrowRight className="w-4 h-4 shrink-0" />
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        scrollToId("sandbox");
                      }}
                      className="lg-btn-pill w-full py-2.5 px-4 font-sans font-medium text-[13.5px] flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <Terminal className="w-3.5 h-3.5 text-[#14C8B4]" />
                      <span>Try Live Sandbox</span>
                    </button>
                  </div>
                </div>
              );
            }

            return (
              <div className={`${cardGlass} p-6 min-h-[218px] flex flex-col justify-between text-left`}>
                <div>
                  <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[#14C8B4] tracking-[0.08em] mb-2">
                    <Layers className="w-3.5 h-3.5" />
                    {card.label}
                  </span>
                  <h3 className="font-display text-[18px] font-semibold text-[#F2FAF8]">
                    {card.title}
                  </h3>
                  <p className="mt-1.5 font-sans text-[13.5px] text-[#B9D2DC] leading-snug">
                    {card.oneLine}
                  </p>
                </div>

                <div
                  className={`transition-all duration-300 overflow-hidden ${
                    isActive
                      ? "max-h-20 opacity-100 mt-3 pt-2.5 border-t border-white/[0.16]"
                      : "max-h-0 opacity-0 mt-0 pt-0 border-t border-transparent"
                  }`}
                >
                  <p className="font-sans text-[12.5px] text-[#F2FAF8] leading-snug">
                    {card.detail}
                  </p>
                </div>

                <div className="mt-3 pt-2.5 border-t border-white/[0.12] font-mono text-[11px] text-[#7E9AA8]">
                  <Link href="/security" onClick={(e) => e.stopPropagation()} className="text-[#14C8B4] hover:underline">
                    Security notes
                  </Link>
                </div>
              </div>
            );
          }}
        />
      </div>
    </section>
  );
}
