"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import {
  FileCode,
  Layers,
  AlertOctagon,
  CheckCircle2,
  ShieldAlert,
  Search,
  Sparkles,
  ArrowRight,
  HelpCircle,
} from "lucide-react";

interface NcciPair {
  id: string;
  col1Code: string;
  col1Desc: string;
  col2Code: string;
  col2Desc: string;
  editType: "PTP (Procedure-to-Procedure)" | "MUE (Medically Unlikely)";
  modifierIndicator: "1" | "0" | "9";
  allowedModifiers: string[];
  rationale: string;
  chartAuditChecklist: string[];
  sampleCase: string;
}

const NCCI_PAIRS: NcciPair[] = [
  {
    id: "PAIR-1",
    col1Code: "45385",
    col1Desc: "Colonoscopy, flexible; with removal of tumor(s), polyp(s), or other lesion(s) by snare technique",
    col2Code: "45380",
    col2Desc: "Colonoscopy, flexible; with biopsy, single or multiple",
    editType: "PTP (Procedure-to-Procedure)",
    modifierIndicator: "1",
    allowedModifiers: ["Modifier XS", "Modifier 59"],
    rationale:
      "Biopsy is bundled into snare polypectomy when performed on the same polyp. Modifier XS / 59 is permitted ONLY if biopsy was performed on a distinctly separate anatomical lesion in another colonic segment.",
    chartAuditChecklist: [
      "Operative report explicitly documents distinct anatomical locations (e.g. snare in descending colon, biopsy in cecum).",
      "Pathology accession numbers identify separate specimen containers labeled by anatomical site.",
      "Clear rationale why both polypectomy and biopsy were performed during single procedural session.",
    ],
    sampleCase: "Patient had 15mm pedunculated polyp snared in sigmoid colon and flat 4mm mucosal patch biopsied in ascending colon.",
  },
  {
    id: "PAIR-2",
    col1Code: "29881",
    col1Desc: "Arthroscopy, knee, surgical; with meniscectomy (medial or lateral, including any meniscal shaving)",
    col2Code: "29877",
    col2Desc: "Arthroscopy, knee, surgical; debridement/shaving of articular cartilage (chondroplasty)",
    editType: "PTP (Procedure-to-Procedure)",
    modifierIndicator: "0",
    allowedModifiers: ["None (Strict Bundle)"],
    rationale:
      "CMS NCCI strictly bundles chondroplasty (29877) into meniscectomy (29881) in the same knee, regardless of compartment. HCPCS G0289 must be used instead if chondroplasty is performed in a separate compartment, subject to Medicare rules.",
    chartAuditChecklist: [
      "Cannot unbundle 29877 with Modifier 59 in Medicare claims.",
      "Review whether HCPCS G0289 applies for separate compartment (patellofemoral vs medial/lateral).",
      "Operative report must specify compartmental boundaries (medial, lateral, patellofemoral).",
    ],
    sampleCase: "Surgeon shaved medial meniscus and debrided cartilage in same medial compartment. 29877 is completely non-payable.",
  },
  {
    id: "PAIR-3",
    col1Code: "99214",
    col1Desc: "Office or other outpatient visit for the evaluation and management of an established patient (Level 4)",
    col2Code: "17000",
    col2Desc: "Destruction (eg, laser surgery, electrosurgery, cryosurgery, chemosurgery), premalignant lesions; first lesion",
    editType: "PTP (Procedure-to-Procedure)",
    modifierIndicator: "1",
    allowedModifiers: ["Modifier 25"],
    rationale:
      "Minor surgical procedures have an inherent 0-day global E/M component. To bill 99214 separately, provider must append Modifier 25 proving a significant, separately identifiable evaluation and management service above and beyond the minor surgical procedure.",
    chartAuditChecklist: [
      "E/M note documents evaluation of separate chronic conditions (e.g. hypertension, diabetes, or new systemic complaint).",
      "History, exam, and medical decision making are documented independently from the surgical consent/procedure note.",
      "Chief complaint reflects two distinct clinical purposes for visit.",
    ],
    sampleCase: "Patient presented for diabetic routine checkup and medication titration; physician noted suspicious actinic keratosis on forehead and cryosprayed same day.",
  },
  {
    id: "PAIR-4",
    col1Code: "66984",
    col1Desc: "Extracapsular cataract removal with insertion of intraocular lens prosthesis (one stage procedure)",
    col2Code: "65855",
    col2Desc: "Trabeculoplasty by laser, 1 or more sessions (selective laser trabeculoplasty)",
    editType: "PTP (Procedure-to-Procedure)",
    modifierIndicator: "1",
    allowedModifiers: ["Modifier 59", "Modifier XS"],
    rationale:
      "Bundled if performed in same eye during cataract extraction. Allowed with Modifier 59 / XS only if laser trabeculoplasty was performed in contralateral eye or during distinctly separate postoperative encounter.",
    chartAuditChecklist: [
      "Laterality modifiers (RT, LT) match surgical plan for each procedure.",
      "Separate operative consents executed if procedures performed bilaterally or sequentially.",
    ],
    sampleCase: "Right eye cataract surgery performed in morning; Left eye SLT performed for chronic open-angle glaucoma in afternoon clinic.",
  },
  {
    id: "PAIR-5",
    col1Code: "43239",
    col1Desc: "Esophagogastroduodenoscopy, flexible, transoral; with biopsy, single or multiple",
    col2Code: "43235",
    col2Desc: "Esophagogastroduodenoscopy, flexible, transoral; diagnostic, including collection of specimen(s)",
    editType: "PTP (Procedure-to-Procedure)",
    modifierIndicator: "0",
    allowedModifiers: ["None (Strict Bundle)"],
    rationale:
      "Diagnostic endoscopy is inherently included in surgical/biopsy endoscopy. When biopsy (43239) is performed, diagnostic EGD (43235) is always bundled and cannot be unbundled with any modifier.",
    chartAuditChecklist: [
      "Bill only the highest tiered endoscopic code (43239).",
      "Do not bill 43235 on same encounter date.",
    ],
    sampleCase: "Gastroenterologist inspected esophagus and stomach, then biopsied antral gastritis. Only 43239 is reimbursable.",
  },
  {
    id: "PAIR-6",
    col1Code: "20610",
    col1Desc: "Arthrocentesis, aspiration and/or injection, major joint or bursa (eg, shoulder, hip, knee, subacromial bursa)",
    col2Code: "99213",
    col2Desc: "Office or other outpatient visit, established patient, Level 3",
    editType: "PTP (Procedure-to-Procedure)",
    modifierIndicator: "1",
    allowedModifiers: ["Modifier 25"],
    rationale:
      "E/M code 99213 requires Modifier 25 to establish that clinical decision to perform joint injection was made during this visit or that an unrelated medical complaint was managed.",
    chartAuditChecklist: [
      "Documentation shows physician examined patient, reviewed radiographs, and discussed injection risks/alternatives during encounter.",
      "Separate procedural note detailing sterile prep, anatomical landmarks, medication injected, and tolerance.",
    ],
    sampleCase: "Patient presented with severe knee flare; physician evaluated worsening osteoarthritis, reviewed MRI, and administered triamcinolone injection.",
  },
];

