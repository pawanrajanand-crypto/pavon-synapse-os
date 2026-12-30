#!/usr/bin/env node
/**
 * Zero-dependency CLI importer for official CMS / CDC coding datasets into `.data/cms/`.
 * All imported files stay strictly local (`.data/` is gitignored).
 *
 * Usage:
 *   node scripts/import-cms-datasets.mjs --icd10 <icd10cm-codes-2026.txt|csv> [--version FY2026]
 *   node scripts/import-cms-datasets.mjs --ncci <f1.txt> [--ncci <f2.txt> ...] [--table pra|oph] [--merge] [--version v33.0r0]
 *   node scripts/import-cms-datasets.mjs --status
 */

import fs from "node:fs";
import path from "node:path";
import readline from "node:readline";

const CMS_DIR = path.join(process.cwd(), ".data", "cms");
const ICD10_OUT = path.join(CMS_DIR, "icd10cm.json");

function ncciTargets(table) {
  if (table === "oph") {
    return {
      tsv: path.join(CMS_DIR, "ncci-oph.tsv"),
      meta: path.join(CMS_DIR, "ncci-oph.meta.json"),
    };
  }
  return {
    tsv: path.join(CMS_DIR, "ncci-ptp.tsv"),
    meta: path.join(CMS_DIR, "ncci-ptp.meta.json"),
  };
}

function getArgs(flag) {
  const values = [];
  for (let i = 0; i < process.argv.length; i++) {
    if (process.argv[i] === flag && process.argv[i + 1]) {
      values.push(process.argv[i + 1]);
    }
  }
  return values;
}

function writeAtomic(filePath, content) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  const tmp = `${filePath}.${process.pid}.tmp`;
  fs.writeFileSync(tmp, content, "utf8");
  fs.renameSync(tmp, filePath);
}

/** Parse official CDC/CMS fixed-width ICD-10-CM codes text OR CSV/TSV (`code,description`). */
export function parseIcd10Text(rawText) {
  const codes = {};
  for (const rawLine of rawText.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line) continue;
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

function parseNcciLine(rawLine) {
  const line = rawLine.trim();
  if (!line) return null;
  const sep = line.includes("\t") ? "\t" : ",";
  const cols = line.split(sep).map((c) => c.replace(/^"|"$/g, "").trim());

  const col1 = (cols[0] || "").toUpperCase();
  const col2 = (cols[1] || "").toUpperCase();
  if (!/^[A-Z0-9]{5}$/.test(col1) || !/^[A-Z0-9]{5}$/.test(col2)) return null;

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
    return null;
  }

  if (deletionDate && !/^(\*|N\/A|-)$/i.test(deletionDate)) {
    return null;
  }
  return { col1, col2, ccmi, effectiveDate };
}

/** Parse official CMS NCCI PTP CSV/TSV (`Column1, Column2, *, Effective, Deletion, CCMI`). */
export function parseNcciPtpText(rawText) {
  const pairs = {};
  for (const rawLine of rawText.split(/\r?\n/)) {
    const parsed = parseNcciLine(rawLine);
    if (!parsed) continue;
    pairs[`${parsed.col1}|${parsed.col2}`] = {
      col1: parsed.col1,
      col2: parsed.col2,
      ccmi: parsed.ccmi,
      ...(parsed.effectiveDate ? { effectiveDate: parsed.effectiveDate } : {}),
    };
  }
  return pairs;
}

