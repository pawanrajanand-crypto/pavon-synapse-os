/**
 * Real-World Safe ANSI X12 837P Self-Healing & Patch Diff Engine.
 *
 * Strict Healthcare Compliance Rule (False Claims Act / Coding Integrity):
 * - Deterministic arithmetic fixes (CLM02 charge balancing) may be applied automatically.
 * - Clinical, modifier, auth, and ICN fixes NEVER fabricate patient data or upcode silently;
 *   they are staged as explicit patch actions requiring reviewer input or attestation.
 */

import {
  extractIsaDelimiters,
  parse837p,
  scrubEdi837pBatch,
  DELETED_ICD10_CODES,
  BUNDLING_MODIFIER_RULES,
  PAYER_RULES,
  todayIsoUtc,
} from "@/lib/pre-clearinghouse-engine";

export type PatchSafetyTier = "SAFE_AUTO_APPLY" | "REQUIRES_ATTESTATION" | "REQUIRES_INPUT";

export interface Edi837PatchProposal {
  id: string;
  claimId: string;
  gate: string;
  safetyTier: PatchSafetyTier;
  summary: string;
  rationale: string;
  beforeSegment: string;
  afterSegment: string;
  /** Optional field key when the patch needs a real value (e.g. auth #, ICN, ICD-10). */
  inputLabel?: string;
  defaultValue?: string;
}

export interface Edi837PatchResult {
  fixedEdi: string;
  appliedCount: number;
  skippedCount: number;
  remainingAlertsAfterFix: number;
  diffLines: Array<{
    type: "unchanged" | "removed" | "added";
    line: string;
  }>;
}

const round2 = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100;

