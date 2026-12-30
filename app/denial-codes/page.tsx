"use client";

import React, { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { SaasSubpageShell } from "@/components/ui/saas-subpage-shell";
import { InlineRichText } from "@/components/ui/inline-rich-text";
import { PlaceholdersAndVanishInput } from "@/components/ui/placeholders-and-vanish-input";
import { MotionHeader } from "@/components/ui/motion-header";
import { AppealLetterGenerator } from "@/components/denial-knowledge/appeal-letter-generator";
import { TimelyFilingCalculator } from "@/components/denial-knowledge/timely-filing-calculator";
import { NcciBundlingMatrix } from "@/components/denial-knowledge/ncci-bundling-matrix";
import { AppealsHierarchyNavigator } from "@/components/denial-knowledge/appeals-hierarchy-navigator";
import { RarcGroupDecoder } from "@/components/denial-knowledge/rarc-group-decoder";
import { PayerPlaybookNsaWorkbench } from "@/components/denial-knowledge/payer-playbook-nsa-workbench";
import { FieldIntelligencePanel } from "@/components/denial-knowledge/field-intelligence-panel";
import {
  PlbRecoupmentDecoder,
  Rejection277caMatrix,
  PromptPayStatuteWorkbench,
} from "@/components/denial-knowledge/expanded-rcm-workbench";
import { SpecialtyCmsWorkbench } from "@/components/denial-knowledge/specialty-cms-workbench";
import { GROUP_CODE_RULES, PAYER_DENIAL_PLAYBOOKS, RARC_DICTIONARY } from "@/lib/denial-knowledge-base";
import { FRONTLINE_PAYER_TRAPS } from "@/lib/field-intelligence-data";
import {
  PLB_RECOUPMENT_CODES,
  CLEARINGHOUSE_277CA_REJECTIONS,
  STATE_PROMPT_PAY_STATUTES,
  SPECIALTY_DENIAL_PLAYBOOKS,
} from "@/lib/rcm-expanded-knowledge";
import carcData from "@/data/carc-rarc.json";
import {
  BookOpen,
  X,
  ArrowRight,
  Sparkles,
  Clock,
  Layers,
  Scale,
  FileSignature,
  ShieldAlert,
  Landmark,
  FileWarning,
  Terminal,
  Building2,
  Radio,
} from "lucide-react";

interface CarcCodeItem {
  code: string;
  name: string;
  category: string;
  frequency: string;
  description: string;
  rootCause: string;
  prevention: string;
  appealSuccessRate: string;
  actionType: string;
  commonRARCs: string[];
  avgDollarImpact?: string;
  payerPrevalence?: string;
  industryCitation?: string;
  groupCode?: string;
  legalBasis?: string;
  appealStrategy?: string;
}

export default function DenialCodesPage() {
  const [activeTab, setActiveTab] = useState<
    | "encyclopedia"
    | "rarc_decoder"
    | "plb_recoupments"
    | "rejections_277ca"
    | "prompt_pay"
    | "cms_specialties"
    | "payer_playbooks"
    | "field_intel"
    | "appeal_synthesizer"
    | "timely_filing"
    | "ncci_bundling"
    | "appeals_hierarchy"
  >("encyclopedia");

  useEffect(() => {
    const validTabs = [
      "encyclopedia",
      "rarc_decoder",
      "plb_recoupments",
      "rejections_277ca",
      "prompt_pay",
      "cms_specialties",
      "payer_playbooks",
      "field_intel",
      "appeal_synthesizer",
      "timely_filing",
      "ncci_bundling",
      "appeals_hierarchy",
    ] as const;

    const syncTabFromUrl = () => {
      const tabParam = new URLSearchParams(window.location.search).get("tab");
      if (tabParam && (validTabs as readonly string[]).includes(tabParam)) {
        setActiveTab(tabParam as (typeof validTabs)[number]);
      }
    };

    syncTabFromUrl();
    window.addEventListener("popstate", syncTabFromUrl);
    return () => window.removeEventListener("popstate", syncTabFromUrl);
  }, []);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedGroupFilter, setSelectedGroupFilter] = useState<"All" | "CO" | "OA" | "PI" | "PR">("All");
  const [sortBy, setSortBy] = useState<"x12_asc" | "dollar_desc" | "winrate_desc">("x12_asc");
  const [selectedCode, setSelectedCode] = useState<CarcCodeItem | null>(null);
  const [presetAppealCode, setPresetAppealCode] = useState("CO-197");

  const placeholders = [
    "Search 'CO-197' for prior auth retro remedies...",
    "Search 'CO-50' or 'N115' for LCD medical necessity...",
    "Search 'PI-204' or 'OA-121' for No Surprises Act IDR...",
    "Search 'CO-5' or 'N830' for Telehealth POS 02/10...",
    "Search 'CO-19' or 'CO-20' for Workers' Comp / Auto TPL...",
    "Search 'CO-226' or 'CO-150' for ADR & E/M downcoding...",
    "Search 'MA130' or 'N704' across companion RARCs...",
  ];

  const categories = useMemo(() => {
    const list = Array.from(new Set((carcData as CarcCodeItem[]).map((c) => c.category)));
    return ["All", ...list];
  }, []);

  const filteredCodes = useMemo(() => {
    const q = searchTerm.toLowerCase();
    const groupRank: Record<string, number> = { CO: 0, OA: 1, PI: 2, PR: 3 };
    const parseCarcKey = (item: CarcCodeItem) => {
      const [rawGrp = "", rawNum = ""] = item.code.toUpperCase().split("-");
      const grp = (item.groupCode || rawGrp).toUpperCase();
      const numMatch = rawNum.match(/^(\d+)/);
      const num = numMatch ? parseInt(numMatch[1], 10) : Number.MAX_SAFE_INTEGER;
      return { grpOrder: groupRank[grp] ?? 9, num, suffix: rawNum };
    };
    const parseDollar = (val?: string) => {
      if (!val) return 0;
      const m = val.replace(/,/g, "").match(/(\d+(?:\.\d+)?)/);
      return m ? parseFloat(m[1]) : 0;
    };
    const parsePct = (val?: string) => {
      if (!val) return 0;
      const m = val.match(/(\d+(?:\.\d+)?)/);
      return m ? parseFloat(m[1]) : 0;
    };

    return (carcData as CarcCodeItem[])
      .filter((item) => {
        const matchesSearch =
          item.code.toLowerCase().includes(q) ||
          item.name.toLowerCase().includes(q) ||
          item.description.toLowerCase().includes(q) ||
          item.rootCause.toLowerCase().includes(q) ||
          item.commonRARCs.some((r) => r.toLowerCase().includes(q)) ||
          (item.legalBasis && item.legalBasis.toLowerCase().includes(q));

        const matchesCategory =
          selectedCategory === "All" || item.category === selectedCategory;

        const resolvedGroup = (item.groupCode || item.code.split("-")[0]).toUpperCase();
        const matchesGroup =
          selectedGroupFilter === "All" || resolvedGroup === selectedGroupFilter;

        return matchesSearch && matchesCategory && matchesGroup;
      })
      .sort((a, b) => {
        if (sortBy === "dollar_desc") {
          const diff = parseDollar(b.avgDollarImpact) - parseDollar(a.avgDollarImpact);
          if (diff !== 0) return diff;
        } else if (sortBy === "winrate_desc") {
          const diff = parsePct(b.appealSuccessRate) - parsePct(a.appealSuccessRate);
          if (diff !== 0) return diff;
        }
        const ka = parseCarcKey(a);
        const kb = parseCarcKey(b);
        if (ka.grpOrder !== kb.grpOrder) return ka.grpOrder - kb.grpOrder;
        if (ka.num !== kb.num) return ka.num - kb.num;
        return ka.suffix.localeCompare(kb.suffix);
      });
  }, [searchTerm, selectedCategory, selectedGroupFilter, sortBy]);

  const handleOpenAppealSynthesizer = (code: string) => {
    setPresetAppealCode(code);
    setSelectedCode(null);
    setActiveTab("appeal_synthesizer");
  };

  return (
    <SaasSubpageShell
      moduleName={`${carcData.length} CARC · ${RARC_DICTIONARY.length} RARC · PLB & 277CA Engine`}
      moduleTag="ANSI X12 5010"
      maxWidthClass="max-w-[1360px]"
    >
      <main className="flex-1 py-10 sm:py-12 pb-32">
        <div className="w-full max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header */}
          <div className="mb-8">
            <MotionHeader
              as="h1"
              badge={
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#34E8B8]/10 border border-white/30 text-[#34E8B8] text-xs font-mono font-semibold uppercase tracking-widest mb-2">
                  <BookOpen className="w-3.5 h-3.5" />
                  ANSI X12 Denial Knowledge &amp; Appeals Engine
                </div>
              }
              title={
                <>
                  Healthcare Denial Intelligence &amp; <strong className="keyword-teal">Statutory Appeals</strong> Studio
                </>
              }
              description={`Complete encyclopedic authority mapping ${carcData.length} CARC & ${RARC_DICTIONARY.length} RARC codes, ${PLB_RECOUPMENT_CODES.length} X12 835 PLB recoupment offsets, ${CLEARINGHOUSE_277CA_REJECTIONS.length} clearinghouse 277CA rejections, ${STATE_PROMPT_PAY_STATUTES.length} state prompt-pay interest statutes, and automated legal appeal drafting.`}
              align="left"
            />
          </div>

          {/* Master Capability Tabs with Spring Magnetic Pill */}
          <div className="flex flex-wrap items-center gap-1.5 pb-4 mb-8 border-b border-[#1E293B] font-mono text-[10.5px] sm:text-[11px]">
            {(
              [
                { id: "encyclopedia", label: `CARC (${carcData.length})`, icon: BookOpen },
                { id: "rarc_decoder", label: `RARC & Groups (${RARC_DICTIONARY.length})`, icon: Terminal },
                { id: "plb_recoupments", label: `PLB Offsets (${PLB_RECOUPMENT_CODES.length})`, icon: ShieldAlert },
                { id: "rejections_277ca", label: `277CA Rejects (${CLEARINGHOUSE_277CA_REJECTIONS.length})`, icon: FileWarning },
                { id: "prompt_pay", label: `Prompt-Pay (${STATE_PROMPT_PAY_STATUTES.length})`, icon: Landmark },
                { id: "cms_specialties", label: `CMS-0057 & Specialties (${SPECIALTY_DENIAL_PLAYBOOKS.length})`, icon: Sparkles },
                { id: "payer_playbooks", label: `Payers & NSA (${PAYER_DENIAL_PLAYBOOKS.length})`, icon: Building2 },
                { id: "field_intel", label: `Field Intel (${FRONTLINE_PAYER_TRAPS.length})`, icon: Radio },
                { id: "appeal_synthesizer", label: "Appeal Drafter", icon: FileSignature },
                { id: "timely_filing", label: "Timely Filing", icon: Clock },
                { id: "ncci_bundling", label: "NCCI Matrix", icon: Layers },
                { id: "appeals_hierarchy", label: "5-Level Appeals", icon: Scale },
              ] as const
            ).map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`relative flex items-center gap-1.5 px-3 py-2 rounded-xl whitespace-nowrap transition-colors font-semibold cursor-pointer ${
                    isActive
                      ? "text-[#070B13]"
                      : "bg-[#0B1220] text-slate-300 border border-[#1E293B] hover:bg-[#101827] hover:text-white"
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="denialCodesTab"
                      transition={{ type: "spring", stiffness: 400, damping: 32 }}
                      className="absolute inset-0 rounded-xl bg-[#34E8B8] shadow-[0_0_18px_rgba(255,255,255,0.28)]"
                    />
                  )}
                  <Icon className="relative z-10 w-3.5 h-3.5 shrink-0" />
                  <span className="relative z-10">{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* Tab 1: Encyclopedia View */}
          {activeTab === "encyclopedia" && (
            <div>
              {/* Quick Knowledge KPI Strip */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-8 items-stretch">
                <div className="p-3.5 rounded-xl bg-[#0B1220] border border-[#1E293B] flex flex-col justify-between">
                  <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider block">
                    Active Knowledge Base
                  </span>
                  <div className="text-lg sm:text-xl font-bold font-heading text-white mt-1">
                    {carcData.length} Master Codes
                  </div>
                  <span className="text-[10px] text-[#20D9B7] font-mono mt-1">ANSI X12 Standard</span>
                </div>

                <div className="p-3.5 rounded-xl bg-[#0B1220] border border-[#1E293B] flex flex-col justify-between">
                  <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider block">
                    Denial Categories
                  </span>
                  <div className="text-lg sm:text-xl font-medium font-heading text-[#35E8FF] mt-1">
                    {categories.length - 1} Specialties
                  </div>
                  <span className="text-[10px] text-slate-400 font-mono mt-1">
                    {RARC_DICTIONARY.length} RARCs · 4 Groups
                  </span>
                </div>

                <div className="p-3.5 rounded-xl bg-[#0B1220] border border-[#1E293B] flex flex-col justify-between">
                  <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider block">
                    Statutory &amp; Payer Matrix
                  </span>
                  <div className="text-lg sm:text-xl font-medium font-heading text-emerald-400 mt-1">
                    {PAYER_DENIAL_PLAYBOOKS.length} US Payers
                  </div>
                  <span className="text-[10px] text-emerald-400 font-mono mt-1">ERISA · CMS · NSA IDR</span>
                </div>

                <div className="p-3.5 rounded-xl bg-[#0B1220] border border-[#1E293B] flex flex-col justify-between">
                  <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider block">
                    Legal Letter Drafter
                  </span>
                  <div className="text-lg sm:text-xl font-bold font-heading text-[#FF6B00] mt-1">
                    1-Click Auto
                  </div>
                  <span className="text-[10px] text-amber-400 font-mono mt-1">72h Urgent Ready</span>
                </div>
              </div>

              {/* Search Box with Aceternity Vanish Input */}
              <div className="my-6 max-w-2xl">
                <PlaceholdersAndVanishInput
                  placeholders={placeholders}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  onSubmit={(e) => e.preventDefault()}
                />
              </div>

              {/* Group Code & Sort Controls */}
              <div className="flex flex-wrap items-center justify-between gap-3 pb-2 mb-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[11px] font-mono text-[#718096] uppercase mr-1">
                    Group:
                  </span>
                  {(["All", "CO", "OA", "PI", "PR"] as const).map((grp) => (
                    <button
                      key={grp}
                      type="button"
                      onClick={() => setSelectedGroupFilter(grp)}
                      className={`px-3 py-1 rounded-lg text-xs font-mono border transition-all ${
                        selectedGroupFilter === grp
                          ? "bg-[#35E8FF] text-[#070B13] border-[#35E8FF] font-bold"
                          : "bg-[#0B1220] text-slate-300 border-[#1E293B] hover:border-[#35E8FF]/50"
                      }`}
                    >
                      {grp === "All" ? "All Groups" : `${grp} Adjustment`}
                    </button>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[11px] font-mono text-[#718096] uppercase mr-1">
                    Sort:
                  </span>
                  {(
                    [
                      { id: "x12_asc", label: "X12 Code ↑" },
                      { id: "dollar_desc", label: "Highest $ Impact" },
                      { id: "winrate_desc", label: "Appeal Win %" },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setSortBy(opt.id)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-mono border transition-all ${
                        sortBy === opt.id
                          ? "bg-[#34E8B8] text-[#070B13] border-white/70 font-bold"
                          : "bg-[#0B1220] text-slate-300 border-[#1E293B] hover:border-white/50"
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 pb-2 mb-8 pr-4">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-mono whitespace-nowrap transition-all ${
                      selectedCategory === cat
                        ? "bg-[#20D9B7] text-[#070B13] font-bold shadow-[0_0_12px_rgba(255,255,255,0.3)]"
                        : "bg-[#0B1220] text-slate-300 border border-[#1E293B] hover:bg-[#101827] hover:text-white"
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              {/* Code Grid with Motion */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {filteredCodes.map((item, idx) => (
                  <motion.div
                    key={item.code}
                    initial={{ opacity: 0.95, y: 10 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: "some" }}
                    transition={{ duration: 0.35, delay: (idx % 6) * 0.03, ease: [0.16, 1, 0.3, 1] }}
                    whileHover={{ y: -5, scale: 1.01, transition: { duration: 0.2 } }}
                    onClick={() => setSelectedCode(item)}
                    className="rounded-2xl border border-[#1E293B] hover:border-white/50 bg-[#0B1220] p-6 shadow-xl flex flex-col justify-between transition-all hover:shadow-[0_12px_32px_-10px_rgba(255,255,255,0.15)] cursor-pointer group"
                  >
                    <div>
                      <div className="flex items-center justify-between pb-3 mb-3 border-b border-[#1E293B]">
                        <div className="flex items-center gap-2">
                          <span className="text-base font-mono font-extrabold text-white bg-[#101827] border border-[#1E293B] px-3 py-1 rounded-lg group-hover:border-white/45 transition-colors">
                            {item.code}
                          </span>
                          <span className="text-xs font-mono text-[#20D9B7] bg-[#20D9B7]/10 border border-white/30 px-2 py-0.5 rounded">
                            {item.category}
                          </span>
                        </div>

                        <div className="flex items-center gap-2">
                          {item.avgDollarImpact && (
                            <span className="text-[11px] font-mono text-amber-400 font-bold bg-amber-500/10 border border-amber-500/20 px-2 py-0.5 rounded hidden sm:inline-block">
                              Avg: {item.avgDollarImpact}
                            </span>
                          )}
                          <span className="text-[11px] font-mono text-emerald-400 font-bold bg-emerald-500/10 border border-white/30 px-2 py-0.5 rounded">
                            Win Rate: {item.appealSuccessRate}
                          </span>
                        </div>
                      </div>

                      <h3 className="text-sm sm:text-base font-medium text-white tracking-tight mb-2 group-hover:text-[#20D9B7] transition-colors font-heading">
                        {item.name}
                      </h3>

                      <p className="text-xs text-[#A7B4C7] leading-relaxed mb-4">
                        <InlineRichText text={item.description} />
                      </p>

                      <div className="space-y-2 text-xs font-mono">
                        <div className="p-3 rounded-xl bg-[#070B13] border border-[#1E293B]">
                          <span className="text-amber-400 font-bold block mb-0.5">
                            Systemic Root Cause:
                          </span>
                          <span className="text-slate-300 font-sans text-xs">
                            {item.rootCause}
                          </span>
                        </div>

                        <div className="p-3 rounded-xl bg-[#070B13] border border-[#1E293B]">
                          <span className="text-emerald-400 font-bold block mb-0.5">
                            Pre-Submission Prevention:
                          </span>
                          <span className="text-slate-300 font-sans text-xs">
                            {item.prevention}
                          </span>
                        </div>

                        {item.legalBasis && (
                          <div className="p-2.5 rounded-lg bg-[#101827] border border-[#1E293B] text-[11px] text-[#35E8FF]">
                            <span className="font-bold block mb-0.5 text-slate-400">Legal Authority:</span>
                            <span>{item.legalBasis}</span>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="mt-5 pt-3 border-t border-[#1E293B] flex items-center justify-between text-xs font-mono">
                      <span className="text-[#A7B4C7]">
                        Action: <strong className="text-[#20D9B7]">{item.actionType}</strong>
                      </span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleOpenAppealSynthesizer(item.code);
                          }}
                          className="px-2.5 py-1 rounded bg-[#20D9B7]/10 hover:bg-[#20D9B7] hover:text-[#070B13] text-[#20D9B7] border border-white/30 text-[11px] font-bold transition-all flex items-center gap-1"
                        >
                          <FileSignature className="w-3 h-3" />
                          <span>Draft Appeal</span>
                        </button>
                        <Link
                          href={`/denial-codes/${item.code.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}`}
                          onClick={(e) => e.stopPropagation()}
                          className="text-xs text-[#67E3F9] hover:text-white font-semibold ml-1 transition-colors inline-flex items-center gap-0.5"
                        >
                          Details →
                        </Link>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>

              {filteredCodes.length === 0 && (
                <div className="text-center py-16 text-[#718096] font-mono text-sm">
                  No CARC/RARC codes found matching &quot;{searchTerm}&quot;.
                </div>
              )}
            </div>
          )}

          {/* Tab 2: Forensic RARC & Group Code Decoder */}
          {activeTab === "rarc_decoder" && <RarcGroupDecoder />}

          {/* Tab 2B: ANSI X12 835 PLB Recoupment & Offset Decoder */}
          {activeTab === "plb_recoupments" && <PlbRecoupmentDecoder />}

          {/* Tab 2C: Clearinghouse ANSI X12 277CA Front-End Rejections */}
          {activeTab === "rejections_277ca" && <Rejection277caMatrix />}

          {/* Tab 2D: US State Prompt-Pay Interest Penalty Calculator & Lookback Caps */}
          {activeTab === "prompt_pay" && <PromptPayStatuteWorkbench />}

          {/* Tab 2E: 2026-2027 CMS-0057-F Rulebook & 6 Specialty Denial Playbooks */}
          {activeTab === "cms_specialties" && <SpecialtyCmsWorkbench />}

          {/* Tab 3: Payer Playbooks & NSA IDR Workbench */}
          {activeTab === "payer_playbooks" && <PayerPlaybookNsaWorkbench />}

          {/* Tab 3B: Frontline RCM Field Intelligence & 2025-2026 Benchmarks */}
          {activeTab === "field_intel" && <FieldIntelligencePanel />}

          {/* Tab 4: Appeal Synthesizer */}
          {activeTab === "appeal_synthesizer" && (
            <AppealLetterGenerator initialCode={presetAppealCode} />
          )}

          {/* Tab 5: Timely Filing Clock */}
          {activeTab === "timely_filing" && <TimelyFilingCalculator />}

          {/* Tab 6: NCCI Bundling Matrix */}
          {activeTab === "ncci_bundling" && <NcciBundlingMatrix />}

          {/* Tab 7: Appeals Hierarchy */}
          {activeTab === "appeals_hierarchy" && <AppealsHierarchyNavigator />}
        </div>
      </main>

      {/* Code Detail Drawer */}
      {selectedCode && (
        <div
          className="fixed inset-0 z-50 overflow-hidden bg-black/60 backdrop-blur-sm flex justify-end animate-in fade-in duration-200"
          onClick={() => setSelectedCode(null)}
        >
          <div
            className="w-full max-w-xl bg-[#0B1220] border-l border-[#1E293B] shadow-2xl h-full flex flex-col justify-between overflow-y-auto animate-in slide-in-from-right duration-300 p-6 font-sans space-y-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div>
              {/* Header */}
              <div className="flex items-center justify-between pb-4 border-b border-[#1E293B]">
                <div className="flex items-center gap-3">
                  <span className="text-2xl font-mono font-extrabold text-white bg-[#101827] border border-[#1E293B] px-3.5 py-1 rounded-xl">
                    {selectedCode.code}
                  </span>
                  <div>
                    <span className="text-xs font-mono text-[#20D9B7] block">
                      {selectedCode.category}
                    </span>
                    <span className="text-[11px] text-[#A7B4C7]">
                      Frequency: {selectedCode.frequency}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedCode(null)}
                  className="p-1.5 rounded-lg text-[#718096] hover:text-white hover:bg-[#101827] transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Title & Official Description */}
              <div className="mt-6 space-y-3">
                <h3 className="text-base font-medium text-white tracking-tight font-heading">
                  {selectedCode.name}
                </h3>
                <p className="text-xs text-[#A7B4C7] leading-relaxed">
                  {selectedCode.description}
                </p>
              </div>

              {/* Root Cause Card */}
              <div className="mt-6 p-4 rounded-xl bg-[#101827] border border-[#1E293B] space-y-2">
                <span className="text-xs font-mono text-amber-400 font-bold uppercase tracking-wider block">
                  Identified Operational Root Cause
                </span>
                <p className="text-xs text-slate-300 leading-relaxed font-sans">
                  {selectedCode.rootCause}
                </p>
              </div>

              {/* Prevention Card */}
              <div className="mt-4 p-4 rounded-xl bg-[#101827] border border-white/40 space-y-2">
                <span className="text-xs font-mono text-[#20D9B7] font-bold uppercase tracking-wider block">
                  Automated Prevention Strategy
                </span>
                <p className="text-xs text-slate-300 leading-relaxed font-sans">
                  {selectedCode.prevention}
                </p>
              </div>

              {/* Legal Basis & Appeal Strategy */}
              {selectedCode.legalBasis && (
                <div className="mt-4 p-4 rounded-xl bg-[#070B13] border border-[#35E8FF]/40 space-y-2">
                  <span className="text-xs font-mono text-[#35E8FF] font-bold uppercase tracking-wider block">
                    Statutory Legal Authority
                  </span>
                  <p className="text-xs text-slate-300 leading-relaxed font-mono">
                    {selectedCode.legalBasis}
                  </p>
                </div>
              )}

              {selectedCode.appealStrategy && (
                <div className="mt-4 p-4 rounded-xl bg-[#070B13] border border-white/40 space-y-2">
                  <span className="text-xs font-mono text-emerald-400 font-bold uppercase tracking-wider block">
                    Recommended Appeal Strategy
                  </span>
                  <p className="text-xs text-slate-300 leading-relaxed font-sans">
                    {selectedCode.appealStrategy}
                  </p>
                </div>
              )}

              {/* RARCs & Group Code Legal Authority */}
              <div className="mt-6 pt-4 border-t border-[#1E293B] space-y-3 font-mono text-xs">
                {(() => {
                  const gCode = (
                    selectedCode.groupCode || selectedCode.code.split("-")[0]
                  ).toUpperCase();
                  const grpRule = GROUP_CODE_RULES.find((g) => g.code === gCode);
                  return grpRule ? (
                    <div className="p-3 rounded-xl bg-[#070B13] border border-[#1E293B] space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="text-[#35E8FF] font-bold">
                          Group Code {grpRule.code} — {grpRule.title}
                        </span>
                        <span className="text-[10px] px-2 py-0.5 rounded bg-[#101827] text-amber-300 border border-[#1E293B]">
                          Bill Patient? {grpRule.canBillPatient}
                        </span>
                      </div>
                      <p className="text-[11px] font-sans text-slate-300 leading-relaxed">
                        {grpRule.financialAction}
                      </p>
                    </div>
                  ) : null;
                })()}

                <span className="text-white font-bold block pt-1">
                  Common Remittance Remark Codes (RARCs):
                </span>
                <div className="space-y-2">
                  {selectedCode.commonRARCs.map((rarc) => {
                    const matchedRarc = RARC_DICTIONARY.find((r) => r.code === rarc);
                    return (
                      <div
                        key={rarc}
                        className="p-2.5 rounded-lg bg-[#070B13] border border-[#1E293B] text-slate-300 text-xs"
                      >
                        <div className="flex items-center justify-between">
                          <span className="rarc-code font-bold text-[#35E8FF]">
                            {rarc}
                          </span>
                          {matchedRarc && (
                            <span className="text-[10px] text-[#20D9B7]">
                              {matchedRarc.category}
                            </span>
                          )}
                        </div>
                        {matchedRarc && (
                          <p className="font-sans text-[11px] text-slate-300 mt-1">
                            {matchedRarc.description}{" "}
                            <span className="text-[#20D9B7]">Action: {matchedRarc.exactAction}</span>
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>

                <div className="pt-2 flex justify-between text-slate-400">
                  <span>Action Workflow:</span>
                  <strong className="text-white">{selectedCode.actionType}</strong>
                </div>

                <div className="flex justify-between text-slate-400">
                  <span>Historical Overturn Benchmark:</span>
                  <strong className="text-emerald-400">{selectedCode.appealSuccessRate}</strong>
                </div>

                {selectedCode.avgDollarImpact && (
                  <div className="flex justify-between text-slate-400">
                    <span>Average Dollar Impact:</span>
                    <strong className="text-amber-400 font-mono">{selectedCode.avgDollarImpact}</strong>
                  </div>
                )}

                {selectedCode.payerPrevalence && (
                  <div className="flex justify-between text-slate-400 items-start">
                    <span>Payer Prevalence:</span>
                    <strong className="text-slate-200 text-right max-w-xs">{selectedCode.payerPrevalence}</strong>
                  </div>
                )}

                {selectedCode.industryCitation && (
                  <div className="mt-3 p-3 rounded-xl bg-[#070B13] border border-[#1E293B] text-[11px] text-slate-400">
                    <span className="text-[#20D9B7] font-bold block mb-1 font-mono uppercase tracking-wider">
                      Industry Benchmark Citation:
                    </span>
                    <span className="italic">{selectedCode.industryCitation}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Bottom Actions */}
            <div className="pt-4 border-t border-[#1E293B] flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleOpenAppealSynthesizer(selectedCode.code)}
                  className="px-4 py-2.5 rounded-xl bg-[#34E8B8] hover:bg-[#4FF0C6] text-[#070B13] font-bold text-xs flex items-center gap-2 transition-all shadow-md shadow-white/15 cursor-pointer"
                >
                  <FileSignature className="w-3.5 h-3.5" />
                  <span>Synthesize Legal Appeal Letter</span>
                </button>
                <Link
                  href={`/denial-codes/${selectedCode.code.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}`}
                  className="px-4 py-2.5 rounded-xl bg-[#0D172B] hover:bg-[#142340] border border-[#67E3F9]/40 text-[#67E3F9] font-mono text-xs font-semibold flex items-center gap-1.5 transition-colors"
                >
                  <span>Full {selectedCode.code} Playbook Page</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              <button
                type="button"
                onClick={() => setSelectedCode(null)}
                className="px-4 py-2.5 rounded-xl bg-[#101827] text-slate-300 hover:text-white border border-[#1E293B] text-xs font-semibold cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </SaasSubpageShell>
  );
}
