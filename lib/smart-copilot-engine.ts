import carcData from "@/data/carc-rarc.json";
import {
  BUNDLING_MODIFIER_RULES,
  MEDICAL_NECESSITY_LCD,
  PAYER_RULES,
  SAMPLE_837P_PRESETS,
  isValidNpi,
  scrubEdi837pBatch,
  DEMO_EVALUATION_DATE,
  todayIsoUtc,
} from "@/lib/pre-clearinghouse-engine";
import {
  PAYER_BOT_PLAYBOOKS,
  findPayerBotByQuery,
  runBattleOfBotsSimulation,
} from "@/lib/battle-of-bots-engine";
import {
  GROUP_CODE_RULES,
  NSA_IDR_PLAYBOOK,
  PAYER_DENIAL_PLAYBOOKS,
  RARC_DICTIONARY,
  SPECIALTY_MODIFIER_GUIDE,
} from "@/lib/denial-knowledge-base";
import {
  FRONTLINE_PAYER_TRAPS,
  INDUSTRY_2026_BENCHMARKS,
} from "@/lib/field-intelligence-data";
import {
  PLB_RECOUPMENT_CODES,
  CLEARINGHOUSE_277CA_REJECTIONS,
  STATE_PROMPT_PAY_STATUTES,
  SPECIALTY_DENIAL_PLAYBOOKS,
  CMS_0057_F_RULEBOOK,
} from "@/lib/rcm-expanded-knowledge";
import { buildArCommandSnapshot } from "@/lib/ar-command-engine";

export interface CopilotMemory {
  payerId?: string;
  payerName?: string;
  timelyLimitDays?: number;
  carc?: string;
  cpt?: string;
  icd10?: string;
  npi?: string;
  dollarAmount?: number;
  ageDays?: number;
  dos?: string;
  playbookId?: string;
  turns: number;
}

export type CopilotIntent =
  | "EDI_837P_SCRUB"
  | "EDI_835_AUDIT"
  | "BATTLE_OF_BOTS"
  | "APPEAL_GENERATION"
  | "P2P_SCRIPT"
  | "EHR_PREVENTION"
  | "ARBITRAGE_ROI"
  | "NPI_LUHN_CHECK"
  | "TIMELY_FILING_CLOCK"
  | "NCCI_MODIFIER"
  | "MEDICARE_APPEAL_HIERARCHY"
  | "RARC_LOOKUP"
  | "GROUP_CODE_BILLING"
  | "NSA_IDR_ARBITRATION"
  | "CMS_0057_FUTURE_RCM"
  | "FRONTLINE_FIELD_TRAP"
  | "PAYER_PLAYBOOK_GUIDE"
  | "PLB_RECOUPMENT_DEFENSE"
  | "REJECTION_277CA_DIAGNOSIS"
  | "STATE_PROMPT_PAY_DEMAND"
  | "SPECIALTY_DENIAL_PLAYBOOK"
  | "AR_COMMAND_INTELLIGENCE"
  | "PAVAN_BRIDGE_IDENTITY"
  | "CARC_DIAGNOSIS"
  | "GENERAL_RCM_TRIAGE";

export interface SmartCopilotResponse {
  intent: CopilotIntent;
  confidencePct: number;
  detectedEntities: string[];
  headline: string;
  text: string;
  spokenText: string;
  categoryHintId: string;
  carcBadge: string;
  specialistOwner: string;
  overturnRateLabel: string;
  overturnPercent: number;
  riskLabel: string;
  rootCauseSummary: string;
  citationSummary: string;
  copyableArtifact?: {
    title: string;
    content: string;
  };
  followUpSuggestions: Array<{
    label: string;
    query: string;
  }>;
  updatedMemory: CopilotMemory;
}

interface CarcEntry {
  code: string;
  name: string;
  groupCode: string;
  category: string;
  frequency: string;
  description: string;
  rootCause: string;
  prevention: string;
  appealSuccessRate: string;
  actionType: string;
  commonRARCs: string[];
  avgDollarImpact: string;
  payerPrevalence: string;
  industryCitation: string;
  legalBasis: string;
  appealStrategy: string;
}

const PAYER_DIRECTORY: Array<{
  aliases: string[];
  id: string;
  name: string;
  timelyDays: number;
  appealDays: number;
  policyNote: string;
}> = [
  {
    aliases: ["uhc", "united", "unitedhealthcare", "87726", "optum"],
    id: "87726",
    name: "UnitedHealthcare",
    timelyDays: 90,
    appealDays: 180,
    policyNote: "Strict 90-day initial filing limit & MPG medical policy enforcement.",
  },
  {
    aliases: ["bcbs", "blue cross", "bluecross", "blueshield", "anthem", "00590"],
    id: "00590",
    name: "BlueCross BlueShield",
    timelyDays: 180,
    appealDays: 180,
    policyNote: "180-day initial window; regional home/host BlueCard routing.",
  },
  {
    aliases: ["aetna", "cvs health"],
    id: "60054",
    name: "Aetna Commercial",
    timelyDays: 90,
    appealDays: 180,
    policyNote: "90-day timely limit + Clinical Policy Bulletins (CPBs).",
  },
  {
    aliases: ["cigna", "evernorth", "pxdx"],
    id: "62308",
    name: "Cigna",
    timelyDays: 90,
    appealDays: 180,
    policyNote: "PxDx algorithmic edits target E/M & diagnostic LCD specificity.",
  },
  {
    aliases: ["medicare advantage", "part c", "ma plan", "humana"],
    id: "MA-PART-C",
    name: "Medicare Advantage (Part C)",
    timelyDays: 60,
    appealDays: 60,
    policyNote: "CMS-0057-F 72h urgent / 7d standard prior-auth & WOL for non-par providers.",
  },
  {
    aliases: ["medicare", "part b", "mac", "novitas", "palmetto", "noridian", "cms"],
    id: "MEDICARE-B",
    name: "Medicare Part B MAC",
    timelyDays: 365,
    appealDays: 120,
    policyNote: "365d initial limit; 5-level statutory escalation (CMS-20027 / QIC / OMHA ALJ).",
  },
];

const CPT_PROFILES: Record<string, { label: string; avgCharge: number }> = {
  "99214": { label: "Established Office E/M Level 4", avgCharge: 220 },
  "99213": { label: "Established Office E/M Level 3", avgCharge: 170 },
  "72148": { label: "MRI Lumbar Spine w/o Contrast", avgCharge: 1850 },
  "70553": { label: "MRI Brain w/ & w/o Contrast", avgCharge: 2400 },
  "73721": { label: "MRI Lower Extremity Joint", avgCharge: 1680 },
  "27447": { label: "Total Knee Arthroplasty", avgCharge: 28400 },
  "22853": { label: "Spine Biomechanical Cage Device", avgCharge: 8700 },
  "22612": { label: "Lumbar Posterior Arthrodesis", avgCharge: 14500 },
  "45385": { label: "Colonoscopy w/ Snare Polypectomy", avgCharge: 2890 },
  "45380": { label: "Colonoscopy w/ Biopsy", avgCharge: 1950 },
  "11102": { label: "Tangential Skin Biopsy", avgCharge: 240 },
  "20610": { label: "Major Joint Aspiration / Injection", avgCharge: 310 },
};

const CARC_TO_CAT_HINT: Record<string, string> = {
  "197": "auth",
  "50": "med-necessity",
  "57": "med-necessity",
  "151": "med-necessity",
  "16": "missing-info",
  "97": "bundling",
  "59": "bundling",
  "4": "bundling",
  "29": "timely-filing",
  "22": "coordination",
  "23": "coordination",
  "204": "benefit-exhaust",
  "96": "benefit-exhaust",
  "18": "duplicate",
  "185": "credentialing",
  "206": "credentialing",
  "252": "attachments-adr",
  "253": "attachments-adr",
  "272": "step-therapy-specialty",
  "27": "eligibility-termination",
  "26": "eligibility-termination",
  "45": "underpayment-variance",
};

function findCarcEntry(rawCarc: string | undefined): CarcEntry | undefined {
  if (!rawCarc) return undefined;
  const normalizedNum = rawCarc.replace(/^(CO|PR|OA|PI)-?/i, "");
  return (carcData as CarcEntry[]).find(
    (c) =>
      c.code.toLowerCase() === rawCarc.toLowerCase() ||
      c.code.replace(/^[A-Z]+-/, "") === normalizedNum
  );
}

function parseDollarAmount(query: string): number | undefined {
  const m = query.match(/\$\s*([\d,]+(?:\.\d+)?)\s*([km])?/i);
  if (!m) return undefined;
  const base = parseFloat(m[1].replace(/,/g, ""));
  if (!Number.isFinite(base)) return undefined;
  const suffix = (m[2] || "").toLowerCase();
  if (suffix === "k") return Math.round(base * 1000);
  if (suffix === "m") return Math.round(base * 1000000);
  return Math.round(base);
}

function parseAgeDays(query: string): { ageDays?: number; dos?: string } {
  const daysMatch = query.match(/\b(\d{1,4})\s*(?:days?|d)\s*(?:old|ago|elapsed|since|past)?\b/i);
  if (daysMatch) {
    return { ageDays: Number(daysMatch[1]) };
  }
  const isoMatch = query.match(/\b(202\d-\d{2}-\d{2})\b/);
  if (isoMatch) {
    const [y, m, d] = isoMatch[1].split("-").map(Number);
    const refMs = Date.UTC(2026, 11, 5);
    const dosMs = Date.UTC(y, m - 1, d);
    return {
      dos: isoMatch[1],
      ageDays: Math.max(0, Math.floor((refMs - dosMs) / 86_400_000)),
    };
  }
  const compactMatch = query.match(/\b(202\d[01]\d[0-3]\d)\b/);
  if (compactMatch) {
    const s = compactMatch[1];
    const y = Number(s.slice(0, 4));
    const m = Number(s.slice(4, 6));
    const d = Number(s.slice(6, 8));
    const refMs = Date.UTC(2026, 11, 5);
    const dosMs = Date.UTC(y, m - 1, d);
    return {
      dos: `${s.slice(0, 4)}-${s.slice(4, 6)}-${s.slice(6, 8)}`,
      ageDays: Math.max(0, Math.floor((refMs - dosMs) / 86_400_000)),
    };
  }
  return {};
}

function parseQuick835(rawEdi: string) {
  const segments = rawEdi
    .split(/[~;\n]+/)
    .map((s) => s.trim())
    .filter(Boolean);
  let payerName = "Commercial Payer";
  let claimId = "UNKNOWN";
  let billed = 0;
  let paid = 0;
  let patientResp = 0;
  let adjTotal = 0;
  const casList: Array<{ group: string; code: string; amount: number }> = [];
  const svcs: Array<{ cpt: string; mods: string[]; billed: number; paid: number }> = [];
  const plbs: Array<{ reason: string; ref: string; amount: number }> = [];
  const remarks: string[] = [];

  for (const seg of segments) {
    const els = seg.split("*");
    const tag = els[0]?.toUpperCase();
    if (tag === "N1" && els[1] === "PR" && els[2]) payerName = els[2];
    if (tag === "CLP") {
      claimId = els[1] || claimId;
      billed = parseFloat(els[3] || "0") || 0;
      paid = parseFloat(els[4] || "0") || 0;
      patientResp = parseFloat(els[5] || "0") || 0;
    }
    if (tag === "CAS") {
      const group = els[1] || "CO";
      const code = els[2] || "50";
      const amt = parseFloat(els[3] || "0") || 0;
      casList.push({ group, code, amount: amt });
      if (group === "PR") patientResp = Math.max(patientResp, amt);
      else adjTotal += amt;
    }
    if (tag === "SVC" && els[1]) {
      const p = els[1].split(":");
      svcs.push({
        cpt: p[1] || p[0] || "",
        mods: p.slice(2).filter(Boolean),
        billed: parseFloat(els[2] || "0") || 0,
        paid: parseFloat(els[3] || "0") || 0,
      });
    }
    if ((tag === "MOA" || tag === "LQ") && els[1]) {
      els.slice(1).forEach((x) => {
        if (/^[A-Z]\d+$/i.test(x)) remarks.push(x.toUpperCase());
      });
    }
    if (tag === "PLB" && els.length >= 5) {
      const rParts = (els[3] || "").split(":");
      plbs.push({
        reason: rParts[0] || "WO",
        ref: rParts[1] || "PRIOR-ICN",
        amount: parseFloat(els[4] || "0") || 0,
      });
    }
  }

  return {
    payerName,
    claimId,
    billed,
    paid,
    patientResp,
    adjTotal: adjTotal || Math.max(0, billed - paid - patientResp),
    casList,
    svcs,
    plbs,
    remarks,
    segmentCount: segments.length,
  };
}

