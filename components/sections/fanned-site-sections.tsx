"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { FannedCardDeck } from "@/components/ui/fanned-card-deck";
import { STRIPE_PLANS, type PlanTierId } from "@/lib/stripe-plans";
import { useAuth } from "@/components/context/auth-context";
import { getSupabaseBrowserClient } from "@/lib/supabase";
import {
  ArrowRight,
  ShieldCheck,
  ShieldAlert,
  AlertTriangle,
  Terminal,
  Swords,
  FileCheck2,
  Binary,
  Sliders,
  Sparkles,
  CheckCircle2,
  Calendar,
  Mail,
  Download,
  MapPin,
  Lock,
  Cpu,
  Database,
  Workflow,
  Loader2,
  CreditCard,
  Briefcase,
  UserCheck,
  Layers,
  AlertCircle,
} from "lucide-react";
import { Linkedin } from "@/components/ui/social-icons";

function openAudit(source: string, extra?: { orgType?: string; monthlyVolume?: string; primaryPain?: string; planInterest?: string }) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(
    new CustomEvent("dcr:open-audit-modal", {
      detail: { source, ...extra },
    })
  );
}

function openSandboxTab(tab?: "queue" | "preflight" | "bots" | "appeals" | "pavon" | "fhir" | "edi") {
  if (typeof window === "undefined") return;
  if (tab) {
    window.dispatchEvent(new CustomEvent("dcr:switch-workbench-tab", { detail: { tab } }));
  }
  const el = document.getElementById("workspace");
  if (el) {
    el.scrollIntoView({ behavior: "smooth", block: "start" });
  }
}

function scrollToId(id: string) {
  if (typeof window === "undefined") return;
  const el = document.getElementById(id);
  if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
}

/* ============================================================================
   SHARED SECTION HEADER (Consistent dark navy + teal + mono eyebrow discipline)
   ============================================================================ */
