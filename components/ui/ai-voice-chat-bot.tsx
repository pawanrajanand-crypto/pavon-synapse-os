"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  MessageSquare,
  Mic,
  Volume2,
  Send,
  X,
  Minimize2,
  Sparkles,
  Bot,
  Copy,
  Check,
  Square,
  Activity,
  ArrowRight,
  Layers,
  CheckCircle2,
  GitFork,
  ShieldAlert,
  ShieldCheck,
  Zap,
} from "lucide-react";
import { ClinicalPulseOrb } from "@/components/ui/clinical-pulse-orb";
import { InlineRichText } from "@/components/ui/inline-rich-text";
import {
  type CopilotMemory,
  type SmartCopilotResponse,
} from "@/lib/smart-copilot-engine";
import { scrubFreeTextPhiInBrowser } from "@/lib/phi-safe-harbor-scrubber";

interface DenialCategoryInfo {
  id: string;
  categoryName: string;
  carcCode: string;
  rarcCode: string;
  badge: string;
  color: string;
  accentColor: string;
  preventionRate: string;
  overturnRate: string;
  overturnPercent: number;
  avgDollarsAtRisk: string;
  rootMechanism: string;
  prophylacticAction: string;
  appealCitation: string;
  sampleQuery: string;
}

const DENIAL_CATEGORIES: DenialCategoryInfo[] = [
  {
    id: "auth",
    categoryName: "Prior Authorization & Medical Necessity",
    carcCode: "CARC CO-197",
    rarcCode: "RARC N704 / N657",
    badge: "Clinical Authorization",
    color: "#A78BFA", // Neon Orange
    accentColor: "#F5F5F7",
    preventionRate: "92%",
    overturnRate: "94.2%",
    overturnPercent: 94.2,
    avgDollarsAtRisk: "$8,700 / Claim",
    rootMechanism:
      "Intraoperative add-on CPT 22853 / 22845 executed during emergent clinical escalation without prior authorization scope.",
    prophylacticAction:
      "Commit automated EHR surgical scheduling hard-stop into Epic Cadence; auto-generate Prudent Layperson retro-auth packet.",
    appealCitation:
      "ERISA 29 C.F.R. § 2560.503-1(h) & CMS LCD L34001 intraoperative emergency exception.",
    sampleQuery: "How do I overturn a CARC CO-197 denial for surgical add-on CPT 22853?",
  },
  {
    id: "med-necessity",
    categoryName: "Medical Necessity & LCD Policy Drift",
    carcCode: "CARC CO-50",
    rarcCode: "RARC N115 / M38",
    badge: "Clinical Policy",
    color: "#20D9B7",
    accentColor: "#35E8FF",
    preventionRate: "88%",
    overturnRate: "89.6%",
    overturnPercent: 89.6,
    avgDollarsAtRisk: "$6,800 / Claim",
    rootMechanism:
      "Payer LCD criteria require documented 6-week conservative physical therapy prior to advanced MRI imaging; clinical notes omitted conservative trial dates.",
    prophylacticAction:
      "NLP chart-scraping verifies conservative therapy dates in clinical notes before EDI 837 generation.",
    appealCitation:
      "AAPC Medical Necessity Guideline & Milliman Care Guidelines (MCG) Ambulatory 28th Ed.",
    sampleQuery: "Resolve CO-50 medical necessity denial on Lumbar Spine MRI.",
  },
  {
    id: "missing-info",
    categoryName: "Missing Information & Demographic Fractures",
    carcCode: "CARC CO-16",
    rarcCode: "RARC MA130 / N382",
    badge: "Front-Desk Ingestion",
    color: "#60A5FA", // Neon Orange Variant
    accentColor: "#FFB049",
    preventionRate: "97%",
    overturnRate: "96.4%",
    overturnPercent: 96.4,
    avgDollarsAtRisk: "$1.42M Aggregate",
    rootMechanism:
      "Front-desk patient intake omitted secondary payer subscriber middle initial and Coordination of Benefits (COB) order in EDI Loop 2010BA.",
    prophylacticAction:
      "Automated real-time ANSI 270/271 eligibility scrubber at patient check-in with OCR insurance card parsing.",
    appealCitation:
      "HIPAA ANSI X12 837P Implementation Guide Section 2.3.1 (Loop 2010BA & 2320).",
    sampleQuery: "What is the fastest clinical workflow to resolve CARC CO-16 missing info denials?",
  },
  {
    id: "bundling",
    categoryName: "NCCI Bundling & Columnar Edits",
    carcCode: "CARC CO-97",
    rarcCode: "RARC M15 / N390",
    badge: "Coding & Modifiers",
    color: "#A78BFA",
    accentColor: "#C084FC",
    preventionRate: "91%",
    overturnRate: "91.8%",
    overturnPercent: 91.8,
    avgDollarsAtRisk: "$3,450 / Claim",
    rootMechanism:
      "CMS NCCI PTP columnar edit triggered between primary procedure and fluoroscopy guidance lacking Modifier 59 / XS distinct procedural service qualifier.",
    prophylacticAction:
      "Deterministic NCCI rules engine automatically injects anatomical modifier (XS/59) when separate operative site is documented.",
    appealCitation:
      "CMS National Correct Coding Initiative (NCCI) Policy Manual for Part B Medicare Chapter 1 Section E.",
    sampleQuery: "How does Causal AI fix CO-97 NCCI bundling edits with Modifier 59?",
  },
  {
    id: "timely-filing",
    categoryName: "Timely Filing & Secondary Coordination",
    carcCode: "CARC CO-29",
    rarcCode: "RARC N211 / MA04",
    badge: "Revenue Preservation",
    color: "#FF4500", // Intense Neon Orange-Red
    accentColor: "#FF7300",
    preventionRate: "99%",
    overturnRate: "87.5%",
    overturnPercent: 87.5,
    avgDollarsAtRisk: "$12,400 / Claim",
    rootMechanism:
      "Secondary claim sat in billing review queue for 84 days following primary payer remit, approaching 90-day statutory timely filing window.",
    prophylacticAction:
      "Auto-readjudication pipeline fires ANSI 837 secondary transmission within 4.2 minutes of primary 835 receipt.",
    appealCitation:
      "Texas Insurance Code Art. 21.55 / Prompt Pay Act & CMS Secondary Payer Manual Chapter 3.",
    sampleQuery: "Rescue high-dollar claims approaching CO-29 timely filing deadlines.",
  },
  {
    id: "coordination",
    categoryName: "Coordination of Benefits (COB / MSP)",
    carcCode: "CARC PR-22 / CO-22",
    rarcCode: "RARC N541 / MA112",
    badge: "Payer Alignment",
    color: "#35E8FF",
    accentColor: "#67E8F9",
    preventionRate: "94%",
    overturnRate: "93.1%",
    overturnPercent: 93.1,
    avgDollarsAtRisk: "$5,120 / Claim",
    rootMechanism:
      "Commercial plan denies primary liability stating patient is enrolled in Medicare Part A/B or spouse employer group health plan.",
    prophylacticAction:
      "Real-time Clearinghouse EDI 271 query determines primary coordination hierarchy before service delivery.",
    appealCitation:
      "Medicare Secondary Payer (MSP) Act 42 U.S.C. § 1395y(b) & 42 C.F.R. Part 411.",
    sampleQuery: "How to resolve CARC PR-22 coordination of benefits discrepancy?",
  },
  {
    id: "benefit-exhaust",
    categoryName: "Benefit Exhaustion & Policy Exclusions",
    carcCode: "CARC PR-204",
    rarcCode: "RARC N130 / N56",
    badge: "Patient Responsibility",
    color: "#FF9900", // Vibrant Neon Orange Amber
    accentColor: "#FFB833",
    preventionRate: "85%",
    overturnRate: "82.0%",
    overturnPercent: 82.0,
    avgDollarsAtRisk: "$2,890 / Claim",
    rootMechanism:
      "Physical therapy encounter exceeds annual 30-visit cap; clinical documentation lacks medical exception modifier indicating acute relapse.",
    prophylacticAction:
      "Pre-encounter visit counter tracks cumulative annual utilization across all regional facilities.",
    appealCitation:
      "Patient Protection and Affordable Care Act (PPACA) § 2711 & ERISA § 502(a).",
    sampleQuery: "Explain PR-204 non-covered service challenge strategy.",
  },
  {
    id: "duplicate",
    categoryName: "Duplicate Claims & Service Resubmissions",
    carcCode: "CARC CO-18",
    rarcCode: "RARC N522 / N20",
    badge: "Billing Operations",
    color: "#E11D48", // Rose Red
    accentColor: "#FB7185",
    preventionRate: "98%",
    overturnRate: "90.4%",
    overturnPercent: 90.4,
    avgDollarsAtRisk: "$2,600 / Claim",
    rootMechanism:
      "Automated rebill script triggered within 30-day statutory adjudication window without verifying pending 277 status, or legitimate repeat bilateral procedure omitted Modifier 76.",
    prophylacticAction:
      "Automated deduplication blocker halts rebills while 277 claim status is active; auto-injects Modifier 76 for distinct repeat procedures.",
    appealCitation:
      "CMS Claims Processing Manual Chapter 1 Section 80.3.2.1 & WEDI EDI Deduplication Standard.",
    sampleQuery: "How to resolve CO-18 duplicate claim denial with Modifier 76?",
  },
  {
    id: "credentialing",
    categoryName: "Provider Credentialing & Network Enrollment",
    carcCode: "CARC CO-185",
    rarcCode: "RARC N290 / M52",
    badge: "Payer Contracting",
    color: "#6366F1", // Indigo
    accentColor: "#818CF8",
    preventionRate: "95%",
    overturnRate: "84.2%",
    overturnPercent: 84.2,
    avgDollarsAtRisk: "$11,200 / Claim",
    rootMechanism:
      "Newly onboarded surgeon scheduled and billing prior to CAQH / payer roster effective date; taxonomy code mismatch on UB-04 Box 81.",
    prophylacticAction:
      "Provider credentialing lifecycle sync blocks non-par provider scheduling or routes encounters under valid supervising provider incident-to rules.",
    appealCitation:
      "CAQH ProView Credentialing Standard & CMS 855R Provider Reassignment Regulations.",
    sampleQuery: "Overturn CO-185 provider credentialing denial retroactively.",
  },
  {
    id: "attachments-adr",
    categoryName: "Additional Documentation Requests (ADR) & Attachments",
    carcCode: "CARC CO-252",
    rarcCode: "RARC N29 / N705",
    badge: "Clinical Records",
    color: "#0284C7", // Sky Blue
    accentColor: "#38BDF8",
    preventionRate: "94%",
    overturnRate: "92.0%",
    overturnPercent: 92.0,
    avgDollarsAtRisk: "$13,800 / Claim",
    rootMechanism:
      "High-cost implant invoice and operative report requested via paper mail by payer not matched to 837 claim control number within 30-day ADR window.",
    prophylacticAction:
      "Automated EDI 275 digital attachment pipeline transmits certified operative reports and invoices synchronously with the 837 claim.",
    appealCitation:
      "CMS Targeted Probe and Educate (TPE) Guidelines & WEDI Electronic Health Care Attachments Implementation Guide.",
    sampleQuery: "Automate EDI 275 medical records upload for CO-252 attachment denials.",
  },
  {
    id: "step-therapy-specialty",
    categoryName: "Pharmacy, Specialty Infusion & Step-Therapy",
    carcCode: "CARC CO-272",
    rarcCode: "RARC N563 / N372",
    badge: "Specialty Rx",
    color: "#EC4899", // Pink
    accentColor: "#F472B6",
    preventionRate: "91%",
    overturnRate: "81.5%",
    overturnPercent: 81.5,
    avgDollarsAtRisk: "$36,000 / Claim",
    rootMechanism:
      "Second-line oncology biologic denied under payer fail-first mandate; outside hospital trial of Tier 1 formulary drug not bridged to current EHR chart.",
    prophylacticAction:
      "Cross-institutional medication fill scraping populates step-therapy clinical exception affidavit with documented drug intolerance.",
    appealCitation:
      "ASCO Guidelines on Prior Authorization & Step Therapy Reform / AMA Model Legislation.",
    sampleQuery: "Draft appeal for CO-272 specialty infusion step-therapy exemption.",
  },
  {
    id: "eligibility-termination",
    categoryName: "Front-End Eligibility & Coverage Termination",
    carcCode: "CARC PR-27 / PR-26",
    rarcCode: "RARC N30 / N55",
    badge: "Eligibility & Inactive",
    color: "#06B6D4", // Cyan
    accentColor: "#22D3EE",
    preventionRate: "98%",
    overturnRate: "89.2%",
    overturnPercent: 89.2,
    avgDollarsAtRisk: "$4,200 / Claim",
    rootMechanism:
      "Patient policy terminated prior to service delivery date or coverage shifted to alternate commercial exchange plan without real-time 270/271 front-end verification.",
    prophylacticAction:
      "Automated real-time 270/271 electronic eligibility verification triggered at scheduling, registration, and 24 hours pre-encounter.",
    appealCitation:
      "HIPAA 45 CFR § 162.1202 & State Insurance Code Grace Period Provisions.",
    sampleQuery: "Resolve CARC PR-27 coverage terminated denial with retro-active coverage.",
  },
  {
    id: "underpayment-variance",
    categoryName: "Contractual Variance & Fee Schedule Audit",
    carcCode: "CARC CO-45",
    rarcCode: "RARC N517 / MA45",
    badge: "Contract Recovery",
    color: "#14B8A6", // Teal
    accentColor: "#2DD4BF",
    preventionRate: "96%",
    overturnRate: "68.4%",
    overturnPercent: 68.4,
    avgDollarsAtRisk: "$7,800 / Claim",
    rootMechanism:
      "Payer applied standard commercial fee schedule instead of negotiated carve-out implant rate, resulting in silent contractual write-off.",
    prophylacticAction:
      "Zero-balance expected allowed modeling flags silent contract variances exceeding 2.5% threshold before write-off posting.",
    appealCitation:
      "HFMA Healthcare Revenue Integrity Principles & Managed Care Contract Dispute Mandates.",
    sampleQuery: "Detect and appeal silent CO-45 contract underpayments.",
  },
];

