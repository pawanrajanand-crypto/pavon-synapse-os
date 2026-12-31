import { NextRequest, NextResponse } from "next/server";
import {
  DEMO_EVALUATION_DATE,
  GATE_NAMES,
  NCCI_BYPASS_MODIFIERS,
  SAMPLE_837P_PRESETS,
  isValidIsoDate,
  parse837p,
  scrubEdi837pBatch,
  todayIsoUtc,
} from "@/lib/pre-clearinghouse-engine";
import { scrubX12PhiInBrowser } from "@/lib/phi-safe-harbor-scrubber";
import { checkRateLimit } from "@/lib/rate-limit";
import {
  loadPersistedFingerprints,
  recordPersistedFingerprints,
} from "@/lib/fingerprint-store";
import {
  getCmsRulesetStats,
  lookupCmsAsp,
  lookupCmsIcd10Code,
  lookupCmsMue,
  lookupCmsNcciPair,
  lookupCmsRvu,
} from "@/lib/cms-ruleset-store";

const NO_STORE_HEADERS = {
  "Cache-Control": "no-store, no-cache, must-revalidate, private",
  Pragma: "no-cache",
};

const MAX_EDI_CHARS = 250_000;

function fail(status: number, error: string) {
  return NextResponse.json({ ok: false, error }, { status, headers: NO_STORE_HEADERS });
}

// GET returns the built-in sample batch, evaluated on the pinned demo date so the demo is deterministic.
export async function GET() {
  try {
    const result = scrubEdi837pBatch(SAMPLE_837P_PRESETS[0].rawEdi, DEMO_EVALUATION_DATE);
    return NextResponse.json(
      { ...result, sample: true },
      { status: 200, headers: NO_STORE_HEADERS }
    );
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to scrub sample 837P.";
    return fail(400, message);
  }
}