export function NcciBundlingMatrix() {
  const [selectedPairId, setSelectedPairId] = useState("PAIR-1");
  const [searchFilter, setSearchFilter] = useState("");

  const activePair = NCCI_PAIRS.find((p) => p.id === selectedPairId) || NCCI_PAIRS[0];

  const filteredPairs = NCCI_PAIRS.filter(
    (p) =>
      p.col1Code.includes(searchFilter) ||
      p.col2Code.includes(searchFilter) ||
      p.col1Desc.toLowerCase().includes(searchFilter.toLowerCase()) ||
      p.col2Desc.toLowerCase().includes(searchFilter.toLowerCase())
  );

  return (
    <div className="w-full rounded-2xl bg-[#060A13] border border-[#1E293B] shadow-2xl p-6 md:p-8 font-sans">
      <div className="flex flex-col md:flex-row md:items-center justify-between pb-6 mb-6 border-b border-[#1E293B] gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#20D9B7]/10 border border-[#20D9B7]/20 text-[#20D9B7] text-xs font-mono font-semibold uppercase tracking-wider mb-2">
            <Layers className="w-3.5 h-3.5" />
            CMS NCCI Procedure-to-Procedure (PTP) &amp; Modifier Matrix
          </div>
          <h2 className="text-xl sm:text-2xl font-medium text-white tracking-tight font-heading">
            NCCI <strong className="keyword-cyan">Bundling Conflict</strong> &amp; <strong className="keyword-teal">Modifier 59 / 25 / XS</strong> Checker
          </h2>
          <p className="text-xs text-[#A7B4C7] max-w-3xl mt-1">
            Determine whether two CPT codes trigger an NCCI procedure-to-procedure edit, inspect modifier indicator flags (0 = strict bundle, 1 = overridable with modifier), and review chart audit criteria.
          </p>
        </div>
      </div>

      {/* Code Pairs Selector & Search */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Side: Pair List */}
        <div className="lg:col-span-5 space-y-3 font-mono">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search CPT (e.g. 45385, 29881, 99214)..."
              value={searchFilter}
              onChange={(e) => setSearchFilter(e.target.value)}
              className="w-full bg-[#0B1220] border border-[#1E293B] rounded-xl pl-9 pr-3 py-2 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-[#20D9B7]"
            />
          </div>

          <div className="space-y-2 max-h-[460px] overflow-y-auto pr-1">
            {filteredPairs.map((pair) => {
              const isSelected = selectedPairId === pair.id;
              return (
                <button
                  key={pair.id}
                  type="button"
                  onClick={() => setSelectedPairId(pair.id)}
                  className={`w-full text-left p-3.5 rounded-xl border transition-all ${
                    isSelected
                      ? "bg-[#101827] border-[#20D9B7] shadow-lg shadow-[#20D9B7]/10"
                      : "bg-[#0B1220] border-[#1E293B] hover:border-[#1E293B]/80 hover:bg-[#0E1626]"
                  }`}
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-white text-xs bg-[#070B13] px-2 py-0.5 rounded border border-[#1E293B]">
                        CPT {pair.col1Code} + {pair.col2Code}
                      </span>
                    </div>
                    <span
                      className={`text-[10px] px-2 py-0.5 rounded font-bold ${
                        pair.modifierIndicator === "1"
                          ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/30"
                          : "bg-rose-500/10 text-rose-400 border border-rose-500/30"
                      }`}
                    >
                      Indicator {pair.modifierIndicator} {pair.modifierIndicator === "1" ? "(Overridable)" : "(Strict Bundle)"}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-300 font-sans line-clamp-2">
                    {pair.col1Desc}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Side: Detailed NCCI Breakdown Panel */}
        <div className="lg:col-span-7 bg-[#0B1220] border border-[#1E293B] rounded-2xl p-6 space-y-5 font-mono text-xs">
          {/* Header Strip */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-[#1E293B] gap-3">
            <div>
              <span className="text-[10px] text-slate-500 uppercase tracking-wider block">
                NCCI PTP Edit Analysis
              </span>
              <h3 className="font-heading text-base font-medium text-white tracking-tight mt-0.5">
                Column 1: CPT {activePair.col1Code} ↔ Column 2: CPT {activePair.col2Code}
              </h3>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs px-2.5 py-1 rounded bg-[#101827] border border-[#1E293B] text-[#35E8FF] font-bold">
                {activePair.editType}
              </span>
            </div>
          </div>

          {/* Code Definitions Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="p-3.5 rounded-xl bg-[#070B13] border border-[#1E293B]">
              <span className="text-[#35E8FF] font-bold block mb-1">
                Column 1 (Comprehensive Code): CPT {activePair.col1Code}
              </span>
              <p className="text-slate-300 font-sans text-xs leading-relaxed">
                {activePair.col1Desc}
              </p>
            </div>
            <div className="p-3.5 rounded-xl bg-[#070B13] border border-[#1E293B]">
              <span className="text-amber-400 font-bold block mb-1">
                Column 2 (Component Code): CPT {activePair.col2Code}
              </span>
              <p className="text-slate-300 font-sans text-xs leading-relaxed">
                {activePair.col2Desc}
              </p>
            </div>
          </div>

          {/* Modifier Indicator Rule Banner */}
          <div
            className={`p-4 rounded-xl border space-y-2 ${
              activePair.modifierIndicator === "1"
                ? "bg-emerald-500/5 border-emerald-500/30 text-emerald-200"
                : "bg-rose-500/5 border-rose-500/30 text-rose-200"
            }`}
          >
            <div className="flex items-center gap-2 font-bold text-sm">
              {activePair.modifierIndicator === "1" ? (
                <>
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  <span className="text-emerald-400">MODIFIER ALLOWED (INDICATOR 1)</span>
                </>
              ) : (
                <>
                  <AlertOctagon className="w-4 h-4 text-rose-400" />
                  <span className="text-rose-400">STRICT BUNDLE / MODIFIER NOT ALLOWED (INDICATOR 0)</span>
                </>
              )}
            </div>
            <p className="text-slate-300 font-sans text-xs leading-relaxed">
              {activePair.rationale}
            </p>
            <div className="pt-2 flex items-center gap-2 text-xs">
              <span className="text-white font-bold">Approved Modifiers:</span>
              <div className="flex flex-wrap gap-1.5">
                {activePair.allowedModifiers.map((mod) => (
                  <span
                    key={mod}
                    className="px-2 py-0.5 rounded bg-[#070B13] border border-white/20 text-white font-bold text-xs"
                  >
                    {mod}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Chart Audit Requirements Checklist */}
          <div className="p-4 rounded-xl bg-[#070B13] border border-[#1E293B] space-y-2">
            <span className="text-xs font-bold text-[#20D9B7] uppercase tracking-wider block">
              Mandatory Chart Documentation for Audit Defense:
            </span>
            <ul className="space-y-1.5 font-sans text-xs text-slate-300">
              {activePair.chartAuditChecklist.map((item, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#20D9B7] mt-1.5 shrink-0" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Sample Clinical Vignette */}
          <div className="p-3.5 rounded-xl bg-[#101827] border border-[#1E293B] text-[11px] text-slate-400 font-sans">
            <strong className="text-white block font-mono text-xs mb-0.5">Clinical Scenario:</strong>
            {activePair.sampleCase}
          </div>
        </div>
      </div>
    </div>
  );
}
