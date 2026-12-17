// =====================================================================
// Pre-Clearinghouse X12 837P 6-Gate Scrubbing Engine
// Ported faithfully with pure TypeScript + FIPS 180-4 SHA-256 fingerprint
// Runs deterministically in both Browser & Next.js API Route Handlers
// =====================================================================

export interface PayerRule {
  name: string;
  timely_filing_days: number;
  enrolled_npis: string[];
  prior_auth_cpts: string[];
}

export const PAYER_RULES: Record<string, PayerRule> = {
  "87726": {
    name: "UnitedHealthcare",
    timely_filing_days: 90,
    enrolled_npis: ["1234567893", "1982736451"],
    prior_auth_cpts: ["72148", "70553", "27447"],
  },
  "00590": {
    name: "BlueCross BlueShield",
    timely_filing_days: 180,
    enrolled_npis: ["1234567893"],
    prior_auth_cpts: ["72148", "27447"],
  },
};

export interface BundlingRule {
  cptA: string;
  cptB: string;
  requiredModifier: string;
  rationale: string;
}

export const BUNDLING_MODIFIER_RULES: BundlingRule[] = [
  {
    cptA: "99214",
    cptB: "11102",
    requiredModifier: "25",
    rationale: "Office visit + skin biopsy requires Modifier 25 on 99214",
  },
  {
    cptA: "99213",
    cptB: "20610",
    requiredModifier: "25",
    rationale: "Office visit + joint injection requires Modifier 25 on 99213",
  },
];

export const MEDICAL_NECESSITY_LCD: Record<string, string[]> = {
  "72148": ["M545", "M5450", "M5126", "M5416"], // Lumbar MRI requires lumbar dx
  "70553": ["G43909", "R519", "G40909"], // Brain MRI requires neuro dx
};

export interface ServiceLine {
  line_num: number;
  cpt: string;
  modifiers: string[];
  charge: number;
  dx_pointers: string[];
  dos: string | null;
}

export interface Claim837 {
  claim_id: string;
  total_charge: number;
  freq_code: string; // "1" = Original, "7" = Replacement/Corrected
  payer_id: string;
  member_id: string;
  billing_npi: string;
  rendering_npi: string;
  prior_auth: string;
  claim_dos: string | null;
  diagnoses: string[];
  lines: ServiceLine[];
}

export type AlertSeverity = "BLOCK" | "HOLD_FOR_AI" | "WARN";

export type GateVerdict =
  | "BLOCK_BEFORE_CLEARINGHOUSE"
  | "HOLD_FOR_AI_POLICY_REVIEW"
  | "PASS_TO_CLEARINGHOUSE";

export interface DenialAlert {
  gate: string;
  severity: AlertSeverity;
  predicted_carc: string;
  segment: string;
  reason: string;
  fix_action: string;
}

export type GateStatusValue = "PASS" | "BLOCK" | "HOLD_FOR_AI" | "WARN";

export interface GateStatusSummary {
  gate: string;
  status: GateStatusValue;
}

export interface ScrubResult {
  claim_id: string;
  payer_id: string;
  payer_name: string;
  member_id: string;
  active_npi: string;
  freq_code: string;
  prior_auth: string;
  diagnoses: string[];
  line_count: number;
  total_charge: number;
  verdict: GateVerdict;
  alert_count: number;
  fingerprint: string;
  gate_statuses: GateStatusSummary[];
  alerts: DenialAlert[];
}

export interface ScrubBatchResponse {
  ok: true;
  evaluation_date: string;
  isa_delimiters: {
    element: string;
    subElement: string;
    segment: string;
  };
  claim_count: number;
  summary: {
    blocked: number;
    held_for_ai: number;
    passed: number;
    blocked_dollars: number;
    held_dollars: number;
    clean_dollars: number;
  };
  results: ScrubResult[];
}

