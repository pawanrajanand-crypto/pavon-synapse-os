"use client";

import React, { useEffect, useState } from "react";
import { scrubFreeTextPhiInBrowser } from "@/lib/phi-safe-harbor-scrubber";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  FileSpreadsheet,
  ShieldCheck,
  CheckCircle2,
  ArrowRight,
  Calendar,
  Sparkles,
  Loader2,
  Building2,
} from "lucide-react";

interface AuditModalPrefill {
  source?: string;
  orgType?: string;
  ehr?: string;
  monthlyVolume?: string;
  primaryPain?: string;
  planInterest?: string;
}

const ORG_TYPES = [
  "Medical Billing Company (RCM BPO)",
  "Multi-Site / Independent Clinic",
  "Hospital / Health System",
  "RCM Consultant / Channel Partner",
];

const EHR_OPTIONS = [
  "Epic (Resolute / Cadence)",
  "Oracle Health (Cerner)",
  "athenahealth",
  "MEDITECH",
  "eClinicalWorks",
  "NextGen / Multi-EHR Mix",
];

const VOLUME_OPTIONS = [
  "< 15,000 claims / mo",
  "15,000 – 75,000 claims / mo",
  "75,000 – 250,000 claims / mo",
  "250,000+ claims / mo (Multi-Client)",
];

const PAIN_OPTIONS = [
  "CO-197 Prior Auth & Scheduling Gaps",
  "CO-50 Medical Necessity & Payer Bots",
  "Silent CO-45 Downcoding & PLB Offsets",
  "CO-16 / CO-97 Front-End Scrub & Modifiers",
  "60+ Day Aged A/R & Staff Margin Squeeze",
];

