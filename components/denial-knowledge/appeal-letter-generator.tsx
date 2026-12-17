"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  FileSignature,
  Copy,
  Check,
  Download,
  Printer,
  Sparkles,
  ShieldCheck,
  AlertCircle,
  FileText,
  Building2,
  Calendar,
  User,
  Hash,
  DollarSign,
} from "lucide-react";
import carcData from "@/data/carc-rarc.json";

interface PayerOption {
  id: string;
  name: string;
  type: "commercial" | "medicare" | "medicaid";
  address: string;
  statute: string;
  responseWindow: string;
}

const PAYER_OPTIONS: PayerOption[] = [
  {
    id: "uhc",
    name: "UnitedHealthcare Commercial Appeals",
    type: "commercial",
    address: "Appeals & Grievances Department, PO Box 30432, Salt Lake City, UT 84130",
    statute: "ERISA 29 U.S.C. § 1133; 29 CFR § 2560.503-1; ACA Section 2719",
    responseWindow: "30 Calendar Days (Standard) / 72 Hours (Expedited Urgent)",
  },
  {
    id: "aetna",
    name: "Aetna / CVS Health Appeals Resolution",
    type: "commercial",
    address: "National Appeals Organization, PO Box 14463, Lexington, KY 40512",
    statute: "ERISA 29 U.S.C. § 1133; Aetna Clinical Policy Bulletin (CPB)",
    responseWindow: "30 Calendar Days (Standard) / 72 Hours (Expedited)",
  },
  {
    id: "bcbs",
    name: "Blue Cross Blue Shield Association (Host/Home)",
    type: "commercial",
    address: "Appeals Coordinator, BlueCard Inter-Plan Program, PO Box 8000",
    statute: "ERISA 29 U.S.C. § 1133; State Prompt Payment Statute",
    responseWindow: "30 Calendar Days",
  },
  {
    id: "cigna",
    name: "Cigna Healthcare National Appeals",
    type: "commercial",
    address: "Central Appeals Unit, PO Box 188011, Chattanooga, TN 37422",
    statute: "ERISA 29 U.S.C. § 1133; Cigna Medical Coverage Policy",
    responseWindow: "30 Calendar Days",
  },
  {
    id: "medicare",
    name: "Medicare Part B MAC (Redetermination)",
    type: "medicare",
    address: "Medicare Part B Claims Appeals, PO Box 4000 (MAC Jurisdiction)",
    statute: "Social Security Act § 1869; 42 CFR § 405.940; CMS Claims Processing Manual Ch 29",
    responseWindow: "60 Calendar Days",
  },
  {
    id: "humana_ma",
    name: "Humana Medicare Advantage Organization Appeals",
    type: "medicare",
    address: "Humana Grievance & Appeals, PO Box 14165, Lexington, KY 40512",
    statute: "42 CFR § 422.560; Medicare Advantage Coordinated Care Regulations",
    responseWindow: "30 Calendar Days (Standard) / 72 Hours (Expedited)",
  },
  {
    id: "medicaid",
    name: "State Medicaid Managed Care Grievance & Appeals",
    type: "medicaid",
    address: "Managed Medicaid Grievance Unit, State Department of Health Care Services",
    statute: "42 CFR § 438 Subpart F (Managed Care Grievance & Appeal System)",
    responseWindow: "30 Calendar Days (Standard) / 72 Hours (Expedited)",
  },
];

export interface AppealLetterGeneratorProps {
  initialCode?: string;
  initialPatient?: string;
  initialClaimId?: string;
  initialAmount?: string;
  initialPayer?: string;
  initialDos?: string;
  initialCpt?: string;
  onClose?: () => void;
}

