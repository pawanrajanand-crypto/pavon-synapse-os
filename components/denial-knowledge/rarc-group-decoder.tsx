"use client";

import React, { useMemo, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  FileCode,
  Search,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Terminal,
} from "lucide-react";
import {
  GROUP_CODE_RULES,
  RARC_DICTIONARY,
  type GroupCodeRule,
} from "@/lib/denial-knowledge-base";

const SAMPLE_SNIPPETS = [
  "CAS*CO*197*8700~MOA***N704*N657~",
  "CAS*CO*16*1850~MIA***MA130*M76~",
  "CAS*PI*45*9200~MOA***N770~",
  "CAS*CO*97*680~MOA***M15~",
];

export function RarcGroupDecoder() {
  const [selectedGroup, setSelectedGroup] = useState<GroupCodeRule["code"]>("CO");
  const [query, setQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");

  const rarcCategories = useMemo(
    () => ["All", ...Array.from(new Set(RARC_DICTIONARY.map((r) => r.category)))],
    []
  );

  const detectedTokens = useMemo(() => {
    const raw = query.toUpperCase();
    const rarcMatches = raw.match(/\b(?:MA\d{2,3}|M\d{2,3}|N\d{1,3})\b/g) || [];
    const groupMatches = raw.match(/\b(?:CO|PR|OA|PI)\b/g) || [];
    return {
      rarcs: Array.from(new Set(rarcMatches)),
      groups: Array.from(new Set(groupMatches)),
    };
  }, [query]);

  const filteredRarcs = useMemo(() => {
    const q = query.trim().toLowerCase();
    const parseRarc = (code: string) => {
      const m = code.toUpperCase().match(/^([A-Z]+)(\d+)/);
      return { prefix: m ? m[1] : code, num: m ? parseInt(m[2], 10) : 0 };
    };
    return RARC_DICTIONARY.filter((r) => {
      const catOk = categoryFilter === "All" || r.category === categoryFilter;
      if (!catOk) return false;
      if (!q) return true;
      if (detectedTokens.rarcs.length > 0 && detectedTokens.rarcs.includes(r.code)) {
        return true;
      }
      return (
        r.code.toLowerCase().includes(q) ||
        r.description.toLowerCase().includes(q) ||
        r.rootCause.toLowerCase().includes(q) ||
        r.exactAction.toLowerCase().includes(q) ||
        r.pairedCarcs.some((c) => c.toLowerCase().includes(q))
      );
    }).sort((a, b) => {
      const pa = parseRarc(a.code);
      const pb = parseRarc(b.code);
      if (pa.prefix !== pb.prefix) return pa.prefix.localeCompare(pb.prefix);
      return pa.num - pb.num;
    });
  }, [query, categoryFilter, detectedTokens]);

  const activeGroupRule =
    GROUP_CODE_RULES.find((g) => g.code === selectedGroup) || GROUP_CODE_RULES[0];

  return (
    <div className="space-y-8 font-body">
      {/* Section 1: Legal Group Code Compliance Matrix */}
      <div className="rounded-2xl bg-[#0B1220] border border-[#1E293B] p-6 space-y-5">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-[#20D9B7]/10 border border-[#20D9B7]/30 text-[#20D9B7] text-[11px] font-mono mb-2">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>HIPAA X12 835 LEGAL BALANCE-BILLING MATRIX</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-heading font-medium text-white tracking-tight">
              Group Code Authority: CO vs PR vs OA vs PI
            </h2>
            <p className="text-xs text-[#A7B4C7] mt-1">
              Misclassifying a Group Code causes illegal patient balance billing (<code className="text-rose-300">CO</code>/<code className="text-rose-300">PI</code>) or unnecessary $0 write-offs (<code className="text-amber-300">OA-100</code>/<code className="text-amber-300">OA-23</code>).
            </p>
          </div>
          <div className="flex flex-wrap gap-2 font-mono text-xs">
            {GROUP_CODE_RULES.map((rule) => {
              const active = rule.code === selectedGroup;
              return (
                <button
                  key={rule.code}
                  type="button"
                  onClick={() => setSelectedGroup(rule.code)}
                  className={`px-3.5 py-2 rounded-xl border transition-all flex items-center gap-2 ${
                    active
                      ? "bg-[#20D9B7] text-[#070B13] border-[#20D9B7] font-bold shadow-lg shadow-[#20D9B7]/20"
                      : "bg-[#101827] text-slate-300 border-[#1E293B] hover:border-[#20D9B7]/50"
                  }`}
                >
                  <span>{rule.code}</span>
                  <span className="text-[10px] opacity-80 hidden sm:inline">
                    {rule.title.split(" ")[0]}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Active Group Code Detail Card */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 pt-2">
          <div className="lg:col-span-2 p-5 rounded-xl bg-[#070B13] border border-[#1E293B] space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className="font-mono text-lg font-bold px-3 py-1 rounded-lg bg-[#101827] border border-[#20D9B7]/40 text-[#20D9B7]">
                  {activeGroupRule.code}
                </span>
                <h3 className="text-base font-heading font-medium text-white">
                  {activeGroupRule.title}
                </h3>
              </div>
              <span
                className={`text-[11px] font-mono px-2.5 py-1 rounded-lg border ${
                  activeGroupRule.canBillPatient.startsWith("NO")
                    ? "bg-rose-500/10 text-rose-400 border-rose-500/30"
                    : activeGroupRule.canBillPatient.startsWith("YES")
                    ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/30"
                    : "bg-amber-500/10 text-amber-400 border-amber-500/30"
                }`}
              >
                Bill Patient? {activeGroupRule.canBillPatient}
              </span>
            </div>

            <p className="text-xs text-[#A7B4C7] leading-relaxed">
              {activeGroupRule.legalMeaning}
            </p>

            <div className="p-3.5 rounded-xl bg-[#0B1220] border border-[#1E293B] space-y-1">
              <span className="text-[11px] font-mono text-[#20D9B7] uppercase tracking-wider block">
                Mandatory Financial Action
              </span>
              <p className="text-xs text-slate-200 leading-relaxed">
                {activeGroupRule.financialAction}
              </p>
            </div>
          </div>

          <div className="p-5 rounded-xl bg-[#070B13] border border-amber-500/30 space-y-3 flex flex-col justify-between">
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-amber-400 font-mono text-xs uppercase tracking-wider">
                <ShieldAlert className="w-4 h-4" />
                <span>Compliance Trap Warning</span>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                {activeGroupRule.complianceTrap}
              </p>
            </div>

            <div className="pt-3 border-t border-[#1E293B]">
              <span className="text-[11px] font-mono text-slate-400 block mb-2">
                Representative CARCs:
              </span>
              <div className="flex flex-wrap gap-1.5 font-mono">
                {activeGroupRule.exampleCodes.map((c) => (
                  <span
                    key={c}
                    className="px-2 py-0.5 rounded bg-[#101827] border border-[#1E293B] text-[11px] text-[#35E8FF]"
                  >
                    {c}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Section 2: Forensic RARC Dictionary & 835 Segment Decoder */}
      <div className="rounded-2xl bg-[#0B1220] border border-[#1E293B] p-6 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-[#35E8FF]/10 border border-[#35E8FF]/30 text-[#35E8FF] text-[11px] font-mono mb-2">
              <Terminal className="w-3.5 h-3.5" />
              <span>FORENSIC X12 835 RARC &amp; MOA/MIA DECODER ({RARC_DICTIONARY.length} REMARK CODES)</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-heading font-medium text-white tracking-tight">
              Remittance Advice Remark Code (RARC) Translator
            </h2>
            <p className="text-xs text-[#A7B4C7] mt-1">
              CARCs tell you <em className="text-slate-200">why</em> the claim didn&apos;t pay; RARCs (<code className="text-[#35E8FF]">N704</code>, <code className="text-[#35E8FF]">MA130</code>, <code className="text-[#35E8FF]">M76</code>, <code className="text-[#35E8FF]">N770</code>) tell you the exact <strong className="text-white font-semibold">procedural maneuver</strong> required to win or resubmit cleanly.
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {SAMPLE_SNIPPETS.map((snippet, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setQuery(snippet)}
                className="px-2.5 py-1 rounded-lg bg-[#101827] hover:bg-[#1E293B] border border-[#1E293B] text-[10px] font-mono text-[#35E8FF] transition-colors flex items-center gap-1"
              >
                <Sparkles className="w-3 h-3 text-[#20D9B7]" />
                <span>Load {snippet.slice(0, 18)}...</span>
              </button>
            ))}
          </div>
        </div>

        {/* Search + Category Filter */}
        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#718096] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search RARC (e.g. N704, MA130, M76, N770) or paste raw 835 segment CAS*CO*197~MOA***N704~..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#070B13] border border-[#1E293B] focus:border-[#20D9B7] focus:outline-none text-xs font-mono text-white placeholder:text-slate-500"
            />
          </div>
          <div className="flex flex-wrap gap-1.5">
            {rarcCategories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className={`px-3 py-2 rounded-xl text-[11px] font-mono border transition-all ${
                  categoryFilter === cat
                    ? "bg-[#20D9B7]/15 text-[#20D9B7] border-[#20D9B7]"
                    : "bg-[#101827] text-slate-400 border-[#1E293B] hover:text-white"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Auto-Detected 835 Segment Strip */}
        {(detectedTokens.rarcs.length > 0 || detectedTokens.groups.length > 0) && (
          <div className="p-3 rounded-xl bg-[#101827] border border-[#20D9B7]/40 flex flex-wrap items-center gap-2 text-xs font-mono">
            <FileCode className="w-4 h-4 text-[#20D9B7]" />
            <span className="text-slate-300">Parsed EDI Tokens:</span>
            {detectedTokens.groups.map((g) => (
              <span
                key={g}
                onClick={() => {
                  if (g === "CO" || g === "PR" || g === "OA" || g === "PI") {
                    setSelectedGroup(g);
                  }
                }}
                className="px-2 py-0.5 rounded bg-[#20D9B7]/15 text-[#20D9B7] border border-[#20D9B7]/40 cursor-pointer"
              >
                Group: {g}
              </span>
            ))}
            {detectedTokens.rarcs.map((r) => (
              <span
                key={r}
                className="px-2 py-0.5 rounded bg-[#35E8FF]/15 text-[#35E8FF] border border-[#35E8FF]/40"
              >
                RARC: {r}
              </span>
            ))}
          </div>
        )}

        {/* RARC Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredRarcs.map((rarc) => (
            <div
              key={rarc.code}
              className={`p-5 rounded-xl bg-[#070B13] border transition-colors flex flex-col justify-between gap-3 ${
                rarc.urgent
                  ? "border-amber-500/35 hover:border-amber-400/70"
                  : "border-[#1E293B] hover:border-[#20D9B7]/50"
              }`}
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="rarc-code font-mono text-sm font-bold px-2.5 py-1 rounded-lg bg-[#101827] border border-[#1E293B] text-[#35E8FF]">
                      {rarc.code}
                    </span>
                    <span className="text-[11px] font-mono text-[#A7B4C7]">
                      {rarc.category}
                    </span>
                  </div>
                  {rarc.urgent ? (
                    <span className="inline-flex items-center gap-1 text-[10px] font-mono text-amber-400 bg-amber-500/10 border border-amber-500/30 px-2 py-0.5 rounded">
                      <AlertTriangle className="w-3 h-3" /> High Trap Risk
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-[10px] font-mono text-emerald-400 bg-emerald-500/10 border border-emerald-500/30 px-2 py-0.5 rounded">
                      <CheckCircle2 className="w-3 h-3" /> Standard Workflow
                    </span>
                  )}
                </div>

                <p className="text-xs text-white font-medium leading-relaxed">
                  {rarc.description}
                </p>

                <div className="text-[11px] text-[#A7B4C7] leading-relaxed">
                  <span className="font-mono text-amber-400">Trigger: </span>
                  {rarc.rootCause}
                </div>

                <div className="p-3 rounded-lg bg-[#0B1220] border border-[#1E293B] text-[11px] text-slate-200 leading-relaxed">
                  <span className="font-mono text-[#20D9B7] font-bold block mb-0.5">
                    Exact Next-Step Cure:
                  </span>
                  {rarc.exactAction}
                </div>
              </div>

              <div className="pt-2 border-t border-[#1E293B] flex items-center justify-between text-[11px] font-mono">
                <span className="text-slate-400">Commonly Paired CARCs:</span>
                <div className="flex flex-wrap gap-1.5">
                  {rarc.pairedCarcs.map((c) => (
                    <span
                      key={c}
                      className="px-2 py-0.5 rounded bg-[#101827] border border-[#1E293B] text-white"
                    >
                      {c}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>

        {filteredRarcs.length === 0 && (
          <div className="text-center py-10 text-xs font-mono text-[#718096]">
            No RARC codes matched &quot;{query}&quot;. Try N704, MA130, M76, N770, or clear filters.
          </div>
        )}
      </div>
    </div>
  );
}
