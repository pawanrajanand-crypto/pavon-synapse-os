"use client";

import React from "react";
import {
  AnimatedTestimonials,
  type PlaybookScenario,
} from "@/components/ui/animated-testimonials";
import { MotionHeader } from "@/components/ui/motion-header";
import { BookOpenCheck } from "lucide-react";

const playbookScenarios: PlaybookScenario[] = [
  {
    codeBadge: "CO-197 · Prior Auth",
    title: "Stopping Outpatient Imaging Prior-Auth Leakage at Scheduling",
    facilityModel: "Modeled Scenario · 600-Bed Multi-Site Health System (Synthetic Benchmark)",
    rootCause:
      "68% of recurring CO-197 denials traced to high-cost MRIs (CPT 72148 / 73721) scheduled <48 hours before encounter without verified ANSI 278 approval in the EHR scheduling workqueue.",
    intervention:
      "Pre-submission 6-Gate 837P Gate-2 holds claims missing Loop 2300 REF*G1, triggers EHR scheduling rule enforcement, and auto-assembles retro-auth / clinical necessity packets for human sign-off.",
    x12Trace: "CAS*CO*197*4850.00 → Gate-2 Block (Missing REF*G1) → FHIR ServiceRequest + 278 Auth Sync",
    kpi: "-71% Modeled CO-197 · +$342K/yr Clinic Projection",
    benchmarkNote: "Synthetic portfolio model grounded in AHA / HFMA prior-auth denial benchmarks.",
  },
  {
    codeBadge: "CO-50 · Medical Necessity",
    title: "LCD / NCD Clinical Crosswalk & Level-1 Appeal Synthesis",
    facilityModel: "Modeled Scenario · 180-Provider Multispecialty Medical Group (Synthetic Benchmark)",
    rootCause:
      "Biller teams spent 30+ minutes per claim deciphering payer-bot CO-50 / N115 clinical denials where outpatient CPT codes lacked exact ICD-10 specificity tied to active Medicare MAC LCD rules.",
    intervention:
      "DCR maps every CPT to active LCD/NCD policy requirements pre-drop, extracts supporting chart evidence, and drafts a structured CMS-20027 / ERISA clinical appeal packet in seconds for analyst review.",
    x12Trace: "CAS*CO*50*6240.00 + LQ*HE*N115 → LCD Policy Crosswalk → Structured Appeal Packet",
    kpi: "38% → 84% Modeled Overturn · 3.8× Analyst Throughput",
    benchmarkNote: "Illustrative workflow projection based on KFF / Change Healthcare appeal velocity data.",
  },
  {
    codeBadge: "CO-97 & CO-18 · Coding & Duplicates",
    title: "Deterministic NCCI Modifier Scrub & Duplicate Claim Shield",
    facilityModel: "Modeled Scenario · Multi-Tax-ID Outpatient & ASC Billing Group (Synthetic Benchmark)",
    rootCause:
      "Distinct E&M visits billed alongside same-day minor procedures lacked Modifier 25 (triggering CO-97 bundling write-offs), while unflagged resubmissions without CLM05-3 Freq Code 7 triggered CO-18 loops.",
    intervention:
      "Deterministic pre-clearinghouse Gate-3 NCCI modifier validation and Gate-6 SHA-256 claim fingerprinting intercept both errors before 837P clearinghouse transmission.",
    x12Trace: "SV1*HC:99214 + 11102 → Append Mod 25 · CLM05-3=7 + REF*F8 Original ICN",
    kpi: ">97% Target Clean Claim Rate · Zero Duplicate Loops",
    benchmarkNote: "Synthetic validation model — zero real PHI, designed for Safe Harbor demonstration.",
  },
];

export function TestimonialsSection() {
  return (
    <section id="testimonials" className="py-16 bg-[#0B1220] border-b border-[#1E293B] relative overflow-hidden">
      {/* Background Micro Circuit Flow */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#07101E_1px,transparent_1px),linear-gradient(to_bottom,#07101E_1px,transparent_1px)] bg-[size:3.5rem_3.5rem] opacity-25 pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <MotionHeader
          badge={
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#34E8B8]/10 border border-[#34E8B8]/25 text-[#34E8B8] text-xs font-mono font-semibold uppercase tracking-wider mb-2">
              <BookOpenCheck className="w-3.5 h-3.5" />
              10 · Modeled RCM Denial-Cure Playbooks · Synthetic Benchmarks
            </div>
          }
          title={
            <>
              How Upstream RCA Cures Top Denials: <strong className="keyword-teal">Modeled Impact Scenarios</strong>
            </>
          }
          description="Three end-to-end operational playbooks built on standard US healthcare RCM benchmarks (HFMA / AHA / CMS) — transparently synthetic with zero fictional quotes."
        />

        <AnimatedTestimonials scenarios={playbookScenarios} />
      </div>
    </section>
  );
}
