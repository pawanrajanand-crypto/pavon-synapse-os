#!/usr/bin/env node
/**
 * Realistic 12-claim messy X12 837P live stress test against http://localhost:3001/api/scrub-837p.
 * Exercises ALL 6 deterministic gates + ALL 8 loaded CMS/CDC datasets (3.25M+ rules).
 * Zero PHI — 100% synthetic test claims.
 *
 * Usage: node scripts/stress-test-837p.mjs [http://localhost:3001]
 */

import assert from "node:assert/strict";

const base = process.argv[2] || "http://localhost:3001";

const edi = [
  "ISA*00*          *00*          *ZZ*SYNTHCLINIC    *ZZ*CLEARINGHOUSE  *270105*1030*^*00501*000000999*0*P*:",
  "GS*HC*SYNTHCLINIC*CLEARINGHOUSE*20270105*1030*1*X*005010X222A1",
  "NM1*85*2*METRO ORTHO CLINIC*****XX*1234567893",
  "NM1*IL*1*DOE*JANE****MI*MEM100001",
  "NM1*PR*2*UNITEDHEALTHCARE*****PI*87726",

  // 1. Clean UHC control claim -> PASS_TO_CLEARINGHOUSE
  "CLM*STRESS_01_CLEAN*950.00***11:B:1*Y*A*Y*Y",
  "REF*G1*AUTH99210",
  "HI*ABK:M5450",
  "NM1*82*1*SMITH*JANE****XX*1234567893",
  "SV1*HC:99214:25*200.00*UN*1***1",
  "DTP*472*D8*20270102",
  "SV1*HC:11102*150.00*UN*1***1",
  "DTP*472*D8*20270102",
  "SV1*HC:72148*600.00*UN*1***1",
  "DTP*472*D8*20270102",

  // 2. Invalid NPI Luhn checksum -> BLOCK (CO-16)
  "CLM*STRESS_02_BADNPI*200.00***11:B:1*Y*A*Y*Y",
  "HI*ABK:M5450",
  "NM1*82*1*BAD*NPI****XX*1234567890",
  "SV1*HC:99214*200.00*UN*1***1",
  "DTP*472*D8*20270102",

  // 3. Missing REF*G1 prior auth on 72148 (UHC) -> BLOCK (CO-197)
  "CLM*STRESS_03_NOAUTH*600.00***11:B:1*Y*A*Y*Y",
  "HI*ABK:M5450",
  "NM1*82*1*SMITH*JANE****XX*1234567893",
  "SV1*HC:72148*600.00*UN*1***1",
  "DTP*472*D8*20270102",

  // 4. Deleted ICD-10 M545 + unknown code Z99999 -> BLOCK (CO-16)
  "CLM*STRESS_04_BADDX*200.00***11:B:1*Y*A*Y*Y",
  "HI*ABK:M545*ABF:Z99999",
  "NM1*82*1*SMITH*JANE****XX*1234567893",
  "SV1*HC:99214*200.00*UN*1***1",
  "DTP*472*D8*20270102",

  // 5. Unbalanced CLM02 + SV104=0 + out-of-range SV107=3 -> BLOCK (CO-16)
  "CLM*STRESS_05_BADSV1*999.00***11:B:1*Y*A*Y*Y",
  "HI*ABK:M5450",
  "NM1*82*1*SMITH*JANE****XX*1234567893",
  "SV1*HC:99214*200.00*UN*0***3",
  "DTP*472*D8*20270102",

  // Switch to Medicare Part B (00882)
  "NM1*PR*2*MEDICARE*****PI*00882",

  // 6. Full-table NCCI CCMI=0 (0001U + 96523) -> BLOCK (CO-97)
  "CLM*STRESS_06_CCMI0*300.00***11:B:1*Y*A*Y*Y",
  "HI*ABK:M5450",
  "NM1*82*1*SMITH*JANE****XX*1234567893",
  "SV1*HC:0001U*150.00*UN*1***1",
  "DTP*472*D8*20270102",
  "SV1*HC:96523*150.00*UN*1***1",
  "DTP*472*D8*20270102",

  // 7. Full-table NCCI CCMI=1 without modifier (0001U + 0030U same DOS) -> HOLD_FOR_AI
  "CLM*STRESS_07_CCMI1*300.00***11:B:1*Y*A*Y*Y",
  "HI*ABK:M5450",
  "NM1*82*1*SMITH*JANE****XX*1234567893",
  "SV1*HC:0001U*150.00*UN*1***1",
  "DTP*472*D8*20270102",
  "SV1*HC:0030U*150.00*UN*1***1",
  "DTP*472*D8*20270102",

  // 8. Full-table MUE MAI 2 line-split (0001U x1 + 0001U:59 x1 same DOS) -> BLOCK (CO-151)
  "CLM*STRESS_08_MUESPLIT*200.00***11:B:1*Y*A*Y*Y",
  "HI*ABK:M5450",
  "NM1*82*1*SMITH*JANE****XX*1234567893",
  "SV1*HC:0001U*100.00*UN*1***1",
  "DTP*472*D8*20270102",
  "SV1*HC:0001U:59*100.00*UN*1***1",
  "DTP*472*D8*20270102",

  // 9. Standalone ZZZ add-on code (11103) + Medicare Status I (99417) -> BLOCK
  "CLM*STRESS_09_ADDON_STATI*130.00***11:B:1*Y*A*Y*Y",
  "HI*ABK:L821",
  "NM1*82*1*SMITH*JANE****XX*1234567893",
  "SV1*HC:11103*80.00*UN*1***1",
  "DTP*472*D8*20270102",
  "SV1*HC:99417*50.00*UN*1***1",
  "DTP*472*D8*20270102",

  // 10. Medicare NDRA-excluded Part B drug (J0209) -> BLOCK (CO-96)
  "CLM*STRESS_10_NDRA*200.00***11:B:1*Y*A*Y*Y",
  "HI*ABK:T65891A",
  "NM1*82*1*SMITH*JANE****XX*1234567893",
  "SV1*HC:J0209*200.00*UN*1***1",
  "DTP*472*D8*20270102",

  // 11. Bilateral Modifier 50 on bilatSurg=0 code (99214) -> HOLD_FOR_AI
  "CLM*STRESS_11_BILAT*200.00***11:B:1*Y*A*Y*Y",
  "HI*ABK:M5450",
  "NM1*82*1*SMITH*JANE****XX*1234567893",
  "SV1*HC:99214:50*200.00*UN*1***1",
  "DTP*472*D8*20270102",

  // 12. Same NCCI pair (0001U + 0030U) on TWO DIFFERENT DOS -> PASS (zero false positive!)
  "CLM*STRESS_12_DIFFDOS_PASS*300.00***11:B:1*Y*A*Y*Y",
  "HI*ABK:M5450",
  "NM1*82*1*SMITH*JANE****XX*1234567893",
  "SV1*HC:0001U*150.00*UN*1***1",
  "DTP*472*D8*20270102",
  "SV1*HC:0030U*150.00*UN*1***1",
  "DTP*472*D8*20270103",
].join("~") + "~";

