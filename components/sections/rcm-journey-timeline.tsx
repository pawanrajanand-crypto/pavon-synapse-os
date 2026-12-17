"use client";

import React from "react";
import { motion } from "framer-motion";
import { TracingBeam } from "@/components/ui/tracing-beam";
import { MotionHeader } from "@/components/ui/motion-header";
import {
  UserCheck,
  KeyRound,
  Receipt,
  FileCode,
  Send,
  CheckCircle,
  FileSpreadsheet,
  AlertOctagon,
  BrainCircuit,
  FileSignature,
  Landmark,
  ShieldCheck,
  AlertTriangle,
  GitCommit,
  type LucideIcon,
} from "lucide-react";

interface Step {
  stage: string;
  ediCode: string;
  title: string;
  icon: LucideIcon;
  denialOrigin: string;
  denialCode: string;
  aiAction: string;
  details: string;
}

const rcmSteps: Step[] = [
  {
    stage: "Stage 01",
    ediCode: "ANSI X12 270 / 271",
    title: "Patient Access & Real-Time Eligibility",
    icon: UserCheck,
    denialOrigin: "Outdated demographic files, terminated coverage, missing primary payer coordination.",
    denialCode: "CO-27, CO-22, CO-31",
    aiAction: "Sub-second 270/271 polling at check-in with payer plan parsing to confirm day-of-service eligibility.",
    details: "Flags coverage termination gaps before the clinical encounter occurs. Prompts front-desk staff with an intake warning if secondary Medicare Secondary Payer (MSP) questionnaire is pending.",
  },
  {
    stage: "Stage 02",
    ediCode: "ANSI X12 278",
    title: "Prior Authorization & Clinical Notification",
    icon: KeyRound,
    denialOrigin: "Unauthenticated add-on CPTs, stat imaging scheduled <48h before service, expired auth dates.",
    denialCode: "CO-197, CO-15",
    aiAction: "Hard-stop in scheduling EHR module for auth-required CPTs and automated retro-auth filing within 48h.",
    details: "Monitors EHR schedule against payer medical policy rules. If an orthopedic surgeon adds a fluoroscopy code or biopsy intraoperatively, an instant alert triggers the prior-auth desk.",
  },
  {
    stage: "Stage 03",
    ediCode: "EHR Charge Master",
    title: "Charge Capture & Fee Schedule Matching",
    icon: Receipt,
    denialOrigin: "Late charge entry, non-billable supply line items, missing room-and-board tier mappings.",
    denialCode: "CO-96, CO-45 Variance",
    aiAction: "Real-time fee schedule contract comparison auditing zero-balance and missing billable units.",
    details: "Validates captured charges against provider credentialing and contractual allowables before claim assembly.",
  },
  {
    stage: "Stage 04",
    ediCode: "ICD-10-CM / CPT / HCPCS",
    title: "Clinical Coding & Modifier Assignment",
    icon: FileCode,
    denialOrigin: "Missing modifier 25/59/XE/RT/LT, truncated 4-digit ICD-10 codes, NCCI bundling violations.",
    denialCode: "CO-4, CO-16, CO-97",
    aiAction: "Natural language chart review validating physician clinical documentation supports modifiers.",
    details: "Audits bilateral and distinct procedure modifiers against operative notes to guarantee NCCI edit compliance.",
  },
  {
    stage: "Stage 05",
    ediCode: "ANSI X12 837P / 837I",
    title: "Claim Scrubbing & Clearinghouse Submission",
    icon: Send,
    denialOrigin: "Clearinghouse field rejections, missing billing NPI or taxonomy, invalid CLIA certificate numbers.",
    denialCode: "Front-End Clearinghouse Drop",
    aiAction: "Multi-point pre-flight validation simulating payer-specific adjudication logic before transmission.",
    details: "Scores claim submission risk from 0–100. Claims with >40% predicted denial risk are intercepted for 1-click remediation.",
  },
  {
    stage: "Stage 06",
    ediCode: "ANSI X12 277CA",
    title: "Claim Acknowledgment & Payer Receipt",
    icon: CheckCircle,
    denialOrigin: "Payer front-end rejections prior to adjudication; invalid subscriber group numbers.",
    denialCode: "Level 2 EDI Rejection",
    aiAction: "Ingests 277CA STC segments within 15 minutes of transmission, auto-updating worklist queues.",
    details: "Separates technical rejections (which can be rebilled same-day) from formal coverage adjudications.",
  },
  {
    stage: "Stage 07",
    ediCode: "ANSI X12 835 ERA",
    title: "Payer Adjudication & Electronic Remittance",
    icon: FileSpreadsheet,
    denialOrigin: "Adjudication decision issued: full payment, partial payment, contractual adjustment, or denial.",
    denialCode: "CAS Segments (CO / PR / CR / OA)",
    aiAction: "Deconstructs 835 CAS segments at the service-line level, extracting CARC and RARC pairs instantly.",
    details: "Normalizes cryptic EDI codes across 1,200+ commercial, Medicare Advantage, and Medicaid health plans.",
  },
  {
    stage: "Stage 08",
    ediCode: "Adverse Remit Event",
    title: "Claim Denial Triggered",
    icon: AlertOctagon,
    denialOrigin: "Payment withheld; balance shifted to provider write-off or patient liability.",
    denialCode: "CO-16, CO-197, CO-50, CO-97, PR-204",
    aiAction: "Instantly categorizes denial severity, remaining appeal deadline clock, and recoverable cash value.",
    details: "Suppresses balance billing errors and flags claims where untimely response will forfeit recovery rights.",
  },
  {
    stage: "Stage 09",
    ediCode: "AI Diagnostic Engine",
    title: "AI Root Cause Analysis (RCA)",
    icon: BrainCircuit,
    denialOrigin: "Systemic breakdown identified in upstream department.",
    denialCode: "Cluster & Causal Graph",
    aiAction: "Clustering algorithms link denial to originating provider, scheduler, clinic location, or payer rule drift.",
    details: "Example: Discovers 68% of auth denials trace back to orthopedic clinic walk-ins scheduled under 48h.",
  },
  {
    stage: "Stage 10",
    ediCode: "ANSI X12 837 Corrected / Appeal",
    title: "Automated Appeal & Corrected Claim Generation",
    icon: FileSignature,
    denialOrigin: "Appeal submission packaging and medical record compilation.",
    denialCode: "Payer Appeal Filing",
    aiAction: "Generates tailored clinical appeal packages with exact LCD/NCD citations and chart attachments.",
    details: "Provides human biller a side-by-side review window with 1-click approval for transmission.",
  },
  {
    stage: "Stage 11",
    ediCode: "835 Re-Adjudication",
    title: "Overturn Confirmation & Payment Posting",
    icon: Landmark,
    denialOrigin: "Revenue recovered and reconciled to general ledger.",
    denialCode: "Zero Balance / Cash Realized",
    aiAction: "Matches inbound overturn EFT/835 to original denial incident, closing audit trail and retraining models.",
    details: "Measures overturn velocity, net cash recovery, and eliminates the root-cause bug in the source EHR workflow.",
  },
];

