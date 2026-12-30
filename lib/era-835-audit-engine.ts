export interface Parsed835Adjustment {
  groupCode: string;
  carc: string;
  fullCode: string;
  amount: number;
}

export interface Parsed835Claim {
  claimId: string;
  payer: string;
  patient: string;
  statusCode: string;
  cpt: string;
  billed: number;
  paid: number;
  patientResp: number;
  deniedAmount: number;
  adjustments: Parsed835Adjustment[];
  primaryCarc: string;
  rarcs: string[];
  category: string;
  overturnPct: number;
  expectedRecovery: number;
  priority: "CRITICAL" | "HIGH" | "STANDARD" | "MONITOR";
  rootCause: string;
  nextAction: string;
}

export interface Parsed835Plb {
  providerId: string;
  reasonCode: string;
  reference: string;
  amount: number;
  note: string;
}

export interface Era835Reconciliation {
  bprAmount: number | null;
  paymentMethod: string | null;
  paymentDate: string | null;
  traceNumber: string | null;
  sumClaimPaid: number;
  sumPlbOffsets: number;
  expectedNet: number;
  variance: number | null;
  balanced: boolean | null;
  reversalsCount: number;
}

export interface Era835AuditReport {
  fileLabel: string;
  generatedAt: string;
  payerName: string;
  totalClaims: number;
  deniedClaims: number;
  totalBilled: number;
  totalPaid: number;
  totalDenied: number;
  totalExpectedRecovery: number;
  totalPlbOffsets: number;
  reconciliation: Era835Reconciliation;
  claims: Parsed835Claim[];
  plbAdjustments: Parsed835Plb[];
  carcBreakdown: { code: string; count: number; deniedAmount: number; expectedRecovery: number }[];
}

interface CarcHeuristic {
  category: string;
  overturnPct: number;
  rootCause: string;
  nextAction: string;
}

const CARC_HEURISTICS: Record<string, CarcHeuristic> = {
  "CO-197": {
    category: "Prior Authorization",
    overturnPct: 86,
    rootCause: "Urgent/add-on procedure rendered without REF*G1 auth confirmation or payer portal precert.",
    nextAction: "File expedited retro-auth / Prudent Layperson appeal citing 45 CFR § 147.138 + op note.",
  },
  "CO-50": {
    category: "Medical Necessity (LCD)",
    overturnPct: 82,
    rootCause: "Documentation lacked explicit LCD conservative therapy duration or secondary etiology ICD-10.",
    nextAction: "Submit clinical reconsideration with indexed PT logs + Medicare LCD/NCD policy crosswalk.",
  },
  "CO-97": {
    category: "NCCI Bundling / Modifier",
    overturnPct: 91,
    rootCause: "Distinct anatomical/separate E&M procedure billed without Modifier 25, 59, or XS.",
    nextAction: "Submit corrected claim (Freq 7) appending Modifier XS/25 with operative pathology proof.",
  },
  "CO-45": {
    category: "Silent Downcoding / Fee Variance",
    overturnPct: 79,
    rootCause: "Contractual write-off exceeded fee schedule or stealth E&M 99214 → 99213 downcoding applied.",
    nextAction: "Run contract fee-schedule variance audit and dispute underpayment citing AMA MDM criteria.",
  },
  "CO-16": {
    category: "Missing / Invalid Data",
    overturnPct: 94,
    rootCause: "Missing rendering NPI, CLIA number, or invalid diagnosis pointer in SV107.",
    nextAction: "Correct demographic/coding element and transmit clean replacement claim immediately.",
  },
  "CO-22": {
    category: "Coordination of Benefits",
    overturnPct: 89,
    rootCause: "Primary carrier believes another payer holds primary liability (MSP / commercial COB).",
    nextAction: "Verify 271 active coverage order; attach primary EOB or patient COB update attestation.",
  },
  "CO-29": {
    category: "Timely Filing Window",
    overturnPct: 68,
    rootCause: "Claim received outside payer contractual 90/180-day window without prior 277CA proof.",
    nextAction: "Submit original clearinghouse 277CA acceptance timestamp proving timely initial transmission.",
  },
  "CO-18": {
    category: "Duplicate Claim",
    overturnPct: 74,
    rootCause: "Resubmitted corrected claim without Frequency Code 7 and original ICN in REF*F8.",
    nextAction: "Rebill as replacement (CLM05-3 = 7) with REF*F8 ICN or suppress if already adjudicated.",
  },
  "PR-204": {
    category: "Benefit Exclusion / ABN",
    overturnPct: 45,
    rootCause: "Service excluded under member plan summary or missing Medicare GA/GZ ABN modifier.",
    nextAction: "Validate benefit riders; if valid exclusion with signed ABN, route to patient statement.",
  },
  "CO-252": {
    category: "Attachment Required (ADR)",
    overturnPct: 92,
    rootCause: "Automated additional documentation request triggered for high-dollar surgical/implant line.",
    nextAction: "Transmit PWK/275 electronic chart packet (op note + implant invoice) within 15 days.",
  },
};