const t0 = performance.now();
const res = await fetch(`${base}/api/scrub-837p`, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ rawEdi: edi, evaluationDate: "2027-01-05" }),
});
const ms = (performance.now() - t0).toFixed(1);
assert.equal(res.status, 200, `Expected HTTP 200, got ${res.status}`);
const data = await res.json();

assert.equal(data.claim_count, 12, "Expected 12 claims in batch");

const expectations = [
  ["STRESS_01_CLEAN", "PASS_TO_CLEARINGHOUSE"],
  ["STRESS_02_BADNPI", "BLOCK_BEFORE_CLEARINGHOUSE"],
  ["STRESS_03_NOAUTH", "BLOCK_BEFORE_CLEARINGHOUSE"],
  ["STRESS_04_BADDX", "BLOCK_BEFORE_CLEARINGHOUSE"],
  ["STRESS_05_BADSV1", "BLOCK_BEFORE_CLEARINGHOUSE"],
  ["STRESS_06_CCMI0", "BLOCK_BEFORE_CLEARINGHOUSE"],
  ["STRESS_07_CCMI1", "HOLD_FOR_AI_POLICY_REVIEW"],
  ["STRESS_08_MUESPLIT", "BLOCK_BEFORE_CLEARINGHOUSE"],
  ["STRESS_09_ADDON_STATI", "BLOCK_BEFORE_CLEARINGHOUSE"],
  ["STRESS_10_NDRA", "BLOCK_BEFORE_CLEARINGHOUSE"],
  ["STRESS_11_BILAT", "HOLD_FOR_AI_POLICY_REVIEW"],
  ["STRESS_12_DIFFDOS_PASS", "PASS_TO_CLEARINGHOUSE"],
];

for (const [claimId, expected] of expectations) {
  const row = data.results.find((r) => r.claim_id === claimId);
  assert.ok(row, `Missing result row for ${claimId}`);
  assert.equal(row.verdict, expected, `${claimId}: expected ${expected}, got ${row.verdict}`);
  console.log(`[PASS] ${claimId.padEnd(23)} -> ${row.verdict} (${row.alert_count} alert(s))`);
}

// Verify summary dollar tie-out equals exact sum of rows
const sumBlocked = Math.round(data.results.filter((r) => r.verdict === "BLOCK_BEFORE_CLEARINGHOUSE").reduce((s, r) => s + r.total_charge, 0) * 100) / 100;
const sumHeld = Math.round(data.results.filter((r) => r.verdict === "HOLD_FOR_AI_POLICY_REVIEW").reduce((s, r) => s + r.total_charge, 0) * 100) / 100;
const sumPass = Math.round(data.results.filter((r) => r.verdict === "PASS_TO_CLEARINGHOUSE").reduce((s, r) => s + r.total_charge, 0) * 100) / 100;

assert.equal(data.summary.blocked_dollars, sumBlocked, "blocked_dollars tie-out mismatch");
assert.equal(data.summary.held_dollars, sumHeld, "held_dollars tie-out mismatch");
assert.equal(data.summary.clean_dollars, sumPass, "clean_dollars tie-out mismatch");
assert.equal(data.summary.blocked + data.summary.held_for_ai + data.summary.passed, 12);

console.log(
  `\nSTRESS_TEST_PASSED (12/12 claims in ${ms}ms) | Blocked=$${sumBlocked} (${data.summary.blocked}) | Held=$${sumHeld} (${data.summary.held_for_ai}) | Passed=$${sumPass} (${data.summary.passed})`
);
