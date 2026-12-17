"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Sparkles,
  Check,
  Copy,
  AlertTriangle,
  ShieldCheck,
  Wrench,
  TrendingDown,
  FileCheck2,
  Clock,
  Cpu,
  Ban,
  ArrowRight,
  Stethoscope,
  Radio,
} from "lucide-react";
import { FieldIntelligencePanel } from "@/components/denial-knowledge/field-intelligence-panel";

type LabTab = "cms0057" | "ehr_vaccine" | "downcoding" | "cdi_bridge" | "field_intel";

interface FhirOrderScenario {
  id: string;
  label: string;
  cpt: string;
  planType: string;
  urgency: "Expedited (72h Clock)" | "Standard (7-Day Clock)" | "Excluded (Pharmacy / ePA)";
  cmsCovered: boolean;
  crdResult: string;
  dtrChecklist: string[];
  pasPayload: string;
  ruleNote: string;
}

const FHIR_SCENARIOS: FhirOrderScenario[] = [
  {
    id: "mri-ma",
    label: "CPT 72148 · Lumbar MRI (Medicare Advantage · Urgent)",
    cpt: "CPT 72148",
    planType: "Medicare Advantage PPO (Impacted Payer)",
    urgency: "Expedited (72h Clock)",
    cmsCovered: true,
    crdResult: "PA_REQUIRED: TRUE · Policy LCD L34220 · 82ms CDS Hooks response",
    dtrChecklist: [
      "ICD-10 M54.16 (Lumbar radiculopathy) auto-pulled from FHIR Condition",
      "6 weeks conservative PT documented in FHIR Observation / CarePlan",
      "Progressive motor weakness red-flag timestamp attached via DTR CQL",
    ],
    pasPayload:
      'POST /fhir/Claim/$submit { "use": "preauthorization", "priority": "stat", "cpt": "72148", "dx": "M54.16", "clockMaxHours": 72 }',
    ruleNote:
      "CMS-0057-F: 72-hour expedited clock + mandatory clinical denial rationale active Jan 1, 2026; FHIR CRD/DTR/PAS API mandatory Jan 1, 2027.",
  },
  {
    id: "tka-qhp",
    label: "CPT 27447 · Total Knee Arthroplasty (ACA QHP · Standard)",
    cpt: "CPT 27447",
    planType: "Federally Facilitated Exchange QHP (Impacted Payer)",
    urgency: "Standard (7-Day Clock)",
    cmsCovered: true,
    crdResult: "PA_REQUIRED: TRUE · Ortho Policy CPB-0660 · 94ms CDS Hooks response",
    dtrChecklist: [
      "Weight-bearing AP/lateral knee X-ray (Kellgren-Lawrence Grade 4) linked",
      "Failed NSAID + intra-articular corticosteroid injection dates extracted",
      "Functional ADL impairment score validated before scheduling lock",
    ],
    pasPayload:
      'POST /fhir/Claim/$submit { "use": "preauthorization", "priority": "normal", "cpt": "27447", "dx": "M17.11", "clockMaxDays": 7 }',
    ruleNote:
      "CY2027 MIPS clinicians must attest to Prior Authorization API usage; DTR eliminates manual portal copy-paste before surgical booking.",
  },
  {
    id: "drug-excl",
    label: "J9271 · Pembrolizumab Oncology Drug (Rule Exclusion Check)",
    cpt: "HCPCS J9271",
    planType: "Medical / Pharmacy Benefit Drug",
    urgency: "Excluded (Pharmacy / ePA)",
    cmsCovered: false,
    crdResult: "CMS-0057-F EXCLUSION · Prescription drugs excluded from medical PA API",
    dtrChecklist: [
      "CMS-0057-F explicitly excludes drugs under both medical & pharmacy benefits",
      "Route automatically to NCPDP SCRIPT ePA / payer specialty portal instead",
      "Verify buy-and-bill vs white-bagging site-of-care & JW/JZ waste modifier",
    ],
    pasPayload:
      'ROUTE -> NCPDP_EPA_CHANNEL { "hcpcs": "J9271", "cms0057Applies": false, "modifierGuard": "JW/JZ", "siteCheck": "Outpatient_Infusion" }',
    ruleNote:
      "High-authority RCM nuance: knowing drugs are excluded from CMS-0057-F prevents broken oncology/infusion automation builds.",
  },
];

interface EhrVaccinePattern {
  id: string;
  cluster: string;
  carc: string;
  repeatCount: string;
  quarterlySavings: string;
  moduleByEhr: Record<string, string>;
  triggerLogic: string;
  hardStopAction: string;
  owner: string;
}