const GATE_NAMES = [
  "1. NPI & Enrollment",
  "2. Prior Auth",
  "3. NCCI & Modifiers",
  "4. Medical Necessity",
  "5. Timely Filing",
  "6. Duplicate Shield",
] as const;

// Pure TypeScript FIPS 180-4 SHA-256 (synchronous, isomorphic Browser/Node)
const SHA256_K = new Uint32Array([
  0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
  0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
  0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
  0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
  0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
  0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
  0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
  0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
]);

export function sha256HexSync(input: string): string {
  const bytes = new TextEncoder().encode(input);
  const bitLen = bytes.length * 8;
  const paddedLen = Math.ceil((bytes.length + 9) / 64) * 64;
  const padded = new Uint8Array(paddedLen);
  padded.set(bytes);
  padded[bytes.length] = 0x80;

  const view = new DataView(padded.buffer);
  view.setUint32(paddedLen - 8, Math.floor(bitLen / 0x100000000), false);
  view.setUint32(paddedLen - 4, bitLen >>> 0, false);

  const h = new Uint32Array([
    0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a,
    0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19,
  ]);
  const w = new Uint32Array(64);
  const rotr = (x: number, n: number) => (x >>> n) | (x << (32 - n));

  for (let offset = 0; offset < paddedLen; offset += 64) {
    for (let i = 0; i < 16; i++) w[i] = view.getUint32(offset + i * 4, false);
    for (let i = 16; i < 64; i++) {
      const s0 = rotr(w[i - 15], 7) ^ rotr(w[i - 15], 18) ^ (w[i - 15] >>> 3);
      const s1 = rotr(w[i - 2], 17) ^ rotr(w[i - 2], 19) ^ (w[i - 2] >>> 10);
      w[i] = (w[i - 16] + s0 + w[i - 7] + s1) >>> 0;
    }

    let [a, b, c, d, e, f, g, hh] = h;
    for (let i = 0; i < 64; i++) {
      const S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
      const ch = (e & f) ^ (~e & g);
      const temp1 = (hh + S1 + ch + SHA256_K[i] + w[i]) >>> 0;
      const S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const temp2 = (S0 + maj) >>> 0;

      hh = g;
      g = f;
      f = e;
      e = (d + temp1) >>> 0;
      d = c;
      c = b;
      b = a;
      a = (temp1 + temp2) >>> 0;
    }

    h[0] = (h[0] + a) >>> 0;
    h[1] = (h[1] + b) >>> 0;
    h[2] = (h[2] + c) >>> 0;
    h[3] = (h[3] + d) >>> 0;
    h[4] = (h[4] + e) >>> 0;
    h[5] = (h[5] + f) >>> 0;
    h[6] = (h[6] + g) >>> 0;
    h[7] = (h[7] + hh) >>> 0;
  }

  return Array.from(h)
    .map((val) => val.toString(16).padStart(8, "0"))
    .join("");
}

/** Validates 10-digit US NPI using CMS Luhn algorithm (prefix 80840). */
export function isValidNpi(npi: string): boolean {
  if (!npi || npi.length !== 10 || !/^\d{10}$/.test(npi)) {
    return false;
  }
  const digits = ("80840" + npi)
    .split("")
    .reverse()
    .map((c) => Number(c));

  let total = 0;
  for (let idx = 0; idx < digits.length; idx++) {
    const d = digits[idx];
    if (idx % 2 === 1) {
      const doubled = d * 2;
      total += doubled > 9 ? doubled - 9 : doubled;
    } else {
      total += d;
    }
  }
  return total % 10 === 0;
}

/** Parse YYYYMMDD strictly as UTC midnight to avoid timezone drift. */
function parseIsoOrYyyymmddToUtcMs(value: string): number | null {
  if (/^\d{8}$/.test(value)) {
    const y = Number(value.slice(0, 4));
    const m = Number(value.slice(4, 6)) - 1;
    const d = Number(value.slice(6, 8));
    return Date.UTC(y, m, d);
  }
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    const [y, m, d] = value.split("-").map(Number);
    return Date.UTC(y, m - 1, d);
  }
  return null;
}

