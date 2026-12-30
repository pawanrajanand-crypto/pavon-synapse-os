"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import carcData from "@/data/carc-rarc.json";
import {
  RARC_DICTIONARY,
  PAYER_DENIAL_PLAYBOOKS,
} from "@/lib/denial-knowledge-base";
import {
  PLB_RECOUPMENT_CODES,
  CLEARINGHOUSE_277CA_REJECTIONS,
  STATE_PROMPT_PAY_STATUTES,
  SPECIALTY_DENIAL_PLAYBOOKS,
  CMS_0057_F_RULEBOOK,
} from "@/lib/rcm-expanded-knowledge";
import { PAYER_BOT_PLAYBOOKS } from "@/lib/battle-of-bots-engine";
import { getAllClaims } from "@/lib/cases";
import {
  Search,
  ShieldCheck,
  Bot,
  Sparkles,
  Binary,
  ArrowRight,
  CornerDownLeft,
  X,
  Building2,
  FileWarning,
  Compass,
  FileSpreadsheet,
} from "lucide-react";

interface CarcEntry {
  code: string;
  name: string;
  category: string;
  description: string;
  rootCause?: string;
  prevention?: string;
  appealSuccessRate?: string;
  avgDollarImpact?: string;
  legalBasis?: string;
  appealStrategy?: string;
  commonRARCs?: string[];
}

type ItemKind = "engine" | "route" | "carc" | "rarc" | "payer" | "claim" | "ai";

interface CommandItem {
  id: string;
  kind: ItemKind;
  codeBadge?: string;
  title: string;
  subtitle: string;
  meta?: string;
  keywords: string;
  href?: string;
  aiPrompt?: string;
  actionEvent?: string;
  detail?: {
    badge: string;
    heading: string;
    summary: string;
    rootCause?: string;
    strategy?: string;
    legal?: string;
    stats?: { label: string; value: string }[];
    ctaHref: string;
    ctaLabel: string;
    askPavonPrompt: string;
  };
}

