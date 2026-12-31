"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { SaasBorderBeam } from "@/components/ui/saas-motion";
import {
  Lock,
  ShieldCheck,
  CheckCircle2,
  Zap,
  ArrowUpRight,
  Fingerprint,
  GitBranch,
  FileCheck2,
  Crown,
  Sparkles,
  KeyRound,
  Activity,
} from "lucide-react";

type PillarId = "gate" | "rca" | "compliance";

interface KnowledgePillar {
  id: PillarId;
  tabLabel: string;
  shortTag: string;
  icon: React.ComponentType<{ className?: string }>;
  headline: string;
  summary: string;
  steps: { code: string; title: string; detail: string }[];
  receipt: {
    gateId: string;
    actionScope: string;
    verificationLayer: string;
    clinicalCitation: string;
    digest: string;
    ctaVerifyLabel: string;
  };
}

const KNOWLEDGE_PILLARS: KnowledgePillar[] = [
  {
    id: "gate",
    tabLabel: "2FA Supervisor Gate",
    shortTag: "01 · HITL SIGN-OFF",
    icon: Fingerprint,
    headline: "Zero Autonomous Commits — Credentialed Sign-Off Before Every Write",
    summary:
      "AI synthesizes the clinical fix in 140ms, then pauses at a cryptographic WebAuthn / 2FA gate so a credentialed billing supervisor or clinician owns every submission.",
    steps: [
      {
        code: "G-01",
        title: "Appeal Letters & Statutory Packets",
        detail: "CMS-20027, LCD/NCD rationale, and medical necessity addenda require explicit human review before payer dispatch.",
      },
      {
        code: "G-02",
        title: "NCCI Modifier & Coding Overrides",
        detail: "Modifier XS / 59 / 25 proposals display chart provenance and require supervisor 2FA commit to prevent upcoding risk.",
      },
      {
        code: "G-03",
        title: "EHR Scheduling & Prior-Auth Hard-Stops",
        detail: "Upstream Epic / Cerner / athenahealth intake rules deploy only after RCM leadership cryptographic approval.",
      },
    ],
    receipt: {
      gateId: "HITL-88412",
      actionScope: "Loop 2300 REF*G1 + Appeal Packet",
      verificationLayer: "WebAuthn 2FA · Credentialed CPC/RN",
      clinicalCitation: "CMS LCD L34201 · CO-197 Auth Sync",
      digest: "sha256:9f84c2a1…e71b40d9",
      ctaVerifyLabel: "Simulate 2FA Sign-Off",
    },
  },
  {
    id: "rca",
    tabLabel: "Causal RCA Graph",
    shortTag: "02 · ROOT CAUSE",
    icon: GitBranch,
    headline: "Trace Every 835 Denial Back to Its Upstream EHR Defect in 140ms",
    summary:
      "Instead of endlessly reworking symptoms, PavON builds a directed causal graph linking payer CARC/RARC codes directly to front-end registration, auth, and coding drift.",
    steps: [
      {
        code: "R-01",
        title: "CO-197 Prior Auth Drift (94.2% Preventable)",
        detail: "Maps payer portal 278 expiration windows directly back to surgical scheduling templates 72 hours pre-DOS.",
      },
      {
        code: "R-02",
        title: "CO-50 Medical Necessity Gaps (88.6% Preventable)",
        detail: "Extracts missing conservative therapy notes and ICD-10 specificity gaps before clearinghouse submission.",
      },
      {
        code: "R-03",
        title: "CO-97 NCCI Bundling & Silent Downcoding",
        detail: "Detects payer bot E&M downcoding patterns and attaches closed-loop rule vaccines across affected clinics.",
      },
    ],
    receipt: {
      gateId: "RCA-34201",
      actionScope: "Directed Root-Cause Graph · 100 CARC",
      verificationLayer: "Causal Inference Engine · <140ms",
      clinicalCitation: "X12 835 CAS*CO*197 -> 278 Intake Node",
      digest: "sha256:4a19d7e0…82bc51f3",
      ctaVerifyLabel: "Verify Causal Vaccine",
    },
  },
  {
    id: "compliance",
    tabLabel: "HIPAA & Legal Proof",
    shortTag: "03 · SAFE HARBOR",
    icon: FileCheck2,
    headline: "45 CFR §164.514(b) Zero-PHI Enclave & Immutable Audit Ledger",
    summary:
      "Engineered from day one for hospital CIOs, compliance officers, and billing BPOs requiring zero-retention architectural boundaries and tamper-evident payer dispute evidence.",
    steps: [
      {
        code: "C-01",
        title: "Browser-Side Safe Harbor PHI Stripping",
        detail: "All 18 HIPAA identifiers are scrubbed locally before 835/837P payloads touch analytics or inference pipelines.",
      },
      {
        code: "C-02",
        title: "Zero Model Training on Client Claims",
        detail: "Single-tenant VPC enclave architecture with zero-retention BAA templates for production onboarding and ephemeral memory execution.",
      },
      {
        code: "C-03",
        title: "Court-Ready Cryptographic Audit Exports",
        detail: "Every draft, edit, supervisor identity, and timestamp is hashed into an immutable CSV/PDF compliance dossier.",
      },
    ],
    receipt: {
      gateId: "BAA-164514",
      actionScope: "Zero-PHI Safe Harbor Enclave",
      verificationLayer: "45 CFR §164.514(b) · CMS-0057-F",
      clinicalCitation: "Safe Harbor Architecture · Zero Retention",
      digest: "sha256:7d31b8f4…a90e26c8",
      ctaVerifyLabel: "Attest Enclave Seal",
    },
  },
];