export function extractIsaDelimiters(rawEdi: string) {
  // Trim leading whitespace and allow multi-line display by stripping line breaks before measuring ISA length
  const compact = rawEdi.replace(/[\r\n]+/g, "").trimStart();
  if (!compact.startsWith("ISA") || compact.length < 106) {
    throw new Error("Invalid X12 837P file: missing 106-char ISA header.");
  }
  return {
    compact,
    element: compact[3],
    subElement: compact[104],
    segment: compact[105],
  };
}

/** Lightweight X12 837P parser extracting claim, provider, dx, and SV1 lines. */
export function parse837p(rawEdi: string): {
  claims: Claim837[];
  delimiters: { element: string; subElement: string; segment: string };
} {
  const { compact, element: elemSep, subElement: subSep, segment: segTerm } =
    extractIsaDelimiters(rawEdi);

  const claims: Claim837[] = [];
  let currentClaim: Claim837 | null = null;
  let currentBillingNpi = "";
  let currentPayerId = "";
  let currentMemberId = "";

  for (const rawSeg of compact.split(segTerm)) {
    const seg = rawSeg.trim();
    if (!seg) continue;
    const els = seg.split(elemSep);
    const tag = els[0];

    if (tag === "NM1" && els.length > 9) {
      const entity = els[1];
      if (entity === "85") {
        currentBillingNpi = els[9];
      } else if (entity === "PR") {
        currentPayerId = els[9];
      } else if (entity === "IL") {
        currentMemberId = els[9];
      } else if (entity === "82" && currentClaim) {
        currentClaim.rendering_npi = els[9];
      }
    } else if (tag === "CLM" && els.length > 5) {
      if (currentClaim) {
        claims.push(currentClaim);
      }
      const clm05Parts = els[5].split(subSep);
      const freqCode = clm05Parts.length > 2 && clm05Parts[2] ? clm05Parts[2] : "1";
      currentClaim = {
        claim_id: els[1],
        total_charge: parseFloat(els[2] || "0") || 0,
        freq_code: freqCode,
        payer_id: currentPayerId,
        member_id: currentMemberId,
        billing_npi: currentBillingNpi,
        rendering_npi: "",
        prior_auth: "",
        claim_dos: null,
        diagnoses: [],
        lines: [],
      };
    } else if (currentClaim) {
      if (tag === "REF" && els.length > 2 && els[1] === "G1") {
        currentClaim.prior_auth = els[2];
      } else if (tag === "HI") {
        for (const item of els.slice(1)) {
          const parts = item.split(subSep);
          if (parts.length > 1 && parts[1]) {
            currentClaim.diagnoses.push(parts[1].replace(/\./g, "").toUpperCase());
          }
        }
      } else if (tag === "SV1" && els.length > 7) {
        const procParts = els[1].split(subSep);
        const cpt = procParts.length > 1 ? procParts[1] : "";
        const mods = procParts.slice(2).filter(Boolean);
        const pointers = els[7].split(subSep).filter(Boolean);
        currentClaim.lines.push({
          line_num: currentClaim.lines.length + 1,
          cpt,
          modifiers: mods,
          charge: parseFloat(els[2] || "0") || 0,
          dx_pointers: pointers,
          dos: null,
        });
      } else if (tag === "DTP" && els.length > 3 && els[1] === "472") {
        const dosVal = els[3].split("-")[0];
        if (currentClaim.lines.length > 0) {
          currentClaim.lines[currentClaim.lines.length - 1].dos = dosVal;
        } else {
          currentClaim.claim_dos = dosVal;
        }
      }
    }
  }

  if (currentClaim) {
    claims.push(currentClaim);
  }

  return {
    claims,
    delimiters: { element: elemSep, subElement: subSep, segment: segTerm },
  };
}

export class PreClearinghouseEngine {
  submittedCache: Set<string>;