const EHR_VACCINES: EhrVaccinePattern[] = [
  {
    id: "co197",
    cluster: "CO-197 · 14 Outpatient Imaging Denials (Last 30 Days)",
    carc: "CO-197",
    repeatCount: "14 Repeats · Clinic B Radiology",
    quarterlySavings: "$194,200 / quarter protected",
    moduleByEhr: {
      Epic: "Epic Cadence Scheduling Hard-Stop + Referral WQ 104",
      "Oracle Health": "Oracle Health Scheduling Order-Auth Alert + Revenue Cycle Hold",
      athenahealth: "athenaCollector Order-Level Auth Rule + Pre-Service Task",
      MEDITECH: "MEDITECH Expanse Scheduling Auth Edit + Financial Clearance Queue",
    },
    triggerLogic:
      "IF CPT IN (72148, 73721, 70553) AND Payer IN (UHC, Aetna, Humana MA) AND (DOS - BookDate < 72h OR AuthNumber IS NULL)",
    hardStopAction:
      "Block appointment finalization -> fire real-time FHIR CRD / 278 request -> route stat clinical packet to Prior Auth queue with 48h escalation SLA.",
    owner: "Patient Access & Prior Auth Supervisor",
  },
  {
    id: "co27",
    cluster: "CO-27 · 22 Terminated Coverage Denials (Last 30 Days)",
    carc: "CO-27",
    repeatCount: "22 Repeats · Multi-Specialty Intake",
    quarterlySavings: "$86,400 / quarter protected",
    moduleByEhr: {
      Epic: "Epic Grand Central / RTE 270 Batch Daemon (T-48h & DOS Morning)",
      "Oracle Health": "Oracle Health Eligibility Engine Automated 270/271 Sweep",
      athenahealth: "athenaCollector Nightly Eligibility Sweep + Check-In Hard-Stop",
      MEDITECH: "MEDITECH Registration Real-Time 270/271 Verification Rule",
    },
    triggerLogic:
      "IF ScheduledDOS BETWEEN (Today, Today + 2d) AND Last_271_Check > 24h OR CoverageTermDate < DOS",
    hardStopAction:
      "Flag chart RED at front desk check-in -> trigger automated Patient Portal coverage update prompt + secondary/COBRA discovery before encounter.",
    owner: "Front-End Registration & Eligibility Lead",
  },
  {
    id: "co97",
    cluster: "CO-97 · 19 E&M + Same-Day Procedure Bundling Denials",
    carc: "CO-97",
    repeatCount: "19 Repeats · Derm & Ortho Clinics",
    quarterlySavings: "$62,800 / quarter protected",
    moduleByEhr: {
      Epic: "Epic Resolute Claim Edit Workqueue (Pre-837P Scrubber Rule)",
      "Oracle Health": "Oracle Health Claim Scrubber NCCI PTP Modifier Edit",
      athenahealth: "athenaCollector Pre-Submission Claim Hold Rule #NCCI-25",
      MEDITECH: "MEDITECH B/AR Pre-Bill Claim Check NCCI Modifier Table",
    },
    triggerLogic:
      "IF ClaimLines CONTAINS (99213..99215) AND ClaimLines CONTAINS (11102, 20610, 17000) AND Modifier25 NOT PRESENT",
    hardStopAction:
      "Hold claim in pre-clearinghouse Gate 3 -> run automated MDM distinct-service note check -> prompt certified coder for Modifier 25 verification before release.",
    owner: "Coding Integrity & Pre-Bill Audit Lead",
  },
];

interface DowncodeCase {
  id: string;
  tag: string;
  payer: string;
  billedLine: string;
  remittedLine: string;
  contractAllowable: number;
  paidAmount: number;
  leakPerClaim: number;
  annualClinicLeak: string;
  trapMechanism: string;
  counterAction: string;
  letterSnippet: string;
}

const DOWNCODE_CASES: DowncodeCase[] = [
  {
    id: "em-99214",
    tag: "Silent E&M Downcode (99214 → 99213)",
    payer: "UnitedHealthcare Commercial · Auto-Downcode Bot",
    billedLine: "SV1*HC:99214*285.00 (Moderate MDM · Rx Drug Management)",
    remittedLine: "SVC*HC:99213*285.00*138.00 · CLP02=1 (Marked Paid!)",
    contractAllowable: 215,
    paidAmount: 138,
    leakPerClaim: 77,
    annualClinicLeak: "$142,450 / yr across 1,850 visits",
    trapMechanism:
      "Payer AI silently cross-walks 99214 down to 99213 based on primary ICD-10 alone without reviewing chart MDM — posting CLP02=1 ('Paid') so standard denial queues never catch it.",
    counterAction:
      "Intercept SVC01 != SV101 mismatch during 835 ingestion before auto-posting; auto-generate AMA 2023+ MDM Level-4 Reconsideration citing 2+ chronic illnesses + prescription management.",
    letterSnippet:
      "RE: Unilateral E&M Downcoding Reconsideration — CPT 99214 Remitted as 99213\nPer AMA CPT Evaluation & Management guidelines, the encounter documents Moderate Medical Decision Making (2 stable chronic conditions + prescription drug management). Unilateral algorithmic downcoding without clinical record review violates ERISA 29 CFR § 2560.503-1. Requesting prompt payment adjustment of $77.00 to contracted CPT 99214 allowable ($215.00).",
  },
  {
    id: "co45-underpay",
    tag: "Silent CO-45 Contractual Underpayment (CPT 29881)",
    payer: "Regional Commercial PPO · Outdated Fee Schedule Load",
    billedLine: "SV1*HC:29881*4200.00 (Knee Arthroscopy Meniscectomy)",
    remittedLine: "CAS*CO*45*2160.00 · CLP04=2040.00 (Auto-Posted as Contractual)",
    contractAllowable: 2480,
    paidAmount: 2040,
    leakPerClaim: 440,
    annualClinicLeak: "$211,200 / yr across ASC ortho volume",
    trapMechanism:
      "Payer paid 2024 legacy Medicare percentage instead of active 2026 contracted ASC carve-out rate — burying a $440 underpayment inside a routine CO-45 adjustment.",
    counterAction:
      "Cross-check every CLP04 + PR balance against loaded payer contract fee schedule before posting CO-45 write-offs; route variance >$25 to Payer Contract Recovery queue.",
    letterSnippet:
      "RE: Contract Fee Schedule Underpayment Dispute — CPT 29881 (Variance: $440.00)\nUnder Section 4.2 of the active 2026 Participating Provider Agreement (ASC Orthopedic Carve-Out Exhibit B), contracted allowable for CPT 29881 is $2,480.00. Remittance CLP04 reflects $2,040.00 with an erroneous CO-45 adjustment of $2,160.00. Please reprocess and remit the $440.00 contractual balance within 30 days.",
  },
  {
    id: "ed-99285",
    tag: "ED Level 5 Algorithmic Downcode (99285 → 99284)",
    payer: "Medicare Advantage / Commercial ED Prudent Layperson Audit",
    billedLine: "SV1*HC:99285*1120.00 (Acute Chest Pain + Troponin + EKG)",
    remittedLine: "SVC*HC:99284*1120.00*390.00 · Downcoded by Final Dx R07.9",
    contractAllowable: 645,
    paidAmount: 390,
    leakPerClaim: 255,
    annualClinicLeak: "$318,750 / yr across hospital ED",
    trapMechanism:
      "Automated ED bot scores claim solely on final non-cardiac discharge diagnosis (R07.9) instead of presenting symptoms and high-risk acute coronary workup.",
    counterAction:
      "Flag 99285 -> 99284 downcodes automatically; cite federal Prudent Layperson Standard (ACA § 2719A / 42 CFR § 422.113) + ED triage workup records.",
    letterSnippet:
      "RE: Prudent Layperson Emergency Downcoding Appeal — CPT 99285\nPatient presented with acute substernal chest pain requiring emergent serial troponins, 12-lead EKG, and parenteral stabilization. Under the Federal Prudent Layperson Standard (ACA § 2719A; 42 CFR § 422.113), emergency severity is determined by presenting symptoms and workup intensity—not retrospective discharge diagnosis. Requesting full CPT 99285 reimbursement (+$255.00).",
  },
];

