import fs from "node:fs";
import path from "node:path";

/**
 * Runtime loader & cached lookup index for optional full official CMS datasets
 * imported via `scripts/import-cms-datasets.mjs` into `.data/cms/`.
 *
 * Supports:
 *  - ICD-10-CM codes (`.data/cms/icd10cm.json`)
 *  - NCCI Practitioner PTP edits — `pra`, default for 837P (`.data/cms/ncci-ptp.tsv` + `.meta.json`, or legacy `.json`)
 *  - NCCI Hospital Outpatient PTP edits — `oph` (`.data/cms/ncci-oph.tsv` + `.meta.json`)
 *
 * When local dataset files are absent, all helpers degrade gracefully so
 * built-in curated rules continue working (e.g. on public hosted deployments).
 */

const CMS_DIR = path.join(process.cwd(), ".data", "cms");
const ICD10_FILE = path.join(CMS_DIR, "icd10cm.json");
const NCCI_PRA_TSV = path.join(CMS_DIR, "ncci-ptp.tsv");
const NCCI_PRA_META = path.join(CMS_DIR, "ncci-ptp.meta.json");
const NCCI_PRA_JSON = path.join(CMS_DIR, "ncci-ptp.json");
const NCCI_OPH_TSV = path.join(CMS_DIR, "ncci-oph.tsv");
const NCCI_OPH_META = path.join(CMS_DIR, "ncci-oph.meta.json");

export type NcciTableKind = "pra" | "oph";

export interface CmsNcciEntry {
  col1: string;
  col2: string;
  ccmi: "0" | "1" | "9";
  effectiveDate?: string;
}

export interface CmsIcd10File {
  version: string;
  importedAt: string;
  sourceFile: string;
  count: number;
  codes: Record<string, string>;
}

export interface CmsNcciMeta {
  table?: NcciTableKind;
  version: string;
  importedAt: string;
  sourceFile: string;
  count: number;
}

interface CmsNcciJsonFile extends CmsNcciMeta {
  pairs: Record<string, CmsNcciEntry>;
}

interface CachedNcciMap {
  mtimeMs: number;
  size: number;
  meta: CmsNcciMeta;
  map: Map<string, string>; // key: `${col1}|${col2}`, val: `${ccmi}|${effectiveDate}`
}

let cachedIcd10: { mtimeMs: number; size: number; data: CmsIcd10File } | null = null;
let cachedPra: CachedNcciMap | null = null;
let cachedOph: CachedNcciMap | null = null;

function readJsonCached<T>(
  filePath: string,
  current: { mtimeMs: number; size: number; data: T } | null
): { mtimeMs: number; size: number; data: T } | null {
  try {
    if (!fs.existsSync(filePath)) return null;
    const stat = fs.statSync(filePath);
    if (current && current.mtimeMs === stat.mtimeMs && current.size === stat.size) {
      return current;
    }
    const parsed = JSON.parse(fs.readFileSync(filePath, "utf8")) as T;
    return { mtimeMs: stat.mtimeMs, size: stat.size, data: parsed };
  } catch {
    return null;
  }
}

function loadNcciTsvCached(
  tsvPath: string,
  metaPath: string,
  current: CachedNcciMap | null,
  fallbackTable: NcciTableKind
): CachedNcciMap | null {
  try {
    if (!fs.existsSync(tsvPath)) return null;
    const stat = fs.statSync(tsvPath);
    if (current && current.mtimeMs === stat.mtimeMs && current.size === stat.size) {
      return current;
    }

    const raw = fs.readFileSync(tsvPath, "utf8");
    const map = new Map<string, string>();
    let start = 0;
    const len = raw.length;
    while (start < len) {
      let end = raw.indexOf("\n", start);
      if (end === -1) end = len;
      const line = raw.slice(start, end).trimEnd();
      start = end + 1;
      if (!line) continue;
      const t1 = line.indexOf("\t");
      const t2 = line.indexOf("\t", t1 + 1);
      if (t1 === -1 || t2 === -1) continue;
      const t3 = line.indexOf("\t", t2 + 1);
      const col1 = line.slice(0, t1);
      const col2 = line.slice(t1 + 1, t2);
      const ccmi = t3 === -1 ? line.slice(t2 + 1) : line.slice(t2 + 1, t3);
      const eff = t3 === -1 ? "" : line.slice(t3 + 1);
      map.set(`${col1}|${col2}`, `${ccmi}|${eff}`);
    }

    let meta: CmsNcciMeta;
    if (fs.existsSync(metaPath)) {
      meta = JSON.parse(fs.readFileSync(metaPath, "utf8")) as CmsNcciMeta;
    } else {
      meta = {
        table: fallbackTable,
        version: "CMS-IMPORT",
        importedAt: new Date(stat.mtimeMs).toISOString(),
        sourceFile: path.basename(tsvPath),
        count: map.size,
      };
    }
    return { mtimeMs: stat.mtimeMs, size: stat.size, meta, map };
  } catch {
    return null;
  }
}