interface ChatMessage {
  id: string;
  sender: "user" | "bot";
  text: string;
  timestamp: string;
  category?: DenialCategoryInfo;
  smartMeta?: Pick<
    SmartCopilotResponse,
    | "intent"
    | "confidencePct"
    | "detectedEntities"
    | "headline"
    | "carcBadge"
    | "specialistOwner"
    | "overturnRateLabel"
    | "overturnPercent"
    | "riskLabel"
    | "rootCauseSummary"
    | "citationSummary"
    | "copyableArtifact"
    | "followUpSuggestions"
  >;
}

interface CustomSpeechRecognitionEvent {
  resultIndex: number;
  results: {
    [index: number]: {
      [index: number]: {
        transcript: string;
      };
      isFinal?: boolean;
    };
  };
}

interface CustomSpeechRecognition {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  start: () => void;
  stop: () => void;
  onstart: (() => void) | null;
  onresult: ((event: CustomSpeechRecognitionEvent) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
}

const INITIAL_MESSAGES: ChatMessage[] = [
  {
    id: "welcome-1",
    sender: "bot",
    text: "Hey — **PavON** here (**Pavan Raj. G**, always **ON** across the bridge). Think of me as your direct line inside Denial Control Room: I stay tuned into Front Desk (`270/271`), Prior Auth (`278`), `837P` scrubbing, `835` remits, and appeals (`100 CARCs · 45 RARCs · 14 PLBs · 16 277CA · 19 Prompt-Pay States`) so zero revenue slips through. What are we clearing right now?",
    timestamp: "Just now",
    category: DENIAL_CATEGORIES[0],
  },
];

const CONSOLE_QUICK_CHIPS = [
  {
    label: "PLB*WO Clawback",
    query: "How do I dispute a contested PLB*WO recoupment clawback?",
  },
  {
    label: "TX Prompt-Pay",
    query: "Calculate Texas prompt-pay interest penalty on $18,000 unpaid 75 days",
  },
  {
    label: "277CA A7:507",
    query: "How do I fix clearinghouse 277CA A7:507 rejection?",
  },
  {
    label: "837P Scrub",
    query: "Scrub sample X12 837P batch across all 6 pre-clearinghouse gates",
  },
  {
    label: "Ortho Playbook",
    query: "Show orthopedic spine surgery denial playbook and CMS-0057-F rules",
  },
] as const;

export function AiVoiceChatBot() {
  const [isConsoleOpen, setIsConsoleOpen] = useState(false);
  const [isBarExpanded, setIsBarExpanded] = useState(false);

  const [activeTab, setActiveTab] = useState<"chat" | "voice" | "categories">("chat");

  const hoverCloseTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const chatInputRef = useRef<HTMLInputElement>(null);

  const openHoverBar = useCallback(() => {
    if (hoverCloseTimerRef.current) {
      clearTimeout(hoverCloseTimerRef.current);
      hoverCloseTimerRef.current = null;
    }
    setIsBarExpanded(true);
  }, []);

  const scheduleCloseBar = useCallback(() => {
    if (hoverCloseTimerRef.current) {
      clearTimeout(hoverCloseTimerRef.current);
    }
    hoverCloseTimerRef.current = setTimeout(() => {
      setIsBarExpanded(false);
    }, 170);
  }, []);

  useEffect(() => {
    return () => {
      if (hoverCloseTimerRef.current) clearTimeout(hoverCloseTimerRef.current);
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    const params = new URLSearchParams(window.location.search);
    const shouldOpen = Boolean(
      params.get("bot") ||
        params.get("chat") ||
        params.get("voice") ||
        params.get("categories")
    );
    const nextTab =
      params.get("voice") === "open"
        ? "voice"
        : params.get("categories") === "open"
          ? "categories"
          : null;
    if (!shouldOpen && !nextTab) return;
    queueMicrotask(() => {
      if (cancelled) return;
      if (shouldOpen) setIsConsoleOpen(true);
      if (nextTab) setActiveTab(nextTab);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const [isMinimized, setIsMinimized] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<DenialCategoryInfo>(
    DENIAL_CATEGORIES[0]
  );

  // Chat State + Multi-Turn Copilot Memory
  const [messages, setMessages] = useState<ChatMessage[]>(INITIAL_MESSAGES);
  const [copilotMemory, setCopilotMemory] = useState<CopilotMemory>({ turns: 0 });
  const copilotMemoryRef = useRef<CopilotMemory>({ turns: 0 });
  const [inputQuery, setInputQuery] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const chatScrollRef = useRef<HTMLDivElement>(null);
  const idCounterRef = useRef(100);

  const resetCopilotMemory = () => {
    const clean: CopilotMemory = { turns: 0 };
    copilotMemoryRef.current = clean;
    setCopilotMemory(clean);
  };

  // Voice State & Zero-PHI Hardware Lock
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [cloudMicLocked, setCloudMicLocked] = useState(false);
  const [voicePhiAlert, setVoicePhiAlert] = useState<string | null>(null);
  const [voiceTranscript, setVoiceTranscript] = useState(
    "Tap to talk live with PavON — ask about CO-197, RARC MA130, NSA IDR, or any payer bottleneck."
  );
  const [voicePersona, setVoicePersona] = useState<"Vance" | "CausalCore">("Vance");
  const recognitionRef = useRef<CustomSpeechRecognition | null>(null);

  // Match query against denial categories
  const matchCategory = useCallback((query: string): DenialCategoryInfo => {
    const q = query.toLowerCase();
    if (q.includes("197") || q.includes("auth") || q.includes("precert") || q.includes("22853")) {
      return DENIAL_CATEGORIES[0];
    }
    if (q.includes("50") || q.includes("57") || q.includes("151") || q.includes("necessity") || q.includes("lcd") || q.includes("mri")) {
      return DENIAL_CATEGORIES[1];
    }
    if (q.includes("16") || q.includes("missing") || q.includes("subscriber") || q.includes("initial")) {
      return DENIAL_CATEGORIES[2];
    }
    if (q.includes("97") || q.includes("59") || q.includes("bundl") || q.includes("ncci") || q.includes("modifier")) {
      return DENIAL_CATEGORIES[3];
    }
    if (q.includes("29") || q.includes("timely") || q.includes("filing") || q.includes("deadline")) {
      return DENIAL_CATEGORIES[4];
    }
    if (q.includes("22") || q.includes("23") || q.includes("cob") || q.includes("coordination") || q.includes("msp") || q.includes("secondary")) {
      return DENIAL_CATEGORIES[5];
    }
    if (q.includes("204") || q.includes("96") || q.includes("exhaust") || q.includes("exclusion") || q.includes("non-covered")) {
      return DENIAL_CATEGORIES[6];
    }
    if (q.includes("18") || q.includes("duplicate") || q.includes("rebill")) {
      return DENIAL_CATEGORIES[7] || DENIAL_CATEGORIES[0];
    }
    if (q.includes("185") || q.includes("206") || q.includes("credential") || q.includes("npi") || q.includes("enrollment")) {
      return DENIAL_CATEGORIES[8] || DENIAL_CATEGORIES[0];
    }
    if (q.includes("252") || q.includes("253") || q.includes("attachment") || q.includes("adr") || q.includes("records")) {
      return DENIAL_CATEGORIES[9] || DENIAL_CATEGORIES[0];
    }
    if (q.includes("272") || q.includes("15") || q.includes("step") || q.includes("biologic") || q.includes("infusion") || q.includes("pharmacy")) {
      return DENIAL_CATEGORIES[10] || DENIAL_CATEGORIES[0];
    }
    if (q.includes("45") || q.includes("contract") || q.includes("underpay") || q.includes("fee schedule")) {
      return DENIAL_CATEGORIES[11] || DENIAL_CATEGORIES[0];
    }
    return DENIAL_CATEGORIES[0];
  }, []);

  const [activeSectionStatus, setActiveSectionStatus] = useState<{
    code: string;
    label: string;
  }>({ code: "SHIELD · ON", label: "PavON Copilot" });

  // Section-reactive Provider Bot guide state via IntersectionObserver
  useEffect(() => {
    if (typeof window === "undefined" || typeof IntersectionObserver === "undefined") {
      return;
    }
    const sectionMap: Record<string, { code: string; label: string }> = {
      hero: { code: "SHIELD · ON", label: "PavON Copilot" },
      "firewall-stage": { code: "G1–G6 · GATE", label: "Firewall Ready" },
      "rcm-cycle": { code: "RCM · CYCLE", label: "5-Stage Map" },
      "payer-intelligence": { code: "278 · AUTH", label: "Clearance Check" },
      platform: { code: "CTL · PLANE", label: "Control Deck" },
      agents: { code: "BOTS · LIVE", label: "Defense Fleet" },
      workspace: { code: "837P · LAB", label: "Open Sandbox" },
      "compare-market": { code: "FIT · BENCH", label: "Market View" },
      roi: { code: "ROI · CALC", label: "Leakage Model" },
      pilot: { code: "30D · PILOT", label: "Audit Ready" },
      pricing: { code: "PLN · TIERS", label: "Compare Plans" },
      security: { code: "PHI · ZERO", label: "Safe Harbor" },
    };

    const elements = Object.keys(sectionMap)
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => Boolean(el));

    if (!elements.length) return;

    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target?.id) {
          const next = sectionMap[visible[0].target.id];
          if (next) setActiveSectionStatus(next);
        }
      },
      { threshold: [0.15, 0.35, 0.6], rootMargin: "-15% 0px -30% 0px" }
    );

    elements.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  // Text-to-Speech Engine
  const speakText = useCallback(
    (text: string) => {
      if (typeof window === "undefined" || !window.speechSynthesis) return;

      window.speechSynthesis.cancel();
      const cleanText = text.replace(/[*#_`]/g, "");
      const utterance = new SpeechSynthesisUtterance(cleanText);

      utterance.rate = 1.05;
      utterance.pitch = voicePersona === "Vance" ? 1.0 : 0.95;

      const voices = window.speechSynthesis.getVoices();
      const naturalVoice = voices.find(
        (v) =>
          v.lang.startsWith("en") &&
          (v.name.includes("Natural") ||
            v.name.includes("Google") ||
            v.name.includes("Samantha") ||
            v.name.includes("Jenny"))
      );
      if (naturalVoice) utterance.voice = naturalVoice;

      utterance.onstart = () => setIsSpeaking(true);
      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = () => setIsSpeaking(false);

      window.speechSynthesis.speak(utterance);
    },
    [voicePersona]
  );

  const stopSpeaking = useCallback(() => {
    if (typeof window !== "undefined" && window.speechSynthesis) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    }
  }, []);

  // Multi-Turn Smart RCM Copilot Synthesizer (lazy-loads reasoning engine on first query)
  const synthesizeDenialIntelligence = useCallback(
    async (
      query: string
    ): Promise<{
      text: string;
      spokenText: string;
      category: DenialCategoryInfo;
      smartMeta: ChatMessage["smartMeta"];
    }> => {
      const { runSmartCopilotTurn } = await import("@/lib/smart-copilot-engine");
      const smart = runSmartCopilotTurn(query, copilotMemoryRef.current);
      copilotMemoryRef.current = smart.updatedMemory;
      setCopilotMemory(smart.updatedMemory);

      const baseCat =
        DENIAL_CATEGORIES.find((c) => c.id === smart.categoryHintId) ||
        matchCategory(query);

      // Build customized display category card reflecting real computed metrics
      const dynamicCat: DenialCategoryInfo = {
        ...baseCat,
        carcCode: smart.carcBadge,
        badge: smart.specialistOwner,
        overturnRate: smart.overturnRateLabel,
        overturnPercent: smart.overturnPercent,
        avgDollarsAtRisk: smart.riskLabel,
        rootMechanism: smart.rootCauseSummary,
        appealCitation: smart.citationSummary,
      };

      return {
        text: smart.text,
        spokenText: smart.spokenText,
        category: dynamicCat,
        smartMeta: {
          intent: smart.intent,
          confidencePct: smart.confidencePct,
          detectedEntities: smart.detectedEntities,
          headline: smart.headline,
          carcBadge: smart.carcBadge,
          specialistOwner: smart.specialistOwner,
          overturnRateLabel: smart.overturnRateLabel,
          overturnPercent: smart.overturnPercent,
          riskLabel: smart.riskLabel,
          rootCauseSummary: smart.rootCauseSummary,
          citationSummary: smart.citationSummary,
          copyableArtifact: smart.copyableArtifact,
          followUpSuggestions: smart.followUpSuggestions,
        },
      };
    },
    [matchCategory]
  );

  // Handle Speech / Voice input
  const handleVoiceCommand = useCallback(
    (spokenText: string) => {
      setVoiceTranscript(spokenText);
      setIsListening(false);

      void synthesizeDenialIntelligence(spokenText).then((intelligence) => {
        setSelectedCategory(intelligence.category);

        idCounterRef.current += 1;
        const uId = `voice-u-${idCounterRef.current}`;
        idCounterRef.current += 1;
        const bId = `voice-b-${idCounterRef.current}`;

        setTimeout(() => {
          speakText(intelligence.spokenText);
          setMessages((prev) => [
            ...prev,
            {
              id: uId,
              sender: "user",
              text: spokenText,
              timestamp: "Voice Input",
            },
            {
              id: bId,
              sender: "bot",
              text: intelligence.text,
              timestamp: "Voice Synthesis",
              category: intelligence.category,
              smartMeta: intelligence.smartMeta,
            },
          ]);
        }, 400);
      });
    },
    [synthesizeDenialIntelligence, speakText]
  );

  const handleVoiceCommandRef = useRef(handleVoiceCommand);
  useEffect(() => {
    handleVoiceCommandRef.current = handleVoiceCommand;
  }, [handleVoiceCommand]);

  // Speech Recognition Setup
  useEffect(() => {
    if (typeof window !== "undefined") {
      const globalWindow = window as unknown as {
        SpeechRecognition?: new () => CustomSpeechRecognition;
        webkitSpeechRecognition?: new () => CustomSpeechRecognition;
      };

      const SpeechRecognitionClass =
        globalWindow.SpeechRecognition || globalWindow.webkitSpeechRecognition;

      if (SpeechRecognitionClass) {
        const recognition = new SpeechRecognitionClass();
        recognition.continuous = false;
        recognition.interimResults = true;
        recognition.lang = "en-US";

        recognition.onstart = () => {
          setIsListening(true);
        };

        recognition.onresult = (event: CustomSpeechRecognitionEvent) => {
          const current = event.resultIndex;
          const rawTranscript = event.results[current][0].transcript;
          const scrubbed = scrubFreeTextPhiInBrowser(rawTranscript);
          if (scrubbed.redactions > 0) {
            // Hard Zero-PHI Voice Auto-Stop: abort mic immediately and drop raw utterance
            try {
              recognition.stop();
            } catch {
              // ignore
            }
            setIsListening(false);
            setVoicePhiAlert(
              "PHI pattern detected in speech — microphone auto-stopped and utterance dropped before processing."
            );
            setVoiceTranscript("[BLOCKED BY ZERO-PHI VOICE LOCK]");
            return;
          }
          setVoicePhiAlert(null);
          setVoiceTranscript(scrubbed.scrubbedText);
          if (event.results[current].isFinal) {
            handleVoiceCommandRef.current(scrubbed.scrubbedText);
          }
        };

        recognition.onerror = () => {
          setIsListening(false);
        };

        recognition.onend = () => {
          setIsListening(false);
        };

        recognitionRef.current = recognition;
      }
    }

    return () => {
      if (typeof window !== "undefined" && window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  // Auto-scroll chat to bottom
  useEffect(() => {
    if (chatScrollRef.current) {
      chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  // Toggle Microphone (respects Zero-PHI Cloud Mic Hard-Lock)
  const toggleListening = () => {
    stopSpeaking();
    if (cloudMicLocked) {
      setVoicePhiAlert("Cloud microphone is hard-locked OFF for HIPAA Safe Harbor mode. Use encrypted text chat.");
      return;
    }
    setVoicePhiAlert(null);
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
    } else {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.start();
          setVoiceTranscript("Listening to your clinical or RCM query...");
        } catch {
          setIsListening(false);
        }
      } else {
        handleVoiceCommand("How do I overturn a CARC CO-197 prior authorization denial?");
      }
    }
  };

  // Send Chat Message (client-side Zero-PHI scrubbed before dispatch)
  const handleSendMessage = (textToSend?: string) => {
    const rawText = (textToSend || inputQuery).trim();
    if (!rawText) return;
    const text = scrubFreeTextPhiInBrowser(rawText).scrubbedText;

    idCounterRef.current += 1;
    const userMsgId = `usr-${idCounterRef.current}`;

    const userMsg: ChatMessage = {
      id: userMsgId,
      sender: "user",
      text,
      timestamp: "Just now",
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputQuery("");
    setIsTyping(true);

    setTimeout(() => {
      void synthesizeDenialIntelligence(text).then((intelligence) => {
        setSelectedCategory(intelligence.category);
        idCounterRef.current += 1;
        const botMsgId = `bot-${idCounterRef.current}`;

        const botMsg: ChatMessage = {
          id: botMsgId,
          sender: "bot",
          text: intelligence.text,
          timestamp: "Just now",
          category: intelligence.category,
          smartMeta: intelligence.smartMeta,
        };

        setMessages((prev) => [...prev, botMsg]);
        setIsTyping(false);
      });
    }, 320);
  };

  const sendRef = useRef(handleSendMessage);
  useEffect(() => {
    sendRef.current = handleSendMessage;
  });

  // Listen for global Cmd+K or UI triggers to open PavON with an optional prompt
  useEffect(() => {
    const onAskPavon = (ev: Event) => {
      const custom = ev as CustomEvent<{ query?: string }>;
      setIsConsoleOpen(true);
      setIsBarExpanded(false);
      setIsMinimized(false);
      setActiveTab("chat");
      if (custom.detail?.query) {
        const q = custom.detail.query;
        setTimeout(() => sendRef.current(q), 80);
      }
    };
    window.addEventListener("dcr:ask-pavon", onAskPavon);
    return () => window.removeEventListener("dcr:ask-pavon", onAskPavon);
  }, []);

  const openConsoleTool = (tab: "chat" | "voice" | "categories", quickPrompt?: string) => {
    if (hoverCloseTimerRef.current) {
      clearTimeout(hoverCloseTimerRef.current);
      hoverCloseTimerRef.current = null;
    }
    setIsBarExpanded(false);
    setIsMinimized(false);
    setActiveTab(tab);
    setIsConsoleOpen(true);
    if (quickPrompt) {
      setTimeout(() => sendRef.current(quickPrompt), 60);
    } else if (tab === "chat") {
      setTimeout(() => chatInputRef.current?.focus(), 140);
    }
  };

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <>
      {/* Fixed Bottom-Right Professional Provider Bot Guide (Reacts Per Section) */}
      <AnimatePresence>
        {!isConsoleOpen && (
          <div
            className="fixed bottom-3 sm:bottom-5 right-3 sm:right-6 flex items-center justify-end select-none pointer-events-none max-w-[calc(100vw-24px)] max-sm:scale-[0.88] max-sm:origin-bottom-right will-change-transform"
            style={{ zIndex: 2147483646, transform: "translateZ(0)", contain: "layout style" }}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.85 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.88 }}
              transition={{ type: "spring", stiffness: 320, damping: 25 }}
              onPointerEnter={(e) => {
                if (e.pointerType !== "touch") openHoverBar();
              }}
              onPointerLeave={(e) => {
                if (e.pointerType !== "touch") scheduleCloseBar();
              }}
              onFocus={openHoverBar}
              data-pavon-bot="true"
              className="pointer-events-auto relative flex items-center gap-2"
              role="region"
              aria-label="pavON Clinical Pulse AI Quick Dock"
            >
              {/* High-Contrast Slide-Out Tool Bar When Hovered / Expanded */}
              <motion.div
                initial={false}
                animate={{
                  width: isBarExpanded ? "auto" : 0,
                  opacity: isBarExpanded ? 1 : 0,
                }}
                transition={{ type: "spring", stiffness: 620, damping: 36, mass: 0.55 }}
                className="overflow-hidden flex items-center shrink-0 relative z-10"
              >
                <div className="flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3 py-2 rounded-full bg-white/95 dark:bg-[#080E1C]/96 border border-slate-900/20 dark:border-white/30 shadow-[0_14px_38px_rgba(15,23,42,0.22)] dark:shadow-[0_16px_42px_rgba(0,0,0,0.78)] whitespace-nowrap">
                  <button
                    type="button"
                    data-no-nested-blur="true"
                    data-liquid-tactile="true"
                    onClick={() => openConsoleTool("chat")}
                    className="apple-gel-press px-2.5 py-1.5 rounded-full bg-slate-900/[0.08] dark:bg-white/[0.12] hover:bg-slate-900/[0.15] dark:hover:bg-white/[0.22] border border-slate-900/20 dark:border-white/25 text-[11px] font-mono font-bold text-slate-950 dark:text-white flex items-center gap-1 cursor-pointer transition-colors"
                    title="Causal Chat Copilot"
                  >
                    <MessageSquare className="w-3.5 h-3.5 relative z-10" />
                    <span className="relative z-10">Chat</span>
                  </button>

                  <button
                    type="button"
                    data-no-nested-blur="true"
                    data-liquid-tactile="true"
                    onClick={() => openConsoleTool("voice")}
                    className="apple-gel-press px-2.5 py-1.5 rounded-full bg-slate-900/[0.08] dark:bg-white/[0.12] hover:bg-slate-900/[0.15] dark:hover:bg-white/[0.22] border border-slate-900/20 dark:border-white/25 text-[11px] font-mono font-bold text-slate-950 dark:text-white flex items-center gap-1 cursor-pointer transition-colors"
                    title="3D Voice HUD"
                  >
                    <Mic className="w-3.5 h-3.5 relative z-10" />
                    <span className="relative z-10">Voice</span>
                  </button>

                  <button
                    type="button"
                    data-no-nested-blur="true"
                    data-liquid-tactile="true"
                    onClick={() => openConsoleTool("categories")}
                    className="apple-gel-press px-2.5 py-1.5 rounded-full bg-slate-900/[0.08] dark:bg-white/[0.12] hover:bg-slate-900/[0.15] dark:hover:bg-white/[0.22] border border-slate-900/20 dark:border-white/25 text-[11px] font-mono font-bold text-slate-950 dark:text-white flex items-center gap-1 cursor-pointer transition-colors"
                    title="13-Category Denial Matrix"
                  >
                    <Layers className="w-3.5 h-3.5 relative z-10" />
                    <span className="relative z-10">Matrix</span>
                  </button>

                  <button
                    type="button"
                    data-no-nested-blur="true"
                    data-liquid-tactile="true"
                    onClick={() => {
                      setIsBarExpanded(false);
                      window.dispatchEvent(new CustomEvent("dcr:open-cmdk"));
                    }}
                    className="apple-gel-press px-2 py-1.5 rounded-full bg-slate-900/[0.08] dark:bg-white/[0.12] hover:bg-slate-900/[0.15] dark:hover:bg-white/[0.22] border border-slate-900/20 dark:border-white/25 text-[11px] font-mono font-extrabold text-slate-950 dark:text-white flex items-center gap-1 cursor-pointer transition-colors"
                    title="Open pavON AI Bridge Command Palette (⌘K)"
                  >
                    <span className="relative z-10">⌘K</span>
                  </button>

                  <button
                    type="button"
                    data-no-nested-blur="true"
                    data-liquid-tactile="true"
                    onClick={() =>
                      openConsoleTool("chat", "Aetna CO-252 attachment denials on CPT 29881")
                    }
                    className="apple-gel-press px-2.5 sm:px-3 py-1.5 rounded-full bg-[#34E8B8] hover:brightness-105 border border-[#34E8B8]/60 text-[11px] font-mono font-bold text-[#050816] flex items-center gap-1 transition-all cursor-pointer"
                    title="Run Instant CO-252 Diagnosis with pavON"
                  >
                    <Sparkles className="w-3 h-3 text-[#050816] relative z-10" />
                    <span className="hidden sm:inline relative z-10">Ask pavON</span>
                    <span className="sm:hidden relative z-10">Ask</span>
                  </button>
                </div>
              </motion.div>

              {/* Option A — Clinical Pulse Orb AI Trigger */}
              <motion.button
                type="button"
                whileHover={{ scale: 1.07, y: -2 }}
                whileTap={{ scale: 0.94 }}
                onClick={() => {
                  const isTouchOnly =
                    typeof window !== "undefined" &&
                    window.matchMedia("(hover: none)").matches;
                  if (isTouchOnly && !isBarExpanded) {
                    openHoverBar();
                  } else {
                    openConsoleTool("chat");
                  }
                }}
                data-pavon-bot="true"
                className="relative z-20 shrink-0 flex flex-col items-center justify-center cursor-pointer bg-transparent border-0 p-0 focus:outline-none"
                title="pavON AI — Hover for Tools · Click for Copilot"
                aria-label="Open pavON AI Assistant"
              >
                <ClinicalPulseOrb
                  paused={isBarExpanded}
                  statusCode={activeSectionStatus.code}
                  statusLabel={activeSectionStatus.label}
                />
              </motion.button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Expandable 3D Futuristic Command Center Modal */}
      <AnimatePresence>
        {isConsoleOpen && (
          <div
            className="fixed bottom-4 sm:bottom-6 right-4 sm:right-7 w-[calc(100vw-32px)] sm:w-[490px] max-w-[530px] pointer-events-none"
            style={{ zIndex: 2147483646 }}
          >
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.94 }}
              transition={{ duration: 0.24, ease: "easeOut" }}
              className={`liquid-glass-regular pointer-events-auto w-full ${
                isMinimized ? "h-auto" : "h-[min(680px,calc(100dvh-28px))]"
              } rounded-2xl border border-[#34E8B8]/35 hover:border-[#34E8B8]/55 shadow-[inset_0_1px_1px_0_rgba(255,255,255,0.18),0_26px_70px_rgba(2,6,23,0.72)] flex flex-col overflow-hidden font-sans select-none transition-[border-color,box-shadow]`}
            >
              {/* Top Telemetry Command Bar (Teal Defense Shield + pavON Wordmark) */}
              <div className="p-3.5 bg-[#060D1C]/96 border-b border-white/10 flex items-center justify-between gap-2 relative">
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-6 top-0 h-[1px] bg-gradient-to-r from-transparent via-[#34E8B8]/70 to-transparent"
                />
                <div className="flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-lg bg-[#0A172D] border border-[#34E8B8]/55 text-[#34E8B8] flex items-center justify-center shrink-0">
                    <ShieldCheck className="w-4 h-4 stroke-[2.2]" />
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="keep-light-ink text-xs font-display font-bold text-white tracking-wide">
                        pav<span className="text-[#34E8B8] font-extrabold">ON</span>
                      </span>
                      <span className="px-1.5 py-0.5 rounded bg-[#34E8B8]/12 text-[#34E8B8] border border-[#34E8B8]/35 text-[9px] font-mono font-bold tabular-nums">
                        {activeSectionStatus.code}
                      </span>
                    </div>
                    <div className="text-[10px] font-mono text-slate-300 flex items-center gap-1.5 mt-0.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#34E8B8]" />
                      Zero-Retention Enclave · Safe Harbor
                    </div>
                  </div>
                </div>

                {/* Window Controls */}
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => {
                      stopSpeaking();
                      setIsConsoleOpen(false);
                      setIsBarExpanded(true);
                    }}
                    className="p-1.5 rounded-lg bg-white/[0.05] border border-white/10 text-slate-300 hover:text-[#C2410C] dark:hover:text-[#FDBA74] hover:border-[#EA580C]/50 transition-colors cursor-pointer"
                    title="Collapse to Hover Bar"
                    aria-label="Collapse to Hover Bar"
                  >
                    <Minimize2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      stopSpeaking();
                      setIsConsoleOpen(false);
                      setIsBarExpanded(false);
                    }}
                    className="p-1.5 rounded-lg bg-white/[0.05] border border-white/10 text-slate-300 hover:text-white hover:bg-[#EA580C] hover:border-[#FDBA74] transition-all cursor-pointer"
                    title="Close PavON"
                    aria-label="Close PavON"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

            {/* 3-Way Mode Switcher Tabs with Dark Citrus Highlighting */}
            <div className="px-3 py-2 bg-[#050A14] border-b border-[#1E293B] flex items-center justify-between gap-2">
              <div className="flex items-center gap-1 p-1 rounded-xl bg-[#091122] border border-[#1E293B] w-full">
                <button
                  type="button"
                  onClick={() => {
                    stopSpeaking();
                    setActiveTab("chat");
                  }}
                  className={`flex-1 py-1.5 px-2 rounded-lg text-xs font-mono font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                    activeTab === "chat"
                      ? "keep-light-ink bg-gradient-to-r from-[#9A3412] via-[#EA580C] to-[#D97706] text-white shadow-[0_0_16px_rgba(234,88,12,0.46)] font-extrabold"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  <span>Causal Chat</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab("voice")}
                  className={`flex-1 py-1.5 px-2 rounded-lg text-xs font-mono font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                    activeTab === "voice"
                      ? "keep-light-ink bg-gradient-to-r from-[#9A3412] via-[#EA580C] to-[#D97706] text-white shadow-[0_0_16px_rgba(234,88,12,0.46)] font-extrabold"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  <Mic className="w-3.5 h-3.5" />
                  <span>3D Voice HUD</span>
                  {isSpeaking && (
                    <span className="w-2 h-2 rounded-full bg-white animate-ping" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    stopSpeaking();
                    setActiveTab("categories");
                  }}
                  className={`flex-1 py-1.5 px-2 rounded-lg text-xs font-mono font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                    activeTab === "categories"
                      ? "keep-light-ink bg-gradient-to-r from-[#9A3412] via-[#EA580C] to-[#D97706] text-white shadow-[0_0_16px_rgba(234,88,12,0.46)] font-extrabold"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  <Layers className="w-3.5 h-3.5" />
                  <span>Denial Matrix</span>
                </button>
              </div>
            </div>

            {/* Body Content based on active tab and minimization */}
            {!isMinimized && (
              <div className="flex-1 flex flex-col overflow-hidden bg-transparent">
                {/* ======================================================== */}
                {/* TAB 1: CAUSAL CHAT WITH ENHANCED GRAPHICAL CARDS */}
                {/* ======================================================== */}
                {activeTab === "chat" && (
                  <div className="flex-1 flex flex-col justify-between overflow-hidden">
                    {/* Active Multi-Turn Memory Bar */}
                    {copilotMemory.turns > 0 && (
                      <div className="px-3.5 py-1.5 bg-[#050A14] border-b border-[#1E293B] flex items-center justify-between gap-2 text-[10px] font-mono">
                        <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none text-slate-300">
                          <span className="text-[#20D9B7] font-bold shrink-0">MEMORY:</span>
                          {copilotMemory.payerName && (
                            <span className="px-1.5 py-0.5 rounded bg-[#0E182B] border border-[#1E293B] text-[#35E8FF] whitespace-nowrap">
                              {copilotMemory.payerName}
                            </span>
                          )}
                          {copilotMemory.carc && (
                            <span className="px-1.5 py-0.5 rounded bg-[#0E182B] border border-[#A78BFA]/40 text-[#F5F5F7] whitespace-nowrap">
                              {copilotMemory.carc}
                            </span>
                          )}
                          {copilotMemory.cpt && (
                            <span className="px-1.5 py-0.5 rounded bg-[#0E182B] border border-[#1E293B] text-emerald-400 whitespace-nowrap">
                              CPT {copilotMemory.cpt}
                            </span>
                          )}
                          {copilotMemory.dollarAmount !== undefined && (
                            <span className="px-1.5 py-0.5 rounded bg-[#0E182B] border border-[#1E293B] text-white whitespace-nowrap">
                              ${copilotMemory.dollarAmount.toLocaleString()}
                            </span>
                          )}
                          {copilotMemory.npi && (
                            <span className="px-1.5 py-0.5 rounded bg-[#0E182B] border border-[#1E293B] text-slate-200 whitespace-nowrap">
                              NPI {copilotMemory.npi}
                            </span>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={resetCopilotMemory}
                          className="text-slate-400 hover:text-rose-400 shrink-0 cursor-pointer underline"
                        >
                          Reset
                        </button>
                      </div>
                    )}

                    {/* Message History Feed */}
                    <div
                      ref={chatScrollRef}
                      className="flex-1 p-3.5 sm:p-4 overflow-y-auto space-y-4 scrollbar-thin scrollbar-thumb-slate-800"
                    >
                      {messages.map((msg) => (
                        <div
                          key={msg.id}
                          className={`flex flex-col ${
                            msg.sender === "user" ? "items-end" : "items-start"
                          }`}
                        >
                          <div className="flex items-center gap-1.5 mb-1 text-[10px] font-mono text-slate-500">
                            {msg.sender === "bot" ? (
                              <>
                                <Bot className="w-3 h-3 text-[#A78BFA]" />
                                <span className="text-[#F5F5F7] font-bold">PavON</span>
                              </>
                            ) : (
                              <span>You</span>
                            )}
                            <span>· {msg.timestamp}</span>
                          </div>

                          <div
                            className={`p-3.5 rounded-2xl max-w-[96%] sm:max-w-[94%] text-xs leading-relaxed ${
                              msg.sender === "user"
                                ? "keep-light-ink bg-gradient-to-r from-[#0284C7] to-[#059669] dark:from-[#1E293B] dark:to-[#152338] text-white border border-cyan-400/40 dark:border-[#35E8FF]/30 rounded-tr-sm shadow-sm"
                                : "bg-[#0A1224] text-slate-200 border border-[#1E293B] rounded-tl-sm shadow-md"
                            }`}
                          >
                            <div className="whitespace-pre-wrap font-sans text-xs">
                              <InlineRichText text={msg.text} />
                            </div>

                            {/* Entity & Reasoning Confidence Bar */}
                            {msg.smartMeta && (
                              <div className="mt-2.5 flex flex-wrap items-center gap-1.5 text-[9px] font-mono">
                                <span className="px-2 py-0.5 rounded bg-emerald-500/15 border border-white/30 text-emerald-400 font-bold">
                                  {msg.smartMeta.confidencePct}% Match · {msg.smartMeta.intent}
                                </span>
                                {msg.smartMeta.detectedEntities.slice(0, 3).map((ent) => (
                                  <span
                                    key={ent}
                                    className="px-2 py-0.5 rounded bg-[#0E182B] border border-[#1E293B] text-[#35E8FF]"
                                  >
                                    {ent}
                                  </span>
                                ))}
                              </div>
                            )}

                            {/* Elevated Graphical Denial Presentation Card */}
                            {msg.category && (
                              <div className="mt-3 p-3.5 rounded-xl bg-[#060A14] border border-[#A78BFA]/30 shadow-[0_0_20px_rgba(167,139,250,0.15)] space-y-3">
                                {/* Top Strip with Neon Overturn Circular Gauge */}
                                <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-[#1E293B]">
                                  <div className="flex items-center gap-2">
                                    <span
                                      className="px-2.5 py-0.5 rounded text-[10px] font-mono font-bold"
                                      style={{
                                        backgroundColor: `${msg.category.color}20`,
                                        color: msg.category.color,
                                        border: `1px solid ${msg.category.color}50`,
                                      }}
                                    >
                                      {msg.category.carcCode} · {msg.category.badge}
                                    </span>
                                  </div>

                                  {/* Graphical Radial Gauge */}
                                  <div className="flex items-center gap-2">
                                    <div className="relative w-8 h-8 flex items-center justify-center">
                                      <svg className="w-8 h-8 -rotate-90" viewBox="0 0 36 36">
                                        <path
                                          className="text-slate-800"
                                          strokeWidth="3.5"
                                          stroke="currentColor"
                                          fill="none"
                                          d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                                        />
                                        <path
                                          stroke={msg.category.color}
                                          strokeDasharray={`${msg.category.overturnPercent}, 100`}
                                          strokeWidth="3.5"
                                          strokeLinecap="round"
                                          fill="none"
                                          d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                                          style={{
                                            filter: `drop-shadow(0 0 4px ${msg.category.color})`,
                                          }}
                                        />
                                      </svg>
                                      <span className="absolute text-[8px] font-mono font-bold text-white">
                                        {Math.round(msg.category.overturnPercent)}%
                                      </span>
                                    </div>
                                    <div className="text-right font-mono">
                                      <div className="text-[10px] font-bold text-emerald-400">
                                        {msg.category.overturnRate}
                                      </div>
                                      <div className="text-[8px] text-slate-500 uppercase">
                                        Overturn Velocity
                                      </div>
                                    </div>
                                  </div>
                                </div>

                                {/* Graphical Sankey Causal Flow Vector with Neon Connectors */}
                                <div>
                                  <div className="text-[9px] font-mono text-slate-400 uppercase tracking-wider mb-1.5 flex items-center justify-between">
                                    <span className="flex items-center gap-1">
                                      <GitFork className="w-2.5 h-2.5 text-[#A78BFA]" />
                                      Causal Vector Pipeline
                                    </span>
                                    <span className="text-[#A78BFA] font-bold">
                                      {msg.category.avgDollarsAtRisk}
                                    </span>
                                  </div>
                                  <div className="grid grid-cols-3 gap-1.5 text-[9px] font-mono text-center">
                                    <div className="p-1.5 rounded-lg bg-[#0E1524] border border-[#1E293B]">
                                      <span className="text-rose-400 block font-bold">01 INTAKE</span>
                                      Registration
                                    </div>
                                    <div className="p-1.5 rounded-lg bg-[#0E1524] border border-[#1E293B]">
                                      <span className="text-[#35E8FF] block font-bold">02 EDI 837</span>
                                      Loop 2010BA
                                    </div>
                                    <div className="p-1.5 rounded-lg bg-white/[0.05] border border-[#A78BFA]/40 shadow-[0_0_10px_rgba(167,139,250,0.2)]">
                                      <span className="text-[#A78BFA] block font-bold">03 OVERTURN</span>
                                      Cash Recovered
                                    </div>
                                  </div>
                                </div>

                                {/* Root Breakdown Narrative with Neon Orange Alert */}
                                <div className="p-2.5 rounded-lg bg-[#0B1220] border border-[#1E293B] text-[11px] font-sans text-slate-300">
                                  <span className="text-[#F5F5F7] font-mono font-bold block mb-0.5 flex items-center gap-1">
                                    <ShieldAlert className="w-3.5 h-3.5 text-[#A78BFA]" />
                                    Systemic Root Origin:
                                  </span>
                                  {msg.category.rootMechanism}
                                </div>

                                {/* Statutory Appeal Citation */}
                                <div className="p-2.5 rounded-lg bg-[#050B17] border border-white/30 text-[10px] font-mono text-slate-300">
                                  <span className="text-[#20D9B7] font-bold block mb-0.5 flex items-center gap-1">
                                    <Zap className="w-3 h-3 text-[#20D9B7]" />
                                    Statutory Appeal Citation:
                                  </span>
                                  {msg.category.appealCitation}
                                </div>

                                {/* Interactive Action Buttons */}
                                <div className="flex items-center justify-between pt-1.5 border-t border-[#1E293B] text-[10px] font-mono">
                                  <button
                                    type="button"
                                    onClick={() =>
                                      copyToClipboard(
                                        msg.smartMeta?.copyableArtifact?.content ||
                                          `APPEAL PACKET: ${msg.category?.carcCode}\nGrounds: ${msg.category?.rootMechanism}\nCitation: ${msg.category?.appealCitation}`,
                                        msg.id
                                      )
                                    }
                                    className="px-3 py-1 rounded-md bg-[#0F1A2E] border border-white/35 text-[#34E8B8] hover:bg-[#34E8B8] hover:text-[#050B14] flex items-center gap-1 transition-all cursor-pointer font-bold"
                                  >
                                    {copiedId === msg.id ? (
                                      <>
                                        <Check className="w-3 h-3 text-[#20D9B7]" />
                                        <span>Copied</span>
                                      </>
                                    ) : (
                                      <>
                                        <Copy className="w-3 h-3" />
                                        <span>
                                          {msg.smartMeta?.copyableArtifact
                                            ? `Copy ${msg.smartMeta.copyableArtifact.title}`
                                            : "Copy Appeal Packet"}
                                        </span>
                                      </>
                                    )}
                                  </button>

                                  <button
                                    type="button"
                                    onClick={() => speakText(msg.category!.rootMechanism)}
                                    className="text-slate-400 hover:text-[#35E8FF] flex items-center gap-1 transition-colors cursor-pointer"
                                  >
                                    <Volume2 className="w-3.5 h-3.5 text-[#35E8FF]" />
                                    <span>Listen</span>
                                  </button>
                                </div>
                              </div>
                            )}

                            {/* Contextual One-Click Follow-Up Suggestions */}
                            {msg.smartMeta?.followUpSuggestions &&
                              msg.smartMeta.followUpSuggestions.length > 0 && (
                                <div className="mt-2.5 flex flex-wrap gap-1.5">
                                  {msg.smartMeta.followUpSuggestions.map((sug) => (
                                    <button
                                      key={sug.label}
                                      type="button"
                                      onClick={() => handleSendMessage(sug.query)}
                                      className="px-2.5 py-1 rounded-lg bg-[#091224] border border-[#35E8FF]/30 hover:border-white/70 text-[10px] font-mono text-[#35E8FF] hover:text-[#20D9B7] transition-colors cursor-pointer"
                                    >
                                      {sug.label}
                                    </button>
                                  ))}
                                </div>
                              )}
                          </div>
                        </div>
                      ))}

                      {/* Typing indicator */}
                      {isTyping && (
                        <div className="flex items-center gap-2 p-3 rounded-xl bg-[#0A1224] border border-[#A78BFA]/30 max-w-[120px]">
                          <span className="w-2 h-2 rounded-full bg-[#A78BFA] animate-bounce" />
                          <span className="w-2 h-2 rounded-full bg-[#35E8FF] animate-bounce delay-100" />
                          <span className="w-2 h-2 rounded-full bg-[#20D9B7] animate-bounce delay-200" />
                        </div>
                      )}
                    </div>

                    {/* Quick Pre-Prompt Intelligence Pills */}
                    <div className="px-3 py-2 bg-[#050A14] border-t border-white/10 flex flex-wrap items-center gap-1.5">
                      {CONSOLE_QUICK_CHIPS.map((chip) => (
                        <button
                          key={chip.label}
                          type="button"
                          onClick={() => handleSendMessage(chip.query)}
                          className="px-2.5 py-1 rounded-lg bg-[#0A1326] border border-white/10 hover:border-white/50 text-[10px] font-mono text-slate-300 hover:text-[#34E8B8] whitespace-nowrap transition-colors flex items-center gap-1 cursor-pointer"
                        >
                          <Sparkles className="w-2.5 h-2.5 text-[#34E8B8]" />
                          <span>{chip.label}</span>
                        </button>
                      ))}
                    </div>

                    {/* Chat Input Bar */}
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        handleSendMessage();
                      }}
                      className="p-3 bg-[#080F1E] border-t border-white/10 flex items-center gap-2"
                    >
                      <input
                        ref={chatInputRef}
                        type="text"
                        value={inputQuery}
                        onChange={(e) => setInputQuery(e.target.value)}
                        placeholder="Ping PavON — CARC/RARC, NSA IDR, 837P, or paste ISA*..."
                        className="flex-1 bg-[#040810] border border-white/15 focus:border-[#EA580C]/75 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none transition-all font-sans"
                      />

                      <button
                        type="submit"
                        disabled={!inputQuery.trim()}
                        className="keep-light-ink p-2.5 rounded-xl bg-gradient-to-r from-[#9A3412] via-[#EA580C] to-[#D97706] hover:brightness-110 disabled:opacity-40 text-white font-bold transition-all shadow-[0_0_18px_rgba(234,88,12,0.45)] cursor-pointer disabled:cursor-not-allowed"
                        title="Send Message"
                      >
                        <Send className="w-4 h-4" />
                      </button>
                    </form>
                  </div>
                )}

                {/* ======================================================== */}
                {/* TAB 2: LIVE 3D HOLOGRAPHIC QUANTUM VOICE BOT (NEON ORANGE) */}
                {/* ======================================================== */}
                {activeTab === "voice" && (
                  <div className="flex-1 p-5 flex flex-col justify-between items-center text-center bg-[#070D1A] overflow-y-auto">
                    {/* Zero-PHI Browser Voice Guardrail + Cloud Mic Hard-Lock */}
                    <div className="w-full mb-3 px-2.5 py-2 rounded-lg bg-amber-500/10 border border-amber-500/30 text-[10px] font-mono text-amber-200 text-left space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-amber-300">ZERO-PHI VOICE AUTO-STOP ACTIVE</span>
                        <button
                          type="button"
                          onClick={() => {
                            const next = !cloudMicLocked;
                            setCloudMicLocked(next);
                            if (next && isListening) {
                              recognitionRef.current?.stop();
                              setIsListening(false);
                            }
                          }}
                          className={`px-2 py-0.5 rounded text-[9.5px] font-bold border cursor-pointer ${
                            cloudMicLocked
                              ? "bg-rose-500/20 text-rose-200 border-rose-500/40"
                              : "bg-emerald-500/20 text-emerald-200 border-emerald-500/40"
                          }`}
                        >
                          {cloudMicLocked ? "Mic Hard-Locked OFF" : "Hard-Lock Mic OFF"}
                        </button>
                      </div>
                      <p className="text-amber-100/80 leading-snug">
                        Any detected patient name, SSN, DOB, or MRN auto-aborts the microphone and drops the utterance.
                      </p>
                      {voicePhiAlert && (
                        <div className="p-1.5 rounded bg-rose-500/20 border border-rose-500/40 text-rose-200 font-bold">
                          {voicePhiAlert}
                        </div>
                      )}
                    </div>
                    {/* Top Persona Toggle */}
                    <div className="w-full flex items-center justify-between pb-3 border-b border-[#1E293B] text-xs font-mono">
                      <span className="text-slate-400">Voice Persona:</span>
                      <div className="flex items-center gap-1 bg-[#050A14] p-1 rounded-lg border border-[#1E293B]">
                        <button
                          type="button"
                          onClick={() => setVoicePersona("Vance")}
                          className={`px-2 py-0.5 rounded text-[10px] cursor-pointer ${
                            voicePersona === "Vance"
                              ? "bg-[#F5F5F7] text-black font-extrabold shadow-[0_0_10px_rgba(167,139,250,0.5)]"
                              : "text-slate-400"
                          }`}
                        >
                          PavON · Direct
                        </button>
                        <button
                          type="button"
                          onClick={() => setVoicePersona("CausalCore")}
                          className={`px-2 py-0.5 rounded text-[10px] cursor-pointer ${
                            voicePersona === "CausalCore"
                              ? "bg-[#35E8FF] text-[#070B13] font-extrabold shadow-[0_0_10px_rgba(53,232,255,0.5)]"
                              : "text-slate-400"
                          }`}
                        >
                          PavON · Clinical
                        </button>
                      </div>
                    </div>

                    {/* Central 3D Gyroscopic Quantum Hologram with Neon Orange Aura */}
                    <div
                      className="relative my-4 flex items-center justify-center w-56 h-56"
                      style={{ perspective: "1000px" }}
                    >
                      {/* Gyroscopic Rotating Outer Ring 1: Neon Orange Plasma */}
                      <motion.div
                        animate={{
                          rotateX: [0, 360],
                          rotateY: [0, 180],
                          scale: isSpeaking || isListening ? [1, 1.18, 1] : [1, 1.05, 1],
                        }}
                        transition={{
                          rotateX: { duration: 16, repeat: Infinity, ease: "linear" },
                          rotateY: { duration: 12, repeat: Infinity, ease: "linear" },
                          scale: { duration: 1.5, repeat: Infinity },
                        }}
                        className="w-48 h-48 rounded-full border-2 border-[#A78BFA]/70 absolute pointer-events-none shadow-[0_0_25px_rgba(167,139,250,0.5)]"
                      />

                      {/* Gyroscopic Rotating Middle Ring 2: Electric Cyan */}
                      <motion.div
                        animate={{
                          rotateY: [0, -360],
                          rotateZ: [0, 180],
                          scale: isSpeaking || isListening ? [1.05, 1.25, 1.05] : [1, 1.05, 1],
                        }}
                        transition={{
                          rotateY: { duration: 12, repeat: Infinity, ease: "linear" },
                          rotateZ: { duration: 20, repeat: Infinity, ease: "linear" },
                          scale: { duration: 1.2, repeat: Infinity },
                        }}
                        className="w-40 h-40 rounded-full border border-dashed border-[#35E8FF]/60 absolute pointer-events-none shadow-[0_0_15px_rgba(53,232,255,0.4)]"
                      />

                      {/* Orbiting Satellite Data Nodes with Neon Orange Glow */}
                      {[0, 1, 2, 3].map((nodeIdx) => {
                        const deg = nodeIdx * 90;
                        const isOrange = nodeIdx % 2 === 0;
                        return (
                          <motion.div
                            key={nodeIdx}
                            animate={{ rotate: [deg, deg + 360] }}
                            transition={{ duration: 7, repeat: Infinity, ease: "linear" }}
                            className="absolute w-44 h-44 rounded-full pointer-events-none flex items-start justify-center"
                          >
                            <span
                              className="w-3 h-3 rounded-full shadow-lg"
                              style={{
                                backgroundColor: isOrange ? "#A78BFA" : "#35E8FF",
                                boxShadow: `0 0 12px ${isOrange ? "#A78BFA" : "#35E8FF"}`,
                              }}
                            />
                          </motion.div>
                        );
                      })}

                      {/* Center Interactive Microphone Dome */}
                      <button
                        type="button"
                        onClick={toggleListening}
                        className={`relative z-10 w-24 h-24 rounded-full flex flex-col items-center justify-center transition-all shadow-[0_0_40px_rgba(167,139,250,0.6)] cursor-pointer ${
                          isListening
                            ? "bg-rose-500 text-white border-2 border-rose-400 animate-pulse"
                            : isSpeaking
                            ? "bg-gradient-to-tr from-[#60A5FA] via-[#A78BFA] to-[#F472B6] text-[#070B13] border-2 border-white shadow-[0_0_35px_#A78BFA]"
                            : "bg-white/[0.08] text-[#A78BFA] border-2 border-[#A78BFA]/70 hover:border-[#F5F5F7]"
                        }`}
                        title={isListening ? "Stop Listening" : "Start Voice Conversation"}
                      >
                        {isListening ? (
                          <Square className="w-8 h-8 fill-current" />
                        ) : isSpeaking ? (
                          <Volume2 className="w-8 h-8 animate-bounce text-white" />
                        ) : (
                          <Mic className="w-8 h-8 text-[#A78BFA]" />
                        )}
                        <span className="text-[9px] font-mono font-bold mt-1 uppercase">
                          {isListening
                            ? "Listening..."
                            : isSpeaking
                            ? "Speaking"
                            : "Tap to Speak"}
                        </span>
                      </button>
                    </div>

                    {/* 24-Band Responsive Stereo Equalizer Soundwave Spectrum with Neon Orange Bars */}
                    <div className="flex items-center justify-center gap-1 h-9 my-1 w-full max-w-xs">
                      {[
                        14, 28, 18, 36, 22, 32, 16, 34, 26, 20, 30, 12, 16, 32, 22, 36, 18,
                        28, 14, 30, 24, 18, 26, 12,
                      ].map((h, i) => {
                        const isOrangeBar = i % 3 === 0;
                        return (
                          <motion.div
                            key={i}
                            animate={{
                              height: isSpeaking || isListening ? [6, h, 6] : 4,
                              backgroundColor: isSpeaking
                                ? isOrangeBar
                                  ? "#A78BFA"
                                  : "#35E8FF"
                                : isListening
                                ? "#F43F5E"
                                : "#334155",
                            }}
                            transition={{
                              duration: 0.5,
                              repeat: Infinity,
                              delay: (i * 0.03) % 0.25,
                            }}
                            className="flex-1 rounded-full shadow-sm"
                          />
                        );
                      })}
                    </div>

                    {/* Live Acoustic Transcript Bubble */}
                    <div className="w-full p-3 rounded-2xl bg-[#050A14] border border-[#A78BFA]/30 text-left mt-2 shadow-[0_0_15px_rgba(167,139,250,0.1)]">
                      <div className="flex items-center justify-between text-[10px] font-mono text-slate-400 mb-1">
                        <span className="flex items-center gap-1 text-[#F5F5F7]">
                          <Activity className="w-3 h-3 text-[#A78BFA]" />
                          Neon Acoustic Stream
                        </span>
                        {isSpeaking && (
                          <button
                            type="button"
                            onClick={stopSpeaking}
                            className="text-rose-400 hover:text-rose-300 flex items-center gap-1 cursor-pointer"
                          >
                            <Square className="w-2.5 h-2.5 fill-current" />
                            Stop Audio
                          </button>
                        )}
                      </div>
                      <p className="text-xs font-sans text-slate-200 leading-relaxed italic">
                        &ldquo;{voiceTranscript}&rdquo;
                      </p>
                    </div>

                    {/* Quick Voice Trigger Categories */}
                    <div className="w-full mt-3 pt-3 border-t border-[#1E293B]">
                      <div className="text-[10px] font-mono text-slate-400 mb-1.5 uppercase flex items-center justify-between">
                        <span>Or speak a denial category:</span>
                        <span className="text-[#A78BFA] font-bold">13 Categories Online</span>
                      </div>
                      <div className="grid grid-cols-2 gap-1.5 text-left text-xs font-mono">
                        {DENIAL_CATEGORIES.slice(0, 4).map((cat) => (
                          <button
                            key={cat.id}
                            type="button"
                            onClick={() => handleVoiceCommand(cat.sampleQuery)}
                            className="px-2.5 py-1.5 rounded-lg bg-[#091122] border border-[#1E293B] hover:border-[#A78BFA]/60 text-slate-300 hover:text-[#F5F5F7] flex items-center justify-between group transition-colors cursor-pointer"
                          >
                            <span className="truncate">{cat.carcCode}</span>
                            <ArrowRight className="w-3 h-3 text-[#A78BFA] opacity-0 group-hover:opacity-100 transition-opacity" />
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {/* ======================================================== */}
                {/* TAB 3: COMPLETE 13-CATEGORY DENIAL MATRIX EXPLORER */}
                {/* ======================================================== */}
                {activeTab === "categories" && (
                  <div className="flex-1 p-4 flex flex-col justify-between overflow-y-auto bg-[#070D1A] space-y-4">
                    <div>
                      <div className="text-xs font-mono text-slate-400 uppercase tracking-wider mb-2 flex items-center justify-between">
                        <span>Select Denial Category</span>
                        <span className="text-[#A78BFA] font-bold flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3 text-[#20D9B7]" />
                          13 Categories Active
                        </span>
                      </div>

                      {/* Category Selector Grid */}
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5 mb-3">
                        {DENIAL_CATEGORIES.map((cat) => {
                          const isSelected = selectedCategory.id === cat.id;
                          return (
                            <button
                              key={cat.id}
                              type="button"
                              onClick={() => setSelectedCategory(cat)}
                              className={`p-2 rounded-xl text-left font-mono text-[11px] transition-all cursor-pointer ${
                                isSelected
                                  ? "bg-white/[0.05] text-[#F5F5F7] border border-[#A78BFA] shadow-[0_0_15px_rgba(167,139,250,0.35)] font-bold"
                                  : "bg-[#080E1C] text-slate-400 border border-[#1E293B] hover:text-white hover:border-[#A78BFA]/40"
                              }`}
                            >
                              <div className="font-bold text-white">{cat.carcCode}</div>
                              <div className="text-[9px] text-slate-400 truncate">{cat.badge}</div>
                            </button>
                          );
                        })}
                      </div>

                      {/* Selected Category Deep-Dive Graphical Card with Neon Orange */}
                      <div className="p-4 rounded-2xl bg-[#091224] border border-[#A78BFA]/40 shadow-[0_0_20px_rgba(167,139,250,0.15)] space-y-3">
                        <div className="flex items-center justify-between pb-2 border-b border-[#1E293B]">
                          <span
                            className="px-2.5 py-0.5 rounded text-xs font-mono font-bold"
                            style={{
                              backgroundColor: `${selectedCategory.color}20`,
                              color: selectedCategory.color,
                              border: `1px solid ${selectedCategory.color}50`,
                            }}
                          >
                            {selectedCategory.carcCode} · {selectedCategory.rarcCode}
                          </span>
                          <span className="text-xs font-mono font-bold text-emerald-400">
                            {selectedCategory.overturnRate} Overturn Rate
                          </span>
                        </div>

                        <h4 className="text-base font-heading font-medium text-white">
                          {selectedCategory.categoryName}
                        </h4>

                        {/* Financial Metrics Strip */}
                        <div className="grid grid-cols-3 gap-2 font-mono text-center">
                          <div className="p-2 rounded-lg bg-[#050A14] border border-[#1E293B]">
                            <div className="text-[9px] text-slate-500 uppercase">Prevention</div>
                            <div className="text-xs font-bold text-[#20D9B7]">
                              {selectedCategory.preventionRate}
                            </div>
                          </div>
                          <div className="p-2 rounded-lg bg-[#050A14] border border-[#1E293B]">
                            <div className="text-[9px] text-slate-500 uppercase">Yield Velocity</div>
                            <div className="text-xs font-bold text-[#35E8FF]">
                              {selectedCategory.overturnRate}
                            </div>
                          </div>
                          <div className="p-2 rounded-lg bg-white/[0.05] border border-[#A78BFA]/40">
                            <div className="text-[9px] text-[#F5F5F7] uppercase">Dollars at Risk</div>
                            <div className="text-xs font-bold text-[#A78BFA]">
                              {selectedCategory.avgDollarsAtRisk}
                            </div>
                          </div>
                        </div>

                        {/* Root Breakdown Box */}
                        <div className="p-2.5 rounded-xl bg-[#050B16] border border-[#1E293B] text-xs font-sans text-slate-300">
                          <span className="text-[#F5F5F7] font-mono text-[10px] font-bold block mb-1">
                            Operational Root Breakdown:
                          </span>
                          {selectedCategory.rootMechanism}
                        </div>

                        {/* Prophylactic EHR Remedy */}
                        <div className="p-2.5 rounded-xl bg-[#050B16] border border-white/30 text-xs font-sans text-slate-200">
                          <span className="text-[#20D9B7] font-mono text-[10px] font-bold block mb-1">
                            Prophylactic Solution:
                          </span>
                          {selectedCategory.prophylacticAction}
                        </div>
                      </div>
                    </div>

                    {/* Action Bar */}
                    <div className="flex items-center gap-2 pt-2 border-t border-white/10">
                      <button
                        type="button"
                        onClick={() => {
                          handleSendMessage(selectedCategory.sampleQuery);
                          setActiveTab("chat");
                        }}
                        className="flex-1 py-2 rounded-xl bg-gradient-to-r from-[#34E8B8] to-[#35E8FF] hover:brightness-110 text-[#050B14] font-mono font-bold text-xs flex items-center justify-center gap-1.5 transition-all shadow-[0_0_16px_rgba(255,255,255,0.35)] cursor-pointer"
                      >
                        <MessageSquare className="w-3.5 h-3.5" />
                        <span>Chat About {selectedCategory.carcCode}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          handleVoiceCommand(selectedCategory.sampleQuery);
                          setActiveTab("voice");
                        }}
                        className="py-2 px-3 rounded-xl bg-white/[0.06] hover:bg-[#35E8FF]/15 text-slate-100 border border-[#35E8FF]/45 hover:border-[#35E8FF] font-mono font-bold text-xs flex items-center gap-1.5 transition-all cursor-pointer"
                      >
                        <Mic className="w-3.5 h-3.5 text-[#35E8FF]" />
                        <span>Voice Speak</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