export function RcmJourneyTimeline() {
  return (
    <section id="journey" className="py-14 bg-[#0B1220] border-b border-[#1E293B] relative overflow-hidden">
      {/* Background Micro Circuit Flow */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#0B182F_1px,transparent_1px),linear-gradient(to_bottom,#0B182F_1px,transparent_1px)] bg-[size:3rem_3rem] opacity-20 pointer-events-none" />

      <div className="w-full max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Section Header with Motion */}
        <MotionHeader
          badge={
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#20D9B7]/10 border border-[#20D9B7]/20 text-[#20D9B7] text-xs font-mono font-semibold uppercase tracking-wider mb-2">
              <GitCommit className="w-3.5 h-3.5" />
              02 · End-to-End 11-Stage Revenue Cycle Journey
            </div>
          }
          title={
            <>
              Tracing the Life of a Claim: Where <strong className="keyword-cyan">Denials</strong> Are Born &amp; Cured Upstream
            </>
          }
          description="A healthcare claim touches dozens of touchpoints from initial patient registration to final bank deposit. See how our AI monitors every stage to stop revenue leakage."
        />

        {/* Tracing Beam Timeline Container */}
        <TracingBeam>
          <div className="space-y-5">
            {rcmSteps.map((step, idx) => {
              const Icon = step.icon;
              return (
                <motion.div
                  key={step.stage}
                  initial={{ opacity: 0.94, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: "some" }}
                  transition={{ duration: 0.4, delay: Math.min(idx * 0.03, 0.2), ease: [0.16, 1, 0.3, 1] }}
                  whileHover={{ y: -4, scale: 1.008, transition: { duration: 0.2 } }}
                  className="rounded-2xl border border-[#1E293B] hover:border-[#20D9B7]/50 bg-[#070B13] p-5 md:p-6 shadow-xl transition-all hover:shadow-[0_12px_36px_-10px_rgba(32,217,183,0.15)] relative group"
                >
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-[#101827] border border-[#1E293B] flex items-center justify-center text-[#20D9B7] group-hover:border-[#20D9B7]/60 transition-colors">
                        <Icon className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-mono font-bold text-[#20D9B7]">
                            {step.stage}
                          </span>
                          <span className="text-slate-600">·</span>
                          <span className="text-xs font-mono text-slate-400 bg-[#101827] px-2 py-0.5 rounded border border-[#1E293B]">
                            {step.ediCode}
                          </span>
                        </div>
                        <h3 className="font-heading text-lg font-medium text-white tracking-tight mt-0.5">
                          {step.title}
                        </h3>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="text-[11px] font-mono text-rose-400 bg-rose-500/10 border border-rose-500/20 px-2.5 py-1 rounded-md">
                        Origin: {step.denialCode}
                      </span>
                    </div>
                  </div>

                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed mb-4">
                    {step.details}
                  </p>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t border-[#223356]/60 text-xs">
                    <div className="bg-[#0B1220] p-3 rounded-xl border border-[#223356]/50">
                      <span className="text-[11px] font-semibold text-rose-400 block mb-1 flex items-center gap-1">
                        <AlertTriangle className="w-3.5 h-3.5" />
                        Upstream Risk Origin
                      </span>
                      <span className="text-slate-400 leading-normal">
                        {step.denialOrigin}
                      </span>
                    </div>

                    <div className="bg-[#0B1220] p-3 rounded-xl border border-[#223356]/50">
                      <span className="text-[11px] font-semibold text-[#2DE1C2] block mb-1 flex items-center gap-1">
                        <ShieldCheck className="w-3.5 h-3.5" />
                        AI Intervention & Shield
                      </span>
                      <span className="text-slate-400 leading-normal">
                        {step.aiAction}
                      </span>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </TracingBeam>
      </div>
    </section>
  );
}
