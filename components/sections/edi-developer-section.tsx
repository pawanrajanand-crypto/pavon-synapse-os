"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { HoverEffect } from "@/components/ui/card-hover-effect";
import { MotionHeader } from "@/components/ui/motion-header";
import { Era835AuditPanel } from "@/components/sections/era-835-audit-panel";
import {
  Binary,
  Terminal,
  Copy,
  FileSpreadsheet,
} from "lucide-react";

const protocols = [
  {
    protocol: "ANSI X12 837P / 837I",
    title: "Claim Submission Pipeline",
    description: "Ingests professional (CMS-1500) and institutional (UB-04) 5010 transactions with full loop, segment, and element validation.",
    badge: "Inbound / Outbound",
  },
  {
    protocol: "ANSI X12 835 ERA",
    title: "Remittance & CAS Adjustments",
    description: "Parses CLP claim payment loops and CAS segment adjustments across CO, PR, CR, and OA groups down to the service-line unit.",
    badge: "Real-time Parse",
  },
  {
    protocol: "ANSI X12 270 / 271",
    title: "Real-Time Eligibility Checking",
    description: "Performs sub-second subscriber eligibility queries with full parsing of EB benefit segments, copays, and active coverage dates.",
    badge: "REST / EDI Bridge",
  },
  {
    protocol: "ANSI X12 276 / 277 / 277CA",
    title: "Claim Status & Acknowledgments",
    description: "Captures 277CA clearinghouse acceptance timestamps proving compliance with strict 90-day payer timely filing windows.",
    badge: "Proof of Transmission",
  },
  {
    protocol: "ANSI X12 278",
    title: "Prior Authorization & Referral",
    description: "Bi-directional electronic prior-auth submission and status polling verifying certification numbers before surgical scheduling.",
    badge: "Stat Auth Engine",
  },
  {
    protocol: "HL7 v2 / FHIR R4",
    title: "EHR APIs & Clinical Chart Sync",
    description: "Modern RESTful endpoints synchronizing patient encounter documents, operative notes, and pathology reads for automated appeals.",
    badge: "FHIR SMART on Healthcare",
  },
];