async function importNcciStreaming(ncciPaths, table, version, merge) {
  const target = ncciTargets(table);
  const map = new Map();
  const sourceFiles = [];

  if (merge && fs.existsSync(target.tsv)) {
    const rl = readline.createInterface({
      input: fs.createReadStream(target.tsv, "utf8"),
      crlfDelay: Infinity,
    });
    for await (const line of rl) {
      if (!line) continue;
      const parts = line.split("\t");
      if (parts.length >= 3) {
        map.set(`${parts[0]}|${parts[1]}`, `${parts[2]}|${parts[3] || ""}`);
      }
    }
    if (fs.existsSync(target.meta)) {
      const m = JSON.parse(fs.readFileSync(target.meta, "utf8"));
      if (m.sourceFile) sourceFiles.push(m.sourceFile);
    }
  }

  for (const p of ncciPaths) {
    const abs = path.resolve(p);
    let fileActive = 0;
    const rl = readline.createInterface({
      input: fs.createReadStream(abs, "utf8"),
      crlfDelay: Infinity,
    });
    for await (const rawLine of rl) {
      const parsed = parseNcciLine(rawLine);
      if (!parsed) continue;
      map.set(`${parsed.col1}|${parsed.col2}`, `${parsed.ccmi}|${parsed.effectiveDate}`);
      fileActive++;
    }
    if (fileActive === 0) {
      throw new Error(`No valid active NCCI PTP pairs parsed from ${abs}`);
    }
    sourceFiles.push(path.basename(abs));
    console.log(`Parsed ${fileActive} active ${table.toUpperCase()} NCCI pairs from ${path.basename(abs)}`);
  }

  fs.mkdirSync(CMS_DIR, { recursive: true });
  const tmpTsv = `${target.tsv}.${process.pid}.tmp`;
  const ws = fs.createWriteStream(tmpTsv, "utf8");
  let ccmi0 = 0;
  let ccmi1 = 0;
  let chunk = "";
  let inChunk = 0;

  for (const [pairKey, val] of map.entries()) {
    const sepK = pairKey.indexOf("|");
    const sepV = val.indexOf("|");
    const col1 = pairKey.slice(0, sepK);
    const col2 = pairKey.slice(sepK + 1);
    const ccmi = val.slice(0, sepV);
    const eff = val.slice(sepV + 1);
    if (ccmi === "0") ccmi0++;
    else if (ccmi === "1") ccmi1++;
    chunk += `${col1}\t${col2}\t${ccmi}\t${eff}\n`;
    inChunk++;
    if (inChunk >= 10000) {
      if (!ws.write(chunk)) {
        await new Promise((resolve) => ws.once("drain", resolve));
      }
      chunk = "";
      inChunk = 0;
    }
  }
  if (chunk) ws.write(chunk);
  await new Promise((resolve, reject) => {
    ws.on("finish", resolve);
    ws.on("error", reject);
    ws.end();
  });
  fs.renameSync(tmpTsv, target.tsv);

  const meta = {
    table,
    version,
    importedAt: new Date().toISOString(),
    sourceFile: sourceFiles.join(", "),
    count: map.size,
    ccmi0,
    ccmi1,
  };
  writeAtomic(target.meta, JSON.stringify(meta));
  const mb = (fs.statSync(target.tsv).size / (1024 * 1024)).toFixed(2);
  console.log(
    `Imported ${map.size} total active ${table.toUpperCase()} NCCI pairs (${ccmi0} CCMI=0, ${ccmi1} CCMI=1) -> ${target.tsv} (${mb} MB)`
  );
}

function showStatus() {
  if (!fs.existsSync(ICD10_OUT)) {
    console.log(`ICD-10-CM: not loaded (${ICD10_OUT})`);
  } else {
    const parsed = JSON.parse(fs.readFileSync(ICD10_OUT, "utf8"));
    console.log(
      `ICD-10-CM: LOADED | count=${parsed.count} | version=${parsed.version} | importedAt=${parsed.importedAt} | source=${parsed.sourceFile}`
    );
  }

  for (const [label, table] of [
    ["NCCI PRA (837P)", "pra"],
    ["NCCI OPH (837I)", "oph"],
  ]) {
    const t = ncciTargets(table);
    if (fs.existsSync(t.meta) && fs.existsSync(t.tsv)) {
      const m = JSON.parse(fs.readFileSync(t.meta, "utf8"));
      const mb = (fs.statSync(t.tsv).size / (1024 * 1024)).toFixed(2);
      console.log(
        `${label}: LOADED | count=${m.count} (CCMI=0: ${m.ccmi0 ?? "?"}, CCMI=1: ${m.ccmi1 ?? "?"}) | version=${m.version} | size=${mb} MB | source=${m.sourceFile}`
      );
    } else if (table === "pra" && fs.existsSync(path.join(CMS_DIR, "ncci-ptp.json"))) {
      const p = JSON.parse(fs.readFileSync(path.join(CMS_DIR, "ncci-ptp.json"), "utf8"));
      console.log(
        `${label}: LOADED (legacy JSON) | count=${p.count} | version=${p.version} | source=${p.sourceFile}`
      );
    } else {
      console.log(`${label}: not loaded (${t.tsv})`);
    }
  }
}

const isCli =
  process.argv[1] && path.resolve(process.argv[1]).endsWith("import-cms-datasets.mjs");

if (isCli) {
  const icdPath = getArgs("--icd10")[0] || null;
  const ncciPaths = getArgs("--ncci");
  const version = getArgs("--version")[0] || "CMS-IMPORT";
  const rawTable = (getArgs("--table")[0] || "pra").toLowerCase();
  const table = rawTable === "oph" ? "oph" : "pra";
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
    writeAtomic(
      ICD10_OUT,
      JSON.stringify({
        version,
        importedAt: new Date().toISOString(),
        sourceFile: path.basename(abs),
        count,
        codes,
      })
    );
    console.log(`Imported ${count} ICD-10-CM codes into ${ICD10_OUT}`);
  }

  if (ncciPaths.length > 0) {
    await importNcciStreaming(ncciPaths, table, version, mergeNcci);
  }
}
