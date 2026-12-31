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
const MUE_FILES = {
  pra: path.join(CMS_DIR, "mue-pra.json"),
  oph: path.join(CMS_DIR, "mue-oph.json"),
  dme: path.join(CMS_DIR, "mue-dme.json"),
} as const;
const RVU_FILE = path.join(CMS_DIR, "mpfs-rvu.json");
const ASP_FILE = path.join(CMS_DIR, "partb-asp.json");

export interface CmsAspEntry {
  hcpcs: string;
  description: string;
  dosage: string;
  paymentLimit: number;
  coinsurancePct: number;
  notPayableUnderPartB?: boolean;
  notPayableReason?: string;
  notes?: string;
}

export interface CmsAspFile {
  version: string;
  importedAt: string;
  sourceFile: string;
  count: number;
  notPayableCount: number;
  codes: Record<string, CmsAspEntry>;
}

export interface CmsRvuEntry {
  hcpcs: string;
  mod: string;
  description: string;
  statusCode: string;
  workRvu: number;
  nonFacTotalRvu: number;
  facTotalRvu: number;
  globalDays: string;
  multProc: string;
  bilatSurg: string;
  asstSurg: string;
  convFactor: number;
  qppConvFactor: number;
  nonFacAllowed: number;
  facAllowed: number;
  qppNonFacAllowed: number;
  qppFacAllowed: number;
  isAddOn: boolean;
}

export interface CmsRvuFile {
  version: string;
  importedAt: string;
  sourceFile: string;
  count: number;
  codes: Record<string, CmsRvuEntry>; // key = `${hcpcs}` or `${hcpcs}|${mod}`
}

export type NcciTableKind = "pra" | "oph";
export type MueTableKind = "pra" | "oph" | "dme";

export interface CmsMueEntry {
  maxUnits: number;
  mai: "1" | "2" | "3";
  maiLabel: string;
  rationale: string;
}

export interface CmsMueFile {
  table: MueTableKind;
  version: string;
  importedAt: string;
  sourceFile: string;
  count: number;
  codes: Record<string, CmsMueEntry>;
}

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
const cachedMue: Record<MueTableKind, { mtimeMs: number; size: number; data: CmsMueFile } | null> = {
  pra: null,
  oph: null,
  dme: null,
};
let cachedRvu: { mtimeMs: number; size: number; data: CmsRvuFile } | null = null;
let cachedAsp: { mtimeMs: number; size: number; data: CmsAspFile } | null = null;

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

export function loadCmsMueStore(table: MueTableKind = "pra"): CmsMueFile | null {
  cachedMue[table] = readJsonCached(MUE_FILES[table], cachedMue[table]);
  return cachedMue[table]?.data ?? null;
}

export function lookupCmsMue(
  rawCpt: string,
  table: MueTableKind = "pra"
): { loaded: boolean; table: MueTableKind; hit: CmsMueEntry | null } {
  const store = loadCmsMueStore(table);
  if (!store) return { loaded: false, table, hit: null };
  const cpt = rawCpt.trim().toUpperCase();
  return { loaded: true, table, hit: store.codes[cpt] ?? null };
}

export function loadCmsRvuStore(): CmsRvuFile | null {
  cachedRvu = readJsonCached(RVU_FILE, cachedRvu);
  return cachedRvu?.data ?? null;
}

export function lookupCmsRvu(
  rawCpt: string,
  rawMod?: string
): { loaded: boolean; hit: CmsRvuEntry | null } {
  const store = loadCmsRvuStore();
  if (!store) return { loaded: false, hit: null };
  const cpt = rawCpt.trim().toUpperCase();
  const mod = (rawMod || "").trim().toUpperCase();
  const hit = (mod ? store.codes[`${cpt}|${mod}`] : undefined) ?? store.codes[cpt] ?? null;
  return { loaded: true, hit };
}

export function loadCmsAspStore(): CmsAspFile | null {
  cachedAsp = readJsonCached(ASP_FILE, cachedAsp);
  return cachedAsp?.data ?? null;
}

