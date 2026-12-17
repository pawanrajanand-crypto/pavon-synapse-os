"use client";

import React, { useState } from "react";
import { ClaimRecord } from "@/lib/cases";
import {
  X,
  FileSignature,
  Copy,
  Check,
  AlertTriangle,
  FileText,
  Clock,
  Scale,
  Sparkles,
  Bot,
} from "lucide-react";
import { AppealLetterGenerator } from "@/components/denial-knowledge/appeal-letter-generator";

interface ClaimDetailDrawerProps {
  claim: ClaimRecord | null;
  onClose: () => void;
  onStatusChange?: (claimId: string, newStatus: ClaimRecord["status"]) => void;
}

export function ClaimDetailDrawer({
  claim,
  onClose,
  onStatusChange,
}: ClaimDetailDrawerProps) {
  const [activeTab, setActiveTab] = useState<"overview" | "edi" | "rca" | "appeal">("overview");
  const [appealMode, setAppealMode] = useState<"statutory" | "quick">("statutory");
  const [appealGenerated, setAppealGenerated] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [copied, setCopied] = useState(false);
  const [signedOff, setSignedOff] = useState(false);

  if (!claim) return null;

  const handleGenerateAppeal = () => {
    setIsGenerating(true);
    setTimeout(() => {
      setIsGenerating(false);
      setAppealGenerated(true);
      if (onStatusChange) onStatusChange(claim.id, "Appeal Drafted");
    }, 900);
  };

  const sampleAppealLetter = `FORMAL RECONSIDERATION & CLINICAL APPEAL

DATE: ${new Date().toISOString().split("T")[0]}
TO: ${claim.payer} - Clinical Appeals & Grievance Department
RE: Formal Appeal of Adverse Determination
CLAIM ID: ${claim.id}
PATIENT: ${claim.patient}
DATE OF SERVICE: ${claim.dos}
BILLED PROCEDURES: CPT ${claim.cpt}
PRIMARY DIAGNOSIS: ICD-10 ${claim.icd}
ADJUDICATION CODE: ${claim.carcCode} | ${claim.edi835}
TOTAL DISPUTED AMOUNT: ${claim.billed}

Dear Utilization Review and Claims Appeals Committee:

On behalf of Metro Medical Specialists, we formally request immediate reconsideration of the adverse determination rendered on Claim #${claim.id}.

1. CLINICAL SUMMARY & NECESSITY:
The patient presented on ${claim.dos} requiring medically necessary evaluation and management. As documented in the attached clinical record (pp. 1-6), care adhered fully to current standard-of-care clinical guidelines and Medicare LCD/NCD coverage policies.

2. ROOT CAUSE & FACTUAL REBUTTAL:
The remittance cited adjustment ${claim.carcCode}.
Our systemic audit confirms: ${claim.rootCause}

3. REQUESTED CORRECTIVE ACTION:
${claim.remedy}

Enclosed Documentation Attached:
- Signed Day-of-Service Physician Operative & Progress Notes
- Validated CMS-1500 / 837 Data Record
- Payer Specific Precertification Exemption Affidavit

Please re-adjudicate this claim for the contracted allowable of ${claim.allowed}.

Respectfully submitted,
Pavan Raj. G, Healthcare Operations & Revenue Cycle Advisory
Metro Medical Specialists / Denial Control Room AI Support`;

  const handleCopyAppeal = () => {
    navigator.clipboard.writeText(sampleAppealLetter);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-black/60 backdrop-blur-sm flex justify-end animate-in fade-in duration-200">
      <div
        className="w-full max-w-4xl bg-[#0B1220] border-l border-[#1E293B] shadow-2xl h-full flex flex-col justify-between overflow-y-auto animate-in slide-in-from-right duration-300 font-sans"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Specular OS 4.2 Accent */}
        <div className="h-[2px] w-full bg-gradient-to-r from-[#34E8B8] via-[#67E3F9] to-[#B8A8FF] shrink-0" />

        {/* Top Header */}
        <div className="p-5 bg-[#070B13] border-b border-[#1E293B] flex items-center justify-between gap-3 sticky top-0 z-20">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-[#101827] border border-[#34E8B8]/35 flex items-center justify-center text-[#34E8B8] font-mono font-bold text-sm shrink-0">
              {claim.id.replace("C-", "")}
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-base font-heading font-medium text-white tracking-tight">
                  Claim #{claim.id}
                </h3>
                <span
                  className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded ${
                    claim.priority === "URGENT"
                      ? "text-rose-400 bg-rose-500/10 border border-rose-500/20"
                      : claim.priority === "HIGH"
                      ? "text-amber-400 bg-amber-500/10 border border-amber-500/20"
                      : "text-sky-400 bg-sky-500/10 border border-sky-500/20"
                  }`}
                >
                  {claim.priority}
                </span>
                <span className="text-[10px] font-mono text-[#34E8B8] bg-[#34E8B8]/10 border border-[#34E8B8]/25 px-2 py-0.5 rounded font-bold">
                  {claim.status}
                </span>
              </div>
              <span className="text-xs text-slate-400 truncate block">
                {claim.patient} · {claim.payer} · {claim.carcCode}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                window.dispatchEvent(
                  new CustomEvent("dcr:ask-pavon", {
                    detail: {
                      query: `Analyze Claim ${claim.id} (${claim.payer}, CPT ${claim.cpt}, ${claim.carcCode}, ${claim.billed}) and draft an appeal citing ${claim.rootCause}`,
                    },
                  })
                );
              }}
              className="px-3 py-1.5 rounded-xl bg-[#34E8B8]/15 hover:bg-[#34E8B8]/25 border border-[#34E8B8]/40 text-[#34E8B8] text-xs font-mono font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Bot className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Ask PavON</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-[#101827] transition-colors cursor-pointer"
              aria-label="Close drawer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="px-5 pt-3 bg-[#0B1220] border-b border-[#1E293B] flex gap-2">
          {(
            [
              { id: "overview", label: "Overview" },
              { id: "edi", label: "ANSI 835 Loop" },
              { id: "rca", label: "Root Cause" },
              { id: "appeal", label: "Appeal Studio" },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-3 py-2 text-xs font-mono font-semibold transition-colors border-b-2 -mb-px ${
                activeTab === tab.id
                  ? "border-[#20D9B7] text-[#20D9B7]"
                  : "border-transparent text-[#A7B4C7] hover:text-white"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        <div className="p-6 flex-1 space-y-5">
          {activeTab === "overview" && (
            <div className="space-y-4 text-xs font-mono">
              {/* Financial Snapshot */}
              <div className="grid grid-cols-3 gap-3">
                <div className="bg-[#101827] p-3 rounded-xl border border-[#1E293B]">
                  <span className="text-[10px] text-[#A7B4C7] block">Billed Charge</span>
                  <span className="text-base font-bold text-white tabular-nums">{claim.billed}</span>
                </div>
                <div className="bg-[#101827] p-3 rounded-xl border border-[#1E293B]">
                  <span className="text-[10px] text-[#A7B4C7] block">Contract Allowed</span>
                  <span className="text-base font-bold text-slate-300 tabular-nums">{claim.allowed}</span>
                </div>
                <div className="bg-[#101827] p-3 rounded-xl border border-[#1E293B]">
                  <span className="text-[10px] text-[#20D9B7] block">Expected Yield</span>
                  <span className="text-base font-heading font-semibold text-[#20D9B7] text-glow-teal tabular-nums">{claim.expectedRecovery}</span>
                </div>
              </div>

              {/* Patient & Encounter Data */}
              <div className="bg-[#101827] p-4 rounded-xl border border-[#1E293B] space-y-2.5">
                <h4 className="text-white font-bold text-xs uppercase tracking-wider font-mono">
                  Encounter Information
                </h4>
                <div className="grid grid-cols-2 gap-3 text-[11px]">
                  <div>
                    <span className="text-[#A7B4C7]">Payer:</span>
                    <span className="text-white font-bold block">{claim.payer}</span>
                  </div>
                  <div>
                    <span className="text-[#A7B4C7]">Date of Service:</span>
                    <span className="text-white font-bold block">{claim.dos}</span>
                  </div>
                  <div>
                    <span className="text-[#A7B4C7]">CPT / HCPCS:</span>
                    <span className="text-[#20D9B7] font-bold block">{claim.cpt}</span>
                  </div>
                  <div>
                    <span className="text-[#A7B4C7]">ICD-10-CM:</span>
                    <span className="text-slate-300 font-bold block">{claim.icd}</span>
                  </div>
                </div>
              </div>

              {/* Clinical Narrative Story */}
              <div className="bg-[#101827] p-4 rounded-xl border border-[#1E293B] space-y-2">
                <h4 className="text-white font-bold text-xs uppercase tracking-wider font-mono flex items-center gap-1.5">
                  <FileText className="w-3.5 h-3.5 text-[#20D9B7]" />
                  Encounter Narrative
                </h4>
                <p className="text-slate-300 font-sans text-xs leading-relaxed">
                  {claim.story}
                </p>
              </div>

              {/* Timely Filing Countdown */}
              <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-300 text-xs flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-amber-400" />
                  <span>Timely Filing Window: <strong>{claim.deadline}</strong></span>
                </div>
                <span className="text-[10px] bg-amber-400/20 px-2 py-0.5 rounded font-bold font-mono">
                  ACTION ACTIVE
                </span>
              </div>
            </div>
          )}

          {activeTab === "edi" && (
            <div className="space-y-4 font-mono text-xs">
              <div className="bg-[#070B13] p-4 rounded-xl border border-[#1E293B] space-y-2">
                <div className="flex items-center justify-between pb-2 border-b border-slate-800 text-[11px] text-[#A7B4C7]">
                  <span>ANSI X12 835 Remittance Loop</span>
                  <span className="text-emerald-400">HIPAA 5010 Validated</span>
                </div>
                <pre className="text-[#20D9B7] text-xs leading-relaxed overflow-x-auto whitespace-pre-wrap">
                  {claim.edi835}
                </pre>
              </div>

              <div className="bg-[#101827] p-4 rounded-xl border border-[#1E293B] space-y-2 text-[11px]">
                <span className="text-white font-bold block mb-1">Decoded CAS Segment Analysis:</span>
                <p className="text-slate-300 font-sans leading-relaxed">
                  Group code signifies Contractual Obligation. CARC {claim.carcCode} is flagged as preventable upstream.
                </p>
              </div>
            </div>
          )}

          {activeTab === "rca" && (
            <div className="space-y-4 font-mono text-xs">
              <div className="bg-[#101827] p-4 rounded-xl border border-[#1E293B] space-y-2">
                <span className="text-rose-400 font-bold block flex items-center gap-1.5 uppercase tracking-wider text-[11px]">
                  <AlertTriangle className="w-3.5 h-3.5" />
                  Identified Upstream Process Breakdown
                </span>
                <p className="text-slate-200 font-sans text-xs leading-relaxed">
                  {claim.rootCause}
                </p>
              </div>

              <div className="bg-[#101827] p-4 rounded-xl border border-[#20D9B7]/40 space-y-2">
                <span className="text-[#20D9B7] font-bold block flex items-center gap-1.5 uppercase tracking-wider text-[11px]">
                  <Check className="w-3.5 h-3.5" />
                  Prescribed Operational Remedy
                </span>
                <p className="text-slate-200 font-sans text-xs leading-relaxed">
                  {claim.remedy}
                </p>
              </div>

              <div className="p-3 rounded-xl bg-[#070B13] border border-[#1E293B] flex items-center justify-between text-[11px]">
                <span className="text-[#A7B4C7]">Predicted Overturn Probability:</span>
                <span className="text-[#20D9B7] font-bold text-sm">{claim.probability}</span>
              </div>
            </div>
          )}

          {activeTab === "appeal" && (
            <div className="space-y-4">
              {/* Appeal Studio Mode Switcher */}
              <div className="flex items-center justify-between bg-[#101827] border border-[#1E293B] p-2.5 rounded-xl">
                <div className="flex items-center gap-2 text-xs font-mono text-[#A7B4C7]">
                  <Scale className="w-4 h-4 text-[#20D9B7]" />
                  <span className="font-semibold text-white">Clinical & Legal Appeal Studio</span>
                </div>
                <div className="flex items-center gap-1 bg-[#070B13] p-1 rounded-lg border border-[#1E293B] text-[11px] font-mono">
                  <button
                    type="button"
                    onClick={() => setAppealMode("statutory")}
                    className={`px-3 py-1 rounded-md transition-colors flex items-center gap-1.5 ${
                      appealMode === "statutory"
                        ? "bg-[#20D9B7] text-[#070B13] font-bold"
                        : "text-[#A7B4C7] hover:text-white"
                    }`}
                  >
                    <Sparkles className="w-3 h-3" />
                    Statutory Legal AI
                  </button>
                  <button
                    type="button"
                    onClick={() => setAppealMode("quick")}
                    className={`px-3 py-1 rounded-md transition-colors ${
                      appealMode === "quick"
                        ? "bg-[#20D9B7] text-[#070B13] font-bold"
                        : "text-[#A7B4C7] hover:text-white"
                    }`}
                  >
                    Quick Sign-Off
                  </button>
                </div>
              </div>

              {appealMode === "statutory" ? (
                <div className="space-y-4">
                  <AppealLetterGenerator
                    initialCode={claim.carcCode || "CO-197"}
                    initialPatient={claim.patient}
                    initialClaimId={claim.id}
                    initialAmount={claim.billed}
                    initialPayer={claim.payer}
                    initialDos={claim.dos}
                    initialCpt={`CPT ${claim.cpt} (${claim.category})`}
                  />

                  <div className="p-4 rounded-xl bg-[#101827] border border-[#1E293B] flex items-center justify-between">
                    <div>
                      <span className="text-white font-bold text-xs block">Supervisor 1-Click Sign-Off</span>
                      <span className="text-[11px] text-[#A7B4C7]">Audit trail logged for User: Pavan Raj. G · Direct Clearinghouse EDI 275 Queue</span>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setSignedOff(true);
                        if (onStatusChange) onStatusChange(claim.id, "In Payer Review");
                      }}
                      disabled={signedOff}
                      className={`px-4 py-2 rounded-lg text-xs font-mono font-bold transition-all ${
                        signedOff
                          ? "bg-emerald-500 text-[#070B13]"
                          : "bg-[#20D9B7] hover:bg-[#00BFA5] text-[#070B13]"
                      }`}
                    >
                      {signedOff ? "✓ Signed & Submitted" : "Approve & Transmit"}
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  {!appealGenerated ? (
                    <div className="text-center py-10 bg-[#101827] border border-[#1E293B] rounded-2xl p-6 space-y-4">
                      <div className="w-12 h-12 rounded-2xl bg-[#151F30] border border-[#1E293B] flex items-center justify-center text-[#20D9B7] mx-auto">
                        <FileSignature className="w-6 h-6" />
                      </div>
                      <div>
                        <h4 className="text-sm font-heading font-medium text-white">
                          Generate Payer-Specific <strong className="keyword-teal">Appeal</strong>
                        </h4>
                        <p className="text-xs text-[#A7B4C7] max-w-sm mx-auto mt-1 font-body">
                          Our clinical NLP engine will assemble an ERISA-compliant appeal letter citing Medicare LCD policies and attaching patient clinical history.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={handleGenerateAppeal}
                        disabled={isGenerating}
                        className="px-5 py-2.5 rounded-xl bg-[#20D9B7] hover:bg-[#00BFA5] text-[#070B13] font-bold text-xs inline-flex items-center gap-2 transition-all shadow-md"
                      >
                        {isGenerating ? (
                          <>Generating Appeal Packet...</>
                        ) : (
                          <>
                            <FileSignature className="w-4 h-4" />
                            Generate Appeal Draft
                          </>
                        )}
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-4 animate-in fade-in duration-300">
                      <div className="flex items-center justify-between text-xs font-mono text-[#A7B4C7]">
                        <span className="text-emerald-400 font-bold flex items-center gap-1.5">
                          <Check className="w-4 h-4 text-emerald-400" />
                          Appeal Letter Synthesized
                        </span>
                        <button
                          type="button"
                          onClick={handleCopyAppeal}
                          className="flex items-center gap-1 text-[#20D9B7] hover:underline"
                        >
                          <Copy className="w-3 h-3" />
                          {copied ? "Copied!" : "Copy Text"}
                        </button>
                      </div>

                      <div className="bg-[#070B13] p-4 rounded-xl border border-[#1E293B] text-xs font-mono text-slate-300 whitespace-pre-wrap max-h-80 overflow-y-auto leading-relaxed border-l-4 border-l-[#20D9B7]">
                        {sampleAppealLetter}
                      </div>

                      <div className="p-4 rounded-xl bg-[#101827] border border-[#1E293B] flex items-center justify-between">
                        <div>
                          <span className="text-white font-bold text-xs block">Supervisor 1-Click Sign-Off</span>
                          <span className="text-[11px] text-[#A7B4C7]">Audit trail logged for User: Pavan Raj. G</span>
                        </div>

                        <button
                          type="button"
                          onClick={() => {
                            setSignedOff(true);
                            if (onStatusChange) onStatusChange(claim.id, "In Payer Review");
                          }}
                          disabled={signedOff}
                          className={`px-4 py-2 rounded-lg text-xs font-mono font-bold transition-all ${
                            signedOff
                              ? "bg-emerald-500 text-[#070B13]"
                              : "bg-[#20D9B7] hover:bg-[#00BFA5] text-[#070B13]"
                          }`}
                        >
                          {signedOff ? "✓ Signed & Submitted" : "Approve & Transmit"}
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Bottom Drawer Actions */}
        <div className="p-4 bg-[#070B13] border-t border-[#1E293B] flex items-center justify-between text-xs font-mono sticky bottom-0">
          <span className="text-[#A7B4C7]">
            Synthetic Sample · Zero Real PHI
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg bg-[#101827] hover:bg-[#151F30] text-slate-200 border border-[#1E293B] text-xs font-semibold"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
