"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  GitFork,
  Stethoscope,
  BarChart3,
  Briefcase,
  CheckCircle2,
  ChevronRight,
  ShieldCheck,
  Bot,
  Sparkles,
  Copy,
  Check,
  Calendar,
  Terminal,
  Activity,
  History,
  Table as TableIcon,
  TrendingDown,
  Lock,
} from "lucide-react";

type RolePersona = "physician" | "analyst" | "manager";

interface RcaNode {
  id: string;
  stage: "outcome" | "failure" | "factor" | "action";
  stageLabel: string;
  title: string;
  subtitle: string;
  badge: string;
  badgeColor: "rose" | "amber" | "teal" | "purple" | "slate";
  metric?: string;
  impact?: string;
  evidenceSnippet?: string;
  remedySnippet?: string;
  children?: string[];
}

interface CohortClaim {
  id: string;
  patient: string;
  dos: string;
  cpt: string;
  billed: string;
  recovery: string;
  probability: string;
  clinic: string;
  status: string;
}

interface ScenarioData {
  id: string;
  category: string;
  carcCode: string;
  cpt: string;
  serviceLine: string;
  payer: string;
  billed: string;
  totalClaims: number;
  totalAtRisk: string;
  confidence: string;
  overturnRate: string;
  dateRange: string;
  nodes: Record<string, RcaNode>;
  rootNodeId: string;
  cohortClaims: CohortClaim[];
  departmentBreakdown: { department: string; percentage: number; amount: string }[];
  auditLogs: { time: string; event: string; status: "success" | "pending" | "info" }[];
  briefings: {
    physician: {
      summary: string;
      clinicalPoint: string;
      docChecklist: string[];
      actionPrompt: string;
    };
    analyst: {
      summary: string;
      ediSegment: string;
      payerRule: string;
      appealChecklist: string[];
      actionPrompt: string;
    };
    manager: {
      summary: string;
      operationalLeak: string;
      financialProjection: string;
      kpiImpact: string;
      actionPrompt: string;
    };
  };
}

