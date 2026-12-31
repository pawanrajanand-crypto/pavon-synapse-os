import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { createRequire } from "node:module";

const root = process.cwd();
const outDir = fs.mkdtempSync(path.join(os.tmpdir(), "dcr-engine-tests-"));
const tscBin = path.join(root, "node_modules", "typescript", "bin", "tsc");

try {
  const tempTsconfig = path.join(outDir, "tsconfig.test.json");
  fs.writeFileSync(
    tempTsconfig,
    JSON.stringify({
      compilerOptions: {
        module: "commonjs",
        target: "ES2020",
        moduleResolution: "node",
        esModuleInterop: true,
        skipLibCheck: true,
        rootDir: root,
        outDir,
        baseUrl: root,
        paths: { "@/*": ["./*"] },
        typeRoots: [path.join(root, "node_modules", "@types")],
        types: ["node"],
      },
      files: [
        path.join(root, "lib/pre-clearinghouse-engine.ts"),
        path.join(root, "lib/era-835-audit-engine.ts"),
        path.join(root, "lib/phi-safe-harbor-scrubber.ts"),
        path.join(root, "lib/fee-schedule-parser.ts"),
        path.join(root, "lib/edi-837p-auto-fix.ts"),
        path.join(root, "lib/appeal-red-team.ts"),
        path.join(root, "lib/remit-anomaly-detector.ts"),
      ],
    }),
    "utf8"
  );
  execFileSync(process.execPath, [tscBin, "-p", tempTsconfig], {
    cwd: root,
    stdio: "inherit",
  });

  const require = createRequire(import.meta.url);
  const Module = require("node:module");
  const origResolve = Module._resolveFilename;
  Module._resolveFilename = function (request, parent, isMain, options) {
    if (typeof request === "string" && request.startsWith("@/")) {
      request = path.join(outDir, request.slice(2));
    }
    return origResolve.call(this, request, parent, isMain, options);
  };

  const pre = require(path.join(outDir, "lib", "pre-clearinghouse-engine.js"));
  const era = require(path.join(outDir, "lib", "era-835-audit-engine.js"));
  const phi = require(path.join(outDir, "lib", "phi-safe-harbor-scrubber.js"));
  const fee = require(path.join(outDir, "lib", "fee-schedule-parser.js"));
  const fix = require(path.join(outDir, "lib", "edi-837p-auto-fix.js"));
  const red = require(path.join(outDir, "lib", "appeal-red-team.js"));
  const anom = require(path.join(outDir, "lib", "remit-anomaly-detector.js"));

  // 1. Payer rules expanded to 8 real US payers
  assert.equal(Object.keys(pre.PAYER_RULES).length, 8, "Expected 8 payer rules");
  assert.ok(pre.BUNDLING_MODIFIER_RULES.length >= 10, "Expected >= 10 NCCI modifier rules");
  assert.ok(Object.keys(pre.DELETED_ICD10_CODES).length >= 4, "Expected >= 4 verified deleted ICD-10 codes");
  assert.ok(Object.keys(pre.MEDICAL_NECESSITY_LCD).length >= 8, "Expected >= 8 LCD CPT rules");

  // 2. 837P Gate checks: deleted ICD-10 R05, NCCI 11102+17000 without XS/59, replacement Freq 7 without REF*F8
  const test837 = [
    "ISA*00*          *00*          *ZZ*SENDER         *ZZ*AETNA          *261201*1200*^*00501*000000001*0*P*:",
    "GS*HC*SENDER*AETNA*20261201*1200*1*X*005010X222A1",
    "ST*837*0001*005010X222A1",
    "NM1*85*2*TEST CLINIC*****XX*1234567893",
    "NM1*IL*1*DOE*JANE****MI*AET99887766",
    "NM1*PR*2*AETNA*****PI*60054",
    "CLM*T-NCCI*450***11:B:7*Y*A*Y*Y",
    "HI*ABK:R05",
    "SV1*HC:11102*250*UN*1***1",
    "DTP*472*D8*20261201",
    "SV1*HC:17000*200*UN*1***1",
    "DTP*472*D8*20261201",
    "SE*11*0001",
    "GE*1*1",
    "IEA*1*000000001",
  ].join("~") + "~";

  const s1 = pre.scrubEdi837pBatch(test837, "2026-12-05");
  const alerts1 = s1.results[0].alerts.map((a) => `${a.gate}|${a.predicted_carc}|${a.reason}`);
  assert.ok(alerts1.some((a) => a.includes("3. NCCI & Modifiers") && a.includes("11102")), "Should block unmodifiered 11102+17000");
  assert.ok(alerts1.some((a) => a.includes("R05")), "Should block deleted ICD-10 R05");
  assert.ok(alerts1.some((a) => a.includes("REF*F8")), "Should block Freq 7 missing REF*F8");

  // 3. Same NCCI pair WITH Modifier XS + valid REF*F8 + valid ICD-10 R051 should PASS
  const clean837 = test837
    .replace("HI*ABK:R05~", "HI*ABK:R051~REF*F8*ORIGICN999~")
    .replace("SV1*HC:11102*", "SV1*HC:11102:XS*");
  const sClean = pre.scrubEdi837pBatch(clean837, "2026-12-05");
  assert.equal(sClean.results[0].verdict, "PASS_TO_CLEARINGHOUSE", `Expected PASS, got ${JSON.stringify(sClean.results[0].alerts)}`);

  // 4. Duplicate Shield within same batch
  const dup837 = [
    "ISA*00*          *00*          *ZZ*SENDER         *ZZ*UHC            *261201*1200*^*00501*000000002*0*P*:",
    "GS*HC*SENDER*UHC*20261201*1200*2*X*005010X222A1",
    "ST*837*0001*005010X222A1",
    "NM1*85*2*TEST CLINIC*****XX*1234567893",
    "NM1*IL*1*SMITH*JOHN****MI*UHC123456",
    "NM1*PR*2*UHC*****PI*87726",
    "CLM*D1*100***11:B:1*Y*A*Y*Y",
    "HI*ABK:M5450",
    "SV1*HC:99214*100*UN*1***1",
    "DTP*472*D8*20261201",
    "CLM*D2*100***11:B:1*Y*A*Y*Y",
    "HI*ABK:M5450",
    "SV1*HC:99214*100*UN*1***1",
    "DTP*472*D8*20261201",
    "SE*13*0001",
    "GE*1*2",
    "IEA*1*000000002",
  ].join("~") + "~";
  const sDup = pre.scrubEdi837pBatch(dup837, "2026-12-05");
  assert.equal(sDup.results[0].verdict, "PASS_TO_CLEARINGHOUSE");
  assert.equal(sDup.results[1].verdict, "BLOCK_BEFORE_CLEARINGHOUSE");
  assert.ok(sDup.results[1].alerts.some((a) => a.predicted_carc === "CO-18"));

  // 5. X12 835 BPR02 Balancing + CLP02=22 Reversal detection
  const bal835 = [
    "ISA*00*          *00*          *ZZ*UHC87726       *ZZ*CLINIC         *261205*1200*^*00501*000000100*0*P*:",
    "BPR*I*1150.00*C*ACH*CCP*01*091000019*DA*123*1512345678**01*021000021*DA*987*20261205",
    "TRN*1*TRN998877*1512345678",
    "N1*PR*UNITEDHEALTHCARE*XV*87726",
    "CLP*C1*1*1500.00*1200.00*0.00*CI*ICN1*11",
    "CAS*CO*45*300.00",
    "CLP*C2*22*500.00*-0.00*0.00*CI*ICN2*11",
    "CAS*CO*197*500.00",
    "PLB*1234567893*20261231*WO:RECOUP1*50.00",
  ].join("~") + "~";
  const r835 = era.parseEra835Batch(bal835, "bal.835");
  assert.equal(r835.reconciliation.bprAmount, 1150);
  assert.equal(r835.reconciliation.sumClaimPaid, 1200);
  assert.equal(r835.reconciliation.sumPlbOffsets, 50);
  assert.equal(r835.reconciliation.expectedNet, 1150);
  assert.equal(r835.reconciliation.balanced, true);
  assert.equal(r835.reconciliation.variance, 0);
  assert.equal(r835.reconciliation.traceNumber, "TRN998877");
  assert.equal(r835.reconciliation.paymentDate, "2026-12-05");
  assert.equal(r835.reconciliation.reversalsCount, 1);

  // 6. Out-of-balance detection
  const unbal835 = bal835.replace("BPR*I*1150.00*", "BPR*I*1100.00*");
  const rUnbal = era.parseEra835Batch(unbal835, "unbal.835");
  assert.equal(rUnbal.reconciliation.balanced, false);
  assert.equal(rUnbal.reconciliation.variance, -50);

  // 7. Safe Harbor PHI scrubber zero-leak check
  const scrub = phi.scrubFreeTextPhiInBrowser(
    "Patient Alice Walker SSN 123-45-6789 DOB 03/15/1980 email alice@clinic.org MRN: MRN99123 completed 7 weeks of physical therapy."
  );
  assert.ok(!scrub.scrubbedText.includes("123-45-6789"), "SSN leaked");
  assert.ok(!scrub.scrubbedText.includes("alice@clinic.org"), "Email leaked");
  assert.ok(!scrub.scrubbedText.includes("Alice Walker"), "Patient name leaked");
  assert.ok(!scrub.scrubbedText.includes("MRN99123"), "MRN leaked");
  assert.ok(scrub.scrubbedText.includes("7 weeks of physical therapy"), "Clinical duration stripped!");

  // 8. Contract Fee-Schedule CSV Parser & CO-45 Underpayment Variance Math
  const rates = fee.parseContractFeeScheduleCsv(fee.SAMPLE_CONTRACT_FEE_SCHEDULE_CSV);
  const remits = fee.parseRemitLinesCsv(fee.SAMPLE_REMIT_LINES_CSV);
  const feeAudit = fee.auditFeeScheduleVariances(rates, remits);
  assert.equal(feeAudit.totalLines, 7);
  assert.equal(feeAudit.matchedLines, 6);
  assert.equal(feeAudit.unmatchedCount, 1);
  assert.equal(feeAudit.underpaidCount, 4);
  assert.equal(feeAudit.balancedCount, 2);
  // Underpayments: (168.50-118) + (390-295) + (512-410) + (1620-1380) = 50.50 + 95 + 102 + 240 = 487.50
  assert.equal(feeAudit.totalUnderpaidDollars, 487.5);
  const csvOut = fee.buildVarianceDisputeCsv(feeAudit);
  assert.ok(csvOut.includes("UNDERPAID") && csvOut.includes("50.50"), "Dispute CSV missing expected variances");

  // 9. CLM02 != sum(SV102) balancing rejection
  const unbal837 = clean837.replace("CLM*T-NCCI*450***", "CLM*T-NCCI*500***");
  const sUnbal = pre.scrubEdi837pBatch(unbal837, "2026-12-05");
  assert.equal(sUnbal.results[0].verdict, "BLOCK_BEFORE_CLEARINGHOUSE");
  assert.ok(sUnbal.results[0].alerts.some((a) => a.segment === "CLM02 / SV102"), "Expected CLM02 / SV102 balancing block");

  // 10. Duplicate same-CPT line warning without repeat/laterality modifier
  const dupLine837 = [
    "ISA*00*          *00*          *ZZ*SENDER         *ZZ*UHC            *261201*1200*^*00501*000000003*0*P*:",
    "GS*HC*SENDER*UHC*20261201*1200*3*X*005010X222A1",
    "ST*837*0001*005010X222A1",
    "NM1*85*2*TEST CLINIC*****XX*1234567893",
    "NM1*IL*1*SMITH*JOHN****MI*UHC123456",
    "NM1*PR*2*UHC*****PI*87726",
    "CLM*DL-1*300***11:B:1*Y*A*Y*Y",
    "HI*ABK:M5450",
    "SV1*HC:20610*150*UN*1***1",
    "DTP*472*D8*20261201",
    "SV1*HC:20610*150*UN*1***1",
    "DTP*472*D8*20261201",
    "SE*11*0001",
    "GE*1*3",
    "IEA*1*000000003",
  ].join("~") + "~";
  const sDupLine = pre.scrubEdi837pBatch(dupLine837, "2026-12-05");
  assert.ok(sDupLine.results[0].alerts.some((a) => a.severity === "WARN" && a.reason.includes("20610")), "Expected duplicate same-CPT line WARN");

  // 11. Safe 837P Auto-Fix Proposal & Patch Engine (never fabricates coding fixes without approval)
  const proposals = fix.proposeEdi837Patches(unbal837, "2026-12-05");
  assert.ok(proposals.some((p) => p.safetyTier === "SAFE_AUTO_APPLY" && p.id.endsWith("-clm02-balance")));
  const safeOnlyIds = new Set(proposals.filter((p) => p.safetyTier === "SAFE_AUTO_APPLY").map((p) => p.id));
  const patched = fix.applyEdi837Patches({
    rawEdi: unbal837,
    proposals,
    approvedIds: safeOnlyIds,
    inputValues: {},
    evaluationDate: "2026-12-05",
  });
  assert.equal(patched.appliedCount, 1);
  assert.equal(patched.remainingAlertsAfterFix, 0, "Expected 0 remaining alerts after balancing CLM02");
  assert.ok(patched.diffLines.some((d) => d.type === "added" && d.line.includes("450.00")));

  // 12. Adversarial Payer-Bot Red Team Auditor (weak letter vs strong letter)
  const weakRed = red.runPayerBotRedTeamAudit({
    letterMarkdown: "Please pay claim [CLAIM_ID_1]. Thank you.",
    carcCode: "CO-197",
    payerId: "UHC_COMMERCIAL",
    cptCode: "72148",
    dateOfService: "2026-11-14",
    policyNumbers: ["2026T0412B"],
    checklist: [{ criterion_id: "§2.1", policy_requirement: "6 wks PT", clinical_evidence_found: "None", status: "MISSING" }],
    hasEobAttached: false,
    hasChartAttached: false,
  });
  assert.equal(weakRed.verdict, "HIGH_REJECTION_RISK");
  assert.ok(weakRed.blockerCount >= 3, "Expected >=3 blockers on weak letter");
  assert.ok(weakRed.strengthenAddendum && weakRed.strengthenAddendum.length > 20);

  const strongRed = red.runPayerBotRedTeamAudit({
    letterMarkdown:
      "Dear Appeals Team, per Policy L34220 / 2026T0412B and CMS-0057-F / ERISA 29 CFR 2560.503-1, urgent X12 278 trace was submitted prior to DOS following 7 weeks of PT. Sincerely, Dr. Vance, NPI 1234567893.",
    carcCode: "CO-197",
    payerId: "UHC_COMMERCIAL",
    cptCode: "72148",
    dateOfService: "2026-11-14",
    policyNumbers: ["2026T0412B"],
    checklist: [{ criterion_id: "§2.1", policy_requirement: "6 wks PT", clinical_evidence_found: "7 wks PT", status: "MET" }],
    hasEobAttached: true,
    hasChartAttached: true,
  });
  assert.equal(strongRed.verdict, "READY_TO_SUBMIT");
  assert.equal(strongRed.score, 100);

  // 13. Multi-Batch 835 Anomaly & Downcoding Detector
  const downcodeEdi = [
    "ISA*00*          *00*          *ZZ*UHC            *ZZ*CLINIC         *261205*1200*^*00501*000000101*0*P*:",
    "N1*PR*UHC*XV*87726",
    "CLP*E1*1*250*110*0*CI*I1*11",
    "SVC*HC:99213*250*110**1",
    "CAS*CO*45*140",
    "CLP*E2*1*250*110*0*CI*I2*11",
    "SVC*HC:99213*250*110**1",
    "CAS*CO*45*140",
    "CLP*E3*22*250*0*0*CI*I3*11",
    "SVC*HC:99213*250*0**1",
    "CAS*CO*45*250",
    "PLB*1234567893*20261231*FB:MICRO1*22.50*FB:MICRO2*18.00",
  ].join("~") + "~";
  const aRep = anom.detectRemitAnomalies([era.parseEra835Batch(downcodeEdi, "em.835")]);
  assert.equal(aRep.emShifts[0].flaggedDowncodingRisk, true, "Should flag 100% Level <=3 E&M skew");
  assert.equal(aRep.microPlbCount, 2);
  assert.equal(aRep.microPlbDollars, 40.5);
  assert.equal(aRep.reversalsCount, 1);
  assert.equal(aRep.co45Spikes[0].flagged, true, "Should flag 70.7% CO-45 spike");

  // 14. Official CMS ICD-10-CM & NCCI PTP dataset importer parsers
  const { parseIcd10Text, parseNcciPtpText, parseMueCsvText, parseMpfsRvuCsvText, parseAspPaymentLimitCsvText } = await import("./import-cms-datasets.mjs");
  const sampleIcdText = [
    "M5450    Low back pain, unspecified",
    "M5451    Vertebrogenic low back pain",
    "E7800    Pure hypercholesterolemia, unspecified",
  ].join("\n");
  const parsedIcd = parseIcd10Text(sampleIcdText);
  assert.equal(Object.keys(parsedIcd).length, 3);
  assert.equal(parsedIcd.M5450, "Low back pain, unspecified");

  const sampleNcciCsv = [
    "Column 1\tColumn 2\t*\tEffective Date\tDeletion Date\tModifier Indicator",
    "99214\t11102\t*\t20190101\t*\t1",
    "29881\t29870\t*\t20150101\t*\t0",
    "11102\t11100\t*\t20000101\t20181231\t0",
  ].join("\n");
  const parsedNcci = parseNcciPtpText(sampleNcciCsv);
  assert.equal(Object.keys(parsedNcci).length, 2, "Should skip deleted 20181231 row");
  assert.equal(parsedNcci["29881|29870"].ccmi, "0");
  assert.equal(parsedNcci["99214|11102"].ccmi, "1");

  // 15. Hardened 837P SV101/SV102/SV104/SV107 & multi-DOS Gate 3 guards
  const badSv1Edi = [
    "ISA*00*          *00*          *ZZ*SENDER         *ZZ*RECEIVER       *261205*1030*^*00501*000000001*0*P*:",
    "NM1*85*2*METRO CLINIC*****XX*1234567893",
    "NM1*IL*1*DOE*JOHN****MI*MEM998877",
    "NM1*PR*2*UNITEDHEALTHCARE*****PI*87726",
    "CLM*BAD_SV1*100.00***11:B:1*Y*A*Y*Y",
    "HI*ABK:M5450",
    "NM1*82*1*SMITH*JANE****XX*1234567893",
    "SV1*HC:992*0.00*UN*0***2",
    "DTP*472*D8*20261125",
    "CLM*MULTI_DOS_OK*350.00***11:B:1*Y*A*Y*Y",
    "HI*ABK:M5450",
    "NM1*82*1*SMITH*JANE****XX*1234567893",
    "SV1*HC:99214*200.00*UN*1***1",
    "DTP*472*D8*20261120",
    "SV1*HC:11102*150.00*UN*1***1",
    "DTP*472*D8*20261125",
    "CLM*LOWER_OK*350.00***11:B:1*Y*A*Y*Y",
    "HI*ABK:m54.50",
    "NM1*82*1*SMITH*JANE****XX*1234567893",
    "SV1*HC:99214:25*200.00*UN*1***1",
    "DTP*472*D8*20261125",
    "SV1*HC:11102*150.00*UN*1***1",
    "DTP*472*D8*20261125",
  ].join("~") + "~";
  const sv1Rep = pre.scrubEdi837pBatch(badSv1Edi, "2026-12-05");
  const badRow = sv1Rep.results.find((r) => r.claim_id === "BAD_SV1");
  assert.equal(badRow.verdict, "BLOCK_BEFORE_CLEARINGHOUSE");
  assert.ok(badRow.alerts.some((a) => a.segment === "SV101 (Line 1)"), "Invalid CPT must BLOCK");
  assert.ok(badRow.alerts.some((a) => a.segment === "SV102 (Line 1)"), "Zero charge must BLOCK");
  assert.ok(badRow.alerts.some((a) => a.segment === "SV104 (Line 1)"), "Zero units must BLOCK");
  assert.ok(badRow.alerts.some((a) => a.segment === "SV107 (Line 1)"), "Out-of-range dx pointer must BLOCK");

  const multiDosRow = sv1Rep.results.find((r) => r.claim_id === "MULTI_DOS_OK");
  assert.equal(multiDosRow.verdict, "PASS_TO_CLEARINGHOUSE", "Different DOS must not trigger NCCI bundling block");

  const lowerRow = sv1Rep.results.find((r) => r.claim_id === "LOWER_OK");
  assert.equal(lowerRow.verdict, "PASS_TO_CLEARINGHOUSE", "Lowercase HI dx must normalize cleanly");

  // 16. QA0x ICD-10-CM code support & exported NCCI bypass modifier registry
  const qaParsed = parseIcd10Text("QA00101 SCN2A-related neurodevelopmental disorder\nBAD     Not a real code\nQA08    Other neurodevelopmental disorders");
  assert.equal(Object.keys(qaParsed).length, 2, "Must accept QA00101/QA08 and reject non-digit BAD");
  assert.ok(pre.NCCI_BYPASS_MODIFIERS.has("25") && pre.NCCI_BYPASS_MODIFIERS.has("XS") && pre.NCCI_BYPASS_MODIFIERS.has("59"));

  // 17. CMS MUE CSV parser (MAI 1/2/3 & maxUnits=0 & quoted AMA header skipping)
  const sampleMueCsv = [
    '"Current Procedural Terminology (CPT) codes,\n\nAll rights reserved.",,,',
    'HCPCS/CPT Code,Practitioner Services MUE Values,MUE Adjudication Indicator,MUE Rationale',
    '0001U,1,2 Date of Service Edit: Policy,"Code Descriptor / CPT Instruction"',
    'A4206,0,3 Date of Service Edit: Clinical,CMS Policy',
    '99214,1,1 Line Edit,"Code Descriptor / CPT Instruction"',
  ].join("\n");
  const parsedMue = parseMueCsvText(sampleMueCsv);
  assert.equal(Object.keys(parsedMue).length, 3);
  assert.equal(parsedMue["0001U"].maxUnits, 1);
  assert.equal(parsedMue["0001U"].mai, "2");
  assert.equal(parsedMue["A4206"].maxUnits, 0);
  assert.equal(parsedMue["99214"].mai, "1");

  // 18. CMS MPFS CY2027 RVU CSV parser (allowed amounts, Global Days ZZZ add-on, Status I, Bilat)
  const sampleRvuCsv = [
    "HCPCS,MOD,DESCRIPTION,CODE,PAYMENT,RVU,NON-FAC,NA,FACILITY,NA,MP,NON-FACILITY,FACILITY,PCTC,GLOB,PRE,INTRA,POST,MULT,BILAT,ASST,CO-,TEAM,ENDO,DIAGNOSTIC,CALCULATION,FAMILY,CONV,PAYMENT,PAYMENT,PAYMENT,QPP,PE,PE,MP",
    "99214,,Office o/p est mod 30 min,A,,1.92,2.00,,0.50,,0.10,4.02,2.52,0,XXX,0,0,0,0,0,0,0,0,,99,0,99,33.4002,0,0,0,33.5691,0,0,0",
    "27447,,Total knee arthroplasty,A,,16.70,10.00,,10.00,,2.51,29.21,29.21,0,090,0,0,0,2,1,2,0,0,,99,0,99,33.4002,0,0,0,33.5691,0,0,0",
    "11103,,Tangntl bx skin ea sep/addl,A,,0.37,0.95,,0.10,,0.07,1.39,0.50,0,ZZZ,0,0,0,0,0,1,0,0,,99,0,99,33.4002,0,0,0,33.5691,0,0,0",
    "99417,,Prolng op e/m each 15 min,I,,0.61,0.30,,0.13,,0.03,0.94,0.77,0,ZZZ,0,0,0,9,9,9,0,0,,99,0,99,33.4002,0,0,0,33.5691,0,0,0",
    "72148,26,Mri lumbar spine w/o dye,A,,1.44,0.55,,0.55,,0.10,2.09,2.09,1,XXX,0,0,0,4,0,0,0,0,,01,0,99,33.4002,0,0,0,33.5691,0,0,0",
  ].join("\n");
  const parsedRvu = parseMpfsRvuCsvText(sampleRvuCsv);
  assert.equal(Object.keys(parsedRvu).length, 5);
  assert.equal(parsedRvu["99214"].nonFacAllowed, 134.27);
  assert.equal(parsedRvu["27447"].globalDays, "090");
  assert.equal(parsedRvu["27447"].bilatSurg, "1");
  assert.equal(parsedRvu["11103"].isAddOn, true);
  assert.equal(parsedRvu["99417"].statusCode, "I");
  assert.equal(parsedRvu["72148|26"].nonFacAllowed, 69.81);

  // 19. CMS Part B Drug ASP Payment Limit & NDRA not-payable CSV parser
  const sampleAsp = [
    "HCPCS Code,Short Description,HCPCS Code Dosage,Payment Limit,Co-insurance Percentage",
    'J0585,"Injection,onabotulinumtoxina",1 UNIT,6.522,20.000',
    "J9271,Inj pembrolizumab,1 MG,61.536,20.000",
    "90616,Flu vacc trivalent mRNA IM,,171.211,0.000",
  ].join("\n");
  const sampleNp = [
    "HCPCS Code,Long Description,Manufacturer",
    'J0209,"Injection, sodium thiosulfate",Hope Pharmaceuticals',
  ].join("\n");
  const parsedAsp = parseAspPaymentLimitCsvText(sampleAsp, sampleNp);
  assert.equal(Object.keys(parsedAsp.codes).length, 4);
  assert.equal(parsedAsp.codes["J9271"].paymentLimit, 61.536);
  assert.equal(parsedAsp.codes["J0585"].paymentLimit, 6.522);
  assert.equal(parsedAsp.codes["90616"].coinsurancePct, 0);
  assert.equal(parsedAsp.codes["J0209"].notPayableUnderPartB, true);
  assert.equal(parsedAsp.notPayableCount, 1);

  // 20. Per-line CPT@DOS fingerprint prevents false-positive CO-18 on multi-day claims
  const fpEng = new pre.PreClearinghouseEngine();
  const cSameDay = {
    claim_id: "FP1", total_charge: 300, freq_code: "1", payer_id: "00882", member_id: "M1",
    billing_npi: "1234567893", rendering_npi: "1234567893", prior_auth: "", original_icn: "",
    claim_dos: null, diagnoses: ["M5450"],
    lines: [
      { line_num: 1, cpt: "0001U", modifiers: [], charge: 150, dx_pointers: ["1"], dos: "20270102" },
      { line_num: 2, cpt: "0030U", modifiers: [], charge: 150, dx_pointers: ["1"], dos: "20270102" },
    ],
  };
  const cDiffDay = {
    ...cSameDay,
    claim_id: "FP2",
    lines: [
      { line_num: 1, cpt: "0001U", modifiers: [], charge: 150, dx_pointers: ["1"], dos: "20270102" },
      { line_num: 2, cpt: "0030U", modifiers: [], charge: 150, dx_pointers: ["1"], dos: "20270103" },
    ],
  };
  assert.notEqual(fpEng.fingerprint(cSameDay), fpEng.fingerprint(cDiffDay), "Multi-day claim must have distinct fingerprint");

  console.log("ALL_ENGINE_TESTS_PASSED (20/20 suites)");
} finally {
  fs.rmSync(outDir, { recursive: true, force: true });
}
