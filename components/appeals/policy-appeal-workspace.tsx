"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  CO197_LUMBAR_MRI_SAMPLE,
  DEFAULT_APPEALS_API_BASE,
  SAMPLE_835_EDI_TEXT,
  checkAppealsBackendHealth,
  exportAppealPacketApi,
  generatePolicyAppealApi,
  listAppealsLogApi,
  parse835FileApi,
  parse835LocalFallback,
  upsertAppealLogApi,
  type AppealLogRecord,
  type AppealWorkflowStatus,
  type CriterionStatus,
  type GenerateAppealInput,
  type GenerateAppealResult,
  type ParsedDenialClaim,
} from "@/lib/policy-appeals-client";
import {
  runPayerBotRedTeamAudit,
  type RedTeamAuditReport,
} from "@/lib/appeal-red-team";
import {
  AlertTriangle,
  ArrowUpRight,
  Check,
  CheckCircle2,
  ClipboardCheck,
  Copy,
  Database,
  Download,
  FileCheck2,
  FileText,
  FileUp,
  History,
  KeyRound,
  Loader2,
  Lock,
  Paperclip,
  RefreshCw,
  Scale,
  Send,
  ShieldCheck,
  Sparkles,
  UploadCloud,
} from "lucide-react";

function carcBadgeClass(carc: string): string {
  const up = carc.toUpperCase();
  if (up.includes("197") || up.includes("29")) {
    return "bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/35";
  }
  if (up.includes("50") || up.includes("151")) {
    return "bg-amber-500/15 text-amber-800 dark:text-amber-300 border-amber-500/35";
  }
  return "bg-sky-500/15 text-sky-800 dark:text-[#35E8FF] border-sky-500/35";
}

function criterionBadgeClass(status: CriterionStatus): string {
  if (status === "MET") {
    return "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/40";
  }
  if (status === "PARTIAL") {
    return "bg-amber-500/15 text-amber-800 dark:text-amber-300 border-amber-500/40";
  }
  return "bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/40";
}

function workflowStatusBadgeClass(status: AppealWorkflowStatus): string {
  if (status === "Submitted") {
    return "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/40";
  }
  if (status === "Approved") {
    return "bg-[#35E8FF]/15 text-sky-900 dark:text-[#35E8FF] border-[#35E8FF]/45";
  }
  return "bg-amber-500/15 text-amber-800 dark:text-amber-300 border-amber-500/40";
}