  constructor(submittedCache?: Iterable<string>) {
    this.submittedCache = new Set(submittedCache ?? []);
  }

  fingerprint(claim: Claim837): string {
    const cpts = [...claim.lines.map((l) => l.cpt)].sort().join(",");
    const dos =
      claim.lines.length > 0 && claim.lines[0].dos
        ? claim.lines[0].dos
        : claim.claim_dos || "";
    const npi = claim.rendering_npi || claim.billing_npi;
    const rawKey = `${claim.member_id}|${claim.payer_id}|${npi}|${dos}|${cpts}`;
    return sha256HexSync(rawKey).slice(0, 16);
  }

  scrubClaim(claim: Claim837, todayIso = "2026-12-05"): ScrubResult {
    const todayMs =
      parseIsoOrYyyymmddToUtcMs(todayIso) ?? Date.UTC(2026, 11, 5);
    const alerts: DenialAlert[] = [];
    const payerCfg = PAYER_RULES[claim.payer_id];
    const payerName = payerCfg?.name ?? `Payer ${claim.payer_id || "Unknown"}`;
    const activeNpi = claim.rendering_npi || claim.billing_npi;

    // --- GATE 1: NPI CHECKSUM & PAYER ENROLLMENT ---
    if (!isValidNpi(activeNpi)) {
      alerts.push({
        gate: "1. NPI & Enrollment",
        severity: "BLOCK",
        predicted_carc: "CO-16",
        segment: "NM1*82 / NM1*85",
        reason: `NPI '${activeNpi}' failed CMS Luhn checksum validation.`,
        fix_action:
          "Correct the 10-digit rendering/billing NPI in EHR provider profile.",
      });
    } else if (payerCfg && !payerCfg.enrolled_npis.includes(activeNpi)) {
      alerts.push({
        gate: "1. NPI & Enrollment",
        severity: "BLOCK",
        predicted_carc: "CO-185",
        segment: "NM1*82",
        reason: `NPI '${activeNpi}' is not active on credentialing roster for ${payerCfg.name}.`,
        fix_action:
          "Hold claim until payer enrollment/credentialing link is confirmed.",
      });
    }

    // --- GATE 2: PRIOR AUTHORIZATION ---
    const authCpts = new Set(payerCfg?.prior_auth_cpts ?? []);
    for (const line of claim.lines) {
      if (authCpts.has(line.cpt) && !claim.prior_auth) {
        alerts.push({
          gate: "2. Prior Auth",
          severity: "BLOCK",
          predicted_carc: "CO-197",
          segment: `REF*G1 (Line ${line.line_num})`,
          reason: `CPT ${line.cpt} requires Prior Authorization for ${payerName}, but REF*G1 is missing.`,
          fix_action:
            "Obtain auth number from referral team and populate Loop 2300 REF*G1.",
        });
      }
    }

    // --- GATE 3: NCCI BUNDLING & MODIFIER CHECKS ---
    const cptMap = new Map<string, ServiceLine>();
    for (const line of claim.lines) {
      if (!cptMap.has(line.cpt)) cptMap.set(line.cpt, line);
    }
    for (const rule of BUNDLING_MODIFIER_RULES) {
      const lineA = cptMap.get(rule.cptA);
      const lineB = cptMap.get(rule.cptB);
      if (lineA && lineB && !lineA.modifiers.includes(rule.requiredModifier)) {
        alerts.push({
          gate: "3. NCCI & Modifiers",
          severity: "BLOCK",
          predicted_carc: "CO-97 / CO-4",
          segment: `SV1*HC:${rule.cptA} (Line ${lineA.line_num})`,
          reason: `CPT ${rule.cptA} billed alongside ${rule.cptB} without required Modifier ${rule.requiredModifier}.`,
          fix_action: `Verify separate documentation and append Modifier ${rule.requiredModifier} to ${rule.cptA}.`,
        });
      }
    }

    // --- GATE 4: MEDICAL NECESSITY & DX POINTERS ---
    for (const line of claim.lines) {
      if (line.dx_pointers.length === 0) {
        alerts.push({
          gate: "4. Medical Necessity",
          severity: "BLOCK",
          predicted_carc: "CO-16 (M76)",
          segment: `SV107 (Line ${line.line_num})`,
          reason: `Missing diagnosis pointer on CPT ${line.cpt}.`,
          fix_action: "Map at least one valid ICD-10 pointer in SV107.",
        });
      }
      const allowedDx = MEDICAL_NECESSITY_LCD[line.cpt];
      if (allowedDx) {
        const hasValidDx = claim.diagnoses.some((dx) => allowedDx.includes(dx));
        if (!hasValidDx) {
          alerts.push({
            gate: "4. Medical Necessity",
            severity: "HOLD_FOR_AI",
            predicted_carc: "CO-50",
            segment: `HI / SV1 (Line ${line.line_num})`,
            reason: `ICD-10 codes ${JSON.stringify(claim.diagnoses)} do not match standard LCD policy for CPT ${line.cpt}.`,
            fix_action:
              "Route clinical note to AI RAG policy checker or query provider for specificity.",
          });
        }
      }
    }

    // --- GATE 5: TIMELY FILING GUARD ---
    const filingLimit = payerCfg?.timely_filing_days ?? 180;
    for (const line of claim.lines) {
      const dosStr = line.dos || claim.claim_dos;
      if (dosStr && /^\d{8}$/.test(dosStr)) {
        const dosMs = parseIsoOrYyyymmddToUtcMs(dosStr);
        if (dosMs !== null) {
          const ageDays = Math.floor((todayMs - dosMs) / 86_400_000);
          if (ageDays > filingLimit) {
            alerts.push({
              gate: "5. Timely Filing",
              severity: "BLOCK",
              predicted_carc: "CO-29",
              segment: `DTP*472 (Line ${line.line_num})`,
              reason: `DOS ${dosStr} is ${ageDays} days old (exceeds ${filingLimit}-day limit).`,
              fix_action:
                "Attach proof of prior timely submission or escalate for write-off review.",
            });
          } else if (ageDays >= Math.floor(filingLimit * 0.75)) {
            alerts.push({
              gate: "5. Timely Filing",
              severity: "WARN",
              predicted_carc: "CO-29 (Risk)",
              segment: `DTP*472 (Line ${line.line_num})`,
              reason: `Claim is at ${ageDays}/${filingLimit} days of filing window.`,
              fix_action: "Prioritize immediate submission.",
            });
          }
        }
      }
    }

    // --- GATE 6: DUPLICATE CLAIM SHIELD ---
    const fp = this.fingerprint(claim);
    if (this.submittedCache.has(fp) && claim.freq_code !== "7") {
      alerts.push({
        gate: "6. Duplicate Shield",
        severity: "BLOCK",
        predicted_carc: "CO-18",
        segment: "CLM05-3",
        reason:
          "Identical Member+Provider+DOS+CPT claim already submitted without Replacement Freq Code 7.",
        fix_action:
          "Suppress duplicate or set CLM05-3 = '7' with original payer ICN in REF*F8.",
      });
    }

    // --- FINAL ROUTING VERDICT ---
    const severities = new Set(alerts.map((a) => a.severity));
    let verdict: GateVerdict;
    if (severities.has("BLOCK")) {
      verdict = "BLOCK_BEFORE_CLEARINGHOUSE";
    } else if (severities.has("HOLD_FOR_AI")) {
      verdict = "HOLD_FOR_AI_POLICY_REVIEW";
    } else {
      verdict = "PASS_TO_CLEARINGHOUSE";
      this.submittedCache.add(fp);
    }

    // Compute per-gate highest status for live pipeline visualization
    const gateStatuses: GateStatusSummary[] = GATE_NAMES.map((gate) => {
      const gateAlerts = alerts.filter((a) => a.gate === gate);
      if (gateAlerts.some((a) => a.severity === "BLOCK")) {
        return { gate, status: "BLOCK" };
      }
      if (gateAlerts.some((a) => a.severity === "HOLD_FOR_AI")) {
        return { gate, status: "HOLD_FOR_AI" };
      }
      if (gateAlerts.some((a) => a.severity === "WARN")) {
        return { gate, status: "WARN" };
      }
      return { gate, status: "PASS" };
    });

    return {
      claim_id: claim.claim_id,
      payer_id: claim.payer_id,
      payer_name: payerName,
      member_id: claim.member_id,
      active_npi: activeNpi,
      freq_code: claim.freq_code,
      prior_auth: claim.prior_auth,
      diagnoses: claim.diagnoses,
      line_count: claim.lines.length,
      total_charge: claim.total_charge,
      verdict,
      alert_count: alerts.length,
      fingerprint: fp,
      gate_statuses: gateStatuses,
      alerts,
    };
  }
}

