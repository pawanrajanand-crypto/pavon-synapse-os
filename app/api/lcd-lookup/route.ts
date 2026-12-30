import { NextRequest, NextResponse } from "next/server";
import { checkRateLimit } from "@/lib/rate-limit";

const NO_STORE_HEADERS = {
  "Cache-Control": "no-store, no-cache, must-revalidate, private",
  Pragma: "no-cache",
};

interface CachedToken {
  token: string;
  expiresAt: number;
}

let cachedLicenseToken: CachedToken | null = null;

async function getCmsLicenseToken(signal: AbortSignal): Promise<string | null> {
  if (cachedLicenseToken && cachedLicenseToken.expiresAt > Date.now()) {
    return cachedLicenseToken.token;
  }
  const res = await fetch(
    "https://api.coverage.cms.gov/v1/metadata/license-agreement/",
    { signal, headers: { Accept: "application/json" } }
  );
  if (!res.ok) return null;
  const json = (await res.json()) as {
    data?: Array<{ Token?: string }>;
  };
  const token = json.data?.[0]?.Token?.trim();
  if (!token) return null;
  cachedLicenseToken = {
    token,
    expiresAt: Date.now() + 30 * 60 * 1000,
  };
  return token;
}

interface CmsReportRow {
  document_id?: number;
  document_version?: number;
  document_display_id?: string;
  document_type?: string;
  title?: string;
  contractor_name_type?: string;
  effective_date?: string;
  retirement_date?: string;
  url?: string;
}

interface CmsArticleHcpcRow {
  article_id?: number;
  hcpc_code_id?: string;
  short_description?: string;
  long_description?: string;
}

const CPT_TOPIC_KEYWORDS: Record<string, string[]> = {
  "72148": ["lumbar", "spine", "mri", "magnetic resonance"],
  "72149": ["lumbar", "spine", "mri", "magnetic resonance"],
  "72158": ["lumbar", "spine", "mri", "magnetic resonance"],
  "70553": ["brain", "mri", "magnetic resonance", "neuro"],
  "73721": ["knee", "extremity", "mri", "joint", "magnetic resonance"],
  "93306": ["echo", "echocardiogram", "cardiac", "heart"],
  "64483": ["epidural", "spine", "injection", "pain", "nerve block"],
  "45385": ["colonoscopy", "endoscopy", "colorectal", "polypectomy"],
  "45380": ["colonoscopy", "endoscopy", "biopsy"],
  "27447": ["knee", "arthroplasty", "replacement", "joint"],
  "27130": ["hip", "arthroplasty", "replacement", "joint"],
  "22853": ["spine", "fusion", "lumbar", "spinal"],
  "11102": ["skin", "biopsy", "lesion", "dermatolog"],
  "11104": ["skin", "biopsy", "lesion", "dermatolog"],
  "17000": ["skin", "lesion", "destruction", "actinic"],
  "20610": ["joint", "injection", "arthrocentesis", "trigger"],
  "11720": ["nail", "debridement", "foot", "podiatr"],
  "29881": ["knee", "arthroscopy", "menisc"],
};

function cleanContractor(raw?: string): string {
  return (raw || "").replace(/\r?\n/g, " ").replace(/\s+/g, " ").trim();
}

function mapReportRow(r: CmsReportRow, docType: "LCD" | "ARTICLE") {
  return {
    lcdId:
      r.document_display_id ||
      `${docType === "ARTICLE" ? "A" : "L"}${r.document_id ?? ""}`,
    docType,
    title: r.title || `Untitled ${docType}`,
    contractor: cleanContractor(r.contractor_name_type),
    effectiveDate: r.effective_date || null,
    retirementDate: r.retirement_date || "N/A",
    url: r.url || null,
  };
}

const stateReportCache = new Map<
  string,
  {
    expiresAt: number;
    allLcds: ReturnType<typeof mapReportRow>[];
    allArticles: ReturnType<typeof mapReportRow>[];
  }
>();

async function fetchJsonWithTimeout(url: string, ms: number): Promise<unknown> {
  const controller = new AbortController();
  const t = setTimeout(() => controller.abort(), ms);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: { Accept: "application/json" },
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } finally {
    clearTimeout(t);
  }
}

/**
 * Live official CMS Medicare Coverage Database (MCD) API v1 lookup endpoint.
 * Supports:
 *   GET /api/lcd-lookup?state=TX&cpt=72148   -> Searches active Final LCDs + Billing Articles
 *   GET /api/lcd-lookup?state=TX&q=lumbar    -> Keyword search across active LCDs + Articles
 *   GET /api/lcd-lookup?articleId=57618      -> Exact HCPCS list inside a CMS Billing Article
 */