export function proposeEdi837Patches(
  rawEdi: string,
  evaluationDate: string = todayIsoUtc()
): Edi837PatchProposal[] {
  const { claims, delimiters } = parse837p(rawEdi);
  const { element: e, subElement: s } = delimiters;
  const batch = scrubEdi837pBatch(rawEdi, evaluationDate);
  const proposals: Edi837PatchProposal[] = [];

  for (let idx = 0; idx < claims.length; idx++) {
    const claim = claims[idx];
    const res = batch.results[idx];
    if (!res || res.alerts.length === 0) continue;

    // 1. SAFE_AUTO_APPLY: CLM02 total charge balancing == sum(SV102)
    if (claim.lines.length > 0) {
      const lineSum = round2(claim.lines.reduce((acc, l) => acc + l.charge, 0));
      const clmTotal = round2(claim.total_charge);
      if (Math.abs(lineSum - clmTotal) >= 0.01) {
        proposals.push({
          id: `${claim.claim_id}-clm02-balance`,
          claimId: claim.claim_id,
          gate: "4. Charge Balance",
          safetyTier: "SAFE_AUTO_APPLY",
          summary: `Balance CLM02 from $${clmTotal.toFixed(2)} → $${lineSum.toFixed(2)}`,
          rationale: "Deterministic sum of SV102 service lines. Eliminates 277CA / CO-16 rejection.",
          beforeSegment: `CLM${e}${claim.claim_id}${e}${claim.total_charge}`,
          afterSegment: `CLM${e}${claim.claim_id}${e}${lineSum.toFixed(2)}`,
        });
      }
    }

    // 2. REQUIRES_INPUT: Deleted ICD-10-CM code replacement (must be clinician/coder confirmed)
    for (const dx of claim.diagnoses) {
      const replacementHint = DELETED_ICD10_CODES[dx];
      if (replacementHint) {
        const firstOption = replacementHint.split(",")[0].split(" ")[0].replace(/\./g, "").trim();
        proposals.push({
          id: `${claim.claim_id}-dx-${dx}`,
          claimId: claim.claim_id,
          gate: "4. Deleted ICD-10",
          safetyTier: "REQUIRES_INPUT",
          summary: `Replace deleted ICD-10 ${dx} with active billable code`,
          rationale: `Code ${dx} is retired. Clinician/coder must confirm specificity (${replacementHint}) from chart.`,
          beforeSegment: `ABK${s}${dx}`,
          afterSegment: `ABK${s}{{VALUE}}`,
          inputLabel: `Active ICD-10 (e.g. ${replacementHint})`,
          defaultValue: firstOption,
        });
      }
    }

    // 3. REQUIRES_INPUT: Missing REF*G1 Prior Authorization
    const payerCfg = PAYER_RULES[claim.payer_id];
    const authCpts = new Set(payerCfg?.prior_auth_cpts ?? []);
    const needsAuthLine = claim.lines.find((l) => authCpts.has(l.cpt));
    if (needsAuthLine && !claim.prior_auth) {
      proposals.push({
        id: `${claim.claim_id}-ref-g1`,
        claimId: claim.claim_id,
        gate: "2. Prior Auth",
        safetyTier: "REQUIRES_INPUT",
        summary: `Insert Loop 2300 REF*G1 auth number for CPT ${needsAuthLine.cpt}`,
        rationale: "Never fabricate an auth number — enter the confirmed payer portal authorization ID.",
        beforeSegment: `CLM${e}${claim.claim_id}${e}... (no REF${e}G1)`,
        afterSegment: `REF${e}G1${e}{{VALUE}}`,
        inputLabel: "Verified Payer Auth #",
        defaultValue: "",
      });
    }

    // 4. REQUIRES_INPUT: Replacement/Void claim missing REF*F8 original ICN
    if ((claim.freq_code === "7" || claim.freq_code === "8") && !claim.original_icn) {
      proposals.push({
        id: `${claim.claim_id}-ref-f8`,
        claimId: claim.claim_id,
        gate: "6. Replacement ICN",
        safetyTier: "REQUIRES_INPUT",
        summary: `Insert Loop 2300 REF*F8 original payer ICN (Freq ${claim.freq_code})`,
        rationale: "Required by X12 5010 clearinghouses for corrected/replacement claims (use CLP07 from 835).",
        beforeSegment: `CLM${e}${claim.claim_id}${e}... (no REF${e}F8)`,
        afterSegment: `REF${e}F8${e}{{VALUE}}`,
        inputLabel: "Original Payer ICN (CLP07)",
        defaultValue: "",
      });
    }

    // 5. REQUIRES_ATTESTATION: NCCI Modifier 25 / XS (chart evidence required!)
    const cptMap = new Map(claim.lines.map((l) => [l.cpt, l]));
    for (const rule of BUNDLING_MODIFIER_RULES) {
      const lineA = cptMap.get(rule.cptA);
      const lineB = cptMap.get(rule.cptB);
      const accepted = [rule.requiredModifier, ...(rule.alternateModifiers ?? [])];
      if (lineA && lineB && !lineA.modifiers.some((m) => accepted.includes(m))) {
        proposals.push({
          id: `${claim.claim_id}-ncci-${rule.cptA}-${rule.cptB}`,
          claimId: claim.claim_id,
          gate: "3. NCCI Modifier",
          safetyTier: "REQUIRES_ATTESTATION",
          summary: `Append Modifier ${rule.requiredModifier} to CPT ${rule.cptA}`,
          rationale: `${rule.rationale}. Only apply if clinical documentation explicitly proves separate/distinct service.`,
          beforeSegment: `SV1${e}HC${s}${rule.cptA}${lineA.modifiers.length ? s + lineA.modifiers.join(s) : ""}`,
          afterSegment: `SV1${e}HC${s}${rule.cptA}${lineA.modifiers.length ? s + lineA.modifiers.join(s) : ""}${s}${rule.requiredModifier}`,
        });
      }
    }
  }

  return proposals;
}