interface CdiScenario {
  id: string;
  label: string;
  lcdRef: string;
  rawRiskPct: number;
  curedPassPct: number;
  rawNote: string;
  missingElements: string[];
  enrichedNote: string;
  addedProof: string[];
  nonLeadingQuery: string;
}

const CDI_SCENARIOS: CdiScenario[] = [
  {
    id: "cdi-mri",
    label: "CPT 72148 · Lumbar Spine MRI (LCD L34220)",
    lcdRef: "Medicare MAC LCD L34220 · Lumbar Imaging",
    rawRiskPct: 88,
    curedPassPct: 96,
    rawNote:
      "Patient returns with ongoing lower back pain. Exam uncomfortable. Ordering MRI lumbar spine to evaluate etiology. Follow up after scan.",
    missingElements: [
      "Missing specific ICD-10 laterality / radiculopathy (M54.5 alone triggers CO-50)",
      "No documented duration of failed conservative therapy (>= 6 weeks PT / NSAIDs)",
      "No neurological exam findings (straight-leg raise, reflex/sensory deficit)",
    ],
    enrichedNote:
      "62yo patient with 8 weeks of progressive right-sided lumbar radiculopathy (ICD-10 M54.16) radiating to L5 dermatome, unresponsive to 6 weeks supervised physical therapy and oral meloxicam. Positive right straight-leg raise at 40° with 4/5 EHL weakness. Ordering MRI lumbar spine w/o contrast (CPT 72148) to evaluate nerve root compression for surgical referral.",
    addedProof: [
      "Exact LCD-covered ICD-10 M54.16 with dermatomal specificity",
      "Documented 6-week failed conservative PT + pharmacotherapy timeline",
      "Objective motor deficit (4/5 EHL) + positive SLR supporting medical necessity",
    ],
    nonLeadingQuery:
      "CDI Query (ACDIS/AHIMA Compliant — Non-Leading):\nDr. [Name], for the ordered Lumbar Spine MRI (CPT 72148), the progress note documents 'ongoing lower back pain.' To ensure accurate clinical coding and medical necessity alignment, could you please clarify if applicable: (1) duration and response to any prior conservative therapy (PT/medications), (2) presence or absence of radicular symptoms or neurologic deficits on exam, and (3) exact anatomical specificity/laterality? Please respond based on your clinical judgment.",
  },
  {
    id: "cdi-em",
    label: "CPT 99214 + Mod 25 · Complex Office Visit w/ Joint Injection",
    lcdRef: "CMS NCCI Policy Manual Ch. 1 · Modifier 25 Distinct E&M",
    rawRiskPct: 82,
    curedPassPct: 95,
    rawNote:
      "Follow up knee pain. Performed right knee steroid injection today under sterile prep. Patient tolerated well. RTC 6 weeks.",
    missingElements: [
      "No separate, identifiable E&M evaluation distinct from routine pre-injection check",
      "No independent chronic condition management or diagnostic workup documented",
      "High risk of CO-97 / CO-50 bundling write-off even if Modifier 25 is appended",
    ],
    enrichedNote:
      "Established visit for (1) worsening Type 2 diabetes (E11.65, A1c 8.4%) — reviewed continuous glucose log, titrated basal insulin +4u, ordered CMP; and (2) separate evaluation of acute right knee osteoarthritis flare (M17.11) with new effusion. After distinct diagnostic assessment and risk discussion, proceeded with separate right knee intra-articular triamcinolone injection (CPT 20610).",
    addedProof: [
      "Separately identifiable Moderate-MDM evaluation (uncontrolled T2DM + Rx titration)",
      "Clear clinical separation between cognitive E&M work and procedural injection",
      "Supports audit-proof Modifier 25 on CPT 99214 alongside CPT 20610",
    ],
    nonLeadingQuery:
      "CDI Query (ACDIS/AHIMA Compliant — Non-Leading):\nDr. [Name], today's encounter includes both CPT 99214 and knee injection CPT 20610. The documentation currently focuses on the procedure itself. If a significant, separately identifiable evaluation and management service was also performed (e.g., management of separate chronic conditions, medication titration, or diagnostic review beyond routine pre-procedure prep), could you please add an addendum specifying the distinct clinical assessment?",
  },
];