export async function POST(req: NextRequest) {
  const rl = checkRateLimit({
    request: req,
    bucket: "scrub-837p",
    limit: 30,
    windowMs: 60 * 1000,
  });
  if (!rl.ok) {
    return NextResponse.json(
      { ok: false, error: "Rate limit exceeded. Please wait a moment and try again." },
      {
        status: 429,
        headers: { ...NO_STORE_HEADERS, "Retry-After": String(rl.retryAfterSec) },
      }
    );
  }

  let body: {
    rawEdi?: unknown;
    evaluationDate?: unknown;
    persistFingerprints?: unknown;
  };
  try {
    body = (await req.json()) as typeof body;
  } catch {
    return fail(400, "Request body must be valid JSON.");
  }
  if (body === null || typeof body !== "object" || Array.isArray(body)) {
    return fail(400, "Request body must be a JSON object.");
  }

  // Never substitute sample data for a missing or malformed submission.
  if (typeof body.rawEdi !== "string" || body.rawEdi.trim().length === 0) {
    return fail(400, "rawEdi (non-empty X12 837P string) is required.");
  }
  if (body.rawEdi.length > MAX_EDI_CHARS) {
    return fail(413, `rawEdi exceeds the ${MAX_EDI_CHARS}-character limit.`);
  }

  // Omitted -> evaluate against today (UTC). Provided but invalid -> reject.
  let evaluationDate = todayIsoUtc();
  if (body.evaluationDate !== undefined && body.evaluationDate !== null) {
    if (typeof body.evaluationDate !== "string" || !isValidIsoDate(body.evaluationDate)) {
      return fail(400, "evaluationDate must be a real calendar date in YYYY-MM-DD format.");
    }
    evaluationDate = body.evaluationDate;
  }

  try {
    // Server-side defense-in-depth Safe Harbor scrub before processing
    const safeEdi = scrubX12PhiInBrowser(body.rawEdi).scrubbedEdi;
    const persist = body.persistFingerprints === true;
    const seedFingerprints = persist ? loadPersistedFingerprints() : undefined;

    const started = performance.now();
    const result = scrubEdi837pBatch(safeEdi, evaluationDate, seedFingerprints);

    // Optional full official CMS dataset enrichment (when imported into .data/cms/)
    const cmsStats = getCmsRulesetStats();
    if (cmsStats.icd10.loaded || cmsStats.ncciPtp.loaded || cmsStats.muePra.loaded || cmsStats.mpfsRvu.loaded || cmsStats.partBAsp.loaded) {
      const { claims } = parse837p(safeEdi);
      for (let i = 0; i < claims.length; i++) {
        const claim = claims[i];
        const resRow = result.results[i];
        if (!resRow) continue;

        const seenCmsDx = new Set<string>();
        if (cmsStats.icd10.loaded) {
          for (const dx of claim.diagnoses) {
            if (seenCmsDx.has(dx)) continue;
            seenCmsDx.add(dx);
            const check = lookupCmsIcd10Code(dx);
            if (check.valid === false) {
              const dup = resRow.alerts.some((a) => a.segment === `HI (ABK:${dx})`);
              if (!dup) {
                resRow.alerts.push({
                  gate: "4. Medical Necessity",
                  severity: "BLOCK",
                  predicted_carc: "CO-16",
                  segment: `HI (ABK:${dx})`,
                  reason: `ICD-10-CM code ${dx} was not found in loaded full CMS ICD-10-CM table (${cmsStats.icd10.count} codes).`,
                  fix_action: "Verify valid active ICD-10-CM code for the date of service.",
                });
              }
            }
          }
        }

        const seenNcciPairs = new Set<string>();
        if (cmsStats.ncciPtp.loaded && claim.lines.length > 1) {
          for (let a = 0; a < claim.lines.length; a++) {
            for (let b = a + 1; b < claim.lines.length; b++) {
              const la = claim.lines[a];
              const lb = claim.lines[b];
              if (!la.cpt || !lb.cpt || la.cpt === lb.cpt) continue;

              // Only evaluate NCCI PTP edits across lines sharing the same DOS (or missing line DOS)
              const dosA = la.dos || claim.claim_dos || "";
              const dosB = lb.dos || claim.claim_dos || "";
              if (dosA && dosB && dosA !== dosB) continue;
              const pairDos = dosA || dosB || evaluationDate.replace(/-/g, "");

              const ncci = lookupCmsNcciPair(la.cpt, lb.cpt, "pra");
              if (!ncci.hit) continue;

              // Respect CMS effective date so future edits never flag earlier dates of service
              if (ncci.hit.effectiveDate && /^\d{8}$/.test(ncci.hit.effectiveDate) && /^\d{8}$/.test(pairDos)) {
                if (pairDos < ncci.hit.effectiveDate) continue;
              }

              const pairKey = `${ncci.hit.col1}|${ncci.hit.col2}|${pairDos}`;
              if (seenNcciPairs.has(pairKey)) continue;
              seenNcciPairs.add(pairKey);

              if (ncci.hit.ccmi === "0") {
                resRow.alerts.push({
                  gate: "3. NCCI & Modifiers",
                  severity: "BLOCK",
                  predicted_carc: "CO-97",
                  segment: `SV1*HC:${ncci.hit.col2} (Lines ${la.line_num}/${lb.line_num})`,
                  reason: `CMS NCCI PTP edit (${ncci.hit.col1}/${ncci.hit.col2}, eff ${ncci.hit.effectiveDate || "active"}) has CCMI=0: modifier bypass is NOT permitted.`,
                  fix_action: `Do not bill ${ncci.hit.col2} with ${ncci.hit.col1} on the same DOS (no modifier can override CCMI=0).`,
                });
              } else if (ncci.hit.ccmi === "1") {
                const alreadyCovered = resRow.alerts.some(
                  (al) =>
                    al.gate === "3. NCCI & Modifiers" &&
                    al.reason.includes(ncci.hit!.col1) &&
                    al.reason.includes(ncci.hit!.col2)
                );
                const hasBypassMod =
                  la.modifiers.some((m) => NCCI_BYPASS_MODIFIERS.has(m)) ||
                  lb.modifiers.some((m) => NCCI_BYPASS_MODIFIERS.has(m));
                if (!alreadyCovered && !hasBypassMod) {
                  resRow.alerts.push({
                    gate: "3. NCCI & Modifiers",
                    severity: "HOLD_FOR_AI",
                    predicted_carc: "CO-97",
                    segment: `SV1*HC:${ncci.hit.col2} (Lines ${la.line_num}/${lb.line_num})`,
                    reason: `CMS NCCI PTP edit (${ncci.hit.col1}/${ncci.hit.col2}, eff ${ncci.hit.effectiveDate || "active"}) has CCMI=1: billed on same DOS without an NCCI-associated modifier.`,
                    fix_action: `Verify distinct service/site documentation before appending an appropriate modifier (e.g. XS/XE/XP/XU/59/25) to ${ncci.hit.col2} or ${ncci.hit.col1}.`,
                  });
                }
              }
            }
          }
        }

        // Full CMS MUE (Medically Unlikely Edits) max-units enforcement (MAI 1/2/3)
        if (cmsStats.muePra.loaded && claim.lines.length > 0) {
          const unitsByCptDos = new Map<string, { cpt: string; dos: string; totalUnits: number; lines: number[] }>();
          for (const line of claim.lines) {
            if (!line.cpt || !/^[A-Z0-9]{5}$/.test(line.cpt)) continue;
            const mue = lookupCmsMue(line.cpt, "pra");
            if (!mue.hit) continue;
            const lineUnits = line.units ?? 1;
            const lineDos = line.dos || claim.claim_dos || evaluationDate.replace(/-/g, "");

            if (mue.hit.maxUnits === 0) {
              resRow.alerts.push({
                gate: "3. NCCI & Modifiers",
                severity: "BLOCK",
                predicted_carc: "CO-96 / CO-151",
                segment: `SV104 (Line ${line.line_num})`,
                reason: `CMS Practitioner MUE for CPT ${line.cpt} is 0 units (${mue.hit.rationale || "not payable in practitioner setting"}).`,
                fix_action: `Do not bill ${line.cpt} on an 837P practitioner claim (verify correct code or setting).`,
              });
              continue;
            }

            if (mue.hit.mai === "1") {
              if (lineUnits > mue.hit.maxUnits) {
                resRow.alerts.push({
                  gate: "3. NCCI & Modifiers",
                  severity: "HOLD_FOR_AI",
                  predicted_carc: "CO-151",
                  segment: `SV104 (Line ${line.line_num})`,
                  reason: `CPT ${line.cpt} billed ${lineUnits} units on one line, exceeding CMS MUE of ${mue.hit.maxUnits} (MAI 1 — Line Edit; ${mue.hit.rationale}).`,
                  fix_action: `Verify unit count or split distinct anatomical/session units onto separate lines with appropriate modifiers.`,
                });
              }
            } else {
              const key = `${line.cpt}|${lineDos}`;
              const cur = unitsByCptDos.get(key) ?? { cpt: line.cpt, dos: lineDos, totalUnits: 0, lines: [] };
              cur.totalUnits += lineUnits;
              cur.lines.push(line.line_num);
              unitsByCptDos.set(key, cur);
            }
          }

          for (const grp of unitsByCptDos.values()) {
            const mue = lookupCmsMue(grp.cpt, "pra").hit;
            if (!mue || grp.totalUnits <= mue.maxUnits) continue;
            const isPolicyHardBlock = mue.mai === "2";
            resRow.alerts.push({
              gate: "3. NCCI & Modifiers",
              severity: isPolicyHardBlock ? "BLOCK" : "HOLD_FOR_AI",
              predicted_carc: "CO-151",
              segment: `SV104 (Lines ${grp.lines.join(",")})`,
              reason: `CPT ${grp.cpt} totals ${grp.totalUnits} units on DOS ${grp.dos}, exceeding CMS MUE of ${mue.maxUnits} (MAI ${mue.mai} — ${isPolicyHardBlock ? "Policy" : "Clinical"} DOS Edit; ${mue.rationale}).`,
              fix_action: isPolicyHardBlock
                ? `Reduce units to <=${mue.maxUnits} for DOS ${grp.dos} (MAI 2 policy limit cannot be bypassed on appeal).`
                : `Verify unit count and attach medical necessity documentation if >${mue.maxUnits} units are clinically justified (MAI 3).`,
            });
          }
        }

        // Full CMS MPFS RVU checks: standalone ZZZ add-on, Medicare Status I, Bilateral Mod 50
        if (cmsStats.mpfsRvu.loaded && claim.lines.length > 0) {
          const lineRvus = claim.lines.map((line) => {
            const techMod = line.modifiers.find((m) => m === "26" || m === "TC" || m === "53");
            return { line, rvu: lookupCmsRvu(line.cpt, techMod).hit };
          });

          for (const { line, rvu } of lineRvus) {
            if (!rvu) continue;
            const lineDos = line.dos || claim.claim_dos || "";

            // 1. Standalone add-on code (Global Days = ZZZ) without a non-ZZZ primary code on same DOS
            if (rvu.isAddOn) {
              const hasPrimary = lineRvus.some((other) => {
                if (other.line.line_num === line.line_num) return false;
                const otherDos = other.line.dos || claim.claim_dos || "";
                const sameDos = !lineDos || !otherDos || lineDos === otherDos;
                return sameDos && (!other.rvu || !other.rvu.isAddOn);
              });
              if (!hasPrimary) {
                resRow.alerts.push({
                  gate: "3. NCCI & Modifiers",
                  severity: "BLOCK",
                  predicted_carc: "CO-4 / CO-97",
                  segment: `SV1*HC:${line.cpt} (Line ${line.line_num})`,
                  reason: `CPT ${line.cpt} is a CMS Add-on Code (Global Days = ZZZ) billed without a primary base code on the same DOS.`,
                  fix_action: `Add the required primary procedure code on the same DOS before submitting ${line.cpt}.`,
                });
              }
            }

            // 2. Medicare Status Code I (not valid for Medicare purposes — e.g. 99417 -> G2212)
            if (claim.payer_id === "00882" && rvu.statusCode === "I") {
              resRow.alerts.push({
                gate: "3. NCCI & Modifiers",
                severity: "BLOCK",
                predicted_carc: "CO-96 / CO-16",
                segment: `SV1*HC:${line.cpt} (Line ${line.line_num})`,
                reason: `CPT ${line.cpt} has CMS Status Code 'I' (not valid for Medicare payment).`,
                fix_action: `Replace with the Medicare-payable HCPCS equivalent (for example, use G2212 instead of 99417 for Medicare).`,
              });
            }

            // 3. Modifier 50 (bilateral) billed on code where CMS Bilateral Surgery indicator disallows 150%
            if (line.modifiers.includes("50") && (rvu.bilatSurg === "0" || rvu.bilatSurg === "2")) {
              resRow.alerts.push({
                gate: "3. NCCI & Modifiers",
                severity: "HOLD_FOR_AI",
                predicted_carc: "CO-4",
                segment: `SV1*HC:${line.cpt}:50 (Line ${line.line_num})`,
                reason: `Modifier 50 billed on CPT ${line.cpt}, which has CMS Bilateral Indicator ${rvu.bilatSurg} (150% bilateral adjustment does not apply).`,
                fix_action: `Verify whether unilateral/inherently bilateral rules apply; remove Modifier 50 or use RT/LT if payer requires.`,
              });
            }
          }
        }

        // Full CMS Part B ASP drug check: block NDRA-excluded drugs on Medicare
        if (cmsStats.partBAsp.loaded && claim.payer_id === "00882") {
          for (const line of claim.lines) {
            if (!line.cpt) continue;
            const asp = lookupCmsAsp(line.cpt);
            if (asp.hit?.notPayableUnderPartB) {
              resRow.alerts.push({
                gate: "4. Medical Necessity",
                severity: "BLOCK",
                predicted_carc: "CO-96",
                segment: `SV1*HC:${line.cpt} (Line ${line.line_num})`,
                reason: `HCPCS ${line.cpt} is NOT payable under Medicare Part B: ${asp.hit.notPayableReason || "manufacturer lacks active Medicaid NDRA"}.`,
                fix_action: "Verify manufacturer NDRA status or substitute a covered therapeutic alternative.",
              });
            }
          }
        }

        resRow.alert_count = resRow.alerts.length;
        if (resRow.alerts.some((a) => a.severity === "BLOCK")) {
          resRow.verdict = "BLOCK_BEFORE_CLEARINGHOUSE";
        } else if (resRow.alerts.some((a) => a.severity === "HOLD_FOR_AI")) {
          resRow.verdict = "HOLD_FOR_AI_POLICY_REVIEW";
        }
        resRow.gate_statuses = GATE_NAMES.map((gate) => {
          const gateAlerts = resRow.alerts.filter((a) => a.gate === gate);
          if (gateAlerts.some((a) => a.severity === "BLOCK")) return { gate, status: "BLOCK" };
          if (gateAlerts.some((a) => a.severity === "HOLD_FOR_AI")) return { gate, status: "HOLD_FOR_AI" };
          if (gateAlerts.some((a) => a.severity === "WARN")) return { gate, status: "WARN" };
          return { gate, status: "PASS" };
        });
      }
      const round2 = (n: number) => Math.round(n * 100) / 100;
      result.summary.blocked = result.results.filter((r) => r.verdict === "BLOCK_BEFORE_CLEARINGHOUSE").length;
      result.summary.held_for_ai = result.results.filter((r) => r.verdict === "HOLD_FOR_AI_POLICY_REVIEW").length;
      result.summary.passed = result.results.filter((r) => r.verdict === "PASS_TO_CLEARINGHOUSE").length;
      result.summary.blocked_dollars = round2(
        result.results
          .filter((r) => r.verdict === "BLOCK_BEFORE_CLEARINGHOUSE")
          .reduce((s, r) => s + r.total_charge, 0)
      );
      result.summary.held_dollars = round2(
        result.results
          .filter((r) => r.verdict === "HOLD_FOR_AI_POLICY_REVIEW")
          .reduce((s, r) => s + r.total_charge, 0)
      );
      result.summary.clean_dollars = round2(
        result.results
          .filter((r) => r.verdict === "PASS_TO_CLEARINGHOUSE")
          .reduce((s, r) => s + r.total_charge, 0)
      );
    }

    const elapsedMs = Number((performance.now() - started).toFixed(2));

    let fingerprintStore: { added: number; total: number } | undefined;
    if (persist) {
      const passedFps = result.results
        .filter((r) => r.verdict === "PASS_TO_CLEARINGHOUSE")
        .map((r) => r.fingerprint);
      fingerprintStore = recordPersistedFingerprints(passedFps);
    }

    return NextResponse.json(
      {
        ...result,
        latency_ms: elapsedMs,
        safe_harbor_scrubbed: true,
        evaluation_date: evaluationDate,
        cross_batch_persisted: persist,
        cms_full_rulesets: {
          icd10_loaded: cmsStats.icd10.loaded,
          icd10_count: cmsStats.icd10.count,
          icd10_version: cmsStats.icd10.loaded ? cmsStats.icd10.version : null,
          ncci_loaded: cmsStats.ncciPtp.loaded,
          ncci_count: cmsStats.ncciPtp.count,
          ncci_version: cmsStats.ncciPtp.loaded ? cmsStats.ncciPtp.version : null,
          ncci_oph_count: cmsStats.ncciOph.count,
          mue_loaded: cmsStats.muePra.loaded,
          mue_count: cmsStats.muePra.count,
          mue_version: cmsStats.muePra.loaded ? cmsStats.muePra.version : null,
          mue_oph_count: cmsStats.mueOph.count,
          mue_dme_count: cmsStats.mueDme.count,
          rvu_loaded: cmsStats.mpfsRvu.loaded,
          rvu_count: cmsStats.mpfsRvu.count,
          rvu_version: cmsStats.mpfsRvu.loaded ? cmsStats.mpfsRvu.version : null,
          asp_loaded: cmsStats.partBAsp.loaded,
          asp_count: cmsStats.partBAsp.count,
          asp_version: cmsStats.partBAsp.loaded ? cmsStats.partBAsp.version : null,
        },
        ...(fingerprintStore ? { fingerprint_store: fingerprintStore } : {}),
      },
      { status: 200, headers: NO_STORE_HEADERS }
    );
  } catch (err) {
    const message = err instanceof Error ? err.message : "Invalid X12 837P payload.";
    return fail(400, message);
  }
}