function getHeuristic(fullCode: string): CarcHeuristic {
  return (
    CARC_HEURISTICS[fullCode] || {
      category: "Payer Policy Adjustment",
      overturnPct: 72,
      rootCause: `Adverse remittance adjustment ${fullCode} requires contract & clinical policy verification.`,
      nextAction: "Inspect payer policy bulletin, verify 837P segment accuracy, and queue targeted reconsideration.",
    }
  );
}

export const SAMPLE_835_BATCHES: {
  id: string;
  label: string;
  subtitle: string;
  rawEdi: string;
}[] = [
  {
    id: "hospital-outpatient-10",
    label: "10-Claim Multi-Payer Hospital ERA ($68.4K)",
    subtitle: "Mix of CO-197, CO-50, CO-97, CO-45 downcoding, CO-22, CO-29, CO-16 & sneaky PLB offset",
    rawEdi: `ISA*00*          *00*          *ZZ*PAYERHUB       *ZZ*METROCLINIC    *261214*0830*^*00501*000000835*0*P*:~
GS*HP*PAYERHUB*METROCLINIC*20261214*0830*835*X*005010X221A1~
ST*835*0001~
BPR*I*11480.00*C*ACH*CCP*01*021000021*DA*882910022*1512345678**01*021000021*DA*110029384*20261214~
N1*PR*UNITEDHEALTHCARE COMMERCIAL*XV*87726~
CLP*CLM-83501*2*14500.00*0.00*0.00*12*ICN990101*11~
CAS*CO*197*14500.00~
NM1*QC*1*TORRES*MICHAEL~
SVC*HC:22612*14500.00*0.00**1~
LQ*HE*N704~
CLP*CLM-83502*2*6800.00*0.00*0.00*12*ICN990102*11~
CAS*CO*50*6800.00~
NM1*QC*1*BAKER*THOMAS~
SVC*HC:73721*6800.00*0.00**1~
LQ*HE*N115~
CLP*CLM-83503*2*5200.00*0.00*0.00*12*ICN990103*11~
CAS*CO*97*5200.00~
NM1*QC*1*COLLINS*PATRICIA~
SVC*HC:45380*5200.00*0.00**1~
LQ*HE*M15~
CLP*CLM-83504*1*1820.00*940.00*0.00*12*ICN990104*11~
CAS*CO*45*880.00~
NM1*QC*1*CHANG*ROBERT~
SVC*HC:99214*1820.00*940.00**1~
LQ*HE*N130~
CLP*CLM-83505*2*12400.00*0.00*0.00*12*ICN990105*11~
CAS*CO*22*12400.00~
NM1*QC*1*REYNOLDS*DIANA~
SVC*HC:27447*12400.00*0.00**1~
LQ*HE*N479~
CLP*CLM-83506*2*4100.00*0.00*0.00*12*ICN990106*11~
CAS*CO*29*4100.00~
NM1*QC*1*PATEL*ANITA~
SVC*HC:70553*4100.00*0.00**1~
LQ*HE*N211~
CLP*CLM-83507*2*3650.00*0.00*0.00*12*ICN990107*11~
CAS*CO*252*3650.00~
NM1*QC*1*MORGAN*DAVID~
SVC*HC:29881*3650.00*0.00**1~
LQ*HE*N290~
CLP*CLM-83508*2*2150.00*0.00*0.00*12*ICN990108*11~
CAS*CO*16*2150.00~
NM1*QC*1*GOMEZ*ELENA~
SVC*HC:93306*2150.00*0.00**1~
LQ*HE*MA130~
CLP*CLM-83509*2*1900.00*0.00*0.00*12*ICN990109*11~
CAS*CO*18*1900.00~
NM1*QC*1*WRIGHT*KEVIN~
SVC*HC:72148*1900.00*0.00**1~
LQ*HE*N522~
CLP*CLM-83510*1*15900.00*10540.00*1400.00*12*ICN990110*11~
CAS*PR*204*3960.00~
NM1*QC*1*BROOKS*HANNAH~
SVC*HC:64483*15900.00*10540.00**1~
LQ*HE*N425~
PLB*1234567893*20261231*WO:OVERPAY-8812*425.00*FB:MICRO-RETRACT-09*38.50~
SE*62*0001~`,
  },
  {
    id: "ma-surgical-audit-6",
    label: "6-Claim Medicare Advantage Surgical ERA ($54.9K)",
    subtitle: "High-dollar CMS-0057-F CO-197, LCD CO-50 & implant ADR CO-252 disputes",
    rawEdi: `ISA*00*          *00*          *ZZ*HUMANA_MA      *ZZ*METROCLINIC    *261214*1015*^*00501*000000836*0*P*:~
GS*HP*HUMANA_MA*METROCLINIC*20261214*1015*836*X*005010X221A1~
ST*835*0002~
BPR*I*6200.00*C*ACH*CCP*01*021000021*DA*882910022*1512345678**01*021000021*DA*110029384*20261214~
N1*PR*HUMANA MEDICARE ADVANTAGE PPO*XV*61101~
CLP*MA-4401*2*18400.00*0.00*0.00*MA*ICN4401*11~
CAS*CO*197*18400.00~
NM1*QC*1*HENDERSON*ARTHUR~
SVC*HC:22853*18400.00*0.00**1~
LQ*HE*N704~
CLP*MA-4402*2*9600.00*0.00*0.00*MA*ICN4402*11~
CAS*CO*50*9600.00~
NM1*QC*1*SULLIVAN*MARGARET~
SVC*HC:72148*9600.00*0.00**1~
LQ*HE*N115~
CLP*MA-4403*2*11200.00*0.00*0.00*MA*ICN4403*11~
CAS*CO*252*11200.00~
NM1*QC*1*PRICE*DONALD~
SVC*HC:27130*11200.00*0.00**1~
LQ*HE*N290~
CLP*MA-4404*1*7900.00*6200.00*0.00*MA*ICN4404*11~
CAS*CO*45*1700.00~
NM1*QC*1*FOSTER*LINDA~
SVC*HC:99215*7900.00*6200.00**1~
LQ*HE*N130~
CLP*MA-4405*2*4800.00*0.00*0.00*MA*ICN4405*11~
CAS*CO*97*4800.00~
NM1*QC*1*NGUYEN*LINH~
SVC*HC:45385*4800.00*0.00**1~
LQ*HE*M15~
CLP*MA-4406*2*3000.00*0.00*0.00*MA*ICN4406*11~
CAS*CO*16*3000.00~
NM1*QC*1*RAMIREZ*CARLOS~
SVC*HC:93306*3000.00*0.00**1~
LQ*HE*MA130~
PLB*1234567893*20261231*WO:MA-RETRO-21*610.00~
SE*41*0002~`,
  },
];