export function lookupCmsAsp(
  rawHcpcs: string
): { loaded: boolean; hit: CmsAspEntry | null } {
  const store = loadCmsAspStore();
  if (!store) return { loaded: false, hit: null };
  const hcpcs = rawHcpcs.trim().toUpperCase();
  return { loaded: true, hit: store.codes[hcpcs] ?? null };
}

function readNcciStatsOnly(
  tsvPath: string,
  metaPath: string,
  jsonFallbackPath: string | null,
  table: NcciTableKind,
  cached: CachedNcciMap | null
): { loaded: boolean; table: NcciTableKind; count: number; version?: string; importedAt?: string; sourceFile?: string } {
  // Reuse already-loaded RAM cache without re-reading disk
  if (cached && fs.existsSync(tsvPath)) {
    return {
      loaded: true,
      table,
      count: cached.meta.count,
      version: cached.meta.version,
      importedAt: cached.meta.importedAt,
      sourceFile: cached.meta.sourceFile,
    };
  }
  // Fast zero-RAM path: read tiny ~200-byte meta.json without parsing 1.7M+ TSV rows!
  if (fs.existsSync(tsvPath) && fs.existsSync(metaPath)) {
    try {
      const m = JSON.parse(fs.readFileSync(metaPath, "utf8")) as CmsNcciMeta;
      return {
        loaded: true,
        table,
        count: m.count,
        version: m.version,
        importedAt: m.importedAt,
        sourceFile: m.sourceFile,
      };
    } catch {
      return { loaded: false, table, count: 0 };
    }
  }
  if (jsonFallbackPath && fs.existsSync(jsonFallbackPath)) {
    try {
      const p = JSON.parse(fs.readFileSync(jsonFallbackPath, "utf8")) as CmsNcciJsonFile;
      return {
        loaded: true,
        table,
        count: p.count,
        version: p.version,
        importedAt: p.importedAt,
        sourceFile: p.sourceFile,
      };
    } catch {
      return { loaded: false, table, count: 0 };
    }
  }
  return { loaded: false, table, count: 0 };
}

export function getCmsRulesetStats() {
  const icd = loadCmsIcd10Store();
  // Read lightweight metadata only — never load 3.13M NCCI TSV pairs into RAM just to report counts!
  const praStats = readNcciStatsOnly(NCCI_PRA_TSV, NCCI_PRA_META, NCCI_PRA_JSON, "pra", cachedPra);
  const ophStats = readNcciStatsOnly(NCCI_OPH_TSV, NCCI_OPH_META, null, "oph", cachedOph);
  const muePra = loadCmsMueStore("pra");
  const mueOph = loadCmsMueStore("oph");
  const mueDme = loadCmsMueStore("dme");
  const rvu = loadCmsRvuStore();
  const asp = loadCmsAspStore();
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
    ncciPtp: praStats,
    ncciOph: ophStats,
    muePra: muePra
      ? {
          loaded: true,
          table: "pra" as const,
          count: muePra.count,
          version: muePra.version,
          importedAt: muePra.importedAt,
          sourceFile: muePra.sourceFile,
        }
      : { loaded: false, table: "pra" as const, count: 0 },
    mueOph: mueOph
      ? {
          loaded: true,
          table: "oph" as const,
          count: mueOph.count,
          version: mueOph.version,
          importedAt: mueOph.importedAt,
          sourceFile: mueOph.sourceFile,
        }
      : { loaded: false, table: "oph" as const, count: 0 },
    mueDme: mueDme
      ? {
          loaded: true,
          table: "dme" as const,
          count: mueDme.count,
          version: mueDme.version,
          importedAt: mueDme.importedAt,
          sourceFile: mueDme.sourceFile,
        }
      : { loaded: false, table: "dme" as const, count: 0 },
    mpfsRvu: rvu
      ? {
          loaded: true,
          count: rvu.count,
          version: rvu.version,
          importedAt: rvu.importedAt,
          sourceFile: rvu.sourceFile,
        }
      : { loaded: false, count: 0 },
    partBAsp: asp
      ? {
          loaded: true,
          count: asp.count,
          notPayableCount: asp.notPayableCount,
          version: asp.version,
          importedAt: asp.importedAt,
          sourceFile: asp.sourceFile,
        }
      : { loaded: false, count: 0, notPayableCount: 0 },
  };
}
