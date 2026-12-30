/**
 * Real-World Multi-Batch X12 835 Anomaly & Silent-Recoupment Detector.
 *
 * Scans one or more parsed Era835AuditReport objects to surface real patterns:
 * - E&M Bell-Curve Downcoding Shift (e.g. heavy 99213/99212 skew vs expected 99214/99215 ratio)
 * - Stealth Micro-PLB Recoupments (<= $100 offsets humans overlook individually)
 * - High CO-45 Contractual Adjustment Ratio per payer
 * - Payment Reversals (CLP02 === "22")
 *
 * 100% deterministic math on real parsed 835 claims — zero fabricated numbers.
 */

import type { Era835AuditReport } from "@/lib/era-835-audit-engine";

export interface EmPayerShiftRow {
  payer: string;
  emTotal: number;
  level3OrLower: number;
  level4OrHigher: number;
  lowLevelSharePct: number;
  highLevelSharePct: number;
  flaggedDowncodingRisk: boolean;
  countsByCpt: Record<string, number>;
}

export interface MicroPlbCluster {
  payer: string;
  reasonCode: string;
  occurrences: number;
  totalDollars: number;
  references: string[];
}

export interface PayerCo45Spike {
  payer: string;
  totalBilled: number;
  co45Dollars: number;
  co45PctOfBilled: number;
  claimIds: string[];
  flagged: boolean;
}

export interface RemitAnomalyReport {
  batchesScanned: number;
  totalClaimsScanned: number;
  emShifts: EmPayerShiftRow[];
  microPlbCount: number;
  microPlbDollars: number;
  microPlbClusters: MicroPlbCluster[];
  allPlbDollars: number;
  reversalsCount: number;
  reversalClaimIds: string[];
  co45Spikes: PayerCo45Spike[];
  anomalyCount: number;
}

const LOW_EM = new Set(["99202", "99203", "99212", "99213"]);
const HIGH_EM = new Set(["99204", "99205", "99214", "99215"]);
const round2 = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100;

export function detectRemitAnomalies(
  reports: Era835AuditReport[],
  options?: { maxExpectedLowEmPct?: number; microPlbCeiling?: number; co45AlertPct?: number }
): RemitAnomalyReport {
  const maxExpectedLowEmPct = options?.maxExpectedLowEmPct ?? 65;
  const microPlbCeiling = options?.microPlbCeiling ?? 100;
  const co45AlertPct = options?.co45AlertPct ?? 45;

  let totalClaimsScanned = 0;
  let allPlbDollars = 0;
  let microPlbCount = 0;
  let microPlbDollars = 0;
  const reversalClaimIds: string[] = [];

  const emByPayer = new Map<
    string,
    { low: number; high: number; counts: Record<string, number> }
  >();
  const microPlbMap = new Map<string, MicroPlbCluster>();
  const co45ByPayer = new Map<
    string,
    { billed: number; co45: number; claimIds: string[] }
  >();

  for (const rep of reports) {
    const payer = rep.payerName || "Unknown Payer";

    for (const c of rep.claims) {
      totalClaimsScanned += 1;

      if (c.statusCode === "22") {
        reversalClaimIds.push(c.claimId);
      }

      // E&M distribution tracking
      if (LOW_EM.has(c.cpt) || HIGH_EM.has(c.cpt)) {
        const entry = emByPayer.get(payer) ?? { low: 0, high: 0, counts: {} };
        if (LOW_EM.has(c.cpt)) entry.low += 1;
        else entry.high += 1;
        entry.counts[c.cpt] = (entry.counts[c.cpt] ?? 0) + 1;
        emByPayer.set(payer, entry);
      }

      // CO-45 adjustment tracking per payer
      const pEntry = co45ByPayer.get(payer) ?? { billed: 0, co45: 0, claimIds: [] };
      pEntry.billed += c.billed;
      const claimCo45 = c.adjustments
        .filter((a) => a.fullCode === "CO-45")
        .reduce((s, a) => s + a.amount, 0);
      if (claimCo45 > 0) {
        pEntry.co45 += claimCo45;
        pEntry.claimIds.push(c.claimId);
      }
      co45ByPayer.set(payer, pEntry);
    }

    // PLB micro-recoupment clustering
    for (const plb of rep.plbAdjustments) {
      allPlbDollars += plb.amount;
      if (plb.amount > 0 && plb.amount <= microPlbCeiling) {
        microPlbCount += 1;
        microPlbDollars += plb.amount;
        const key = `${payer}|${plb.reasonCode}`;
        const cluster = microPlbMap.get(key) ?? {
          payer,
          reasonCode: plb.reasonCode,
          occurrences: 0,
          totalDollars: 0,
          references: [],
        };
        cluster.occurrences += 1;
        cluster.totalDollars = round2(cluster.totalDollars + plb.amount);
        if (cluster.references.length < 6) cluster.references.push(plb.reference);
        microPlbMap.set(key, cluster);
      }
    }
  }

  const emShifts: EmPayerShiftRow[] = Array.from(emByPayer.entries()).map(
    ([payer, stats]) => {
      const total = stats.low + stats.high;
      const lowPct = total > 0 ? round2((stats.low / total) * 100) : 0;
      const highPct = total > 0 ? round2((stats.high / total) * 100) : 0;
      return {
        payer,
        emTotal: total,
        level3OrLower: stats.low,
        level4OrHigher: stats.high,
        lowLevelSharePct: lowPct,
        highLevelSharePct: highPct,
        flaggedDowncodingRisk: total >= 3 && lowPct >= maxExpectedLowEmPct,
        countsByCpt: stats.counts,
      };
    }
  );

  const co45Spikes: PayerCo45Spike[] = Array.from(co45ByPayer.entries())
    .map(([payer, stats]) => {
      const pct = stats.billed > 0 ? round2((stats.co45 / stats.billed) * 100) : 0;
      return {
        payer,
        totalBilled: round2(stats.billed),
        co45Dollars: round2(stats.co45),
        co45PctOfBilled: pct,
        claimIds: stats.claimIds,
        flagged: stats.co45 > 0 && pct >= co45AlertPct,
      };
    })
    .sort((a, b) => b.co45Dollars - a.co45Dollars);

  const microPlbClusters = Array.from(microPlbMap.values()).sort(
    (a, b) => b.totalDollars - a.totalDollars
  );

  const anomalyCount =
    emShifts.filter((e) => e.flaggedDowncodingRisk).length +
    co45Spikes.filter((c) => c.flagged).length +
    microPlbClusters.length +
    (reversalClaimIds.length > 0 ? 1 : 0);

  return {
    batchesScanned: reports.length,
    totalClaimsScanned,
    emShifts,
    microPlbCount,
    microPlbDollars: round2(microPlbDollars),
    microPlbClusters,
    allPlbDollars: round2(allPlbDollars),
    reversalsCount: reversalClaimIds.length,
    reversalClaimIds,
    co45Spikes,
    anomalyCount,
  };
}