const scenarios: ScenarioData[] = [
  {
    id: "prior-auth-mri",
    category: "Prior Authorization",
    carcCode: "CO-197 / N704",
    cpt: "CPT 73721 (MRI Lower Extremity)",
    serviceLine: "Orthopedics & Sports Medicine",
    payer: "UnitedHealthcare Commercial",
    billed: "$4,850.00",
    totalClaims: 418,
    totalAtRisk: "$1,421,850",
    confidence: "98.4%",
    overturnRate: "94.2% on Retro-Auth",
    dateRange: "Last 30 Days (Oct 2026)",
    rootNodeId: "node-outcome",
    cohortClaims: [
      { id: "CLM-90214", patient: "Marcus Sterling (Synthetic)", dos: "10/12/2026", cpt: "73721", billed: "$4,850", recovery: "$4,559", probability: "94%", clinic: "Clinic B (Sports)", status: "Appeal Staged" },
      { id: "CLM-90288", patient: "Elena Rostova (Synthetic)", dos: "10/14/2026", cpt: "73721", billed: "$4,850", recovery: "$4,559", probability: "92%", clinic: "Clinic B (Sports)", status: "Needs Sign-off" },
      { id: "CLM-90312", patient: "Jameson Ford (Synthetic)", dos: "10/15/2026", cpt: "73722", billed: "$5,120", recovery: "$4,810", probability: "95%", clinic: "Clinic B (Spine)", status: "Appeal Staged" },
      { id: "CLM-90401", patient: "Arthur Pendelton (Synthetic)", dos: "10/18/2026", cpt: "73721", billed: "$4,850", recovery: "$4,559", probability: "94%", clinic: "Regional Ortho", status: "In Payer Review" },
      { id: "CLM-90455", patient: "Sarah Jenkins (Synthetic)", dos: "10/20/2026", cpt: "77002", billed: "$1,650", recovery: "$1,450", probability: "88%", clinic: "Main Surgical Suite", status: "Appeal Staged" },
    ],
    departmentBreakdown: [
      { department: "Clinic B (Sports Med / Imaging)", percentage: 82, amount: "$1,165,920" },
      { department: "Main Surgical Suite (Intraoperative)", percentage: 11, amount: "$156,400" },
      { department: "Regional Outpatient Ortho", percentage: 7, amount: "$99,530" },
    ],
    auditLogs: [
      { time: "10:48:12", event: "835 Remit CAS*CO*197 Ingested for CLM-90214", status: "info" },
      { time: "10:48:14", event: "Causal Engine identified Clinic B lead-time failure (<36h)", status: "success" },
      { time: "10:48:19", event: "UHC Bulletin 2026-B Prudent Layperson exception validated", status: "success" },
      { time: "10:48:25", event: "Supervisor 2FA Governance sign-off staged", status: "pending" },
    ],
    nodes: {
      "node-outcome": {
        id: "node-outcome",
        stage: "outcome",
        stageLabel: "1. Denial Outcome",
        title: "Adverse Remit: CO-197 / N704",
        subtitle: "Precertification / notification absent for MRI Lower Extremity",
        badge: "Critical Revenue Risk",
        badgeColor: "rose",
        metric: "$4,850.00 / Claim",
        impact: "418 claims ($1.42M at risk)",
        evidenceSnippet: "CAS*CO*197*4850~ | SVC*HC:73721*4850*0~ | RARC N704: Pre-authorization was not obtained.",
        children: ["node-failure-1", "node-failure-2"],
      },
      "node-failure-1": {
        id: "node-failure-1",
        stage: "failure",
        stageLabel: "2. Upstream Failure Point",
        title: "Clinic B Urgent Scheduling Lead-Time Failure",
        subtitle: "Order placed <36h prior to procedure without automated 278 auth check",
        badge: "82% Volume Driver",
        badgeColor: "amber",
        metric: "343 of 418 Claims",
        impact: "$1,165,920 Loss",
        evidenceSnippet: "EHR Audit Log: Order placed 10/12 16:40; Slot booked 10/14 08:30 (39.8h horizon vs 72h payer window).",
        children: ["node-factor-1", "node-factor-2"],
      },
      "node-failure-2": {
        id: "node-failure-2",
        stage: "failure",
        stageLabel: "2. Upstream Failure Point",
        title: "Intraoperative Add-On CPT Omission",
        subtitle: "Fluoroscopic guidance added during surgery without secondary precert notification",
        badge: "18% Volume Driver",
        badgeColor: "slate",
        metric: "75 of 418 Claims",
        impact: "$255,930 Loss",
        evidenceSnippet: "Surgical Operative Note: CPT 77002 added for needle placement; unlinked in primary auth portal.",
        children: ["node-factor-3"],
      },
      "node-factor-1": {
        id: "node-factor-1",
        stage: "factor",
        stageLabel: "3. Contributing Factor",
        title: "Booking Template Lacks Payer Hard-Stop",
        subtitle: "Epic/Cerner scheduling slot allowed confirmation without active authorization token",
        badge: "Workflow Defect",
        badgeColor: "amber",
        metric: "Zero EHR Lockout",
        evidenceSnippet: "Scheduling Rule Set: 'High-Tech Imaging' warning is soft-dismissable by front-desk schedulers.",
        children: ["node-action-1"],
      },
      "node-factor-2": {
        id: "node-factor-2",
        stage: "factor",
        stageLabel: "3. Contributing Factor",
        title: "Acute Triage Exception Unclaimed",
        subtitle: "Emergency department progress note recorded acute motor weakness; qualifies under Prudent Layperson",
        badge: "Clinical Exemption",
        badgeColor: "purple",
        metric: "UHC Bulletin 2026-B",
        evidenceSnippet: "ED Triage Note p.2: 'Acute foot drop with sudden onset radiculopathy following traumatic fall.'",
        children: ["node-action-2"],
      },
      "node-factor-3": {
        id: "node-factor-3",
        stage: "factor",
        stageLabel: "3. Contributing Factor",
        title: "Add-On Code Pre-Scrub Gap",
        subtitle: "Billing scrubber checked primary CPT 27447 but omitted secondary guidance 77002",
        badge: "Scrubber Gap",
        badgeColor: "slate",
        metric: "837P Loop 2400",
        evidenceSnippet: "Clearinghouse edit 4022 bypassed due to bundled modifier configuration.",
        children: ["node-action-3"],
      },
      "node-action-1": {
        id: "node-action-1",
        stage: "action",
        stageLabel: "4. Corrective Action",
        title: "EHR Scheduling Hard-Stop Activation",
        subtitle: "Hard-lock slots booked <48h for commercial advanced imaging until 278 real-time verification confirms auth",
        badge: "Permanent Upstream Cure",
        badgeColor: "teal",
        metric: "100% Recurrence Block",
        remedySnippet: "Deploy Epic Cadence hard-stop rule 'AUTH-REQ-48H' across Clinic B, C, and Regional Ortho suites.",
      },
      "node-action-2": {
        id: "node-action-2",
        stage: "action",
        stageLabel: "4. Corrective Action",
        title: "1-Click Emergent Retro-Auth Appeal Packet",
        subtitle: "Assemble clinical appeal packaging ED triage record, physical exam foot-drop documentation, and UHC Bulletin 2026-B citations",
        badge: "94.2% Cash Recovery",
        badgeColor: "teal",
        metric: "$1,339,380 Recoverable",
        remedySnippet: "Auto-dispatches formal appeal packet to UHC Provider Resolution Portal within 48h emergency appeal window.",
      },
      "node-action-3": {
        id: "node-action-3",
        stage: "action",
        stageLabel: "4. Corrective Action",
        title: "Automated Intraoperative Addendum Rule",
        subtitle: "Trigger surgical scheduler post-op notification whenever fluoroscopy or biopsy CPT is posted without pre-auth",
        badge: "Operational Guardrail",
        badgeColor: "teal",
        metric: "$241,000 Saved",
        remedySnippet: "Auto-generates urgent 24h post-op authorization addendum to payer medical management portal.",
      },
    },
    briefings: {
      physician: {
        summary:
          "Dr. Mercer, this MRI Lower Extremity was denied because it was performed without pre-authorization. However, your emergency triage documentation noted acute traumatic foot drop, which legally qualifies under UHC's emergent retrospective authorization policy.",
        clinicalPoint:
          "Payer policy UHC-2026-B exempts urgent MRI from 72h advance notification when acute neuromuscular deficits are documented within 24h of encounter.",
        docChecklist: [
          "Confirm 'acute foot drop' progress note (Page 2, signed 10/12)",
          "Verify motor exam grading: 2/5 dorsiflexion weakness documented",
          "Sign electronic clinical addendum for retrospective authorization package",
        ],
        actionPrompt: "Approve Clinical Addendum & Retro-Auth Affidavit",
      },
      analyst: {
        summary:
          "Analyst Notice: 835 remittance received with CAS*CO*197 and RARC N704. Claim was billed for $4,850 under CPT 73721. Timely filing window has 42 days remaining. Emergency retro-auth packet drafted with ED triage timestamps.",
        ediSegment: "CAS*CO*197*4850~ | CLP*CLM-90214*1*4850*0*4850~ | DTM*232*20261012~",
        payerRule: "UnitedHealthcare Commercial Clinical Appeals Policy Section 4.8 (Emergent Imaging)",
        appealChecklist: [
          "Attach ANSI 837P electronic claim record",
          "Embed EDI 999 Functional Acknowledgment timestamp (Oct 14)",
          "Include signed physician emergent necessity statement",
          "Route to UHC Priority Grievance Queue",
        ],
        actionPrompt: "Transmit Rebuttal & Appeal to Payer Clearinghouse",
      },
      manager: {
        summary:
          "Executive Briefing: Clinic B is currently responsible for 82% of all musculoskeletal imaging denials ($1.16M exposure). The systemic breakdown is schedulers filling cancellation slots <36h prior to service without EHR authorization gating.",
        operationalLeak:
          "Clinic B scheduling template allows soft bypass of authorization warnings, resulting in 343 preventable claim denials over the last 30 days.",
        financialProjection:
          "$1,339,380 estimated recoverable cash yield on appeal. Permanent recurrence prevention via scheduling hard-stop saves an additional $1.4M annually.",
        kpiImpact:
          "Reduces orthopedic denial rate from 14.2% to 1.8%; eliminates 18.4 hours of weekly staff appeal rework.",
        actionPrompt: "Deploy Epic/Cerner Scheduling Hard-Stop Across Clinic B",
      },
    },
  },
  {
    id: "medical-necessity-lcd",
    category: "Medical Necessity",
    carcCode: "CO-50 / LCD L34201",
    cpt: "CPT 72148 (MRI Lumbar Spine)",
    serviceLine: "Spine & Neurosurgery",
    payer: "Aetna Medicare Advantage",
    billed: "$3,650.00",
    totalClaims: 284,
    totalAtRisk: "$926,400",
    confidence: "96.2%",
    overturnRate: "88.6% with PT Indexing",
    dateRange: "Last 30 Days (Oct 2026)",
    rootNodeId: "node-outcome",
    cohortClaims: [
      { id: "CLM-88201", patient: "Jonathan Vance (Synthetic)", dos: "10/08/2026", cpt: "72148", billed: "$3,650", recovery: "$3,212", probability: "89%", clinic: "Neurosurgery Suite 4", status: "Appeal Staged" },
      { id: "CLM-88240", patient: "Beatrice Caldwell (Synthetic)", dos: "10/11/2026", cpt: "72148", billed: "$3,650", recovery: "$3,212", probability: "88%", clinic: "Spine Institute", status: "Needs Review" },
      { id: "CLM-88295", patient: "David K. Cho (Synthetic)", dos: "10/15/2026", cpt: "72149", billed: "$4,100", recovery: "$3,680", probability: "86%", clinic: "Neurosurgery Suite 4", status: "Appeal Staged" },
      { id: "CLM-88330", patient: "Rachel Morales (Synthetic)", dos: "10/19/2026", cpt: "72148", billed: "$3,650", recovery: "$3,212", probability: "91%", clinic: "Spine Institute", status: "In Payer Review" },
    ],
    departmentBreakdown: [
      { department: "Neurosurgery Suite 4 (Outpatient)", percentage: 64, amount: "$592,896" },
      { department: "Spine Institute (Main Hospital)", percentage: 28, amount: "$259,392" },
      { department: "Physical Medicine & Rehab", percentage: 8, amount: "$74,112" },
    ],
    auditLogs: [
      { time: "09:32:04", event: "835 Remit CAS*CO*50 parsed for CLM-88201", status: "info" },
      { time: "09:32:07", event: "Unstructured outside PDF 'Scan_20261001.pdf' OCR-extracted", status: "success" },
      { time: "09:32:11", event: "LCD L34201 6-week conservative physical therapy verified", status: "success" },
      { time: "09:32:18", event: "Supervisor sign-off queued for electronic level 1 appeal", status: "pending" },
    ],
    nodes: {
      "node-outcome": {
        id: "node-outcome",
        stage: "outcome",
        stageLabel: "1. Denial Outcome",
        title: "Adverse Remit: CO-50 (LCD L34201)",
        subtitle: "Non-covered service: local coverage determination conservative therapy requirements unmet",
        badge: "Clinical Necessity Deficit",
        badgeColor: "rose",
        metric: "$3,650.00 / Claim",
        impact: "284 claims ($926K at risk)",
        evidenceSnippet: "CAS*CO*50*3650~ | SVC*HC:72148*3650*0~ | LCD L34201: Conservative therapy unverified.",
        children: ["node-failure-1"],
      },
      "node-failure-1": {
        id: "node-failure-1",
        stage: "failure",
        stageLabel: "2. Upstream Failure Point",
        title: "External Physical Therapy OCR Indexing Deficit",
        subtitle: "6 weeks of documented PT completed at outside clinic was uploaded as unindexed PDF attachment",
        badge: "76% Volume Driver",
        badgeColor: "amber",
        metric: "216 of 284 Claims",
        impact: "$704,160 Loss",
        evidenceSnippet: "EHR Media Tab: 'Scan_20261001.pdf' contains 8 therapy notes but was not mapped to clinical necessity index.",
        children: ["node-factor-1"],
      },
      "node-factor-1": {
        id: "node-factor-1",
        stage: "factor",
        stageLabel: "3. Contributing Factor",
        title: "Payer AI Reviewer Auto-Rejection",
        subtitle: "Payer automated algorithm scrubbed discrete EHR fields, missed unparsed scanned therapy attachment",
        badge: "Payer Algorithm Edit",
        badgeColor: "purple",
        metric: "Automated Rejection",
        evidenceSnippet: "Aetna Adjudication Note: 'No documented completion of 6 weeks physical therapy in structured chart.'",
        children: ["node-action-1"],
      },
      "node-action-1": {
        id: "node-action-1",
        stage: "action",
        stageLabel: "4. Corrective Action",
        title: "Automated OCR Extraction & LCD Rebuttal",
        subtitle: "Extract explicit dates, provider signatures, and functional gain scores from PDF pp.4-8 and embed into structured appeal",
        badge: "88.6% Win Rate",
        badgeColor: "teal",
        metric: "$820,790 Recoverable",
        remedySnippet: "Generates formatted clinical appeal citing LCD L34201 Section 3.2 with verified PDF timestamps.",
      },
    },
    briefings: {
      physician: {
        summary:
          "Doctor, this Lumbar MRI was denied under LCD L34201 because Aetna claims 6 weeks of conservative physical therapy was not documented. In fact, your patient completed 8 sessions at Peak Rehab, but the record was filed as an unread PDF.",
        clinicalPoint:
          "LCD L34201 requires 6 weeks of active physical therapy or documented contraindication. The records exist in chart scan 10/01.",
        docChecklist: [
          "Validate Peak Rehab therapy dates: 08/14 to 09/25 (6.2 weeks)",
          "Verify straight-leg raise test documentation in neuro exam",
          "One-click approve clinical reconsideration appeal",
        ],
        actionPrompt: "Approve Clinical Necessity Rebuttal",
      },
      analyst: {
        summary:
          "Analyst Alert: Claim denied with CO-50. Aetna automated intake failed to parse unstructured PDF records. System has OCR-extracted the therapy logs and generated a compliant appeal packet with page references.",
        ediSegment: "CAS*CO*50*3650~ | CLP*CLM-88201*1*3650*0*3650~",
        payerRule: "Aetna Medicare Advantage Clinical Policy Bulletin 0236 (Spinal Imaging)",
        appealChecklist: [
          "Link OCR-extracted PT record (pp. 4-8)",
          "Highlight signed physician order dated 08/10",
          "File electronic level 1 reconsideration via Availity",
        ],
        actionPrompt: "Submit Level 1 LCD Reconsideration",
      },
      manager: {
        summary:
          "Director Briefing: 76% of our neurosurgery MRI denials trace to scanned outside physical therapy records that payers' automated algorithms fail to read. $926,400 is currently tied up in avoidable A/R aging.",
        operationalLeak:
          "External clinical records are uploaded without discrete field extraction, triggering automated payer rejections.",
        financialProjection:
          "$820,790 projected recovery upon OCR appeal packet transmission. Automated indexing eliminates 100% of future occurrences.",
        kpiImpact:
          "Lowers Aetna denial rate from 11.4% to 2.1%; recovers 26.4 days in A/R cash velocity.",
        actionPrompt: "Activate Automated Clinical Record OCR Indexing",
      },
    },
  },
  {
    id: "front-end-cob",
    category: "Front-End & COB",
    carcCode: "CO-22 / CO-27",
    cpt: "CPT 99285 + 70450 (ED Trauma)",
    serviceLine: "Emergency & Trauma",
    payer: "Blue Cross Blue Shield",
    billed: "$6,800.00",
    totalClaims: 520,
    totalAtRisk: "$1,840,000",
    confidence: "99.1%",
    overturnRate: "98.2% on Corrected Route",
    dateRange: "Last 30 Days (Oct 2026)",
    rootNodeId: "node-outcome",
    cohortClaims: [
      { id: "CLM-71104", patient: "Tyler Henderson (Synthetic)", dos: "10/05/2026", cpt: "99285", billed: "$6,800", recovery: "$6,650", probability: "98%", clinic: "Emergency Dept Trauma 1", status: "Re-Routed" },
      { id: "CLM-71150", patient: "Carla Mendez (Synthetic)", dos: "10/09/2026", cpt: "70450", billed: "$3,400", recovery: "$3,320", probability: "99%", clinic: "Emergency Dept Trauma 2", status: "Re-Routed" },
      { id: "CLM-71210", patient: "Gregory Walsh (Synthetic)", dos: "10/14/2026", cpt: "99285", billed: "$6,800", recovery: "$6,650", probability: "97%", clinic: "Emergency Dept Trauma 1", status: "Pending Subrogation" },
    ],
    departmentBreakdown: [
      { department: "Emergency Trauma Bay 1 & 2", percentage: 89, amount: "$1,637,600" },
      { department: "Pediatric Emergency Pod", percentage: 8, amount: "$147,200" },
      { department: "Fast-Track Urgent Care", percentage: 3, amount: "$55,200" },
    ],
    auditLogs: [
      { time: "11:15:20", event: "835 Remit CAS*CO*22 parsed: auto liability primary", status: "info" },
      { time: "11:15:23", event: "Automated subrogation lookup identified State Farm Policy #SF-904128", status: "success" },
      { time: "11:15:27", event: "ANSI 837P Loop 2320 updated with primary PIP data", status: "success" },
      { time: "11:15:33", event: "Corrected replacement claim dispatched to clearinghouse", status: "success" },
    ],
    nodes: {
      "node-outcome": {
        id: "node-outcome",
        stage: "outcome",
        stageLabel: "1. Denial Outcome",
        title: "Adverse Remit: CO-22 / N178",
        subtitle: "Coordination of Benefits: Auto Liability / Workers Comp is primary carrier",
        badge: "COB Rejection",
        badgeColor: "rose",
        metric: "$6,800.00 / Claim",
        impact: "520 claims ($1.84M at risk)",
        evidenceSnippet: "CAS*CO*22*6800~ | RARC N178: Other insurance primary over commercial plan.",
        children: ["node-failure-1"],
      },
      "node-failure-1": {
        id: "node-failure-1",
        stage: "failure",
        stageLabel: "2. Upstream Failure Point",
        title: "Trauma Intake Desk Auto-Accident Questionnaire Omission",
        subtitle: "Registrar bypassed accident detail fields during emergency intake due to triage urgency",
        badge: "89% Volume Driver",
        badgeColor: "amber",
        metric: "462 of 520 Claims",
        impact: "$1,637,600 Loss",
        evidenceSnippet: "Epic Prelude Registration Log: 'Accident/Liability' tab skipped; billed commercial BCBS without PIP carrier.",
        children: ["node-factor-1"],
      },
      "node-factor-1": {
        id: "node-factor-1",
        stage: "factor",
        stageLabel: "3. Contributing Factor",
        title: "Clearinghouse 837P Missing Secondary Subrogation Loop",
        subtitle: "837 claim went out with single payer loop 2000B; lacked auto PIP policy coordination data",
        badge: "Data Loop Defect",
        badgeColor: "slate",
        metric: "Loop 2320 Missing",
        evidenceSnippet: "837P analysis: Missing SBR*S segment for auto PIP insurance carrier.",
        children: ["node-action-1"],
      },
      "node-action-1": {
        id: "node-action-1",
        stage: "action",
        stageLabel: "4. Corrective Action",
        title: "Automated 270/271 Secondary Re-Routing",
        subtitle: "Query state motor vehicle subrogation clearinghouse, extract auto PIP policy details, rebill corrected 837",
        badge: "98.2% Win Rate",
        badgeColor: "teal",
        metric: "$1,806,880 Recovered",
        remedySnippet: "Re-routes claim to State Farm PIP with commercial BCBS as secondary coordination payer.",
      },
    },
    briefings: {
      physician: {
        summary:
          "Clinical Note: This trauma resuscitation encounter was rejected not due to clinical questions, but because the patient was injured in an auto collision and the liability carrier was not billed first.",
        clinicalPoint:
          "All trauma interventions, CT scans, and E/M care are fully validated; no clinical documentation changes required.",
        docChecklist: [
          "Emergency chart confirms motor vehicle collision trauma",
          "Clinical documentation meets Level 5 E/M criteria",
          "No physician chart rework needed (Administrative billing fix)",
        ],
        actionPrompt: "Sign Off on Trauma Care Documentation",
      },
      analyst: {
        summary:
          "Analyst Dispatch: CAS*CO*22 indicates BCBS requires primary auto PIP exhausted first. Our automated subrogation clearinghouse has resolved the State Farm claim number (#SF-904128). Ready to generate corrected 837P with Loop 2320.",
        ediSegment: "CAS*CO*22*6800~ | SBR*P*18*AUTO-PIP~ | SBR*S*18*BCBS-COMM~",
        payerRule: "NAIC Coordination of Benefits Model Regulation (Section 6)",
        appealChecklist: [
          "Insert State Farm PIP policy # in Loop 2320",
          "Attach police report accident date validation",
          "Re-transmit electronic 837P to clearinghouse",
        ],
        actionPrompt: "Transmit Corrected Secondary 837 Claim",
      },
      manager: {
        summary:
          "Executive Briefing: $1.84M in emergency trauma revenue was delayed because emergency triage staff routinely bypass the 6-question liability intake screen under high census conditions.",
        operationalLeak:
          "Emergency intake bypasses accident questions, converting high-yield auto PIP claims ($125/RVU) into denied commercial claims.",
        financialProjection:
          "$1,806,880 immediately recoverable by automated subrogation matching. 100% electronic recovery within 14 days.",
        kpiImpact:
          "Accelerates ED cash turnaround from 64 days to 18 days; eliminates front-end subrogation leakage.",
        actionPrompt: "Deploy Sub-Second Trauma Registration Subrogation Assist",
      },
    },
  },
  {
    id: "coding-bundling-ncci",
    category: "Coding & Bundling",
    carcCode: "CO-97 / Modifier 25",
    cpt: "CPT 99214 + 20610 (E/M + Joint Injection)",
    serviceLine: "Rheumatology & Primary Care",
    payer: "Cigna Healthcare",
    billed: "$780.00",
    totalClaims: 840,
    totalAtRisk: "$412,000",
    confidence: "99.4%",
    overturnRate: "96.4% on Resubmission",
    dateRange: "Last 30 Days (Oct 2026)",
    rootNodeId: "node-outcome",
    cohortClaims: [
      { id: "CLM-62310", patient: "Dorothy Gable (Synthetic)", dos: "10/11/2026", cpt: "99214", billed: "$780", recovery: "$750", probability: "96%", clinic: "Outpatient Arthritis Center", status: "NLP Appended" },
      { id: "CLM-62344", patient: "William T. O'Connor (Synthetic)", dos: "10/14/2026", cpt: "99214", billed: "$780", recovery: "$750", probability: "97%", clinic: "Outpatient Arthritis Center", status: "NLP Appended" },
      { id: "CLM-62388", patient: "Alicia Delgado (Synthetic)", dos: "10/16/2026", cpt: "99214", billed: "$780", recovery: "$750", probability: "96%", clinic: "Primary Care West", status: "Ready to Submit" },
    ],
    departmentBreakdown: [
      { department: "Outpatient Arthritis Center", percentage: 74, amount: "$304,880" },
      { department: "Primary Care West Clinic", percentage: 19, amount: "$78,280" },
      { department: "Sports Medicine Suite", percentage: 7, amount: "$28,840" },
    ],
    auditLogs: [
      { time: "08:14:10", event: "835 Remit CAS*CO*97 parsed on CPT 99214", status: "info" },
      { time: "08:14:12", event: "Clinical NLP extracted distinct RA med review from progress note", status: "success" },
      { time: "08:14:15", event: "Modifier 25 appended to Loop 2400 SV101-3", status: "success" },
      { time: "08:14:21", event: "Corrected replacement claim staged for transmission", status: "pending" },
    ],
    nodes: {
      "node-outcome": {
        id: "node-outcome",
        stage: "outcome",
        stageLabel: "1. Denial Outcome",
        title: "Adverse Remit: CO-97 (NCCI Bundling)",
        subtitle: "Evaluation & Management code 99214 bundled into minor surgical procedure 20610",
        badge: "Bundling Edits",
        badgeColor: "rose",
        metric: "$780.00 / Claim",
        impact: "840 claims ($412K at risk)",
        evidenceSnippet: "CAS*CO*97*220~ | SVC*HC:99214*220*0~ | NCCI PTP Edit: Bundled with CPT 20610.",
        children: ["node-failure-1"],
      },
      "node-failure-1": {
        id: "node-failure-1",
        stage: "failure",
        stageLabel: "2. Upstream Failure Point",
        title: "Modifier 25 Omission on Evaluation Service",
        subtitle: "Clinical chart documented distinct systemic arthritis evaluation, but biller omitted Modifier 25",
        badge: "91% Volume Driver",
        badgeColor: "amber",
        metric: "764 of 840 Claims",
        impact: "$374,920 Loss",
        evidenceSnippet: "Billing Scrubber: Claim released without Modifier 25; automated payer NCCI edit zeroed out E/M line.",
        children: ["node-factor-1"],
      },
      "node-factor-1": {
        id: "node-factor-1",
        stage: "factor",
        stageLabel: "3. Contributing Factor",
        title: "EHR Clinical Note Combined Visit & Injection in Single Paragraph",
        subtitle: "Medical coder failed to separate routine arthrocentesis from independent medical decision-making",
        badge: "Documentation Format",
        badgeColor: "slate",
        metric: "Coder Confusion",
        evidenceSnippet: "Chart Review: Separate history, physical, and med reconciliation for rheumatoid arthritis present on pp.1-2.",
        children: ["node-action-1"],
      },
      "node-action-1": {
        id: "node-action-1",
        stage: "action",
        stageLabel: "4. Corrective Action",
        title: "Medical NLP Auto-Modifier 25 Appending",
        subtitle: "AI parses chart note, confirms distinct, significant E/M service elements, appends Modifier 25, releases corrected 837",
        badge: "96.4% Clean Rebilling",
        badgeColor: "teal",
        metric: "$397,160 Recovered",
        remedySnippet: "Appends Modifier 25 to CPT 99214 and generates corrected 837P with explicit anatomical differentiation.",
      },
    },
    briefings: {
      physician: {
        summary:
          "Doctor, Cigna denied your office visit code 99214 because your knee injection (20610) was billed on the same day without Modifier 25. Your chart note clearly demonstrates a significant, separate discussion of the patient's rheumatoid medications.",
        clinicalPoint:
          "CMS guidelines state that when a significant, separately identifiable E/M service is provided on the same day as a minor surgical procedure, Modifier 25 is clinically justified.",
        docChecklist: [
          "Confirm medication review for methotrexate (separate from joint injection)",
          "Validate documented systemic arthritis disease activity score",
          "Authorize AI to append Modifier 25 to CPT 99214",
        ],
        actionPrompt: "Authorize Modifier 25 Clinical Justification",
      },
      analyst: {
        summary:
          "Analyst Update: CO-97 denial on CPT 99214. Medical NLP has confirmed separate H&P note satisfying Modifier 25 rules. Corrected 837P claim formatted with Loop 2400 SV101-3 set to '25'.",
        ediSegment: "SV1*HC:99214:25*220*UN*1~ | CAS*CO*97*220~",
        payerRule: "NCCI Policy Manual for Medicare Services (Chapter 1, General Correct Coding Policies)",
        appealChecklist: [
          "Append Modifier 25 to line 1",
          "Verify primary diagnosis M05.79 (RA) linked to 99214",
          "Verify secondary diagnosis M17.11 (Knee OA) linked to 20610",
          "Re-submit electronic 837P as bill frequency 7 (Replacement)",
        ],
        actionPrompt: "Submit Corrected 837P Replacement Claim",
      },
      manager: {
        summary:
          "Executive Briefing: $412,000 in office visit revenue was zeroed out by commercial payers due to routine modifier omissions on joint injections and minor procedures.",
        operationalLeak:
          "High-volume clinic billers miss appending Modifier 25 when physician notes do not have distinct headings.",
        financialProjection:
          "$397,160 recovered immediately through automated NLP chart inspection and resubmission. 96.4% first-pass clean rate.",
        kpiImpact:
          "Eliminates 100% of CO-97 bundling write-offs across outpatient specialty clinics.",
        actionPrompt: "Enable Autonomous Pre-Submission Modifier-25 Scrubbing",
      },
    },
  },
];