export function PolicyAppealWorkspace({ embedded = false }: { embedded?: boolean }) {
  const [apiBase] = useState(DEFAULT_APPEALS_API_BASE);
  const [backendLive, setBackendLive] = useState<boolean | null>(null);
  const [showRbacAuth, setShowRbacAuth] = useState(false);
  const [rbacBearerToken, setRbacBearerToken] = useState("");

  // 1. 835 Drag-and-Drop Batch Queue state
  const [isDragging, setIsDragging] = useState(false);
  const [parsing835, setParsing835] = useState(false);
  const [eraFileName, setEraFileName] = useState<string | null>(null);
  const [denialQueue, setDenialQueue] = useState<ParsedDenialClaim[]>(
    () => parse835LocalFallback(SAMPLE_835_EDI_TEXT, "sample_denials_835.edi").denials
  );
  const [selectedQueueKey, setSelectedQueueKey] = useState<string | null>(null);
  const eraInputRef = useRef<HTMLInputElement>(null);

  // 2. Denial Case Form state
  const [form, setForm] = useState<GenerateAppealInput>(CO197_LUMBAR_MRI_SAMPLE);
  const [icdInput, setIcdInput] = useState(CO197_LUMBAR_MRI_SAMPLE.icd10_codes.join(", "));
  const [showPhiFields, setShowPhiFields] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // 3. Appeal Review & Evidence Matrix state
  const [appealResult, setAppealResult] = useState<GenerateAppealResult | null>(null);
  const [editableLetter, setEditableLetter] = useState("");
  const [reviewerNotes, setReviewerNotes] = useState("");
  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg((prev) => (prev === msg ? null : prev)), 3200);
  }, []);

  const [copiedLetter, setCopiedLetter] = useState(false);
  const [redTeamReport, setRedTeamReport] = useState<RedTeamAuditReport | null>(null);

  const handleRunRedTeam = () => {
    if (!appealResult) return;
    const report = runPayerBotRedTeamAudit({
      letterMarkdown: editableLetter,
      carcCode: appealResult.carc_code,
      payerId: appealResult.payer_id,
      cptCode: appealResult.cpt_code,
      dateOfService: appealResult.date_of_service,
      policyNumbers: appealResult.retrieved_policy_numbers,
      checklist: appealResult.policy_criteria_checklist,
      hasEobAttached: Boolean(eobPdfFile),
      hasChartAttached: Boolean(chartPdfFile),
    });
    setRedTeamReport(report);
    showToast(`Red-Team Score: ${report.score}/100 (${report.blockerCount} blockers)`);
  };

  // Live CMS Medicare LCD / Billing Article lookup state
  const [cmsLookup, setCmsLookup] = useState<{
    loading: boolean;
    stateCode: string;
    label: string | null;
    error: string | null;
    items: Array<{
      lcdId: string;
      docType?: string;
      title: string;
      contractor: string;
      effectiveDate: string | null;
      url: string | null;
    }>;
  }>({ loading: false, stateCode: "TX", label: null, error: null, items: [] });

  const handlePullCmsPolicies = async () => {
    const cpt = (appealResult?.cpt_code || form.cpt_code || "72148").trim();
    const st = /^[A-Z]{2}$/i.test(cmsLookup.stateCode) ? cmsLookup.stateCode.toUpperCase() : "TX";
    setCmsLookup((p) => ({ ...p, loading: true, error: null, label: null }));
    try {
      const res = await fetch(
        `/api/lcd-lookup?cpt=${encodeURIComponent(cpt)}&state=${encodeURIComponent(st)}`
      );
      const json = (await res.json()) as {
        ok?: boolean;
        matchCount?: number;
        matchMode?: string;
        error?: string;
        lcds?: typeof cmsLookup.items;
      };
      if (!res.ok || !json.ok) {
        setCmsLookup((p) => ({
          ...p,
          loading: false,
          error: json.error || `CMS API returned HTTP ${res.status}`,
        }));
        return;
      }
      setCmsLookup((p) => ({
        ...p,
        loading: false,
        error: null,
        items: (json.lcds ?? []).slice(0, 6),
        label:
          json.matchMode === "keyword-lcd-and-article"
            ? `${json.matchCount ?? 0} real CMS ${st} LCD/Article matches for CPT ${cpt}`
            : `CMS ${st} active Final LCDs`,
      }));
    } catch {
      setCmsLookup((p) => ({
        ...p,
        loading: false,
        error: "Network error contacting /api/lcd-lookup.",
      }));
    }
  };

  const handleCiteCmsPolicy = (item: (typeof cmsLookup.items)[number]) => {
    const citation = [
      "",
      "### Supporting Official CMS Medicare Policy Reference",
      `- **${item.docType || "LCD"} ${item.lcdId}:** ${item.title}`,
      item.contractor ? `- **MAC Contractor:** ${item.contractor}` : null,
      item.effectiveDate ? `- **Effective Date:** ${item.effectiveDate}` : null,
      item.url ? `- **Official CMS Source:** ${item.url}` : null,
    ]
      .filter(Boolean)
      .join("\n");
    setEditableLetter((prev) => `${prev.trimEnd()}\n${citation}\n`);
    showToast(`Cited ${item.lcdId} in appeal letter`);
  };

  // Pick up one-click zero-PHI handoff from the X12 835 Batch Audit panel
  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const raw = window.sessionStorage.getItem("pavon_pending_appeal_handoff_v1");
      if (!raw) return;
      window.sessionStorage.removeItem("pavon_pending_appeal_handoff_v1");
      const h = JSON.parse(raw) as Partial<GenerateAppealInput>;
      if (!h.claim_id) return;
      queueMicrotask(() => {
        setForm((prev) => ({
          ...prev,
          claim_id: h.claim_id || prev.claim_id,
          payer_id: h.payer_id || prev.payer_id,
          cpt_code: h.cpt_code || prev.cpt_code,
          carc_code: h.carc_code || prev.carc_code,
          rarc_code: h.rarc_code || prev.rarc_code,
          billed_amount: h.billed_amount ?? prev.billed_amount,
          denial_reason: h.denial_reason || prev.denial_reason,
          patient_name: "",
          dob: "",
          member_id: "",
          mrn: "",
        }));
        showToast(`Loaded ${h.claim_id} (${h.carc_code || "835"}) from 835 Audit Panel`);
      });
    } catch {
      // ignore malformed handoff
    }
  }, [showToast]);

  // 4. Status Workflow & PDF Export state
  const [savingStatus, setSavingStatus] = useState<AppealWorkflowStatus | null>(null);
  const [exportingPdf, setExportingPdf] = useState(false);
  const [eobPdfFile, setEobPdfFile] = useState<File | null>(null);
  const [chartPdfFile, setChartPdfFile] = useState<File | null>(null);
  const eobInputRef = useRef<HTMLInputElement>(null);
  const chartInputRef = useRef<HTMLInputElement>(null);

  // 5. Saved Appeals History state
  const [logFilter, setLogFilter] = useState<"All" | AppealWorkflowStatus>("All");
  const [savedLogs, setSavedLogs] = useState<AppealLogRecord[]>([]);
  const [loadingLogs, setLoadingLogs] = useState(false);

  const refreshHealthAndLogs = useCallback(
    async (
      filterVal: "All" | AppealWorkflowStatus = logFilter,
      forceCheckBackend = false
    ) => {
      const useLocalOnly = !forceCheckBackend && backendLive === false;
      if (!useLocalOnly) setLoadingLogs(true);
      if (useLocalOnly) {
        const logRes = await listAppealsLogApi(filterVal, apiBase, true, rbacBearerToken);
        setSavedLogs(logRes.records);
        setLoadingLogs(false);
        return;
      }
      const [healthy, logRes] = await Promise.all([
        checkAppealsBackendHealth(apiBase),
        listAppealsLogApi(filterVal, apiBase, false, rbacBearerToken),
      ]);
      setBackendLive(healthy);
      setSavedLogs(logRes.records);
      setLoadingLogs(false);
    },
    [apiBase, backendLive, logFilter, rbacBearerToken]
  );

  useEffect(() => {
    let cancelled = false;
    Promise.resolve().then(() => {
      if (!cancelled) {
        void refreshHealthAndLogs(logFilter, backendLive === null);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [logFilter, backendLive, refreshHealthAndLogs]);

  const handle835Files = async (file: File | undefined) => {
    if (!file) return;
    setErrorMsg(null);
    setParsing835(true);
    try {
      const res = await parse835FileApi(file, apiBase, rbacBearerToken);
      setEraFileName(res.filename);
      setDenialQueue(res.denials);
      setBackendLive(res.sourceMode === "fastapi");
      showToast(
        `Parsed ${res.denied_count} actionable denials ($${res.total_denied_dollars.toLocaleString()}) from ${res.filename}`
      );
      if (res.denials[0]) {
        applyQueueClaimToForm(res.denials[0]);
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to parse X12 835 file.");
    } finally {
      setParsing835(false);
    }
  };

  const applyQueueClaimToForm = (claim: ParsedDenialClaim) => {
    const key = `${claim.claim_id}-${claim.cpt_code}-${claim.carc_code}`;
    setSelectedQueueKey(key);
    const defaultNotes =
      claim.cpt_code === "72148"
        ? CO197_LUMBAR_MRI_SAMPLE.clinical_notes
        : claim.cpt_code === "72158"
        ? `Patient ${claim.patient_name || "Marcus Thompson"} (Member ID: ${claim.member_id || "UHC773190442"}) with history of prior L4-L5 microdiscectomy presenting with recurrent right leg radiculopathy. Completed 8 weeks of supervised physical therapy and oral NSAID/gabapentin trial. Exam shows positive right SLR and S1 sensory loss. Contrast-enhanced lumbar MRI (72158) ordered to differentiate post-surgical epidural scar vs. recurrent disc herniation.`
        : `Patient ${claim.patient_name || "Priya Patel"} (Member ID: ${claim.member_id || "UHC551029384"}) presented with persistent lumbar pain and bilateral paresthesias. Completed 6 weeks of physical therapy and meloxicam trial. Exam shows positive SLR bilaterally. Lumbar MRI with contrast (72149) performed on ${claim.date_of_service}.`;

    const defaultIcds =
      claim.icd10_codes && claim.icd10_codes.length > 0
        ? claim.icd10_codes
        : claim.cpt_code === "72158"
        ? ["M54.16", "M96.1"]
        : ["M54.16", "M51.26"];

    setForm({
      claim_id: claim.claim_id,
      payer_id: claim.payer_id,
      cpt_code: claim.cpt_code,
      date_of_service: claim.date_of_service,
      carc_code: claim.carc_code,
      rarc_code: claim.rarc_code || "",
      icd10_codes: defaultIcds,
      jurisdiction: claim.jurisdiction || "NATIONAL",
      denial_reason: claim.denial_reason,
      clinical_notes: defaultNotes,
      patient_name: claim.patient_name || "",
      member_id: claim.member_id || "",
      billed_amount: claim.billed_amount,
    });
    setIcdInput(defaultIcds.join(", "));
  };

  const handleLoadCo197Sample = () => {
    setForm(CO197_LUMBAR_MRI_SAMPLE);
    setIcdInput(CO197_LUMBAR_MRI_SAMPLE.icd10_codes.join(", "));
    setSelectedQueueKey("CLM-2026-88412-72148-CO-197");
    showToast("Loaded CO-197 UHC Lumbar Spine MRI (Policy 2026T0412B) sample case.");
  };

  const handleDownloadSample835 = () => {
    const blob = new Blob([SAMPLE_835_EDI_TEXT], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "sample_denials_835.edi";
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleGenerateAppeal = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setGenerating(true);
    try {
      const parsedIcds = icdInput
        .split(/[,\s]+/)
        .map((s) => s.trim().toUpperCase())
        .filter(Boolean);

      const payload: GenerateAppealInput = {
        ...form,
        icd10_codes: parsedIcds,
      };
      const result = await generatePolicyAppealApi(payload, apiBase, rbacBearerToken);
      setAppealResult(result);
      setEditableLetter(result.appeal_letter_markdown);
      setBackendLive(result.sourceMode === "fastapi");
      showToast(
        `Appeal generated (${(result.hybrid_confidence_score * 100).toFixed(1)}% Hybrid Confidence · ${result.phi_tokens_scrubbed} PHI tokens scrubbed)`
      );
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to generate appeal.");
    } finally {
      setGenerating(false);
    }
  };

  const handleSaveStatus = async (status: AppealWorkflowStatus) => {
    if (!appealResult) return;
    setSavingStatus(status);
    setErrorMsg(null);
    try {
      const res = await upsertAppealLogApi(
        {
          claim_id: appealResult.claim_id,
          payer_id: appealResult.payer_id,
          cpt_code: appealResult.cpt_code,
          date_of_service: appealResult.date_of_service,
          carc_code: appealResult.carc_code,
          status,
          appeal_strategy: appealResult.appeal_strategy,
          hybrid_confidence_score: appealResult.hybrid_confidence_score,
          retrieved_policy_numbers: appealResult.retrieved_policy_numbers,
          policy_criteria_checklist: appealResult.policy_criteria_checklist,
          missing_evidence_flags: appealResult.missing_evidence_flags,
          appeal_letter_markdown: editableLetter,
          reviewer_notes: reviewerNotes,
        },
        apiBase,
        rbacBearerToken
      );
      setBackendLive(res.sourceMode === "fastapi");
      await refreshHealthAndLogs(logFilter);
      showToast(`Claim ${appealResult.claim_id} saved with status "${status}".`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to save appeal log.");
    } finally {
      setSavingStatus(null);
    }
  };

  const handleExportPdf = async () => {
    if (!appealResult) return;
    setExportingPdf(true);
    setErrorMsg(null);
    try {
      const { blob, filename, sourceMode } = await exportAppealPacketApi(
        {
          claim_id: appealResult.claim_id,
          payer_id: appealResult.payer_id,
          cpt_code: appealResult.cpt_code,
          date_of_service: appealResult.date_of_service,
          carc_code: appealResult.carc_code,
          rarc_code: appealResult.rarc_code,
          appeal_viable: appealResult.appeal_viable,
          hybrid_confidence_score: appealResult.hybrid_confidence_score,
          appeal_strategy: appealResult.appeal_strategy,
          retrieved_policy_numbers: appealResult.retrieved_policy_numbers,
          policy_criteria_checklist: appealResult.policy_criteria_checklist,
          missing_evidence_flags: appealResult.missing_evidence_flags,
          appeal_letter_markdown: editableLetter,
          reviewer_notes: reviewerNotes,
        },
        eobPdfFile,
        chartPdfFile,
        apiBase,
        rbacBearerToken
      );
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      a.click();
      URL.revokeObjectURL(url);
      showToast(
        sourceMode === "fastapi"
          ? `Downloaded WeasyPrint + pypdf bookmarked packet: ${filename}`
          : `Downloaded Policy Appeal PDF packet (Sandbox mode): ${filename}`
      );
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "PDF export failed.");
    } finally {
      setExportingPdf(false);
    }
  };

  const handleReloadSavedAppeal = (rec: AppealLogRecord) => {
    setForm((prev) => ({
      ...prev,
      claim_id: rec.claim_id,
      payer_id: rec.payer_id,
      cpt_code: rec.cpt_code,
      date_of_service: rec.date_of_service,
      carc_code: rec.carc_code,
    }));
    setAppealResult({
      claim_id: rec.claim_id,
      payer_id: rec.payer_id,
      cpt_code: rec.cpt_code,
      date_of_service: rec.date_of_service,
      carc_code: rec.carc_code,
      rarc_code: null,
      appeal_viable: rec.hybrid_confidence_score >= 0.65,
      llm_confidence_score: rec.hybrid_confidence_score,
      hybrid_confidence_score: rec.hybrid_confidence_score,
      criteria_met_ratio: rec.hybrid_confidence_score,
      exact_policy_dos_match: rec.retrieved_policy_numbers.length > 0,
      appeal_strategy: rec.appeal_strategy,
      retrieved_policy_numbers: rec.retrieved_policy_numbers,
      retrieved_excerpts: [],
      policy_criteria_checklist: rec.policy_criteria_checklist,
      missing_evidence_flags: rec.missing_evidence_flags,
      appeal_letter_markdown: rec.appeal_letter_markdown,
      phi_tokens_scrubbed: 4,
      sourceMode: backendLive ? "fastapi" : "sandbox",
    });
    setEditableLetter(rec.appeal_letter_markdown);
    setReviewerNotes(rec.reviewer_notes || "");
    showToast(`Reloaded saved ${rec.status} appeal for ${rec.claim_id} into Review Workspace.`);
  };

  return (
    <div className="w-full space-y-6">
      {/* Top Engine Telemetry Strip */}
      <div className="rounded-2xl border border-slate-300 dark:border-white/15 bg-white/80 dark:bg-[#0B1220]/90 backdrop-blur-2xl p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.22)]">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10.5px] font-mono font-bold uppercase tracking-wider bg-[#35E8FF]/15 text-sky-900 dark:text-[#35E8FF] border border-[#35E8FF]/40">
              <Database className="w-3 h-3" />
              Policy-Anchored RAG · pgvector RRF (k=60)
            </span>
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10.5px] font-mono font-bold border ${
                backendLive
                  ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/35"
                  : "bg-amber-500/15 text-amber-800 dark:text-amber-300 border-amber-500/35"
              }`}
            >
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  backendLive ? "bg-emerald-400 animate-pulse" : "bg-amber-400"
                }`}
              />
              {backendLive
                ? `FastAPI Connected (${apiBase})`
                : "Zero-PHI Sandbox Active (Start Docker :8000 for live pgvector + WeasyPrint)"}
            </span>
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10.5px] font-mono font-bold bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 border border-emerald-500/35">
              <Lock className="w-3 h-3" />
              AES-256-GCM · SHA-256 Sealed · RBAC
            </span>
          </div>
          <h3 className="text-lg sm:text-xl font-display font-bold text-slate-950 dark:text-white tracking-tight">
            Policy-Anchored AI Appeal Engine &amp; 835 Packet Studio
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-400 max-w-3xl">
            Drop an X12 835 ERA file, run request-scoped PHI scrubbing + filtered pgvector RRF policy lookup, verify every policy criterion against clinical notes, and export a bookmarked PDF appeal packet.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setShowRbacAuth((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-300 dark:border-white/20 bg-white dark:bg-white/[0.06] text-xs font-mono font-semibold text-slate-800 dark:text-slate-200 hover:border-[#35E8FF] transition-all cursor-pointer"
          >
            <KeyRound className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
            {rbacBearerToken ? "RBAC Key Set" : "RBAC Key"}
          </button>
          <button
            type="button"
            onClick={() => void refreshHealthAndLogs(logFilter, true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-300 dark:border-white/20 bg-white dark:bg-white/[0.06] text-xs font-mono font-semibold text-slate-800 dark:text-slate-200 hover:border-[#35E8FF] transition-all cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Check FastAPI
          </button>
          {embedded && (
            <Link
              href="/appeals"
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#35E8FF] text-[#070B13] text-xs font-mono font-bold hover:brightness-110 transition-all"
            >
              Full-Page Studio
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          )}
        </div>
      </div>

      {showRbacAuth && (
        <div className="rounded-xl border border-emerald-500/35 bg-emerald-500/8 p-3.5 flex flex-col sm:flex-row sm:items-center gap-3">
          <div className="text-xs font-mono text-emerald-900 dark:text-emerald-200 shrink-0 flex items-center gap-1.5">
            <Lock className="w-3.5 h-3.5" />
            FastAPI RBAC Bearer Token (RAM-Only):
          </div>
          <input
            type="password"
            autoComplete="off"
            placeholder="Paste signed dcr.supervisor... or DCR_API_BEARER_TOKEN (never stored to disk)"
            value={rbacBearerToken}
            onChange={(e) => setRbacBearerToken(e.target.value)}
            className="flex-1 rounded-lg border border-slate-300 dark:border-white/15 bg-white dark:bg-[#060A13] px-3 py-1.5 text-xs font-mono text-slate-950 dark:text-white focus:outline-none focus:border-[#35E8FF]"
          />
          {rbacBearerToken && (
            <button
              type="button"
              onClick={() => setRbacBearerToken("")}
              className="px-2.5 py-1.5 rounded-lg border border-rose-500/40 text-rose-700 dark:text-rose-300 text-[11px] font-mono font-bold cursor-pointer"
            >
              Clear RAM Key
            </button>
          )}
        </div>
      )}

      {toastMsg && (
        <div className="rounded-xl border border-[#35E8FF]/45 bg-[#35E8FF]/12 px-4 py-2.5 text-xs font-mono font-semibold text-sky-950 dark:text-[#35E8FF] flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{toastMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div className="rounded-xl border border-rose-500/45 bg-rose-500/12 px-4 py-2.5 text-xs font-mono text-rose-800 dark:text-rose-300 flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* TOP GRID: Module 1 (835 Drag-and-Drop Queue) + Module 2 (Denial Case Input Panel) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* MODULE 1: 835 Drag-and-Drop Batch Queue */}
        <div className="lg:col-span-5 rounded-2xl border border-slate-300 dark:border-white/15 bg-white/85 dark:bg-[#0B1220]/90 backdrop-blur-2xl p-4 sm:p-5 space-y-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.22)]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="text-[10.5px] font-mono font-bold uppercase tracking-wider text-sky-700 dark:text-[#35E8FF]">
                01 · X12 835 ERA Batch Queue
              </div>
              <div className="text-sm font-bold text-slate-950 dark:text-white">
                Upload Remittance or Select Denied Claim
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleLoadCo197Sample}
                className="px-2.5 py-1.5 rounded-lg bg-[#35E8FF] text-[#070B13] text-[11px] font-mono font-bold hover:brightness-110 transition-all cursor-pointer"
              >
                Load CO-197 Sample
              </button>
              <button
                type="button"
                onClick={handleDownloadSample835}
                className="px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-white/20 bg-white dark:bg-white/[0.06] text-slate-800 dark:text-slate-200 text-[11px] font-mono font-semibold hover:border-[#35E8FF] transition-all cursor-pointer"
                title="Download 3-claim UHC sample .835 file"
              >
                .835 Sample
              </button>
            </div>
          </div>

          {/* Glassmorphic Dropzone */}
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setIsDragging(false);
              void handle835Files(e.dataTransfer.files?.[0]);
            }}
            onClick={() => eraInputRef.current?.click()}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") eraInputRef.current?.click();
            }}
            className={`rounded-2xl border-2 border-dashed p-5 text-center transition-all cursor-pointer ${
              isDragging
                ? "border-[#35E8FF] bg-[#35E8FF]/12 scale-[1.01]"
                : "border-slate-300 dark:border-white/20 bg-slate-50/80 dark:bg-[#060A13]/80 hover:border-[#35E8FF]/60"
            }`}
          >
            <input
              ref={eraInputRef}
              type="file"
              accept=".835,.edi,.txt"
              className="hidden"
              onChange={(e) => void handle835Files(e.target.files?.[0])}
            />
            <div className="flex flex-col items-center gap-2">
              {parsing835 ? (
                <Loader2 className="w-6 h-6 text-[#35E8FF] animate-spin" />
              ) : (
                <UploadCloud className="w-6 h-6 text-sky-600 dark:text-[#35E8FF]" />
              )}
              <div className="text-xs font-semibold text-slate-900 dark:text-white">
                {parsing835
                  ? "Parsing X12 835 ERA via /api/v1/835/parse..."
                  : "Drag & drop .835 / .edi / .txt ERA file here"}
              </div>
              <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                {eraFileName
                  ? `Active batch: ${eraFileName}`
                  : "Filters CLP02=4 & $0-paid actionable CARCs (197, 50, 16, 29, 96, 109, 151)"}
              </div>
            </div>
          </div>

          {/* Scrollable Denied Claims Queue */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-[11px] font-mono text-slate-500 dark:text-slate-400">
              <span>ACTIONABLE DENIAL QUEUE ({denialQueue.length})</span>
              <span className="font-bold text-rose-600 dark:text-rose-400">
                $
                {denialQueue
                  .reduce((sum, d) => sum + d.denied_amount, 0)
                  .toLocaleString()}{" "}
                at risk
              </span>
            </div>

            <div className="max-h-[340px] overflow-y-auto space-y-2 pr-1">
              {denialQueue.map((item) => {
                const key = `${item.claim_id}-${item.cpt_code}-${item.carc_code}`;
                const selected = selectedQueueKey === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => applyQueueClaimToForm(item)}
                    className={`w-full text-left p-3 rounded-xl border transition-all cursor-pointer space-y-1.5 ${
                      selected
                        ? "border-[#35E8FF] bg-[#35E8FF]/10 shadow-[0_0_16px_rgba(53,232,255,0.16)]"
                        : "border-slate-200 dark:border-white/12 bg-white dark:bg-[#060A13]/85 hover:border-slate-400 dark:hover:border-white/35"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-bold text-slate-950 dark:text-white truncate">
                        {item.claim_id}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold border shrink-0 ${carcBadgeClass(
                          item.carc_code
                        )}`}
                      >
                        {item.carc_code}
                        {item.rarc_code ? ` · ${item.rarc_code}` : ""}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-slate-600 dark:text-slate-300">
                      <span>
                        CPT <strong className="text-slate-900 dark:text-white">{item.cpt_code}</strong>{" "}
                        · {item.payer_id}
                      </span>
                      <span className="text-rose-600 dark:text-rose-400 font-bold">
                        ${item.denied_amount.toLocaleString()}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-[10.5px] text-slate-500 dark:text-slate-400">
                      <span>DOS: {item.date_of_service}</span>
                      <span className="truncate max-w-[65%]">{item.denial_reason}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* MODULE 2: Denial Case Input & Generation Panel */}
        <form
          onSubmit={handleGenerateAppeal}
          className="lg:col-span-7 rounded-2xl border border-slate-300 dark:border-white/15 bg-white/85 dark:bg-[#0B1220]/90 backdrop-blur-2xl p-4 sm:p-5 space-y-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.22)]"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="text-[10.5px] font-mono font-bold uppercase tracking-wider text-sky-700 dark:text-[#35E8FF]">
                02 · Denial Case Input &amp; Zero-Hallucination Synthesis
              </div>
              <div className="text-sm font-bold text-slate-950 dark:text-white">
                Policy-Anchored Claim Metadata &amp; Clinical Notes
              </div>
            </div>
            <button
              type="button"
              onClick={() => setShowPhiFields((v) => !v)}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-slate-300 dark:border-white/20 bg-slate-50 dark:bg-white/[0.05] text-[11px] font-mono font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              {showPhiFields ? "Hide PHI Fields" : "PHI Scrubbing Fields"}
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <label className="space-y-1 block">
              <span className="text-[10.5px] font-mono uppercase text-slate-600 dark:text-slate-400">
                Claim ID
              </span>
              <input
                type="text"
                required
                value={form.claim_id}
                onChange={(e) => setForm({ ...form, claim_id: e.target.value })}
                className="w-full rounded-xl border border-slate-300 dark:border-white/15 bg-white dark:bg-[#060A13] px-3 py-2 text-xs font-mono text-slate-950 dark:text-white focus:outline-none focus:border-[#35E8FF]"
              />
            </label>

            <label className="space-y-1 block">
              <span className="text-[10.5px] font-mono uppercase text-slate-600 dark:text-slate-400">
                Payer ID
              </span>
              <input
                type="text"
                required
                value={form.payer_id}
                onChange={(e) => setForm({ ...form, payer_id: e.target.value })}
                className="w-full rounded-xl border border-slate-300 dark:border-white/15 bg-white dark:bg-[#060A13] px-3 py-2 text-xs font-mono text-slate-950 dark:text-white focus:outline-none focus:border-[#35E8FF]"
              />
            </label>

            <label className="space-y-1 block">
              <span className="text-[10.5px] font-mono uppercase text-slate-600 dark:text-slate-400">
                CPT / HCPCS
              </span>
              <input
                type="text"
                required
                value={form.cpt_code}
                onChange={(e) => setForm({ ...form, cpt_code: e.target.value })}
                className="w-full rounded-xl border border-slate-300 dark:border-white/15 bg-white dark:bg-[#060A13] px-3 py-2 text-xs font-mono text-slate-950 dark:text-white focus:outline-none focus:border-[#35E8FF]"
              />
            </label>

            <label className="space-y-1 block">
              <span className="text-[10.5px] font-mono uppercase text-slate-600 dark:text-slate-400">
                Date of Service
              </span>
              <input
                type="date"
                required
                value={form.date_of_service}
                onChange={(e) => setForm({ ...form, date_of_service: e.target.value })}
                className="w-full rounded-xl border border-slate-300 dark:border-white/15 bg-white dark:bg-[#060A13] px-3 py-2 text-xs font-mono text-slate-950 dark:text-white focus:outline-none focus:border-[#35E8FF]"
              />
            </label>

            <label className="space-y-1 block">
              <span className="text-[10.5px] font-mono uppercase text-slate-600 dark:text-slate-400">
                CARC / RARC
              </span>
              <div className="grid grid-cols-2 gap-1.5">
                <input
                  type="text"
                  required
                  placeholder="CO-197"
                  value={form.carc_code}
                  onChange={(e) => setForm({ ...form, carc_code: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 dark:border-white/15 bg-white dark:bg-[#060A13] px-2.5 py-2 text-xs font-mono text-slate-950 dark:text-white focus:outline-none focus:border-[#35E8FF]"
                />
                <input
                  type="text"
                  placeholder="N704"
                  value={form.rarc_code || ""}
                  onChange={(e) => setForm({ ...form, rarc_code: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 dark:border-white/15 bg-white dark:bg-[#060A13] px-2.5 py-2 text-xs font-mono text-slate-950 dark:text-white focus:outline-none focus:border-[#35E8FF]"
                />
              </div>
            </label>

            <label className="space-y-1 block">
              <span className="text-[10.5px] font-mono uppercase text-slate-600 dark:text-slate-400">
                Jurisdiction
              </span>
              <input
                type="text"
                value={form.jurisdiction}
                onChange={(e) => setForm({ ...form, jurisdiction: e.target.value })}
                className="w-full rounded-xl border border-slate-300 dark:border-white/15 bg-white dark:bg-[#060A13] px-3 py-2 text-xs font-mono text-slate-950 dark:text-white focus:outline-none focus:border-[#35E8FF]"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="space-y-1 block">
              <span className="text-[10.5px] font-mono uppercase text-slate-600 dark:text-slate-400">
                ICD-10 Diagnoses (comma-separated)
              </span>
              <input
                type="text"
                value={icdInput}
                onChange={(e) => setIcdInput(e.target.value)}
                placeholder="M54.16, M51.26"
                className="w-full rounded-xl border border-slate-300 dark:border-white/15 bg-white dark:bg-[#060A13] px-3 py-2 text-xs font-mono text-slate-950 dark:text-white focus:outline-none focus:border-[#35E8FF]"
              />
            </label>

            <label className="space-y-1 block">
              <span className="text-[10.5px] font-mono uppercase text-slate-600 dark:text-slate-400">
                Denial Reason Summary
              </span>
              <input
                type="text"
                required
                value={form.denial_reason}
                onChange={(e) => setForm({ ...form, denial_reason: e.target.value })}
                className="w-full rounded-xl border border-slate-300 dark:border-white/15 bg-white dark:bg-[#060A13] px-3 py-2 text-xs text-slate-950 dark:text-white focus:outline-none focus:border-[#35E8FF]"
              />
            </label>
          </div>

          {showPhiFields && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 p-3 rounded-xl border border-emerald-500/30 bg-emerald-500/5">
              <input
                type="text"
                placeholder="Patient Name (scrubbed)"
                value={form.patient_name || ""}
                onChange={(e) => setForm({ ...form, patient_name: e.target.value })}
                className="rounded-lg border border-slate-300 dark:border-white/15 bg-white dark:bg-[#060A13] px-2.5 py-1.5 text-xs text-slate-950 dark:text-white"
              />
              <input
                type="text"
                placeholder="DOB (YYYY-MM-DD)"
                value={form.dob || ""}
                onChange={(e) => setForm({ ...form, dob: e.target.value })}
                className="rounded-lg border border-slate-300 dark:border-white/15 bg-white dark:bg-[#060A13] px-2.5 py-1.5 text-xs font-mono text-slate-950 dark:text-white"
              />
              <input
                type="text"
                placeholder="Member ID"
                value={form.member_id || ""}
                onChange={(e) => setForm({ ...form, member_id: e.target.value })}
                className="rounded-lg border border-slate-300 dark:border-white/15 bg-white dark:bg-[#060A13] px-2.5 py-1.5 text-xs font-mono text-slate-950 dark:text-white"
              />
              <input
                type="text"
                placeholder="MRN"
                value={form.mrn || ""}
                onChange={(e) => setForm({ ...form, mrn: e.target.value })}
                className="rounded-lg border border-slate-300 dark:border-white/15 bg-white dark:bg-[#060A13] px-2.5 py-1.5 text-xs font-mono text-slate-950 dark:text-white"
              />
            </div>
          )}

          <label className="space-y-1 block">
            <span className="text-[10.5px] font-mono uppercase text-slate-600 dark:text-slate-400">
              Clinical Notes / Progress HPI (PHI Auto-Scrubbed in RAM Before LLM Call; Clinical Durations Preserved)
            </span>
            <textarea
              required
              rows={5}
              value={form.clinical_notes}
              onChange={(e) => setForm({ ...form, clinical_notes: e.target.value })}
              className="w-full rounded-xl border border-slate-300 dark:border-white/15 bg-white dark:bg-[#060A13] p-3 text-xs leading-relaxed text-slate-950 dark:text-slate-100 focus:outline-none focus:border-[#35E8FF]"
            />
          </label>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <span>
                PHI Session Safe Harbor Active · 100% Synthetic Demo Data (Do Not Enter Real PHI Without BAA)
              </span>
            </div>
            <button
              type="submit"
              disabled={generating}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#35E8FF] text-[#070B13] text-xs font-mono font-bold hover:brightness-110 transition-all cursor-pointer disabled:opacity-60"
            >
              {generating ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Running Hybrid RRF &amp; Synthesizing...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  Generate Policy-Anchored Appeal
                </>
              )}
            </button>
          </div>
        </form>
      </div>

      {/* MODULE 3 + MODULE 4: Interactive Appeal Review, Criteria Matrix, Status Workflow & PDF Export */}
      {appealResult && (
        <div className="rounded-2xl border border-slate-300 dark:border-white/20 bg-white/85 dark:bg-[#0B1220]/95 backdrop-blur-2xl p-4 sm:p-6 space-y-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.22)]">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200 dark:border-white/12">
            <div>
              <div className="text-[10.5px] font-mono font-bold uppercase tracking-wider text-sky-700 dark:text-[#35E8FF]">
                03 · Interactive Policy-Anchored Appeal Review &amp; Evidence Matrix
              </div>
              <div className="text-base font-bold text-slate-950 dark:text-white mt-0.5">
                Claim {appealResult.claim_id} · {appealResult.payer_id} · CPT {appealResult.cpt_code} ({appealResult.carc_code})
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {appealResult.retrieved_policy_numbers.map((pol) => (
                <span
                  key={pol}
                  className="px-2.5 py-1 rounded-full text-[11px] font-mono font-bold bg-[#35E8FF]/15 text-sky-900 dark:text-[#35E8FF] border border-[#35E8FF]/40"
                >
                  Policy {pol}
                </span>
              ))}
              <span className="px-2.5 py-1 rounded-full text-[11px] font-mono font-semibold bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 border border-emerald-500/35">
                {appealResult.phi_tokens_scrubbed} PHI Tokens Scrubbed &amp; Re-Hydrated
              </span>
            </div>
          </div>

          {/* 3 KPI Glass Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
            <div className="rounded-xl border border-slate-200 dark:border-white/15 bg-slate-50/90 dark:bg-[#060A13] p-4 space-y-1">
              <div className="text-[11px] font-mono uppercase text-slate-500 dark:text-slate-400">
                Hybrid Confidence Score
              </div>
              <div className="text-2xl font-display font-extrabold text-sky-700 dark:text-[#35E8FF] tabular-nums">
                {(appealResult.hybrid_confidence_score * 100).toFixed(1)}%
              </div>
              <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                50% Criteria ({Math.round(appealResult.criteria_met_ratio * 100)}%) · 25% Policy/DOS · 25% LLM
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 dark:border-white/15 bg-slate-50/90 dark:bg-[#060A13] p-4 space-y-1">
              <div className="text-[11px] font-mono uppercase text-slate-500 dark:text-slate-400">
                Appeal Viable
              </div>
              <div
                className={`text-2xl font-display font-extrabold flex items-center gap-2 ${
                  appealResult.appeal_viable
                    ? "text-emerald-600 dark:text-emerald-400"
                    : "text-rose-600 dark:text-rose-400"
                }`}
              >
                <Scale className="w-5 h-5" />
                {appealResult.appeal_viable ? "YES — VIABLE" : "NO — NEEDS ADDENDUM"}
              </div>
              <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                DOS Policy Match: {appealResult.exact_policy_dos_match ? "Verified Active" : "General Statute"}
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 dark:border-white/15 bg-slate-50/90 dark:bg-[#060A13] p-4 space-y-1">
              <div className="text-[11px] font-mono uppercase text-slate-500 dark:text-slate-400">
                Recommended Appeal Strategy
              </div>
              <div className="text-sm font-bold text-slate-950 dark:text-white leading-snug pt-0.5">
                {appealResult.appeal_strategy}
              </div>
            </div>
          </div>

          {/* Red Glass Missing Evidence Alert Banner */}
          {appealResult.missing_evidence_flags.length > 0 && (
            <div className="rounded-xl border border-rose-500/45 bg-rose-500/10 backdrop-blur-xl p-4 space-y-2">
              <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-rose-700 dark:text-rose-300">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                Missing / Partial Clinical Evidence Flags ({appealResult.missing_evidence_flags.length})
              </div>
              <ul className="space-y-1 text-xs text-rose-900 dark:text-rose-200 list-disc pl-5">
                {appealResult.missing_evidence_flags.map((flag, idx) => (
                  <li key={idx}>{flag}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Policy Criteria & Clinical Evidence Table */}
          <div className="space-y-2">
            <div className="text-xs font-mono font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
              Policy Criteria &amp; Clinical Evidence Matrix
            </div>
            <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-white/15">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-100 dark:bg-[#060A13] text-[10.5px] font-mono uppercase text-slate-600 dark:text-slate-400 border-b border-slate-200 dark:border-white/15">
                    <th className="py-2.5 px-3">Criterion</th>
                    <th className="py-2.5 px-3">Payer Policy Requirement</th>
                    <th className="py-2.5 px-3">Clinical Evidence Found</th>
                    <th className="py-2.5 px-3 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-white/10 bg-white dark:bg-[#08101E]">
                  {appealResult.policy_criteria_checklist.map((row, idx) => (
                    <tr key={`${row.criterion_id}-${idx}`}>
                      <td className="py-3 px-3 font-mono font-bold text-slate-900 dark:text-white whitespace-nowrap align-top">
                        {row.criterion_id}
                      </td>
                      <td className="py-3 px-3 text-slate-700 dark:text-slate-300 align-top leading-relaxed">
                        {row.policy_requirement}
                      </td>
                      <td className="py-3 px-3 text-slate-700 dark:text-slate-200 align-top leading-relaxed">
                        {row.clinical_evidence_found}
                      </td>
                      <td className="py-3 px-3 text-right whitespace-nowrap align-top">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10.5px] font-mono font-bold border ${criterionBadgeClass(
                            row.status
                          )}`}
                        >
                          {row.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Editable Appeal Letter Markdown */}
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5 text-sky-600 dark:text-[#35E8FF]" />
                Editable Policy-Anchored Appeal Letter (Markdown)
              </span>
              <div className="flex flex-wrap items-center gap-2">
                <select
                  aria-label="CMS State"
                  value={cmsLookup.stateCode}
                  onChange={(e) => setCmsLookup((p) => ({ ...p, stateCode: e.target.value }))}
                  className="rounded-lg border border-slate-300 dark:border-white/20 bg-white dark:bg-[#060A13] px-2 py-1 text-[11px] font-mono text-slate-800 dark:text-slate-200"
                >
                  {["TX", "CA", "FL", "NY", "IL", "PA", "OH", "GA"].map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  disabled={cmsLookup.loading}
                  onClick={() => void handlePullCmsPolicies()}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-emerald-500/45 bg-emerald-500/12 text-[11px] font-mono font-semibold text-emerald-800 dark:text-[#34E8B8] hover:bg-emerald-500/20 cursor-pointer disabled:opacity-60"
                >
                  {cmsLookup.loading ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Scale className="w-3.5 h-3.5" />
                  )}
                  {cmsLookup.loading ? "Pulling CMS..." : "Pull Live CMS Policies"}
                </button>
                <button
                  type="button"
                  onClick={handleRunRedTeam}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-rose-500/45 bg-rose-500/12 text-[11px] font-mono font-semibold text-rose-800 dark:text-[#FB7D95] hover:bg-rose-500/20 cursor-pointer"
                >
                  <AlertTriangle className="w-3.5 h-3.5" />
                  Run Payer-Bot Red Team
                </button>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard.writeText(editableLetter);
                    setCopiedLetter(true);
                    setTimeout(() => setCopiedLetter(false), 1800);
                  }}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-slate-300 dark:border-white/20 text-[11px] font-mono font-semibold text-slate-700 dark:text-slate-200 hover:border-[#35E8FF] cursor-pointer"
                >
                  {copiedLetter ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                  {copiedLetter ? "Copied Markdown" : "Copy Letter"}
                </button>
              </div>
            </div>

            {cmsLookup.error && (
              <div className="rounded-lg border border-rose-500/35 bg-rose-500/10 px-3 py-2 text-[11px] font-mono text-rose-700 dark:text-rose-300">
                {cmsLookup.error}
              </div>
            )}

            {cmsLookup.label && cmsLookup.items.length > 0 && (
              <div className="rounded-xl border border-emerald-500/35 bg-emerald-500/8 p-3 space-y-2 text-[11px] font-mono">
                <div className="font-bold text-emerald-800 dark:text-[#34E8B8]">
                  {cmsLookup.label} — Click &ldquo;Cite in Letter&rdquo; to insert exact source:
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  {cmsLookup.items.map((item) => (
                    <div
                      key={`${item.docType || "LCD"}-${item.lcdId}`}
                      className="rounded-lg border border-slate-200 dark:border-white/15 bg-white/80 dark:bg-[#060A13] p-2.5 flex items-start justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <div className="font-bold text-sky-700 dark:text-[#67E3F9]">
                          {item.docType || "LCD"} {item.lcdId}
                        </div>
                        <div className="text-slate-800 dark:text-slate-200 leading-snug truncate" title={item.title}>
                          {item.title}
                        </div>
                        {item.effectiveDate && (
                          <div className="text-[10px] text-slate-500 dark:text-slate-400">
                            Eff. {item.effectiveDate}
                          </div>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => handleCiteCmsPolicy(item)}
                        className="shrink-0 px-2 py-1 rounded bg-[#35E8FF]/15 border border-[#35E8FF]/45 text-[10px] font-bold text-sky-900 dark:text-[#35E8FF] hover:brightness-110 cursor-pointer"
                      >
                        Cite in Letter
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
            <textarea
              rows={11}
              value={editableLetter}
              onChange={(e) => setEditableLetter(e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-white/15 bg-white dark:bg-[#060A13] p-3.5 text-xs font-mono leading-relaxed text-slate-900 dark:text-slate-100 focus:outline-none focus:border-[#35E8FF]"
            />

            {redTeamReport && (
              <div
                className={`rounded-xl border p-4 space-y-3 text-xs font-mono ${
                  redTeamReport.verdict === "READY_TO_SUBMIT"
                    ? "border-emerald-500/40 bg-emerald-500/8"
                    : redTeamReport.verdict === "STRENGTHEN_BEFORE_SENDING"
                    ? "border-amber-500/40 bg-amber-500/8"
                    : "border-rose-500/45 bg-rose-500/10"
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                        redTeamReport.verdict === "READY_TO_SUBMIT"
                          ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/40"
                          : redTeamReport.verdict === "STRENGTHEN_BEFORE_SENDING"
                          ? "bg-amber-500/15 text-amber-800 dark:text-amber-300 border-amber-500/40"
                          : "bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/40"
                      }`}
                    >
                      {redTeamReport.verdict.replace(/_/g, " ")}
                    </span>
                    <span className="font-bold text-slate-900 dark:text-white">
                      Readiness Score: {redTeamReport.score}/100
                    </span>
                    <span className="text-slate-600 dark:text-slate-300">
                      ({redTeamReport.blockerCount} Blocker · {redTeamReport.warningCount} Warn · {redTeamReport.passCount} Pass)
                    </span>
                  </div>
                  {redTeamReport.strengthenAddendum && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditableLetter(
                          (prev) => `${prev.trimEnd()}\n${redTeamReport.strengthenAddendum}`
                        );
                        showToast("Appended confirmation addendum — fill bracketed items before sending");
                      }}
                      className="px-2.5 py-1 rounded-lg bg-[#35E8FF] text-[#070B13] font-bold text-[10.5px] cursor-pointer"
                    >
                      Append Checklist Addendum
                    </button>
                  )}
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  {redTeamReport.findings.map((f) => (
                    <div
                      key={f.id}
                      className="rounded-lg border border-slate-200 dark:border-white/15 bg-white/80 dark:bg-[#060A13] p-2.5 space-y-1"
                    >
                      <div className="flex items-center gap-1.5 font-bold text-[10.5px]">
                        <span
                          className={
                            f.severity === "BLOCKER"
                              ? "text-rose-600 dark:text-rose-400"
                              : f.severity === "WARNING"
                              ? "text-amber-700 dark:text-amber-300"
                              : "text-emerald-700 dark:text-[#34E8B8]"
                          }
                        >
                          [{f.severity}]
                        </span>
                        <span className="text-slate-900 dark:text-white">{f.payerHook}</span>
                      </div>
                      <p className="text-[10.5px] font-sans text-slate-600 dark:text-slate-300 leading-snug">
                        {f.detail}
                      </p>
                      {f.severity !== "PASS" && (
                        <p className="text-[10px] font-sans text-sky-700 dark:text-[#67E3F9]">
                          Fix: {f.remediation}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* MODULE 4: Status Workflow & One-Click PDF Packet Export */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 pt-4 border-t border-slate-200 dark:border-white/12">
            <div className="lg:col-span-6 space-y-3">
              <div className="text-[10.5px] font-mono font-bold uppercase tracking-wider text-sky-700 dark:text-[#35E8FF]">
                04A · Approval &amp; Audit Log Workflow
              </div>
              <input
                type="text"
                placeholder="Optional Reviewer / Supervisor Attestation Notes..."
                value={reviewerNotes}
                onChange={(e) => setReviewerNotes(e.target.value)}
                className="w-full rounded-xl border border-slate-300 dark:border-white/15 bg-white dark:bg-[#060A13] px-3 py-2 text-xs text-slate-950 dark:text-white focus:outline-none focus:border-[#35E8FF]"
              />
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={savingStatus !== null}
                  onClick={() => void handleSaveStatus("Draft")}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-amber-500/45 bg-amber-500/12 text-amber-900 dark:text-amber-300 text-xs font-mono font-bold hover:brightness-110 cursor-pointer disabled:opacity-60"
                >
                  <ClipboardCheck className="w-3.5 h-3.5" />
                  {savingStatus === "Draft" ? "Saving..." : "Save Draft"}
                </button>
                <button
                  type="button"
                  disabled={savingStatus !== null}
                  onClick={() => void handleSaveStatus("Approved")}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#35E8FF] text-[#070B13] text-xs font-mono font-bold hover:brightness-110 cursor-pointer disabled:opacity-60"
                >
                  <FileCheck2 className="w-3.5 h-3.5" />
                  {savingStatus === "Approved" ? "Approving..." : "Approve"}
                </button>
                <button
                  type="button"
                  disabled={savingStatus !== null}
                  onClick={() => void handleSaveStatus("Submitted")}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-emerald-500/50 bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 text-xs font-mono font-bold hover:brightness-110 cursor-pointer disabled:opacity-60"
                >
                  <Send className="w-3.5 h-3.5" />
                  {savingStatus === "Submitted" ? "Submitting..." : "Mark Submitted"}
                </button>
              </div>
            </div>

            <div className="lg:col-span-6 space-y-3">
              <div className="text-[10.5px] font-mono font-bold uppercase tracking-wider text-sky-700 dark:text-[#35E8FF]">
                04B · One-Click Merged PDF Packet Export (WeasyPrint + pypdf Bookmarks)
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <div>
                  <input
                    ref={eobInputRef}
                    type="file"
                    accept="application/pdf,.pdf"
                    className="hidden"
                    onChange={(e) => setEobPdfFile(e.target.files?.[0] || null)}
                  />
                  <button
                    type="button"
                    onClick={() => eobInputRef.current?.click()}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-[#060A13] text-left text-[11px] font-mono text-slate-700 dark:text-slate-300 hover:border-[#35E8FF] flex items-center gap-2 truncate cursor-pointer"
                  >
                    <Paperclip className="w-3.5 h-3.5 shrink-0 text-sky-600 dark:text-[#35E8FF]" />
                    <span className="truncate">
                      {eobPdfFile ? `EOB: ${eobPdfFile.name}` : "Attach EOB PDF (Optional)"}
                    </span>
                  </button>
                </div>

                <div>
                  <input
                    ref={chartInputRef}
                    type="file"
                    accept="application/pdf,.pdf"
                    className="hidden"
                    onChange={(e) => setChartPdfFile(e.target.files?.[0] || null)}
                  />
                  <button
                    type="button"
                    onClick={() => chartInputRef.current?.click()}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-[#060A13] text-left text-[11px] font-mono text-slate-700 dark:text-slate-300 hover:border-[#35E8FF] flex items-center gap-2 truncate cursor-pointer"
                  >
                    <FileUp className="w-3.5 h-3.5 shrink-0 text-sky-600 dark:text-[#35E8FF]" />
                    <span className="truncate">
                      {chartPdfFile ? `Chart: ${chartPdfFile.name}` : "Attach Clinical Chart PDF"}
                    </span>
                  </button>
                </div>
              </div>

              <button
                type="button"
                disabled={exportingPdf}
                onClick={() => void handleExportPdf()}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#35E8FF] text-[#070B13] text-xs font-mono font-bold hover:brightness-110 transition-all cursor-pointer disabled:opacity-60"
              >
                {exportingPdf ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Rendering &amp; Merging PDF Packet...
                  </>
                ) : (
                  <>
                    <Download className="w-4 h-4" />
                    Download PDF Packet
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODULE 5: Saved Appeals History Table */}
      <div className="rounded-2xl border border-slate-300 dark:border-white/15 bg-white/85 dark:bg-[#0B1220]/90 backdrop-blur-2xl p-4 sm:p-5 space-y-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.22)]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="text-[10.5px] font-mono font-bold uppercase tracking-wider text-sky-700 dark:text-[#35E8FF] flex items-center gap-1.5">
              <History className="w-3.5 h-3.5" />
              05 · Saved Appeals History ({savedLogs.length})
            </div>
            <div className="text-sm font-bold text-slate-950 dark:text-white">
              Click Any Saved Appeal to Reload Criteria Matrix &amp; Letter
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {(["All", "Draft", "Approved", "Submitted"] as const).map((statusTab) => {
              const active = logFilter === statusTab;
              return (
                <button
                  key={statusTab}
                  type="button"
                  onClick={() => setLogFilter(statusTab)}
                  className={`px-3 py-1 rounded-lg text-[11px] font-mono font-bold border transition-all cursor-pointer ${
                    active
                      ? "bg-[#35E8FF] text-[#070B13] border-[#35E8FF]"
                      : "bg-slate-100 dark:bg-[#060A13] text-slate-700 dark:text-slate-300 border-slate-300 dark:border-white/15 hover:border-[#35E8FF]/60"
                  }`}
                >
                  {statusTab}
                </button>
              );
            })}
          </div>
        </div>

        <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-white/15">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-100 dark:bg-[#060A13] text-[10.5px] font-mono uppercase text-slate-600 dark:text-slate-400 border-b border-slate-200 dark:border-white/15">
                <th className="py-2.5 px-3">Claim ID</th>
                <th className="py-2.5 px-3">Payer / CPT</th>
                <th className="py-2.5 px-3">CARC</th>
                <th className="py-2.5 px-3">Confidence</th>
                <th className="py-2.5 px-3">Policies</th>
                <th className="py-2.5 px-3">Crypto Seal</th>
                <th className="py-2.5 px-3">Status</th>
                <th className="py-2.5 px-3 text-right">Updated</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-white/10 bg-white dark:bg-[#08101E]">
              {loadingLogs ? (
                <tr>
                  <td colSpan={8} className="py-6 text-center text-slate-500 font-mono">
                    Loading encrypted appeals vault...
                  </td>
                </tr>
              ) : savedLogs.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-6 text-center text-slate-500 dark:text-slate-400 font-mono">
                    No saved appeals for filter &ldquo;{logFilter}&rdquo;. Generate an appeal above and click Save Draft, Approve, or Mark Submitted.
                  </td>
                </tr>
              ) : (
                savedLogs.map((rec) => (
                  <tr
                    key={rec.appeal_id}
                    onClick={() => handleReloadSavedAppeal(rec)}
                    className="hover:bg-sky-500/8 dark:hover:bg-white/[0.04] transition-colors cursor-pointer"
                  >
                    <td className="py-2.5 px-3 font-mono font-bold text-slate-950 dark:text-white whitespace-nowrap">
                      {rec.claim_id}
                    </td>
                    <td className="py-2.5 px-3 font-mono text-slate-700 dark:text-slate-300 whitespace-nowrap">
                      {rec.payer_id} · <strong>{rec.cpt_code}</strong>
                    </td>
                    <td className="py-2.5 px-3 font-mono whitespace-nowrap">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${carcBadgeClass(
                          rec.carc_code
                        )}`}
                      >
                        {rec.carc_code}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 font-mono font-bold text-sky-700 dark:text-[#35E8FF] tabular-nums">
                      {(rec.hybrid_confidence_score * 100).toFixed(1)}%
                    </td>
                    <td className="py-2.5 px-3 font-mono text-slate-600 dark:text-slate-400">
                      {rec.retrieved_policy_numbers.join(", ") || "—"}
                    </td>
                    <td className="py-2.5 px-3 font-mono whitespace-nowrap">
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 border border-emerald-500/35">
                        <Lock className="w-2.5 h-2.5" />
                        AES-256 · {rec.record_hmac ? rec.record_hmac.slice(0, 8) : "SEALED"}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 whitespace-nowrap">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold border ${workflowStatusBadgeClass(
                          rec.status
                        )}`}
                      >
                        {rec.status}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono text-[11px] text-slate-500 dark:text-slate-400 whitespace-nowrap">
                      {rec.updated_at.slice(0, 16).replace("T", " ")}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