function buildEntitiesAndMemory(
  query: string,
  prevMemory: CopilotMemory
): { memory: CopilotMemory; newEntities: string[] } {
  const q = query.toLowerCase();
  const next: CopilotMemory = {
    ...prevMemory,
    turns: prevMemory.turns + 1,
  };
  const found: string[] = [];

  // Payer lookup (check Medicare Advantage before generic Medicare)
  for (const payer of PAYER_DIRECTORY) {
    if (payer.aliases.some((alias) => q.includes(alias))) {
      next.payerId = payer.id;
      next.payerName = payer.name;
      next.timelyLimitDays = payer.timelyDays;
      found.push(`Payer: ${payer.name} (${payer.timelyDays}d timely)`);
      break;
    }
  }

  // CARC match across carcData — use word-boundary token matching so CO-5 never shadows CO-50/CO-55!
  const bareCarcMatch = matchedCarcHelper(query);
  if (bareCarcMatch) {
    next.carc = bareCarcMatch.code;
    found.push(`CARC: ${bareCarcMatch.code}`);
  }

  // CPT match
  for (const cpt of Object.keys(CPT_PROFILES)) {
    if (new RegExp(`\\b${cpt}\\b`).test(q)) {
      next.cpt = cpt;
      found.push(`CPT: ${cpt}`);
      break;
    }
  }
  if (!next.cpt) {
    const anyCpt = query.match(/\bcpt\s*#?:?\s*(\d{5})\b/i);
    if (anyCpt) {
      next.cpt = anyCpt[1];
      found.push(`CPT: ${anyCpt[1]}`);
    }
  }

  // ICD-10 match
  const icdMatch = query.match(/\b([A-TV-Z][0-9][0-9AB](?:\.[0-9A-TV-Z]{1,4}|[0-9A-TV-Z]{1,4})?)\b/);
  if (icdMatch && !/^(CO|PR|OA|PI)/i.test(icdMatch[1])) {
    next.icd10 = icdMatch[1].replace(".", "").toUpperCase();
    found.push(`ICD-10: ${next.icd10}`);
  }

  // NPI match (10 digits)
  const npiMatch = query.match(/\b(\d{10})\b/);
  if (npiMatch) {
    next.npi = npiMatch[1];
    found.push(`NPI: ${next.npi} (${isValidNpi(next.npi) ? "Valid Luhn" : "Invalid Luhn"})`);
  }

  // Dollar amount
  const dollars = parseDollarAmount(query);
  if (dollars !== undefined) {
    next.dollarAmount = dollars;
    found.push(`Value: $${dollars.toLocaleString()}`);
  }

  // Age/DOS
  const ageInfo = parseAgeDays(query);
  if (ageInfo.ageDays !== undefined) {
    next.ageDays = ageInfo.ageDays;
    if (ageInfo.dos) next.dos = ageInfo.dos;
    found.push(`Age: ${ageInfo.ageDays} days`);
  }

  return { memory: next, newEntities: found };
}

export function runSmartCopilotTurn(
  rawQuery: string,
  prevMemory: CopilotMemory = { turns: 0 }
): SmartCopilotResponse {
  const query = rawQuery.trim();
  const q = query.toLowerCase();
  const { memory, newEntities } = buildEntitiesAndMemory(query, prevMemory);

  const activePayer = memory.payerName || "UnitedHealthcare";
  const activeTimelyLimit = memory.timelyLimitDays || 90;
  const activeCarcCode = memory.carc || "CO-197";
  const activeCarcEntry = findCarcEntry(activeCarcCode);
  const activeCpt = memory.cpt || "72148";
  const activeDollars =
    memory.dollarAmount ??
    CPT_PROFILES[activeCpt]?.avgCharge ??
    2400;

  const catHintFromCarc =
    CARC_TO_CAT_HINT[activeCarcCode.replace(/^[A-Z]+-/, "")] || "auth";

  const contextTags = newEntities.length
    ? newEntities
    : [
        `Payer: ${activePayer}`,
        `Code: ${activeCarcCode}`,
        ...(memory.cpt ? [`CPT: ${memory.cpt}`] : []),
      ];

  // 0. PAVON ALWAYS-ON BRIDGE IDENTITY & CAPABILITY BRIEFING
  if (
    q.includes("who are you") ||
    q.includes("your name") ||
    q.includes("what can you do") ||
    ((q.includes("pavon") || q.includes("pavan") || q.includes("bridge")) &&
      !/(co|pr|oa|pi)-\d+|\bnpi\b|837|rarc|nsa|idr|appeal|scrub|timely|bot|pxdx|cotiviti|multiplan|evicore|carelon|claimxten|downcod/i.test(q))
  ) {
    return {
      intent: "PAVAN_BRIDGE_IDENTITY",
      confidencePct: 99,
      detectedEntities: [
        "PavON · Always On the Bridge",
        `${PAYER_BOT_PLAYBOOKS.length} Payer Bots`,
        `CARCs: ${(carcData as CarcEntry[]).length}`,
        `RARCs: ${RARC_DICTIONARY.length}`,
      ],
      headline: "Hey — I'm PavON, Always On Your RCM Bridge",
      text: `⚡ **PavON — Always-On Human Bridge (Scheduling ↔ Auth ↔ 837P ↔ 835 ↔ Appeals)**

Built directly from how **Pavan Raj. G** works end-to-end across US Revenue Cycle — think of me right at the bridge watching every handoff:

• **9-Bot Payer Counter-Intelligence**: Automatically counters **Cigna PxDx**, **eviCore**, **Optum nH Predict**, **ClaimXten**, **E&M Downcoding Bots**, **MultiPlan/Naviguard**, **Cotiviti**, **Carelon/Evolent**, and **Aetna CPB** across **5 autonomous payment vectors** (Pre-Flight 837P -> 140ms Counter-AI -> X12/PLB Patch -> Statutory Hammer -> EHR Vaccine 2FA).
• **Live 6-Gate 837P Pre-Clearinghouse Check**: Paste any raw \`ISA*...\` / \`CLM*...\` claim — I run instant NPI Luhn, Prior Auth, NCCI Bundling, LCD, Timely Filing, & Duplicate Shield checks before payer bots ever touch it.
• **Full Denial Intelligence Graph**: **${(carcData as CarcEntry[]).length} ANSI X12 CARCs**, **${RARC_DICTIONARY.length} Forensic RARCs**, **14 PLB Offset Codes**, **16 277CA Rejections**, **19 State Prompt-Pay Statutes**, **${PAYER_DENIAL_PLAYBOOKS.length} US Payer Playbooks**, & **Federal NSA IDR Arbitration**.
• **Instant Recoverable Outputs**: I draft your ERISA/CMS/NSA/Prompt-Pay demand packets, P2P scripts, and \`\$38 vs \$43\` ROI math on demand.`,
      spokenText: `Hey, I am PavON, Pavan Raj G always on across your revenue cycle bridge inside Denial Control Room, automatically countering all ${PAYER_BOT_PLAYBOOKS.length} major US payer denial bots across 5 autonomous payment pathways.`,
      categoryHintId: "auth",
      carcBadge: "PAVON · ALWAYS ON",
      specialistOwner: "Pavan Raj. G · RCM Specialist",
      overturnRateLabel: "91.4% Yield",
      overturnPercent: 91,
      riskLabel: "End-to-End Bridge",
      rootCauseSummary: "Bridges front-desk access, clinical documentation, clearinghouse 837P gating, and payer 835 appeals.",
      citationSummary: "Pavan Raj. G · HIPAA 5010 X12 · CMS-0057-F · 45 CFR § 149",
      followUpSuggestions: [
        { label: "🛡️ Scrub 837P Batch", query: "Scrub sample X12 837P batch across all 6 pre-clearinghouse gates" },
        { label: "🏷️ Decode RARC MA130", query: "What does RARC MA130 mean on an 835?" },
        { label: "🏥 NSA IDR Arbitration", query: "Explain No Surprises Act QPA audit and Federal IDR timelines" },
      ],
      updatedMemory: memory,
    };
  }

  // 1. LIVE X12 837P 6-GATE SCRUBBER (Raw ISA/CLM/SV1 OR explicit scrub request)
  const is837pRaw = /(CLM|SV1)\*/i.test(query);
  const is837pCommand =
    (q.includes("837") || q.includes("pre-clearinghouse") || q.includes("scrubber") || q.includes("clm_")) &&
    /(scrub|check|batch|gate|test|sample|run)/i.test(query);

  if (is837pRaw || is837pCommand) {
    try {
      const edi = is837pRaw ? query : SAMPLE_837P_PRESETS[0].rawEdi;
      const batch = scrubEdi837pBatch(edi, is837pRaw ? todayIsoUtc() : DEMO_EVALUATION_DATE);
      const firstBad = batch.results.find((r) => r.alert_count > 0) ?? batch.results[0];
      const lines = batch.results
        .map((r) => {
          const carcs = Array.from(new Set(r.alerts.map((a) => a.predicted_carc)));
          const fixes = r.alerts
            .slice(0, 3)
            .map((a) => `   - ${a.gate} (${a.predicted_carc} @ ${a.segment}): ${a.fix_action}`)
            .join("\n");
          return `• **${r.claim_id}** ($${r.total_charge.toFixed(0)} · SHA-256 ${r.fingerprint}): **${r.verdict}** (${r.alert_count} alerts${carcs.length ? ` -> ${carcs.join(", ")}` : ""})${fixes ? `\n${fixes}` : ""}`;
        })
        .join("\n");

      return {
        intent: "EDI_837P_SCRUB",
        confidencePct: 99,
        detectedEntities: [`837P Batch (${batch.claim_count} CLM)`, ...contextTags],
        headline: "6-Gate X12 837P Pre-Clearinghouse Audit Complete",
        text: `🛡️ **6-Gate X12 837P Pre-Clearinghouse Diagnostic**

• **Batch Result**: ${batch.claim_count} claim(s) · **${batch.summary.blocked} Blocked Pre-Flight** ($${batch.summary.blocked_dollars.toLocaleString()}) · **${batch.summary.held_for_ai} AI Policy Hold** · **${batch.summary.passed} Clean** ($${batch.summary.clean_dollars.toLocaleString()})
• **Gates Audited**: NPI Luhn & Enrollment · Prior Auth (REF*G1) · NCCI Modifiers · LCD Necessity · Timely Filing · SHA-256 Duplicate Shield

${lines}`,
        spokenText: `Executed 6-gate X12 837P pre-clearinghouse audit. Blocked ${batch.summary.blocked} defective claim saving ${batch.summary.blocked_dollars} dollars prior to submission, and cleared ${batch.summary.passed} clean claim.`,
        categoryHintId: firstBad.alerts[0]?.predicted_carc.includes("97") ? "bundling" : "auth",
        carcBadge:
          firstBad.alerts.map((a) => a.predicted_carc).slice(0, 2).join(" / ") ||
          "PASS_TO_CLEARINGHOUSE",
        specialistOwner: "Billing & Clearinghouse Lead",
        overturnRateLabel: "100% Pre-Flight Block",
        overturnPercent: 98,
        riskLabel: `$${batch.summary.blocked_dollars.toLocaleString()} Protected`,
        rootCauseSummary:
          firstBad.alerts[0]?.reason ||
          "All 6 pre-clearinghouse rules validated with zero errors.",
        citationSummary: "HIPAA 5010 837P · CMS Luhn NPI · NCCI PTP · SHA-256 Dedupe",
        copyableArtifact: {
          title: "837P Engine JSON Report",
          content: JSON.stringify(batch.results, null, 2),
        },
        followUpSuggestions: [
          { label: "⚔️ Crack Payer Bots on Blocked Claims", query: "Crack the Battle of the Bots on those blocked claims" },
          { label: "📝 Fix NPI & Draft Corrected Action", query: `How do I fix ${firstBad.alerts[0]?.predicted_carc || "CO-197"} in EHR scheduling?` },
          { label: "💰 Appeal vs Write-Off Math", query: `Should we rework or write off $${firstBad.total_charge}?` },
        ],
        updatedMemory: {
          ...memory,
          carc: firstBad.alerts[0]?.predicted_carc.split(" ")[0] || memory.carc,
          dollarAmount: firstBad.total_charge,
        },
      };
    } catch {
      // Fall through cleanly if malformed ISA header
    }
  }

  // 2. LIVE X12 835 REMITTANCE & PLB RAW FILE AUDIT
  if (/(CLP|CAS|BPR|SVC)\*/i.test(query) || /PLB\*[^*\s]+\*\d{8}\*/i.test(query)) {
    const parsed835 = parseQuick835(query);
    const firstCas = parsed835.casList[0];
    const codeStr = firstCas ? `${firstCas.group}-${firstCas.code}` : "CO-50";
    const carcInfo = findCarcEntry(codeStr);
    return {
      intent: "EDI_835_AUDIT",
      confidencePct: 98,
      detectedEntities: [
        `835 Claim #${parsed835.claimId}`,
        `Payer: ${parsed835.payerName}`,
        `CARC: ${codeStr}`,
      ],
      headline: `ANSI 835 Deconstruction — Claim #${parsed835.claimId}`,
      text: `📡 **Live ANSI X12 835 Remittance & PLB Forensic Audit**

• **Claim & Payer**: #${parsed835.claimId} · **${parsed835.payerName}** (${parsed835.segmentCount} segments parsed)
• **Cash Breakdown**: Billed **$${parsed835.billed.toFixed(2)}** · Paid **$${parsed835.paid.toFixed(2)}** · Adverse Adjustment **$${parsed835.adjTotal.toFixed(2)}** · PR **$${parsed835.patientResp.toFixed(2)}**
${parsed835.plbs.length ? `• **⚠️ PLB Takeback Detected**: ${parsed835.plbs.map((p) => `${p.reason} on ${p.ref} ($${p.amount.toFixed(2)})`).join(", ")}\n` : ""}• **Root Cause (${codeStr})**: ${carcInfo?.rootCause || "Upstream prior-auth, modifier, or medical-necessity variance."}
• **Prescribed Overturn Action**: ${carcInfo?.appealStrategy || "Submit structured CMS-0057-F reconsideration with clinical exhibits."}`,
      spokenText: `Decoded 835 remittance for claim ${parsed835.claimId} from ${parsed835.payerName}. Billed ${parsed835.billed} dollars, paid ${parsed835.paid} dollars, with ${codeStr} adjustment of ${parsed835.adjTotal} dollars.`,
      categoryHintId: CARC_TO_CAT_HINT[firstCas?.code || "50"] || "med-necessity",
      carcBadge: `${codeStr}${parsed835.plbs.length ? " + PLB" : ""}`,
      specialistOwner: parsed835.plbs.length ? "AR Underpayment Analyst" : "Denials & Appeals Specialist",
      overturnRateLabel: carcInfo?.appealSuccessRate || "89.4%",
      overturnPercent: parseFloat(carcInfo?.appealSuccessRate || "89.4") || 89.4,
      riskLabel: `$${parsed835.adjTotal.toLocaleString()} At Risk`,
      rootCauseSummary: carcInfo?.rootCause || "Adverse CAS adjustment isolated from X12 loop.",
      citationSummary: carcInfo?.legalBasis || "ERISA 29 CFR § 2560.503-1 & State Prompt Pay",
      followUpSuggestions: [
        { label: `📝 Draft ${codeStr} Appeal`, query: `Draft the formal appeal letter for this ${codeStr} claim` },
        { label: `📞 Generate P2P Script`, query: `Give me the Peer-to-Peer script for ${parsed835.payerName} ${codeStr}` },
        { label: "⚔️ Counter Payer Bot", query: `How do I crack ${parsed835.payerName} bot denials on ${codeStr}?` },
      ],
      updatedMemory: {
        ...memory,
        payerName: parsed835.payerName,
        carc: codeStr,
        cpt: parsed835.svcs[0]?.cpt || memory.cpt,
        dollarAmount: parsed835.adjTotal || parsed835.billed,
      },
    };
  }

  // 2A-AR. 3-PILLAR A/R COMMAND INTELLIGENCE (276/277 BLACK HOLE, CONTRACT UNDERPAYMENTS, FREQ 7 ROUTING, BPR TIE-OUT, SERIAL TOUCH)
  const isArCommandQuery =
    /\b(276|277\s*(?:status|radar|black|cnof|a4|p3|p4)|claim not on file|cnof|silent underpayment|fee[- ]schedule variance|contract variance|freq(?:uency)?\s*7|corrected claim vs appeal|4[- ]lane|bpr02|bank (?:tie[- ]?out|reconcil)|serial touch|attribution heatmap|a\/r command)\b/i.test(
      q
    );

  if (isArCommandQuery) {
    const snap = buildArCommandSnapshot({ contractMultiplierPct: 145, statePromptPayCode: "TX" });
    const topUnderpay = snap.underpayments[1] ?? snap.underpayments[0];
    const topBlackHole = snap.blackHoleClaims[0];
    const topEscalation = snap.escalationCases[0];

    return {
      intent: "AR_COMMAND_INTELLIGENCE",
      confidencePct: 99,
      detectedEntities: [
        "A/R Command Center",
        `$${snap.summaryKpis.totalRecoverableCashPipeline.toLocaleString()} Pipeline`,
        "276/277 Radar",
        "BPR/PLB Tie-Out",
      ],
      headline: `3-Pillar A/R Command — $${snap.summaryKpis.totalRecoverableCashPipeline.toLocaleString()} Recoverable Pipeline`,
      text: `📊 **PavON™ 3-Pillar A/R Command Intelligence (/ar-command)**

1. **Pillar 1 — Silent Underpayments & 4-Lane Disposition Router**:
   • Caught **$${snap.summaryKpis.silentUnderpaymentsDollars.toLocaleString()}** across **${snap.summaryKpis.silentUnderpaymentCount} paid claims** (\`CLP02=1\`) that silently short-paid contracted allowables (including \`SVC01≠SVC06\` E&M downcoding & dropped implant carve-outs like \`${topUnderpay.claimId}\` -$${topUnderpay.varianceDollars.toLocaleString()}).
   • Routes technical omissions (\`CO-16\`, \`CO-97\`, \`OA-109\`) to **12-day X12 Freq 7 Corrected Claims** (\`CLM05-3=7 + REF*F8\`) instead of 60-day appeals, while protecting \`CO-50\`/\`CO-197\` from \`CO-18\` duplicate loops.

2. **Pillar 2 — 276/277 Black-Hole Radar & Statutory Escalation Clocks**:
   • Intercepted **$${snap.summaryKpis.blackHoleAtRiskDollars.toLocaleString()}** in silent unpaid claims (zero 835 remit), e.g., \`${topBlackHole.claimId}\` (**Day ${topBlackHole.daysSinceSubmit}**, \`STC*A4:35 CNOF\`, ${topBlackHole.daysLeftBeforeCO29}d left before \`CO-29\`) — eliminating **${snap.summaryKpis.payerCallHoursEliminated}h** of payer IVR hold time via automated \`277CA\` POTF packets.
   • Tracks **${snap.summaryKpis.criticalDeadlinesCount} critical statutory clocks <= 7 days** (including \`${topEscalation.claimId}\` T-${topEscalation.daysRemaining}d before Federal NSA IDR cliff).

3. **Pillar 3 — 835-to-Bank BPR/PLB Tie-Out & Anti-Serial-Touch Heatmap**:
   • Penny-accurate bank tie-out: Gross \`CLP04\` **$${snap.bankReconciliation.grossClaimPaymentsClp04.toLocaleString()}** - \`PLB\` Clawbacks/Skims **$${snap.bankReconciliation.totalPlbDeductions.toLocaleString()}** + \`PLB*L6\` Interest **$${snap.bankReconciliation.totalPlbInterestCredits.toLocaleString()}** = \`BPR02\` **$${snap.bankReconciliation.expectedBankDepositBpr02.toLocaleString()}** (**$0.00 variance**).
   • Flagged **${snap.summaryKpis.serialTouchedCount} serial-touched accounts (>= 3 touches without movement)** for immediate Supervisor takeover.`,
      spokenText: `A R Command Center tracks ${snap.summaryKpis.totalRecoverableCashPipeline} dollars across all three pillars: silent fee schedule underpayments, 276 277 black hole claims approaching timely filing cliffs, and penny accurate 835 to bank BPR and PLB reconciliation.`,
      categoryHintId: "underpayment-variance",
      carcBadge: "A/R COMMAND · 3-PILLAR",
      specialistOwner: "Autonomous A/R Command OS",
      overturnRateLabel: `$${snap.summaryKpis.totalRecoverableCashPipeline.toLocaleString()} Pipeline`,
      overturnPercent: 94,
      riskLabel: `${snap.summaryKpis.serialTouchedCount} Serial-Touched`,
      rootCauseSummary:
        "30-40% of aging >60d A/R sits in silent 276/277 limbo, while paid claims leak 1-3% via silent underpayments and wrong-lane appeals waste 45+ days.",
      citationSummary:
        "ANSI X12 276/277 STC · CLM05-3 Freq 7 · 45 CFR § 149.510 NSA IDR · 45 CFR § 162.1602 ACH EFT",
      copyableArtifact: {
        title: `Contract Variance Demand (${topUnderpay.claimId})`,
        content: topUnderpay.demandPacket,
      },
      followUpSuggestions: [
        { label: "⚔️ Counter All 9 Payer Bots", query: "List all 9 payer bots and how DCR counters them toward payment" },
        { label: "⚖️ Fight PLB*WO Clawback", query: "How do I dispute a contested PLB*WO recoupment clawback?" },
        { label: "🌴 TX Prompt-Pay Penalty", query: "Calculate Texas prompt-pay interest penalty on $18,000 unpaid 75 days" },
      ],
      updatedMemory: memory,
    };
  }

  // Pre-detect explicit Payer Bot queries so Cotiviti/MultiPlan/eviCore/ClaimXten/Carelon/Downcoding route to the 9-Bot Counter-Engine
  const isExplicitPayerBotQuery =
    /\b(cotiviti|equian|multiplan|claritev|data isight|naviguard|evicore|carelon|evolent|claimxten|pxdx|nh\s*predict|nhpredict|navihealth|downcod\w*|payer bots?|counter[- ]?bot|battle of.*bots?|all.*bots?)\b/i.test(
      q
    );

  // 2B. X12 835 PLB RECOUPMENT / STEALTH CLAWBACK / VIRTUAL CREDIT CARD DEFENSE
  const plbCodeExplicit = query.match(/\bplb[\s*:_-]*([a-z0-9]{2})\b/i)?.[1]?.toUpperCase();
  const isPlbIntent =
    !isExplicitPayerBotQuery &&
    (Boolean(plbCodeExplicit) ||
      /\b(plb|recoupment|clawback|takeback|cross[- ]?plan offset|forwarding balance|virtual credit card|vcc fee|backup withholding)\b/i.test(
        q
      ));

  if (isPlbIntent) {
    const matchedPlb =
      (plbCodeExplicit &&
        PLB_RECOUPMENT_CODES.find((p) => p.code.toUpperCase() === plbCodeExplicit)) ||
      (q.includes("virtual credit") || q.includes("vcc") || q.includes("origination")
        ? PLB_RECOUPMENT_CODES.find((p) => p.code === "AH")
        : q.includes("forwarding")
        ? PLB_RECOUPMENT_CODES.find((p) => p.code === "FB")
        : q.includes("interest") || q.includes("l6")
        ? PLB_RECOUPMENT_CODES.find((p) => p.code === "L6")
        : q.includes("irs") || q.includes("withholding")
        ? PLB_RECOUPMENT_CODES.find((p) => p.code === "IR")
        : q.includes("unspecified") || q.includes("wu")
        ? PLB_RECOUPMENT_CODES.find((p) => p.code === "WU")
        : PLB_RECOUPMENT_CODES.find((p) => p.code === "WO")) ||
      PLB_RECOUPMENT_CODES[0];

    const demandArtifact = `FORMAL PLB*${matchedPlb.code} RECOUPMENT & ITEMIZATION DEMAND\nPayer: ${activePayer}\nPLB Reason Code: PLB*${matchedPlb.code} — ${matchedPlb.title}\nSample X12 Segment: ${matchedPlb.x12Example}\nStatutory Authority: ${matchedPlb.statutoryCitation}\n\nDemand: Pursuant to applicable state recoupment lookback limits, ERISA fiduciary anti-offsetting mandates, and ANSI X12 835 TR3 reporting requirements, please immediately provide claim-level ICN itemization, written prior notice proof, and refund any unsubstantiated or prohibited offset via standard zero-fee ACH EFT within 15 business days.`;

    return {
      intent: "PLB_RECOUPMENT_DEFENSE",
      confidencePct: 98,
      detectedEntities: [`PLB*${matchedPlb.code}`, matchedPlb.cashImpact, `Payer: ${activePayer}`],
      headline: `PLB*${matchedPlb.code} — ${matchedPlb.title}`,
      text: `🛡️ **X12 835 PLB Recoupment & Offset Defense (\`PLB*${matchedPlb.code}\`)**

• **What It Means**: ${matchedPlb.whatItMeans}
• **Raw X12 Pattern**: \`${matchedPlb.x12Example}\`
• **⚠️ Stealth Trap**: ${matchedPlb.stealthTrap}
• **Recovery Protocol**: ${matchedPlb.recoveryAction}
• **Statutory Authority**: ${matchedPlb.statutoryCitation}`,
      spokenText: `Detected X12 835 P L B code ${matchedPlb.code}, ${matchedPlb.title}. ${matchedPlb.recoveryAction}`,
      categoryHintId: "underpayment",
      carcBadge: `PLB*${matchedPlb.code} · ${matchedPlb.severity.toUpperCase()}`,
      specialistOwner: "AR Recovery & Compliance Lead",
      overturnRateLabel: "High Recovery Leverage",
      overturnPercent: 86,
      riskLabel: matchedPlb.cashImpact.replace("_", " "),
      rootCauseSummary: matchedPlb.stealthTrap,
      citationSummary: matchedPlb.statutoryCitation,
      copyableArtifact: {
        title: `PLB*${matchedPlb.code} Formal Recoupment Demand`,
        content: demandArtifact,
      },
      followUpSuggestions: [
        { label: "⚖️ Check State Lookback Cap", query: "What is Texas prompt-pay interest penalty and recoupment lookback cap?" },
        { label: "💳 Stop PLB*AH VCC Fees", query: "How do we stop PLB*AH virtual credit card origination fees?" },
        { label: "📋 Fix 277CA A7:507", query: "How do I fix clearinghouse 277CA A7:507 rejection?" },
      ],
      updatedMemory: memory,
    };
  }

  // 2C. CLEARINGHOUSE ANSI X12 277CA FRONT-END REJECTION DIAGNOSIS
  const stcCombo = query.match(/\b(a3|a7|a8)\s*[:\/\- ]\s*(\d{2,3})\b/i);
  const is277caIntent =
    Boolean(stcCombo) ||
    /\b(277ca|277\s+reject|clearinghouse reject|front[- ]?end reject|stc\*)\b/i.test(q);

  if (is277caIntent) {
    const comboTarget = stcCombo
      ? `${stcCombo[1].toUpperCase()}:${stcCombo[2]}`
      : null;
    const matched277 =
      (comboTarget &&
        CLEARINGHOUSE_277CA_REJECTIONS.find(
          (r) => r.comboKey.toUpperCase() === comboTarget
        )) ||
      CLEARINGHOUSE_277CA_REJECTIONS.find(
        (r) =>
          (q.includes("ndc") && r.statusCode === "643") ||
          (q.includes("clia") && r.statusCode === "752") ||
          (q.includes("po box") && r.statusCode === "511") ||
          (q.includes("mbi") && r.statusCode === "504") ||
          (q.includes("rendering") && r.statusCode === "508") ||
          (q.includes("referring") && r.statusCode === "152") ||
          (q.includes("balance") && r.statusCode === "400") ||
          (q.includes("cob") && r.statusCode === "496")
      ) ||
      CLEARINGHOUSE_277CA_REJECTIONS[0];

    return {
      intent: "REJECTION_277CA_DIAGNOSIS",
      confidencePct: 98,
      detectedEntities: [`277CA ${matched277.comboKey}`, matched277.failingLoop],
      headline: `277CA STC*${matched277.comboKey} — ${matched277.title}`,
      text: `⚡ **Clearinghouse 277CA Front-End Rejection Fix (\`STC*${matched277.comboKey}\`)**

• **Failing 837P Loop**: \`${matched277.failingLoop}\`
• **Why Clearinghouse Bounced It**: ${matched277.clearinghouseTrigger}
• **60-Second Fix**: ${matched277.exactFix60Sec}
• **Preventive PavON Gate**: ${matched277.preventiveGate}
• **Timely Filing Alert**: Because 277CA rejections bounce *before* payer intake, submit the repaired claim as a **fresh NEW claim** (CLM05-3 = 1) immediately.`,
      spokenText: `Clearinghouse 277 C A code ${matched277.comboKey} triggered on ${matched277.failingLoop}. ${matched277.exactFix60Sec}`,
      categoryHintId: "coding",
      carcBadge: `277CA ${matched277.comboKey}`,
      specialistOwner: "EDI & Clearinghouse Specialist",
      overturnRateLabel: "99% Instant Clean Re-Drop",
      overturnPercent: 99,
      riskLabel: "Pre-Adjudication Reject",
      rootCauseSummary: matched277.clearinghouseTrigger,
      citationSummary: `ANSI X12 005010X214 (277CA) · ${matched277.failingLoop}`,
      copyableArtifact: {
        title: `277CA ${matched277.comboKey} 837P Repair Checklist`,
        content: `277CA Code: STC*${matched277.comboKey}\nIssue: ${matched277.title}\nFailing 837P Loop: ${matched277.failingLoop}\nFix Action: ${matched277.exactFix60Sec}\nResubmission Frequency: CLM05-3 = 1 (Original New Claim — Never Entered Payer System)`,
      },
      followUpSuggestions: [
        { label: "💊 Fix A3:643 NDC Reject", query: "How do I fix 277CA A3:643 NDC rejection on J-codes?" },
        { label: "🏥 Fix A8:496 COB Balance", query: "Fix clearinghouse 277CA A8:496 COB balance error" },
        { label: "🛡️ Run 6-Gate 837P Scrub", query: "Scrub sample X12 837P batch across all 6 pre-clearinghouse gates" },
      ],
      updatedMemory: memory,
    };
  }

  // 2D. US STATE PROMPT-PAY STATUTORY INTEREST CALCULATOR & DEMAND GENERATOR
  const matchedState = STATE_PROMPT_PAY_STATUTES.find((s) => {
    const nameLower = s.jurisdiction.toLowerCase();
    const codeRegex = new RegExp(`\\b${s.stateCode.toLowerCase()}\\b`, "i");
    return q.includes(nameLower) || (s.stateCode !== "CO" && s.stateCode !== "IN" && codeRegex.test(query));
  });
  const isPromptPayIntent =
    /\b(prompt[- ]?pay|statutory interest|late payment interest|interest penalty|recoupment lookback|lookback cap)\b/i.test(
      q
    ) ||
    (Boolean(matchedState) && /\b(interest|penalty|days late|overdue|unpaid|lookback|statute)\b/i.test(q));

  if (isPromptPayIntent) {
    const statute = matchedState || STATE_PROMPT_PAY_STATUTES[0];
    const calcAmount = memory.dollarAmount ?? 14500;
    const calcDaysUnpaid = memory.ageDays ?? 72;
    const daysLate = Math.max(0, calcDaysUnpaid - statute.electronicDays);
    const interestOwed =
      daysLate > 0
        ? (calcAmount * (statute.annualAprEstimate / 100) * daysLate) / 365
        : 0;
    const txPenalty =
      statute.stateCode === "TX" && daysLate > 0
        ? daysLate <= 45
          ? Math.min(calcAmount * 0.5, 100000)
          : Math.min(calcAmount, 200000)
        : 0;
    const demandLetter = `STATUTORY PROMPT-PAY INTEREST DEMAND — ${statute.jurisdiction.toUpperCase()}\nStatute: ${statute.statuteCitation}\nClean Electronic Claim Deadline: ${statute.electronicDays} days | Paper: ${statute.paperDays} days\nClaim Amount: $${calcAmount.toLocaleString()} | Days Unpaid: ${calcDaysUnpaid}d (${daysLate}d past statutory deadline)\nAccrued Statutory Interest (${statute.annualAprEstimate}% APR): $${interestOwed.toFixed(2)}${txPenalty > 0 ? `\nTexas Tiered Statutory Penalty: $${txPenalty.toFixed(2)}` : ""}\nRecoupment Lookback Cap: ${statute.recoupmentLookback}\n\nDemand: Remit principal plus statutory interest via ACH EFT (PLB*L6) within 10 business days or this clean claim will be escalated to the State Department of Insurance. (${statute.erisaNote})`;

    return {
      intent: "STATE_PROMPT_PAY_DEMAND",
      confidencePct: 98,
      detectedEntities: [
        `Jurisdiction: ${statute.jurisdiction}`,
        `Deadline: ${statute.electronicDays}d EDI`,
        `${statute.annualAprEstimate}% APR`,
      ],
      headline: `${statute.jurisdiction} Prompt-Pay Law & Interest Calculation`,
      text: `⚖️ **${statute.jurisdiction} Prompt-Pay & Recoupment Lookback Intelligence**

• **Clean Claim Window**: **${statute.electronicDays} days** electronic (${statute.paperDays} days paper)
• **Statutory Penalty Rate**: **${statute.interestRateLabel}**
• **Live Calculation** ($${calcAmount.toLocaleString()} unpaid ${calcDaysUnpaid}d -> **${daysLate}d late**): Est. Interest **+$${interestOwed.toFixed(2)}**${txPenalty > 0 ? ` + TX Statutory Penalty **+$${txPenalty.toLocaleString()}**` : ""}
• **Recoupment Lookback Cap**: **${statute.recoupmentLookback}** (bars stale \`PLB*WO\` clawbacks!)
• **Statute**: \`${statute.statuteCitation}\`
• **Enforcement Note**: ${statute.enforcementLeverage} *(${statute.erisaNote})*`,
      spokenText: `${statute.jurisdiction} requires electronic clean claims paid within ${statute.electronicDays} days under ${statute.statuteCitation}. At ${statute.annualAprEstimate} percent APR on ${calcAmount} dollars unpaid ${calcDaysUnpaid} days, estimated statutory interest is ${interestOwed.toFixed(0)} dollars.`,
      categoryHintId: "timely",
      carcBadge: `${statute.stateCode} · ${statute.annualAprEstimate}% APR`,
      specialistOwner: "Payer Contracting & Regulatory Lead",
      overturnRateLabel: `${statute.electronicDays}d Statutory Clock`,
      overturnPercent: 92,
      riskLabel: `Lookback: ${statute.recoupmentLookback}`,
      rootCauseSummary: statute.enforcementLeverage,
      citationSummary: statute.statuteCitation,
      copyableArtifact: {
        title: `${statute.jurisdiction} Prompt-Pay Demand Paragraph`,
        content: demandLetter,
      },
      followUpSuggestions: [
        { label: "🌴 California 15% APR", query: "Calculate California prompt-pay interest on $25,000 unpaid 90 days" },
        { label: "🗽 New York Prompt-Pay", query: "What is New York prompt-pay interest and recoupment lookback limit?" },
        { label: "🛡️ Fight PLB*WO Clawback", query: "How do I dispute a contested PLB*WO recoupment clawback?" },
      ],
      updatedMemory: memory,
    };
  }

  // 2E. SPECIALTY DENIAL PLAYBOOKS (ORTHO, ONCOLOGY/INFUSION, CARDIOLOGY, TELEHEALTH, ASC, ED/NSA)
  const matchedSpec = SPECIALTY_DENIAL_PLAYBOOKS.find((sp) => {
    if (sp.id === "ortho-spine") return /\b(ortho|orthopedic|spine|27447|22633|22853|implant)\b/i.test(q);
    if (sp.id === "oncology-infusion") return /\b(oncology|infusion|chemo|j-code|j9271|jw|jz|buy[- ]and[- ]bill|biosimilar)\b/i.test(q);
    if (sp.id === "cardiology-imaging") return /\b(cardiology|evicore|carelon|nuclear stress|mri playbook|echo|93306)\b/i.test(q);
    if (sp.id === "behavioral-telehealth") return /\b(behavioral|telehealth|psychotherapy|pos 02|pos 10|90837|mhpaea|mental health parity)\b/i.test(q);
    if (sp.id === "asc-facility-837i") return /\b(asc|ub-04|ub04|837i|revenue code|0278|opps|apc)\b/i.test(q);
    if (sp.id === "emergency-oon-nsa") return /\b(emergency medicine|99285|pi-45|qpa repricing|multiplan)\b/i.test(q);
    return false;
  });

  if (
    !isExplicitPayerBotQuery &&
    matchedSpec &&
    /\b(playbook|specialty|denial|how to|fight|coding|modifier|trap|prevent|cms-0057|rule)\b/i.test(q)
  ) {
    const cmsHighlight = CMS_0057_F_RULEBOOK[0];
    return {
      intent: "SPECIALTY_DENIAL_PLAYBOOK",
      confidencePct: 96,
      detectedEntities: [matchedSpec.specialty, ...matchedSpec.topCarcs.slice(0, 3)],
      headline: `${matchedSpec.specialty} — Denial Defense Playbook`,
      text: `🩺 **${matchedSpec.specialty} Playbook (Avg Denial Risk: ${matchedSpec.avgDenialDollar})**

• **High-Risk CPTs**: ${matchedSpec.topCpts.join(", ")} | **Top CARCs**: ${matchedSpec.topCarcs.join(", ")}
• **Dominant Payer Trap**: ${matchedSpec.dominantPayerTrap}
• **Coding & Modifier Rule**: ${matchedSpec.codingModifierRule}
• **Pre-Flight EHR Vaccine**: ${matchedSpec.preFlightVaccine}
• **Statutory Overturn Playbook**: ${matchedSpec.overturnPlaybook}
• **2026–2027 CMS-0057-F Leverage**: ${cmsHighlight.title} (${cmsHighlight.effectiveDate})`,
      spokenText: `${matchedSpec.specialty} denial defense playbook loaded. Average denial risk is ${matchedSpec.avgDenialDollar}. ${matchedSpec.overturnPlaybook}`,
      categoryHintId: "auth",
      carcBadge: matchedSpec.topCarcs.slice(0, 2).join(" / "),
      specialistOwner: `${matchedSpec.specialty.split(" ")[0]} RCM Lead`,
      overturnRateLabel: `Avg Risk ${matchedSpec.avgDenialDollar}`,
      overturnPercent: 85,
      riskLabel: matchedSpec.topCarcs.join(", "),
      rootCauseSummary: matchedSpec.dominantPayerTrap,
      citationSummary: `${matchedSpec.specialty} · CMS-0057-F · 89 FR 8758`,
      copyableArtifact: {
        title: `${matchedSpec.specialty} Defense Playbook`,
        content: `SPECIALTY: ${matchedSpec.specialty}\nCPTs: ${matchedSpec.topCpts.join(", ")}\nCARCs: ${matchedSpec.topCarcs.join(", ")}\nTrap: ${matchedSpec.dominantPayerTrap}\nCoding Rule: ${matchedSpec.codingModifierRule}\nVaccine: ${matchedSpec.preFlightVaccine}\nOverturn: ${matchedSpec.overturnPlaybook}`,
      },
      followUpSuggestions: [
        { label: "💊 Oncology J-Code Playbook", query: "Show oncology infusion J-code JW/JZ denial playbook" },
        { label: "🧠 Telehealth POS 10 Playbook", query: "Show behavioral health telehealth POS 02/10 denial playbook" },
        { label: "⚡ PI-45 QPA & NSA IDR", query: "How do I fight a PI-45 QPA underpayment under No Surprises Act?" },
      ],
      updatedMemory: memory,
    };
  }

  // 3. LIVE CMS NPI LUHN VALIDATION
  if (memory.npi && (q.includes("npi") || q.includes("luhn") || q.includes("credential") || q.includes("check"))) {
    const valid = isValidNpi(memory.npi);
    const enrolledUHC = PAYER_RULES["87726"].enrolled_npis.includes(memory.npi);
    const enrolledBCBS = PAYER_RULES["00590"].enrolled_npis.includes(memory.npi);
    return {
      intent: "NPI_LUHN_CHECK",
      confidencePct: 99,
      detectedEntities: contextTags,
      headline: `CMS NPI Luhn & Enrollment Verification (${memory.npi})`,
      text: `🪪 **Live CMS NPI Checksum (Prefix 80840) & Roster Lookup**

• **NPI**: \`${memory.npi}\` -> **${valid ? "✅ VALID CMS Luhn Checksum" : "❌ INVALID CMS Luhn Checksum (Will Trigger CO-16)"}**
• **Simulated Payer Roster Status**:
  - UnitedHealthcare (87726): **${enrolledUHC ? "✅ Enrolled Active" : "❌ Not on Active Roster (CO-185 Risk)"}**
  - BlueCross BlueShield (00590): **${enrolledBCBS ? "✅ Enrolled Active" : "❌ Not on Active Roster (CO-185 Risk)"}**
• **Action**: ${!valid ? "Correct the 10-digit rendering/billing NPI in EHR Provider Master before releasing 837P Gate 1." : !enrolledUHC || !enrolledBCBS ? "Hold claims for non-enrolled payer plans or verify CAQH / 855R effective date." : "Cleared for Gate 1 across active demo rosters."}`,
      spokenText: `NPI ${memory.npi} ${valid ? "passed" : "failed"} CMS Luhn validation.`,
      categoryHintId: valid ? "credentialing" : "missing-info",
      carcBadge: valid ? (enrolledUHC ? "PASS GATE 1" : "CARC CO-185") : "CARC CO-16",
      specialistOwner: "Patient Access & Credentialing",
      overturnRateLabel: valid ? "84.2%" : "99% Preventable",
      overturnPercent: valid ? 84.2 : 99,
      riskLabel: "Pre-Flight Gate 1",
      rootCauseSummary: valid
        ? "Luhn check digit valid; check payer-specific effective enrollment date."
        : "Invalid check digit in NM1*82 or NM1*85 causes immediate front-end clearinghouse rejection.",
      citationSummary: "CMS NPI 80840 Luhn Standard · CAQH ProView / 855R",
      followUpSuggestions: [
        { label: "🛡️ Test in 837P Batch", query: "Scrub sample X12 837P batch across all 6 pre-clearinghouse gates" },
        { label: "📝 Draft CO-185 Appeal", query: "Draft a CO-185 retroactive credentialing appeal letter" },
      ],
      updatedMemory: memory,
    };
  }

  // 4. ECONOMIC ARBITRAGE: "APPEAL OR WRITE OFF?" / $ AMOUNT ROI (must run BEFORE APPEAL_GENERATION!)
  if (
    q.includes("write off") ||
    q.includes("write-off") ||
    q.includes("worth appealing") ||
    q.includes("worth it") ||
    q.includes("arbitrage") ||
    q.includes("or write") ||
    (memory.dollarAmount !== undefined &&
      !q.includes("draft") &&
      !q.includes("letter") &&
      (q.includes("appeal") || q.includes("rework") || q.includes("cost") || q.includes("roi") || q.includes("claims")))
  ) {
    const winProb =
      (parseFloat(activeCarcEntry?.appealSuccessRate || "89") || 89) / 100;
    const expectedRecovery = Number((activeDollars * winProb).toFixed(2));
    const manualNet = Number((expectedRecovery - 43.0).toFixed(2));
    const dcrNet = Number((expectedRecovery - 0.38).toFixed(2));
    const batch100Net = Math.round(dcrNet * 100);
    const manualWouldAbandon = activeDollars <= 55;

    return {
      intent: "ARBITRAGE_ROI",
      confidencePct: 98,
      detectedEntities: contextTags,
      headline: `Appeal vs Write-Off Arbitrage ($${activeDollars.toLocaleString()} Claim)`,
      text: `💰 **Live Expected-Yield Arbitrage Calculation (${activeCarcCode} · $${activeDollars.toLocaleString()})**

• **Formula**: Expected Recovery = $${activeDollars.toLocaleString()} × ${(winProb * 100).toFixed(1)}% win rate = **$${expectedRecovery.toLocaleString()}**
• **Manual Billing Team ($43.00 cost / 34m touch)**: Net Yield = **$${manualNet.toLocaleString()}** -> ${manualWouldAbandon ? "**❌ ABANDONED (Negative/Zero ROI — Payer Bot Wins!)**" : "⚠️ Slow margin erosion"}
• **DCR Autonomous Shield ($0.38 cost / 140ms)**: Net Yield = **+$${dcrNet.toLocaleString()}/claim** (**113.2x** cheaper than manual)
• **100-Claim Batch Impact**: **+$${batch100Net.toLocaleString()} net recovered** using bulk automated reconsideration + Pre-837P Gate blocking.`,
      spokenText: `On a ${activeDollars} dollar ${activeCarcCode} claim, manual rework at 43 dollars yields ${manualNet} dollars, whereas DCR Autonomous Shield at 38 cents nets plus ${dcrNet} dollars.`,
      categoryHintId: catHintFromCarc,
      carcBadge: `${activeCarcCode} · ${manualWouldAbandon ? "CRACK MICRO-TRAP" : "HIGH-YIELD"}`,
      specialistOwner: "AR Follow-Up & Underpayment Analyst",
      overturnRateLabel: `${(winProb * 100).toFixed(1)}% Expected`,
      overturnPercent: Math.round(winProb * 100),
      riskLabel: `+$${batch100Net.toLocaleString()} / 100 claims`,
      rootCauseSummary:
        "Payer bots calibrate denial dollar amounts below the $43 human rework threshold to force silent write-offs.",
      citationSummary: "Expected Yield Formula: ($ Claim × P_overturn) - Marginal Rework Cost",
      followUpSuggestions: [
        { label: "⚔️ Open Micro-PLB Siphon Sim", query: "Simulate the micro-PLB siphon bot battle in Autonomous mode" },
        { label: "📝 Draft Bulk Reconsideration", query: "Draft the formal appeal letter for this claim" },
      ],
      updatedMemory: memory,
    };
  }

  // 5. FOLLOW-UP: CONTEXT-AWARE APPEAL LETTER SYNTHESIS
  if (
    (q.includes("draft") || (q.includes("write") && !q.includes("write off") && !q.includes("write-off")) || q.includes("letter") || q.includes("template")) &&
    (q.includes("appeal") || q.includes("reconsider") || q.includes("rebuttal") || prevMemory.turns > 0)
  ) {
    const cptLabel = CPT_PROFILES[activeCpt]?.label || `CPT ${activeCpt}`;
    const letter = `FORMAL RECONSIDERATION & REGULATORY APPEAL (${activeCarcCode})

TO: ${activePayer} Claims & Medical Review Appeals Unit
RE: Procedure ${activeCpt} (${cptLabel}) | Disputed Amount: $${activeDollars.toLocaleString()}.00
${memory.icd10 ? `DIAGNOSIS CODE: ICD-10 ${memory.icd10}\n` : ""}REASON CODE DISPUTED: ${activeCarcCode}${activeCarcEntry ? ` — ${activeCarcEntry.name}` : ""}

Dear Appeals Review Director:

Provider formally appeals the adverse determination (${activeCarcCode}) issued by ${activePayer}.

1. Clinical & Policy Basis:
${activeCarcEntry?.appealStrategy || "Enclosed clinical documentation satisfies all medical necessity and administrative requirements."}

2. Regulatory & CMS-0057-F Compliance Notice:
Pursuant to ${activeCarcEntry?.legalBasis || "ERISA 29 C.F.R. § 2560.503-1"} and CMS-0057-F automated utilization-review standards, adverse determinations require individualized review of enclosed records by a qualified reviewer with explicit clinical rationale — not standalone automated claim batching.

3. Demand:
Overturn ${activeCarcCode} and remit full contracted allowable of $${activeDollars.toLocaleString()}.00 within your statutory prompt-pay window.

Prepared via Denial Control Room Causal Copilot (Synthetic Portfolio Demo — Human Supervisor Sign-Off Required)`;

    return {
      intent: "APPEAL_GENERATION",
      confidencePct: 97,
      detectedEntities: [`Context Memory Active`, ...contextTags],
      headline: `Custom ${activePayer} Appeal Packet (${activeCarcCode})`,
      text: `📝 **Synthesized ${activePayer} Appeal Letter (${activeCarcCode} · CPT ${activeCpt})**

• **Tailored Using Memory**: Payer **${activePayer}** · Reason **${activeCarcCode}** · Procedure **CPT ${activeCpt}** · Value **$${activeDollars.toLocaleString()}**
• **Legal Authority Cited**: ${activeCarcEntry?.legalBasis || "ERISA 29 CFR § 2560.503-1"} + CMS-0057-F Oversight

Click **"Copy Appeal Packet"** below to copy the complete ready-to-review letter.`,
      spokenText: `Generated tailored ${activeCarcCode} appeal packet for ${activePayer} covering CPT ${activeCpt} valued at ${activeDollars} dollars.`,
      categoryHintId: catHintFromCarc,
      carcBadge: `APPEAL · ${activeCarcCode}`,
      specialistOwner: "Denials & Appeals Specialist",
      overturnRateLabel: activeCarcEntry?.appealSuccessRate || "91.4%",
      overturnPercent: parseFloat(activeCarcEntry?.appealSuccessRate || "91.4") || 91.4,
      riskLabel: `$${activeDollars.toLocaleString()} Claim`,
      rootCauseSummary:
        activeCarcEntry?.rootCause ||
        "Missing clinical rationale / auth linkage between scheduling and 837P submission.",
      citationSummary: activeCarcEntry?.legalBasis || "ERISA § 503 · CMS-0057-F",
      copyableArtifact: {
        title: `${activePayer} ${activeCarcCode} Appeal Letter`,
        content: letter,
      },
      followUpSuggestions: [
        { label: "📞 Generate P2P Call Script", query: "Write the Peer-to-Peer physician script for this same claim" },
        { label: "🛡️ Build EHR Prevention Rule", query: "How do I prevent this denial inside EHR scheduling permanently?" },
        { label: "⏱️ Check Timely Filing Clock", query: "Check the timely filing deadline window for this payer" },
      ],
      updatedMemory: memory,
    };
  }

  // 6. FOLLOW-UP: PEER-TO-PEER (P2P) MEDICAL DIRECTOR SCRIPT
  if (q.includes("p2p") || q.includes("peer") || q.includes("medical director") || q.includes("talking point")) {
    const cptLabel = CPT_PROFILES[activeCpt]?.label || `CPT ${activeCpt}`;
    const script = `PEER-TO-PEER (P2P) MEDICAL DIRECTOR CALL SCRIPT
Target Payer: ${activePayer} | Denial: ${activeCarcCode} | Procedure: CPT ${activeCpt} (${cptLabel})

1. Opening Clinical Anchor (First 30 Seconds):
   "Dr. [Reviewer], thank you for taking this expedited P2P regarding ${activePayer} denial ${activeCarcCode} for ${cptLabel} ($${activeDollars.toLocaleString()})."

2. Clinical Exception & Conservative Failure Proof:
   - Point directly to encounter HPI dates showing conservative therapy trial (>= 6 weeks PT / pharmacotherapy) OR acute red-flag neurological/emergent onset.
   - Reference ${activeCarcEntry?.legalBasis || "published LCD/NCD & MCG guidelines"} directly matching patient comorbidities${memory.icd10 ? ` (${memory.icd10})` : ""}.

3. Anti-Bot Regulatory Close:
   - "Confirm for the utilization record whether this adverse determination was reviewed by a clinician in the same/similar specialty and document the exact clinical criteria unmet."`;

    return {
      intent: "P2P_SCRIPT",
      confidencePct: 97,
      detectedEntities: [`Context Memory Active`, ...contextTags],
      headline: `P2P Medical Director Call Script (${activePayer})`,
      text: `📞 **Executive Peer-to-Peer (P2P) Rebuttal Script (${activePayer} · ${activeCarcCode})**

• **Target**: ${activePayer} Utilization Review Medical Director
• **3-Part Clinical Strategy**: Anchor clinical urgency in 30s -> Prove conservative trial / Prudent Layperson exception -> Require specialty-matched clinical attestation on the record.
• **Packet Ready**: Use **"Copy Appeal Packet"** below for the full verbatim call script.`,
      spokenText: `Prepared structured Peer-to-Peer script for ${activePayer} ${activeCarcCode} denial covering CPT ${activeCpt}.`,
      categoryHintId: catHintFromCarc,
      carcBadge: `P2P · ${activeCarcCode}`,
      specialistOwner: "Prior Auth & Clinical UR Lead",
      overturnRateLabel: "94.2% P2P Win",
      overturnPercent: 94.2,
      riskLabel: `$${activeDollars.toLocaleString()} Rescue`,
      rootCauseSummary:
        "Medical necessity / auth disputes require physician-level clinical exception framing before final determination locks.",
      citationSummary: "45 CFR § 147.138 · CMS-0057-F · MCG Clinical Guidelines",
      copyableArtifact: {
        title: `${activePayer} P2P Physician Script`,
        content: script,
      },
      followUpSuggestions: [
        { label: "📝 Convert to Written Appeal", query: "Draft the formal written appeal letter for this claim" },
        { label: "⚔️ Simulate Bot vs Bot", query: "Simulate this payer bot scenario against DCR Shield" },
      ],
      updatedMemory: memory,
    };
  }

  // 7. TIMELY FILING CLOCK CALCULATOR (with Payer + DOS/Age awareness!)
  if (q.includes("timely") || q.includes("filing") || q.includes("deadline") || memory.ageDays !== undefined) {
    const age = memory.ageDays;
    const isExpired = age !== undefined && age > activeTimelyLimit;
    const isWarnZone =
      age !== undefined && !isExpired && age >= Math.floor(activeTimelyLimit * 0.75);
    const remaining = age !== undefined ? activeTimelyLimit - age : null;

    return {
      intent: "TIMELY_FILING_CLOCK",
      confidencePct: 98,
      detectedEntities: contextTags,
      headline: `Timely Filing Clock — ${activePayer} (${activeTimelyLimit}d Rule)`,
      text: `⏱️ **Statutory Timely Filing & 277CA Proof Analysis (${activePayer})**

• **${activePayer} Initial Limit**: **${activeTimelyLimit} calendar days** from Date of Service (Appeal Window: **${PAYER_DIRECTORY.find((p) => p.name === activePayer)?.appealDays || 180} days** from EOB).
${
  age !== undefined
    ? `• **Your Claim Age (${memory.dos || `${age}d`})**: ${
        isExpired
          ? `**🔴 EXPIRED by ${Math.abs(remaining!)} days** (${age} > ${activeTimelyLimit}d) — Gate 5 triggers **CO-29 BLOCK**. Must attach original **ANSI 277CA / 999** proving timely submission!`
          : isWarnZone
          ? `**🟠 URGENT RISK ZONE**: ${age}/${activeTimelyLimit} days used (**${remaining} days left**) — Release immediately via priority clearinghouse lane.`
          : `**🟢 WITHIN WINDOW**: ${age}/${activeTimelyLimit} days used (**${remaining} days remaining**).`
      }\n`
    : "• **Benchmark Clocks**: UHC/Aetna/Cigna = 90d · BCBS = 180d · Medicare Part B = 365d · Medicare Advantage = 60d.\n"
}• **Legal Proof Burden**: Certified mail cards fail. Produce ANSI **X12 277CA Accepted STC** or **999 Functional Ack** proving transmission prior to 23:59 on Day ${activeTimelyLimit}.`,
      spokenText:
        age !== undefined
          ? `${activePayer} permits ${activeTimelyLimit} days. At ${age} days elapsed, the claim is ${isExpired ? "past deadline and requires 277CA proof of timely transmission" : `${remaining} days from cutoff`}.`
          : `${activePayer} enforces a ${activeTimelyLimit} day initial timely filing deadline, requiring ANSI 277CA clearinghouse acceptance as proof.`,
      categoryHintId: "timely-filing",
      carcBadge: isExpired ? "CO-29 EXPIRED" : "CARC CO-29",
      specialistOwner: "AR Follow-Up & Underpayment Analyst",
      overturnRateLabel: "87.5% w/ 277CA",
      overturnPercent: 87.5,
      riskLabel: `${activeTimelyLimit}d Payer Window`,
      rootCauseSummary:
        "Claims stall between EHR billing release and secondary crossover without 277CA watchdog alerts.",
      citationSummary: "ANSI 277CA Proof of Transmission · ERISA 29 CFR § 2560.503-1",
      followUpSuggestions: [
        { label: "📝 Draft CO-29 Override Letter", query: "Draft the formal CO-29 timely filing override letter" },
        { label: "🔄 Compare vs Medicare (365d)", query: "What if the payer is Medicare Part B instead?" },
      ],
      updatedMemory: { ...memory, carc: "CO-29" },
    };
  }

  // 8. 9-BOT PAYER COUNTER-INTELLIGENCE & MULTI-VECTOR AUTONOMOUS RECOVERY
  const matchedBotPlaybook = findPayerBotByQuery(query);
  const asksAllBots =
    /\b(all|every|list|overview|9)\b.*\b(payer\s*)?bots?\b/i.test(q) ||
    /\bpayer\s*bots?\b.*\b(counter|react|payment|all)\b/i.test(q);

  if (
    isExplicitPayerBotQuery ||
    Boolean(
      matchedBotPlaybook &&
        /\b(bot|counter|crack|fight|defend|react|stop|beat|downcod|clawback|repricing|audit|cpb|pxdx|predict|evicore|carelon|evolent|claimxten|cotiviti|multiplan|naviguard)\b/i.test(
          q
        )
    ) ||
    q.includes("battle") ||
    q.includes("bot") ||
    q.includes("cms-0057") ||
    q.includes("0057") ||
    q.includes("asymmetry") ||
    q.includes("siphon") ||
    q.includes("rubber stamp")
  ) {
    if (asksAllBots && !matchedBotPlaybook) {
      const botCatalogSummary = PAYER_BOT_PLAYBOOKS.map(
        (pb, idx) =>
          `${idx + 1}. **${pb.name}** (\`${pb.targetCarcs.slice(0, 3).join(", ")}\` · ${pb.attackLatency}) — **${pb.multiVectorPaymentYieldPct}%** DCR multi-vector payment yield`
      ).join("\n");

      return {
        intent: "BATTLE_OF_BOTS",
        confidencePct: 99,
        detectedEntities: [`${PAYER_BOT_PLAYBOOKS.length} Payer Bots`, "5 Autonomous Vectors", ...contextTags],
        headline: `All ${PAYER_BOT_PLAYBOOKS.length} US Payer Bots Wired Into DCR Autonomous Recovery`,
        text: `⚔️ **Complete ${PAYER_BOT_PLAYBOOKS.length}-Bot US Payer Counter-Intelligence Matrix**

DCR automatically detects every major payer denial algorithm and executes **5 parallel/sequential payment vectors** (Pre-Flight 837P Block -> 140ms Clinical Counter-AI -> X12/PLB/277CA Patch -> Federal NSA/CMS-0057-F/State Prompt-Pay Hammer -> Closed-Loop EHR Vaccine with 2FA sign-off):

${botCatalogSummary}

Pick any bot below to inspect its exact claim-attack signature, all 5 autonomous DCR recovery vectors, and copyable legal demand packet.`,
        spokenText: `Denial Control Room OS now counters all ${PAYER_BOT_PLAYBOOKS.length} major US payer denial bots automatically across 5 payment vectors: Cigna PxDx, eviCore, Optum nH Predict, ClaimXten, E and M downcoding bots, MultiPlan and Naviguard, Cotiviti clawbacks, Carelon and Evolent, and Aetna CPB stall bots.`,
        categoryHintId: "med-necessity",
        carcBadge: `${PAYER_BOT_PLAYBOOKS.length} BOTS · ARMED`,
        specialistOwner: "Autonomous 5-Vector Counter-Bot OS",
        overturnRateLabel: "95.5% Avg Payment Yield",
        overturnPercent: 96,
        riskLabel: "5 Vectors Armed",
        rootCauseSummary: "Payer bots automate bulk rejections, silent E&M downcodes, OON QPA haircuts, and retrospective PLB clawbacks at ~$0.02/claim.",
        citationSummary: "CMS-0057-F · Federal NSA IDR · ERISA § 404/503 · State Prompt-Pay & Lookback Caps",
        followUpSuggestions: [
          { label: "🛡️ Counter Cotiviti Clawbacks", query: "How does DCR automatically counter Cotiviti clawback bots?" },
          { label: "⚖️ Counter MultiPlan OON QPA", query: "How does DCR counter MultiPlan and Naviguard OON repricing bots?" },
          { label: "📉 Counter E&M Downcoding", query: "How does DCR counter Cigna and Aetna E&M downcoding bots?" },
        ],
        updatedMemory: memory,
      };
    }

    const scenarioId = matchedBotPlaybook?.id ?? PAYER_BOT_PLAYBOOKS[0].id;
    const sim = runBattleOfBotsSimulation({
      scenarioId,
      defenseTier: "autonomous",
      claimVolume: 500,
      avgClaimValue: activeDollars,
    });

    const vectorsMarkdown = sim.autonomousReactionVectors
      .map(
        (v, i) =>
          `  ${i + 1}. **${v.channelLabel}** (${v.paymentImpactLabel}${v.requires2FA ? " · 2FA Signed" : ""}): ${v.autonomousAction} — *Patch:* \`${v.x12OrFhirPatch}\``
      )
      .join("\n");

    const attackSteps = sim.scenario.howBotCountersClaim
      .map((step, i) => `  • Step ${i + 1}: ${step}`)
      .join("\n");

    return {
      intent: "BATTLE_OF_BOTS",
      confidencePct: 99,
      detectedEntities: [sim.scenario.botCode, ...sim.scenario.targetCarcs.slice(0, 3), ...contextTags],
      headline: `Countering ${sim.scenario.name} (${sim.metrics.multiVectorPaymentRatePct}% Payment Yield)`,
      text: `⚔️ **Autonomous 5-Vector Defense vs. ${sim.scenario.name}**

• **Payer Bot Signature**: ${sim.scenario.payerTacticTitle} (${sim.scenario.attackLatency} · Vendors: ${sim.scenario.payerVendors.join(", ")} · Targets \`${sim.scenario.targetCarcs.join(", ")}\`)
• **How This Bot Counters Claims**:
${attackSteps}

• **DCR 5-Vector Autonomous Reaction Toward Payment**:
${vectorsMarkdown}

• **Statutory Hammer**: ${sim.scenario.cms0057Clause}
• **500-Claim Simulated Payment Impact**: **$${sim.metrics.netProtectedDollars.toLocaleString()} Defended** (${sim.metrics.multiVectorPaymentRatePct}% total yield) · **$${sim.metrics.costPerReworkDollars.toFixed(2)}/claim** vs $43 manual (**${sim.metrics.asymmetryMultiplier}x edge**) · **${sim.metrics.staffHoursSaved} Staff Hrs Freed**.`,
      spokenText: `Countering ${sim.scenario.name} across all 5 autonomous DCR payment vectors. Pre-flight 837P gates block ${sim.metrics.interceptedPre837p} vulnerable claims at zero days A R, while our 140 millisecond counter bot, X12 patcher, and statutory escalation drive ${sim.metrics.multiVectorPaymentRatePct} percent recovery, defending ${sim.metrics.netProtectedDollars} dollars.`,
      categoryHintId: "med-necessity",
      carcBadge: `${sim.scenario.targetCarcs[0]} · 5-VECTOR ARMED`,
      specialistOwner: "Autonomous 5-Vector Counter-Bot OS",
      overturnRateLabel: `${sim.metrics.multiVectorPaymentRatePct}% Payment Yield`,
      overturnPercent: Math.round(sim.metrics.multiVectorPaymentRatePct),
      riskLabel: `$${sim.metrics.netProtectedDollars.toLocaleString()} Defended`,
      rootCauseSummary: sim.scenario.exploitedFriction,
      citationSummary: sim.scenario.cms0057Clause,
      copyableArtifact: {
        title: `Counter-Bot Rebuttal & Statutory Packet (${sim.scenario.name})`,
        content: sim.scenario.sampleAppealRebuttal,
      },
      followUpSuggestions: [
        { label: "🛡️ List All 9 Payer Bots", query: "List all 9 payer bots and how DCR counters them toward payment" },
        { label: "⚖️ Counter MultiPlan OON QPA", query: "How does DCR counter MultiPlan and Naviguard OON repricing bots?" },
        { label: "📉 Counter E&M Downcoding", query: "How does DCR counter Cigna and Aetna E&M downcoding bots?" },
      ],
      updatedMemory: {
        ...memory,
        playbookId: sim.scenario.id,
        carc: sim.scenario.targetCarcs[0],
      },
    };
  }

  // 9. NCCI BUNDLING / MODIFIERS / ICD-10 LCD CHECK (word-boundary safe so CO-252 never matches "25")
  const explicitCarcInQuery = matchedCarcHelper(query);
  const asksModifier =
    /\b(?:ncci|bundl\w*|unbundl\w*|ptp)\b/i.test(query) ||
    /\bmodifier\s*(?:25|59|76|77|xs|xe|xp|xu|50|51)?\b/i.test(query) ||
    /\bmod\s*(?:25|59|76|77|xs|xe|xp|xu)\b/i.test(query) ||
    /\b(?:xs|xe|xp)\b/i.test(query);

  if (
    asksModifier &&
    (!explicitCarcInQuery ||
      ["97", "59", "4"].includes(explicitCarcInQuery.code.replace(/^[A-Z]+-/, "")))
  ) {
    const matchingRule = BUNDLING_MODIFIER_RULES.find(
      (r) => r.cptA === activeCpt || r.cptB === activeCpt
    );
    return {
      intent: "NCCI_MODIFIER",
      confidencePct: 97,
      detectedEntities: contextTags,
      headline: "CMS NCCI Bundling & Distinct Modifier Engine",
      text: `🧩 **NCCI PTP Columnar Edits & Clinical Modifier Guidance**

${
  matchingRule
    ? `• **Matched CPT Rule**: **CPT ${matchingRule.cptA} + ${matchingRule.cptB}** requires **Modifier ${matchingRule.requiredModifier}** on ${matchingRule.cptA} (${matchingRule.rationale}).\n`
    : ""
}• **Modifier Indicator Rules**:
  - **Indicator 0 (Never Separable)**: Do NOT bypass with Modifier 59/XS — triggers audit / False Claims Act risk.
  - **Indicator 1 (Permitted with Distinct Rationale)**: Unbundle using **Modifier XS** (separate anatomical organ/structure), **XE** (separate encounter), **XP** (distinct practitioner), or **Modifier 25** (significant separately identifiable E/M on minor procedure DOS).
• **Duplicate Repeats**: Same-day repeat diagnostic/surgical procedure requires **Modifier 76** (same MD) or **77** (different MD) rather than CO-18 rejection.`,
      spokenText:
        "For NCCI Modifier Indicator 1 edits, append Modifier XS for distinct organs or Modifier 25 for significant separate E and M services. Never override Indicator 0 pairs.",
      categoryHintId: "bundling",
      carcBadge: "CARC CO-97 · NCCI",
      specialistOwner: "Medical Coder & CDI Auditor",
      overturnRateLabel: "91.8%",
      overturnPercent: 91.8,
      riskLabel: "$3,450 / Claim",
      rootCauseSummary:
        "E/M or secondary lesion CPT billed without distinct procedural modifier triggers CO-97.",
      citationSummary: "CMS NCCI Policy Manual Ch. 1 Sec. E",
      followUpSuggestions: [
        { label: "📝 Draft CO-97 Modifier Appeal", query: "Draft the formal CO-97 Modifier 25 / XS appeal letter" },
        { label: "🛡️ Run 837P Gate 3 Check", query: "Scrub sample X12 837P batch across all 6 pre-clearinghouse gates" },
      ],
      updatedMemory: { ...memory, carc: "CO-97" },
    };
  }

  // 10. 5-LEVEL MEDICARE APPEAL HIERARCHY
  if (
    q.includes("hierarchy") ||
    q.includes("5 level") ||
    q.includes("five level") ||
    q.includes("alj") ||
    q.includes("qic") ||
    q.includes("redetermination") ||
    q.includes("appeals council") ||
    q.includes("roadmap")
  ) {
    return {
      intent: "MEDICARE_APPEAL_HIERARCHY",
      confidencePct: 98,
      detectedEntities: contextTags,
      headline: "5-Level Federal Medicare Appeals Escalation",
      text: `🏛️ **5-Level Statutory Medicare Appeals Roadmap**

1. **Level 1 — MAC Redetermination** (CMS-20027): Submit within **120d** of remit · 60d decision.
2. **Level 2 — QIC Reconsideration** (CMS-20033): Submit within **180d** · ⚠️ **Evidentiary Lockout Rule** — 100% of clinical exhibits must enter at Level 2 or are barred at Level 3.
3. **Level 3 — OMHA ALJ Hearing**: **60d** limit · **>= $180 AIC** · Neutral de novo clinical hearing (72%+ provider win rate with full record).
4. **Level 4 — Medicare Appeals Council**: **60d** limit · 90d error-of-law review.
5. **Level 5 — U.S. Federal District Court**: **60d** limit · **>= $1,870 AIC**.`,
      spokenText:
        "The 5-level Medicare appeals path spans Level 1 MAC Redetermination at 120 days, Level 2 QIC Reconsideration at 180 days where all evidence locks in, Level 3 ALJ hearing over 180 dollars, Appeals Council, and Federal District Court.",
      categoryHintId: "auth",
      carcBadge: "5-LEVEL MEDICARE",
      specialistOwner: "Denials & Appeals Specialist",
      overturnRateLabel: "72%+ at ALJ L3",
      overturnPercent: 86,
      riskLabel: "AIC $180+ / $1,870+",
      rootCauseSummary:
        "Providers lose Level 3 ALJ hearings mostly by missing the Level 2 QIC Evidentiary Lockout rule.",
      citationSummary: "42 CFR § 405.940 – § 405.1130 · CMS-20027 / 20033",
      followUpSuggestions: [
        { label: "📝 Draft Level 1/2 Appeal", query: "Draft the formal written appeal letter for this claim" },
        { label: "📞 P2P Before ALJ Escalation", query: "Generate P2P Medical Director call script" },
      ],
      updatedMemory: { ...memory, payerName: "Medicare Part B MAC", timelyLimitDays: 365 },
    };
  }

  // 10B. FORENSIC RARC CODE DECODER (N704, MA130, M76, N770, etc.)
  const rarcMatch = query.toUpperCase().match(/\b(MA\d{2,3}|M\d{2,3}|N\d{1,3})\b/);
  if (rarcMatch) {
    const matchedRarc = RARC_DICTIONARY.find((r) => r.code === rarcMatch[1]);
    if (matchedRarc) {
      return {
        intent: "RARC_LOOKUP",
        confidencePct: 98,
        detectedEntities: contextTags,
        headline: `ANSI RARC ${matchedRarc.code} Forensic Translation`,
        text: `🏷️ **Remittance Advice Remark Code: ${matchedRarc.code} (${matchedRarc.category})**

• **Official Meaning**: ${matchedRarc.description}
• **Systemic Trigger**: ${matchedRarc.rootCause}
• **Exact Next-Step Cure**: ${matchedRarc.exactAction}
• **Paired CARCs**: ${matchedRarc.pairedCarcs.join(", ")} ${matchedRarc.urgent ? "⚠️ *(High Compliance / Appeal-Dismissal Trap!)*" : ""}`,
        spokenText: `RARC ${matchedRarc.code} means ${matchedRarc.description}. Required action: ${matchedRarc.exactAction}`,
        categoryHintId: "missing-info",
        carcBadge: `RARC ${matchedRarc.code}`,
        specialistOwner: "EDI 835 / Denials Specialist",
        overturnRateLabel: matchedRarc.urgent ? "Priority SLA" : "Standard Clean Cure",
        overturnPercent: 93,
        riskLabel: `Pairs w/ ${matchedRarc.pairedCarcs[0] || "CO-16"}`,
        rootCauseSummary: matchedRarc.rootCause,
        citationSummary: `X12 835 RARC Registry · Paired: ${matchedRarc.pairedCarcs.join(", ")}`,
        followUpSuggestions: [
          { label: `🔍 Inspect ${matchedRarc.pairedCarcs[0] || "CO-197"}`, query: `Explain how to cure ${matchedRarc.pairedCarcs[0] || "CO-197"}` },
          { label: "⚖️ CO vs PR Patient Billing", query: "When can we balance bill a patient for CO vs PR vs OA?" },
        ],
        updatedMemory: {
          ...memory,
          carc: matchedRarc.pairedCarcs[0] || memory.carc,
        },
      };
    }
  }

  // 10C. GROUP CODE LEGAL BALANCE BILLING (CO vs PR vs OA vs PI)
  if (
    (q.includes("group code") || q.includes("balance bill") || q.includes("bill the patient") || q.includes("bill patient")) ||
    ((q.includes("co ") || q.includes("co-")) && q.includes("pr ") && q.includes("oa"))
  ) {
    return {
      intent: "GROUP_CODE_BILLING",
      confidencePct: 97,
      detectedEntities: contextTags,
      headline: "HIPAA 835 Group Code Legal Balance-Billing Matrix",
      text: `⚖️ **Group Code Financial Liability Authority (\`CO\` vs \`PR\` vs \`OA\` vs \`PI\`)**

${GROUP_CODE_RULES.map(
  (g) =>
    `• **${g.code} — ${g.title}** | Bill Patient? **${g.canBillPatient}**\n  - *Rule*: ${g.financialAction}`
).join("\n")}`,
      spokenText: "Contractual Obligation CO and Payer Initiated PI generally prohibit patient balance billing. Patient Responsibility PR allows patient billing after verifying coverage and ABNs, while OA requires secondary COB or direct-pay check recovery.",
      categoryHintId: "eligibility",
      carcBadge: "CO / PR / OA / PI",
      specialistOwner: "Compliance & AR Recovery Lead",
      overturnRateLabel: "100% Audit Safe",
      overturnPercent: 100,
      riskLabel: "CMS / NSA Ban Guard",
      rootCauseSummary: "Misclassifying CO/PI as Patient Responsibility violates provider agreements and federal No Surprises Act rules.",
      citationSummary: "45 CFR § 149 · Medicare Participating Agreement · X12 835 CAS Group Codes",
      followUpSuggestions: [
        { label: "🏥 No Surprises Act (NSA) IDR", query: "Explain No Surprises Act QPA audit and Federal IDR timelines" },
        { label: "🏷️ Decode RARC MA130", query: "What does RARC MA130 mean on an 835 remit?" },
      ],
      updatedMemory: memory,
    };
  }

  // 10D. FEDERAL NO SURPRISES ACT (NSA) & IDR ARBITRATION
  if (q.includes("no surprises") || q.includes("nsa") || q.includes("idr") || q.includes("qpa") || q.includes("open negotiation") || q.includes("out of network") || q.includes("out-of-network")) {
    return {
      intent: "NSA_IDR_ARBITRATION",
      confidencePct: 97,
      detectedEntities: contextTags,
      headline: "Federal No Surprises Act (NSA) & IDR Arbitration Playbook",
      text: `🏛️ **Out-of-Network QPA Audit & Federal IDR Clocks (45 CFR § 149.510)**

${NSA_IDR_PLAYBOOK.map(
  (s) =>
    `${s.step}. **${s.phase}** (*${s.statutoryClock}*)\n   ${s.actionRequired}`
).join("\n")}`,
      spokenText: "Under the Federal No Surprises Act, do not balance bill emergency or ancillary out-of-network patients above in-network cost sharing. Launch 30-business-day Open Negotiation immediately, then file Federal IDR within 4 business days after negotiation closes.",
      categoryHintId: "auth",
      carcBadge: "PI-45 / OA-121 · NSA",
      specialistOwner: "Out-of-Network & IDR Negotiator",
      overturnRateLabel: "81%+ IDR Win Rate",
      overturnPercent: 84,
      riskLabel: "$9,200 Avg Dispute",
      rootCauseSummary: "Providers forfeit 81%+ Federal IDR awards when missing strict 30-business-day Open Negotiation + 4-day IDR clocks.",
      citationSummary: "45 CFR § 149.510 · Texas Medical Ass'n v. HHS (TMA III/IV)",
      followUpSuggestions: [
        { label: "🏷️ Inspect RARC N770", query: "What does RARC N770 mean?" },
        { label: "🔍 Check PI-204 / OA-121", query: "How to dispute OA-121 indemnification adjustment?" },
      ],
      updatedMemory: { ...memory, carc: "OA-121" },
    };
  }

  // 10D-2. CMS-0057-F (2026-2027 FHIR CRD/DTR/PAS), SILENT DOWNCODING & PRE-DROP CDI VACCINE
  if (
    q.includes("0057") ||
    q.includes("cms-0057") ||
    q.includes("da vinci") ||
    q.includes("crd") ||
    q.includes("dtr") ||
    q.includes("pas api") ||
    q.includes("downcod") ||
    q.includes("underpay") ||
    q.includes("co-45 variance") ||
    q.includes("cdi query") ||
    q.includes("non-leading")
  ) {
    const isDowncode = q.includes("downcod") || q.includes("underpay") || q.includes("co-45");
    return {
      intent: "CMS_0057_FUTURE_RCM",
      confidencePct: 98,
      detectedEntities: contextTags,
      headline: isDowncode
        ? "Silent E&M Downcoding & CO-45 Underpayment Sentinel"
        : "CMS-0057-F (2026–2027) FHIR Prior Auth & Upstream Prevention Playbook",
      text: isDowncode
        ? `Silent 835 Revenue Leak Interception (2026–2027 Payer-Bot Audit Defense)

1. Algorithmic E&M Downcoding (99214 -> 99213 / 99285 -> 99284): Payer bots silently pay CLP02=1 on a lower CPT code so standard denial queues never catch the leak. Compare billed SV101 against remitted SVC01 on every 835 before auto-posting.
2. Hidden CO-45 Contractual Underpayments: Always cross-check CLP04 + PR responsibility against the active 2026 contracted fee schedule before writing off CO-45.
3. Counter-Action: Auto-draft AMA MDM Level-4 or Federal Prudent Layperson (ACA § 2719A) reconsiderations whenever variance exceeds $25.`
        : `CMS-0057-F Federal Prior Authorization & 2027 FHIR API Playbook

1. Jan 1, 2026 Mandates (LIVE): Impacted payers (MA, Medicaid/CHIP, ACA QHP) must decide urgent prior auths within 72 hours, standard requests within 7 calendar days, and supply a specific clinical denial rationale.
2. Jan 1, 2027 Mandates (FHIR Go-Live): Payers must deploy HL7 FHIR Da Vinci APIs — CRD (Coverage Requirements Discovery at order time), DTR (Documentation Templates & Rules), and PAS (Prior Authorization Support JSON replacing fax/278), plus CY2027 MIPS attestation.
3. Critical Scope Exclusion: Prescription drugs (medical or pharmacy benefit) are explicitly excluded from CMS-0057-F medical PA APIs — route oncology/specialty drugs via NCPDP ePA + JW/JZ waste verification.`,
      spokenText: isDowncode
        ? "Payer bots increasingly hide revenue leaks inside paid claims via silent E and M downcoding and inflated CO-45 adjustments. Compare every billed SV1 code and contracted fee schedule against remitted SVC and CLP04 amounts before auto-posting."
        : "Under CMS-0057-F, payers are bound to 72-hour urgent and 7-day standard prior authorization clocks with mandatory specific clinical rationales, and must launch HL7 FHIR Da Vinci CRD, DTR, and PAS APIs by January 1, 2027. Note that prescription drugs are excluded and route via ePA.",
      categoryHintId: isDowncode ? "underpayment-variance" : "auth",
      carcBadge: isDowncode ? "CO-45 / E&M Variance" : "CMS-0057-F · FHIR PAS",
      specialistOwner: isDowncode
        ? "Contract Variance & Coding Audit Lead"
        : "Prior Auth Interoperability & Upstream RCA Lead",
      overturnRateLabel: isDowncode ? "86% Variance Recovery" : "-71% Preventable CO-197",
      overturnPercent: 88,
      riskLabel: isDowncode ? "$142K–$318K/yr Hidden Leak" : "Jan 1, 2027 Federal Go-Live",
      rootCauseSummary: isDowncode
        ? "Auto-posting CLP02=1 claims without SV1-to-SVC code and fee-schedule validation permanently leaks 1.5–3% net revenue."
        : "Manual portal submissions miss 72h/7d SLA enforcement and fail to embed payer LCD documentation rules at order entry.",
      citationSummary: isDowncode
        ? "AMA CPT MDM Guidelines · ACA § 2719A Prudent Layperson · ERISA 29 CFR § 2560.503-1"
        : "CMS-0057-F Final Rule · 42 CFR § 422.568 · HL7 Da Vinci CRD / DTR / PAS",
      followUpSuggestions: [
        { label: "🛡️ Catch Silent Downcoding", query: "How do I catch silent E&M downcoding and CO-45 underpayments?" },
        { label: "⚡ Run 6-Gate 837P Scrub", query: "Scrub sample X12 837P batch across all 6 pre-clearinghouse gates" },
      ],
      updatedMemory: { ...memory, carc: isDowncode ? "CO-45" : "CO-197" },
    };
  }

  // 10D-3. FRONTLINE FIELD INTELLIGENCE & 2025-2026 INDUSTRY BENCHMARKS (Reddit, AAPC, Kodiak, Experian, HFMA)
  const matchedTrap = FRONTLINE_PAYER_TRAPS.find((t) => {
    if (t.id === "records-black-hole" && (q.includes("never received") || q.includes("275") || q.includes("black hole") || q.includes("pwk"))) return true;
    if (t.id === "co16-rarc-suppression" && (q.includes("container code") || q.includes("suppressed rarc"))) return true;
    if (t.id === "ma-two-midnight-downgrade" && (q.includes("two-midnight") || q.includes("two midnight") || q.includes("observation downgrade") || q.includes("4201"))) return true;
    if (t.id === "sepsis-drg-validation" && (q.includes("sepsis") || q.includes("drg 871") || q.includes("drg downgrade") || q.includes("clinical validation"))) return true;
    if (t.id === "caqh-120-silent-drop" && (q.includes("caqh") || q.includes("120 day") || q.includes("120-day") || q.includes("silent denial") || q.includes("re-attest"))) return true;
    if (t.id === "aca-grace-period-clawback" && (q.includes("grace period") || q.includes("aca exchange") || q.includes("retroactive termination") || q.includes("156.270"))) return true;
    if (t.id === "plb-phantom-recoupment" && (q.includes("plb") || q.includes("recoupment") || q.includes("clawback") || q.includes("takeback"))) return true;
    if (t.id === "cob-pingpong-telehealth" && (q.includes("ping pong") || q.includes("ping-pong") || q.includes("pos 10") || q.includes("pos 02") || q.includes("modifier 93"))) return true;
    return false;
  });

  if (matchedTrap || q.includes("experian") || q.includes("kodiak") || q.includes("state of claims") || q.includes("48.4") || q.includes("field intel")) {
    if (matchedTrap) {
      return {
        intent: "FRONTLINE_FIELD_TRAP",
        confidencePct: 98,
        detectedEntities: [...contextTags, ...matchedTrap.carcCodes],
        headline: `Frontline Payer Trap: ${matchedTrap.title}`,
        text: `Field Intelligence Signal (${matchedTrap.sourceSignal})

Frontline Reality: ${matchedTrap.frontlineReality}

Why Teams Lose: ${matchedTrap.whyTeamsLose}

Proven Counter-Playbook:
${matchedTrap.provenCounterPlaybook.map((s, i) => `${i + 1}. ${s}`).join("\n")}`,
        spokenText: `Frontline RCM teams frequently hit ${matchedTrap.title}. ${matchedTrap.provenCounterPlaybook[0]}`,
        categoryHintId: "auth",
        carcBadge: matchedTrap.carcCodes.join(" · "),
        specialistOwner: `${matchedTrap.domain} Lead`,
        overturnRateLabel: "Battle-Tested Fix",
        overturnPercent: 90,
        riskLabel: matchedTrap.financialRisk,
        rootCauseSummary: matchedTrap.whyTeamsLose,
        citationSummary: matchedTrap.sourceSignal,
        copyableArtifact: {
          title: `Escalation Template — ${matchedTrap.carcCodes[0]}`,
          content: matchedTrap.copyableActionTemplate,
        },
        followUpSuggestions: [
          { label: "📊 2025–2026 Industry Benchmarks", query: "Show Experian State of Claims and Kodiak 2026 denial statistics" },
          { label: "🏛️ CMS-0057-F 2027 Playbook", query: "How does CMS-0057-F FHIR CRD DTR PAS work?" },
        ],
        updatedMemory: { ...memory, carc: matchedTrap.carcCodes[0] },
      };
    }

    return {
      intent: "FRONTLINE_FIELD_TRAP",
      confidencePct: 97,
      detectedEntities: contextTags,
      headline: "Verified 2025–2026 US Healthcare RCM Denial Benchmarks",
      text: `Live Industry Field Benchmarks (Experian Health · Kodiak Solutions · AHA · KFF)

${INDUSTRY_2026_BENCHMARKS.map((b) => `• ${b.metric} — ${b.label} (${b.source}): ${b.detail}`).join("\n")}`,
      spokenText: "According to Kodiak Solutions, US hospital revenue leakage surged 25 percent to 48.4 billion dollars. Experian Health reports 75 percent of providers see rising denials, and KFF data shows over 80 percent of Medicare Advantage appeals win when actually pursued.",
      categoryHintId: "auth",
      carcBadge: "$48.4B Leakage · 2026",
      specialistOwner: "VP Revenue Cycle Intelligence",
      overturnRateLabel: "~80%+ MA Appeal Win",
      overturnPercent: 84,
      riskLabel: "+25% YoY Leakage Spike",
      rootCauseSummary: "Clinical denials, shifting payer rules (78%), and manual rework (90%) are outpacing reactive billing teams.",
      citationSummary: "Experian Health State of Claims · Kodiak Solutions · AHA · KFF",
      followUpSuggestions: [
        { label: "🛡️ Two-Midnight MA Downgrades", query: "How do I fight Medicare Advantage Two-Midnight observation downgrades?" },
        { label: "📋 CAQH 120-Day Silent Drops", query: "How do I fix CAQH 120-day re-attestation CO-185 silent denials?" },
      ],
      updatedMemory: memory,
    };
  }

  // 10E. PAYER-SPECIFIC PLAYBOOK & SPECIALTY MODIFIER GUIDANCE (Telehealth, DMEPOS, 340B, BlueCard)
  const matchedPlaybook = PAYER_DENIAL_PLAYBOOKS.find(
    (p) =>
      q.includes(p.id.split("-")[0]) ||
      q.includes(p.payerName.split(" ")[0].toLowerCase()) ||
      q.includes("tricare") && p.id === "tricare" ||
      q.includes("medicaid") && p.id === "medicaid" ||
      q.includes("bluecard") && p.id === "bcbs"
  );
  if (
    (matchedPlaybook &&
      (q.includes("playbook") ||
        q.includes("trap") ||
        q.includes("appeal window") ||
        q.includes("policy") ||
        q.includes("bluecard") ||
        q.includes("pxdx") ||
        q.includes("cpb") ||
        q.includes("tricare"))) ||
    (!matchedCarcHelper(query) &&
      (q.includes("telehealth") ||
        q.includes("pos 10") ||
        q.includes("pos 02") ||
        q.includes("abn") ||
        q.includes("340b") ||
        q.includes("jw") ||
        q.includes("jz")))
  ) {
    const pb = matchedPlaybook || PAYER_DENIAL_PLAYBOOKS[0];
    const relMod =
      SPECIALTY_MODIFIER_GUIDE.find((m) => q.includes(m.domain.split(" ")[0].toLowerCase()) || q.includes("95") || q.includes("ga") || q.includes("jw")) ||
      SPECIALTY_MODIFIER_GUIDE[4];
    return {
      intent: "PAYER_PLAYBOOK_GUIDE",
      confidencePct: 95,
      detectedEntities: contextTags,
      headline: `${pb.payerName} Playbook & Specialty Compliance`,
      text: `📘 **Payer Strategy: ${pb.payerName} (EDI ${pb.ediPayerId})**

• **Filing & Appeal Clocks**: Initial **${pb.timelyFilingInitial}** · Corrected **${pb.correctedClaimWindow}** · Appeal **${pb.appealWindow}**
• **Dominant Carrier Trap**: ${pb.dominantBotOrAuditTrap}
• **Proven Countermeasures**:
${pb.winPlaybook.map((t) => `  - ${t}`).join("\n")}
• **Specialty Modifier Spotlight (${relMod.modifier})**: ${relMod.usageRule}`,
      spokenText: `${pb.payerName} filing limit is ${pb.timelyFilingInitial} and appeals close in ${pb.appealWindow}. Watch for ${pb.dominantBotOrAuditTrap}.`,
      categoryHintId: "auth",
      carcBadge: pb.topCarcs[0],
      specialistOwner: "Payer Relations & Denial Strategist",
      overturnRateLabel: "89%+ Targeted Win",
      overturnPercent: 89,
      riskLabel: pb.topCarcs.slice(0, 3).join(", "),
      rootCauseSummary: pb.dominantBotOrAuditTrap,
      citationSummary: pb.escalationCitation,
      followUpSuggestions: [
        { label: `📝 Draft ${pb.topCarcs[0]} Appeal`, query: `Draft formal appeal for ${pb.payerName} ${pb.topCarcs[0]}` },
        { label: "⚔️ Crack Battle of Bots", query: "How do we crack the Battle of the Bots (PxDx vs 837P)?" },
      ],
      updatedMemory: { ...memory, payerId: pb.ediPayerId, payerName: pb.payerName, carc: pb.topCarcs[0] },
    };
  }

  // 11. SPECIFIC CARC CODE MATCH ACROSS ALL 75+ CARCS (WITH CPT/LCD/EHR CONTEXT!)
  if (matchedCarcHelper(query)) {
    const c = matchedCarcHelper(query)!;
    const lcdAllowed = MEDICAL_NECESSITY_LCD[activeCpt];
    return {
      intent: "CARC_DIAGNOSIS",
      confidencePct: 96,
      detectedEntities: contextTags,
      headline: `ANSI ${c.code}: ${c.name}`,
      text: `📋 **Clinical & Operational Diagnosis — ANSI ${c.code} (${c.name})**

• **Payer & Scope**: ${activePayer} · Category: **${c.category}** (${c.groupCode}) · Impact: **${c.avgDollarImpact}** (${c.frequency})
• **Root Cause Analysis**: ${c.rootCause}
${lcdAllowed ? `• **LCD Policy Check (CPT ${activeCpt})**: Standard covered ICD-10 prefixes include \`${lcdAllowed.join(", ")}\`${memory.icd10 ? (lcdAllowed.includes(memory.icd10) ? ` (✅ \`${memory.icd10}\` aligns!)` : ` (⚠️ \`${memory.icd10}\` misses standard LCD list!)`) : ""}.\n` : ""}• **Immediate Cure**: ${c.appealStrategy}
• **Legal Citation & Overturn Benchmark**: ${c.legalBasis} · **${c.appealSuccessRate}** Overturn Velocity`,
      spokenText: `Diagnosis for ANSI ${c.code}, ${c.name}. Root cause is ${c.rootCause}. Recommended fix: ${c.appealStrategy}. Historical overturn rate is ${c.appealSuccessRate}.`,
      categoryHintId: CARC_TO_CAT_HINT[c.code.replace(/^[A-Z]+-/, "")] || catHintFromCarc,
      carcBadge: c.code,
      specialistOwner: "Denials & Appeals Specialist",
      overturnRateLabel: c.appealSuccessRate,
      overturnPercent: parseFloat(c.appealSuccessRate) || 88,
      riskLabel: c.avgDollarImpact,
      rootCauseSummary: c.rootCause,
      citationSummary: `${c.legalBasis} · RARCs: ${c.commonRARCs.join(", ")}`,
      followUpSuggestions: [
        { label: `📝 Draft ${c.code} Appeal`, query: `Draft the formal appeal letter for ${activePayer} ${c.code}` },
        { label: `📞 ${c.code} P2P Script`, query: `Generate Peer-to-Peer script for ${activePayer} ${c.code}` },
        { label: "💰 Appeal vs Write-Off ROI", query: `Is a $${activeDollars} ${c.code} denial worth appealing?` },
      ],
      updatedMemory: { ...memory, carc: c.code },
    };
  }

  // 12. SMART GENERAL RCM TRIAGE (Uses active memory instead of dumb static fallback!)
  const wantsPrevention = q.includes("prevent") || q.includes("ehr") || q.includes("schedul") || q.includes("stop");
  return {
    intent: wantsPrevention ? "EHR_PREVENTION" : "GENERAL_RCM_TRIAGE",
    confidencePct: 90,
    detectedEntities: contextTags,
    headline: wantsPrevention
      ? `Upstream EHR Prevention Spec (${activePayer} · ${activeCarcCode})`
      : `Autonomous RCM Command Guidance (${activePayer} · ${activeCarcCode})`,
    text: `⚡ **PavON Bridge Briefing (Active Context: ${activePayer} · ${activeCarcCode} · CPT ${activeCpt})**

• **Operational Prevention Rule**: ${activeCarcEntry?.prevention || "Deploy automated front-end 270/271 eligibility + 278 prior-auth + NCCI 837P gate verification before submission."}
• **Root Vulnerability**: ${activeCarcEntry?.rootCause || "Disconnected EHR scheduling and billing workqueues allow missing auths, invalid NPIs, or mismatched ICD-10 specificity to reach payer bots."}
• **Ask Me Deeper Follow-Ups**: Try *"Draft the appeal letter"*, *"What if dosage/DOS was 110 days ago?"*, *"Check NPI 1234567890"*, *"Appeal $38 CO-97 or write off?"*, or paste raw \`ISA*...\` \`837P\` / \`CLP*...\` \`835\` segments!`,
    spokenText: `Using active context for ${activePayer} ${activeCarcCode}, upstream prevention requires locking ${activeCarcEntry?.prevention || "prior authorization and pre-clearinghouse 837P validation"} inside EHR scheduling.`,
    categoryHintId: catHintFromCarc,
    carcBadge: activeCarcCode,
    specialistOwner: "Autonomous RCM Strategist",
    overturnRateLabel: activeCarcEntry?.appealSuccessRate || "91.4%",
    overturnPercent: parseFloat(activeCarcEntry?.appealSuccessRate || "91.4") || 91.4,
    riskLabel: `$${activeDollars.toLocaleString()} Active Scope`,
    rootCauseSummary:
      activeCarcEntry?.rootCause || "Upstream scheduling/documentation fracture prior to 837 drop.",
    citationSummary: activeCarcEntry?.legalBasis || "CMS-0057-F · HIPAA 5010 X12",
    followUpSuggestions: [
      { label: "⚔️ Crack Battle of Bots", query: "How do we crack the Battle of the Bots in healthcare RCM?" },
      { label: "🛡️ Run 6-Gate 837P Scrub", query: "Scrub sample X12 837P batch across all 6 pre-clearinghouse gates" },
      { label: `📝 Draft ${activeCarcCode} Appeal`, query: `Draft formal appeal for ${activePayer} ${activeCarcCode}` },
      { label: "💰 $38 vs $43 Arbitrage", query: "Should we appeal or write off a $38 CO-97 claim?" },
    ],
    updatedMemory: memory,
  };
}

function matchedCarcHelper(query: string): CarcEntry | undefined {
  const qNoDollars = query.toLowerCase().replace(/\$\s*[\d,]+(?:\.\d+)?\s*[km]?/gi, " ");
  const entries = carcData as CarcEntry[];

  const explicit = entries.find((c) => {
    const codeLower = c.code.toLowerCase();
    const compactCode = codeLower.replace("-", "");
    return (
      new RegExp(`\\b${codeLower}\\b`, "i").test(qNoDollars) ||
      new RegExp(`\\b${compactCode}\\b`, "i").test(qNoDollars)
    );
  });
  if (explicit) return explicit;

  return entries.find((c) => {
    const rawNum = c.code.replace(/^[A-Z]+-/, "");
    return (
      new RegExp(`\\b${rawNum}\\b`, "i").test(qNoDollars) &&
      /(co|pr|oa|pi|carc|code|denial|deny|rarc|appeal|mri|necessity|fix)/i.test(query)
    );
  });
}
