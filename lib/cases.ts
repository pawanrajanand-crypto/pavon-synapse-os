import rawCases from "@/data/cases.json";

export interface ClaimRecord {
  id: string;
  patient: string;
  payer: string;
  dos: string;
  billed: string;
  billedNumber: number;
  allowed: string;
  expectedRecovery: string;
  recoveryNumber: number;
  cpt: string;
  icd: string;
  edi835: string;
  carcCode: string;
  category: string;
  priority: "URGENT" | "HIGH" | "MEDIUM" | "LOW";
  probability: string;
  probabilityNumber: number;
  status: "Needs Review" | "Appeal Drafted" | "In Payer Review" | "Overturned / Paid";
  rootCause: string;
  remedy: string;
  story: string;
  deadline: string;
}

function extractCarc(edi835Str: string): string {
  const match = edi835Str.match(/CARC:\s*([0-9A-Z-]+)/i);
  if (match) {
    const code = match[1];
    return code.startsWith("CO-") || code.startsWith("PR-") || code.startsWith("OA-")
      ? code
      : `CO-${code}`;
  }
  return "CO-16";
}

function inferCategory(carc: string, story: string): string {
  // Match exact numeric CARC code first so CPT/reference numbers in `story` (e.g. "277CA", "29862") never shadow the real CARC
  const carcNumMatch = carc.match(/\b(\d+)\b/);
  const carcNum = carcNumMatch ? carcNumMatch[1] : "";

  if (carcNum === "197" || carcNum === "38") return "Prior Authorization";
  if (["27", "26", "31", "177"].includes(carcNum)) return "Front-End Eligibility";
  if (carcNum === "22" || carcNum === "23") return "Coordination of Benefits (COB)";
  if (["50", "57", "151"].includes(carcNum)) return "Medical Necessity";
  if (["97", "59", "B15"].includes(carcNum)) return "Bundling & NCCI Edits";
  if (carcNum === "29") return "Timely Filing";
  if (carcNum === "18") return "Duplicate Claims";
  if (carcNum === "204" || carcNum === "96") return "Benefit Plan Exclusions";
  if (carcNum === "185" || carcNum === "206") return "Provider Credentialing";
  if (carcNum === "252" || carcNum === "253") return "Attachments & Documentation";
  if (carcNum === "272") return "Pharmacy & Step-Therapy";
  if (carcNum === "45") return "Contractual Variance";
  if (["4", "11", "16", "55", "58"].includes(carcNum)) return "Coding & Modifiers";

  const lower = story.toLowerCase();
  if (lower.includes("prior auth") || lower.includes("precert")) return "Prior Authorization";
  if (lower.includes("timely filing")) return "Timely Filing";
  if (lower.includes("coordination of benefits")) return "Coordination of Benefits (COB)";
  if (lower.includes("medical necessity") || lower.includes("lcd")) return "Medical Necessity";
  if (lower.includes("contract") || lower.includes("fee schedule")) return "Contractual Variance";
  return "Billing & Data Mismatch";
}

function inferProbability(priority: string, category: string): { str: string; num: number } {
  if (category.includes("Eligibility") || category.includes("COB")) return { str: "94%", num: 94 };
  if (category.includes("Coding") || category.includes("Modifiers")) return { str: "92%", num: 92 };
  if (category.includes("Bundling")) return { str: "86%", num: 86 };
  if (category.includes("Medical Necessity")) return { str: "82%", num: 82 };
  if (category.includes("Prior Authorization")) return { str: "74%", num: 74 };
  if (category.includes("Timely Filing")) return { str: "78%", num: 78 };
  if (category.includes("Pharmacy")) return { str: "81%", num: 81 };
  if (category.includes("Attachments")) return { str: "92%", num: 92 };
  if (priority === "URGENT") return { str: "94%", num: 94 };
  if (priority === "HIGH") return { str: "86%", num: 86 };
  return { str: "68%", num: 68 };
}

interface RawCaseItem {
  patient: string;
  payer: string;
  dos: string;
  billed: string;
  allowed: string;
  expectedRecovery: string;
  cpt: string;
  icd: string;
  edi835: string;
  priority: string;
  rootCause: string;
  remedy: string;
  story: string;
  deadline: string;
}

export function getAllClaims(): ClaimRecord[] {
  const claims: ClaimRecord[] = [];

  for (const [key, item] of Object.entries(rawCases as Record<string, RawCaseItem>)) {
    const carc = extractCarc(item.edi835);
    const category = inferCategory(carc, item.story);
    const prob = inferProbability(item.priority, category);

    const billedClean = parseFloat(item.billed.replace(/[^0-9.]/g, "")) || 0;
    const recoveryClean = parseFloat(item.expectedRecovery.replace(/[^0-9.]/g, "")) || 0;

    let priorityTyped: "URGENT" | "HIGH" | "MEDIUM" | "LOW" = "MEDIUM";
    if (item.priority === "URGENT") priorityTyped = "URGENT";
    else if (item.priority === "HIGH") priorityTyped = "HIGH";
    else if (item.priority === "LOW") priorityTyped = "LOW";

    claims.push({
      id: key,
      patient: item.patient,
      payer: item.payer,
      dos: item.dos,
      billed: item.billed,
      billedNumber: billedClean,
      allowed: item.allowed,
      expectedRecovery: item.expectedRecovery,
      recoveryNumber: recoveryClean,
      cpt: item.cpt,
      icd: item.icd,
      edi835: item.edi835,
      carcCode: carc,
      category,
      priority: priorityTyped,
      probability: prob.str,
      probabilityNumber: prob.num,
      status: claims.length % 5 === 0 ? "Appeal Drafted" : claims.length % 7 === 0 ? "Overturned / Paid" : "Needs Review",
      rootCause: item.rootCause,
      remedy: item.remedy,
      story: item.story,
      deadline: item.deadline,
    });
  }

  return claims;
}