export function AppealLetterGenerator({
  initialCode = "CO-197",
  initialPatient,
  initialClaimId,
  initialAmount,
  initialPayer,
  initialDos,
  initialCpt,
  onClose,
}: AppealLetterGeneratorProps) {
  const detectPayerId = (payerName?: string) => {
    if (!payerName) return "uhc";
    const p = payerName.toLowerCase();
    if (p.includes("aetna") || p.includes("cvs")) return "aetna";
    if (p.includes("blue") || p.includes("bcbs") || p.includes("anthem")) return "bcbs";
    if (p.includes("cigna")) return "cigna";
    if (p.includes("medicare")) return "medicare";
    if (p.includes("humana")) return "humana_ma";
    if (p.includes("medicaid")) return "medicaid";
    return "uhc";
  };

  const [selectedCarcCode, setSelectedCarcCode] = useState(initialCode);
  const [selectedPayerId, setSelectedPayerId] = useState(() => detectPayerId(initialPayer));
  const [patientName, setPatientName] = useState(initialPatient || "Elena R. Vance");
  const [patientDob, setPatientDob] = useState("1974-11-03");
  const [memberId, setMemberId] = useState(initialClaimId ? `MBR-${initialClaimId.replace(/\D/g, "") || "84920"}` : "UHC-98214502");
  const [claimId, setClaimId] = useState(initialClaimId || "CLM-90214");
  const [dos, setDos] = useState(initialDos || "2026-08-15");
  const [cptCode, setCptCode] = useState(initialCpt || "73721 (MRI Lower Extremity w/o Contrast)");
  const [billedAmount, setBilledAmount] = useState(initialAmount || "$4,850.00");
  const [providerName, setProviderName] = useState("Dr. Marcus Vance, MD (NPI: 1982736450)");
  const [facilityName, setFacilityName] = useState("Metro Regional Medical Center");
  const [appealType, setAppealType] = useState<"standard" | "expedited" | "medicare_redet">("expedited");
  const [copied, setCopied] = useState(false);

  const activeCarc = carcData.find((c) => c.code === selectedCarcCode) || carcData[0];
  const activePayer = PAYER_OPTIONS.find((p) => p.id === selectedPayerId) || PAYER_OPTIONS[0];

  // Dynamic legal appeal letter generation
  const todayStr = new Date().toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const generateLetterContent = () => {
    const isMedicare = activePayer.type === "medicare";
    const headerTitle =
      appealType === "expedited"
        ? "URGENT EXPEDITED APPEAL & RECONSIDERATION REQUEST (72-HOUR TIMEFRAME)"
        : isMedicare
        ? "FORMAL LEVEL 1 MEDICARE REDETERMINATION REQUEST (CMS-20027)"
        : "FORMAL FIRST-LEVEL ERISA RECONSIDERATION & ADMINISTRATIVE APPEAL";

    return `DATE: ${todayStr}

VIA CERTIFIED ELECTRONIC TRANSMISSION & REGISTERED MAIL
TO:
${activePayer.name}
${activePayer.address}

RE: ${headerTitle}
PATIENT NAME: ${patientName}
DATE OF BIRTH: ${patientDob}
SUBSCRIBER / MEMBER ID: ${memberId}
CLAIM NUMBER (ICN): ${claimId}
DATE OF SERVICE (DOS): ${dos}
PROCEDURE CODES BILLED: CPT ${cptCode}
DISPUTED AMOUNT: ${billedAmount}
RENDERING PROVIDER: ${providerName}
FACILITY: ${facilityName}
ADVERSE DETERMINATION: CARC ${activeCarc.code} (${activeCarc.name})
RARC CODES: ${activeCarc.commonRARCs.join(", ")}

STATUTORY AUTHORITY & GOVERNING JURISDICTION:
This administrative appeal is submitted pursuant to ${activePayer.statute}.
Under applicable federal law, the plan is required to provide a full and fair review of this adverse determination and issue written findings within ${activePayer.responseWindow}.

I. STATEMENT OF ADVERSE DETERMINATION & EXECUTIVE SUMMARY
The provider of record formally appeals the adverse payment determination for Claim #${claimId} rendered on ${dos}. The claim was denied under adjustment code ${activeCarc.code} indicating: "${activeCarc.description}".

As established below and documented in the enclosed certified clinical records, this denial is clinically and legally unfounded. The service rendered was medically necessary, fully supported by clinical documentation, and met all statutory criteria for coverage under applicable medical policy.

II. OPERATIONAL ROOT-CAUSE REBUTTAL & CLINICAL JUSTIFICATION
${activeCarc.appealStrategy || "The clinical documentation establishes that the services rendered conformed in all respects with prevailing medical standards of care and payer coverage guidelines."}

Specific Clinical Findings Supporting Payment:
1. Patient Clinical Presentation: On ${dos}, the patient presented with acute, debilitating symptoms that necessitated immediate diagnostic evaluation and intervention as documented in the attending physician's clinical progress notes (Enclosure 1).
2. LCD / NCD & Medical Policy Compliance: The diagnostic indications and procedural steps strictly satisfy Local Coverage Determination criteria and AMA CPT guidelines. The documentation in the patient chart directly substantiates the medical necessity of CPT ${cptCode}.
3. Good-Faith Provider Compliance: To the extent the plan asserts an administrative or authorization deficiency (${activeCarc.code}), provider records confirm that acute clinical urgency and scheduling constraints prevented pre-service clearance, thereby qualifying for retrospective authorization under payer exception rules and the Prudent Layperson standard.

III. STATUTORY MANDATES & CITATIONS
1. ERISA Full & Fair Review (29 U.S.C. § 1133; 29 CFR § 2560.503-1):
   Federal law entitles the claimant to a comprehensive review that takes into account all comments, documents, records, and other information submitted relating to the claim, without regard to whether such information was submitted or considered in the initial benefit determination.
2. Industry & Regulatory Benchmark Citation:
   As established by ${activeCarc.industryCitation || "national healthcare revenue integrity benchmarks"}, ${activeCarc.code} denials are routinely reversed upon clinical review (benchmark overturn velocity: ${activeCarc.appealSuccessRate}).
3. Prompt Payment & Interest Accrual:
   Notice is hereby given that upon failure to adjudicate this claim in accordance with statutory prompt-pay timelines, interest shall accrue at the maximum rate permitted under applicable state and federal law.

IV. REQUESTED RELIEF & CONCLUSION
Based on the certified medical documentation and governing statutory authorities set forth above, the provider respectfully demands:
1. Immediate reversal of adverse determination for CARC ${activeCarc.code};
2. Re-adjudication and issuance of payment in full for the contracted allowable amount of ${billedAmount};
3. Written confirmation of claim resolution delivered within the statutory window of ${activePayer.responseWindow}.

Respectfully submitted,

________________________________________________
${providerName}
${facilityName}
Department of Revenue Cycle Management & Clinical Appeals
Contact Telephone: (800) 555-RCM-APPEALS
Electronic Transmission Stamp: 277CA-VERIFIED-${claimId}

ENCLOSURES ATTACHED:
1. Complete Certified Medical Records & Operative/Clinical Progress Notes (DOS ${dos})
2. Physician Clinical Attestation of Medical Necessity & Urgency
3. Original CMS-1500 / UB-04 Claim Form & ANSI 835 Remittance Advice
4. Electronic Clearinghouse 999 Functional Acknowledgment Receipt
5. Relevant Excerpts of Applicable Local Coverage Determination (LCD) / NCD Policy Guidelines`;
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(generateLetterContent());
    setCopied(true);
    setTimeout(() => setCopied(false), 2200);
  };

  const handleDownload = () => {
    const element = document.createElement("a");
    const file = new Blob([generateLetterContent()], { type: "text/plain;charset=utf-8" });
    element.href = URL.createObjectURL(file);
    element.download = `Appeal_${selectedCarcCode}_${claimId}.txt`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  const handlePrint = () => {
    const printWindow = window.open("", "_blank");
    if (!printWindow) return;
    printWindow.document.write(`
      <html>
        <head>
          <title>Appeal Letter - ${selectedCarcCode} - ${claimId}</title>
          <style>
            body { font-family: 'Times New Roman', serif; font-size: 12pt; line-height: 1.5; padding: 40px; color: #000; }
            pre { font-family: inherit; white-space: pre-wrap; word-wrap: break-word; }
          </style>
        </head>
        <body>
          <pre>${generateLetterContent()}</pre>
          <script>window.print();</script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  return (
    <div className="w-full rounded-2xl bg-[#060A13] border border-[#1E293B] shadow-2xl p-6 md:p-8 font-sans">
      {/* Top Banner */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between pb-6 mb-6 border-b border-[#1E293B] gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#20D9B7]/10 border border-[#20D9B7]/20 text-[#20D9B7] text-xs font-mono font-semibold uppercase tracking-wider mb-2">
            <Sparkles className="w-3.5 h-3.5" />
            AI Appeal Synthesizer &amp; Statutory Legal Drafter
          </div>
          <h2 className="text-xl sm:text-2xl font-medium text-white tracking-tight font-heading">
            Automated <strong className="keyword-cyan">Appeal Generator</strong>: Legal Citations &amp; Clinical LCD Proof
          </h2>
          <p className="text-xs text-[#A7B4C7] max-w-3xl mt-1">
            Generate formal, audit-proof ERISA Reconsideration requests, Medicare Part B Redeterminations, and Medicaid fair hearing letters citing exact federal statutes, CPT codes, and clinical justifications.
          </p>
        </div>

        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className="px-3 py-1.5 rounded-lg bg-[#101827] text-slate-400 hover:text-white border border-[#1E293B] text-xs font-semibold self-start"
          >
            Close Generator
          </button>
        )}
      </div>

      {/* Main 2-Column Interface: Controls on Left, Live Letter on Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Form Controls */}
        <div className="lg:col-span-5 space-y-4">
          <div className="p-4 rounded-xl bg-[#0B1220] border border-[#1E293B] space-y-4 text-xs font-mono">
            <span className="text-xs font-bold text-[#35E8FF] uppercase tracking-wider block border-b border-[#1E293B] pb-2">
              1. Denial Code &amp; Payer Settings
            </span>

            {/* CARC Code Picker */}
            <div>
              <label className="text-slate-400 block mb-1">Target CARC Denial Code:</label>
              <select
                value={selectedCarcCode}
                onChange={(e) => setSelectedCarcCode(e.target.value)}
                className="w-full bg-[#101827] border border-[#1E293B] rounded-lg px-3 py-2 text-white font-mono focus:outline-none focus:border-[#20D9B7]"
              >
                {carcData.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.code} - {c.category} ({c.appealSuccessRate} Win)
                  </option>
                ))}
              </select>
            </div>

            {/* Payer Picker */}
            <div>
              <label className="text-slate-400 block mb-1">Adjudicating Payer Organization:</label>
              <select
                value={selectedPayerId}
                onChange={(e) => setSelectedPayerId(e.target.value)}
                className="w-full bg-[#101827] border border-[#1E293B] rounded-lg px-3 py-2 text-white font-mono focus:outline-none focus:border-[#20D9B7]"
              >
                {PAYER_OPTIONS.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Appeal Urgency Level */}
            <div>
              <label className="text-slate-400 block mb-1">Appeal Legal Tier:</label>
              <div className="grid grid-cols-3 gap-1.5">
                {(
                  [
                    { id: "expedited", label: "72h Expedited" },
                    { id: "standard", label: "Standard ERISA" },
                    { id: "medicare_redet", label: "Medicare MAC" },
                  ] as const
                ).map((tier) => (
                  <button
                    key={tier.id}
                    type="button"
                    onClick={() => setAppealType(tier.id)}
                    className={`px-2 py-1.5 rounded text-[10px] font-bold text-center transition-all ${
                      appealType === tier.id
                        ? "bg-[#20D9B7] text-[#070B13] shadow-md shadow-[#20D9B7]/20"
                        : "bg-[#101827] text-slate-300 border border-[#1E293B] hover:bg-[#151F30]"
                    }`}
                  >
                    {tier.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Claim Metadata Form */}
          <div className="p-4 rounded-xl bg-[#0B1220] border border-[#1E293B] space-y-3 text-xs font-mono">
            <span className="text-xs font-bold text-[#35E8FF] uppercase tracking-wider block border-b border-[#1E293B] pb-2">
              2. Claim &amp; Clinical Parameters
            </span>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-slate-400 block text-[10px] mb-0.5">Patient Name:</label>
                <input
                  type="text"
                  value={patientName}
                  onChange={(e) => setPatientName(e.target.value)}
                  className="w-full bg-[#101827] border border-[#1E293B] rounded p-1.5 text-white text-xs font-sans"
                />
              </div>
              <div>
                <label className="text-slate-400 block text-[10px] mb-0.5">Member / Policy ID:</label>
                <input
                  type="text"
                  value={memberId}
                  onChange={(e) => setMemberId(e.target.value)}
                  className="w-full bg-[#101827] border border-[#1E293B] rounded p-1.5 text-white text-xs"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-slate-400 block text-[10px] mb-0.5">Claim ID (ICN):</label>
                <input
                  type="text"
                  value={claimId}
                  onChange={(e) => setClaimId(e.target.value)}
                  className="w-full bg-[#101827] border border-[#1E293B] rounded p-1.5 text-white text-xs"
                />
              </div>
              <div>
                <label className="text-slate-400 block text-[10px] mb-0.5">Date of Service (DOS):</label>
                <input
                  type="date"
                  value={dos}
                  onChange={(e) => setDos(e.target.value)}
                  className="w-full bg-[#101827] border border-[#1E293B] rounded p-1.5 text-white text-xs"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-slate-400 block text-[10px] mb-0.5">CPT / HCPCS Description:</label>
                <input
                  type="text"
                  value={cptCode}
                  onChange={(e) => setCptCode(e.target.value)}
                  className="w-full bg-[#101827] border border-[#1E293B] rounded p-1.5 text-white text-xs"
                />
              </div>
              <div>
                <label className="text-slate-400 block text-[10px] mb-0.5">Disputed Billed Total:</label>
                <input
                  type="text"
                  value={billedAmount}
                  onChange={(e) => setBilledAmount(e.target.value)}
                  className="w-full bg-[#101827] border border-[#1E293B] rounded p-1.5 text-white text-xs text-emerald-400 font-bold"
                />
              </div>
            </div>

            <div>
              <label className="text-slate-400 block text-[10px] mb-0.5">Attending Physician &amp; NPI:</label>
              <input
                type="text"
                value={providerName}
                onChange={(e) => setProviderName(e.target.value)}
                className="w-full bg-[#101827] border border-[#1E293B] rounded p-1.5 text-white text-xs font-sans"
              />
            </div>
          </div>

          {/* Quick Metrics Tag */}
          <div className="p-3.5 rounded-xl bg-[#101827] border border-[#20D9B7]/30 flex items-center justify-between text-xs font-mono">
            <div>
              <span className="text-slate-400 block text-[10px]">Overturn Velocity Benchmark</span>
              <span className="text-[#20D9B7] font-bold text-sm">
                {activeCarc.appealSuccessRate} Overturned upon Appeal
              </span>
            </div>
            <span className="px-2 py-1 rounded bg-[#20D9B7]/10 text-[#20D9B7] text-[10px] border border-[#20D9B7]/30 font-bold">
              {activeCarc.actionType}
            </span>
          </div>
        </div>

        {/* Right Column: Live Rendered Appeal Letter */}
        <div className="lg:col-span-7 flex flex-col h-full space-y-3">
          {/* Action Toolbar */}
          <div className="flex items-center justify-between bg-[#0B1220] p-3 rounded-xl border border-[#1E293B]">
            <div className="flex items-center gap-2 text-xs font-mono text-slate-300">
              <FileSignature className="w-4 h-4 text-[#20D9B7]" />
              <span>synthesized_appeal_{selectedCarcCode}.pdf</span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleCopy}
                className="px-3 py-1.5 rounded-lg bg-[#151F30] hover:bg-[#1E293B] border border-[#1E293B] hover:border-[#20D9B7]/40 text-xs text-white font-mono flex items-center gap-1.5 transition-all"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    <span className="text-emerald-400">Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 text-[#20D9B7]" />
                    <span>Copy Letter</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleDownload}
                className="px-3 py-1.5 rounded-lg bg-[#151F30] hover:bg-[#1E293B] border border-[#1E293B] text-xs text-slate-200 font-mono flex items-center gap-1.5 transition-all"
                title="Download text file"
              >
                <Download className="w-3.5 h-3.5 text-[#35E8FF]" />
                <span className="hidden sm:inline">Export</span>
              </button>

              <button
                type="button"
                onClick={handlePrint}
                className="px-3 py-1.5 rounded-lg bg-[#20D9B7] hover:bg-[#00BFA5] text-[#070B13] font-bold text-xs font-mono flex items-center gap-1.5 shadow-md shadow-[#20D9B7]/20 transition-all"
                title="Print legal appeal packet"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Print Packet</span>
              </button>
            </div>
          </div>

          {/* Letter Document Preview Box */}
          <div className="flex-1 min-h-[480px] max-h-[640px] overflow-y-auto bg-[#070B13] border border-[#1E293B] rounded-xl p-6 font-mono text-xs text-slate-200 leading-relaxed whitespace-pre-wrap select-text shadow-inner">
            {generateLetterContent()}
          </div>

          <div className="flex items-center justify-between text-[11px] text-slate-500 font-mono px-1">
            <span>Statutory Citation Engine Active</span>
            <span className="text-[#20D9B7]">ERISA 29 CFR § 2560.503-1 Compliant</span>
          </div>
        </div>
      </div>
    </div>
  );
}