export async function GET(req: NextRequest) {
  const rl = checkRateLimit({
    request: req,
    bucket: "lcd-lookup",
    limit: 25,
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

  const sp = req.nextUrl.searchParams;
  const articleId = (sp.get("articleId") || "").trim();

  // Exact CMS Billing Article -> HCPCS code list mode
  if (articleId) {
    if (!/^\d{4,7}$/.test(articleId)) {
      return NextResponse.json(
        { ok: false, error: "articleId must be a numeric CMS article ID (e.g. 57618)." },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 7000);
    try {
      const token = await getCmsLicenseToken(controller.signal);
      if (!token) {
        return NextResponse.json(
          { ok: false, error: "Could not obtain CMS public license token." },
          { status: 502, headers: NO_STORE_HEADERS }
        );
      }
      const artRes = await fetch(
        `https://api.coverage.cms.gov/v1/data/article/hcpc-code?articleid=${encodeURIComponent(articleId)}`,
        {
          signal: controller.signal,
          headers: { Accept: "application/json", Authorization: `Bearer ${token}` },
        }
      );
      if (!artRes.ok) {
        return NextResponse.json(
          { ok: false, error: `CMS Article API returned HTTP ${artRes.status}.` },
          { status: 502, headers: NO_STORE_HEADERS }
        );
      }
      const artJson = (await artRes.json()) as { data?: CmsArticleHcpcRow[] };
      const rows = artJson.data ?? [];
      return NextResponse.json(
        {
          ok: true,
          source: "cms-mcd-v1",
          matchMode: "article-hcpc-list",
          articleId,
          codeCount: rows.length,
          codes: rows.slice(0, 30).map((r) => ({
            hcpc: r.hcpc_code_id || "",
            shortDescription: r.short_description || "",
          })),
        },
        { status: 200, headers: NO_STORE_HEADERS }
      );
    } catch {
      return NextResponse.json(
        { ok: false, error: "Could not reach CMS Article API (timeout or network error)." },
        { status: 504, headers: NO_STORE_HEADERS }
      );
    } finally {
      clearTimeout(timeout);
    }
  }

  const state = (sp.get("state") || "TX").trim().toUpperCase();
  if (!/^[A-Z]{2}$/.test(state)) {
    return NextResponse.json(
      { ok: false, error: "state must be a 2-letter US state code (e.g. TX, CA, FL)." },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  const cpt = (sp.get("cpt") || "").trim().toUpperCase();
  if (cpt && !/^[A-Z0-9]{5}$/.test(cpt)) {
    return NextResponse.json(
      { ok: false, error: "cpt must be a 5-character CPT/HCPCS code (e.g. 72148)." },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  const query = (sp.get("q") || "").trim().toLowerCase().slice(0, 80);

  try {
    let cached = stateReportCache.get(state);
    if (!cached || cached.expiresAt <= Date.now()) {
      // Independent timeouts so a slow Articles download never fails Final LCDs
      const [lcdSettled, artSettled] = await Promise.allSettled([
        fetchJsonWithTimeout(
          `https://api.coverage.cms.gov/v1/reports/local-coverage-final-lcds/?state=${encodeURIComponent(state)}`,
          12000
        ),
        fetchJsonWithTimeout(
          `https://api.coverage.cms.gov/v1/reports/local-coverage-articles/?state=${encodeURIComponent(state)}`,
          12000
        ),
      ]);

      if (lcdSettled.status !== "fulfilled") {
        return NextResponse.json(
          { ok: false, error: "Could not reach CMS Final LCD report (timeout or upstream error)." },
          { status: 504, headers: NO_STORE_HEADERS }
        );
      }

      const lcdJson = lcdSettled.value as { data?: CmsReportRow[] };
      const artJson =
        artSettled.status === "fulfilled"
          ? (artSettled.value as { data?: CmsReportRow[] })
          : { data: [] };

      cached = {
        expiresAt: Date.now() + 30 * 60 * 1000,
        allLcds: (lcdJson.data ?? []).map((r) => mapReportRow(r, "LCD")),
        allArticles: (artJson.data ?? []).map((r) => mapReportRow(r, "ARTICLE")),
      };
      stateReportCache.set(state, cached);
    }

    const { allLcds, allArticles } = cached;
    const combined = [...allLcds, ...allArticles];

    const keywords = query
      ? [query]
      : cpt && CPT_TOPIC_KEYWORDS[cpt]
      ? CPT_TOPIC_KEYWORDS[cpt]
      : [];

    let matched = combined;
    let matchMode: "keyword-lcd-and-article" | "state-sample" = "state-sample";

    if (keywords.length > 0) {
      const scored = combined
        .map((item) => {
          const titleLow = item.title.toLowerCase();
          const score = keywords.reduce(
            (sum, kw) => sum + (titleLow.includes(kw) ? 1 : 0),
            0
          );
          return { item, score };
        })
        .filter((x) => x.score > 0)
        .sort((a, b) => b.score - a.score);

      if (scored.length > 0) {
        matched = scored.map((x) => x.item);
        matchMode = "keyword-lcd-and-article";
      } else {
        matched = allLcds.slice(0, 8);
      }
    } else {
      matched = allLcds.slice(0, 8);
    }

    return NextResponse.json(
      {
        ok: true,
        source: "cms-mcd-v1",
        state,
        cpt: cpt || null,
        keywordsUsed: keywords,
        matchMode,
        totalStateFinalLcds: allLcds.length,
        totalStateArticles: allArticles.length,
        matchCount: matched.length,
        lcds: matched.slice(0, 12),
      },
      { status: 200, headers: NO_STORE_HEADERS }
    );
  } catch {
    return NextResponse.json(
      { ok: false, error: "Could not reach CMS Coverage API (timeout or network error)." },
      { status: 504, headers: NO_STORE_HEADERS }
    );
  }
}