export function RcaWorkspace() {
  const [selectedPersona, setSelectedPersona] = useState<RolePersona>("analyst");
  const [activeScenarioId, setActiveScenarioId] = useState<string>("prior-auth-mri");
  const [selectedNodeId, setSelectedNodeId] = useState<string>("node-outcome");
  const [activeTab, setActiveTab] = useState<"claims" | "edi" | "audit" | "pareto">("claims");
  const [expandedNodes, setExpandedNodes] = useState<Set<string>>(
    new Set(["node-outcome", "node-failure-1", "node-factor-1", "node-action-1"])
  );
  const [actionExecuted, setActionExecuted] = useState(false);
  const [copiedEvidence, setCopiedEvidence] = useState(false);

  const scenario = scenarios.find((s) => s.id === activeScenarioId) || scenarios[0];
  const selectedNode = scenario.nodes[selectedNodeId] || scenario.nodes[scenario.rootNodeId];
  const briefing = scenario.briefings[selectedPersona];

  const toggleNodeExpand = (nodeId: string) => {
    setExpandedNodes((prev) => {
      const next = new Set(prev);
      if (next.has(nodeId)) {
        next.delete(nodeId);
      } else {
        next.add(nodeId);
      }
      return next;
    });
  };

  const handleSelectNode = (nodeId: string) => {
    setSelectedNodeId(nodeId);
    setActionExecuted(false);
  };

  const handleExecuteAction = () => {
    setActionExecuted(true);
  };

  const copySnippet = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedEvidence(true);
    setTimeout(() => setCopiedEvidence(false), 2000);
  };

  // Helper to get nodes by stage
  const outcomeNode = scenario.nodes[scenario.rootNodeId];
  const failureNodes = (outcomeNode?.children || []).map((id) => scenario.nodes[id]).filter(Boolean);

  const factorNodes: RcaNode[] = [];
  failureNodes.forEach((fn) => {
    if (expandedNodes.has(fn.id)) {
      (fn.children || []).forEach((cid) => {
        if (scenario.nodes[cid]) factorNodes.push(scenario.nodes[cid]);
      });
    }
  });

  const actionNodes: RcaNode[] = [];
  factorNodes.forEach((fn) => {
    if (expandedNodes.has(fn.id)) {
      (fn.children || []).forEach((cid) => {
        if (scenario.nodes[cid]) actionNodes.push(scenario.nodes[cid]);
      });
    }
  });

  return (
    <div className="w-full bg-[#070B13] text-[#F8FAFC] font-sans selection:bg-[#20D9B7]/30 selection:text-white pb-12">
      {/* 1. REAL-TIME DATA TICKER BAR (EDGE-TO-EDGE) */}
      <div className="w-full bg-[#05080E] border-b border-[#1E293B] px-4 sm:px-6 lg:px-8 py-1.5 flex items-center justify-between text-[11px] font-mono text-[#A7B4C7]">
        <div className="flex items-center gap-4 overflow-x-auto scrollbar-none whitespace-nowrap">
          <span className="flex items-center gap-1.5 text-[#20D9B7] font-semibold">
            <span className="w-1.5 h-1.5 rounded-full bg-[#20D9B7] animate-ping" />
            LIVE ANSI X12 835 STREAM ACTIVE
          </span>
          <span className="text-[#1E293B]">|</span>
          <span>Cohort Denials Ingested: <strong className="text-white">1,428</strong></span>
          <span className="text-[#1E293B]">|</span>
          <span>Auto-Cured Pre-Submission: <strong className="text-emerald-400">428 Claims</strong></span>
          <span className="text-[#1E293B]">|</span>
          <span>Clearinghouse: <strong className="text-white">Availity / Change Healthcare EDI Gateway</strong></span>
        </div>
        <div className="hidden md:flex items-center gap-2 text-slate-400 shrink-0">
          <Lock className="w-3 h-3 text-[#20D9B7]" />
          <span>mTLS Encrypted | HIPAA Safe Harbor</span>
        </div>
      </div>

      {/* 2. ROLE-AWARE WORKSPACE HEADER (FULL WIDTH) */}
      <div className="w-full border-b border-[#1E293B] bg-[#0B1220]/95 backdrop-blur-md px-4 sm:px-6 lg:px-8 py-3.5 sticky top-[57px] z-30 shadow-md">
        <div className="w-full flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#101827] border border-[#1E293B] flex items-center justify-center text-[#20D9B7]">
              <GitFork className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-mono font-bold tracking-wider uppercase text-[#20D9B7] bg-[#20D9B7]/10 px-2 py-0.5 rounded border border-[#20D9B7]/20">
                  Clinical Causal Intelligence Hub
                </span>
                <span className="text-xs text-slate-400 font-mono">2030 Enterprise Workspace</span>
              </div>
              <h1 className="page-title text-xl sm:text-2xl font-heading font-medium text-[#F3FAFF] tracking-tight">
                <strong className="keyword-cyan">Root Cause Analysis</strong> (RCA) Command Center
              </h1>
            </div>
          </div>

          {/* Persona Switcher - The Core Differentiator */}
          <div className="flex items-center gap-2 bg-[#101827] p-1 rounded-xl border border-[#1E293B] shadow-inner self-start md:self-auto">
            <span className="text-[11px] font-mono text-[#A7B4C7] pl-2 hidden sm:inline-block">
              Role Perspective:
            </span>
            <div className="flex items-center gap-1">
              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                type="button"
                onClick={() => setSelectedPersona("physician")}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  selectedPersona === "physician"
                    ? "bg-[#20D9B7] text-[#070B13] shadow-md shadow-[#20D9B7]/20 font-bold"
                    : "text-[#A7B4C7] hover:text-white hover:bg-[#151F30]"
                }`}
              >
                <Stethoscope className="w-3.5 h-3.5" />
                <span>Physician</span>
              </motion.button>

              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                type="button"
                onClick={() => setSelectedPersona("analyst")}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  selectedPersona === "analyst"
                    ? "bg-[#20D9B7] text-[#070B13] shadow-md shadow-[#20D9B7]/20 font-bold"
                    : "text-[#A7B4C7] hover:text-white hover:bg-[#151F30]"
                }`}
              >
                <BarChart3 className="w-3.5 h-3.5" />
                <span>RCM Analyst</span>
              </motion.button>

              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                type="button"
                onClick={() => setSelectedPersona("manager")}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  selectedPersona === "manager"
                    ? "bg-[#20D9B7] text-[#070B13] shadow-md shadow-[#20D9B7]/20 font-bold"
                    : "text-[#A7B4C7] hover:text-white hover:bg-[#151F30]"
                }`}
              >
                <Briefcase className="w-3.5 h-3.5" />
                <span>Director / CFO</span>
              </motion.button>
            </div>
          </div>
        </div>
      </div>

      {/* 3. COMPACT RCA CONTROL STRIP (EDGE-TO-EDGE) */}
      <div className="w-full bg-[#090E17] border-b border-[#1E293B] px-4 sm:px-6 lg:px-8 py-3">
        <div className="w-full space-y-2.5">
          {/* Controls Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
            {/* Category Selector */}
            <div>
              <label className="block text-[10px] font-mono text-[#718096] uppercase tracking-wider mb-1">
                Denial Category & Code
              </label>
              <select
                value={activeScenarioId}
                onChange={(e) => {
                  setActiveScenarioId(e.target.value);
                  setSelectedNodeId("node-outcome");
                  setActionExecuted(false);
                }}
                className="w-full bg-[#101827] border border-[#1E293B] rounded-lg px-2.5 py-1.5 text-xs text-white font-mono focus:border-[#20D9B7] focus:outline-none"
              >
                {scenarios.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.category} ({s.carcCode})
                  </option>
                ))}
              </select>
            </div>

            {/* Target Payer */}
            <div>
              <label className="block text-[10px] font-mono text-[#718096] uppercase tracking-wider mb-1">
                Target Payer Entity
              </label>
              <div className="w-full bg-[#101827] border border-[#1E293B] rounded-lg px-2.5 py-1.5 text-xs text-[#F8FAFC] flex items-center justify-between">
                <span className="truncate">{scenario.payer}</span>
                <span className="text-[10px] text-[#20D9B7] font-mono">Contracted</span>
              </div>
            </div>

            {/* Service Line */}
            <div>
              <label className="block text-[10px] font-mono text-[#718096] uppercase tracking-wider mb-1">
                Clinical Service Line
              </label>
              <div className="w-full bg-[#101827] border border-[#1E293B] rounded-lg px-2.5 py-1.5 text-xs text-[#F8FAFC] flex items-center justify-between">
                <span className="truncate">{scenario.serviceLine}</span>
                <span className="text-[10px] text-slate-400 font-mono">OP/IP</span>
              </div>
            </div>

            {/* Date Range */}
            <div>
              <label className="block text-[10px] font-mono text-[#718096] uppercase tracking-wider mb-1">
                Adjudication Window
              </label>
              <div className="w-full bg-[#101827] border border-[#1E293B] rounded-lg px-2.5 py-1.5 text-xs text-[#F8FAFC] flex items-center gap-2">
                <Calendar className="w-3.5 h-3.5 text-[#20D9B7]" />
                <span className="truncate">{scenario.dateRange}</span>
              </div>
            </div>
          </div>

          {/* Real-Time Contextual Metric Badges - Fully Spanning */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#1E293B]/70 text-xs font-mono">
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-1.5 bg-[#101827] px-2.5 py-1 rounded-md border border-[#1E293B]">
                <span className="text-[#A7B4C7]">Denial Volume:</span>
                <span className="text-white font-bold tabular-nums">{scenario.totalClaims} Claims</span>
              </div>

              <div className="flex items-center gap-1.5 bg-[#101827] px-2.5 py-1 rounded-md border border-[#1E293B]">
                <span className="text-[#A7B4C7]">At-Risk Value:</span>
                <span className="text-[#F87171] font-bold tabular-nums">{scenario.totalAtRisk}</span>
              </div>

              <div className="flex items-center gap-1.5 bg-[#101827] px-2.5 py-1 rounded-md border border-[#1E293B]">
                <span className="text-[#A7B4C7]">Causal Confidence:</span>
                <span className="text-[#20D9B7] font-bold tabular-nums">{scenario.confidence}</span>
              </div>

              <div className="flex items-center gap-1.5 bg-[#101827] px-2.5 py-1 rounded-md border border-[#1E293B]">
                <span className="text-[#A7B4C7]">Recovery Yield:</span>
                <span className="text-emerald-400 font-bold tabular-nums">{scenario.overturnRate}</span>
              </div>

              <div className="flex items-center gap-1.5 bg-[#101827] px-2.5 py-1 rounded-md border border-[#1E293B]">
                <span className="text-[#A7B4C7]">Average Aging:</span>
                <span className="text-amber-400 font-bold tabular-nums">34.1 Days</span>
              </div>
            </div>

            <div className="inline-flex items-center gap-1.5 text-[11px] text-[#20D9B7] bg-[#20D9B7]/10 px-2.5 py-0.5 rounded-full border border-[#20D9B7]/30">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Deterministic Upstream Diagnosis Active</span>
            </div>
          </div>
        </div>
      </div>

      {/* 4. MAIN WORKSPACE: FULL-WIDTH MULTI-PANEL SPATIAL GRID */}
      <div className="w-full px-4 sm:px-6 lg:px-8 pt-5 space-y-6">
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
          {/* LEFT 8 COLS: THE CONNECTED CAUSAL FLOW GRAPH & DETAILED INSPECTION CANVASES */}
          <div className="xl:col-span-8 space-y-5">
            {/* Tree Flow Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-[#0B1220] border border-[#1E293B] p-3 rounded-xl">
              <div className="flex items-center gap-2">
                <GitFork className="w-4 h-4 text-[#20D9B7]" />
                <h2 className="text-xs font-medium text-white tracking-tight uppercase font-heading">
                  Deterministic Causal Flow Network (<strong className="text-rose-400">Denial Outcome</strong> → <strong className="text-amber-400">Upstream Failure</strong> → <strong className="text-purple-400">Contributing Factors</strong> → <strong className="text-[#20D9B7]">Targeted Cure</strong>)
                </h2>
              </div>
              <span className="text-[11px] font-mono text-emerald-400 flex items-center gap-1">
                <Activity className="w-3.5 h-3.5" />
                Live Graph Synchronized
              </span>
            </div>

            {/* Connected Tree Visual Canvas (Fully Occupied) */}
            <div className="bg-[#0B1220] border border-[#1E293B] rounded-2xl p-4 sm:p-5 space-y-5 relative overflow-hidden shadow-2xl">
              {/* LEVEL 1: DENIAL OUTCOME */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs font-mono text-[#A7B4C7]">
                  <span className="text-[#F87171] font-bold flex items-center gap-1.5 uppercase tracking-wider text-[11px]">
                    <span className="w-2 h-2 rounded-full bg-[#F87171]" />
                    Stage 1: Adverse Remittance Outcome
                  </span>
                  <span>{scenario.cpt}</span>
                </div>

                <motion.div
                  whileHover={{ y: -3, scale: 1.006 }}
                  whileTap={{ scale: 0.99 }}
                  transition={{ duration: 0.2 }}
                  onClick={() => handleSelectNode(outcomeNode.id)}
                  className={`p-4 rounded-xl border transition-all cursor-pointer ${
                    selectedNodeId === outcomeNode.id
                      ? "bg-[#151F30] border-[#F87171] shadow-lg shadow-rose-950/30 ring-1 ring-[#F87171]/50"
                      : "bg-[#101827] border-[#1E293B] hover:border-slate-500"
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-rose-500/15 text-rose-400 border border-rose-500/30">
                          {outcomeNode.badge}
                        </span>
                        <h3 className="text-sm font-heading font-medium text-white tracking-tight">
                          {outcomeNode.title}
                        </h3>
                      </div>
                      <p className="text-xs text-[#A7B4C7] mt-1">{outcomeNode.subtitle}</p>
                    </div>
                    <div className="text-right shrink-0">
                      <span className="text-xs font-mono font-bold text-[#F87171] block">
                        {outcomeNode.metric}
                      </span>
                      <span className="text-[10px] font-mono text-[#718096]">
                        {outcomeNode.impact}
                      </span>
                    </div>
                  </div>
                </motion.div>
              </div>

              {/* Connecting Tree Line Indicator */}
              <div className="flex justify-center -my-3">
                <div className="w-0.5 h-6 bg-gradient-to-b from-[#F87171] to-[#F59E0B]" />
              </div>

              {/* LEVEL 2: UPSTREAM FAILURE POINTS */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs font-mono text-[#A7B4C7]">
                  <span className="text-amber-400 font-bold flex items-center gap-1.5 uppercase tracking-wider text-[11px]">
                    <span className="w-2 h-2 rounded-full bg-amber-400" />
                    Stage 2: Upstream Operational Breakdowns (Root Causal Branches)
                  </span>
                  <span>Click node to expand factors</span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {failureNodes.map((node) => {
                    const isExpanded = expandedNodes.has(node.id);
                    const isSelected = selectedNodeId === node.id;
                    return (
                      <motion.div
                        key={node.id}
                        whileHover={{ y: -3, scale: 1.01 }}
                        whileTap={{ scale: 0.99 }}
                        transition={{ duration: 0.2 }}
                        onClick={() => {
                          handleSelectNode(node.id);
                          toggleNodeExpand(node.id);
                        }}
                        className={`p-3.5 rounded-xl border transition-all cursor-pointer ${
                          isSelected
                            ? "bg-[#151F30] border-amber-400 shadow-md ring-1 ring-amber-400/40"
                            : "bg-[#101827] border-[#1E293B] hover:border-slate-500"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 mb-1.5">
                          <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-amber-500/15 text-amber-300 border border-amber-500/30">
                            {node.badge}
                          </span>
                          <span className="text-xs font-mono font-bold text-amber-400">
                            {node.metric}
                          </span>
                        </div>
                        <h4 className="text-xs font-heading font-medium text-white tracking-tight">
                          {node.title}
                        </h4>
                        <p className="text-[11px] text-[#A7B4C7] mt-1 line-clamp-2">
                          {node.subtitle}
                        </p>
                        <div className="mt-2.5 pt-2 border-t border-[#1E293B] flex items-center justify-between text-[10px] font-mono text-[#718096]">
                          <span>{node.impact}</span>
                          <span className="text-[#20D9B7] flex items-center gap-0.5">
                            {isExpanded ? "Collapse Branch" : "Expand Factors"}
                            <ChevronRight
                              className={`w-3 h-3 transition-transform ${
                                isExpanded ? "rotate-90" : ""
                              }`}
                            />
                          </span>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              </div>

              {/* Connecting Tree Line Indicator */}
              {factorNodes.length > 0 && (
                <div className="flex justify-center -my-3">
                  <div className="w-0.5 h-6 bg-gradient-to-b from-[#F59E0B] to-[#A855F7]" />
                </div>
              )}

              {/* LEVEL 3: CONTRIBUTING FACTORS */}
              {factorNodes.length > 0 && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs font-mono text-[#A7B4C7]">
                    <span className="text-purple-400 font-bold flex items-center gap-1.5 uppercase tracking-wider text-[11px]">
                      <span className="w-2 h-2 rounded-full bg-purple-400" />
                      Stage 3: Contributing Process & System Factors
                    </span>
                    <span>{factorNodes.length} Factors Isolated</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                    {factorNodes.map((node) => {
                      const isSelected = selectedNodeId === node.id;
                      const isExpanded = expandedNodes.has(node.id);
                      return (
                        <motion.div
                          key={node.id}
                          whileHover={{ y: -3, scale: 1.01 }}
                          whileTap={{ scale: 0.99 }}
                          transition={{ duration: 0.2 }}
                          onClick={() => {
                            handleSelectNode(node.id);
                            toggleNodeExpand(node.id);
                          }}
                          className={`p-3 rounded-xl border transition-all cursor-pointer ${
                            isSelected
                              ? "bg-[#151F30] border-purple-400 shadow-md ring-1 ring-purple-400/40"
                              : "bg-[#101827] border-[#1E293B] hover:border-slate-500"
                          }`}
                        >
                          <span className="text-[9px] font-mono text-purple-300 bg-purple-500/10 border border-purple-500/20 px-1.5 py-0.5 rounded">
                            {node.badge}
                          </span>
                          <h5 className="text-xs font-heading font-semibold text-white mt-1">
                            {node.title}
                          </h5>
                          <p className="text-[11px] text-[#A7B4C7] mt-0.5 line-clamp-2">
                            {node.subtitle}
                          </p>
                          <div className="mt-2 pt-1.5 border-t border-[#1E293B] flex items-center justify-between text-[10px] font-mono text-slate-400">
                            <span>{node.metric}</span>
                            <span className="text-[#20D9B7]">
                              {isExpanded ? "Hide Action" : "View Action →"}
                            </span>
                          </div>
                        </motion.div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Connecting Tree Line Indicator */}
              {actionNodes.length > 0 && (
                <div className="flex justify-center -my-3">
                  <div className="w-0.5 h-6 bg-gradient-to-b from-[#A855F7] to-[#20D9B7]" />
                </div>
              )}

              {/* LEVEL 4: TARGETED CORRECTIVE & PREVENTATIVE ACTION */}
              {actionNodes.length > 0 && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs font-mono text-[#A7B4C7]">
                    <span className="text-[#20D9B7] font-bold flex items-center gap-1.5 uppercase tracking-wider text-[11px]">
                      <span className="w-2 h-2 rounded-full bg-[#20D9B7]" />
                      Stage 4: Targeted Clinical & Operational Solutions
                    </span>
                    <span className="text-emerald-400 font-bold">Zero-Loss Interventions</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {actionNodes.map((node) => {
                      const isSelected = selectedNodeId === node.id;
                      return (
                        <motion.div
                          key={node.id}
                          whileHover={{ y: -3, scale: 1.01 }}
                          whileTap={{ scale: 0.99 }}
                          transition={{ duration: 0.2 }}
                          onClick={() => handleSelectNode(node.id)}
                          className={`p-3.5 rounded-xl border transition-all cursor-pointer ${
                            isSelected
                              ? "bg-[#151F30] border-[#20D9B7] shadow-lg shadow-teal-950/40 ring-1 ring-[#20D9B7]/50"
                              : "bg-[#101827] border-[#1E293B] hover:border-[#20D9B7]/40"
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2 mb-1">
                            <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                              {node.badge}
                            </span>
                            <span className="text-xs font-mono font-bold text-[#20D9B7]">
                              {node.metric}
                            </span>
                          </div>
                          <h5 className="text-xs font-heading font-semibold text-white">{node.title}</h5>
                          <p className="text-[11px] text-[#A7B4C7] mt-0.5">{node.subtitle}</p>

                          {node.remedySnippet && (
                            <div className="mt-2.5 p-2 rounded-lg bg-[#070B13] border border-[#1E293B] text-[11px] font-mono text-emerald-400">
                              {node.remedySnippet}
                            </div>
                          )}
                        </motion.div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* MULTI-TAB CLINICAL, EDI & COHORT CLAIMS OPERATIONS CONSOLE */}
            <div className="bg-[#0B1220] border border-[#1E293B] rounded-2xl overflow-hidden shadow-2xl">
              {/* Tab Selector Bar */}
              <div className="bg-[#070B13] border-b border-[#1E293B] px-4 pt-3 flex items-center justify-between">
                <div className="flex items-center gap-2 overflow-x-auto scrollbar-none">
                  <button
                    type="button"
                    onClick={() => setActiveTab("claims")}
                    className={`flex items-center gap-1.5 px-3 py-2 text-xs font-mono font-semibold border-b-2 -mb-px transition-glow ${
                      activeTab === "claims"
                        ? "border-[#20D9B7] text-[#20D9B7] text-glow-teal"
                        : "border-transparent text-[#A7B4C7] hover:text-[#F3FAFF] hover-glow-cyan"
                    }`}
                  >
                    <TableIcon className="w-3.5 h-3.5" />
                    <span>Affected Cohort Claims ({scenario.cohortClaims.length})</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveTab("edi")}
                    className={`flex items-center gap-1.5 px-3 py-2 text-xs font-mono font-semibold border-b-2 -mb-px transition-glow ${
                      activeTab === "edi"
                        ? "border-[#20D9B7] text-[#20D9B7] text-glow-teal"
                        : "border-transparent text-[#A7B4C7] hover:text-[#F3FAFF] hover-glow-cyan"
                    }`}
                  >
                    <Terminal className="w-3.5 h-3.5" />
                    <span>Raw ANSI 835 / 837 Loop Segment</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveTab("pareto")}
                    className={`flex items-center gap-1.5 px-3 py-2 text-xs font-mono font-semibold border-b-2 -mb-px transition-glow ${
                      activeTab === "pareto"
                        ? "border-[#20D9B7] text-[#20D9B7] text-glow-teal"
                        : "border-transparent text-[#A7B4C7] hover:text-[#F3FAFF] hover-glow-cyan"
                    }`}
                  >
                    <TrendingDown className="w-3.5 h-3.5" />
                    <span>Departmental Pareto Attribution</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveTab("audit")}
                    className={`flex items-center gap-1.5 px-3 py-2 text-xs font-mono font-semibold border-b-2 -mb-px transition-glow ${
                      activeTab === "audit"
                        ? "border-[#20D9B7] text-[#20D9B7] text-glow-teal"
                        : "border-transparent text-[#A7B4C7] hover:text-[#F3FAFF] hover-glow-cyan"
                    }`}
                  >
                    <History className="w-3.5 h-3.5" />
                    <span>Cryptographic Audit Log</span>
                  </button>
                </div>

                <span className="text-[10px] font-mono text-[#718096] hidden sm:inline-block">
                  Tabular Diagnostic Inspector
                </span>
              </div>

              {/* Tab Contents */}
              <div className="p-4 sm:p-5">
                {activeTab === "claims" && (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-xs text-[#A7B4C7]">
                      <span>Live claims sharing this upstream breakdown pattern (Synthetic Zero-PHI Surrogates):</span>
                      <span className="text-[#20D9B7] font-mono font-bold">100% Causal Match</span>
                    </div>

                    <div className="overflow-x-auto border border-[#1E293B] rounded-xl -mx-2 sm:mx-0">
                      <table className="w-full min-w-[680px] text-left text-xs font-mono">
                        <thead className="bg-[#101827] text-slate-400 border-b border-[#1E293B] text-[11px]">
                          <tr>
                            <th className="py-2.5 px-3 font-semibold sticky left-0 bg-[#101827] z-10 shadow-sm">CLAIM ID</th>
                            <th className="py-2.5 px-3 font-semibold">PATIENT SURROGATE</th>
                            <th className="py-2.5 px-3 font-semibold">DOS</th>
                            <th className="py-2.5 px-3 font-semibold">CPT</th>
                            <th className="py-2.5 px-3 font-semibold">BILLED</th>
                            <th className="py-2.5 px-3 font-semibold">RECOVERY</th>
                            <th className="py-2.5 px-3 font-semibold hidden md:table-cell">ORIGINATING CLINIC</th>
                            <th className="py-2.5 px-3 font-semibold">STAGE STATUS</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#1E293B] bg-[#070B13]">
                          {scenario.cohortClaims.map((claim) => (
                            <tr key={claim.id} className="hover:bg-[#101827] transition-colors">
                              <td className="py-2.5 px-3 font-bold text-white sticky left-0 bg-[#070B13] z-10 shadow-sm">{claim.id}</td>
                              <td className="py-2.5 px-3 text-[#A7B4C7] whitespace-nowrap">{claim.patient}</td>
                              <td className="py-2.5 px-3 text-slate-400 whitespace-nowrap">{claim.dos}</td>
                              <td className="py-2.5 px-3 text-[#20D9B7] font-bold">{claim.cpt}</td>
                              <td className="py-2.5 px-3 text-white tabular-nums">{claim.billed}</td>
                              <td className="py-2.5 px-3 text-emerald-400 font-bold tabular-nums whitespace-nowrap">
                                {claim.recovery} ({claim.probability})
                              </td>
                              <td className="py-2.5 px-3 text-slate-300 hidden md:table-cell whitespace-nowrap">{claim.clinic}</td>
                              <td className="py-2.5 px-3 whitespace-nowrap">
                                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-[#151F30] text-[#20D9B7] border border-[#20D9B7]/30">
                                  {claim.status}
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {activeTab === "edi" && (
                  <div className="space-y-3 font-mono text-xs">
                    <div className="flex items-center justify-between">
                      <span className="text-[#A7B4C7]">Parsed ANSI X12 835 Remittance Loop (CLP / CAS / SVC):</span>
                      <button
                        type="button"
                        onClick={() => copySnippet(selectedNode.evidenceSnippet || "")}
                        className="text-[#20D9B7] hover:underline flex items-center gap-1 text-[11px]"
                      >
                        {copiedEvidence ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                        <span>Copy EDI Segment</span>
                      </button>
                    </div>

                    <pre className="p-4 rounded-xl bg-[#070B13] border border-[#1E293B] text-slate-200 text-xs overflow-x-auto leading-relaxed">
{`ISA*00*          *00*          *ZZ*UHCCOMMERCIAL  *ZZ*METROMED       *261014*1048*^*00501*000094821*0*P*:~
GS*HP*UHCCOMMERCIAL*METROMED*20261014*1048*1*X*005010X221A1~
ST*835*0001~
BPR*I*0.00*C*ACH*CTX*01*999999992*DA*123456789*1999999999**01*999999991*DA*987654321*20261014~
TRN*1*1048201948*1999999999~
CLP*${scenario.cohortClaims[0]?.id || "CLM-90214"}*1*4850.00*0.00*0.00*MC*10482019481~
CAS*CO*197*4850.00~
NM1*QC*1*STERLING*MARCUS****MI*902847291~
MOA***N704~
DTM*232*20261012~
SVC*HC:${scenario.cpt.split(" ")[1] || "73721"}*4850.00*0.00~
CAS*CO*197*4850.00~
SE*14*0001~
GE*1*1~
IEA*1*000094821~`}
                    </pre>
                  </div>
                )}

                {activeTab === "pareto" && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between text-xs font-mono">
                      <span className="text-white font-bold">Departmental Breakdown of Adverse Determinations:</span>
                      <span className="text-[#A7B4C7]">Pareto Distribution Model</span>
                    </div>

                    <div className="space-y-3 font-mono">
                      {scenario.departmentBreakdown.map((item) => (
                        <div key={item.department} className="space-y-1.5">
                          <div className="flex items-center justify-between text-xs">
                            <span className="text-slate-300 font-medium">{item.department}</span>
                            <span className="text-white font-bold">{item.percentage}% ({item.amount})</span>
                          </div>
                          <div className="w-full bg-[#101827] h-2.5 rounded-full overflow-hidden border border-[#1E293B]">
                            <div
                              className="h-full rounded-full bg-gradient-to-r from-amber-500 to-[#20D9B7]"
                              style={{ width: `${item.percentage}%` }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {activeTab === "audit" && (
                  <div className="space-y-3 font-mono text-xs">
                    <div className="flex items-center justify-between text-slate-400">
                      <span>Cryptographic SHA-256 Audit Stream:</span>
                      <span className="text-emerald-400">Verifiable Governance</span>
                    </div>

                    <div className="space-y-2">
                      {scenario.auditLogs.map((log, idx) => (
                        <div
                          key={idx}
                          className="flex items-center justify-between p-2.5 rounded-lg bg-[#070B13] border border-[#1E293B]"
                        >
                          <div className="flex items-center gap-2">
                            <span className="text-slate-500 text-[11px]">{log.time}</span>
                            <span className="text-slate-200">{log.event}</span>
                          </div>
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                              log.status === "success"
                                ? "text-emerald-400 bg-emerald-500/10 border border-emerald-500/20"
                                : log.status === "pending"
                                ? "text-amber-400 bg-amber-500/10 border border-amber-500/20"
                                : "text-sky-400 bg-sky-500/10 border border-sky-500/20"
                            }`}
                          >
                            {log.status}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* RIGHT 4 COLS: CLINICAL AI CO-PILOT & AUTONOMOUS ACTION CONSOLE (FULLY OCCUPIED) */}
          <div className="xl:col-span-4 space-y-5">
            {/* Contextual AI Co-Pilot Card */}
            <div className="bg-[#0B1220] border border-[#1E293B] rounded-2xl p-5 space-y-4 shadow-2xl">
              {/* Co-Pilot Header */}
              <div className="flex items-center justify-between pb-3.5 border-b border-[#1E293B]">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400">
                    <Bot className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5">
                      <h3 className="text-xs font-heading font-medium text-white tracking-tight text-glow-violet">
                        Pav<span className="text-[#20D9B7]">ON</span> Bridge
                      </h3>
                      <span className="text-[9px] font-mono px-1.5 py-0.2 rounded bg-purple-500/15 text-purple-300 border border-purple-500/30">
                        Always On
                      </span>
                    </div>
                    <span className="text-[10px] font-mono text-[#A7B4C7]">
                      {selectedPersona === "physician"
                        ? "Physician Context Active"
                        : selectedPersona === "analyst"
                        ? "RCM Analyst Context Active"
                        : "Executive / CFO Context Active"}
                    </span>
                  </div>
                </div>

                <Sparkles className="w-4 h-4 text-purple-400 animate-pulse" />
              </div>

              {/* Animated Dynamic Briefing Content */}
              <AnimatePresence mode="wait">
                <motion.div
                  key={selectedPersona + activeScenarioId + selectedNodeId}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.22 }}
                  className="space-y-4"
                >
                  {/* 1. Why Denial Occurred (Contextual Explanation) */}
                  <div className="space-y-1.5">
                    <span className="text-[10px] font-mono uppercase tracking-wider text-purple-400 font-bold block">
                      Causal Reasoning Summary
                    </span>
                    <p className="text-xs text-slate-200 leading-relaxed bg-[#101827] p-3 rounded-xl border border-[#1E293B]">
                      {briefing.summary}
                    </p>
                  </div>

                  {/* 2. Persona Specific Detail Block */}
                  {selectedPersona === "physician" && (
                    <div className="space-y-2">
                      <span className="text-[10px] font-mono uppercase tracking-wider text-[#20D9B7] font-bold block">
                        Clinical Coverage Justification
                      </span>
                      <p className="text-xs text-slate-300 bg-[#070B13] p-2.5 rounded-lg border border-[#1E293B]">
                        {scenario.briefings.physician.clinicalPoint}
                      </p>

                      <div className="pt-2">
                        <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 font-bold block mb-1">
                          Required Chart Elements:
                        </span>
                        <ul className="space-y-1.5">
                          {scenario.briefings.physician.docChecklist.map((item: string, idx: number) => (
                            <li
                              key={idx}
                              className="flex items-start gap-2 text-[11px] text-slate-300 font-mono"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  )}

                  {selectedPersona === "analyst" && (
                    <div className="space-y-2">
                      <span className="text-[10px] font-mono uppercase tracking-wider text-[#20D9B7] font-bold block">
                        Applicable Payer Policy Rule
                      </span>
                      <div className="text-xs text-slate-300 bg-[#070B13] p-2.5 rounded-lg border border-[#1E293B] font-mono text-[11px]">
                        {scenario.briefings.analyst.payerRule}
                      </div>

                      <div className="pt-2">
                        <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 font-bold block mb-1">
                          Appeal Action Items:
                        </span>
                        <ul className="space-y-1.5">
                          {scenario.briefings.analyst.appealChecklist.map((item: string, idx: number) => (
                            <li
                              key={idx}
                              className="flex items-start gap-2 text-[11px] text-slate-300 font-mono"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5 text-[#20D9B7] shrink-0 mt-0.5" />
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  )}

                  {selectedPersona === "manager" && (
                    <div className="space-y-2">
                      <span className="text-[10px] font-mono uppercase tracking-wider text-[#20D9B7] font-bold block">
                        Operational Leakage Assessment
                      </span>
                      <p className="text-xs text-slate-300 bg-[#070B13] p-2.5 rounded-lg border border-[#1E293B]">
                        {scenario.briefings.manager.operationalLeak}
                      </p>

                      <div className="p-3 rounded-xl bg-[#101827] border border-[#1E293B] space-y-1 text-xs font-mono">
                        <div className="flex justify-between text-slate-400">
                          <span>Projected Yield:</span>
                          <span className="text-emerald-400 font-bold">
                            {scenario.briefings.manager.financialProjection.split(".")[0]}
                          </span>
                        </div>
                        <div className="flex justify-between text-slate-400">
                          <span>RCM Efficiency:</span>
                          <span className="text-[#20D9B7] font-bold">
                            {scenario.briefings.manager.kpiImpact.split(";")[0]}
                          </span>
                        </div>
                      </div>
                    </div>
                  )}
                </motion.div>
              </AnimatePresence>

              {/* 3. Human-in-the-Loop Approval Gate */}
              <div className="pt-3 border-t border-[#1E293B] space-y-2.5">
                <div className="flex items-center justify-between text-[11px] font-mono">
                  <span className="text-slate-400 flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5 text-[#20D9B7]" />
                    Governance Gate:
                  </span>
                  <span className="text-[#20D9B7] font-bold">
                    {actionExecuted ? "Authorized by User" : "Pending Human Sign-Off"}
                  </span>
                </div>

                <motion.button
                  whileHover={{ scale: 1.02, boxShadow: "0 0 25px rgba(32, 217, 183, 0.35)" }}
                  whileTap={{ scale: 0.98 }}
                  type="button"
                  onClick={handleExecuteAction}
                  disabled={actionExecuted}
                  className={`w-full py-2.5 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 shadow-lg ${
                    actionExecuted
                      ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 cursor-default"
                      : "bg-[#20D9B7] hover:bg-[#00BFA5] text-[#070B13] shadow-[#20D9B7]/20 font-bold active:scale-[0.98]"
                  }`}
                >
                  {actionExecuted ? (
                    <>
                      <Check className="w-4 h-4" />
                      <span>Action Approved & Dispatched</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4" />
                      <span>{briefing.actionPrompt}</span>
                    </>
                  )}
                </motion.button>

                <p className="text-[10px] text-[#718096] text-center font-mono">
                  2FA cryptographic log entry created upon execution. HIPAA Safe Harbor.
                </p>
              </div>
            </div>

            {/* Departmental Operational Impact Scorecard */}
            <div className="bg-[#0B1220] border border-[#1E293B] rounded-2xl p-5 space-y-3 shadow-2xl font-mono text-xs">
              <div className="flex items-center justify-between pb-2.5 border-b border-[#1E293B]">
                <span className="text-white font-bold flex items-center gap-1.5 text-xs">
                  <Activity className="w-4 h-4 text-[#20D9B7]" />
                  Operational Impact Scorecard
                </span>
                <span className="text-[10px] text-[#20D9B7] bg-[#20D9B7]/10 px-2 py-0.5 rounded border border-[#20D9B7]/20">
                  Real-Time
                </span>
              </div>

              <div className="space-y-2.5">
                <div className="flex items-center justify-between p-2.5 rounded-lg bg-[#101827] border border-[#1E293B]">
                  <span className="text-[#A7B4C7]">Peak Loss Source:</span>
                  <span className="text-white font-bold">{scenario.departmentBreakdown[0]?.department.split("(")[0]}</span>
                </div>

                <div className="flex items-center justify-between p-2.5 rounded-lg bg-[#101827] border border-[#1E293B]">
                  <span className="text-[#A7B4C7]">Appeals Turnaround:</span>
                  <span className="text-emerald-400 font-bold">4.2 Hours (vs 9.8 Days)</span>
                </div>

                <div className="flex items-center justify-between p-2.5 rounded-lg bg-[#101827] border border-[#1E293B]">
                  <span className="text-[#A7B4C7]">Staff Rework Saved:</span>
                  <span className="text-[#20D9B7] font-bold">18.4 hrs/week</span>
                </div>

                <div className="flex items-center justify-between p-2.5 rounded-lg bg-[#101827] border border-[#1E293B]">
                  <span className="text-[#A7B4C7]">Payer Re-billing Mode:</span>
                  <span className="text-white font-bold">Electronic 837 Replacement</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
