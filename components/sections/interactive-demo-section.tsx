"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { SkiperAiInput } from "@/components/ui/skiper-ai-input";
import { StatefulButton } from "@/components/ui/stateful-button";
import { FileUpload } from "@/components/ui/file-upload";
import { MotionHeader } from "@/components/ui/motion-header";
import { FuturePreventionLab } from "@/components/sections/future-prevention-lab";
import { InlineRichText } from "@/components/ui/inline-rich-text";
import {
  runSmartCopilotTurn,
  type CopilotMemory,
  type SmartCopilotResponse,
} from "@/lib/smart-copilot-engine";
import { scrubFreeTextPhiInBrowser } from "@/lib/phi-safe-harbor-scrubber";
import {
  Sparkles,
  Bot,
  FileText,
  ShieldCheck,
  Copy,
  CheckCircle2,
} from "lucide-react";

interface StructuredAiResponse {
  query: string;
  category: string;
  carc: string;
  summary: string;
  rootCause: string;
  supportingEvidence: string[];
  recommendedAction: string;
  preventionOpportunity: string;
  appealSample?: string;
  impact: string;
}

const mockResponses: Record<string, StructuredAiResponse> = {
  uhc_co50: {
    query: "Why are UHC CO-50 denials increasing for CPT 99214?",
    category: "Medical Necessity Investigation",
    carc: "CO-50 / RARC N115",
    summary:
      "UnitedHealthcare commercial claims for established patient E/M code 99214 have experienced a 42% denial surge across outpatient clinics over the trailing 60 days.",
    rootCause:
      "Provider documentation lacked documented history of conservative therapy or specific secondary ischemic symptom codes required by revised UnitedHealthcare Medical Necessity Guideline MPG-044.",
    supportingEvidence: [
      "Clinical progress note (pp. 4-9) lists chest pain (R07.9) as solitary diagnosis without ischemic etiology code.",
      "No 12-lead ECG interpretation documented in the medical decision-making (MDM) section.",
      "UHC Policy Bulletin 2026R0028 requires documented risk of patient management (e.g., prescription drug titration) for Level 4 E/M.",
    ],
    recommendedAction:
      "Submit clinical reconsideration citing attached ECG review and anticoagulant titration notes. Rebill secondary diagnosis code I25.10 (Atherosclerotic heart disease).",
    preventionOpportunity:
      "Deploy EHR order-entry prompt requiring documented secondary etiology code before releasing CPT 99214 to billing.",
    appealSample: `FORMAL RECONSIDERATION: MEDICAL NECESSITY ADJUDICATION (CO-50)

ATTN: UnitedHealthcare Appeals Department
RE: Claim #CLM-89214 | DOS: 2026-08-20 | Billed: CPT 99214 ($1,820.00)
PATIENT: Robert Chang (DOB: 1968-03-22)

Dear Medical Review Director:

We respectfully request reconsideration of the adverse determination on claim #CLM-89214. The medical records attached substantiate high-complexity medical decision-making per AMA CPT 2026 guidelines:

1. Number and Complexity of Problems: Patient evaluated for unstable angina with chronic hypertension exacerbation.
2. Data Analyzed: Independent review of 12-lead ECG tracing and prior cardiac catheterization records.
3. Risk of Management: Initiated prescription drug management (titration of oral anticoagulant therapy).

Enclosed documentation (pp. 4-9) satisfies all clinical necessity requirements under UHC Medical Policy 2026R0028.

Respectfully submitted,
Metro Medical Specialists / Denial Control Room AI Support`,
    impact: "$184,500 Annual Recoverable A/R",
  },
  auth_co197: {
    query: "Analyze this CO-197 denial and identify the authorization failure.",
    category: "Prior Authorization Breakdown",
    carc: "CO-197 / RARC N704",
    summary:
      "Patient admitted emergently for spinal decompression (CPT 22612). Payment was denied with adjustment CO-197 (precertification absent).",
    rootCause:
      "Emergency surgery scheduled within 12 hours of acute trauma presentation; commercial payer portal does not process automated weekend stat authorizations.",
    supportingEvidence: [
      "Hospital encounter timestamp: Saturday 2026-09-10 at 19:42 EST.",
      "Surgical operative note confirms acute cauda equina syndrome requiring decompression within 24 hours.",
      "State Prudent Layperson statutory guidelines and 45 CFR § 147.138 prohibit denial of emergent stabilizing surgery.",
    ],
    recommendedAction:
      "File expedited Level 1 Provider Reconsideration with Emergency Department intake notes and surgeon operative report certifying emergent necessity.",
    preventionOpportunity:
      "Implement automatic weekend retro-auth trigger submitting emergency exception affidavit to payer within 48 hours of discharge.",
    appealSample: `URGENT EXPEDITED APPEAL: RETROACTIVE EMERGENCY AUTHORIZATION (CO-197)

ATTN: Commercial Payer Utilization Review Committee
RE: Claim #CLM-19744 | DOS: 2026-09-10 | CPT 22612 ($14,500.00)
PATIENT: Jennifer Adams (DOB: 1974-11-20)

Dear Utilization Review Officer:

This letter constitutes a formal expedited appeal for retroactive authorization for emergent surgical intervention performed on 2026-09-10. Under 45 CFR § 147.138 and federal Prudent Layperson standards, prior notification was clinically infeasible due to progressive cauda equina syndrome presenting on Saturday evening.

Delaying surgery to seek payer pre-approval would have caused permanent spinal cord deficit. Attached please find:
1) Emergency Department triage admission records
2) STAT MRI radiologist read demonstrating acute canal stenosis
3) Operative note detailing urgent decompression

Please overturn adjustment CO-197 and remit contracted payment of $11,600.00.

Sincerely,
Metro Medical Specialists RCM Appeals Department`,
    impact: "$14,500 Single Claim Value",
  },
  appeal_co50: {
    query: "Draft an appeal for a CO-50 denial using the applicable payer policy.",
    category: "Payer Policy Reconsideration",
    carc: "CO-50 / LCD L34201",
    summary:
      "Lower extremity MRI (CPT 73721) denied by Medicare Part B contractor due to lack of documented conservative physical therapy.",
    rootCause:
      "EHR clinical notes failed to extract conservative therapy dates into the pre-authorization submission packet.",
    supportingEvidence: [
      "Medicare Local Coverage Determination (LCD) L34201 requires 6 weeks of failed conservative therapy.",
      "Physical therapy records show 8 completed sessions between June 12 and July 28.",
      "Trial of prescription NSAIDs (Meloxicam 15mg) documented with inadequate therapeutic response.",
    ],
    recommendedAction:
      "Submit Medicare Redetermination Form CMS-20027 attaching indexed physical therapy attendance records.",
    preventionOpportunity:
      "Integrate clinical decision support (CDS) at MRI order entry requiring verified conservative therapy dates.",
    appealSample: `MEDICARE PART B FORMAL REDETERMINATION (CO-50)

ATTN: Medicare Administrative Contractor (MAC) Appeals
RE: Form CMS-20027 Request for Redetermination
CLAIM: #C-007 | DOS: 2026-08-14 | CPT 73721 ($6,800.00)
PATIENT: Thomas Baker (MBI: MEMBC00788)

Dear Medicare Appeals Examiner:

We respectfully request a Level 1 Redetermination for the denied MRI Lower Extremity (CPT 73721). The initial denial cited LCD L34201 regarding conservative therapy requirements.

We enclose documented proof satisfying all LCD criteria:
- Attachment A: Physical Therapy attendance logs (8 completed visits, 06/12 - 07/28)
- Attachment B: Pharmacotherapy trial failure (Meloxicam 15mg daily, chart p. 14)
- Attachment C: Positive McMurray test verifying mechanical knee lock (chart p. 3)

The service was medically necessary and meets full coverage conditions. Please remit payment for allowable of $5,304.00.

Respectfully,
Metro Medical Specialists / Denial Control Room Support`,
    impact: "$6,800.00 Recovered Claim",
  },
  bundling_co97: {
    query: "Identify the root cause of increasing CO-97 denials.",
    category: "NCCI Bundling & Modifiers",
    carc: "CO-97 / NCCI Edits",
    summary:
      "Colonoscopy with polyp removal (CPT 45385) bundled with biopsy (CPT 45380) under National Correct Coding Initiative (NCCI) edit rules.",
    rootCause:
      "Billing team failed to append Modifier 59 or XS to indicate that the biopsy was performed on a separate, distinct anatomical polyp site.",
    supportingEvidence: [
      "Pathology report confirms separate polyps removed from the cecum and descending colon.",
      "Operative report explicitly documents distinct anatomical locations.",
      "CMS NCCI manual permits separate reporting with Modifier 59/XS when separate lesions are evaluated.",
    ],
    recommendedAction:
      "Submit corrected claim appending Modifier XS to CPT 45380 with pathology report attached.",
    preventionOpportunity:
      "Automate NLP chart review of endoscopy operative notes to append distinct procedural modifiers prior to 837 batching.",
    appealSample: `CORRECTED CLAIM RE-SUBMISSION: NCCI MODIFIER XS (CO-97)

ATTN: Claims Processing Department
RE: Corrected Claim Resubmission (Replacement of Prior Claim)
CLAIM: #C-009 | DOS: 2026-07-15 | CPT 45385 + 45380-XS ($5,200.00)
PATIENT: Patricia Collins (DOB: 1963-04-18)

Dear Claims Adjudicator:

This corrected claim replaces the original claim denied under adjustment CO-97. 

Documentation enclosed proves that CPT 45380 (biopsy) was performed on a separate anatomical lesion (cecum) from CPT 45385 (snare polypectomy in descending colon). Per NCCI guidelines, Modifier XS is appropriately appended.

Enclosed: Operative report and pathology histology confirming distinct sites.

Please process for full contracted payment.

Sincerely,
Metro Medical Specialists Billing Department`,
    impact: "$96,200 Annual Rework Savings",
  },
};