export function parseEra835Batch(rawEdi: string, fileLabel = "Uploaded 835 ERA"): Era835AuditReport {
  const cleaned = rawEdi.trim();
  if (!cleaned.includes("CLP*")) {
    throw new Error("Invalid X12 835 payload: no CLP* claim payment loops detected.");
  }

  const segTerm = cleaned.includes("~") ? "~" : "\n";
  const segments = cleaned
    .split(segTerm)
    .map((s) => s.replace(/\r?\n/g, "").trim())
    .filter(Boolean);

  let payerName = "Commercial / Medicare Payer";
  let bprAmount: number | null = null;
  let paymentMethod: string | null = null;
  let paymentDate: string | null = null;
  let traceNumber: string | null = null;
  let reversalsCount = 0;
  const claims: Parsed835Claim[] = [];
  const plbAdjustments: Parsed835Plb[] = [];

  const round2 = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100;

  let active: {
    claimId: string;
    statusCode: string;
    billed: number;
    paid: number;
    patientResp: number;
    patient: string;
    cpt: string;
    adjustments: Parsed835Adjustment[];
    rarcs: string[];
  } | null = null;

  const finalizeClaim = () => {
    if (!active) return;
    const deniedAmount =
      active.adjustments.reduce((sum, a) => sum + a.amount, 0) ||
      Math.max(0, active.billed - active.paid);
    const primaryAdj = active.adjustments[0];
    const primaryCarc = primaryAdj ? primaryAdj.fullCode : "CO-16";
    const h = getHeuristic(primaryCarc);
    const expectedRecovery = Number(((deniedAmount * h.overturnPct) / 100).toFixed(2));
    const priority: Parsed835Claim["priority"] =
      expectedRecovery >= 6000
        ? "CRITICAL"
        : expectedRecovery >= 2500
        ? "HIGH"
        : expectedRecovery >= 750
        ? "STANDARD"
        : "MONITOR";

    claims.push({
      claimId: active.claimId,
      payer: payerName,
      patient: active.patient || "Synthetic Member",
      statusCode: active.statusCode,
      cpt: active.cpt || "99214",
      billed: active.billed,
      paid: active.paid,
      patientResp: active.patientResp,
      deniedAmount,
      adjustments: active.adjustments,
      primaryCarc,
      rarcs: active.rarcs.length > 0 ? active.rarcs : ["N130"],
      category: h.category,
      overturnPct: h.overturnPct,
      expectedRecovery,
      priority,
      rootCause: h.rootCause,
      nextAction: h.nextAction,
    });
  };

  for (const seg of segments) {
    const els = seg.split("*");
    const tag = els[0];

    if (tag === "N1" && els[1] === "PR" && els[2]) {
      payerName = els[2];
    } else if (tag === "BPR" && els.length >= 3) {
      const parsedBpr = parseFloat(els[2] || "");
      if (Number.isFinite(parsedBpr)) bprAmount = round2(parsedBpr);
      paymentMethod = els[4] || null;
      const rawDate = els[16] || "";
      paymentDate = /^\d{8}$/.test(rawDate)
        ? `${rawDate.slice(0, 4)}-${rawDate.slice(4, 6)}-${rawDate.slice(6, 8)}`
        : rawDate || null;
    } else if (tag === "TRN" && els[2]) {
      traceNumber = els[2];
    } else if (tag === "CLP" && els.length >= 5) {
      finalizeClaim();
      const statusCode = els[2] || "2";
      if (statusCode === "22") reversalsCount += 1;
      active = {
        claimId: els[1] || `CLM-${claims.length + 1}`,
        statusCode,
        billed: parseFloat(els[3] || "0") || 0,
        paid: parseFloat(els[4] || "0") || 0,
        patientResp: parseFloat(els[5] || "0") || 0,
        patient: "Synthetic Member",
        cpt: "",
        adjustments: [],
        rarcs: [],
      };
    } else if (tag === "PLB" && els.length >= 5) {
      const providerId = els[1] || "NPI";
      for (let i = 3; i + 1 < els.length; i += 2) {
        const refParts = (els[i] || "").split(":");
        const reasonCode = refParts[0] || "WO";
        const reference = refParts[1] || "PROVIDER-OFFSET";
        const amount = parseFloat(els[i + 1] || "0") || 0;
        if (amount !== 0) {
          plbAdjustments.push({
            providerId,
            reasonCode,
            reference,
            amount,
            note:
              amount <= 50
                ? "Stealth sub-$50 PLB micro-recoupment — frequently missed in automated posting."
                : "Provider-level recoupment/offset deducted from EFT check total — verify recoupment letter.",
          });
        }
      }
    } else if (active) {
      if (tag === "NM1" && els[1] === "QC") {
        const last = els[3] || "";
        const first = els[4] || "";
        active.patient = [first, last].filter(Boolean).join(" ") || "Synthetic Member";
      } else if (tag === "SVC" && els[1]) {
        const parts = els[1].split(":");
        if (!active.cpt) active.cpt = parts[1] || parts[0] || "99214";
      } else if (tag === "CAS" && els.length >= 4) {
        const grp = els[1] || "CO";
        for (let i = 2; i + 1 < els.length; i += 3) {
          const carc = els[i];
          const amt = parseFloat(els[i + 1] || "0") || 0;
          if (carc && amt > 0) {
            active.adjustments.push({
              groupCode: grp,
              carc,
              fullCode: `${grp}-${carc}`,
              amount: amt,
            });
          }
        }
      } else if (tag === "LQ" && els[1] === "HE" && els[2]) {
        active.rarcs.push(els[2]);
      } else if ((tag === "MOA" || tag === "MIA") && els.length > 1) {
        for (let i = 1; i < els.length; i++) {
          if (/^[MN][A-Z]?\d+$/i.test(els[i] || "")) {
            active.rarcs.push(els[i]);
          }
        }
      }
    }
  }
  finalizeClaim();

  // Sort claims by Expected Recoverable Dollars descending (SaaS yield-weighted ranking)
  claims.sort((a, b) => b.expectedRecovery - a.expectedRecovery);

  const carcMap = new Map<string, { code: string; count: number; deniedAmount: number; expectedRecovery: number }>();
  for (const c of claims) {
    const existing = carcMap.get(c.primaryCarc) || {
      code: c.primaryCarc,
      count: 0,
      deniedAmount: 0,
      expectedRecovery: 0,
    };
    existing.count += 1;
    existing.deniedAmount += c.deniedAmount;
    existing.expectedRecovery += c.expectedRecovery;
    carcMap.set(c.primaryCarc, existing);
  }

  const carcBreakdown = Array.from(carcMap.values()).sort(
    (a, b) => b.expectedRecovery - a.expectedRecovery
  );

  const totalBilled = round2(claims.reduce((s, c) => s + c.billed, 0));
  const totalPaid = round2(claims.reduce((s, c) => s + c.paid, 0));
  const totalDenied = round2(claims.reduce((s, c) => s + c.deniedAmount, 0));
  const totalExpectedRecovery = round2(claims.reduce((s, c) => s + c.expectedRecovery, 0));
  const totalPlbOffsets = round2(plbAdjustments.reduce((s, p) => s + p.amount, 0));
  // ANSI X12 835 balancing equation: BPR02 == sum(CLP04) - sum(PLB adjustment amounts)
  const expectedNet = round2(totalPaid - totalPlbOffsets);
  const variance = bprAmount !== null ? round2(bprAmount - expectedNet) : null;
  const balanced = variance !== null ? Math.abs(variance) < 0.01 : null;

  return {
    fileLabel,
    generatedAt: "Safe Harbor Audit Snapshot",
    payerName,
    totalClaims: claims.length,
    deniedClaims: claims.filter((c) => c.deniedAmount > 0).length,
    totalBilled,
    totalPaid,
    totalDenied,
    totalExpectedRecovery,
    totalPlbOffsets,
    reconciliation: {
      bprAmount,
      paymentMethod,
      paymentDate,
      traceNumber,
      sumClaimPaid: totalPaid,
      sumPlbOffsets: totalPlbOffsets,
      expectedNet,
      variance,
      balanced,
      reversalsCount,
    },
    claims,
    plbAdjustments,
    carcBreakdown,
  };
}