export function applyEdi837Patches(params: {
  rawEdi: string;
  proposals: Edi837PatchProposal[];
  approvedIds: Set<string>;
  inputValues: Record<string, string>;
  evaluationDate?: string;
}): Edi837PatchResult {
  const { rawEdi, proposals, approvedIds, inputValues } = params;
  const evaluationDate = params.evaluationDate ?? todayIsoUtc();
  const { element: e, subElement: s, segment: segTerm } = extractIsaDelimiters(rawEdi);

  const rawSegments = rawEdi
    .split(segTerm)
    .map((seg) => seg.trim())
    .filter(Boolean);

  const updated = [...rawSegments];
  const claimSegmentRanges = new Map<string, { start: number; end: number }>();

  let curId = "";
  let curStart = -1;
  for (let i = 0; i < updated.length; i++) {
    const els = updated[i].split(e);
    if (els[0] === "CLM" && els[1]) {
      if (curId && curStart >= 0) claimSegmentRanges.set(curId, { start: curStart, end: i });
      curId = els[1];
      curStart = i;
    } else if (els[0] === "SE" && curId && curStart >= 0) {
      claimSegmentRanges.set(curId, { start: curStart, end: i });
      curId = "";
      curStart = -1;
    }
  }
  if (curId && curStart >= 0) claimSegmentRanges.set(curId, { start: curStart, end: updated.length });

  let appliedCount = 0;
  let skippedCount = 0;
  const inserts: Array<{ afterIndex: number; segment: string }> = [];

  for (const p of proposals) {
    if (!approvedIds.has(p.id)) {
      skippedCount += 1;
      continue;
    }
    const range = claimSegmentRanges.get(p.claimId);
    if (!range) {
      skippedCount += 1;
      continue;
    }

    if (p.id.endsWith("-clm02-balance")) {
      const els = updated[range.start].split(e);
      const newVal = p.afterSegment.split(e)[2];
      if (els.length > 2 && newVal) {
        els[2] = newVal;
        updated[range.start] = els.join(e);
        appliedCount += 1;
      }
      continue;
    }

    if (p.id.includes("-dx-")) {
      const userVal = (inputValues[p.id] ?? p.defaultValue ?? "")
        .replace(/[^A-Za-z0-9]/g, "")
        .toUpperCase();
      if (!userVal || userVal.length < 3 || DELETED_ICD10_CODES[userVal]) {
        skippedCount += 1;
        continue;
      }
      const oldToken = p.beforeSegment;
      let replaced = false;
      for (let i = range.start; i < range.end; i++) {
        if (updated[i].startsWith(`HI${e}`) && updated[i].includes(oldToken)) {
          updated[i] = updated[i].replace(oldToken, `ABK${s}${userVal}`);
          replaced = true;
        }
      }
      if (replaced) appliedCount += 1;
      else skippedCount += 1;
      continue;
    }

    if (p.id.endsWith("-ref-g1") || p.id.endsWith("-ref-f8")) {
      const qual = p.id.endsWith("-ref-g1") ? "G1" : "F8";
      const val = (inputValues[p.id] ?? "").replace(/[~*^:\r\n]/g, "").trim();
      if (!val) {
        skippedCount += 1;
        continue;
      }
      inserts.push({ afterIndex: range.start, segment: `REF${e}${qual}${e}${val}` });
      appliedCount += 1;
      continue;
    }

    if (p.id.includes("-ncci-")) {
      let patched = false;
      for (let i = range.start; i < range.end; i++) {
        if (updated[i].startsWith(p.beforeSegment + e) || updated[i] === p.beforeSegment) {
          updated[i] = updated[i].replace(p.beforeSegment, p.afterSegment);
          patched = true;
          break;
        }
      }
      if (patched) appliedCount += 1;
      else skippedCount += 1;
    }
  }

  // Apply REF insertions in descending index order so indices stay valid
  inserts.sort((a, b) => b.afterIndex - a.afterIndex);
  for (const ins of inserts) {
    updated.splice(ins.afterIndex + 1, 0, ins.segment);
  }

  // Recompute SE01 segment count if ST..SE envelope exists
  const stIdx = updated.findIndex((seg) => seg.startsWith(`ST${e}`));
  const seIdx = updated.findIndex((seg) => seg.startsWith(`SE${e}`));
  if (stIdx >= 0 && seIdx > stIdx) {
    const seEls = updated[seIdx].split(e);
    if (seEls.length >= 2) {
      seEls[1] = String(seIdx - stIdx + 1);
      updated[seIdx] = seEls.join(e);
    }
  }

  const fixedEdi = updated.map((seg) => `${seg}${segTerm}`).join("\n");

  // Build concise line diff
  const oldSet = new Set(rawSegments);
  const newSet = new Set(updated);
  const diffLines: Edi837PatchResult["diffLines"] = [];
  for (const seg of rawSegments) {
    if (!newSet.has(seg)) diffLines.push({ type: "removed", line: `${seg}${segTerm}` });
  }
  for (const seg of updated) {
    if (!oldSet.has(seg)) diffLines.push({ type: "added", line: `${seg}${segTerm}` });
  }

  // Re-scrub fixed EDI to report real remaining alerts
  let remainingAlertsAfterFix = 0;
  try {
    const res = scrubEdi837pBatch(fixedEdi, evaluationDate);
    remainingAlertsAfterFix = res.results.reduce((sum, r) => sum + r.alert_count, 0);
  } catch {
    remainingAlertsAfterFix = -1;
  }

  return {
    fixedEdi,
    appliedCount,
    skippedCount,
    remainingAlertsAfterFix,
    diffLines,
  };
}