const STATIC_ACTIONS: CommandItem[] = [
  {
    id: "act-free-audit",
    kind: "ai",
    codeBadge: "AUDIT",
    title: "Request Free De-Identified 835 Leakage Audit",
    subtitle: "Get a custom Executive PDF Recovery Brief for your clinic or billing company",
    meta: "Free",
    keywords: "free audit 835 leakage request lead form pilot bpo clinic",
    actionEvent: "dcr:open-audit-modal",
  },
  {
    id: "eng-rcm-cycle",
    kind: "engine",
    codeBadge: "5 STAGES",
    title: "Structured 5-Stage RCM Lifecycle Navigator",
    subtitle: "Follow claims chronologically: Access (270/278) → 837P Scrub → 9 Bots → Appeals/A/R → Bank Tie-Out",
    meta: "/#rcm-cycle",
    keywords: "rcm lifecycle 5 stages end to end structured flow access pre-bill adjudication ar recovery cash posting",
    href: "/#rcm-cycle",
  },
  {
    id: "eng-ar-command",
    kind: "engine",
    codeBadge: "A/R 3-PILLAR",
    title: "A/R Command Center (Underpayments · 276/277 Radar · Bank Tie-Out)",
    subtitle: "Contract fee-schedule variances, 4-lane router, 276/277 black-hole POTF, NSA/MA clocks & BPR/PLB cash tie-out",
    meta: "/ar-command",
    keywords: "ar command underpayment contract variance fee schedule 276 277 cnof black hole freq 7 corrected claim bpr plb bank reconciliation serial touch heatmap",
    href: "/ar-command",
  },
  {
    id: "eng-policy-appeals",
    kind: "engine",
    codeBadge: "RAG + PDF",
    title: "Policy-Anchored AI Appeal Engine (pgvector + PDF Packet)",
    subtitle: "Drop X12 835 files, verify payer policy criteria & export merged EOB/Chart PDF packets",
    meta: "/appeals",
    keywords: "policy anchored appeal engine pgvector rrf pdf weasyprint 835 batch packet criteria checklist",
    href: "/appeals",
  },
  {
    id: "eng-837p",
    kind: "engine",
    codeBadge: "837P",
    title: "Pre-Flight 837P Firewall",
    subtitle: "Run 6-gate NPI, Auth, NCCI, LCD & duplicate claim scrub",
    meta: "Live Engine",
    keywords: "scrubber 837p firewall npi luhn auth ncci pre clearinghouse",
    href: "/#pre-clearinghouse",
  },
  {
    id: "eng-bots",
    kind: "engine",
    codeBadge: "9 BOTS",
    title: "9-Bot Payer Counter-Intelligence & 5-Vector OS",
    subtitle: "Auto-counter PxDx, nH Predict, eviCore, ClaimXten, E&M Downcoding, MultiPlan, Cotiviti, Carelon & Aetna CPB",
    meta: "5 Vectors",
    keywords: "battle bots payer deny pxdx nh predict evicore claimxten downcoding multiplan naviguard cotiviti carelon evolent aetna cpb counter ai",
    href: "/#battle-of-bots",
  },
  {
    id: "eng-pavon",
    kind: "engine",
    codeBadge: "AI",
    title: "PavON Clinical Studio",
    subtitle: "Ask denial AI, diagnose root causes & synthesize LCD appeals",
    meta: "Auto-Appeal",
    keywords: "pavon studio ai copilot appeal letter clinical rca",
    href: "/#demo",
  },
  {
    id: "eng-fhir",
    kind: "engine",
    codeBadge: "2027",
    title: "2027 FHIR & Leak Prevention Lab",
    subtitle: "CMS-0057-F CRD/DTR/PAS, EHR vaccines & silent CO-45 sentinel",
    meta: "CMS-0057-F",
    keywords: "cms 0057 fhir crd dtr pas downcoding co-45 future lab vaccine",
    href: "/#future-lab",
  },
  {
    id: "eng-835",
    kind: "engine",
    codeBadge: "835",
    title: "X12 835 Remittance Terminal & Batch Audit",
    subtitle: "Parse multi-claim CLP/CAS/PLB files & export PDF/CSV recovery briefs",
    meta: "Batch Export",
    keywords: "835 era terminal parser audit pdf csv export cas clp plb",
    href: "/#edi-developer",
  },
  {
    id: "eng-payer-scorecard",
    kind: "engine",
    codeBadge: "270/278",
    title: "Payer Friction Leaderboard & 270/278 Simulator",
    subtitle: "Compare payer denial clocks & test front-end eligibility traps",
    meta: "Clearance",
    keywords: "payer scorecard leaderboard friction 270 271 278 eligibility clearance",
    href: "/#payer-intelligence",
  },
  {
    id: "eng-agents",
    kind: "engine",
    codeBadge: "AGENTS",
    title: "Core Workflows (Eligibility · Scrubber · Payer Defense · Appeals)",
    subtitle: "Inspect the four core denial-prevention and recovery workflows",
    meta: "4 Workflows",
    keywords: "agents fleet workflows vera aegis striker pavon eligibility scrubber appeals",
    href: "/#agents",
  },
  {
    id: "eng-market-fit",
    kind: "route",
    codeBadge: "MARKET",
    title: "Competitor & Buyer Fit Matrix (CFO / VP RCM / CIO)",
    subtitle: "Compare Denial Control Room vs clearinghouses, coding tools & RPA scripts",
    meta: "Buyer Matrix",
    keywords: "competitor comparison waystar akasa smarterdx adonis thoughtful candid cfo buyer",
    href: "/#compare-market",
  },
  {
    id: "eng-pilot",
    kind: "route",
    codeBadge: "PILOT",
    title: "30-Day Rollout & 14-Day Client Pilot Builder",
    subtitle: "Generate custom read-only EHR pilot charter & modeled cash unlock",
    meta: "<4h IT Lift",
    keywords: "pilot rollout 30 day implementation charter ehr epic oracle",
    href: "/#pilot",
  },
  {
    id: "act-tour",
    kind: "route",
    codeBadge: "TOUR",
    title: "Start 60-Second Guided Product Tour",
    subtitle: "Interactive spotlight walkthrough of Denial Control Room OS",
    meta: "Guided",
    keywords: "tour walkthrough demo guide start onboarding",
    actionEvent: "dcr:start-tour",
  },
  {
    id: "route-account",
    kind: "route",
    codeBadge: "ACCOUNT",
    title: "Cloud Account, Saved 835 Audits & Stripe Billing",
    subtitle: "Manage saved Safe Harbor audits, active subscription & billing portal",
    meta: "/account",
    keywords: "account login signup billing stripe subscription saved audits cloud supabase",
    href: "/account",
  },
  {
    id: "route-dashboard",
    kind: "route",
    codeBadge: "QUEUE",
    title: "Priority Denial Work Queue",
    subtitle: "Yield-weighted claim queue with slide-over appeal drawer",
    meta: "/dashboard",
    keywords: "dashboard queue worklist claims priority",
    href: "/dashboard",
  },
  {
    id: "route-codes",
    kind: "route",
    codeBadge: "100 CODES",
    title: "100 CARC · 45 RARC · PLB & Prompt-Pay Engine",
    subtitle: "Full ANSI X12 denial encyclopedia, PLB offsets, 277CA rejects & state prompt-pay",
    meta: "/denial-codes",
    keywords: "carc rarc plb 277ca prompt pay codes index encyclopedia ncci timely filing",
    href: "/denial-codes",
  },
  {
    id: "route-rca",
    kind: "route",
    codeBadge: "RCA",
    title: "Causal Root-Cause Graph Workspace",
    subtitle: "Trace systemic claim failures back to EHR scheduling & intake",
    meta: "/platform/root-cause-analysis",
    keywords: "root cause analysis rca causal tree graph",
    href: "/platform/root-cause-analysis",
  },
  {
    id: "route-prevention",
    kind: "route",
    codeBadge: "SHIELD",
    title: "Pre-Flight Denial Prevention Suite",
    subtitle: "Six deterministic prevention modules across the revenue cycle",
    meta: "/platform/denial-prevention",
    keywords: "denial prevention suite platform capabilities",
    href: "/platform/denial-prevention",
  },
  {
    id: "route-roi",
    kind: "route",
    codeBadge: "ROI",
    title: "Net Cash Recovery & ROI Modeler",
    subtitle: "Calculate hospital cash recovery, payback period & FTE savings",
    meta: "/roi",
    keywords: "roi calculator revenue recovery payback pricing",
    href: "/#roi",
  },
  {
    id: "route-security",
    kind: "route",
    codeBadge: "TRUST",
    title: "Zero-Retention Security Enclave Spec",
    subtitle: "HIPAA Safe Harbor architecture & 2FA human-in-the-loop gate",
    meta: "/security",
    keywords: "security hipaa safe harbor zero retention compliance trust",
    href: "/security",
  },
  {
    id: "action-toggle-theme",
    kind: "route",
    codeBadge: "THEME",
    title: "Switch Theme: Adaptive Light Glass / Obsidian Dark",
    subtitle: "Toggle between Adaptive Porcelain Light Glass and Obsidian Dark Control Deck",
    meta: "Theme",
    keywords: "theme light dark mode appearance toggle porcelain liquid glass",
    actionEvent: "dcr:toggle-theme",
  },
];

