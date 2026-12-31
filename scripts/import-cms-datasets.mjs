#!/usr/bin/env node
/**
 * Zero-dependency CLI importer for official CMS / CDC coding datasets into `.data/cms/`.
 * All imported files stay strictly local (`.data/` is gitignored).
 *
 * Usage:
 *   node scripts/import-cms-datasets.mjs --icd10 <icd10cm-codes-2027.txt|csv> [--version FY2027]
 *   node scripts/import-cms-datasets.mjs --ncci <f1.txt> [--ncci <f2.txt> ...] [--table pra|oph] [--merge] [--version v33.0r0]
 *   node scripts/import-cms-datasets.mjs --mue <MCR_MUE_PractitionerServices.csv> [--table pra|oph|dme] [--version Eff-2027-01-01]
 *   node scripts/import-cms-datasets.mjs --rvu <PPRRVU2027_Jan.csv> [--version RVU27A]
 *   node scripts/import-cms-datasets.mjs --asp <payment-limit.csv> [--asp-not-payable <drugs-not-payable.csv>] [--version ASP-Jan2027]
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

const RVU_OUT = path.join(CMS_DIR, "mpfs-rvu.json");
const ASP_OUT = path.join(CMS_DIR, "partb-asp.json");

/** Parse CMS Medicare Part B Drug Payment Limit (ASP) CSV + optional NDRA not-payable CSV. */
export function parseAspPaymentLimitCsvText(rawText, notPayableText = "") {
  const codes = {};
  for (const rawLine of rawText.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line) continue;
    const cols = splitCsvLine(line);
    const hcpcs = (cols[0] || "").trim().toUpperCase();
    if (!/^[A-Z0-9]{5}$/.test(hcpcs)) continue;
    const limit = Number(cols[3]);
    if (!Number.isFinite(limit)) continue;
    const coins = Number(cols[4]);
    codes[hcpcs] = {
      hcpcs,
      description: (cols[1] || "").trim().slice(0, 80),
      dosage: (cols[2] || "").trim(),
      paymentLimit: Math.round(limit * 1000) / 1000,
      coinsurancePct: Number.isFinite(coins) ? coins : 20,
      ...(cols[10] ? { notes: cols[10].trim().slice(0, 120) } : {}),
    };
  }

  let notPayableCount = 0;
  if (notPayableText) {
    for (const rawLine of notPayableText.split(/\r?\n/)) {
      const line = rawLine.trim();
      if (!line) continue;
      const cols = splitCsvLine(line);
      const hcpcs = (cols[0] || "").trim().toUpperCase();
      if (!/^[A-Z0-9]{5}$/.test(hcpcs)) continue;
      const mfr = (cols[2] || "").trim();
      const desc = (cols[1] || "").trim().slice(0, 80);
      const existing = codes[hcpcs];
      codes[hcpcs] = {
        hcpcs,
        description: existing?.description || desc,
        dosage: existing?.dosage || "",
        paymentLimit: existing?.paymentLimit ?? 0,
        coinsurancePct: existing?.coinsurancePct ?? 0,
        notPayableUnderPartB: true,
        notPayableReason: `Manufacturer lacks active Medicaid NDRA${mfr ? ` (${mfr})` : ""}`,
      };
      notPayableCount++;
    }
  }
  return { codes, notPayableCount };
}

function num2(v) {
  const n = Number(v);
  return Number.isFinite(n) ? Math.round(n * 100) / 100 : 0;
}

