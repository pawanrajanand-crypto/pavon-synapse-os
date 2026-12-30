/**
 * Real Contract Fee-Schedule CSV Parser & Penny-Accurate CO-45 Underpayment Auditor.
 * Runs deterministically in both Browser and Node with zero external dependencies.
 */

export interface ContractRateRow {
  payerId: string;
  cptCode: string;
  modifier: string;
  allowedAmount: number;
  effectiveDate: string;
}

export interface RemitPaidLineRow {
  claimId: string;
  payerId: string;
  cptCode: string;
  modifier: string;
  billedAmount: number;
  paidAmount: number;
}

export type VarianceStatus =
  | "UNDERPAID"
  | "BALANCED"
  | "OVERPAID"
  | "NO_CONTRACT_RATE";

export interface FeeVarianceResult {
  claimId: string;
  payerId: string;
  cptCode: string;
  modifier: string;
  billedAmount: number;
  expectedAllowed: number | null;
  actualPaid: number;
  varianceDollars: number | null; // positive = underpaid (payer owes clinic)
  status: VarianceStatus;
  contractEffectiveDate: string | null;
}

export interface FeeScheduleAuditSummary {
  totalLines: number;
  matchedLines: number;
  underpaidCount: number;
  balancedCount: number;
  overpaidCount: number;
  unmatchedCount: number;
  totalExpectedAllowed: number;
  totalActualPaid: number;
  totalUnderpaidDollars: number;
  results: FeeVarianceResult[];
}

export const SAMPLE_CONTRACT_FEE_SCHEDULE_CSV = [
  "payer_id,cpt_code,modifier,allowed_amount,effective_date",
  "87726,99214,,168.50,2026-01-01",
  "87726,99214,25,168.50,2026-01-01",
  "87726,72148,,485.00,2026-01-01",
  "87726,64483,,390.00,2026-01-01",
  "60054,99214,,159.00,2026-01-01",
  "60054,73721,,512.00,2026-01-01",
  "00590,27447,,1620.00,2026-01-01",
  "00590,93306,,298.00,2026-01-01",
].join("\n");

export const SAMPLE_REMIT_LINES_CSV = [
  "claim_id,payer_id,cpt_code,modifier,billed_amount,paid_amount",
  "CLM-401,87726,99214,,320.00,118.00",
  "CLM-402,87726,72148,,1850.00,485.00",
  "CLM-403,87726,64483,,1200.00,295.00",
  "CLM-404,60054,73721,,1600.00,410.00",
  "CLM-405,00590,27447,,5400.00,1380.00",
  "CLM-406,00590,93306,,780.00,298.00",
  "CLM-407,62308,45385,,1450.00,620.00",
].join("\n");

const round2 = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100;

