"use client";

import React, { useMemo, useState } from "react";
import {
  applyEdi837Patches,
  proposeEdi837Patches,
  type Edi837PatchProposal,
  type Edi837PatchResult,
} from "@/lib/edi-837p-auto-fix";
import { CheckCircle2, Download, ShieldAlert, Wrench } from "lucide-react";

interface EdiAutoFixPanelProps {
  rawEdi: string;
  evaluationDate: string;
  onApplyToEditor: (fixedEdi: string) => void;
}

function tierBadge(tier: Edi837PatchProposal["safetyTier"]) {
  if (tier === "SAFE_AUTO_APPLY") {
    return {
      label: "SAFE AUTO-FIX",
      cls: "bg-emerald-500/15 text-emerald-300 border-emerald-500/40",
    };
  }
  if (tier === "REQUIRES_ATTESTATION") {
    return {
      label: "ATTESTATION REQUIRED",
      cls: "bg-amber-500/15 text-amber-300 border-amber-500/40",
    };
  }
  return {
    label: "VERIFIED INPUT REQUIRED",
    cls: "bg-sky-500/15 text-[#67E3F9] border-[#35E8FF]/40",
  };
}

export function EdiAutoFixPanel({
  rawEdi,
  evaluationDate,
  onApplyToEditor,
}: EdiAutoFixPanelProps) {
  const [open, setOpen] = useState(false);
  const [approvedIds, setApprovedIds] = useState<Set<string>>(new Set());
  const [inputValues, setInputValues] = useState<Record<string, string>>({});
  const [result, setResult] = useState<Edi837PatchResult | null>(null);

  const proposals = useMemo(() => {
    try {
      return proposeEdi837Patches(rawEdi, evaluationDate);
    } catch {
      return [];
    }
  }, [rawEdi, evaluationDate]);

  if (proposals.length === 0) return null;

  const toggle = (id: string) => {
    setApprovedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
    setResult(null);
  };

  const handleOpen = () => {
    if (!open) {
      // Auto-select ONLY deterministic arithmetic fixes (CLM02 balancing) — never modifiers or diagnoses
      const safeDefaults = new Set(
        proposals.filter((p) => p.safetyTier === "SAFE_AUTO_APPLY").map((p) => p.id)
      );
      setApprovedIds(safeDefaults);
      const initInputs: Record<string, string> = {};
      for (const p of proposals) {
        if (p.defaultValue) initInputs[p.id] = p.defaultValue;
      }
      setInputValues(initInputs);
      setResult(null);
    }
    setOpen((v) => !v);
  };

  const handleGenerate = () => {
    const res = applyEdi837Patches({
      rawEdi,
      proposals,
      approvedIds,
      inputValues,
      evaluationDate,
    });
    setResult(res);
  };

  const handleDownload = () => {
    if (!result) return;
    const blob = new Blob([result.fixedEdi], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `PavON_Fixed_837P_${evaluationDate}.edi`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="rounded-xl border border-[#35E8FF]/35 bg-[#070E1C] p-3.5 space-y-3 font-mono text-xs">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-[#67E3F9]">
          <Wrench className="w-4 h-4 shrink-0" />
          <span className="font-bold">
            Safe 837P Patch Assistant ({proposals.length} proposal{proposals.length === 1 ? "" : "s"})
          </span>
        </div>
        <button
          type="button"
          onClick={handleOpen}
          className="px-3 py-1.5 rounded-lg bg-[#35E8FF]/15 hover:bg-[#35E8FF]/25 border border-[#35E8FF]/45 text-[#67E3F9] font-bold text-[11px] cursor-pointer"
        >
          {open ? "Hide Patch Workbench" : "Review & Generate Fixed .837"}
        </button>
      </div>

      {open && (
        <div className="space-y-3 pt-2 border-t border-white/10">
          <p className="text-[11px] text-slate-400 font-sans flex items-start gap-1.5">
            <ShieldAlert className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
            <span>
              Compliance Guardrail: Only deterministic arithmetic fixes auto-select. Modifiers (<code>25</code>/<code>XS</code>), ICD-10 replacements, Auth #s, and <code>REF*F8</code> ICNs require explicit human input or chart attestation.
            </span>
          </p>

          <div className="space-y-2">
            {proposals.map((p) => {
              const badge = tierBadge(p.safetyTier);
              const checked = approvedIds.has(p.id);
              return (
                <div
                  key={p.id}
                  className="p-2.5 rounded-lg bg-[#0B1220] border border-[#223356] space-y-1.5"
                >
                  <label className="flex items-start gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggle(p.id)}
                      className="mt-0.5 accent-[#20D9B7] cursor-pointer"
                    />
                    <div className="min-w-0 flex-1 space-y-0.5">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className={`px-1.5 py-0.5 rounded text-[9.5px] font-bold border ${badge.cls}`}>
                          {badge.label}
                        </span>
                        <span className="text-white font-bold">{p.claimId}</span>
                        <span className="text-slate-300">{p.summary}</span>
                      </div>
                      <div className="text-[10.5px] text-slate-400 font-sans">{p.rationale}</div>
                    </div>
                  </label>
                  {p.safetyTier === "REQUIRES_INPUT" && checked && (
                    <div className="pl-6">
                      <input
                        type="text"
                        placeholder={p.inputLabel || "Enter verified value"}
                        value={inputValues[p.id] ?? ""}
                        onChange={(e) => {
                          setInputValues((prev) => ({ ...prev, [p.id]: e.target.value }));
                          setResult(null);
                        }}
                        className="w-full sm:w-80 rounded-md bg-[#060A13] border border-[#35E8FF]/40 px-2.5 py-1 text-[11px] text-white outline-none"
                      />
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleGenerate}
              className="px-3.5 py-1.5 rounded-lg bg-[#34E8B8] text-[#050B14] font-bold text-[11px] cursor-pointer"
            >
              Generate Diff &amp; Fixed .837
            </button>
            {result && result.appliedCount > 0 && (
              <>
                <button
                  type="button"
                  onClick={handleDownload}
                  className="px-3 py-1.5 rounded-lg bg-[#102447] border border-[#35E8FF]/45 text-[#67E3F9] font-semibold text-[11px] inline-flex items-center gap-1 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  Download .edi
                </button>
                <button
                  type="button"
                  onClick={() => onApplyToEditor(result.fixedEdi)}
                  className="px-3 py-1.5 rounded-lg bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 font-semibold text-[11px] inline-flex items-center gap-1 cursor-pointer"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Apply to Editor &amp; Re-Scrub
                </button>
              </>
            )}
          </div>

          {result && (
            <div className="space-y-2">
              <div className="text-[11px] text-slate-300">
                Applied: <strong className="text-emerald-300">{result.appliedCount}</strong> · Skipped: <strong>{result.skippedCount}</strong> · Remaining alerts after re-scrub:{" "}
                <strong className={result.remainingAlertsAfterFix === 0 ? "text-emerald-300" : "text-amber-300"}>
                  {result.remainingAlertsAfterFix}
                </strong>
              </div>
              {result.diffLines.length > 0 && (
                <pre className="p-3 rounded-lg bg-[#05080F] border border-white/10 text-[10.5px] overflow-x-auto max-h-48 overflow-y-auto leading-relaxed">
                  {result.diffLines.map((d, i) => (
                    <div
                      key={i}
                      className={
                        d.type === "removed"
                          ? "text-rose-300 bg-rose-500/10 px-1"
                          : "text-emerald-300 bg-emerald-500/10 px-1"
                      }
                    >
                      {d.type === "removed" ? "- " : "+ "}
                      {d.line}
                    </div>
                  ))}
                </pre>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