export function scrubEdi837pBatch(
  rawEdi: string,
  todayIso = "2026-12-05",
  seedFingerprints?: Iterable<string>
): ScrubBatchResponse {
  const { claims, delimiters } = parse837p(rawEdi);
  const engine = new PreClearinghouseEngine(seedFingerprints);
  const results = claims.map((c) => engine.scrubClaim(c, todayIso));

  let blocked = 0;
  let held_for_ai = 0;
  let passed = 0;
  let blocked_dollars = 0;
  let held_dollars = 0;
  let clean_dollars = 0;

  for (const res of results) {
    if (res.verdict === "BLOCK_BEFORE_CLEARINGHOUSE") {
      blocked++;
      blocked_dollars += res.total_charge;
    } else if (res.verdict === "HOLD_FOR_AI_POLICY_REVIEW") {
      held_for_ai++;
      held_dollars += res.total_charge;
    } else {
      passed++;
      clean_dollars += res.total_charge;
    }
  }

  return {
    ok: true,
    evaluation_date: todayIso,
    isa_delimiters: delimiters,
    claim_count: results.length,
    summary: {
      blocked,
      held_for_ai,
      passed,
      blocked_dollars,
      held_dollars,
      clean_dollars,
    },
    results,
  };
}

export const SAMPLE_837P_PRESETS = [
  {
    id: "mixed-batch",
    label: "UHC Batch (Bad + Clean)",
    description:
      "Exact 2-claim batch: CLM_BAD_001 triggers 5 gates (NPI Luhn CO-16, Auth CO-197, Mod 25 CO-97, LCD CO-50, Timely CO-29) while CLM_CLEAN_002 passes cleanly.",
    rawEdi: [
      "ISA*00*          *00*          *ZZ*SENDER         *ZZ*RECEIVER       *261205*1030*^*00501*000000001*0*P*:~",
      "NM1*85*2*METRO CLINIC*****XX*1234567893~",
      "NM1*IL*1*DOE*JOHN****MI*MEM998877~",
      "NM1*PR*2*UNITEDHEALTHCARE*****PI*87726~",
      "CLM*CLM_BAD_001*950.00***11:B:1*Y*A*Y*Y~",
      "HI*ABK:J069~",
      "NM1*82*1*SMITH*JANE****XX*1234567890~",
      "SV1*HC:99214*200.00*UN*1***1~",
      "DTP*472*D8*20260801~",
      "SV1*HC:11102*150.00*UN*1***1~",
      "DTP*472*D8*20260801~",
      "SV1*HC:72148*600.00*UN*1***1~",
      "DTP*472*D8*20260801~",
      "CLM*CLM_CLEAN_002*950.00***11:B:1*Y*A*Y*Y~",
      "REF*G1*AUTH99210~",
      "HI*ABK:M545~",
      "NM1*82*1*SMITH*JANE****XX*1234567893~",
      "SV1*HC:99214:25*200.00*UN*1***1~",
      "DTP*472*D8*20261125~",
      "SV1*HC:11102*150.00*UN*1***1~",
      "DTP*472*D8*20261125~",
      "SV1*HC:72148*600.00*UN*1***1~",
      "DTP*472*D8*20261125~",
      "SE*24*0001~",
    ].join("\n"),
  },
  {
    id: "duplicate-shield",
    label: "Duplicate Shield (CO-18)",
    description:
      "Demonstrates SHA-256 fingerprint Duplicate Shield blocking a second identical claim unless CLM05-3 replacement freq code '7' is used.",
    rawEdi: [
      "ISA*00*          *00*          *ZZ*SENDER         *ZZ*RECEIVER       *261205*1030*^*00501*000000002*0*P*:~",
      "NM1*85*2*METRO CLINIC*****XX*1234567893~",
      "NM1*IL*1*DOE*JOHN****MI*MEM998877~",
      "NM1*PR*2*UNITEDHEALTHCARE*****PI*87726~",
      "CLM*CLM_ORIG_101*950.00***11:B:1*Y*A*Y*Y~",
      "REF*G1*AUTH99210~",
      "HI*ABK:M545~",
      "NM1*82*1*SMITH*JANE****XX*1234567893~",
      "SV1*HC:99214:25*200.00*UN*1***1~",
      "DTP*472*D8*20261125~",
      "SV1*HC:72148*750.00*UN*1***1~",
      "DTP*472*D8*20261125~",
      "CLM*CLM_DUP_102*950.00***11:B:1*Y*A*Y*Y~",
      "REF*G1*AUTH99210~",
      "HI*ABK:M545~",
      "NM1*82*1*SMITH*JANE****XX*1234567893~",
      "SV1*HC:99214:25*200.00*UN*1***1~",
      "DTP*472*D8*20261125~",
      "SV1*HC:72148*750.00*UN*1***1~",
      "DTP*472*D8*20261125~",
      "CLM*CLM_CORR_103*950.00***11:B:7*Y*A*Y*Y~",
      "REF*G1*AUTH99210~",
      "HI*ABK:M545~",
      "NM1*82*1*SMITH*JANE****XX*1234567893~",
      "SV1*HC:99214:25*200.00*UN*1***1~",
      "DTP*472*D8*20261125~",
      "SV1*HC:72148*750.00*UN*1***1~",
      "DTP*472*D8*20261125~",
      "SE*28*0001~",
    ].join("\n"),
  },
  {
    id: "ai-lcd-hold",
    label: "BCBS AI Review + Roster",
    description:
      "BCBS claim (00590) with valid Brain MRI NPI 1234567893 held for AI LCD review (CO-50), plus unenrolled NPI 1982736451 blocked on Credentialing Roster (CO-185).",
    rawEdi: [
      "ISA*00*          *00*          *ZZ*SENDER         *ZZ*RECEIVER       *261205*1030*^*00501*000000003*0*P*:~",
      "NM1*85*2*METRO CLINIC*****XX*1234567893~",
      "NM1*IL*1*HARPER*ELENA****MI*BCBS55441~",
      "NM1*PR*2*BLUECROSS BLUESHIELD*****PI*00590~",
      "CLM*CLM_LCD_201*1450.00***11:B:1*Y*A*Y*Y~",
      "HI*ABK:R42~",
      "NM1*82*1*PATEL*ARJUN****XX*1234567893~",
      "SV1*HC:70553*1450.00*UN*1***1~",
      "DTP*472*D8*20260615~",
      "CLM*CLM_NPI_202*320.00***11:B:1*Y*A*Y*Y~",
      "HI*ABK:M1711~",
      "NM1*82*1*LEE*MONICA****XX*1982736451~",
      "SV1*HC:99213*170.00*UN*1***1~",
      "DTP*472*D8*20261128~",
      "SV1*HC:20610*150.00*UN*1***1~",
      "DTP*472*D8*20261128~",
      "SE*17*0001~",
    ].join("\n"),
  },
];