/** Parse official CMS MPFS Relative Value CSV (`PPRRVU2027_Jan.csv`). */
export function parseMpfsRvuCsvText(rawText) {
  const codes = {};
  for (const rawLine of rawText.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line) continue;
    const cols = splitCsvLine(line);
    const hcpcs = (cols[0] || "").trim().toUpperCase();
    if (!/^[A-Z0-9]{5}$/.test(hcpcs)) continue;
    const mod = (cols[1] || "").trim().toUpperCase();
    const statusCode = (cols[3] || "").trim().toUpperCase();
    if (!/^[A-Z]$/.test(statusCode)) continue;
    const workRvu = Number(cols[5]) || 0;
    const nonFacTotalRvu = Number(cols[11]) || 0;
    const facTotalRvu = Number(cols[12]) || 0;
    const globalDays = (cols[14] || "").trim().toUpperCase();
    const multProc = (cols[18] || "").trim();
    const bilatSurg = (cols[19] || "").trim();
    const asstSurg = (cols[20] || "").trim();
    const convFactor = Number(cols[27]) || 0;
    const qppConvFactor = Number(cols[31]) || convFactor;
    const key = mod ? `${hcpcs}|${mod}` : hcpcs;

    codes[key] = {
      hcpcs,
      mod,
      description: (cols[2] || "").trim().slice(0, 80),
      statusCode,
      workRvu,
      nonFacTotalRvu,
      facTotalRvu,
      globalDays,
      multProc,
      bilatSurg,
      asstSurg,
      convFactor,
      qppConvFactor,
      nonFacAllowed: num2(nonFacTotalRvu * convFactor),
      facAllowed: num2(facTotalRvu * convFactor),
      qppNonFacAllowed: num2(nonFacTotalRvu * qppConvFactor),
      qppFacAllowed: num2(facTotalRvu * qppConvFactor),
      isAddOn: globalDays === "ZZZ",
    };
  }
  return codes;
}

function mueTarget(table) {
  if (table === "oph") return path.join(CMS_DIR, "mue-oph.json");
  if (table === "dme") return path.join(CMS_DIR, "mue-dme.json");
  return path.join(CMS_DIR, "mue-pra.json");
}

function splitCsvLine(line) {
  const out = [];
  let cur = "";
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        cur += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === "," && !inQuotes) {
      out.push(cur.trim());
      cur = "";
    } else {
      cur += ch;
    }
  }
  out.push(cur.trim());
  return out;
}