function FanSectionHeader({
  eyebrow,
  title,
  highlight,
  subtitle,
}: {
  eyebrow: string;
  title: string;
  highlight?: string;
  subtitle: string;
}) {
  return (
    <div className="max-w-2xl mx-auto text-center mb-6 sm:mb-10 px-4">
      <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-[#071020] border border-[#34E8B8]/25 eyebrow-mono text-[10px] font-semibold text-[#34E8B8] mb-3.5">
        <span className="w-1.5 h-1.5 rounded-full bg-[#34E8B8]" aria-hidden="true" />
        {eyebrow}
      </div>
      <h2 className="text-[1.75rem] sm:text-[2.45rem] lg:text-[2.75rem] font-display font-extrabold text-[#F2F6FA] tracking-[-0.03em] leading-[1.08] text-balance">
        {title}{" "}
        {highlight && <span className="text-[#34E8B8]">{highlight}</span>}
      </h2>
      <p className="mt-3 text-[13.5px] sm:text-[15px] font-sans text-slate-300/90 leading-[1.65] max-w-[58ch] mx-auto">
        {subtitle}
      </p>
    </div>
  );
}

/* ============================================================================
   1. HERO — Fanned Denial Code Cards (Official CARC Definitions Only)
   ============================================================================ */
interface DenialFanCard {
  code: string;
  category: string;
  officialLabel: string;
  tone: "red" | "amber";
  gate: string;
  modeledImpact: string;
  detailCause: string;
  detailFix: string;
  citation: string;
}

const HERO_DENIAL_CARDS: DenialFanCard[] = [
  {
    code: "CO-50",
    category: "MEDICAL NECESSITY",
    officialLabel: "Non-covered service — medical necessity not established",
    tone: "red",
    gate: "G4 · LCD GUARD",
    modeledImpact: "Modeled example · high-dollar",
    detailCause: "Submitted ICD-10 diagnosis does not meet payer LCD/NCD coverage rationale or lacks supporting conservative-care documentation.",
    detailFix: "Cross-check CMS LCD criteria before submission and attach PWK clinical rationale when required.",
    citation: "CARC 50 · Official X12 Definition",
  },
  {
    code: "CO-16",
    category: "CLAIM DATA ERROR",
    officialLabel: "Claim lacks information or has submission/billing error(s)",
    tone: "amber",
    gate: "G6 · POS / NPI",
    modeledImpact: "Modeled example · rework driver",
    detailCause: "Missing rendering NPI, invalid taxonomy, incomplete Loop 2010AA/2300 fields, or omitted remark-code data.",
    detailFix: "Validate NPI Luhn check, Loop completeness, and required qualifiers pre-clearinghouse.",
    citation: "CARC 16 · Official X12 Definition",
  },
  {
    code: "CO-197",
    category: "PRIOR AUTHORIZATION",
    officialLabel: "Precertification / authorization / notification absent",
    tone: "red",
    gate: "G2 · 278 AUTH",
    modeledImpact: "Modeled · #1 preventable edit",
    detailCause: "Procedure billed without an active prior authorization number attached in Loop 2300 REF*G1.",
    detailFix: "Flag missing auth before 837P release, verify 278 status, and block claim until REF*G1 is confirmed.",
    citation: "CARC 197 · Official X12 Definition",
  },
  {
    code: "CO-97",
    category: "BUNDLING / NCCI",
    officialLabel: "Benefit included in payment for another service/procedure",
    tone: "amber",
    gate: "G5 · NCCI / MUE",
    modeledImpact: "Modeled example · coding edit",
    detailCause: "NCCI Procedure-to-Procedure pair billed together on the same DOS without supporting modifier documentation.",
    detailFix: "Check CCMI indicator (0 vs 1) against CMS NCCI tables; hold CCMI=1 pairs for modifier review.",
    citation: "CARC 97 · Official X12 Definition",
  },
  {
    code: "CO-29",
    category: "TIMELY FILING",
    officialLabel: "The time limit for filing has expired",
    tone: "red",
    gate: "G6 · FILING SLA",
    modeledImpact: "Modeled · hard write-off risk",
    detailCause: "Initial claim or corrected resubmission crossed the payer-specific timely filing window after DOS.",
    detailFix: "Track aging against payer deadlines and escalate approaching claims with proof of timely filing.",
    citation: "CARC 29 · Official X12 Definition",
  },
];

export function FannedHeroSection() {
  return (
    <section
      id="hero"
      className="relative overflow-hidden bg-[#04070F] pt-5 sm:pt-7 pb-14 sm:pb-20 border-b border-white/[0.07]"
    >
      {/* Rich Dark Navy + Teal Ambient Back Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 68% 50% at 50% 42%, rgba(52,232,184,0.16) 0%, rgba(13,148,136,0.05) 45%, transparent 74%), radial-gradient(ellipse 40% 35% at 15% 65%, rgba(251,125,149,0.08), transparent 68%), radial-gradient(ellipse 40% 35% at 85% 65%, rgba(242,201,125,0.07), transparent 68%)",
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 hero-spatial-grid opacity-35 [mask-image:radial-gradient(ellipse_75%_65%_at_50%_40%,black_25%,transparent_96%)]"
      />

      <div className="relative z-10 w-full max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Top Centered Copy Stack */}
        <div className="max-w-[780px] mx-auto text-center mb-6 sm:mb-8">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-[#081224] border border-white/[0.12] eyebrow-mono text-[9.5px] sm:text-[10px] font-semibold text-slate-300 mb-4">
            <span className="text-[#FB7D95]">PAYER BOTS DENY</span>
            <span className="text-white/25">/</span>
            <span className="text-[#34E8B8]">PROVIDER BOT DEFENDS</span>
          </div>

          <h1 className="text-[2.1rem] sm:text-[3.25rem] lg:text-[4.15rem] font-extrabold font-display tracking-[-0.035em] leading-[1.04] text-balance">
            <span className="block text-[#F2F6FA] drop-shadow-[0_10px_28px_rgba(2,6,20,0.75)]">
              Prevent Claim Denials
            </span>
            <span className="block mt-1 text-[#34E8B8] drop-shadow-[0_8px_32px_rgba(52,232,184,0.22)]">
              Before Adjudication.
            </span>
          </h1>

          <p className="mt-4 sm:mt-5 text-[14.5px] sm:text-[16px] font-sans text-slate-300 leading-[1.66] max-w-[58ch] mx-auto">
            Catch missing authorizations, NCCI bundling pairs, NPI/Loop errors, and LCD gaps on X12{" "}
            <span className="font-mono text-[#34E8B8]">837P</span> claims before clearinghouse release — and turn{" "}
            <span className="font-mono text-[#F2C97D]">835</span> denials into policy-backed appeals.
          </p>

          {/* Exact Requested CTA Pair */}
          <div className="mt-6 flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 max-w-md sm:max-w-none mx-auto">
            <button
              type="button"
              onClick={() =>
                openAudit("Hero — $30 Denial Queue Review", {
                  planInterest: "$30 Denial Queue Review",
                })
              }
              className="apple-gel-press w-full sm:w-auto px-6 py-3.5 rounded-xl bg-[#34E8B8] hover:brightness-105 border border-[#34E8B8]/70 text-[#04070F] font-mono font-bold text-[12px] sm:text-[12.5px] uppercase tracking-[0.04em] flex items-center justify-center gap-2 shadow-[0_12px_32px_-8px_rgba(52,232,184,0.45)] cursor-pointer"
            >
              <span>Book $30 Denial Queue Review</span>
              <ArrowRight className="w-4 h-4 shrink-0" />
            </button>

            <button
              type="button"
              onClick={() => scrollToId("sandbox")}
              className="apple-gel-press w-full sm:w-auto px-6 py-3.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.11] border border-white/[0.16] text-white font-mono font-semibold text-[12px] sm:text-[12.5px] uppercase tracking-[0.04em] flex items-center justify-center gap-2 cursor-pointer"
            >
              <Terminal className="w-4 h-4 text-[#34E8B8] shrink-0" />
              <span>Try Live Sandbox</span>
            </button>
          </div>
        </div>

        {/* 3D Fanned Denial Code Cards */}
        <FannedCardDeck
          items={HERO_DENIAL_CARDS}
          centerIndex={2}
          cardWidth={276}
          stageHeight={405}
          spreadX={212}
          rotateYStep={15}
          rotateZStep={3.4}
          dropYStep={20}
          initialRevealed
          ariaLabel="Fanned Denial Code Cards"
          getKey={(c) => c.code}
          renderCard={(card, { isCenter, isActive }) => {
            const isRed = card.tone === "red";
            const accent = isRed ? "text-[#FB7D95]" : "text-[#F2C97D]";
            const border =
              isActive
                ? "border-[#34E8B8]/75"
                : isCenter
                ? "border-[#34E8B8]/50"
                : isRed
                ? "border-[#FB7D95]/30"
                : "border-[#F2C97D]/30";
            const Icon = isRed ? ShieldAlert : AlertTriangle;

            return (
              <div
                className={`rounded-2xl p-5 border ${border} ${
                  isActive
                    ? "fan-card-surface-hero fan-card-surface-active"
                    : isCenter
                    ? "fan-card-surface-hero"
                    : "fan-card-surface"
                } min-h-[296px] flex flex-col justify-between text-left relative overflow-hidden`}
              >
                {/* Top specular edge */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-4 top-0 h-px bg-gradient-to-r from-transparent via-white/35 to-transparent"
                />
                {/* Center teal shield reflection */}
                {(isCenter || isActive) && (
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-12 right-0 w-36 h-36 rounded-full bg-[#34E8B8]/12 blur-2xl"
                  />
                )}

                <div className="relative z-10">
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className={`inline-flex items-center gap-1.5 font-mono text-[9.5px] font-bold tracking-[0.11em] ${accent}`}>
                      <Icon className="w-3 h-3 shrink-0" />
                      {card.category}
                    </span>
                    <span className="px-1.5 py-0.5 rounded bg-white/[0.06] border border-white/[0.12] font-mono text-[8.5px] text-slate-300 uppercase">
                      837P
                    </span>
                  </div>

                  <div className={`font-mono text-3xl sm:text-[2.15rem] font-extrabold tracking-tight tabular-nums ${accent}`}>
                    {card.code}
                  </div>
                  <p className="mt-2 font-sans text-[13px] font-semibold text-[#F2F6FA] leading-snug">
                    {card.officialLabel}
                  </p>
                  <div className="mt-2 inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-[#34E8B8]/10 border border-[#34E8B8]/30 font-mono text-[9.5px] font-semibold text-[#34E8B8]">
                    <ShieldCheck className="w-3 h-3 shrink-0" />
                    {card.gate}
                  </div>
                </div>

                {/* Hidden Detail Text — Revealed Smoothly on Hover / Mobile Tap */}
                <div
                  className={`relative z-10 transition-all duration-300 overflow-hidden ${
                    isActive
                      ? "max-h-48 opacity-100 mt-3 pt-3 border-t border-white/[0.10]"
                      : "max-h-0 opacity-0 mt-0 pt-0 border-t border-transparent"
                  }`}
                >
                  <p className="text-[11.5px] font-sans text-slate-300 leading-relaxed">
                    <strong className="text-white">Cause:</strong> {card.detailCause}
                  </p>
                  <p className="mt-1.5 text-[11.5px] font-sans text-[#8CEFD5] leading-relaxed">
                    <strong className="text-[#34E8B8]">Pre-flight fix:</strong> {card.detailFix}
                  </p>
                </div>

                <div className="relative z-10 mt-4 pt-2.5 border-t border-white/[0.08] flex items-center justify-between gap-2 font-mono text-[9.5px] text-slate-400">
                  <span className="truncate">{isActive ? card.citation : card.modeledImpact}</span>
                  <span className="text-[#34E8B8] shrink-0">{isActive ? "ACTIVE" : "HOVER +"}</span>
                </div>
              </div>
            );
          }}
        />

        <p className="mt-4 text-center font-mono text-[10px] text-slate-400 tracking-[0.06em]">
          Hover any card on desktop (or tap on mobile) to reveal root cause &amp; pre-flight action · Official CARC definitions · Synthetic / modeled labels only
        </p>
      </div>
    </section>
  );
}

/* ============================================================================
   2. 6 GATES — One Fanned Card Per Gate
   ============================================================================ */
interface GateFanCard {
  id: string;
  title: string;
  segment: string;
  status: string;
  summary: string;
  blocks: string;
  detailLogic: string;
  outcome: string;
}

const SIX_GATE_CARDS: GateFanCard[] = [
  {
    id: "G1",
    title: "X12 999 Syntax",
    segment: "ISA / GS / ST / SE",
    status: "STRUCTURAL CHECK",
    summary: "Validates ANSI X12 5010 envelope structure, segments, and required loop delimiters before release.",
    blocks: "Malformed segments & bad delimiters",
    detailLogic: "Checks SV101/SV102/SV104/SV107 line completeness, charge balance, and required loop headers before clearinghouse intake.",
    outcome: "BLOCK on syntax error",
  },
  {
    id: "G2",
    title: "278 Prior Auth",
    segment: "LOOP 2300 · REF*G1",
    status: "AUTH GUARD",
    summary: "Catches procedures flagged for prior authorization when REF*G1 authorization number is absent.",
    blocks: "CO-197 missing authorization",
    detailLogic: "Verifies authorization presence and payer auth indicators on high-cost imaging, surgical, and specialty CPTs.",
    outcome: "BLOCK until REF*G1 verified",
  },
  {
    id: "G3",
    title: "271 Eligibility",
    segment: "LOOP 2000B / 2010BA",
    status: "ACCESS CHECK",
    summary: "Confirms active coverage, member ID consistency, and secondary COB awareness before submission.",
    blocks: "Inactive plan & COB mismatches",
    detailLogic: "Checks subscriber identifiers, active date windows, and flags potential Coordination of Benefits (CO-22) risk.",
    outcome: "HOLD for coverage check",
  },
  {
    id: "G4",
    title: "LCD / Med Nec",
    segment: "HI*ABK / PWK",
    status: "POLICY CHECK",
    summary: "Cross-checks ICD-10-CM codes (FY2027) and flags LCD medical necessity documentation gaps.",
    blocks: "Invalid DX & CO-50 LCD drift",
    detailLogic: "Validates raw ICD-10-CM format & active status and prompts supporting PWK documentation against CMS LCD policy lookups.",
    outcome: "HOLD for policy review",
  },
  {
    id: "G5",
    title: "NCCI / MUE Edits",
    segment: "SV1 · MOD 59 / XS",
    status: "CODING GUARD",
    summary: "Screens same-DOS procedure pairs for PTP bundling and checks unit totals against CMS MUE caps.",
    blocks: "CCMI=0 bundles & MUE overages",
    detailLogic: "Evaluates effective-dated CCMI=0 (never unbundle) and CCMI=1 (modifier review), MAI 1/2/3 split-line sums, and ZZZ add-on rules.",
    outcome: "BLOCK CCMI=0 · HOLD CCMI=1",
  },
  {
    id: "G6",
    title: "POS / NPI & Timely",
    segment: "NM1*85 / 82 · CLM05",
    status: "CREDENTIAL & SLA",
    summary: "Runs Luhn validation on NPIs, verifies place-of-service integrity, and flags aging filing windows.",
    blocks: "Bad NPI, CO-16 & CO-29 risk",
    detailLogic: "Checks billing/rendering NPI checksums, Medicare Status I / bilateral Mod 50 rules, NDRA drug flags, and timely-filing deadlines.",
    outcome: "BLOCK invalid NPI · WARN SLA",
  },
];

export function FannedGatesSection() {
  return (
    <section
      id="gates"
      className="relative overflow-hidden bg-[#050914] py-16 sm:py-22 border-b border-white/[0.07]"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 65% 45% at 50% 58%, rgba(52,232,184,0.11), transparent 72%)",
        }}
      />

      <div className="relative z-10 w-full max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8">
        <FanSectionHeader
          eyebrow="SECTION 02 · 6-GATE FIREWALL"
          title="One Dedicated Gate"
          highlight="Per Denial Vector."
          subtitle="Every 837P claim passes through six sequential pre-submission checks. Hover any card to inspect the exact X12 segment, rule logic, and release action."
        />

        <FannedCardDeck
          items={SIX_GATE_CARDS}
          centerIndex={2}
          cardWidth={252}
          stageHeight={390}
          spreadX={176}
          rotateYStep={13}
          rotateZStep={2.8}
          dropYStep={16}
          ariaLabel="6 Pre-Submission Gate Cards"
          getKey={(g) => g.id}
          renderCard={(gate, { isCenter, isActive }) => (
            <div
              className={`rounded-2xl p-5 border ${
                isActive
                  ? "border-[#34E8B8]/80 fan-card-surface-hero fan-card-surface-active"
                  : isCenter
                  ? "border-[#34E8B8]/45 fan-card-surface-hero"
                  : "border-white/[0.12] fan-card-surface"
              } min-h-[282px] flex flex-col justify-between text-left relative overflow-hidden`}
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-4 top-0 h-px bg-gradient-to-r from-transparent via-white/25 to-transparent"
              />

              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="px-2 py-0.5 rounded bg-[#34E8B8]/12 border border-[#34E8B8]/35 font-mono text-[10px] font-bold text-[#34E8B8] tabular-nums">
                    {gate.id}
                  </span>
                  <span className="font-mono text-[9px] text-slate-400 tracking-[0.08em]">
                    {gate.status}
                  </span>
                </div>

                <h3 className="font-display text-lg font-bold text-[#F2F6FA] leading-tight">
                  {gate.title}
                </h3>
                <div className="mt-1 font-mono text-[10px] text-[#34E8B8]/90">
                  {gate.segment}
                </div>
                <p className="mt-2.5 text-[12.5px] font-sans text-slate-300 leading-relaxed">
                  {gate.summary}
                </p>
              </div>

              <div
                className={`transition-all duration-300 overflow-hidden ${
                  isActive
                    ? "max-h-40 opacity-100 mt-3 pt-3 border-t border-white/[0.10]"
                    : "max-h-0 opacity-0 mt-0 pt-0 border-t border-transparent"
                }`}
              >
                <p className="text-[11.5px] font-sans text-slate-200 leading-relaxed">
                  {gate.detailLogic}
                </p>
              </div>

              <div className="mt-4 pt-2.5 border-t border-white/[0.08] flex items-center justify-between gap-2 font-mono text-[9.5px]">
                <span className="text-[#F2C97D] truncate">{gate.outcome}</span>
                <span className="text-slate-400 shrink-0">{isActive ? "INSPECTED" : "HOVER +"}</span>
              </div>
            </div>
          )}
        />
      </div>
    </section>
  );
}

/* ============================================================================
   3. SANDBOX / SIMULATOR CARDS — Launcher Fan Wired to Real Working Engines
   ============================================================================ */
interface SandboxFanCard {
  id: "preflight" | "bots" | "queue" | "appeals" | "edi";
  code: string;
  title: string;
  route: string;
  summary: string;
  detail: string;
  badge: string;
  icon: React.ComponentType<{ className?: string }>;
}

const SANDBOX_CARDS: SandboxFanCard[] = [
  {
    id: "edi",
    code: "835 AUDIT",
    title: "Remittance Auditor",
    route: "POST /api/ar-command",
    summary: "Parse X12 835 remittances, inspect CLP/CAS/PLB adjustments, and export worklists.",
    detail: "Supports synthetic or PHI-scrubbed files directly in the browser with structured CSV and brief export.",
    badge: "SYNTHETIC / SAFE",
    icon: Binary,
  },
  {
    id: "bots",
    code: "SIMULATOR",
    title: "Counter-Bot Lab",
    route: "POST /api/battle-of-bots",
    summary: "Test defensive responses against common automated payer denial patterns.",
    detail: "Modeled scenarios covering auth edits, LCD rules, downcoding checks, and documentation packets.",
    badge: "MODELED SCENARIO",
    icon: Swords,
  },
  {
    id: "preflight",
    code: "CORE ENGINE",
    title: "837P Scrubber",
    route: "POST /api/scrub-837p",
    summary: "Run real X12 837P claims through all 6 gates with NPI Luhn, auth, ICD-10, and NCCI checks.",
    detail: "Returns per-gate pass/hold/block decisions, line-level alerts, and modeled leakage totals.",
    badge: "INTERACTIVE ENGINE",
    icon: ShieldCheck,
  },
  {
    id: "appeals",
    code: "APPEALS",
    title: "Policy Appeal Studio",
    route: "POST /api/copilot",
    summary: "Draft policy-backed appeal letters citing CARC/RARC guidance and missing evidence flags.",
    detail: "Includes client-side Safe Harbor PHI redaction before text hits the drafting flow.",
    badge: "ZERO-PHI OPTION",
    icon: FileCheck2,
  },
  {
    id: "queue",
    code: "PRIORITY",
    title: "Queue Yield Compare",
    route: "CLIENT ENGINE",
    summary: "Compare manual FIFO denial queues against value × recoverability ranked worklists.",
    detail: "Interactive slider demonstration showing modeled queue-ordering lift (not a guaranteed customer outcome).",
    badge: "MODELED COMPARISON",
    icon: Sliders,
  },
];

export function FannedSandboxHeaderSection() {
  return (
    <section
      id="sandbox"
      className="relative overflow-hidden bg-[#04070F] pt-16 sm:pt-22 pb-10 border-b border-white/[0.06]"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 65% 48% at 50% 50%, rgba(52,232,184,0.12), transparent 72%)",
        }}
      />

      <div className="relative z-10 w-full max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
        <FanSectionHeader
          eyebrow="SECTION 03 · INTERACTIVE SANDBOX"
          title="Pick an Engine Card."
          highlight="Run Real Checks Below."
          subtitle="Click any fanned card to load that working simulator or scrubber inside the interactive workbench directly underneath."
        />

        <FannedCardDeck
          items={SANDBOX_CARDS}
          centerIndex={2}
          cardWidth={268}
          stageHeight={375}
          spreadX={206}
          rotateYStep={14}
          rotateZStep={3.0}
          dropYStep={18}
          ariaLabel="Interactive Sandbox & Simulator Cards"
          getKey={(s) => s.id}
          onCardClick={(item) => openSandboxTab(item.id)}
          renderCard={(item, { isCenter, isActive }) => {
            const Icon = item.icon;
            return (
              <div
                className={`rounded-2xl p-5 border ${
                  isActive
                    ? "border-[#34E8B8]/85 fan-card-surface-hero fan-card-surface-active"
                    : isCenter
                    ? "border-[#34E8B8]/50 fan-card-surface-hero"
                    : "border-white/[0.12] fan-card-surface"
                } min-h-[268px] flex flex-col justify-between text-left relative overflow-hidden`}
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-4 top-0 h-px bg-gradient-to-r from-transparent via-white/30 to-transparent"
                />

                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <div className="w-9 h-9 rounded-xl bg-[#071628] border border-[#34E8B8]/35 text-[#34E8B8] flex items-center justify-center">
                      <Icon className="w-4 h-4" />
                    </div>
                    <span className="px-2 py-0.5 rounded bg-white/[0.06] border border-white/[0.10] font-mono text-[8.5px] text-slate-300 tracking-[0.08em]">
                      {item.badge}
                    </span>
                  </div>

                  <div className="font-mono text-[10px] font-bold text-[#34E8B8] tracking-[0.11em]">
                    {item.code}
                  </div>
                  <h3 className="mt-1 font-display text-lg font-bold text-[#F2F6FA]">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-[12.5px] font-sans text-slate-300 leading-relaxed">
                    {item.summary}
                  </p>
                </div>

                <div
                  className={`transition-all duration-300 overflow-hidden ${
                    isActive
                      ? "max-h-28 opacity-100 mt-3 pt-2.5 border-t border-white/[0.10]"
                      : "max-h-0 opacity-0 mt-0 pt-0 border-t border-transparent"
                  }`}
                >
                  <p className="text-[11.5px] font-sans text-[#8CEFD5] leading-relaxed">
                    {item.detail}
                  </p>
                </div>

                <div className="mt-4 pt-2.5 border-t border-white/[0.08] flex items-center justify-between font-mono text-[9.5px]">
                  <span className="text-slate-400 truncate">{item.route}</span>
                  <span className="text-[#34E8B8] font-bold flex items-center gap-1 shrink-0">
                    LAUNCH <ArrowRight className="w-3 h-3" />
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
   4. OFFERS — $30 Review, Audit $299 / $599 / $999, $25/hr Specialist
   ============================================================================ */
interface OfferFanCard {
  id: string;
  price: string;
  unit: string;
  badge: string;
  title: string;
  summary: string;
  deliverables: string[];
  detailNote: string;
  cta: string;
  featured?: boolean;
}

const OFFER_CARDS: OfferFanCard[] = [
  {
    id: "hourly",
    price: "$25",
    unit: "/ hr",
    badge: "EMBEDDED RCM",
    title: "Specialist Support",
    summary: "Hands-on US RCM denial analyst support working directly inside your EHR or queue.",
    deliverables: [
      "Denial worklist cleanup & appeal drafting",
      "Prior auth & eligibility follow-up",
      "EST / CST / PST shift coverage",
    ],
    detailNote: "Flexible hourly scope — no long-term lock-in or percentage-of-collections fee.",
    cta: "Book $25/hr Specialist",
  },
  {
    id: "audit-299",
    price: "$299",
    unit: "one-time",
    badge: "STARTER AUDIT",
    title: "Focused 835 Audit",
    summary: "Diagnostic review of one specialty or payer segment from de-identified 835 files.",
    deliverables: [
      "Up to 1,000 claim lines analyzed",
      "Top CARC/RARC breakdown & fixes",
      "Actionable summary brief (PDF/CSV)",
    ],
    detailNote: "De-identified data only. Clear separation between preventable edits and payer-side disputes.",
    cta: "Request $299 Audit",
  },
  {
    id: "review-30",
    price: "$30",
    unit: "flat review",
    badge: "MOST POPULAR ENTRY",
    title: "Denial Queue Review",
    summary: "Rapid 1-on-1 walkthrough of your active denial queue to pinpoint immediate quick wins.",
    deliverables: [
      "30-min live screen-share review",
      "Sample CO-197 / CO-50 / CO-97 triage",
      "Written 3-step fix checklist",
    ],
    detailNote: "Zero PHI required — bring de-identified counts or redacted examples to get clear next steps fast.",
    cta: "Book $30 Queue Review",
    featured: true,
  },
  {
    id: "audit-599",
    price: "$599",
    unit: "one-time",
    badge: "GROWTH AUDIT",
    title: "Full Specialty 835 Audit",
    summary: "Deep multi-payer remittance audit covering bundling pairs, auth leakage, and timely filing.",
    deliverables: [
      "Up to 5,000 claim lines reviewed",
      "NCCI / MUE & modifier risk report",
      "45-min walkthrough & appeal priority list",
    ],
    detailNote: "Ideal for independent clinics, ASCs, and specialty groups reviewing a full quarter of denials.",
    cta: "Request $599 Audit",
  },
  {
    id: "audit-999",
    price: "$999",
    unit: "one-time",
    badge: "MULTI-SITE / BPO",
    title: "Enterprise Audit Pack",
    summary: "Comprehensive multi-site or BPO portfolio audit with executive remediation roadmap.",
    deliverables: [
      "Up to 15,000 claim lines reviewed",
      "Payer-by-payer denial pattern matrix",
      "Custom 30-day workflow action plan",
    ],
    detailNote: "Built for medical billing companies (BPOs) and multi-location groups scaling clean-claim controls.",
    cta: "Request $999 Audit",
  },
];

export function FannedOffersSection() {
  return (
    <section
      id="offers"
      className="relative overflow-hidden bg-[#050914] py-16 sm:py-22 border-b border-white/[0.07]"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 68% 50% at 50% 45%, rgba(52,232,184,0.13), transparent 72%)",
        }}
      />

      <div className="relative z-10 w-full max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8">
        <FanSectionHeader
          eyebrow="SECTION 04 · HANDS-ON OFFERS"
          title="Start Small."
          highlight="Prove Recovery First."
          subtitle="Clear flat-fee diagnostic reviews, full 835 audits, or $25/hr embedded RCM analyst support — no percent-of-collections contracts."
        />

        <FannedCardDeck
          items={OFFER_CARDS}
          centerIndex={2}
          cardWidth={276}
          stageHeight={430}
          spreadX={210}
          rotateYStep={14}
          rotateZStep={3.0}
          dropYStep={18}
          ariaLabel="Service Offers and Audit Packages"
          getKey={(o) => o.id}
          renderCard={(offer, { isCenter, isActive }) => (
            <div
              className={`rounded-2xl p-5 border ${
                isActive
                  ? "border-[#34E8B8]/85 fan-card-surface-hero fan-card-surface-active"
                  : offer.featured || isCenter
                  ? "border-[#34E8B8]/55 fan-card-surface-hero"
                  : "border-white/[0.12] fan-card-surface"
              } min-h-[336px] flex flex-col justify-between text-left relative overflow-hidden`}
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-4 top-0 h-px bg-gradient-to-r from-transparent via-white/30 to-transparent"
              />

              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span
                    className={`px-2 py-0.5 rounded font-mono text-[8.5px] font-bold tracking-[0.09em] ${
                      offer.featured
                        ? "bg-[#34E8B8]/15 border border-[#34E8B8]/45 text-[#34E8B8]"
                        : "bg-white/[0.06] border border-white/[0.12] text-slate-300"
                    }`}
                  >
                    {offer.badge}
                  </span>
                  <Briefcase className="w-3.5 h-3.5 text-[#34E8B8]/80 shrink-0" />
                </div>

                <div className="flex items-baseline gap-1.5">
                  <span className="font-mono text-3xl sm:text-[2.3rem] font-extrabold text-[#F2F6FA] tabular-nums">
                    {offer.price}
                  </span>
                  <span className="font-mono text-[11px] text-[#34E8B8] uppercase">
                    {offer.unit}
                  </span>
                </div>

                <h3 className="mt-1.5 font-display text-lg font-bold text-[#F2F6FA]">
                  {offer.title}
                </h3>
                <p className="mt-1.5 text-[12px] font-sans text-slate-300 leading-relaxed">
                  {offer.summary}
                </p>

                <ul className="mt-3 space-y-1.5">
                  {offer.deliverables.map((item) => (
                    <li key={item} className="flex items-start gap-2 text-[11.5px] font-sans text-slate-200">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#34E8B8] shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div
                className={`transition-all duration-300 overflow-hidden ${
                  isActive
                    ? "max-h-24 opacity-100 mt-3 pt-2.5 border-t border-white/[0.10]"
                    : "max-h-0 opacity-0 mt-0 pt-0 border-t border-transparent"
                }`}
              >
                <p className="text-[11px] font-sans text-[#8CEFD5] leading-relaxed">
                  {offer.detailNote}
                </p>
              </div>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  openAudit(`Offer Card — ${offer.title} (${offer.price} ${offer.unit})`, {
                    planInterest: `${offer.title} — ${offer.price} ${offer.unit}`,
                  });
                }}
                className={`mt-4 w-full py-2.5 px-3 rounded-xl font-mono text-[11px] font-bold uppercase tracking-[0.04em] flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                  offer.featured
                    ? "bg-[#34E8B8] text-[#04070F] hover:brightness-105"
                    : "bg-white/[0.08] hover:bg-white/[0.14] border border-white/[0.16] text-white"
                }`}
              >
                <span>{offer.cta}</span>
                <ArrowRight className="w-3.5 h-3.5 shrink-0" />
              </button>
            </div>
          )}
        />
      </div>
    </section>
  );
}

/* ============================================================================
   5. PRICING CARDS — Real STRIPE_PLANS + Free Sandbox Fan With Toggle
   ============================================================================ */
interface PricingCardDisplay {
  id: "sandbox" | PlanTierId;
  name: string;
  badge: string;
  monthlyPrice: string;
  annualPrice: string;
  unit: string;
  tagline: string;
  features: string[];
  detailNote: string;
  ctaLabel: string;
  featured?: boolean;
  planId?: PlanTierId;
  checkoutMode: "sandbox" | "stripe" | "audit";
  auditOrgType?: string;
  auditVolume?: string;
  auditPrimaryPain?: string;
}

const PRICING_FAN_ITEMS: PricingCardDisplay[] = [
  {
    id: "sandbox",
    name: "Interactive Sandbox",
    badge: "FREE · NO CARD",
    monthlyPrice: "$0",
    annualPrice: "$0",
    unit: "/ mo",
    tagline: "Explore synthetic 837P scrubbing, 835 parsing, and CARC/RARC lookup directly in the browser.",
    features: [
      "Synthetic X12 837P 6-Gate demo",
      "Browser Safe Harbor PHI scrubber",
      "100 CARC / 45 RARC lookup index",
    ],
    detailNote: "No credit card or EHR connection required. Designed for quick evaluation with synthetic data.",
    ctaLabel: "Try Live Sandbox",
    checkoutMode: "sandbox",
  },
  ...STRIPE_PLANS.map((plan): PricingCardDisplay => ({
    id: plan.id,
    name: plan.name,
    badge: plan.badge || "PLAN",
    monthlyPrice: plan.monthlyDisplay,
    annualPrice: plan.annualDisplay,
    unit: "/ mo",
    tagline: plan.tagline,
    features: plan.features.slice(0, 4),
    detailNote: plan.features.slice(4).join(" · ") || "No percent-of-collections fee. Cancel or adjust scope cleanly.",
    ctaLabel: plan.id === "pro_biller" ? "Subscribe Now" : plan.ctaLabel,
    featured: plan.id === "pro_biller",
    planId: plan.id,
    checkoutMode: plan.checkoutMode,
    auditOrgType: plan.auditOrgType,
    auditVolume: plan.auditVolume,
    auditPrimaryPain: plan.auditPrimaryPain,
  })),
];

export function FannedPricingSection() {
  const { user } = useAuth();
  const [billingCycle, setBillingCycle] = useState<"annual" | "monthly">("annual");
  const [loadingPlan, setLoadingPlan] = useState<string | null>(null);
  const [checkoutNotice, setCheckoutNotice] = useState<string | null>(null);

  const handleCheckout = async (planId: PlanTierId) => {
    setLoadingPlan(planId);
    setCheckoutNotice(null);
    try {
      const headers: Record<string, string> = { "Content-Type": "application/json" };
      const sb = getSupabaseBrowserClient();
      if (sb) {
        const { data } = await sb.auth.getSession();
        if (data.session?.access_token) {
          headers.Authorization = `Bearer ${data.session.access_token}`;
        }
      }

      const res = await fetch("/api/stripe/checkout", {
        method: "POST",
        headers,
        body: JSON.stringify({
          planId,
          billingCycle,
          userId: headers.Authorization ? user?.id : undefined,
          email: user?.email,
        }),
      });
      const json = (await res.json()) as { url?: string; error?: string };
      if (res.ok && json.url) {
        window.location.assign(json.url);
        return;
      }
      setCheckoutNotice(
        json.error ||
          "Online checkout isn't active in this sandbox yet. Book a $30 review or request an audit to activate."
      );
    } catch {
      setCheckoutNotice("Could not reach checkout endpoint. Try requesting a review or audit instead.");
    } finally {
      setLoadingPlan(null);
    }
  };

  return (
    <section
      id="pricing"
      className="relative overflow-hidden bg-[#04070F] py-14 sm:py-16 pb-20 sm:pb-24 border-b border-white/[0.07]"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 65% 48% at 50% 45%, rgba(52,232,184,0.11), transparent 72%)",
        }}
      />

      <div className="relative z-10 w-full max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8">
        <FanSectionHeader
          eyebrow="SECTION 05 · SOFTWARE PRICING"
          title="Flat Predictable Plans."
          highlight="Zero Revenue Share."
          subtitle="Start free in the sandbox, subscribe self-serve for individual billing seats, or launch a guided 30-day pilot for clinics and health systems."
        />

        {/* Annual / Monthly Switch */}
        <div className="flex justify-center mb-6">
          <div className="inline-flex items-center p-1 rounded-xl bg-[#071020] border border-white/[0.12]">
            {(["annual", "monthly"] as const).map((cycle) => {
              const active = billingCycle === cycle;
              return (
                <button
                  key={cycle}
                  type="button"
                  onClick={() => setBillingCycle(cycle)}
                  className={`px-4 py-1.5 rounded-lg font-mono text-[11px] font-bold uppercase tracking-[0.06em] transition-colors cursor-pointer ${
                    active ? "bg-[#34E8B8] text-[#04070F]" : "text-slate-400 hover:text-white"
                  }`}
                >
                  {cycle === "annual" ? "Annual (Save ~20%)" : "Monthly"}
                </button>
              );
            })}
          </div>
        </div>

        {checkoutNotice && (
          <div className="max-w-xl mx-auto mb-5 px-4 py-2.5 rounded-xl bg-[#F2C97D]/10 border border-[#F2C97D]/35 text-[#F2C97D] text-xs font-mono flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{checkoutNotice}</span>
          </div>
        )}

        <FannedCardDeck
          items={PRICING_FAN_ITEMS}
          centerIndex={1}
          cardWidth={286}
          stageHeight={460}
          spreadX={236}
          rotateYStep={13}
          rotateZStep={2.6}
          dropYStep={16}
          ariaLabel="Software Pricing Plans"
          getKey={(p) => p.id}
          renderCard={(plan, { isCenter, isActive }) => {
            const displayPrice =
              billingCycle === "annual" ? plan.annualPrice : plan.monthlyPrice;
            const isLoading = loadingPlan === plan.id;

            return (
              <div
                className={`rounded-2xl p-5 border ${
                  isActive
                    ? "border-[#34E8B8]/85 fan-card-surface-hero fan-card-surface-active"
                    : plan.featured || isCenter
                    ? "border-[#34E8B8]/55 fan-card-surface-hero"
                    : "border-white/[0.12] fan-card-surface"
                } min-h-[344px] flex flex-col justify-between text-left relative overflow-hidden`}
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-4 top-0 h-px bg-gradient-to-r from-transparent via-white/30 to-transparent"
                />

                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span
                      className={`px-2 py-0.5 rounded font-mono text-[8.5px] font-bold tracking-[0.09em] ${
                        plan.featured
                          ? "bg-[#34E8B8]/15 border border-[#34E8B8]/45 text-[#34E8B8]"
                          : "bg-white/[0.06] border border-white/[0.12] text-slate-300"
                      }`}
                    >
                      {plan.badge}
                    </span>
                    <CreditCard className="w-3.5 h-3.5 text-[#34E8B8]/80 shrink-0" />
                  </div>

                  <h3 className="font-display text-lg font-bold text-[#F2F6FA]">
                    {plan.name}
                  </h3>
                  <div className="mt-1.5 flex items-baseline gap-1.5">
                    <span className="font-mono text-3xl sm:text-[2.2rem] font-extrabold text-[#F2F6FA] tabular-nums">
                      {displayPrice}
                    </span>
                    <span className="font-mono text-[11px] text-[#34E8B8]">{plan.unit}</span>
                  </div>
                  <p className="mt-1.5 text-[12px] font-sans text-slate-300 leading-relaxed">
                    {plan.tagline}
                  </p>

                  <ul className="mt-3 space-y-1.5">
                    {plan.features.map((feat) => (
                      <li key={feat} className="flex items-start gap-2 text-[11.5px] font-sans text-slate-200">
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#34E8B8] shrink-0 mt-0.5" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div
                  className={`transition-all duration-300 overflow-hidden ${
                    isActive
                      ? "max-h-24 opacity-100 mt-3 pt-2.5 border-t border-white/[0.10]"
                      : "max-h-0 opacity-0 mt-0 pt-0 border-t border-transparent"
                  }`}
                >
                  <p className="text-[11px] font-sans text-[#8CEFD5] leading-relaxed">
                    {plan.detailNote}
                  </p>
                </div>

                <button
                  type="button"
                  disabled={isLoading}
                  onClick={(e) => {
                    e.stopPropagation();
                    if (plan.checkoutMode === "sandbox") {
                      scrollToId("sandbox");
                    } else if (plan.checkoutMode === "stripe" && plan.planId) {
                      void handleCheckout(plan.planId);
                    } else {
                      openAudit(`Pricing Card — ${plan.name}`, {
                        orgType: plan.auditOrgType,
                        monthlyVolume: plan.auditVolume,
                        primaryPain: plan.auditPrimaryPain,
                        planInterest: `${plan.name} (${displayPrice}/mo ${billingCycle})`,
                      });
                    }
                  }}
                  className={`mt-4 w-full py-2.5 px-3 rounded-xl font-mono text-[11px] font-bold uppercase tracking-[0.04em] flex items-center justify-center gap-1.5 transition-all cursor-pointer disabled:opacity-60 ${
                    plan.featured
                      ? "bg-[#34E8B8] text-[#04070F] hover:brightness-105"
                      : "bg-white/[0.08] hover:bg-white/[0.14] border border-white/[0.16] text-white"
                  }`}
                >
                  {isLoading ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <>
                      <span>{plan.ctaLabel}</span>
                      <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                    </>
                  )}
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
   6. FOUNDER CARD + HONEST VERIFIABLE PROOF CARDS (No Fake Testimonials)
   ============================================================================ */
interface ProofFanCard {
  id: string;
  isFounder?: boolean;
  eyebrow: string;
  title: string;
  metric: string;
  summary: string;
  detail: string;
  icon: React.ComponentType<{ className?: string }>;
}

const FOUNDER_AND_PROOF_CARDS: ProofFanCard[] = [
  {
    id: "cms",
    eyebrow: "PROOF · RULES ENGINE",
    title: "CMS / CDC Compatible",
    metric: "FY2027 Ready",
    summary: "Built to load official ICD-10-CM, NCCI PTP, MUE, MPFS RVU, and Part B ASP tables locally.",
    detail: "Licensed AMA CPT datasets remain local and gitignored; public sandbox uses safe synthetic examples.",
    icon: Database,
  },
  {
    id: "phi",
    eyebrow: "PROOF · PRIVACY",
    title: "Browser Safe Harbor",
    metric: "Zero-PHI Mode",
    summary: "Client-side de-identification strips common PHI patterns before text enters drafting or review tools.",
    detail: "No EHR credentials or patient identifiers are required for the $30 review or interactive sandbox.",
    icon: Lock,
  },
  {
    id: "founder",
    isFounder: true,
    eyebrow: "FOUNDER & ARCHITECT",
    title: "Pavan Raj. G",
    metric: "End-to-End US RCM",
    summary: "Built from frontline healthcare revenue cycle operations across Epic, Oracle Health, athenahealth & MEDITECH.",
    detail: "Focused on practical pre-submission edits, prior authorization (278), 835 remittance auditing, and clear appeals.",
    icon: UserCheck,
  },
  {
    id: "tests",
    eyebrow: "PROOF · VERIFICATION",
    title: "Deterministic Test Suite",
    metric: "20 / 20 Suites",
    summary: "Core parsing, NCCI CCMI=0/1, MUE split-line, NPI Luhn, and duplicate checks are unit-tested.",
    detail: "No fabricated live claim counters or fake savings claims — every metric in the demo is clearly labeled modeled or synthetic.",
    icon: Cpu,
  },
  {
    id: "interop",
    eyebrow: "PROOF · INTEROP",
    title: "No Rip-and-Replace",
    metric: "X12 + FHIR R4",
    summary: "Works alongside existing EHRs and clearinghouses using standard ANSI X12 837P/835/270/278 files.",
    detail: "Designed for read-only shadow pilots before any production workflow change.",
    icon: Workflow,
  },
];

export function FannedFounderProofSection() {
  return (
    <section
      id="proof"
      className="relative overflow-hidden bg-[#050914] py-16 sm:py-22 border-b border-white/[0.07]"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 64% 48% at 50% 48%, rgba(52,232,184,0.12), transparent 72%)",
        }}
      />

      <div className="relative z-10 w-full max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8">
        <FanSectionHeader
          eyebrow="SECTION 06 · FOUNDER & VERIFIABLE PROOF"
          title="Built by an RCM Practitioner."
          highlight="Verified by Real Code."
          subtitle="No invented testimonials or fake live stats — meet the architect and inspect the verifiable design decisions behind the platform."
        />

        <FannedCardDeck
          items={FOUNDER_AND_PROOF_CARDS}
          centerIndex={2}
          cardWidth={286}
          stageHeight={430}
          spreadX={216}
          rotateYStep={14}
          rotateZStep={3.0}
          dropYStep={18}
          ariaLabel="Founder Card and Proof Cards"
          getKey={(c) => c.id}
          renderCard={(card, { isActive }) => {
            const Icon = card.icon;

            if (card.isFounder) {
              return (
                <div
                  className={`rounded-2xl p-5 border ${
                    isActive
                      ? "border-[#34E8B8]/90 fan-card-surface-hero fan-card-surface-active"
                      : "border-[#34E8B8]/55 fan-card-surface-hero"
                  } min-h-[346px] flex flex-col justify-between text-center relative overflow-hidden`}
                >
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-4 top-0 h-px bg-gradient-to-r from-transparent via-white/35 to-transparent"
                  />

                  <div className="flex flex-col items-center">
                    <span className="px-2.5 py-0.5 rounded bg-[#34E8B8]/12 border border-[#34E8B8]/40 font-mono text-[9px] font-bold text-[#34E8B8] tracking-[0.11em] mb-3">
                      {card.eyebrow}
                    </span>
                    <div className="relative w-20 h-20 rounded-2xl overflow-hidden border border-[#34E8B8]/55 bg-[#081224] shadow-[0_8px_24px_rgba(2,6,20,0.75)] mb-3">
                      <Image
                        src="/images/pavan_headshot.png"
                        alt="Pavan Raj. G — Founder & RCM Systems Architect"
                        fill
                        sizes="80px"
                        className="object-cover object-top"
                      />
                    </div>
                    <h3 className="font-display text-xl font-extrabold text-[#F2F6FA]">
                      {card.title}
                    </h3>
                    <div className="font-mono text-[10.5px] text-[#34E8B8] mt-0.5">
                      {card.metric}
                    </div>
                    <p className="mt-2.5 text-[12px] font-sans text-slate-300 leading-relaxed">
                      {card.summary}
                    </p>
                    <div className="mt-2 inline-flex items-center gap-1 font-mono text-[9.5px] text-slate-400">
                      <MapPin className="w-3 h-3 text-[#34E8B8]" />
                      UAE · US EST / CST / PST Ready
                    </div>
                  </div>

                  <div
                    className={`transition-all duration-300 overflow-hidden ${
                      isActive
                        ? "max-h-20 opacity-100 mt-2.5 pt-2.5 border-t border-white/[0.10]"
                        : "max-h-0 opacity-0 mt-0 pt-0 border-t border-transparent"
                    }`}
                  >
                    <p className="text-[11px] font-sans text-[#8CEFD5] leading-relaxed">
                      {card.detail}
                    </p>
                  </div>

                  <div className="mt-3 pt-2.5 border-t border-white/[0.10] flex items-center justify-center gap-2">
                    <a
                      href="https://calendly.com/pavanraj-rcm/15min"
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="px-2.5 py-1.5 rounded-lg bg-[#34E8B8] text-[#04070F] font-mono text-[10px] font-bold inline-flex items-center gap-1"
                    >
                      <Calendar className="w-3 h-3" /> Call
                    </a>
                    <a
                      href="mailto:pavanraj.rcm@gmail.com"
                      onClick={(e) => e.stopPropagation()}
                      className="px-2.5 py-1.5 rounded-lg bg-white/[0.08] border border-white/[0.14] text-slate-200 font-mono text-[10px] inline-flex items-center gap-1"
                    >
                      <Mail className="w-3 h-3 text-[#34E8B8]" /> Email
                    </a>
                    <a
                      href="/resume.pdf"
                      download="Pavan_Raj_G_RCM_Resume.pdf"
                      onClick={(e) => e.stopPropagation()}
                      className="p-1.5 rounded-lg bg-white/[0.08] border border-white/[0.14] text-slate-200"
                      title="Download Founder Resume PDF"
                    >
                      <Download className="w-3.5 h-3.5 text-[#34E8B8]" />
                    </a>
                    <a
                      href="https://www.linkedin.com/in/pavan-raj-rcm/"
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="p-1.5 rounded-lg bg-white/[0.08] border border-white/[0.14] text-sky-400"
                      title="LinkedIn"
                    >
                      <Linkedin className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </div>
              );
            }

            return (
              <div
                className={`rounded-2xl p-5 border ${
                  isActive
                    ? "border-[#34E8B8]/80 fan-card-surface-hero fan-card-surface-active"
                    : "border-white/[0.12] fan-card-surface"
                } min-h-[282px] flex flex-col justify-between text-left relative overflow-hidden`}
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-4 top-0 h-px bg-gradient-to-r from-transparent via-white/25 to-transparent"
                />

                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="font-mono text-[9px] font-bold tracking-[0.10em] text-slate-400">
                      {card.eyebrow}
                    </span>
                    <Icon className="w-4 h-4 text-[#34E8B8] shrink-0" />
                  </div>
                  <div className="font-mono text-2xl font-extrabold text-[#34E8B8] tabular-nums">
                    {card.metric}
                  </div>
                  <h3 className="mt-1.5 font-display text-lg font-bold text-[#F2F6FA]">
                    {card.title}
                  </h3>
                  <p className="mt-2 text-[12px] font-sans text-slate-300 leading-relaxed">
                    {card.summary}
                  </p>
                </div>

                <div
                  className={`transition-all duration-300 overflow-hidden ${
                    isActive
                      ? "max-h-28 opacity-100 mt-3 pt-2.5 border-t border-white/[0.10]"
                      : "max-h-0 opacity-0 mt-0 pt-0 border-t border-transparent"
                  }`}
                >
                  <p className="text-[11px] font-sans text-[#8CEFD5] leading-relaxed">
                    {card.detail}
                  </p>
                </div>

                <div className="mt-4 pt-2.5 border-t border-white/[0.08] font-mono text-[9.5px] text-slate-400 flex items-center justify-between">
                  <span>VERIFIABLE FACT</span>
                  <span className="text-[#34E8B8]">{isActive ? "OPEN" : "HOVER +"}</span>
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
   7. FINAL CTA CARD — Iconic Fanned 3-Card Closing Deck
   ============================================================================ */
interface CtaCardItem {
  id: string;
  isMain?: boolean;
  eyebrow: string;
  title: string;
  body: string;
  detail: string;
  tag: string;
}

const FINAL_CTA_CARDS: CtaCardItem[] = [
  {
    id: "left",
    eyebrow: "NO EHR SWAP",
    title: "Keep Your Current Stack",
    body: "Plug in via standard ANSI X12 837P / 835 / 270 / 278 exports alongside Epic, Oracle Health, athenahealth, or MEDITECH.",
    detail: "Shadow mode validates real claim edits with zero disruption to billing staff.",
    tag: "STANDARDS-BASED",
  },
  {
    id: "main",
    isMain: true,
    eyebrow: "READY WHEN YOU ARE",
    title: "Stop Preventable Denials Before Submission.",
    body: "Start with a $30 Denial Queue Review or run the live 837P sandbox free right now — no sales trap, no percentage-of-collections fee.",
    detail: "Bring de-identified counts or redacted examples; leave with a clear prioritized fix checklist.",
    tag: "ZERO-PHI ENTRY",
  },
  {
    id: "right",
    eyebrow: "HONEST DATA",
    title: "Clear Labels, Real Rules",
    body: "Official CARC definitions, real parsing/edit logic, and modeled labels on every synthetic example.",
    detail: "Built for billing leaders who want working checks instead of vague AI promises.",
    tag: "TRANSPARENT",
  },
];

export function FannedFinalCtaSection() {
  return (
    <section
      id="cta"
      className="relative overflow-hidden bg-[#04070F] py-16 sm:py-24"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 68% 55% at 50% 50%, rgba(52,232,184,0.16), transparent 70%)",
        }}
      />

      <div className="relative z-10 w-full max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
        <FannedCardDeck
          items={FINAL_CTA_CARDS}
          centerIndex={1}
          cardWidth={340}
          stageHeight={390}
          spreadX={290}
          rotateYStep={16}
          rotateZStep={3.2}
          dropYStep={20}
          ariaLabel="Final Call to Action"
          getKey={(c) => c.id}
          renderCard={(card, { isActive }) => {
            if (card.isMain) {
              return (
                <div
                  className={`rounded-2xl p-6 sm:p-7 border ${
                    isActive
                      ? "border-[#34E8B8] fan-card-surface-hero fan-card-surface-active"
                      : "border-[#34E8B8]/60 fan-card-surface-hero"
                  } min-h-[300px] flex flex-col justify-between text-center relative overflow-hidden`}
                >
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-white/40 to-transparent"
                  />
                  <div>
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded bg-[#34E8B8]/12 border border-[#34E8B8]/40 font-mono text-[9.5px] font-bold text-[#34E8B8] tracking-[0.11em] mb-3">
                      <Sparkles className="w-3 h-3" />
                      {card.eyebrow}
                    </span>
                    <h2 className="font-display text-2xl sm:text-[1.75rem] font-extrabold text-[#F2F6FA] leading-[1.14]">
                      {card.title}
                    </h2>
                    <p className="mt-3 text-[13px] font-sans text-slate-300 leading-relaxed">
                      {card.body}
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
                      className="w-full py-3 px-4 rounded-xl bg-[#34E8B8] hover:brightness-105 text-[#04070F] font-mono text-[12px] font-bold uppercase tracking-[0.04em] flex items-center justify-center gap-2 cursor-pointer"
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
                      className="w-full py-2.5 px-4 rounded-xl bg-white/[0.07] hover:bg-white/[0.12] border border-white/[0.16] text-white font-mono text-[11.5px] font-semibold uppercase tracking-[0.04em] flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <Terminal className="w-3.5 h-3.5 text-[#34E8B8]" />
                      <span>Try Live Sandbox</span>
                    </button>
                  </div>
                </div>
              );
            }

            return (
              <div
                className={`rounded-2xl p-6 border ${
                  isActive
                    ? "border-[#34E8B8]/75 fan-card-surface-hero fan-card-surface-active"
                    : "border-white/[0.12] fan-card-surface"
                } min-h-[250px] flex flex-col justify-between text-left relative overflow-hidden`}
              >
                <div>
                  <span className="inline-flex items-center gap-1.5 font-mono text-[9.5px] font-bold text-[#34E8B8] tracking-[0.11em] mb-3">
                    <Layers className="w-3 h-3" />
                    {card.eyebrow}
                  </span>
                  <h3 className="font-display text-lg font-bold text-[#F2F6FA]">
                    {card.title}
                  </h3>
                  <p className="mt-2 text-[12.5px] font-sans text-slate-300 leading-relaxed">
                    {card.body}
                  </p>
                </div>

                <div
                  className={`transition-all duration-300 overflow-hidden ${
                    isActive
                      ? "max-h-20 opacity-100 mt-3 pt-2.5 border-t border-white/[0.10]"
                      : "max-h-0 opacity-0 mt-0 pt-0 border-t border-transparent"
                  }`}
                >
                  <p className="text-[11px] font-sans text-[#8CEFD5] leading-relaxed">
                    {card.detail}
                  </p>
                </div>

                <div className="mt-4 pt-2.5 border-t border-white/[0.08] font-mono text-[9.5px] text-slate-400 flex items-center justify-between">
                  <span>{card.tag}</span>
                  <Link href="/security" onClick={(e) => e.stopPropagation()} className="text-[#34E8B8] hover:underline">
                    Security Spec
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
