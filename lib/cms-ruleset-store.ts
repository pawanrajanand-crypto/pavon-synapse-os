import fs from "node:fs";
import path from "node:path";

/**
 * Runtime loader & cached lookup index for optional full official CMS datasets
 * imported via `scripts/import-cms-datasets.mjs` into `.data/cms/`.
 *
 * When `.data/cms/icd10cm.json` or `.data/cms/ncci-ptp.json` are absent,
 * all helpers degrade gracefully so built-in curated rules continue working.
 */

const CMS_DIR = path.join(process.cwd(), ".data", "cms");
const ICD10_FILE = path.join(CMS_DIR, "icd10cm.json");
const NCCI_FILE = path.join(CMS_DIR, "ncci-ptp.json");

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
  codes: Record<string, string>; // key = uppercase alphanumeric without dot, val = short description
}

export interface CmsNcciFile {
  version: string;
  importedAt: string;
  sourceFile: string;
  count: number;
  pairs: Record<string, CmsNcciEntry>; // key = `${col1}|${col2}`
}

let cachedIcd10: { mtimeMs: number; size: number; data: CmsIcd10File } | null = null;
let cachedNcci: { mtimeMs: number; size: number; data: CmsNcciFile } | null = null;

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

export function loadCmsIcd10Store(): CmsIcd10File | null {
  cachedIcd10 = readJsonCached(ICD10_FILE, cachedIcd10);
  return cachedIcd10?.data ?? null;
}

export function loadCmsNcciStore(): CmsNcciFile | null {
  cachedNcci = readJsonCached(NCCI_FILE, cachedNcci);
  return cachedNcci?.data ?? null;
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
  cptB: string
): { loaded: boolean; hit: CmsNcciEntry | null } {
  const store = loadCmsNcciStore();
  if (!store) return { loaded: false, hit: null };
  const a = cptA.trim().toUpperCase();
  const b = cptB.trim().toUpperCase();
  const hit = store.pairs[`${a}|${b}`] ?? store.pairs[`${b}|${a}`] ?? null;
  return { loaded: true, hit };
}

export function getCmsRulesetStats() {
  const icd = loadCmsIcd10Store();
  const ncci = loadCmsNcciStore();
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
    ncciPtp: ncci
      ? {
          loaded: true,
          count: ncci.count,
          version: ncci.version,
          importedAt: ncci.importedAt,
          sourceFile: ncci.sourceFile,
        }
      : { loaded: false, count: 0 },
  };
}