function loadNcciJsonFallback(
  jsonPath: string,
  current: CachedNcciMap | null
): CachedNcciMap | null {
  try {
    if (!fs.existsSync(jsonPath)) return null;
    const stat = fs.statSync(jsonPath);
    if (current && current.mtimeMs === stat.mtimeMs && current.size === stat.size) {
      return current;
    }
    const parsed = JSON.parse(fs.readFileSync(jsonPath, "utf8")) as CmsNcciJsonFile;
    const map = new Map<string, string>();
    for (const [k, v] of Object.entries(parsed.pairs || {})) {
      map.set(k, `${v.ccmi}|${v.effectiveDate ?? ""}`);
    }
    return {
      mtimeMs: stat.mtimeMs,
      size: stat.size,
      meta: {
        table: "pra",
        version: parsed.version,
        importedAt: parsed.importedAt,
        sourceFile: parsed.sourceFile,
        count: parsed.count || map.size,
      },
      map,
    };
  } catch {
    return null;
  }
}

function getNcciStore(table: NcciTableKind = "pra"): CachedNcciMap | null {
  if (table === "oph") {
    cachedOph = loadNcciTsvCached(NCCI_OPH_TSV, NCCI_OPH_META, cachedOph, "oph");
    return cachedOph;
  }
  const tsv = loadNcciTsvCached(NCCI_PRA_TSV, NCCI_PRA_META, cachedPra, "pra");
  if (tsv) {
    cachedPra = tsv;
    return cachedPra;
  }
  cachedPra = loadNcciJsonFallback(NCCI_PRA_JSON, cachedPra);
  return cachedPra;
}

export function loadCmsIcd10Store(): CmsIcd10File | null {
  cachedIcd10 = readJsonCached(ICD10_FILE, cachedIcd10);
  return cachedIcd10?.data ?? null;
}

export function lookupCmsIcd10Code(rawCode: string): {
  loaded: boolean;
  valid: boolean | null;
  description: string | null;
} {
  const store = loadCmsIcd10Store();
  if (!store) return { loaded: false, valid: null, description: null };
  const key = rawCode.replace(/[^A-Za-z0-9]/g, "").toUpperCase();
  const desc = store.codes[key];
  return {
    loaded: true,
    valid: desc !== undefined,
    description: desc ?? null,
  };
}

export function lookupCmsNcciPair(
  cptA: string,
  cptB: string,
  table: NcciTableKind = "pra"
): { loaded: boolean; table: NcciTableKind; hit: CmsNcciEntry | null } {
  const store = getNcciStore(table);
  if (!store) return { loaded: false, table, hit: null };
  const a = cptA.trim().toUpperCase();
  const b = cptB.trim().toUpperCase();

  let col1 = a;
  let col2 = b;
  let val = store.map.get(`${a}|${b}`);
  if (val === undefined) {
    col1 = b;
    col2 = a;
    val = store.map.get(`${b}|${a}`);
  }
  if (val === undefined) return { loaded: true, table, hit: null };

  const sep = val.indexOf("|");
  const ccmi = (sep === -1 ? val : val.slice(0, sep)) as "0" | "1" | "9";
  const effectiveDate = sep === -1 ? "" : val.slice(sep + 1);
  return {
    loaded: true,
    table,
    hit: {
      col1,
      col2,
      ccmi,
      ...(effectiveDate ? { effectiveDate } : {}),
    },
  };
}

export function getCmsRulesetStats() {
  const icd = loadCmsIcd10Store();
  const pra = getNcciStore("pra");
  const oph = getNcciStore("oph");
  return {
    icd10: icd
      ? {
          loaded: true,
          count: icd.count,
          version: icd.version,
          importedAt: icd.importedAt,
          sourceFile: icd.sourceFile,
        }
      : { loaded: false, count: 0 },
    ncciPtp: pra
      ? {
          loaded: true,
          table: "pra" as const,
          count: pra.meta.count,
          version: pra.meta.version,
          importedAt: pra.meta.importedAt,
          sourceFile: pra.meta.sourceFile,
        }
      : { loaded: false, table: "pra" as const, count: 0 },
    ncciOph: oph
      ? {
          loaded: true,
          table: "oph" as const,
          count: oph.meta.count,
          version: oph.meta.version,
          importedAt: oph.meta.importedAt,
          sourceFile: oph.meta.sourceFile,
        }
      : { loaded: false, table: "oph" as const, count: 0 },
  };
}