/** Parse official CMS MUE CSV (`HCPCS/CPT Code, MUE Value, MAI, Rationale`). */
export function parseMueCsvText(rawText) {
  const codes = {};
  for (const rawLine of rawText.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line) continue;
    const cols = splitCsvLine(line);
    const cpt = (cols[0] || "").replace(/["'\s]/g, "").toUpperCase();
    if (!/^[A-Z0-9]{5}$/.test(cpt)) continue;
    const maxUnitsRaw = (cols[1] || "").trim();
    if (!/^\d+$/.test(maxUnitsRaw)) continue;
    const maiField = (cols[2] || "").trim();
    const maiMatch = maiField.match(/^([123])\b(.*)$/);
    if (!maiMatch) continue;
    const mai = maiMatch[1];
    const maiLabel = (maiMatch[2] || "").trim() || (
      mai === "1" ? "Line Edit" : mai === "2" ? "Date of Service Edit: Policy" : "Date of Service Edit: Clinical"
    );
    const rationale = (cols[3] || "").trim();
    codes[cpt] = {
      maxUnits: Number(maxUnitsRaw),
      mai,
      maiLabel,
      rationale,
    };
  }
  return codes;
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
  for (const [label, table] of [
    ["MUE PRA (837P)", "pra"],
    ["MUE OPH (837I)", "oph"],
    ["MUE DME", "dme"],
  ]) {
    const p = mueTarget(table);
    if (!fs.existsSync(p)) {
      console.log(`${label}: not loaded (${p})`);
    } else {
      const m = JSON.parse(fs.readFileSync(p, "utf8"));
      console.log(`${label}: LOADED | count=${m.count} | version=${m.version} | source=${m.sourceFile}`);
    }
  }
  if (!fs.existsSync(RVU_OUT)) {
    console.log(`MPFS RVU: not loaded (${RVU_OUT})`);
  } else {
    const r = JSON.parse(fs.readFileSync(RVU_OUT, "utf8"));
    console.log(`MPFS RVU: LOADED | count=${r.count} | version=${r.version} | source=${r.sourceFile}`);
  }
  if (!fs.existsSync(ASP_OUT)) {
    console.log(`Part B ASP: not loaded (${ASP_OUT})`);
  } else {
    const a = JSON.parse(fs.readFileSync(ASP_OUT, "utf8"));
    console.log(
      `Part B ASP: LOADED | count=${a.count} (notPayable=${a.notPayableCount ?? 0}) | version=${a.version} | source=${a.sourceFile}`
    );
  }
}

const isCli =
  process.argv[1] && path.resolve(process.argv[1]).endsWith("import-cms-datasets.mjs");

if (isCli) {
  const icdPath = getArgs("--icd10")[0] || null;
  const ncciPaths = getArgs("--ncci");
  const muePath = getArgs("--mue")[0] || null;
  const rvuPath = getArgs("--rvu")[0] || null;
  const aspPath = getArgs("--asp")[0] || null;
  const aspNotPayablePath = getArgs("--asp-not-payable")[0] || null;
  const version = getArgs("--version")[0] || "CMS-IMPORT";
  const rawTable = (getArgs("--table")[0] || "pra").toLowerCase();
  const ncciTable = rawTable === "oph" ? "oph" : "pra";
  const mueTable = rawTable === "oph" ? "oph" : rawTable === "dme" ? "dme" : "pra";
  const mergeNcci = process.argv.includes("--merge");

  if (process.argv.includes("--status") || (!icdPath && ncciPaths.length === 0 && !muePath && !rvuPath && !aspPath)) {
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
    await importNcciStreaming(ncciPaths, ncciTable, version, mergeNcci);
  }

  if (muePath) {
    const abs = path.resolve(muePath);
    const raw = fs.readFileSync(abs, "utf8");
    const codes = parseMueCsvText(raw);
    const count = Object.keys(codes).length;
    if (count === 0) throw new Error(`No valid CMS MUE rows parsed from ${abs}`);
    const target = mueTarget(mueTable);
    writeAtomic(
      target,
      JSON.stringify({
        table: mueTable,
        version,
        importedAt: new Date().toISOString(),
        sourceFile: path.basename(abs),
        count,
        codes,
      })
    );
    const mb = (fs.statSync(target).size / (1024 * 1024)).toFixed(2);
    console.log(`Imported ${count} ${mueTable.toUpperCase()} MUE codes -> ${target} (${mb} MB)`);
  }

  if (rvuPath) {
    const abs = path.resolve(rvuPath);
    const raw = fs.readFileSync(abs, "utf8");
    const codes = parseMpfsRvuCsvText(raw);
    const count = Object.keys(codes).length;
    if (count === 0) throw new Error(`No valid MPFS RVU rows parsed from ${abs}`);
    writeAtomic(
      RVU_OUT,
      JSON.stringify({
        version,
        importedAt: new Date().toISOString(),
        sourceFile: path.basename(abs),
        count,
        codes,
      })
    );
    const mb = (fs.statSync(RVU_OUT).size / (1024 * 1024)).toFixed(2);
    console.log(`Imported ${count} MPFS RVU entries -> ${RVU_OUT} (${mb} MB)`);
  }

  if (aspPath) {
    const abs = path.resolve(aspPath);
    const raw = fs.readFileSync(abs, "utf8");
    const npRaw = aspNotPayablePath ? fs.readFileSync(path.resolve(aspNotPayablePath), "utf8") : "";
    const { codes, notPayableCount } = parseAspPaymentLimitCsvText(raw, npRaw);
    const count = Object.keys(codes).length;
    if (count === 0) throw new Error(`No valid Part B ASP rows parsed from ${abs}`);
    writeAtomic(
      ASP_OUT,
      JSON.stringify({
        version,
        importedAt: new Date().toISOString(),
        sourceFile: path.basename(abs) + (aspNotPayablePath ? `, ${path.basename(aspNotPayablePath)}` : ""),
        count,
        notPayableCount,
        codes,
      })
    );
    const kb = (fs.statSync(ASP_OUT).size / 1024).toFixed(1);
    console.log(`Imported ${count} Part B ASP drug codes (${notPayableCount} not-payable) -> ${ASP_OUT} (${kb} KB)`);
  }
}
