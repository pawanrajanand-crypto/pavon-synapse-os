#!/usr/bin/env node
/**
 * Zero-dependency CLI importer for official CMS / CDC coding datasets into `.data/cms/`.
 *
 * Usage:
 *   node scripts/import-cms-datasets.mjs --icd10 <icd10cm_codes_2026.txt|csv> [--version FY2026]
 *   node scripts/import-cms-datasets.mjs --ncci <f1.csv|txt> [--ncci <f2.csv|txt> ...] [--merge] [--version Q4-2026]
 *   node scripts/import-cms-datasets.mjs --status
 */

import fs from "node:fs";
import path from "node:path";

const CMS_DIR = path.join(process.cwd(), ".data", "cms");
const ICD10_OUT = path.join(CMS_DIR, "icd10cm.json");
const NCCI_OUT = path.join(CMS_DIR, "ncci-ptp.json");

function getArgs(flag) {
  const values = [];
  for (let i = 0; i < process.argv.length; i++) {
    if (process.argv[i] === flag && process.argv[i + 1]) {
      values.push(process.argv[i + 1]);
    }
  }
  return values;
}

function writeAtomic(filePath, data) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  const tmp = `${filePath}.${process.pid}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(data), "utf8");
  fs.renameSync(tmp, filePath);
}

/** Parse official CDC/CMS fixed-width ICD-10-CM codes text OR CSV (`code,description`). */
export function parseIcd10Text(rawText) {
  const codes = {};
  for (const rawLine of rawText.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line) continue;
    // Skip obvious CSV header
    if (/^code[,;\t]/i.test(line)) continue;

    let code = "";
    let desc = "";
    const csvMatch = line.match(/^"?([A-Z][0-9A-Z.]{2,7})"?\s*,\s*(.+)$/i);
    if (line.includes("\t")) {
      const parts = line.split("\t");
      code = (parts[0] || "").replace(/["'.\s]/g, "").toUpperCase();
      desc = (parts.slice(1).join("\t") || "").replace(/^"|"$/g, "").trim();
    } else if (csvMatch) {
      code = csvMatch[1].replace(/\./g, "").toUpperCase();
      desc = csvMatch[2].replace(/^"|"$/g, "").trim();
    } else {
      // Official CDC fixed-width: `A000    Cholera due to Vibrio cholerae...`
      const m = line.match(/^([A-Z][0-9A-Z.]{2,7})\s+(.+)$/i);
      if (!m) continue;
      code = m[1].replace(/\./g, "").toUpperCase();
      desc = m[2].trim();
    }

    // Support standard ICD-10-CM codes and newer official codes like QA00101/QA08
    if (/^(?=.*[0-9])[A-Z][0-9A-Z]{2,6}$/.test(code)) {
      codes[code] = desc.slice(0, 140);
    }
  }
  return codes;
}

/** Parse official CMS NCCI PTP CSV/TSV (`Column1, Column2, *, Effective, Deletion, CCMI`). */
export function parseNcciPtpText(rawText) {
  const pairs = {};
  const lines = rawText.split(/\r?\n/);
  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) continue;
    const sep = line.includes("\t") ? "\t" : ",";
    const cols = line
      .split(sep)
      .map((c) => c.replace(/^"|"$/g, "").trim());

    const col1 = (cols[0] || "").toUpperCase();
    const col2 = (cols[1] || "").toUpperCase();
    if (!/^[A-Z0-9]{5}$/.test(col1) || !/^[A-Z0-9]{5}$/.test(col2)) continue;

    // Official CMS layout: Col1, Col2, * (prior to 1996), Effective Date, Deletion Date, CCMI
    // Also support compact 3- or 4-column CSV: col1, col2, ccmi [, effectiveDate]
    let ccmi = "";
    let effectiveDate = "";
    let deletionDate = "";

    if (cols.length >= 6 && /^[019]$/.test(cols[5])) {
      effectiveDate = cols[3] || "";
      deletionDate = cols[4] || "";
      ccmi = cols[5];
    } else if (cols.length >= 3 && /^[019]$/.test(cols[2])) {
      ccmi = cols[2];
      effectiveDate = cols[3] || "";
    } else {
      continue;
    }

    // Skip deleted NCCI edits (non-empty Deletion Date that is not `*` or `N/A`)
    if (deletionDate && !/^(\*|N\/A|-)$/i.test(deletionDate)) {
      continue;
    }

    pairs[`${col1}|${col2}`] = {
      col1,
      col2,
      ccmi,
      ...(effectiveDate ? { effectiveDate } : {}),
    };
  }
  return pairs;
}

function showStatus() {
  for (const [label, filePath] of [
    ["ICD-10-CM", ICD10_OUT],
    ["NCCI PTP", NCCI_OUT],
  ]) {
    if (!fs.existsSync(filePath)) {
      console.log(`${label}: not loaded (${filePath})`);
      continue;
    }
    const parsed = JSON.parse(fs.readFileSync(filePath, "utf8"));
    console.log(
      `${label}: LOADED | count=${parsed.count} | version=${parsed.version} | importedAt=${parsed.importedAt} | source=${parsed.sourceFile}`
    );
  }
}

const isCli =
  process.argv[1] && path.resolve(process.argv[1]).endsWith("import-cms-datasets.mjs");

if (isCli) {
  const icdPath = getArgs("--icd10")[0] || null;
  const ncciPaths = getArgs("--ncci");
  const version = getArgs("--version")[0] || "CMS-IMPORT";
  const mergeNcci = process.argv.includes("--merge");

  if (process.argv.includes("--status") || (!icdPath && ncciPaths.length === 0)) {
    showStatus();
    process.exit(0);
  }

  if (icdPath) {
    const abs = path.resolve(icdPath);
    const raw = fs.readFileSync(abs, "utf8");
    const codes = parseIcd10Text(raw);
    const count = Object.keys(codes).length;
    if (count === 0) throw new Error(`No valid ICD-10-CM codes parsed from ${abs}`);
    writeAtomic(ICD10_OUT, {
      version,
      importedAt: new Date().toISOString(),
      sourceFile: path.basename(abs),
      count,
      codes,
    });
    console.log(`Imported ${count} ICD-10-CM codes into ${ICD10_OUT}`);
  }

  if (ncciPaths.length > 0) {
    let pairs = {};
    const sourceFiles = [];
    if (mergeNcci && fs.existsSync(NCCI_OUT)) {
      const existing = JSON.parse(fs.readFileSync(NCCI_OUT, "utf8"));
      pairs = existing.pairs || {};
      if (existing.sourceFile) sourceFiles.push(existing.sourceFile);
    }
    for (const p of ncciPaths) {
      const abs = path.resolve(p);
      const raw = fs.readFileSync(abs, "utf8");
      const parsed = parseNcciPtpText(raw);
      const partCount = Object.keys(parsed).length;
      if (partCount === 0) {
        throw new Error(`No valid active NCCI PTP pairs parsed from ${abs}`);
      }
      Object.assign(pairs, parsed);
      sourceFiles.push(path.basename(abs));
      console.log(`Parsed ${partCount} active NCCI PTP pairs from ${path.basename(abs)}`);
    }
    const count = Object.keys(pairs).length;
    writeAtomic(NCCI_OUT, {
      version,
      importedAt: new Date().toISOString(),
      sourceFile: sourceFiles.join(", "),
      count,
      pairs,
    });
    console.log(`Imported ${count} total active NCCI PTP pairs into ${NCCI_OUT}`);
  }
}