function kindBadgeStyle(kind: ItemKind): string {
  switch (kind) {
    case "engine":
      return "bg-[#34E8B8]/12 text-[#34E8B8] border-white/35";
    case "carc":
      return "bg-[#FB7D95]/12 text-[#FB7D95] border-[#FB7D95]/35";
    case "rarc":
      return "bg-[#B8A8FF]/12 text-[#B8A8FF] border-[#B8A8FF]/35";
    case "payer":
      return "bg-[#F2C97D]/12 text-[#F2C97D] border-[#F2C97D]/35";
    case "claim":
      return "bg-[#67E3F9]/12 text-[#67E3F9] border-[#67E3F9]/35";
    case "ai":
      return "bg-[#34E8B8]/20 text-[#34E8B8] border-white/45";
    default:
      return "bg-[#152036] text-slate-300 border-[#263656]";
  }
}

function KindIcon({ kind }: { kind: ItemKind }) {
  const cls = "w-4 h-4 shrink-0";
  switch (kind) {
    case "engine":
      return <ShieldCheck className={`${cls} text-[#34E8B8]`} />;
    case "carc":
      return <FileWarning className={`${cls} text-[#FB7D95]`} />;
    case "rarc":
      return <Binary className={`${cls} text-[#B8A8FF]`} />;
    case "payer":
      return <Building2 className={`${cls} text-[#F2C97D]`} />;
    case "claim":
      return <FileSpreadsheet className={`${cls} text-[#67E3F9]`} />;
    case "ai":
      return <Bot className={`${cls} text-[#34E8B8]`} />;
    default:
      return <Compass className={`${cls} text-slate-400`} />;
  }
}