export function EdiDeveloperSection({ embedded = false }: { embedded?: boolean } = {}) {
  const [ediSubMode, setEdiSubMode] = useState<"batch" | "inspector">("batch");
  const [activeSegmentIndex, setActiveSegmentIndex] = useState(0);
  const [copied, setCopied] = useState(false);

  const sampleSegments = [
    {
      name: "CO-197 Prior Auth Missing",
      rawEdi: "CLP*C-011*2*8700.00*0.00*0.00*12*ADJUDC-011*11~\nCAS*CO*197*8700.00~\nNM1*QC*1*TORRES*MICHAEL~\nMOA*N130*N704~",
      parsed: {
        claimId: "C-011",
        claimStatus: "2 (Denied / Zero Payment)",
        billedAmount: "$8,700.00",
        paidAmount: "$0.00",
        groupCode: "CO (Contractual Obligation — Provider Liability)",
        carcCode: "197 (Precertification/authorization absent)",
        adjustmentAmount: "$8,700.00",
        patient: "Torres, Michael",
        rarcRemarks: "N130 (Consult plan benefit rules) · N704 (Procedure requires prior auth)",
        rootCauseExplanation: "Urgent spine surgery (CPT 29881) scheduled without statutory electronic prior authorization. Missing retro-auth addendum.",
        action: "Draft retroactive urgent appeal with surgeon operative notes under prudent layperson exception.",
      },
    },
    {
      name: "CO-27 Coverage Terminated",
      rawEdi: "CLP*C-001*2*3450.00*0.00*0.00*12*ADJUDC-001*11~\nCAS*CO*27*3450.00~\nNM1*QC*1*JENKINS*SARAH~\nMOA*N130~",
      parsed: {
        claimId: "C-001",
        claimStatus: "2 (Denied / Zero Payment)",
        billedAmount: "$3,450.00",
        paidAmount: "$0.00",
        groupCode: "CO (Contractual Obligation)",
        carcCode: "27 (Expenses incurred after coverage terminated)",
        adjustmentAmount: "$3,450.00",
        patient: "Jenkins, Sarah",
        rarcRemarks: "N130 (Consult plan benefit rules)",
        rootCauseExplanation: "Patient terminated employer coverage on July 31st; service rendered August 15th. Scheduler verified 3 weeks prior.",
        action: "Poll 270 gateway for active new employer policy or convert to prompt-pay self-pay schedule.",
      },
    },
    {
      name: "CO-50 Medical Necessity",
      rawEdi: "CLP*C-002*2*1820.00*0.00*0.00*12*ADJUDC-002*11~\nCAS*CO*50*1820.00~\nNM1*QC*1*CHANG*ROBERT~\nMOA*N115~",
      parsed: {
        claimId: "C-002",
        claimStatus: "2 (Denied / Zero Payment)",
        billedAmount: "$1,820.00",
        paidAmount: "$0.00",
        groupCode: "CO (Contractual Obligation)",
        carcCode: "50 (Non-covered services; not deemed medical necessity)",
        adjustmentAmount: "$1,820.00",
        patient: "Chang, Robert",
        rarcRemarks: "N115 (This service is not covered per payer clinical guidelines)",
        rootCauseExplanation: "E/M CPT 99214 denied because chest pain ICD-10 code R07.9 lacked high-complexity MDM documentation in chart.",
        action: "Submit clinical reconsideration citing attached 12-lead ECG review and anticoagulant titration notes.",
      },
    },
  ];

  const current = sampleSegments[activeSegmentIndex];

  const handleCopy = () => {
    navigator.clipboard.writeText(current.rawEdi);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <section
      id={embedded ? undefined : "edi-developer"}
      className={
        embedded
          ? "w-full relative"
          : "py-14 bg-[#070B13] border-b border-[#1E293B] relative overflow-hidden"
      }
    >
      {!embedded && (
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#07101E_1px,transparent_1px),linear-gradient(to_bottom,#07101E_1px,transparent_1px)] bg-[size:3.5rem_3.5rem] opacity-25 pointer-events-none" />
      )}

      <div className={embedded ? "w-full relative z-10" : "w-full max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 relative z-10"}>
        {!embedded && (
          <>
            <MotionHeader
              badge={
                <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#20D9B7]/10 border border-[#20D9B7]/20 text-[#20D9B7] text-xs font-mono font-semibold uppercase tracking-wider mb-2">
                  <Binary className="w-3.5 h-3.5" />
                  Healthcare EDI &amp; Standards Sandbox
                </div>
              }
              title={
                <>
                  Enterprise Architecture: Fluent in Every ANSI X12 Protocol &amp; <strong className="keyword-teal">Claim Risk</strong> Standard
                </>
              }
              description="Native EDI engines parse cryptic ANSI X12 transactions at wire-speed, bridging the gap between legacy clearinghouse mainframes and modern clinical AI."
            />

            {/* Hover Effect Protocol Cards */}
            <HoverEffect items={protocols} />
          </>
        )}

        {/* Sub-Mode Toggle: Multi-Claim Batch Audit & Export vs Single CAS Inspector */}
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex flex-wrap items-center gap-1 max-w-full p-1 rounded-xl bg-[#0B1220] border border-[#1E293B] font-mono text-xs">
            <button
              type="button"
              onClick={() => setEdiSubMode("batch")}
              className={`px-3.5 py-1.5 rounded-lg inline-flex items-center gap-1.5 font-semibold transition-all cursor-pointer ${
                ediSubMode === "batch"
                  ? "bg-[#34E8B8] text-[#070B13]"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              <FileSpreadsheet className="w-3.5 h-3.5" />
              <span>Multi-Claim 835 Audit &amp; PDF/CSV Export</span>
            </button>
            <button
              type="button"
              onClick={() => setEdiSubMode("inspector")}
              className={`px-3.5 py-1.5 rounded-lg inline-flex items-center gap-1.5 font-semibold transition-all cursor-pointer ${
                ediSubMode === "inspector"
                  ? "bg-[#67E3F9] text-[#070B13]"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              <Terminal className="w-3.5 h-3.5" />
              <span>Single CAS Segment Inspector</span>
            </button>
          </div>
          <span className="text-[11px] font-mono text-slate-400">
            Supports ANSI X12 5010 · CLP · CAS · SVC · LQ · PLB Recoupments
          </span>
        </div>

        {ediSubMode === "batch" ? (
          <Era835AuditPanel />
        ) : (
        /* Interactive EDI 835 CAS Inspector Terminal with Motion */
        <motion.div
          initial={{ opacity: 0.94, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: "some" }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className={
            embedded
              ? "rounded-2xl border border-[#1E293B] bg-[#0B1220] p-5 md:p-7 shadow-xl"
              : "mt-6 rounded-2xl border border-[#1E293B] hover:border-[#20D9B7]/40 bg-[#0B1220] p-6 md:p-8 shadow-2xl transition-all hover:shadow-[0_15px_35px_-10px_rgba(32,217,183,0.15)]"
          }
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 mb-6 border-b border-[#223356] gap-4">
            <div>
              <div className="flex items-center gap-2 text-xs font-mono text-[#2DE1C2]">
                <Terminal className="w-4 h-4" />
                Live Segment Parser
              </div>
              <h3 className="text-lg font-heading font-medium text-white tracking-tight mt-0.5">
                ANSI X12 835 Remittance Deconstruction &amp; <strong className="keyword-cyan">Root Cause</strong>
              </h3>
            </div>

            {/* Segment Selector Tabs */}
            <div className="flex flex-wrap gap-2">
              {sampleSegments.map((s, idx) => (
                <button
                  key={s.name}
                  onClick={() => setActiveSegmentIndex(idx)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-mono font-semibold transition-all shrink-0 ${
                    activeSegmentIndex === idx
                      ? "bg-[#2DE1C2] text-[#04120F] shadow-[0_0_12px_rgba(45,225,194,0.3)]"
                      : "bg-[#101A2F] text-slate-300 border border-[#223356] hover:bg-[#15223D]"
                  }`}
                >
                  {s.name}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* Raw EDI Left Box */}
            <div className="lg:col-span-5 rounded-xl bg-[#060A13] border border-[#223356] p-4 flex flex-col justify-between font-mono text-xs">
              <div>
                <div className="flex items-center justify-between pb-2 mb-3 border-b border-slate-800 text-[11px] text-slate-400">
                  <span>Inbound 835 Stream</span>
                  <button
                    type="button"
                    onClick={handleCopy}
                    className="flex items-center gap-1 text-[#2DE1C2] hover:underline"
                  >
                    <Copy className="w-3 h-3" />
                    {copied ? "Copied" : "Copy Raw"}
                  </button>
                </div>
                <pre className="text-emerald-400 leading-relaxed overflow-x-auto whitespace-pre-wrap">
                  {current.rawEdi}
                </pre>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-800 text-[10px] text-slate-500">
                Parsed via HIPAA 5010 835 Engine · Zero Loss
              </div>
            </div>

            {/* Human-Readable Deconstruction Right Box */}
            <div className="lg:col-span-7 rounded-xl bg-[#101A2F] border border-[#223356] p-5 flex flex-col justify-between font-mono text-xs">
              <div className="space-y-3">
                <div className="flex items-center justify-between pb-2 border-b border-[#223356] text-[11px]">
                  <span className="text-slate-400">Claim Identifier:</span>
                  <span className="text-white font-bold">{current.parsed.claimId} ({current.parsed.patient})</span>
                </div>

                <div className="grid grid-cols-2 gap-3 text-[11px]">
                  <div className="bg-[#0B1220] p-2.5 rounded border border-[#223356]">
                    <span className="text-slate-400 block mb-0.5">Billed / Paid</span>
                    <span className="text-rose-400 font-bold tabular-nums">
                      {current.parsed.billedAmount}
                    </span>{" "}
                    <span className="text-slate-500">/</span>{" "}
                    <span className="text-slate-300 tabular-nums">
                      {current.parsed.paidAmount}
                    </span>
                  </div>

                  <div className="bg-[#0B1220] p-2.5 rounded border border-[#223356]">
                    <span className="text-slate-400 block mb-0.5">CAS Group & Code</span>
                    <span className="text-amber-400 font-bold">
                      {current.parsed.groupCode}
                    </span>
                  </div>
                </div>

                <div className="bg-[#0B1220] p-2.5 rounded border border-[#223356] text-[11px]">
                  <span className="text-slate-400 block mb-0.5">Deconstructed CARC Meaning:</span>
                  <span className="text-white font-bold">{current.parsed.carcCode}</span>
                </div>

                <div className="bg-[#0B1220] p-2.5 rounded border border-[#223356] text-[11px]">
                  <span className="text-[#2DE1C2] font-semibold block mb-0.5">Causal Root Cause:</span>
                  <span className="text-slate-300 font-sans text-xs">{current.parsed.rootCauseExplanation}</span>
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-[#1E293B] flex items-center justify-between text-[11px]">
                <span className="text-slate-400">Next Best Action:</span>
                <span className="text-emerald-400 font-bold font-sans">{current.parsed.action}</span>
              </div>
            </div>
          </div>
        </motion.div>
        )}
      </div>
    </section>
  );
}