export function AuditLeadModal() {
  const [open, setOpen] = useState(false);
  const [source, setSource] = useState("Direct Request");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [organization, setOrganization] = useState("");
  const [orgType, setOrgType] = useState(ORG_TYPES[0]);
  const [ehr, setEhr] = useState(EHR_OPTIONS[0]);
  const [monthlyVolume, setMonthlyVolume] = useState(VOLUME_OPTIONS[1]);
  const [primaryPain, setPrimaryPain] = useState(PAIN_OPTIONS[0]);
  const [planInterest, setPlanInterest] = useState("");
  const [notes, setNotes] = useState("");
  const [botField, setBotField] = useState("");
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState("");
  const [referenceId, setReferenceId] = useState("");
  const [deliveredChannels, setDeliveredChannels] = useState<string[]>([]);

  useEffect(() => {
    const onOpen = (ev: Event) => {
      const custom = ev as CustomEvent<AuditModalPrefill>;
      const d = custom.detail || {};
      if (d.source) setSource(d.source);
      if (d.orgType) setOrgType(d.orgType);
      if (d.ehr) setEhr(d.ehr);
      if (d.monthlyVolume) setMonthlyVolume(d.monthlyVolume);
      if (d.primaryPain) setPrimaryPain(d.primaryPain);
      setPlanInterest(d.planInterest || "");
      setBotField("");
      setStatus("idle");
      setErrorMsg("");
      setReferenceId("");
      setDeliveredChannels([]);
      setOpen(true);
    };
    window.addEventListener("dcr:open-audit-modal", onOpen);
    return () => window.removeEventListener("dcr:open-audit-modal", onOpen);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onEsc);
    return () => window.removeEventListener("keydown", onEsc);
  }, [open]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setStatus("submitting");
    setErrorMsg("");

    const isLocalhost =
      typeof window !== "undefined" &&
      (window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1");

    const rawNotes = notes.trim();
    const safeNotes = rawNotes
      ? scrubFreeTextPhiInBrowser(rawNotes).scrubbedText
      : "";

    const apiBody = {
      name: name.trim(),
      email: email.trim(),
      organization: organization.trim(),
      orgType,
      ehr,
      monthlyVolume,
      primaryPain,
      planInterest,
      source,
      notes: safeNotes,
      botField: botField.trim(),
    };

    const formPayload = new URLSearchParams();
    formPayload.append("form-name", "rcm-leakage-audit");
    formPayload.append(
      "subject",
      `New PavON 835 Leakage Audit Request — ${organization.trim() || name.trim()}`
    );
    formPayload.append("bot-field", botField.trim());
    formPayload.append("name", apiBody.name);
    formPayload.append("email", apiBody.email);
    formPayload.append("organization", apiBody.organization);
    formPayload.append("orgType", apiBody.orgType);
    formPayload.append("ehr", apiBody.ehr);
    formPayload.append("monthlyVolume", apiBody.monthlyVolume);
    formPayload.append("primaryPain", apiBody.primaryPain);
    formPayload.append("planInterest", apiBody.planInterest);
    formPayload.append("source", apiBody.source);
    formPayload.append("notes", safeNotes);

    try {
      const apiPromise = fetch("/api/audit-request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(apiBody),
      });

      const netlifyPromise =
        isLocalhost || botField.trim().length > 0
          ? Promise.resolve(null)
          : fetch("/__forms.html", {
              method: "POST",
              headers: { "Content-Type": "application/x-www-form-urlencoded" },
              body: formPayload.toString(),
            }).catch(() => null);

      const [apiRes, netlifyRes] = await Promise.all([apiPromise, netlifyPromise]);
      const apiJson = (await apiRes.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
        referenceId?: string;
        deliveredVia?: string[];
      };

      if (!apiRes.ok || !apiJson.ok) {
        throw new Error(apiJson.error || `Submission returned HTTP ${apiRes.status}`);
      }

      const channels = Array.isArray(apiJson.deliveredVia) ? [...apiJson.deliveredVia] : [];
      if (netlifyRes && netlifyRes.ok) {
        channels.push("netlify_forms");
      }

      setReferenceId(apiJson.referenceId || "");
      setDeliveredChannels(channels);
      setStatus("success");
    } catch (err) {
      setStatus("error");
      setErrorMsg(
        err instanceof Error
          ? err.message
          : "Could not submit right now. Please email pavanraj.rcm@gmail.com directly."
      );
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={() => setOpen(false)}
          className="fixed inset-0 z-[110] bg-black/75 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-label="Request Free De-Identified 835 Leakage Audit"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 10 }}
            transition={{ type: "spring", stiffness: 380, damping: 32 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl rounded-3xl border border-white/40 bg-[#070E1C]/98 shadow-[0_32px_100px_rgba(0,0,0,0.92),0_0_50px_rgba(255,255,255,0.16)] overflow-hidden my-auto"
          >
            {/* Top Prism Specular Accent */}
            <div className="h-[2px] w-full bg-gradient-to-r from-[#34E8B8] via-[#67E3F9] to-[#B8A8FF]" />

            {/* Header */}
            <div className="px-6 py-4 bg-[#060B15] border-b border-white/[0.08] flex items-start justify-between gap-3">
              <div>
                <div className="inline-flex items-center gap-1.5 text-[10px] font-mono font-bold text-[#34E8B8] uppercase tracking-widest mb-1">
                  <Sparkles className="w-3 h-3" />
                  PavON™ Zero-Risk Diagnostic
                </div>
                <h3 className="text-lg sm:text-xl font-heading font-semibold text-[#F2F6FA]">
                  Request Free De-Identified 835 Leakage Audit
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Get a custom Executive PDF Recovery Brief showing missed CO-45 downcoding, PLB offsets &amp; top CO-197 root causes.
                </p>
                {planInterest && (
                  <span className="inline-flex items-center gap-1.5 mt-2 px-2.5 py-0.5 rounded-full bg-[#34E8B8]/12 border border-[#34E8B8]/35 text-[10px] font-mono font-semibold text-[#34E8B8]">
                    <Building2 className="w-3 h-3" />
                    Selected Track: {planInterest}
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-white/[0.06] cursor-pointer transition-colors"
                aria-label="Close modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Body */}
            <div className="p-6">
              {status === "success" ? (
                <div className="py-6 text-center space-y-4">
                  <div className="w-14 h-14 mx-auto rounded-2xl bg-[#34E8B8]/15 border border-white/40 flex items-center justify-center text-[#34E8B8]">
                    <CheckCircle2 className="w-7 h-7" />
                  </div>
                  <div>
                    <h4 className="text-xl font-heading font-semibold text-[#F2F6FA]">
                      {deliveredChannels.length > 0
                        ? "Audit Request Received"
                        : "Request Validated (Preview Mode)"}
                    </h4>
                    {referenceId && (
                      <div className="mt-1.5 inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/[0.06] border border-white/15 text-[10.5px] font-mono text-[#67E3F9]">
                        Ref: {referenceId}
                      </div>
                    )}
                    <p className="text-xs sm:text-sm text-slate-300 mt-2 max-w-md mx-auto leading-relaxed">
                      {deliveredChannels.length > 0 ? (
                        <>
                          Thank you, <strong className="text-[#F2F6FA]">{name || "team"}</strong>. Your Safe Harbor scrubbed request has been logged ({deliveredChannels.join(", ").replace(/_/g, " ")}) — we&apos;ll send your checklist and pilot brief to{" "}
                          <span className="font-mono text-[#67E3F9]">{email}</span> within 1 business day.
                        </>
                      ) : (
                        <>
                          No email/CRM backend variable is configured in this preview environment yet, so no external email was sent. Click below to send this request directly by email or book a 15-minute walkthrough.
                        </>
                      )}
                    </p>
                  </div>
                  <div className="flex flex-col sm:flex-row flex-wrap items-center justify-center gap-2.5 pt-2">
                    <a
                      href="https://calendly.com/pavanraj-rcm/15min"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#34E8B8] to-[#67E3F9] text-[#060B14] font-mono font-bold text-xs inline-flex items-center gap-1.5"
                    >
                      <Calendar className="w-3.5 h-3.5" />
                      <span>Fast-Track: Book 15-Min Walkthrough</span>
                    </a>
                    {deliveredChannels.length === 0 && (
                      <a
                        href={`mailto:pavanraj.rcm@gmail.com?subject=${encodeURIComponent(
                          `[${referenceId || "AUDIT"}] PavON 835 Leakage Audit — ${organization}`
                        )}&body=${encodeURIComponent(
                          `Name: ${name}\nEmail: ${email}\nOrganization: ${organization}\nType: ${orgType}\nTrack: ${planInterest || "Free 835 Audit"}\nEHR: ${ehr}\nMonthly Volume: ${monthlyVolume}\nBottleneck: ${primaryPain}`
                        )}`}
                        className="px-4 py-2.5 rounded-xl bg-[#0D1A30] border border-[#67E3F9]/40 text-[#67E3F9] hover:text-white font-mono text-xs inline-flex items-center gap-1.5"
                      >
                        <FileSpreadsheet className="w-3.5 h-3.5" />
                        <span>Send via Email</span>
                      </a>
                    )}
                    <button
                      type="button"
                      onClick={() => setOpen(false)}
                      className="px-4 py-2.5 rounded-xl bg-white/[0.05] border border-white/[0.1] text-slate-300 hover:text-white font-mono text-xs cursor-pointer"
                    >
                      Back to Sandbox
                    </button>
                  </div>
                </div>
              ) : (
                <form
                  name="rcm-leakage-audit"
                  method="POST"
                  onSubmit={handleSubmit}
                  className="space-y-4"
                >
                  <input type="hidden" name="form-name" value="rcm-leakage-audit" />
                  <p className="hidden" aria-hidden="true">
                    <label>
                      Don&apos;t fill this out:{" "}
                      <input
                        name="bot-field"
                        tabIndex={-1}
                        autoComplete="off"
                        value={botField}
                        onChange={(e) => setBotField(e.target.value)}
                      />
                    </label>
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                      <label className="text-[11px] font-mono text-slate-400 uppercase block mb-1">
                        Your Name *
                      </label>
                      <input
                        type="text"
                        name="name"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Jordan Lee"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B1426] border border-[#1E293B] focus:border-white/60 text-xs text-[#F2F6FA] placeholder:text-slate-500 outline-none"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-mono text-slate-400 uppercase block mb-1">
                        Work Email *
                      </label>
                      <input
                        type="email"
                        name="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="j.lee@rcmgroup.com"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B1426] border border-[#1E293B] focus:border-white/60 text-xs text-[#F2F6FA] placeholder:text-slate-500 outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                      <label className="text-[11px] font-mono text-slate-400 uppercase block mb-1">
                        Organization / Billing Co *
                      </label>
                      <input
                        type="text"
                        name="organization"
                        required
                        value={organization}
                        onChange={(e) => setOrganization(e.target.value)}
                        placeholder="Apex Medical Billing LLC"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B1426] border border-[#1E293B] focus:border-white/60 text-xs text-[#F2F6FA] placeholder:text-slate-500 outline-none"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-mono text-slate-400 uppercase block mb-1 flex items-center gap-1">
                        <Building2 className="w-3 h-3 text-[#34E8B8]" /> Organization Type
                      </label>
                      <select
                        name="orgType"
                        value={orgType}
                        onChange={(e) => setOrgType(e.target.value)}
                        className="w-full px-3 py-2.5 rounded-xl bg-[#0B1426] border border-[#1E293B] focus:border-white/60 text-xs text-[#F2F6FA] outline-none"
                      >
                        {ORG_TYPES.map((t) => (
                          <option key={t} value={t} className="bg-[#070B13]">
                            {t}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                      <label className="text-[11px] font-mono text-slate-400 uppercase block mb-1">
                        Primary EHR / PM Stack
                      </label>
                      <select
                        name="ehr"
                        value={ehr}
                        onChange={(e) => setEhr(e.target.value)}
                        className="w-full px-3 py-2.5 rounded-xl bg-[#0B1426] border border-[#1E293B] focus:border-white/60 text-xs text-[#F2F6FA] outline-none"
                      >
                        {EHR_OPTIONS.map((o) => (
                          <option key={o} value={o} className="bg-[#070B13]">
                            {o}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="text-[11px] font-mono text-slate-400 uppercase block mb-1">
                        Monthly Claim Volume
                      </label>
                      <select
                        name="monthlyVolume"
                        value={monthlyVolume}
                        onChange={(e) => setMonthlyVolume(e.target.value)}
                        className="w-full px-3 py-2.5 rounded-xl bg-[#0B1426] border border-[#1E293B] focus:border-white/60 text-xs text-[#F2F6FA] outline-none"
                      >
                        {VOLUME_OPTIONS.map((v) => (
                          <option key={v} value={v} className="bg-[#070B13]">
                            {v}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="text-[11px] font-mono text-slate-400 uppercase block mb-1">
                      #1 Denial Bottleneck
                    </label>
                    <select
                      name="primaryPain"
                      value={primaryPain}
                      onChange={(e) => setPrimaryPain(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl bg-[#0B1426] border border-[#1E293B] focus:border-white/60 text-xs text-[#F2F6FA] outline-none"
                    >
                      {PAIN_OPTIONS.map((p) => (
                        <option key={p} value={p} className="bg-[#070B13]">
                          {p}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="text-[11px] font-mono text-slate-400 uppercase block mb-1">
                      Notes (Optional — Do NOT paste real patient PHI)
                    </label>
                    <textarea
                      name="notes"
                      rows={2}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="e.g., High UHC CO-197 & CO-45 denials across 6 ortho clinics..."
                      className="w-full px-3.5 py-2 rounded-xl bg-[#0B1426] border border-[#1E293B] focus:border-white/60 text-xs text-[#F2F6FA] placeholder:text-slate-500 outline-none resize-none"
                    />
                  </div>

                  {status === "error" && (
                    <p className="text-xs font-mono text-[#FB7D95]">{errorMsg}</p>
                  )}

                  <div className="pt-1 flex flex-col sm:flex-row items-center justify-between gap-3">
                    <span className="text-[10.5px] font-mono text-slate-400 flex items-center gap-1.5">
                      <ShieldCheck className="w-3.5 h-3.5 text-[#34E8B8] shrink-0" />
                      De-identified Safe Harbor workflow · Zero live PHI
                    </span>
                    <button
                      type="submit"
                      disabled={status === "submitting"}
                      className="w-full sm:w-auto saas-cta-shimmer px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#34E8B8] to-[#67E3F9] text-[#060B14] font-mono font-bold text-xs inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                    >
                      {status === "submitting" ? (
                        <>
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          <span>Sending…</span>
                        </>
                      ) : (
                        <>
                          <FileSpreadsheet className="w-3.5 h-3.5" />
                          <span>Send Free Audit Request</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </>
                      )}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