const KING_METRICS = [
  { label: "Unapproved AI Writes", value: "0%", sub: "100% Human-Gated" },
  { label: "Causal Graph Latency", value: "140ms", sub: "Target Latency · 100 CARC · 45 RARC" },
  { label: "Compliance Ledger", value: "SHA-256", sub: "Immutable 2FA Proof" },
];

export function GovernanceKingCard() {
  const [activePillar, setActivePillar] = useState<PillarId>("gate");
  const [signedMap, setSignedMap] = useState<Record<PillarId, boolean>>({
    gate: false,
    rca: false,
    compliance: false,
  });

  const current =
    KNOWLEDGE_PILLARS.find((p) => p.id === activePillar) ?? KNOWLEDGE_PILLARS[0];
  const isSigned = signedMap[activePillar];

  const toggleSign = () => {
    setSignedMap((prev) => ({ ...prev, [activePillar]: !prev[activePillar] }));
  };

  return (
    <div className="relative" data-king-card="true">
      {/* Subtle Ambient Sovereign Halo Behind King Card */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-3 rounded-[34px] opacity-60 dark:opacity-80 blur-2xl"
        style={{
          background:
            "radial-gradient(ellipse 72% 50% at 50% 0%, rgba(255,255,255,0.22) 0%, rgba(56,189,248,0.16) 42%, transparent 78%)",
        }}
      />

      <SaasBorderBeam
        accent="cyan"
        className="rounded-[28px] p-[1.5px] shadow-[0_28px_72px_-16px_rgba(2,6,23,0.72)] dark:shadow-[0_28px_80px_-14px_rgba(0,0,0,0.85),0_0_40px_-8px_rgba(255,255,255,0.18)]"
        innerClassName="rounded-[26.5px] bg-white/95 dark:bg-[#070E1D] overflow-hidden relative"
      >
        {/* Top Glossy White Specular Horizon Beam */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-10 top-0 h-[2px] bg-gradient-to-r from-transparent via-sky-500/50 dark:via-white/90 to-transparent"
        />

        {/* Fluent Architectural Grid + Soft Spotlight Backdrop */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 hero-spatial-grid opacity-30 dark:opacity-55 [mask-image:radial-gradient(ellipse_85%_70%_at_50%_15%,black_20%,transparent_95%)]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-100 dark:opacity-100"
          style={{
            background:
              "radial-gradient(ellipse 65% 55% at 14% 0%, rgba(56,189,248,0.14), transparent 62%), radial-gradient(ellipse 55% 48% at 88% 100%, rgba(168,85,247,0.10), transparent 65%)",
          }}
        />

        <div className="relative z-10 p-5 sm:p-7 lg:p-8 space-y-6">
          {/* 1. KING CARD HEADER: Sovereign Identity + Live Audit Status + Primary Explore CTA */}
          <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-5 pb-5 border-b border-slate-200/90 dark:border-white/[0.12]">
            <div className="flex items-start gap-4 min-w-0">
              {/* Crowned Cryptographic Emblem */}
              <div className="relative shrink-0 mt-0.5">
                <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-gradient-to-br from-slate-100 via-white to-sky-50 dark:from-white/[0.16] dark:via-white/[0.08] dark:to-sky-400/[0.12] border border-slate-300 dark:border-white/[0.16] flex items-center justify-center shadow-[0_8px_24px_-6px_rgba(15,23,42,0.18),inset_0_1px_0_rgba(255,255,255,0.95)] dark:shadow-[0_0_24px_rgba(255,255,255,0.22),inset_0_1px_0_rgba(255,255,255,0.45)]">
                  <Lock className="w-6 h-6 text-sky-700 dark:text-[#34E8B8]" />
                </div>
                <span className="absolute -top-1.5 -right-1.5 w-6 h-6 rounded-full bg-sky-700 dark:bg-white text-amber-200 dark:text-slate-950 border border-white/80 dark:border-white flex items-center justify-center shadow-md">
                  <Crown className="w-3 h-3" />
                </span>
              </div>

              <div className="min-w-0 space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase tracking-[0.12em] bg-sky-600/12 text-sky-900 dark:bg-white/[0.12] dark:text-white border border-sky-700/25 dark:border-white/[0.14] shadow-[inset_0_1px_0_rgba(255,255,255,0.45)]">
                    <Sparkles className="w-3 h-3 text-sky-700 dark:text-cyan-300" />
                    HUMAN REVIEW REQUIRED
                  </span>
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase tracking-[0.08em] bg-emerald-500/12 text-emerald-700 dark:text-[#34E8B8] border border-emerald-600/30 dark:border-white/[0.12]">
                    <KeyRound className="w-3 h-3" />
                    SIGN-OFF GATE
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-[10.5px] font-mono font-semibold text-emerald-700 dark:text-[#34E8B8]">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 dark:bg-[#34E8B8] animate-pulse" />
                    Audit Log Active
                  </span>
                </div>

                <h3 className="text-xl sm:text-2xl lg:text-[26px] font-display font-extrabold tracking-[-0.025em] leading-[1.15] text-slate-950 dark:text-white">
                  Every Change Requires{" "}
                  <span className="bg-gradient-to-r from-sky-700 via-teal-600 to-indigo-700 dark:from-[#67E3F9] dark:via-[#34E8B8] dark:to-[#C4B5FD] bg-clip-text text-transparent">
                    Reviewer Sign-Off
                  </span>
                </h3>

                <p className="text-xs sm:text-[13.5px] font-sans text-slate-600 dark:text-slate-300 leading-relaxed max-w-3xl">
                  Appeal letters, modifier suggestions, and coding fixes are never sent automatically. A qualified biller or supervisor reviews and approves each change before release.
                </p>
              </div>
            </div>

            {/* Primary & Secondary Sovereign CTAs */}
            <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5 shrink-0">
              <Link
                href="/platform/root-cause-analysis"
                className="tab-bubble-outpush tab-bubble-active saas-cta-shimmer px-4 py-2.5 rounded-full font-mono font-bold text-xs text-[#050816] bg-gradient-to-r from-[#34F5C5] via-[#4EF2C9] to-[#38BDF8] hover:brightness-105 border border-white/[0.18] inline-flex items-center gap-1.5 shadow-[0_8px_24px_-4px_rgba(56,189,248,0.4)] transition-all whitespace-nowrap"
              >
                <Zap className="w-3.5 h-3.5 shrink-0" />
                <span>View Root-Cause Guide</span>
                <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
              </Link>

              <Link
                href="/security"
                className="px-3.5 py-2.5 rounded-full font-mono font-semibold text-xs text-slate-800 dark:text-slate-100 bg-slate-100 hover:bg-slate-200/80 dark:bg-white/[0.08] dark:hover:bg-white/[0.15] border border-slate-300 dark:border-white/[0.12] inline-flex items-center gap-1.5 transition-all whitespace-nowrap"
              >
                <ShieldCheck className="w-3.5 h-3.5 text-sky-700 dark:text-[#67E3F9] shrink-0" />
                <span>Trust Spec</span>
              </Link>
            </div>
          </div>

          {/* 2. BING-STYLE INTERACTIVE 3-PILLAR KNOWLEDGE SWITCHER */}
          <div
            role="tablist"
            aria-label="Governance & Causal RCA Knowledge Pillars"
            className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 p-1.5 rounded-2xl bg-slate-100/90 dark:bg-[#050A15]/90 border border-slate-200 dark:border-white/[0.12]"
          >
            {KNOWLEDGE_PILLARS.map((pillar) => {
              const Icon = pillar.icon;
              const isActive = pillar.id === activePillar;
              return (
                <button
                  key={pillar.id}
                  role="tab"
                  type="button"
                  aria-selected={isActive}
                  onClick={() => setActivePillar(pillar.id)}
                  className={`tab-bubble-outpush relative flex items-center justify-between gap-2.5 px-4 py-3 rounded-xl text-left transition-all cursor-pointer border ${
                    isActive
                      ? "tab-bubble-active border-slate-300 dark:border-white/[0.18] text-slate-950 dark:text-white"
                      : "border-transparent bg-transparent text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white hover:bg-white/70 dark:hover:bg-white/[0.05]"
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="kingCardPillarTab"
                      transition={{ type: "spring", stiffness: 480, damping: 28 }}
                      className="absolute inset-0 rounded-xl bg-gradient-to-b from-white via-[#F8FAFC] to-[#EEF2F6] dark:from-[#1B2F52] dark:via-[#132340] dark:to-[#0E1A30] border border-slate-300/90 dark:border-white/55 shadow-[inset_0_1px_0_rgba(255,255,255,0.95),0_6px_16px_-4px_rgba(15,23,42,0.12)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.38),0_0_20px_rgba(255,255,255,0.16)]"
                    />
                  )}
                  <div className="relative z-10 flex items-center gap-2.5 min-w-0">
                    <span
                      className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 border ${
                        isActive
                          ? "bg-sky-500/12 dark:bg-white/[0.12] border-sky-600/25 dark:border-white/[0.12] text-sky-700 dark:text-[#67E3F9]"
                          : "bg-slate-200/70 dark:bg-white/[0.05] border-slate-300/70 dark:border-white/[0.1] text-slate-500 dark:text-slate-400"
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                    </span>
                    <div className="min-w-0">
                      <div className="text-[9.5px] font-mono uppercase tracking-[0.11em] text-slate-500 dark:text-cyan-200/75 font-semibold">
                        {pillar.shortTag}
                      </div>
                      <div className="text-xs sm:text-[13px] font-heading font-bold truncate">
                        {pillar.tabLabel}
                      </div>
                    </div>
                  </div>
                  <CheckCircle2
                    className={`relative z-10 w-4 h-4 shrink-0 transition-opacity ${
                      isActive
                        ? "opacity-100 text-emerald-600 dark:text-[#34E8B8]"
                        : "opacity-25 text-slate-400"
                    }`}
                  />
                </button>
              );
            })}
          </div>

          {/* 3. RICH KNOWLEDGE STAGE + LIVE CRYPTOGRAPHIC RECEIPT PANEL */}
          <AnimatePresence mode="wait">
            <motion.div
              key={current.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch"
            >
              {/* Left Column (7 cols): Structured Clinical-Governance Knowledge Steps */}
              <div className="lg:col-span-7 flex flex-col justify-between gap-4">
                <div>
                  <h4 className="text-base sm:text-lg font-heading font-bold text-slate-900 dark:text-[#F2F6FA]">
                    {current.headline}
                  </h4>
                  <p className="text-xs sm:text-[13px] text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
                    {current.summary}
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {current.steps.map((step) => (
                    <div
                      key={step.code}
                      className="rounded-2xl p-3.5 bg-slate-50/95 dark:bg-[#0B1426]/90 border border-slate-200/95 dark:border-white/[0.14] hover:border-slate-400 dark:hover:border-white/40 transition-colors flex flex-col gap-1.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.8)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.12)]"
                    >
                      <span className="inline-flex items-center self-start px-2 py-0.5 rounded-md text-[10px] font-mono font-bold bg-sky-500/10 dark:bg-white/[0.08] text-sky-700 dark:text-[#67E3F9] border border-sky-600/20 dark:border-white/25">
                        {step.code}
                      </span>
                      <div className="text-xs font-heading font-bold text-slate-900 dark:text-white leading-snug">
                        {step.title}
                      </div>
                      <p className="text-[11px] font-sans text-slate-600 dark:text-slate-400 leading-relaxed">
                        {step.detail}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Right Column (5 cols): Live Interactive Cryptographic Attestation Receipt */}
              <div className="lg:col-span-5 rounded-2xl p-4 sm:p-5 bg-slate-50/95 dark:bg-[#050B16]/95 border border-slate-300/90 dark:border-white/25 shadow-[inset_0_1px_0_rgba(255,255,255,0.9)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.2)] flex flex-col justify-between gap-4">
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-slate-200 dark:border-white/[0.1]">
                    <div className="flex items-center gap-2 text-[10.5px] font-mono font-bold uppercase tracking-[0.1em] text-slate-700 dark:text-slate-200">
                      <Activity className="w-3.5 h-3.5 text-sky-600 dark:text-[#67E3F9]" />
                      <span>LIVE ATTESTATION RECEIPT</span>
                    </div>
                    <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-slate-200/80 dark:bg-white/[0.1] text-slate-800 dark:text-white border border-slate-300 dark:border-white/25">
                      #{current.receipt.gateId}
                    </span>
                  </div>

                  <div className="space-y-2 font-mono text-[11px]">
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-slate-500 dark:text-slate-400">Action Scope</span>
                      <span className="text-slate-900 dark:text-white font-semibold text-right truncate">
                        {current.receipt.actionScope}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-slate-500 dark:text-slate-400">Verification</span>
                      <span className="text-sky-700 dark:text-[#67E3F9] font-semibold text-right truncate">
                        {current.receipt.verificationLayer}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-slate-500 dark:text-slate-400">Citation</span>
                      <span className="text-slate-800 dark:text-slate-200 text-right truncate">
                        {current.receipt.clinicalCitation}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-slate-500 dark:text-slate-400">Ledger Hash</span>
                      <span className="text-emerald-700 dark:text-[#34E8B8] font-bold text-right truncate">
                        {current.receipt.digest}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Interactive Live Supervisor 2FA Verification Toggle */}
                <div className="pt-2.5 border-t border-slate-200 dark:border-white/[0.1] flex items-center justify-between gap-2.5">
                  <span
                    className={`inline-flex items-center gap-1.5 text-[10.5px] font-mono font-bold ${
                      isSigned
                        ? "text-emerald-700 dark:text-[#34E8B8]"
                        : "text-amber-700 dark:text-[#F2C97D]"
                    }`}
                  >
                    <span
                      className={`w-2 h-2 rounded-full ${
                        isSigned
                          ? "bg-emerald-500 dark:bg-[#34E8B8]"
                          : "bg-amber-500 dark:bg-[#F2C97D] animate-pulse"
                      }`}
                    />
                    {isSigned ? "2FA SIGNED · COMMITTED" : "AWAITING HUMAN 2FA"}
                  </span>

                  <button
                    type="button"
                    onClick={toggleSign}
                    className={`px-3 py-1.5 rounded-full font-mono text-[10.5px] font-bold border transition-all cursor-pointer whitespace-nowrap ${
                      isSigned
                        ? "bg-emerald-500/15 text-emerald-800 dark:text-[#34E8B8] border-emerald-600/35 dark:border-white/[0.14]"
                        : "bg-sky-700 hover:bg-sky-800 text-white dark:bg-white/[0.12] dark:hover:bg-white/[0.2] border-sky-800 dark:border-white/[0.14] keep-light-ink"
                    }`}
                  >
                    {isSigned ? "Verified ✓ (Reset)" : current.receipt.ctaVerifyLabel}
                  </button>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>

          {/* 4. BOTTOM SOVEREIGN FACT STRIP */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-4 border-t border-slate-200/90 dark:border-white/[0.1]">
            {KING_METRICS.map((m) => (
              <div
                key={m.label}
                className="flex items-center justify-between gap-3 px-4 py-2.5 rounded-xl bg-slate-100/80 dark:bg-white/[0.04] border border-slate-200/90 dark:border-white/[0.1]"
              >
                <div className="min-w-0">
                  <div className="text-[10px] font-mono uppercase tracking-[0.1em] text-slate-500 dark:text-slate-400">
                    {m.label}
                  </div>
                  <div className="text-[11px] font-sans text-slate-700 dark:text-slate-300 truncate">
                    {m.sub}
                  </div>
                </div>
                <span className="font-mono text-sm sm:text-base font-extrabold text-slate-950 dark:text-white tabular-nums shrink-0">
                  {m.value}
                </span>
              </div>
            ))}
          </div>
        </div>
      </SaasBorderBeam>
    </div>
  );
}
