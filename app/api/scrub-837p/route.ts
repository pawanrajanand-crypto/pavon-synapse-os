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
  lookupCmsIcd10Code,
  lookupCmsNcciPair,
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
    if (cmsStats.icd10.loaded || cmsStats.ncciPtp.loaded) {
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