export function CommandPalette() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [inspectItem, setInspectItem] = useState<CommandItem | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Build unified index once (100 CARCs + 45 RARCs + 8 Payers + Claims + Engines/Routes)
  const allItems = useMemo<CommandItem[]>(() => {
    const carcs: CommandItem[] = (carcData as CarcEntry[]).map((c) => ({
      id: `carc-${c.code}`,
      kind: "carc",
      codeBadge: c.code,
      title: c.name,
      subtitle: `${c.category}${c.avgDollarImpact ? ` · ${c.avgDollarImpact}` : ""}`,
      meta: c.appealSuccessRate ? `${c.appealSuccessRate} win` : "CARC",
      keywords: `${c.code} ${c.name} ${c.category} ${c.description} ${(c.commonRARCs || []).join(" ")}`,
      detail: {
        badge: `CARC ${c.code} · ${c.category}`,
        heading: c.name,
        summary: c.description,
        rootCause: c.rootCause,
        strategy: c.appealStrategy || c.prevention,
        legal: c.legalBasis,
        stats: [
          { label: "Appeal Win Rate", value: c.appealSuccessRate || "78%" },
          { label: "Avg Impact", value: c.avgDollarImpact || "$3,400" },
          { label: "Paired RARCs", value: (c.commonRARCs || ["N130"]).slice(0, 3).join(", ") },
        ],
        ctaHref: `/denial-codes/${c.code.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}`,
        ctaLabel: `Open ${c.code} Full SEO Playbook`,
        askPavonPrompt: `Give me the root cause and appeal strategy for ${c.code} (${c.name}).`,
      },
    }));

    const rarcs: CommandItem[] = RARC_DICTIONARY.map((r) => ({
      id: `rarc-${r.code}`,
      kind: "rarc",
      codeBadge: r.code,
      title: r.description,
      subtitle: `${r.category} · Pairs with ${r.pairedCarcs.slice(0, 3).join(", ")}`,
      meta: r.urgent ? "Urgent RARC" : "RARC",
      keywords: `rarc ${r.code} ${r.description} ${r.category} ${r.pairedCarcs.join(" ")}`,
      detail: {
        badge: `RARC ${r.code} · ${r.category}`,
        heading: r.description,
        summary: r.rootCause,
        strategy: r.exactAction,
        stats: [
          { label: "Paired CARCs", value: r.pairedCarcs.join(", ") },
          { label: "Urgency", value: r.urgent ? "Immediate Escalation" : "Standard Action" },
        ],
        ctaHref: "/denial-codes?tab=rarc_decoder",
        ctaLabel: "Open RARC Decoder",
        askPavonPrompt: `Decode RARC ${r.code} and give exact resolution steps.`,
      },
    }));

    const payers: CommandItem[] = PAYER_DENIAL_PLAYBOOKS.map((p) => ({
      id: `payer-${p.id}`,
      kind: "payer",
      codeBadge: p.ediPayerId,
      title: p.payerName,
      subtitle: `${p.timelyFilingInitial} timely · Trap: ${p.dominantBotOrAuditTrap}`,
      meta: "Playbook",
      keywords: `payer ${p.payerName} ${p.ediPayerId} ${p.topCarcs.join(" ")} ${p.dominantBotOrAuditTrap}`,
      detail: {
        badge: `EDI Payer ID ${p.ediPayerId} · ${p.timelyFilingInitial} Filing`,
        heading: p.payerName,
        summary: `Dominant Trap: ${p.dominantBotOrAuditTrap}`,
        strategy: p.winPlaybook.join(" · "),
        legal: p.escalationCitation,
        stats: [
          { label: "Initial Filing", value: p.timelyFilingInitial },
          { label: "Appeal Window", value: p.appealWindow },
          { label: "Top CARCs", value: p.topCarcs.slice(0, 3).join(", ") },
        ],
        ctaHref: "/denial-codes?tab=payer_playbooks",
        ctaLabel: "Open Payer Playbooks",
        askPavonPrompt: `Walk me through the ${p.payerName} denial defense playbook and appeal deadlines.`,
      },
    }));

    const plbs: CommandItem[] = PLB_RECOUPMENT_CODES.map((plb) => ({
      id: `plb-${plb.code}`,
      kind: "rarc",
      codeBadge: `PLB*${plb.code}`,
      title: plb.title,
      subtitle: `${plb.cashImpact.replace("_", " ")} · ${plb.whatItMeans}`,
      meta: "835 PLB",
      keywords: `plb recoupment offset clawback ${plb.code} ${plb.title} ${plb.whatItMeans} ${plb.stealthTrap} ${plb.statutoryCitation}`,
      detail: {
        badge: `X12 835 PLB*${plb.code} · ${plb.severity}`,
        heading: plb.title,
        summary: plb.whatItMeans,
        rootCause: plb.stealthTrap,
        strategy: plb.recoveryAction,
        legal: plb.statutoryCitation,
        stats: [
          { label: "Cash Impact", value: plb.cashImpact.replace("_", " ") },
          { label: "Segment Sample", value: `PLB*...*${plb.code}` },
        ],
        ctaHref: "/denial-codes?tab=plb_recoupments",
        ctaLabel: "Open PLB Recoupment Decoder",
        askPavonPrompt: `How do I recover or dispute an X12 835 PLB*${plb.code} (${plb.title}) deduction?`,
      },
    }));

    const rejects277: CommandItem[] = CLEARINGHOUSE_277CA_REJECTIONS.map((r) => ({
      id: `277ca-${r.comboKey}`,
      kind: "rarc",
      codeBadge: r.comboKey,
      title: r.title,
      subtitle: `${r.failingLoop} · ${r.preventiveGate}`,
      meta: "277CA",
      keywords: `277ca clearinghouse rejection stc ${r.comboKey} ${r.categoryCode} ${r.statusCode} ${r.title} ${r.failingLoop} ${r.clearinghouseTrigger}`,
      detail: {
        badge: `277CA STC*${r.comboKey} · ${r.failingLoop}`,
        heading: r.title,
        summary: r.clearinghouseTrigger,
        strategy: r.exactFix60Sec,
        stats: [
          { label: "Failing Loop", value: r.failingLoop },
          { label: "Preventive Gate", value: r.preventiveGate },
        ],
        ctaHref: "/denial-codes?tab=rejections_277ca",
        ctaLabel: "Open 277CA Reject Matrix",
        askPavonPrompt: `How do I fix a clearinghouse 277CA ${r.comboKey} rejection (${r.title})?`,
      },
    }));

    const promptPayItems: CommandItem[] = STATE_PROMPT_PAY_STATUTES.map((s) => ({
      id: `promptpay-${s.stateCode}`,
      kind: "payer",
      codeBadge: s.stateCode,
      title: `${s.jurisdiction} Prompt-Pay Law (${s.electronicDays}d · ${s.annualAprEstimate}% APR)`,
      subtitle: `Recoupment Cap: ${s.recoupmentLookback} · ${s.statuteCitation}`,
      meta: "Statute",
      keywords: `prompt pay interest penalty statute recoupment lookback ${s.stateCode} ${s.jurisdiction} ${s.statuteCitation}`,
      detail: {
        badge: `${s.jurisdiction} Prompt-Pay · ${s.electronicDays}d Electronic Window`,
        heading: `${s.jurisdiction}: ${s.interestRateLabel}`,
        summary: s.enforcementLeverage,
        strategy: `Recoupment Lookback Cap: ${s.recoupmentLookback}. ${s.erisaNote}`,
        legal: s.statuteCitation,
        stats: [
          { label: "EDI Clean Window", value: `${s.electronicDays} Days` },
          { label: "Statutory Interest", value: `${s.annualAprEstimate}% APR` },
          { label: "Recoupment Cap", value: s.recoupmentLookback },
        ],
        ctaHref: "/denial-codes?tab=prompt_pay",
        ctaLabel: "Open Prompt-Pay Calculator",
        askPavonPrompt: `Draft a ${s.jurisdiction} statutory prompt-pay interest demand citing ${s.statuteCitation}.`,
      },
    }));

    const specialtyItems: CommandItem[] = SPECIALTY_DENIAL_PLAYBOOKS.map((sp) => ({
      id: `specialty-${sp.id}`,
      kind: "payer",
      codeBadge: "SPECIALTY",
      title: `${sp.specialty} Denial Playbook`,
      subtitle: `Avg Risk ${sp.avgDenialDollar} · CPTs ${sp.topCpts.slice(0, 3).join(", ")}`,
      meta: "Playbook",
      keywords: `specialty playbook ${sp.specialty} ${sp.topCpts.join(" ")} ${sp.topCarcs.join(" ")} ${sp.dominantPayerTrap}`,
      detail: {
        badge: `${sp.specialty} · Avg Denial ${sp.avgDenialDollar}`,
        heading: sp.specialty,
        summary: sp.dominantPayerTrap,
        rootCause: sp.codingModifierRule,
        strategy: sp.overturnPlaybook,
        legal: sp.preFlightVaccine,
        stats: [
          { label: "Top CPTs", value: sp.topCpts.slice(0, 3).join(", ") },
          { label: "Top CARCs", value: sp.topCarcs.slice(0, 3).join(", ") },
          { label: "Avg Impact", value: sp.avgDenialDollar },
        ],
        ctaHref: "/denial-codes?tab=cms_specialties",
        ctaLabel: "Open Specialty & CMS-0057-F Hub",
        askPavonPrompt: `Show ${sp.specialty} denial defense playbook and coding rules.`,
      },
    }));

    const cmsRuleItems: CommandItem[] = CMS_0057_F_RULEBOOK.map((rule) => ({
      id: `cms-${rule.id}`,
      kind: "route",
      codeBadge: rule.effectiveDate.includes("2026") ? "2026 LIVE" : "2027 API",
      title: rule.title,
      subtitle: `${rule.effectiveDate} · ${rule.fhirProfile}`,
      meta: "CMS-0057-F",
      keywords: `cms-0057-f prior auth fhir crd dtr pas 72 hour 7 day ${rule.title} ${rule.payerObligation}`,
      detail: {
        badge: `CMS-0057-F · ${rule.effectiveDate}`,
        heading: rule.title,
        summary: rule.payerObligation,
        strategy: rule.providerLeverage,
        legal: rule.fhirProfile,
        stats: [
          { label: "Effective", value: rule.effectiveDate },
          { label: "Applies To", value: rule.appliesTo },
        ],
        ctaHref: "/denial-codes?tab=cms_specialties",
        ctaLabel: "Open CMS-0057-F Rulebook",
        askPavonPrompt: `Explain CMS-0057-F requirement: ${rule.title}`,
      },
    }));

    const payerBotItems: CommandItem[] = PAYER_BOT_PLAYBOOKS.map((bot) => ({
      id: `payer-bot-${bot.id}`,
      kind: "payer",
      codeBadge: "PAYER BOT",
      title: bot.name,
      subtitle: `${bot.payerVendors.join(", ")} · Targets ${bot.targetCarcs.slice(0, 3).join(", ")} · ${bot.multiVectorPaymentYieldPct}% Yield`,
      meta: bot.attackLatency,
      keywords: `payer bot counter ${bot.botCode} ${bot.name} ${bot.payerVendors.join(" ")} ${bot.aliases.join(" ")} ${bot.targetCarcs.join(" ")} ${bot.payerTacticTitle}`,
      detail: {
        badge: `${bot.botCode} · ${bot.attackLatency} · ${bot.multiVectorPaymentYieldPct}% Multi-Vector Yield`,
        heading: bot.name,
        summary: bot.payerPlaybook,
        rootCause: bot.howBotCountersClaim.join(" -> "),
        strategy: bot.autonomousReactionVectors
          .map((v, i) => `${i + 1}) ${v.channelLabel}: ${v.autonomousAction}`)
          .join(" "),
        legal: bot.cms0057Clause,
        stats: [
          { label: "Targets", value: bot.targetCarcs.slice(0, 3).join(", ") },
          { label: "Attack Speed", value: bot.attackLatency },
          { label: "DCR Yield", value: `${bot.multiVectorPaymentYieldPct}% (5 Vectors)` },
        ],
        ctaHref: `/#battle-of-bots`,
        ctaLabel: "Open in 9-Bot Counter Engine",
        askPavonPrompt: `How does DCR automatically counter ${bot.name} across all 5 payment vectors?`,
      },
    }));

    const claims: CommandItem[] = getAllClaims().map((cl) => ({
      id: `claim-${cl.id}`,
      kind: "claim",
      codeBadge: cl.id,
      title: `${cl.patient} · ${cl.carcCode} (${cl.expectedRecovery})`,
      subtitle: `${cl.payer} · CPT ${cl.cpt} · ${cl.category}`,
      meta: cl.priority,
      keywords: `claim ${cl.id} ${cl.patient} ${cl.payer} ${cl.carcCode} ${cl.cpt} ${cl.category}`,
      href: "/dashboard",
    }));

    return [
      ...STATIC_ACTIONS,
      ...payerBotItems,
      ...carcs,
      ...rarcs,
      ...plbs,
      ...rejects277,
      ...promptPayItems,
      ...specialtyItems,
      ...cmsRuleItems,
      ...payers,
      ...claims,
    ];
  }, []);

  // Filter results cleanly
  const filtered = useMemo<CommandItem[]>(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      // Show top engines + top 4 iconic CARCs when empty
      return [
        ...STATIC_ACTIONS.slice(0, 6),
        ...allItems.filter((i) =>
          ["carc-CO-197", "carc-CO-50", "carc-CO-16", "rarc-N56", "rarc-M127"].includes(i.id)
        ),
      ];
    }

    const tokens = q.split(/\s+/).filter(Boolean);
    const scored: { item: CommandItem; score: number }[] = [];

    for (const item of allItems) {
      const hay = `${item.codeBadge || ""} ${item.title} ${item.subtitle} ${item.keywords}`.toLowerCase();
      if (!tokens.every((t) => hay.includes(t))) continue;

      let score = 10;
      const badgeLow = (item.codeBadge || "").toLowerCase();
      const titleLow = item.title.toLowerCase();
      if (badgeLow === q) score += 100;
      else if (badgeLow.startsWith(q)) score += 60;
      if (titleLow.startsWith(q)) score += 45;
      if (item.kind === "engine") score += 20;
      if (item.kind === "carc" && q.match(/^(co|pr|oa|pi|\d)/)) score += 35;
      scored.push({ item, score });
    }

    scored.sort((a, b) => b.score - a.score);
    const top = scored.slice(0, 12).map((s) => s.item);

    // Always offer direct PavON AI query at bottom/top when user typed a prompt
    const askPavon: CommandItem = {
      id: "ai-ask-pavon",
      kind: "ai",
      codeBadge: "PavON",
      title: `Ask PavON AI: "${query.trim()}"`,
      subtitle: "Open the RCM AI Bridge and analyze this query live",
      meta: "Enter ↵",
      keywords: q,
      aiPrompt: query.trim(),
    };

    return top.length > 0 ? [...top, askPavon] : [askPavon];
  }, [query, allItems]);

  // Global keyboard shortcut (Cmd+K / Ctrl+K) + custom open event
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((prev) => {
          const next = !prev;
          setSelectedIndex(0);
          setInspectItem(null);
          if (!next) setQuery("");
          return next;
        });
      }
    };
    const onCustomOpen = () => {
      setSelectedIndex(0);
      setInspectItem(null);
      setOpen(true);
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("dcr:open-cmdk", onCustomOpen);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("dcr:open-cmdk", onCustomOpen);
    };
  }, []);

  // Focus input when palette opens
  useEffect(() => {
    if (!open) return;
    const timer = window.setTimeout(() => inputRef.current?.focus(), 40);
    return () => window.clearTimeout(timer);
  }, [open]);

  const executeItem = useCallback((item: CommandItem) => {
    if (item.detail && !inspectItem) {
      setInspectItem(item);
      return;
    }
    if (item.aiPrompt) {
      setOpen(false);
      window.dispatchEvent(
        new CustomEvent("dcr:ask-pavon", { detail: { query: item.aiPrompt } })
      );
      return;
    }
    if (item.actionEvent) {
      setOpen(false);
      window.dispatchEvent(new CustomEvent(item.actionEvent));
      return;
    }
    if (item.href) {
      setOpen(false);
      if (item.href.startsWith("/#") && window.location.pathname === "/") {
        window.location.hash = item.href.slice(1);
        window.dispatchEvent(new HashChangeEvent("hashchange"));
      } else {
        router.push(item.href);
      }
    }
  }, [inspectItem, router]);

  // Modal keyboard controls
  useEffect(() => {
    if (!open) return;
    const onModalKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        if (inspectItem) {
          setInspectItem(null);
        } else {
          setOpen(false);
        }
        return;
      }
      if (inspectItem) {
        if (e.key === "Backspace") {
          setInspectItem(null);
        }
        return;
      }
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setSelectedIndex((prev) => (prev + 1) % Math.max(1, filtered.length));
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setSelectedIndex((prev) =>
          prev === 0 ? Math.max(0, filtered.length - 1) : prev - 1
        );
      } else if (e.key === "Enter") {
        e.preventDefault();
        const target = filtered[selectedIndex];
        if (target) executeItem(target);
      }
    };
    window.addEventListener("keydown", onModalKey);
    return () => window.removeEventListener("keydown", onModalKey);
  }, [open, filtered, selectedIndex, inspectItem, executeItem]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          onClick={() => {
            setOpen(false);
            setQuery("");
            setInspectItem(null);
            setSelectedIndex(0);
          }}
          className="fixed inset-0 z-[100] bg-black/70 backdrop-blur-md flex items-start justify-center pt-[10vh] px-4"
          role="dialog"
          aria-modal="true"
          aria-label="Global Command Palette"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: -12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: -8 }}
            transition={{ type: "spring", stiffness: 420, damping: 34 }}
            onClick={(e) => e.stopPropagation()}
            className="liquid-glass-regular apple-optical-lens w-full max-w-2xl rounded-3xl overflow-hidden flex flex-col max-h-[76vh]"
          >
            {/* Top Search Bar */}
            <div className="flex items-center gap-3 px-4 py-3.5 border-b border-[#1E293B] bg-[#060B15]">
              <Search className="w-4 h-4 text-[#34E8B8] shrink-0" />
              <span className="hidden sm:inline-flex items-center px-2 py-0.5 rounded-full bg-[#34E8B8]/12 border border-white/35 text-[10px] font-mono font-bold text-[#34E8B8] shrink-0">
                PavON AI Bridge
              </span>
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setSelectedIndex(0);
                  if (inspectItem) setInspectItem(null);
                }}
                placeholder="Search CARC/RARC (CO-197, CO-50, CO-16, N56, M127), payers, or ask PavON..."
                className="flex-1 bg-transparent text-sm text-[#F2F6FA] placeholder:text-slate-400 outline-none font-body"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => {
                    setQuery("");
                    setSelectedIndex(0);
                  }}
                  className="p-1 rounded-md text-slate-400 hover:text-white hover:bg-[#152036] cursor-pointer"
                  aria-label="Clear search"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
              <kbd className="hidden sm:inline-flex items-center px-1.5 py-0.5 rounded bg-[#101A2F] border border-[#1E293B] text-[10px] font-mono text-slate-400">
                ESC
              </kbd>
            </div>

            {/* Body: Inline Code Inspector OR Command Results */}
            <div className="overflow-y-auto flex-1 p-2.5">
              {inspectItem && inspectItem.detail ? (
                <div className="p-4 space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-mono font-semibold px-2.5 py-1 rounded-full bg-[#34E8B8]/12 border border-white/30 text-[#34E8B8]">
                      {inspectItem.detail.badge}
                    </span>
                    <button
                      type="button"
                      onClick={() => setInspectItem(null)}
                      className="text-xs font-mono text-slate-400 hover:text-white cursor-pointer"
                    >
                      ← Back to results
                    </button>
                  </div>

                  <div>
                    <h3 className="text-lg font-heading font-medium text-[#F2F6FA]">
                      {inspectItem.detail.heading}
                    </h3>
                    <p className="text-xs sm:text-[13px] text-slate-300 mt-1.5 leading-relaxed">
                      {inspectItem.detail.summary}
                    </p>
                  </div>

                  {inspectItem.detail.stats && (
                    <div className="grid grid-cols-3 gap-2.5">
                      {inspectItem.detail.stats.map((st) => (
                        <div
                          key={st.label}
                          className="p-2.5 rounded-xl bg-[#0B1324] border border-[#1E293B]"
                        >
                          <div className="text-[10px] font-mono text-slate-400 uppercase">
                            {st.label}
                          </div>
                          <div className="text-xs font-mono font-bold text-[#67E3F9] mt-0.5 truncate">
                            {st.value}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {inspectItem.detail.rootCause && (
                    <div className="p-3 rounded-xl bg-[#0B1324] border border-[#1E293B] text-xs space-y-1">
                      <div className="font-mono text-[10px] text-[#F2C97D] uppercase font-bold">
                        Upstream Root Cause
                      </div>
                      <p className="text-slate-300 leading-relaxed">
                        {inspectItem.detail.rootCause}
                      </p>
                    </div>
                  )}

                  {inspectItem.detail.strategy && (
                    <div className="p-3 rounded-xl bg-[#0B1324] border border-white/30 text-xs space-y-1">
                      <div className="font-mono text-[10px] text-[#34E8B8] uppercase font-bold">
                        Resolution &amp; Appeal Playbook
                      </div>
                      <p className="text-slate-200 leading-relaxed">
                        {inspectItem.detail.strategy}
                      </p>
                    </div>
                  )}

                  {inspectItem.detail.legal && (
                    <div className="text-[11px] font-mono text-slate-400">
                      Authority: <span className="text-slate-200">{inspectItem.detail.legal}</span>
                    </div>
                  )}

                  <div className="pt-2 flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => {
                        const prompt = inspectItem.detail!.askPavonPrompt;
                        setOpen(false);
                        window.dispatchEvent(
                          new CustomEvent("dcr:ask-pavon", { detail: { query: prompt } })
                        );
                      }}
                      className="px-4 py-2.5 rounded-xl bg-[#34E8B8] hover:bg-[#4FF0C6] text-[#070B13] font-mono font-bold text-xs flex items-center gap-1.5 cursor-pointer"
                    >
                      <Bot className="w-3.5 h-3.5" />
                      <span>Ask PavON to Draft Appeal</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const targetHref = inspectItem.detail!.ctaHref;
                        const selectedBotId = inspectItem.id.startsWith("payer-bot-")
                          ? inspectItem.id.replace("payer-bot-", "")
                          : null;
                        setOpen(false);
                        if (selectedBotId) {
                          if (window.location.pathname === "/") {
                            window.dispatchEvent(
                              new CustomEvent("dcr:switch-workbench-tab", {
                                detail: { tab: "bots" },
                              })
                            );
                            setTimeout(() => {
                              window.dispatchEvent(
                                new CustomEvent("dcr:select-payer-bot", {
                                  detail: { scenarioId: selectedBotId },
                                })
                              );
                              document
                                .getElementById("workspace")
                                ?.scrollIntoView({ behavior: "smooth", block: "start" });
                            }, 80);
                            return;
                          }
                        }
                        router.push(targetHref);
                      }}
                      className="px-4 py-2.5 rounded-xl bg-[#101A2F] hover:bg-[#172440] border border-[#1E293B] text-slate-200 font-mono text-xs flex items-center gap-1.5 cursor-pointer"
                    >
                      <span>{inspectItem.detail.ctaLabel}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-1">
                  <div className="px-2.5 py-1 flex items-center justify-between text-[10px] font-mono text-slate-500 uppercase tracking-wider">
                    <span>
                      {query.trim()
                        ? `${filtered.length} matching commands & codes`
                        : "Quick Engines & Top Denial Codes"}
                    </span>
                    <span>9 Payer Bots · 100 CARC · 45 RARC · 14 PLB · 16 277CA · 19 Prompt-Pay</span>
                  </div>

                  {filtered.map((item, idx) => {
                    const isSelected = idx === selectedIndex;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onMouseEnter={() => setSelectedIndex(idx)}
                        onClick={() => executeItem(item)}
                        className={`w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl text-left transition-colors cursor-pointer ${
                          isSelected
                            ? "bg-[#12203A] border border-white/35"
                            : "border border-transparent hover:bg-[#0D172B]"
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <KindIcon kind={item.kind} />
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              {item.codeBadge && (
                                <span
                                  className={`text-[10px] font-mono font-bold px-1.5 py-0.5 rounded border shrink-0 ${kindBadgeStyle(
                                    item.kind
                                  )}`}
                                >
                                  {item.codeBadge}
                                </span>
                              )}
                              <span className="text-xs sm:text-[13px] font-medium text-[#F2F6FA] truncate">
                                {item.title}
                              </span>
                            </div>
                            <p className="text-[11px] text-slate-400 truncate mt-0.5">
                              {item.subtitle}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          {item.meta && (
                            <span className="hidden sm:inline text-[10px] font-mono text-slate-400">
                              {item.meta}
                            </span>
                          )}
                          {isSelected && (
                            <CornerDownLeft className="w-3.5 h-3.5 text-[#34E8B8]" />
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Footer Keyboard Hint Strip */}
            <div className="px-4 py-2.5 border-t border-[#1E293B] bg-[#060B15] flex flex-wrap items-center justify-between gap-2 text-[10px] font-mono text-slate-500">
              <div className="flex items-center gap-3">
                <span>↑↓ Navigate</span>
                <span>↵ Open / Inspect</span>
                <span>ESC Close</span>
              </div>
              <span className="text-[#34E8B8] inline-flex items-center gap-1">
                <Sparkles className="w-3 h-3" />
                Denial Control Room
              </span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export { CommandPalette as PavonAIBridgeModal };