export function buildEra835Csv(report: Era835AuditReport): string {
  const esc = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`;
  const headers = [
    "Priority",
    "Claim ID",
    "Payer",
    "Synthetic Patient",
    "CPT",
    "CARC",
    "RARCs",
    "Category",
    "Billed ($)",
    "Paid ($)",
    "Denied ($)",
    "Win Probability (%)",
    "Expected Cash Recovery ($)",
    "Upstream Root Cause",
    "Recommended Action",
  ];

  const rows = report.claims.map((c) =>
    [
      c.priority,
      c.claimId,
      c.payer,
      c.patient,
      c.cpt,
      c.primaryCarc,
      c.rarcs.join(" / "),
      c.category,
      c.billed.toFixed(2),
      c.paid.toFixed(2),
      c.deniedAmount.toFixed(2),
      `${c.overturnPct}%`,
      c.expectedRecovery.toFixed(2),
      c.rootCause,
      c.nextAction,
    ]
      .map(esc)
      .join(",")
  );

  return [headers.map(esc).join(","), ...rows].join("\r\n");
}

export function openExecutivePdfBrief(report: Era835AuditReport): void {
  const fmt = (n: number) =>
    n.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8" />
<title>Denial Control Room OS — Executive 835 Recovery Audit</title>
<style>
  * { box-sizing: border-box; font-family: -apple-system, BlinkMacSystemFont, "Inter", "Segoe UI", sans-serif; }
  body { margin: 0; padding: 32px; color: #0f172a; background: #ffffff; }
  .header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #006747; padding-bottom: 16px; margin-bottom: 22px; }
  .brand { font-size: 20px; font-weight: 700; color: #006747; }
  .sub { font-size: 11px; color: #475569; margin-top: 4px; }
  .badge { font-size: 10px; font-family: monospace; background: #ecfdf5; color: #047857; border: 1px solid #a7f3d0; padding: 4px 8px; border-radius: 6px; font-weight: 600; }
  .kpis { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; margin-bottom: 20px; }
  .kpi { border: 1px solid #e2e8f0; border-radius: 10px; padding: 12px; background: #f8fafc; }
  .kpi-label { font-size: 10px; text-transform: uppercase; color: #64748b; font-weight: 600; }
  .kpi-val { font-size: 20px; font-weight: 700; margin-top: 4px; color: #0f172a; }
  .kpi-val.mint { color: #006747; }
  .kpi-val.rose { color: #be123c; }
  .alert { background: #fffbeb; border: 1px solid #fcd34d; border-radius: 10px; padding: 12px; margin-bottom: 18px; font-size: 12px; color: #92400e; }
  h2 { font-size: 14px; text-transform: uppercase; letter-spacing: 0.05em; color: #334155; margin: 18px 0 10px; }
  table { width: 100%; border-collapse: collapse; font-size: 11px; }
  th { text-align: left; background: #0f172a; color: #ffffff; padding: 8px; font-weight: 600; }
  td { border-bottom: 1px solid #e2e8f0; padding: 8px; vertical-align: top; }
  tr:nth-child(even) td { background: #f8fafc; }
  .mono { font-family: ui-monospace, Menlo, Consolas, monospace; font-weight: 600; }
  .footer { margin-top: 24px; padding-top: 12px; border-top: 1px solid #cbd5e1; font-size: 10px; color: #64748b; display: flex; justify-content: space-between; }
  @media print { body { padding: 16px; } }
</style>
</head>
<body>
  <div class="header">
    <div>
      <div class="brand">PavON · Denial Control Room — 835 Recovery Brief</div>
      <div class="sub">Batch: ${report.fileLabel} · Payer: ${report.payerName} · Generated ${report.generatedAt}</div>
    </div>
    <div class="badge">ZERO-PHI SYNTHETIC AUDIT</div>
  </div>

  <div class="kpis">
    <div class="kpi"><div class="kpi-label">Total Billed (${report.totalClaims} Claims)</div><div class="kpi-val">${fmt(report.totalBilled)}</div></div>
    <div class="kpi"><div class="kpi-label">Adverse Adjustments</div><div class="kpi-val rose">${fmt(report.totalDenied)}</div></div>
    <div class="kpi"><div class="kpi-label">Expected Cash Recovery</div><div class="kpi-val mint">${fmt(report.totalExpectedRecovery)}</div></div>
    <div class="kpi"><div class="kpi-label">PLB Recoupment Offsets</div><div class="kpi-val">${fmt(report.totalPlbOffsets)}</div></div>
  </div>

  ${
    report.plbAdjustments.length > 0
      ? `<div class="alert"><strong>PLB Provider-Level Offset Alert:</strong> Detected ${report.plbAdjustments.length} silent check-level recoupment(s) totaling ${fmt(report.totalPlbOffsets)} (${report.plbAdjustments.map((p) => `${p.reasonCode}:${p.reference} ${fmt(p.amount)}`).join(", ")}). Audit recoupment letters before posting.</div>`
      : ""
  }

  <h2>Yield-Ranked Appeal &amp; Recovery Worklist</h2>
  <table>
    <thead>
      <tr>
        <th>Priority</th>
        <th>Claim / CPT</th>
        <th>CARC / RARC</th>
        <th>Denied</th>
        <th>Expected Cash</th>
        <th>Root Cause &amp; Next Best Action</th>
      </tr>
    </thead>
    <tbody>
      ${report.claims
        .map(
          (c) => `<tr>
            <td class="mono">${c.priority}</td>
            <td><div class="mono">${c.claimId}</div><div>CPT ${c.cpt} · ${c.patient}</div></td>
            <td><div class="mono">${c.primaryCarc}</div><div>${c.rarcs.join(", ")}</div></td>
            <td class="mono">${fmt(c.deniedAmount)}</td>
            <td class="mono" style="color:#006747">${fmt(c.expectedRecovery)} (${c.overturnPct}%)</td>
            <td><strong>${c.category}:</strong> ${c.rootCause}<br/><em>Action:</em> ${c.nextAction}</td>
          </tr>`
        )
        .join("")}
    </tbody>
  </table>

  <div class="footer">
    <span>Built by Pavan Raj. G · PavON Denial Control Room</span>
    <span>HIPAA Safe Harbor Synthetic Sandbox · Zero Live PHI</span>
  </div>
  <script>window.onload = () => setTimeout(() => window.print(), 250);</script>
</body>
</html>`;

  const popup = window.open("", "_blank", "width=1040,height=780");
  if (popup) {
    popup.document.open();
    popup.document.write(html);
    popup.document.close();
  }
}
