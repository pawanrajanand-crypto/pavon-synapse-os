import { NextRequest, NextResponse } from "next/server";
import {
  getCmsRulesetStats,
  lookupCmsIcd10Code,
  lookupCmsNcciPair,
  type NcciTableKind,
} from "@/lib/cms-ruleset-store";
import {
  BUNDLING_MODIFIER_RULES,
  DELETED_ICD10_CODES,
} from "@/lib/pre-clearinghouse-engine";

const NO_STORE_HEADERS = {
  "Cache-Control": "no-store, no-cache, must-revalidate, private",
  Pragma: "no-cache",
};

/**
 * Inspect status & query official imported CMS ICD-10-CM and NCCI PTP datasets.
 * Gracefully falls back to built-in curated rules when full `.data/cms/` files are absent.
 */
export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  const icd10 = (sp.get("icd10") || "").trim();
  const cptA = (sp.get("cptA") || "").trim().toUpperCase();
  const cptB = (sp.get("cptB") || "").trim().toUpperCase();

  if (icd10) {
    if (!/^(?=.*[0-9])[A-Z][0-9A-Z]{2}(?:\.?[0-9A-Z]{1,4})?$/i.test(icd10)) {
      return NextResponse.json(
        { ok: false, error: "icd10 must be a valid ICD-10-CM code format (e.g. M54.50)." },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }
    const norm = icd10.replace(/\./g, "").toUpperCase();
    const full = lookupCmsIcd10Code(norm);
    const deletedHint = DELETED_ICD10_CODES[norm] ?? null;
    if (full.loaded) {
      return NextResponse.json(
        {
          ok: true,
          source: "cms-full-icd10cm",
          code: norm,
          valid: full.valid,
          description: full.description,
          deletedReplacementHint: deletedHint,
        },
        { status: 200, headers: NO_STORE_HEADERS }
      );
    }
    return NextResponse.json(
      {
        ok: true,
        source: "curated-fallback",
        code: norm,
        valid: deletedHint ? false : null,
        description: null,
        deletedReplacementHint: deletedHint,
      },
      { status: 200, headers: NO_STORE_HEADERS }
    );
  }

  if (cptA || cptB) {
    if (!cptA || !cptB) {
      return NextResponse.json(
        { ok: false, error: "Both cptA and cptB query parameters are required together." },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }
    if (!/^[A-Z0-9]{5}$/.test(cptA) || !/^[A-Z0-9]{5}$/.test(cptB)) {
      return NextResponse.json(
        { ok: false, error: "cptA and cptB must be 5-character CPT/HCPCS codes." },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }
    const tableParam = (sp.get("table") || "pra").trim().toLowerCase();
    const table: NcciTableKind = tableParam === "oph" ? "oph" : "pra";
    const full = lookupCmsNcciPair(cptA, cptB, table);
    if (full.loaded) {
      return NextResponse.json(
        {
          ok: true,
          source: table === "oph" ? "cms-full-ncci-oph" : "cms-full-ncci-pra",
          table,
          cptA,
          cptB,
          bundled: Boolean(full.hit),
          ccmi: full.hit?.ccmi ?? null,
          bypassAllowedWithModifier: full.hit ? full.hit.ccmi === "1" : null,
          effectiveDate: full.hit?.effectiveDate ?? null,
        },
        { status: 200, headers: NO_STORE_HEADERS }
      );
    }
    const curated =
      BUNDLING_MODIFIER_RULES.find(
        (r) =>
          (r.cptA === cptA && r.cptB === cptB) ||
          (r.cptA === cptB && r.cptB === cptA)
      ) ?? null;
    return NextResponse.json(
      {
        ok: true,
        source: "curated-fallback",
        cptA,
        cptB,
        bundled: Boolean(curated),
        ccmi: curated ? "1" : null,
        bypassAllowedWithModifier: curated ? true : null,
        requiredModifier: curated?.requiredModifier ?? null,
        rationale: curated?.rationale ?? null,
      },
      { status: 200, headers: NO_STORE_HEADERS }
    );
  }

  return NextResponse.json(
    {
      ok: true,
      ...getCmsRulesetStats(),
      curatedFallbackCounts: {
        deletedIcd10Codes: Object.keys(DELETED_ICD10_CODES).length,
        ncciModifierRules: BUNDLING_MODIFIER_RULES.length,
      },
    },
    { status: 200, headers: NO_STORE_HEADERS }
  );
}