export function FuturePreventionLab({ embedded = false }: { embedded?: boolean } = {}) {
  const [activeTab, setActiveTab] = useState<LabTab>("cms0057");

  // Module 1: CMS-0057-F State
  const [fhirScenarioIdx, setFhirScenarioIdx] = useState(0);
  const [elapsedHours, setElapsedHours] = useState<24 | 76 | 216>(76);
  const [vagueRationale, setVagueRationale] = useState(true);

  // Module 2: EHR Fix Ticket State
  const [vaccineIdx, setVaccineIdx] = useState(0);
  const [selectedEhr, setSelectedEhr] = useState<"Epic" | "Oracle Health" | "athenahealth" | "MEDITECH">("Epic");

  // Module 3: Downcoding Sentinel State
  const [downcodeIdx, setDowncodeIdx] = useState(0);

  // Module 4: CDI Vaccine State
  const [cdiIdx, setCdiIdx] = useState(0);
  const [cdiMode, setCdiMode] = useState<"raw" | "enriched">("raw");

  // Copy feedback
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const handleCopy = (key: string, text: string) => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
    setCopiedKey(key);
    window.setTimeout(() => setCopiedKey(null), 1800);
  };

  const fhirScenario = FHIR_SCENARIOS[fhirScenarioIdx];
  const maxAllowedHours = fhirScenario.urgency.startsWith("Expedited") ? 72 : 168;
  const isClockBreach = fhirScenario.cmsCovered && elapsedHours > maxAllowedHours;
  const isCmsViolation = fhirScenario.cmsCovered && (isClockBreach || vagueRationale);

  const cmsEscalationText = `CMS-0057-F FEDERAL PRIOR AUTHORIZATION COMPLIANCE NOTICE\nService: ${fhirScenario.cpt} (${fhirScenario.planType})\nDecision Track: ${fhirScenario.urgency} | Elapsed Time: ${elapsedHours} hours\nViolation Detected: ${
    isClockBreach ? `Exceeded federal ${maxAllowedHours}h decision clock.` : ""
  } ${
    vagueRationale
      ? "Adverse determination omitted specific clinical denial rationale mandated effective Jan 1, 2026 under CMS-0057-F (42 CFR § 422.568 / 45 CFR § 156.223)."
      : ""
  }\nRequested Remedy: Immediate clinical determination + itemized policy citation within 24 hours; preserving CMS regional office complaint record.`;

  const vaccine = EHR_VACCINES[vaccineIdx];
  const ehrTicketText = `UPSTREAM EHR PREVENTIVE BUILD TICKET [${vaccine.carc}]\nTarget EHR: ${selectedEhr}\nModule: ${vaccine.moduleByEhr[selectedEhr]}\nTrigger Pattern: ${vaccine.repeatCount}\nRule Logic: ${vaccine.triggerLogic}\nHard-Stop Action: ${vaccine.hardStopAction}\nOperational Owner: ${vaccine.owner}\nProjected Protection: ${vaccine.quarterlySavings}`;

  const downcode = DOWNCODE_CASES[downcodeIdx];
  const cdi = CDI_SCENARIOS[cdiIdx];

  return (
    <div
      className={
        embedded
          ? "rounded-2xl border border-[#1E293B] bg-[#070B13] overflow-hidden"
          : "mt-10 rounded-3xl border border-[#34E8B8]/30 bg-[#070B13] shadow-[0_20px_70px_rgba(0,0,0,0.65)] overflow-hidden"
      }
    >
      {/* Top 2px Accent */}
      <div className="h-[2px] w-full bg-gradient-to-r from-[#34E8B8]/25 via-[#67E3F9] to-[#F2C97D]/40" />

      {/* Lab Header */}
      <div className="p-5 sm:p-6 border-b border-[#1E293B] bg-gradient-to-r from-[#091224] via-[#0A172B] to-[#081222]">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#F2C97D]/12 border border-[#F2C97D]/35 text-[#F2C97D] text-[11px] font-mono font-semibold uppercase tracking-wider mb-2">
              <Sparkles className="w-3.5 h-3.5" />
              2026–2027 Future Denial Prevention Lab · Regulatory &amp; AI Frontier
            </div>
            <h3 className="text-xl sm:text-2xl font-heading font-medium text-[#F2F6FA] tracking-[-0.01em] leading-[1.24] text-balance">
              Next-Generation Prevention: <span className="text-clinical-gradient">CMS-0057-F, Closed-Loop EHR &amp; Silent Leak Defense</span>
            </h3>
            <p className="text-xs sm:text-sm text-[#94A3B8] mt-2 font-body max-w-[68ch] leading-[1.68] text-pretty">
              Go beyond reactive appeals — test federal 2027 FHIR Prior Auth APIs, generate upstream EHR hard-stop tickets, catch silent E&amp;M downcoding, and cure CO-50 at the physician note.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] shrink-0">
            <span className="px-2.5 py-1 rounded-lg bg-[#0B1220] border border-[#34E8B8]/30 text-[#34E8B8] whitespace-nowrap shrink-0">
              Jan 2027 FHIR Ready
            </span>
            <span className="px-2.5 py-1 rounded-lg bg-[#0B1220] border border-[#1E293B] text-[#94A3B8] whitespace-nowrap shrink-0">
              5 Interactive Modules
            </span>
          </div>
        </div>

        {/* 5 Module Switcher Tabs */}
        <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-2">
          {(
            [
              {
                id: "cms0057",
                title: "1. CMS-0057-F FHIR API",
                sub: "CRD → DTR → PAS + 72h Clock",
                icon: Cpu,
              },
              {
                id: "ehr_vaccine",
                title: "2. Upstream EHR Vaccine",
                sub: "Auto-Generate Hard-Stop Tickets",
                icon: Wrench,
              },
              {
                id: "downcoding",
                title: "3. Downcoding & CO-45",
                sub: "Catch Silent 835 Underpayments",
                icon: TrendingDown,
              },
              {
                id: "cdi_bridge",
                title: "4. Pre-Drop CO-50 CDI",
                sub: "Note Readiness + Ethical Query",
                icon: Stethoscope,
              },
              {
                id: "field_intel",
                title: "5. Frontline Field Intel",
                sub: "8 Payer Traps · 2026 Data",
                icon: Radio,
              },
            ] as const
          ).map((t) => {
            const Icon = t.icon;
            const active = activeTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id)}
                className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                  active
                    ? "bg-[#101C33] border-[#34E8B8]/60 shadow-[0_0_20px_rgba(52,232,184,0.12)]"
                    : "bg-[#070B13]/80 border-[#1E293B] hover:border-[#67E3F9]/40 hover:bg-[#0B1220]"
                }`}
              >
                <div className="flex items-center gap-2 text-xs font-mono font-bold">
                  <Icon className={`w-3.5 h-3.5 shrink-0 ${active ? "text-[#34E8B8]" : "text-[#67E3F9]"}`} />
                  <span className={active ? "text-[#F2F6FA]" : "text-[#CBD5E1]"}>{t.title}</span>
                </div>
                <div className="text-[11px] text-[#94A3B8] mt-1 font-body">{t.sub}</div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Active Module Stage */}
      <div className="p-5 sm:p-6">
        <AnimatePresence mode="wait">
          {/* MODULE 1: CMS-0057-F FHIR CRD -> DTR -> PAS SIMULATOR */}
          {activeTab === "cms0057" && (
            <motion.div
              key="cms0057"
              initial={{ opacity: 0.92, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2 }}
              className="space-y-5"
            >
              {/* Scenario Picker */}
              <div className="flex flex-wrap gap-2">
                {FHIR_SCENARIOS.map((sc, idx) => (
                  <button
                    key={sc.id}
                    type="button"
                    onClick={() => setFhirScenarioIdx(idx)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-mono border transition-all cursor-pointer ${
                      idx === fhirScenarioIdx
                        ? sc.cmsCovered
                          ? "bg-[#34E8B8]/15 border-[#34E8B8]/55 text-[#34E8B8] font-bold"
                          : "bg-[#F2C97D]/15 border-[#F2C97D]/55 text-[#F2C97D] font-bold"
                        : "bg-[#0B1220] border-[#1E293B] text-[#94A3B8] hover:text-[#F2F6FA]"
                    }`}
                  >
                    {sc.label}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                {/* Left: 3-Step Da Vinci FHIR Pipeline */}
                <div className="lg:col-span-7 space-y-3">
                  <div className="p-4 rounded-2xl bg-[#0B1220] border border-[#1E293B] space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-[#1E293B] text-xs font-mono">
                      <span className="text-[#F2F6FA] font-bold">
                        HL7 Da Vinci FHIR Flow · {fhirScenario.cpt}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded border text-[10px] font-bold ${
                          fhirScenario.cmsCovered
                            ? "bg-[#34E8B8]/15 border-[#34E8B8]/40 text-[#34E8B8]"
                            : "bg-[#F2C97D]/15 border-[#F2C97D]/40 text-[#F2C97D]"
                        }`}
                      >
                        {fhirScenario.urgency}
                      </span>
                    </div>

                    {/* Step 1: CRD */}
                    <div className="p-3 rounded-xl bg-[#070B13] border border-[#1E293B] space-y-1">
                      <div className="flex items-center justify-between text-[11px] font-mono">
                        <span className="text-[#67E3F9] font-bold">1. CRD (Coverage Requirements Discovery)</span>
                        <span className="text-[#94A3B8]">Order Entry Hook</span>
                      </div>
                      <p className="text-xs font-mono text-[#E2ECF5]">{fhirScenario.crdResult}</p>
                    </div>

                    {/* Step 2: DTR */}
                    <div className="p-3 rounded-xl bg-[#070B13] border border-[#1E293B] space-y-1.5">
                      <div className="flex items-center justify-between text-[11px] font-mono">
                        <span className="text-[#34E8B8] font-bold">2. DTR (Documentation Templates &amp; Rules)</span>
                        <span className="text-[#94A3B8]">Auto-Populated from EHR</span>
                      </div>
                      <ul className="space-y-1 text-xs text-[#CBD5E1]">
                        {fhirScenario.dtrChecklist.map((item) => (
                          <li key={item} className="flex items-start gap-2">
                            <span className="text-[#34E8B8] mt-0.5">•</span>
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Step 3: PAS */}
                    <div className="p-3 rounded-xl bg-[#070B13] border border-[#1E293B] space-y-1.5">
                      <div className="flex items-center justify-between text-[11px] font-mono">
                        <span className="text-[#B8A8FF] font-bold">3. PAS (Prior Authorization Support API)</span>
                        <span className="text-[#94A3B8]">FHIR R4 JSON</span>
                      </div>
                      <div className="p-2.5 rounded-lg bg-[#050811] border border-[#1E293B] text-[11px] font-mono text-[#67E3F9] overflow-x-auto">
                        {fhirScenario.pasPayload}
                      </div>
                    </div>

                    <div className="text-[11px] font-mono text-[#F2C97D] bg-[#F2C97D]/10 border border-[#F2C97D]/25 px-3 py-2 rounded-lg">
                      {fhirScenario.ruleNote}
                    </div>
                  </div>
                </div>

                {/* Right: Interactive Payer SLA Breach Auditor */}
                <div className="lg:col-span-5 space-y-3">
                  <div className="p-4 rounded-2xl bg-[#0B1220] border border-[#1E293B] space-y-4 h-full flex flex-col justify-between">
                    <div className="space-y-3">
                      <div className="flex items-center gap-2 text-xs font-mono font-bold text-[#F2F6FA] pb-2.5 border-b border-[#1E293B]">
                        <Clock className="w-4 h-4 text-[#67E3F9]" />
                        <span>CMS-0057-F Payer SLA Breach Auditor</span>
                      </div>

                      {!fhirScenario.cmsCovered ? (
                        <div className="p-4 rounded-xl bg-[#F2C97D]/10 border border-[#F2C97D]/35 space-y-2">
                          <div className="flex items-center gap-2 text-xs font-mono font-bold text-[#F2C97D]">
                            <Ban className="w-4 h-4 shrink-0" />
                            <span>PRESCRIPTION DRUG EXCLUSION CAUGHT</span>
                          </div>
                          <p className="text-xs text-[#E2ECF5] leading-relaxed">
                            CMS-0057-F medical Prior Authorization clocks &amp; FHIR PAS APIs strictly exclude prescription drugs (medical or pharmacy benefit). Routing via NCPDP ePA + JW/JZ waste validation prevents invalid federal SLA citations.
                          </p>
                        </div>
                      ) : (
                        <>
                          <div>
                            <span className="text-[11px] font-mono text-[#94A3B8] block mb-1.5">
                              Simulate Payer Turnaround Time:
                            </span>
                            <div className="grid grid-cols-3 gap-1.5">
                              {(
                                [
                                  { hrs: 24, label: "24 Hours" },
                                  { hrs: 76, label: "76 Hours" },
                                  { hrs: 216, label: "9 Days" },
                                ] as const
                              ).map((opt) => (
                                <button
                                  key={opt.hrs}
                                  type="button"
                                  onClick={() => setElapsedHours(opt.hrs)}
                                  className={`py-1.5 rounded-lg text-xs font-mono border cursor-pointer transition-all ${
                                    elapsedHours === opt.hrs
                                      ? "bg-[#67E3F9]/15 border-[#67E3F9]/55 text-[#67E3F9] font-bold"
                                      : "bg-[#070B13] border-[#1E293B] text-[#94A3B8]"
                                  }`}
                                >
                                  {opt.label}
                                </button>
                              ))}
                            </div>
                          </div>

                          <label className="flex items-center gap-2.5 p-2.5 rounded-xl bg-[#070B13] border border-[#1E293B] cursor-pointer text-xs text-[#CBD5E1]">
                            <input
                              type="checkbox"
                              checked={vagueRationale}
                              onChange={(e) => setVagueRationale(e.target.checked)}
                              className="rounded accent-[#34E8B8]"
                            />
                            <span>Payer sent vague denial without clinical rationale</span>
                          </label>

                          <div
                            className={`p-3.5 rounded-xl border space-y-1.5 ${
                              isCmsViolation
                                ? "bg-[#FB7D95]/10 border-[#FB7D95]/40"
                                : "bg-[#34E8B8]/10 border-[#34E8B8]/40"
                            }`}
                          >
                            <div
                              className={`text-xs font-mono font-bold flex items-center gap-1.5 ${
                                isCmsViolation ? "text-[#FB7D95]" : "text-[#34E8B8]"
                              }`}
                            >
                              {isCmsViolation ? (
                                <AlertTriangle className="w-4 h-4 shrink-0" />
                              ) : (
                                <ShieldCheck className="w-4 h-4 shrink-0" />
                              )}
                              <span>
                                {isCmsViolation
                                  ? "FEDERAL SLA VIOLATION DETECTED"
                                  : "WITHIN CMS-0057-F COMPLIANCE"}
                              </span>
                            </div>
                            <p className="text-xs text-[#E2ECF5] leading-relaxed">
                              {isCmsViolation
                                ? `${isClockBreach ? `Elapsed ${elapsedHours}h exceeds ${maxAllowedHours}h statutory limit. ` : ""}${
                                    vagueRationale
                                      ? "Missing specific clinical rationale violates Jan 1, 2026 CMS-0057-F mandate."
                                      : ""
                                  }`
                                : `Payer responded within ${maxAllowedHours}h with codified clinical rationale.`}
                            </p>
                          </div>
                        </>
                      )}
                    </div>

                    {isCmsViolation && (
                      <button
                        type="button"
                        onClick={() => handleCopy("cms", cmsEscalationText)}
                        className="w-full py-2.5 px-4 rounded-xl bg-[#34E8B8] hover:bg-[#6EEFD0] text-[#070B13] font-mono font-bold text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer"
                      >
                        {copiedKey === "cms" ? (
                          <>
                            <Check className="w-3.5 h-3.5" />
                            <span>Copied CMS-0057-F Escalation Notice</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" />
                            <span>Copy CMS-0057-F SLA Escalation Notice</span>
                          </>
                        )}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* MODULE 2: CLOSED-LOOP UPSTREAM EHR VACCINATION */}
          {activeTab === "ehr_vaccine" && (
            <motion.div
              key="ehr_vaccine"
              initial={{ opacity: 0.92, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2 }}
              className="space-y-5"
            >
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                <div className="flex flex-wrap gap-2">
                  {EHR_VACCINES.map((v, idx) => (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => setVaccineIdx(idx)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-mono border cursor-pointer transition-all ${
                        idx === vaccineIdx
                          ? "bg-[#34E8B8]/15 border-[#34E8B8]/55 text-[#34E8B8] font-bold"
                          : "bg-[#0B1220] border-[#1E293B] text-[#94A3B8] hover:text-[#F2F6FA]"
                      }`}
                    >
                      {v.cluster}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-1.5 font-mono text-xs shrink-0">
                  <span className="text-[#94A3B8]">Target EHR:</span>
                  {(["Epic", "Oracle Health", "athenahealth", "MEDITECH"] as const).map((ehr) => (
                    <button
                      key={ehr}
                      type="button"
                      onClick={() => setSelectedEhr(ehr)}
                      className={`px-2.5 py-1 rounded-lg border text-[11px] cursor-pointer transition-all ${
                        selectedEhr === ehr
                          ? "bg-[#67E3F9]/15 border-[#67E3F9]/55 text-[#67E3F9] font-bold"
                          : "bg-[#0B1220] border-[#1E293B] text-[#94A3B8]"
                      }`}
                    >
                      {ehr}
                    </button>
                  ))}
                </div>
              </div>

              <div className="p-5 rounded-2xl bg-[#0B1220] border border-[#1E293B] space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#1E293B]">
                  <div className="flex items-center gap-2 text-xs font-mono">
                    <span className="px-2 py-0.5 rounded bg-[#FB7D95]/15 border border-[#FB7D95]/35 text-[#FB7D95] font-bold">
                      {vaccine.carc} CLUSTER
                    </span>
                    <span className="text-[#F2F6FA] font-semibold">
                      {vaccine.moduleByEhr[selectedEhr]}
                    </span>
                  </div>
                  <span className="text-xs font-mono font-bold text-[#F2C97D] bg-[#F2C97D]/10 border border-[#F2C97D]/30 px-2.5 py-1 rounded-md">
                    {vaccine.quarterlySavings}
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-3.5 rounded-xl bg-[#070B13] border border-[#1E293B] space-y-1.5">
                    <span className="text-[11px] font-mono uppercase text-[#67E3F9] font-bold">
                      Deterministic EHR Trigger Rule
                    </span>
                    <p className="text-xs font-mono text-[#E2ECF5] leading-relaxed">
                      {vaccine.triggerLogic}
                    </p>
                  </div>
                  <div className="p-3.5 rounded-xl bg-[#070B13] border border-[#34E8B8]/30 space-y-1.5">
                    <span className="text-[11px] font-mono uppercase text-[#34E8B8] font-bold">
                      Preventive Hard-Stop Action
                    </span>
                    <p className="text-xs text-[#E2ECF5] leading-relaxed font-body">
                      {vaccine.hardStopAction}
                    </p>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-[#1E293B]">
                  <span className="text-xs font-mono text-[#94A3B8]">
                    Assigned Owner: <strong className="text-[#F2F6FA]">{vaccine.owner}</strong>
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopy("ehr", ehrTicketText)}
                    className="px-4 py-2 rounded-xl bg-[#34E8B8] hover:bg-[#6EEFD0] text-[#070B13] font-mono font-bold text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    {copiedKey === "ehr" ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        <span>Copied {selectedEhr} Build Ticket</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy {selectedEhr} Preventive Build Ticket</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </motion.div>
          )}

          {/* MODULE 3: SILENT DOWNCODING & CO-45 UNDERPAYMENT SENTINEL */}
          {activeTab === "downcoding" && (
            <motion.div
              key="downcoding"
              initial={{ opacity: 0.92, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2 }}
              className="space-y-5"
            >
              <div className="flex flex-wrap gap-2">
                {DOWNCODE_CASES.map((dc, idx) => (
                  <button
                    key={dc.id}
                    type="button"
                    onClick={() => setDowncodeIdx(idx)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-mono border cursor-pointer transition-all ${
                      idx === downcodeIdx
                        ? "bg-[#FB7D95]/15 border-[#FB7D95]/55 text-[#FB7D95] font-bold"
                        : "bg-[#0B1220] border-[#1E293B] text-[#94A3B8] hover:text-[#F2F6FA]"
                    }`}
                  >
                    {dc.tag}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                <div className="lg:col-span-7 p-4 rounded-2xl bg-[#0B1220] border border-[#1E293B] space-y-3.5">
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-[#1E293B] text-xs font-mono">
                    <span className="text-[#F2F6FA] font-bold">{downcode.payer}</span>
                    <span className="text-[#FB7D95] font-bold bg-[#FB7D95]/10 border border-[#FB7D95]/30 px-2.5 py-0.5 rounded">
                      Hidden Leak: -${downcode.leakPerClaim}/claim ({downcode.annualClinicLeak})
                    </span>
                  </div>

                  {/* 837P vs 835 Variance Bar */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs font-mono">
                    <div className="p-3 rounded-xl bg-[#070B13] border border-[#1E293B]">
                      <span className="text-[10px] text-[#94A3B8] uppercase block">Contract Allowable</span>
                      <span className="text-lg font-bold text-[#F2F6FA]">${downcode.contractAllowable}</span>
                    </div>
                    <div className="p-3 rounded-xl bg-[#070B13] border border-[#FB7D95]/30">
                      <span className="text-[10px] text-[#94A3B8] uppercase block">Payer 835 Remit</span>
                      <span className="text-lg font-bold text-[#FB7D95]">${downcode.paidAmount}</span>
                    </div>
                    <div className="p-3 rounded-xl bg-[#070B13] border border-[#34E8B8]/35">
                      <span className="text-[10px] text-[#94A3B8] uppercase block">Recoverable Variance</span>
                      <span className="text-lg font-bold text-[#34E8B8]">+${downcode.leakPerClaim}</span>
                    </div>
                  </div>

                  <div className="p-3 rounded-xl bg-[#070B13] border border-[#1E293B] font-mono text-[11px] space-y-1.5 overflow-x-auto">
                    <div className="text-[#67E3F9]">
                      <span className="text-[#94A3B8]">837P BILLED: </span>
                      {downcode.billedLine}
                    </div>
                    <div className="text-[#FB7D95]">
                      <span className="text-[#94A3B8]">835 PAID AS: </span>
                      {downcode.remittedLine}
                    </div>
                  </div>

                  <div className="space-y-2 text-xs font-body">
                    <p className="text-[#CBD5E1]">
                      <strong className="text-[#F2C97D] font-mono uppercase text-[11px] mr-1.5">
                        Why Teams Miss It:
                      </strong>
                      {downcode.trapMechanism}
                    </p>
                    <p className="text-[#E2ECF5]">
                      <strong className="text-[#34E8B8] font-mono uppercase text-[11px] mr-1.5">
                        DCR Sentinel Action:
                      </strong>
                      {downcode.counterAction}
                    </p>
                  </div>
                </div>

                <div className="lg:col-span-5 p-4 rounded-2xl bg-[#0B1220] border border-[#1E293B] flex flex-col justify-between gap-3">
                  <div className="space-y-2.5">
                    <div className="flex items-center gap-2 text-xs font-mono font-bold text-[#34E8B8] pb-2 border-b border-[#1E293B]">
                      <FileCheck2 className="w-4 h-4" />
                      <span>Auto-Drafted Variance Dispute</span>
                    </div>
                    <div className="p-3.5 rounded-xl bg-[#070B13] border border-[#1E293B] text-xs font-mono text-[#CBD5E1] whitespace-pre-wrap leading-relaxed">
                      {downcode.letterSnippet}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopy("downcode", downcode.letterSnippet)}
                    className="w-full py-2.5 px-4 rounded-xl bg-[#34E8B8] hover:bg-[#6EEFD0] text-[#070B13] font-mono font-bold text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    {copiedKey === "downcode" ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        <span>Copied Variance Appeal Letter</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy Variance Dispute Letter</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </motion.div>
          )}

          {/* MODULE 4: PRE-DROP CO-50 CLINICAL NOTE VACCINE (CDI BRIDGE) */}
          {activeTab === "cdi_bridge" && (
            <motion.div
              key="cdi_bridge"
              initial={{ opacity: 0.92, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2 }}
              className="space-y-5"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex flex-wrap gap-2">
                  {CDI_SCENARIOS.map((sc, idx) => (
                    <button
                      key={sc.id}
                      type="button"
                      onClick={() => setCdiIdx(idx)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-mono border cursor-pointer transition-all ${
                        idx === cdiIdx
                          ? "bg-[#67E3F9]/15 border-[#67E3F9]/55 text-[#67E3F9] font-bold"
                          : "bg-[#0B1220] border-[#1E293B] text-[#94A3B8] hover:text-[#F2F6FA]"
                      }`}
                    >
                      {sc.label}
                    </button>
                  ))}
                </div>

                <div className="inline-flex p-1 rounded-xl bg-[#0B1220] border border-[#1E293B] text-xs font-mono shrink-0">
                  <button
                    type="button"
                    onClick={() => setCdiMode("raw")}
                    className={`px-3 py-1 rounded-lg cursor-pointer transition-all ${
                      cdiMode === "raw"
                        ? "bg-[#FB7D95]/20 text-[#FB7D95] font-bold"
                        : "text-[#94A3B8]"
                    }`}
                  >
                    Raw Note ({cdi.rawRiskPct}% Risk)
                  </button>
                  <button
                    type="button"
                    onClick={() => setCdiMode("enriched")}
                    className={`px-3 py-1 rounded-lg cursor-pointer transition-all ${
                      cdiMode === "enriched"
                        ? "bg-[#34E8B8]/20 text-[#34E8B8] font-bold"
                        : "text-[#94A3B8]"
                    }`}
                  >
                    CDI-Enriched ({cdi.curedPassPct}% Clean)
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                <div className="lg:col-span-7 p-4 rounded-2xl bg-[#0B1220] border border-[#1E293B] space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-[#1E293B] text-xs font-mono">
                    <span className="text-[#94A3B8]">{cdi.lcdRef}</span>
                    <span
                      className={`px-2.5 py-0.5 rounded font-bold border ${
                        cdiMode === "raw"
                          ? "bg-[#FB7D95]/15 border-[#FB7D95]/40 text-[#FB7D95]"
                          : "bg-[#34E8B8]/15 border-[#34E8B8]/40 text-[#34E8B8]"
                      }`}
                    >
                      {cdiMode === "raw"
                        ? `Predicted CO-50 Denial Risk: ${cdi.rawRiskPct}%`
                        : `Pre-Drop Clean-Pass Score: ${cdi.curedPassPct}%`}
                    </span>
                  </div>

                  <div
                    className={`p-4 rounded-xl border text-sm leading-relaxed font-body ${
                      cdiMode === "raw"
                        ? "bg-[#070B13] border-[#FB7D95]/30 text-[#CBD5E1]"
                        : "bg-[#070B13] border-[#34E8B8]/35 text-[#F2F6FA]"
                    }`}
                  >
                    &ldquo;{cdiMode === "raw" ? cdi.rawNote : cdi.enrichedNote}&rdquo;
                  </div>

                  <div className="space-y-1.5">
                    <div
                      className={`text-[11px] font-mono uppercase font-bold ${
                        cdiMode === "raw" ? "text-[#FB7D95]" : "text-[#34E8B8]"
                      }`}
                    >
                      {cdiMode === "raw"
                        ? "Missing LCD / Policy Proof Detected Before Claim Drop"
                        : "Clinical Specificity Verified Against Payer LCD Policy"}
                    </div>
                    <ul className="space-y-1.5 text-xs text-[#CBD5E1]">
                      {(cdiMode === "raw" ? cdi.missingElements : cdi.addedProof).map((pt) => (
                        <li key={pt} className="flex items-start gap-2">
                          <ArrowRight
                            className={`w-3.5 h-3.5 shrink-0 mt-0.5 ${
                              cdiMode === "raw" ? "text-[#FB7D95]" : "text-[#34E8B8]"
                            }`}
                          />
                          <span>{pt}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="lg:col-span-5 p-4 rounded-2xl bg-[#0B1220] border border-[#1E293B] flex flex-col justify-between gap-3">
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between text-xs font-mono pb-2 border-b border-[#1E293B]">
                      <span className="text-[#F2C97D] font-bold">Non-Leading Physician CDI Query</span>
                      <span className="text-[10px] text-[#94A3B8]">ACDIS / AHIMA Safe</span>
                    </div>
                    <div className="p-3.5 rounded-xl bg-[#070B13] border border-[#1E293B] text-xs font-mono text-[#CBD5E1] whitespace-pre-wrap leading-relaxed">
                      {cdi.nonLeadingQuery}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopy("cdi", cdi.nonLeadingQuery)}
                    className="w-full py-2.5 px-4 rounded-xl bg-[#34E8B8] hover:bg-[#6EEFD0] text-[#070B13] font-mono font-bold text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    {copiedKey === "cdi" ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        <span>Copied Ethical CDI Query</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy Non-Leading CDI Query</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </motion.div>
          )}

          {/* MODULE 5: FRONTLINE FIELD INTELLIGENCE & 2025-2026 BENCHMARKS */}
          {activeTab === "field_intel" && (
            <motion.div
              key="field_intel"
              initial={{ opacity: 0.92, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2 }}
            >
              <FieldIntelligencePanel />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