function splitCsvLine(line: string): string[] {
  const out: string[] = [];
  let cur = "";
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        cur += '"';
        i += 1;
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

function normMoney(raw: string): number {
  const cleaned = raw.replace(/[$,\s]/g, "");
  const val = parseFloat(cleaned);
  return Number.isFinite(val) ? round2(val) : NaN;
}

export function parseContractFeeScheduleCsv(csvText: string): ContractRateRow[] {
  const lines = csvText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  if (lines.length < 2) {
    throw new Error("Contract CSV must include a header row and at least 1 rate row.");
  }

  const headers = splitCsvLine(lines[0]).map((h) => h.toLowerCase().replace(/\s+/g, "_"));
  const idxPayer = headers.findIndex((h) => h === "payer_id" || h === "payer");
  const idxCpt = headers.findIndex((h) => h === "cpt_code" || h === "cpt" || h === "hcpcs");
  const idxMod = headers.findIndex((h) => h === "modifier" || h === "mod");
  const idxAllowed = headers.findIndex(
    (h) => h === "allowed_amount" || h === "allowed" || h === "contract_rate" || h === "rate"
  );
  const idxEff = headers.findIndex((h) => h === "effective_date" || h === "eff_date");

  if (idxPayer === -1 || idxCpt === -1 || idxAllowed === -1) {
    throw new Error(
      "Contract CSV requires columns: payer_id, cpt_code, allowed_amount (optional: modifier, effective_date)."
    );
  }

  const rows: ContractRateRow[] = [];
  for (let i = 1; i < lines.length; i++) {
    const cols = splitCsvLine(lines[i]);
    const payerId = (cols[idxPayer] || "").toUpperCase();
    const cptCode = (cols[idxCpt] || "").toUpperCase();
    const modifier = idxMod >= 0 ? (cols[idxMod] || "").toUpperCase() : "";
    const allowedAmount = normMoney(cols[idxAllowed] || "");
    const effectiveDate = idxEff >= 0 ? cols[idxEff] || "2026-01-01" : "2026-01-01";
    if (!payerId || !cptCode || !Number.isFinite(allowedAmount) || allowedAmount < 0) {
      continue;
    }
    rows.push({ payerId, cptCode, modifier, allowedAmount, effectiveDate });
  }

  if (rows.length === 0) {
    throw new Error("No valid contract rate rows found in CSV.");
  }
  return rows;
}

export function parseRemitLinesCsv(csvText: string): RemitPaidLineRow[] {
  const lines = csvText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  if (lines.length < 2) {
    throw new Error("Remit CSV must include a header row and at least 1 claim line.");
  }

  const headers = splitCsvLine(lines[0]).map((h) => h.toLowerCase().replace(/\s+/g, "_"));
  const idxClaim = headers.findIndex((h) => h === "claim_id" || h === "claim");
  const idxPayer = headers.findIndex((h) => h === "payer_id" || h === "payer");
  const idxCpt = headers.findIndex((h) => h === "cpt_code" || h === "cpt" || h === "hcpcs");
  const idxMod = headers.findIndex((h) => h === "modifier" || h === "mod");
  const idxBilled = headers.findIndex((h) => h === "billed_amount" || h === "billed");
  const idxPaid = headers.findIndex((h) => h === "paid_amount" || h === "paid");

  if (idxClaim === -1 || idxPayer === -1 || idxCpt === -1 || idxPaid === -1) {
    throw new Error(
      "Remit CSV requires columns: claim_id, payer_id, cpt_code, paid_amount (optional: modifier, billed_amount)."
    );
  }

  const rows: RemitPaidLineRow[] = [];
  for (let i = 1; i < lines.length; i++) {
    const cols = splitCsvLine(lines[i]);
    const claimId = cols[idxClaim] || `CLM-${i}`;
    const payerId = (cols[idxPayer] || "").toUpperCase();
    const cptCode = (cols[idxCpt] || "").toUpperCase();
    const modifier = idxMod >= 0 ? (cols[idxMod] || "").toUpperCase() : "";
    const paidAmount = normMoney(cols[idxPaid] || "");
    const billedAmount = idxBilled >= 0 ? normMoney(cols[idxBilled] || "") : paidAmount;
    if (!payerId || !cptCode || !Number.isFinite(paidAmount)) continue;
    rows.push({
      claimId,
      payerId,
      cptCode,
      modifier,
      billedAmount: Number.isFinite(billedAmount) ? billedAmount : paidAmount,
      paidAmount,
    });
  }

  if (rows.length === 0) {
    throw new Error("No valid remit claim lines found in CSV.");
  }
  return rows;
}

export function auditFeeScheduleVariances(
  contractRates: ContractRateRow[],
  remitLines: RemitPaidLineRow[]
): FeeScheduleAuditSummary {
  const exactIndex = new Map<string, ContractRateRow>();
  const baseIndex = new Map<string, ContractRateRow>();

  for (const r of contractRates) {
    exactIndex.set(`${r.payerId}|${r.cptCode}|${r.modifier}`, r);
    if (!r.modifier) {
      baseIndex.set(`${r.payerId}|${r.cptCode}`, r);
    }
  }

  const results: FeeVarianceResult[] = [];
  let underpaidCount = 0;
  let balancedCount = 0;
  let overpaidCount = 0;
  let unmatchedCount = 0;
  let totalExpectedAllowed = 0;
  let totalActualPaid = 0;
  let totalUnderpaidDollars = 0;

  for (const line of remitLines) {
    const matched =
      exactIndex.get(`${line.payerId}|${line.cptCode}|${line.modifier}`) ??
      baseIndex.get(`${line.payerId}|${line.cptCode}`) ??
      null;

    if (!matched) {
      unmatchedCount += 1;
      results.push({
        claimId: line.claimId,
        payerId: line.payerId,
        cptCode: line.cptCode,
        modifier: line.modifier,
        billedAmount: line.billedAmount,
        expectedAllowed: null,
        actualPaid: line.paidAmount,
        varianceDollars: null,
        status: "NO_CONTRACT_RATE",
        contractEffectiveDate: null,
      });
      continue;
    }

    const variance = round2(matched.allowedAmount - line.paidAmount);
    let status: VarianceStatus = "BALANCED";
    if (variance >= 0.01) {
      status = "UNDERPAID";
      underpaidCount += 1;
      totalUnderpaidDollars += variance;
    } else if (variance <= -0.01) {
      status = "OVERPAID";
      overpaidCount += 1;
    } else {
      balancedCount += 1;
    }

    totalExpectedAllowed += matched.allowedAmount;
    totalActualPaid += line.paidAmount;

    results.push({
      claimId: line.claimId,
      payerId: line.payerId,
      cptCode: line.cptCode,
      modifier: line.modifier,
      billedAmount: line.billedAmount,
      expectedAllowed: matched.allowedAmount,
      actualPaid: line.paidAmount,
      varianceDollars: variance,
      status,
      contractEffectiveDate: matched.effectiveDate,
    });
  }

  return {
    totalLines: remitLines.length,
    matchedLines: remitLines.length - unmatchedCount,
    underpaidCount,
    balancedCount,
    overpaidCount,
    unmatchedCount,
    totalExpectedAllowed: round2(totalExpectedAllowed),
    totalActualPaid: round2(totalActualPaid),
    totalUnderpaidDollars: round2(totalUnderpaidDollars),
    results,
  };
}

export function buildVarianceDisputeCsv(summary: FeeScheduleAuditSummary): string {
  const esc = (v: string | number | null) =>
    `"${String(v ?? "").replace(/"/g, '""')}"`;
  const header = [
    "Claim ID",
    "Payer ID",
    "CPT",
    "Modifier",
    "Billed ($)",
    "Contract Allowed ($)",
    "Actual Paid ($)",
    "CO-45 Variance ($)",
    "Status",
    "Contract Eff. Date",
  ];
  const rows = summary.results.map((r) =>
    [
      r.claimId,
      r.payerId,
      r.cptCode,
      r.modifier,
      r.billedAmount.toFixed(2),
      r.expectedAllowed !== null ? r.expectedAllowed.toFixed(2) : "",
      r.actualPaid.toFixed(2),
      r.varianceDollars !== null ? r.varianceDollars.toFixed(2) : "",
      r.status,
      r.contractEffectiveDate ?? "",
    ]
      .map(esc)
      .join(",")
  );
  return [header.map(esc).join(","), ...rows].join("\r\n");
}