export function InteractiveDemoSection({ embedded = false }: { embedded?: boolean } = {}) {
  const [activeQuery, setActiveQuery] = useState(mockResponses.uhc_co50);
  const [copilotMemory, setCopilotMemory] = useState<CopilotMemory>({ turns: 0 });
  const [showAppeal, setShowAppeal] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleSearch = (query: string) => {
    const qLower = query.toLowerCase();
    // Route multi-turn, 837P, 835, NPI Luhn, Battle of Bots, RARC, NSA IDR, Payers, Arbitrage, and Timely Clocks through PavON Engine
    if (
      /(CLM|SV1|CLP|CAS|ISA|PLB|MOA|MIA)\*/i.test(query) ||
      /\b(MA\d{2,3}|M\d{2,3}|N\d{1,3})\b/i.test(query) ||
      /\b(CO|PR|OA|PI)-\d+/i.test(query) ||
      qLower.includes("battle") ||
      qLower.includes("bot") ||
      qLower.includes("pxdx") ||
      qLower.includes("cms-0057") ||
      qLower.includes("837") ||
      qLower.includes("npi") ||
      qLower.includes("luhn") ||
      qLower.includes("write off") ||
      qLower.includes("arbitrage") ||
      qLower.includes("$38") ||
      qLower.includes("timely") ||
      qLower.includes("p2p") ||
      qLower.includes("rarc") ||
      qLower.includes("balance bill") ||
      qLower.includes("group code") ||
      qLower.includes("no surprises") ||
      qLower.includes("nsa") ||
      qLower.includes("idr") ||
      qLower.includes("qpa") ||
      qLower.includes("playbook") ||
      qLower.includes("tricare") ||
      qLower.includes("medicaid") ||
      qLower.includes("bluecard") ||
      qLower.includes("telehealth") ||
      (copilotMemory.turns > 0 && (qLower.includes("draft") || qLower.includes("letter") || qLower.includes("appeal")))
    ) {
      const applySmart = (smart: SmartCopilotResponse) => {
        setCopilotMemory(smart.updatedMemory);
        setActiveQuery({
          query,
          category: `${smart.headline} (${smart.confidencePct}% · ${smart.intent})`,
          carc: smart.carcBadge,
          summary: smart.text,
          rootCause: smart.rootCauseSummary,
          supportingEvidence: [
            ...smart.detectedEntities.map((e) => `Detected Entity: ${e}`),
            `Legal & Regulatory Authority: ${smart.citationSummary}`,
          ],
          recommendedAction: smart.headline,
          preventionOpportunity:
            smart.followUpSuggestions.map((f) => f.label).join(" · "),
          appealSample: smart.copyableArtifact?.content || smart.text,
          impact: smart.riskLabel,
        });
        setShowAppeal(false);
      };

      // Zero-PHI Safe Harbor: scrub free-text & pasted X12 PHI locally before /api/copilot round-trip
      const safeQuery = scrubFreeTextPhiInBrowser(query).scrubbedText;
      const localSmart = runSmartCopilotTurn(safeQuery, copilotMemory);
      applySmart(localSmart);
      fetch("/api/copilot", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: safeQuery, memory: copilotMemory }),
      })
        .then((res) => (res.ok ? res.json() : null))
        .then((data: (SmartCopilotResponse & { ok?: boolean }) | null) => {
          if (data && data.ok && data.headline) {
            applySmart(data);
          }
        })
        .catch(() => {});
      return;
    }

    if (qLower.includes("auth") || qLower.includes("197")) {
      setCopilotMemory({ turns: 1, payerName: "UnitedHealthcare", carc: "CO-197", cpt: "22612", dollarAmount: 14500 });
      setActiveQuery(mockResponses.auth_co197);
    } else if (qLower.includes("draft") || qLower.includes("policy") || qLower.includes("appeal for a co-50")) {
      setCopilotMemory({ turns: 1, payerName: "Medicare Part B MAC", carc: "CO-50", cpt: "73721", dollarAmount: 6800 });
      setActiveQuery(mockResponses.appeal_co50);
    } else if (qLower.includes("97") || qLower.includes("bundl") || qLower.includes("modifier")) {
      setCopilotMemory({ turns: 1, payerName: "BlueCross BlueShield", carc: "CO-97", cpt: "45385", dollarAmount: 5200 });
      setActiveQuery(mockResponses.bundling_co97);
    } else {
      setCopilotMemory({ turns: 1, payerName: "UnitedHealthcare", carc: "CO-50", cpt: "99214", dollarAmount: 1820 });
      setActiveQuery(mockResponses.uhc_co50);
    }
    setShowAppeal(false);
  };

  const handleCopyAppeal = () => {
    if (activeQuery.appealSample) {
      navigator.clipboard.writeText(activeQuery.appealSample);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <section
      id={embedded ? undefined : "demo"}
      className={
        embedded
          ? "w-full relative font-sans"
          : "py-14 bg-[#0B1220] border-b border-[#1E293B] relative font-sans"
      }
    >
      {!embedded && (
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#07101E_1px,transparent_1px),linear-gradient(to_bottom,#07101E_1px,transparent_1px)] bg-[size:3.5rem_3.5rem] opacity-25 pointer-events-none" />
      )}

      <div className={embedded ? "w-full relative z-10" : "w-full max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 relative z-10"}>
        {!embedded && (
          <MotionHeader
            badge={
              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#20D9B7]/10 border border-white/30 text-[#20D9B7] text-xs font-mono font-semibold uppercase tracking-wider mb-2">
                <Sparkles className="w-3.5 h-3.5" />
                PavON Clinical Intelligence Studio
              </div>
            }
            title={
              <>
                Interactive Studio: Experience <strong className="keyword-cyan">Clinical Intelligence</strong> &amp; Automated <strong className="keyword-teal">Appeals</strong>
              </>
            }
            description="Analyze complex claim adjustment scenarios, diagnose upstream operational causes, and draft citation-backed appeal packets in seconds."
          />
        )}

        {/* Skiper AI Input with Exact Suggested Prompts */}
        <div className={embedded ? "mb-6" : "mb-10"}>
          <SkiperAiInput
            onSearch={handleSearch}
            suggestedPrompts={[
              "How does CMS-0057-F (72h clock + 2027 FHIR CRD/DTR/PAS) prevent CO-197?",
              "Catch silent E&M downcoding (99214 -> 99213) and CO-45 underpayments",
              "Scrub sample X12 837P batch across all 6 pre-clearinghouse gates",
              "Analyze this CO-197 denial and identify the authorization failure.",
              "Identify the root cause of increasing CO-97 denials.",
            ]}
          />
        </div>

        {/* 5-Part Structured Response Panel */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Main Structured AI Response Window with Motion */}
          <motion.div
            initial={{ opacity: 0.94, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: "some" }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-8 rounded-2xl border border-[#1E293B] hover:border-white/45 bg-[#070B13] p-6 shadow-2xl space-y-5 transition-all hover:shadow-[0_15px_35px_-10px_rgba(255,255,255,0.15)]"
          >
            {/* Header Strip */}
            <div className="flex flex-wrap items-center justify-between pb-3 border-b border-[#1E293B] gap-2 text-xs font-mono">
              <span className="text-[#35E8FF] text-glow-cyan font-semibold flex items-center gap-2 min-w-0">
                <Bot className="w-4 h-4 text-[#35E8FF] shrink-0" />
                <span className="truncate">Clinical Diagnosis · {activeQuery.category}</span>
              </span>
              <div className="flex items-center gap-2 shrink-0">
                <span className="text-white font-bold bg-[#101827] px-2.5 py-0.5 rounded border border-[#1E293B] whitespace-nowrap">
                  {activeQuery.carc}
                </span>
                <span className="text-emerald-400 font-bold bg-emerald-500/10 px-2 py-0.5 rounded border border-white/30 text-[10px] whitespace-nowrap">
                  Demo Mode
                </span>
              </div>
            </div>

            {/* Current Query Echo */}
            <div className="bg-[#101827] p-3 rounded-xl border border-[#1E293B] text-xs">
              <span className="text-[10px] font-mono text-[#A7B4C7] uppercase tracking-wider block mb-0.5">
                Active Inquiry:
              </span>
              <p className="text-white font-semibold font-sans">
                &quot;{activeQuery.query}&quot;
              </p>
            </div>

            {/* 1. Summary */}
            <div className="space-y-1.5">
              <span className="text-[11px] font-mono font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                <span className="w-4 h-4 rounded-full bg-[#1E293B] flex items-center justify-center text-[10px] text-[#20D9B7]">1</span>
                Summary
              </span>
              <div className="text-xs sm:text-sm text-slate-200 leading-relaxed pl-5 whitespace-pre-line">
                <InlineRichText text={activeQuery.summary} />
              </div>
            </div>

            {/* 2. Identified Root Cause */}
            <div className="space-y-1.5">
              <span className="text-[11px] font-mono font-bold text-amber-400 uppercase tracking-wider flex items-center gap-1.5">
                <span className="w-4 h-4 rounded-full bg-amber-500/20 flex items-center justify-center text-[10px] text-amber-400">2</span>
                Identified Root Cause
              </span>
              <div className="p-3.5 rounded-xl bg-[#0B1220] border border-[#1E293B] ml-5 text-xs text-slate-300 leading-relaxed">
                <InlineRichText text={activeQuery.rootCause} />
              </div>
            </div>

            {/* 3. Supporting Evidence */}
            <div className="space-y-1.5">
              <span className="text-[11px] font-mono font-bold text-[#20D9B7] uppercase tracking-wider flex items-center gap-1.5">
                <span className="w-4 h-4 rounded-full bg-[#20D9B7]/20 flex items-center justify-center text-[10px] text-[#20D9B7]">3</span>
                Supporting Evidence & Documentation
              </span>
              <ul className="ml-5 space-y-1.5 text-xs text-slate-300">
                {activeQuery.supportingEvidence.map((ev, idx) => (
                  <li key={idx} className="flex items-start gap-2 bg-[#101827]/60 p-2.5 rounded-lg border border-[#1E293B]/60">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#20D9B7] shrink-0 mt-0.5" />
                    <span className="leading-normal">
                      <InlineRichText text={ev} />
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            {/* 4. Recommended Action */}
            <div className="space-y-1.5">
              <span className="text-[11px] font-mono font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
                <span className="w-4 h-4 rounded-full bg-emerald-500/20 flex items-center justify-center text-[10px] text-emerald-400">4</span>
                Recommended Action
              </span>
              <div className="p-3.5 rounded-xl bg-[#0B1220] border border-white/30 ml-5 text-xs text-slate-200 leading-relaxed">
                {activeQuery.recommendedAction}
              </div>
            </div>

            {/* 5. Potential Prevention Opportunity */}
            <div className="space-y-1.5">
              <span className="text-[11px] font-mono font-bold text-sky-400 uppercase tracking-wider flex items-center gap-1.5">
                <span className="w-4 h-4 rounded-full bg-sky-500/20 flex items-center justify-center text-[10px] text-sky-400">5</span>
                Potential Prevention Opportunity
              </span>
              <div className="p-3.5 rounded-xl bg-[#101827] border border-[#1E293B] ml-5 text-xs text-slate-300 leading-relaxed">
                {activeQuery.preventionOpportunity}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="pt-4 border-t border-[#1E293B] flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="text-xs font-mono text-[#A7B4C7]">
                Identified Yield:{" "}
                <span className="text-[#20D9B7] font-bold text-sm">
                  {activeQuery.impact}
                </span>
              </div>

              <StatefulButton
                onClick={() => {
                  setShowAppeal(true);
                }}
              >
                Synthesize Appeal Packet
              </StatefulButton>
            </div>

            {/* Generated Appeal Viewer */}
            {showAppeal && activeQuery.appealSample && (
              <div className="mt-6 pt-6 border-t border-[#1E293B] animate-in fade-in duration-300 space-y-3">
                <div className="flex items-center justify-between text-xs font-mono text-[#A7B4C7]">
                  <span className="text-white font-bold flex items-center gap-1.5">
                    <FileText className="w-4 h-4 text-[#20D9B7]" />
                    Payer-Specific Appeal Draft
                  </span>
                  <button
                    type="button"
                    onClick={handleCopyAppeal}
                    className="flex items-center gap-1 text-[#20D9B7] hover:underline"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    {copied ? "Copied!" : "Copy Letter Text"}
                  </button>
                </div>

                <div className="bg-[#101827] p-4 rounded-xl border border-[#1E293B] text-xs font-mono text-slate-300 whitespace-pre-wrap max-h-72 overflow-y-auto leading-relaxed border-l-4 border-l-white/70">
                  {activeQuery.appealSample}
                </div>
              </div>
            )}
          </motion.div>

          {/* Right Column: Sample 835 Ingestion & Trust Guardrails with Motion */}
          <motion.div
            initial={{ opacity: 0.94, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: "some" }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-4 flex flex-col gap-6"
          >
            {/* EDI Remit Intake Card */}
            <div className="rounded-2xl border border-[#1E293B] bg-[#070B13] p-5 shadow-2xl">
              <div className="flex items-center justify-between pb-3 mb-3 border-b border-[#1E293B] text-xs font-mono">
                <span className="text-white font-semibold">Test 835 Intake</span>
                <span className="text-[#20D9B7] font-bold">ANSI X12 5010</span>
              </div>

              <FileUpload
                onFileUpload={() => {
                  handleSearch("Analyze this CO-197 denial and identify the authorization failure.");
                }}
              />

              <div className="mt-3.5 p-3 rounded-xl bg-[#101827] border border-[#1E293B] text-[11px] text-[#A7B4C7] leading-relaxed">
                Loads synthetic ANSI X12 835 remittance data with active CARC CO-197 and CO-16 segments for immediate testing.
              </div>
            </div>

            {/* Human in the loop Governance Card */}
            <div className="rounded-2xl border border-[#1E293B] bg-[#070B13] p-5 shadow-2xl space-y-3">
              <div className="flex items-center gap-2 text-xs font-mono text-emerald-400 font-bold uppercase tracking-wider">
                <ShieldCheck className="w-4 h-4" />
                Human-in-the-Loop Gate
              </div>
              <p className="text-xs text-[#A7B4C7] leading-relaxed">
                All AI-generated appeal packages and workflow recommendations require explicit review and authorization by an authorized RCM supervisor before submission or EHR commit.
              </p>
              <div className="pt-2 border-t border-[#1E293B] text-[11px] font-mono text-[#718096]">
                Human Sign-Off Required Before Submission
              </div>
            </div>
          </motion.div>
        </div>

        {/* Standalone renders Future Lab beneath; embedded Workbench mounts it as its own tab */}
        {!embedded && <FuturePreventionLab />}
      </div>
    </section>
  );
}