"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { SaasSubpageShell } from "@/components/ui/saas-subpage-shell";
import { useAuth } from "@/components/context/auth-context";
import { getSupabaseBrowserClient } from "@/lib/supabase";
import { buildEra835Csv, openExecutivePdfBrief } from "@/lib/era-835-audit-engine";
import {
  CreditCard,
  ShieldCheck,
  FileSpreadsheet,
  FileText,
  Trash2,
  LogOut,
  CheckCircle2,
  Sparkles,
  Database,
  ArrowRight,
  Lock,
  Loader2,
} from "lucide-react";

function fmtUsd(val: number): string {
  return Number(val || 0).toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  });
}

function AccountContent() {
  const params = useSearchParams();
  const checkoutState = params.get("checkout");
  const {
    user,
    profile,
    supabaseReady,
    savedAudits,
    openAuthModal,
    signOut,
    deleteSavedAudit,
  } = useAuth();
  const [portalLoading, setPortalLoading] = useState(false);
  const [portalError, setPortalError] = useState<string | null>(null);

  const handleOpenStripePortal = async () => {
    setPortalLoading(true);
    setPortalError(null);
    try {
      const sb = getSupabaseBrowserClient();
      const sessionData = sb ? await sb.auth.getSession() : null;
      const accessToken = sessionData?.data.session?.access_token;
      if (!accessToken) {
        throw new Error("Please sign in to access the Stripe billing portal.");
      }

      const res = await fetch("/api/stripe/portal", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({}),
      });
      const json = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !json.url) {
        throw new Error(json.error || "Could not open Stripe billing portal.");
      }
      window.location.assign(json.url);
    } catch (err) {
      setPortalError(err instanceof Error ? err.message : "Billing portal unavailable.");
    } finally {
      setPortalLoading(false);
    }
  };

  const planLabels: Record<string, string> = {
    free: "Free Sandbox Tier",
    pro_biller: "Pro Biller & BPO Seat ($99/mo)",
    clinic_growth: "Clinic Growth ($1,490/mo)",
    health_system: "Health System OS ($4,900/mo)",
    enterprise: "Clearinghouse Enterprise API",
  };

  const currentPlanLabel = planLabels[profile?.plan_tier || "free"] || "Free Sandbox Tier";

  return (
    <main className="w-full max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12 pb-28 space-y-8">
      {/* Stripe Checkout Return Banner */}
      {checkoutState === "success" && (
        <div className="p-5 rounded-2xl bg-[#34E8B8]/12 border border-white/40 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="w-5 h-5 text-[#34E8B8] shrink-0 mt-0.5" />
            <div>
              <h2 className="text-base font-heading font-semibold text-[#F2F6FA]">
                Subscription Activated — Welcome to PavON™ Pro
              </h2>
              <p className="text-xs text-slate-300 mt-0.5">
                Your Stripe payment succeeded. Unlimited Safe Harbor 835 batch audits, white-label Executive PDF briefs, and cloud workspace sync are unlocked.
              </p>
            </div>
          </div>
          <Link
            href="/#edi-developer"
            className="px-4 py-2 rounded-xl bg-[#34E8B8] text-[#060B14] font-mono font-bold text-xs"
          >
            Run 835 Batch Audit →
          </Link>
        </div>
      )}

      {checkoutState === "canceled" && (
        <div className="p-4 rounded-2xl bg-[#F2C97D]/10 border border-[#F2C97D]/35 text-xs font-mono text-[#F2C97D]">
          Checkout was canceled — no card was charged. You can resume anytime from the Deployment Plans section.
        </div>
      )}

      {/* Top Account & Subscription Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Profile Card */}
        <div className="lg:col-span-7 rounded-3xl border border-white/[0.1] saas-surface p-6 space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-1.5 text-[10px] font-mono font-bold text-[#34E8B8] uppercase tracking-widest mb-1">
                <Sparkles className="w-3.5 h-3.5" />
                PavON™ Cloud Workspace
              </div>
              <h1 className="page-title text-2xl sm:text-[1.85rem] font-display font-bold text-[#F2F6FA] tracking-[-0.02em]">
                {user ? profile?.full_name || user.email : "Guest Sandbox Workspace"}
              </h1>
              <p className="text-[13px] sm:text-sm font-mono text-slate-400 mt-1.5">
                {user
                  ? `${user.email}${profile?.organization ? ` · ${profile.organization}` : ""}`
                  : "Sign in to sync Safe Harbor 835 audits & subscriptions across devices."}
              </p>
            </div>

            {user ? (
              <button
                type="button"
                onClick={signOut}
                className="px-3.5 py-2 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.1] text-xs font-mono text-slate-300 hover:text-white inline-flex items-center gap-1.5 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sign Out</span>
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => openAuthModal("signin")}
                  className="px-4 py-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/[0.1] text-xs font-mono text-[#F2F6FA] cursor-pointer"
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => openAuthModal("signup")}
                  className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#34E8B8] to-[#67E3F9] text-[#060B14] font-mono font-bold text-xs cursor-pointer"
                >
                  Create Account
                </button>
              </div>
            )}
          </div>

          {/* Environment & Safe Harbor Status Pills */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs font-mono">
            <div className="p-3.5 rounded-2xl bg-[#070C17] border border-[#1E293B]">
              <div className="text-[10px] text-slate-500 uppercase">Cloud Database</div>
              <div className="mt-1 flex items-center gap-1.5 font-semibold">
                <Database className="w-3.5 h-3.5 text-[#34E8B8]" />
                <span className={supabaseReady ? "text-[#34E8B8]" : "text-[#F2C97D]"}>
                  {supabaseReady ? "Supabase Connected" : "Local Sandbox Mode"}
                </span>
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-[#070C17] border border-[#1E293B]">
              <div className="text-[10px] text-slate-500 uppercase">PHI Guardrail</div>
              <div className="mt-1 flex items-center gap-1.5 font-semibold text-[#67E3F9]">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Browser Safe Harbor ON</span>
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-[#070C17] border border-[#1E293B]">
              <div className="text-[10px] text-slate-500 uppercase">Saved 835 Audits</div>
              <div className="mt-1 font-bold text-[#F2F6FA] text-base tabular-nums">
                {savedAudits.length} Reports
              </div>
            </div>
          </div>
        </div>

        {/* Subscription & Billing Card */}
        <div className="lg:col-span-5 rounded-3xl border border-white/30 saas-surface p-6 flex flex-col justify-between gap-4">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono font-bold text-[#67E3F9] uppercase tracking-widest flex items-center gap-1.5">
                <CreditCard className="w-3.5 h-3.5" />
                Active Subscription
              </span>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-[#34E8B8]/12 border border-white/35 text-[#34E8B8] uppercase">
                {profile?.subscription_status || "Sandbox"}
              </span>
            </div>
            <h2 className="text-xl font-heading font-semibold text-[#F2F6FA]">
              {currentPlanLabel}
            </h2>
            <p className="text-xs text-slate-400 leading-relaxed">
              Upgrade anytime for unlimited Safe Harbor 835 batch audits, cloud team sync, and white-label client Executive PDF briefs.
            </p>
          </div>

          {portalError && (
            <div className="p-2.5 rounded-xl bg-[#FB7D95]/10 border border-[#FB7D95]/30 text-[11px] font-mono text-[#FB7D95]">
              {portalError}
            </div>
          )}

          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              href="/#pricing"
              className="flex-1 saas-cta-shimmer px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#34E8B8] to-[#67E3F9] text-[#060B14] font-mono font-bold text-xs flex items-center justify-center gap-1.5"
            >
              <span>Upgrade / Subscribe</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            {profile?.stripe_customer_id && (
              <button
                type="button"
                onClick={handleOpenStripePortal}
                disabled={portalLoading}
                className="px-4 py-2.5 rounded-xl bg-[#0D1628] hover:bg-[#14223D] border border-[#1E293B] text-slate-200 font-mono text-xs inline-flex items-center gap-1.5 cursor-pointer"
              >
                {portalLoading ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Lock className="w-3.5 h-3.5 text-[#34E8B8]" />
                )}
                <span>Manage Billing</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Saved De-Identified 835 Audit History */}
      <section className="rounded-3xl border border-[#1E293B] bg-[#080F1D] overflow-hidden">
        <div className="px-6 py-4 bg-[#060B15] border-b border-[#1E293B] flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-heading font-semibold text-[#F2F6FA]">
              Saved Safe Harbor 835 Recovery Audits
            </h2>
            <p className="text-xs text-slate-400">
              All saved reports are client-side PHI-scrubbed ({" "}
              <code className="px-1.5 py-0.5 rounded bg-[#0E1729] border border-[#1E293B] font-mono text-[11px] text-[#34E8B8]">
                45 CFR § 164.514(b)
              </code>{" "}
              ) prior to storage.
            </p>
          </div>
          <Link
            href="/#edi-developer"
            className="px-3.5 py-2 rounded-xl bg-[#34E8B8]/12 hover:bg-[#34E8B8]/20 border border-white/35 text-[#34E8B8] font-mono text-xs font-semibold"
          >
            + New 835 Batch Audit
          </Link>
        </div>

        {savedAudits.length === 0 ? (
          <div className="p-10 text-center space-y-3">
            <FileSpreadsheet className="w-8 h-8 text-slate-600 mx-auto" />
            <div className="text-sm font-medium text-slate-300">No saved 835 audits yet</div>
            <p className="text-xs text-slate-500 max-w-md mx-auto">
              Open the 835 Audit &amp; Export engine, run a Safe Harbor PHI-scrubbed batch, and click{" "}
              <strong className="text-slate-300">Save Audit</strong> to store and re-export reports here.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-[#1E293B]/80">
            {savedAudits.map((row) => (
              <div
                key={row.id}
                className="px-6 py-4 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-[#0C1528]/70 transition-colors"
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-heading font-medium text-sm text-[#F2F6FA] truncate">
                      {row.file_label}
                    </span>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-[#34E8B8]/12 border border-white/30 text-[#34E8B8]">
                      {row.phi_redactions_applied} PHI Redacted · Safe Harbor
                    </span>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#0E1729] border border-[#1E293B] text-slate-400 uppercase">
                      {row.storageMode === "supabase" ? "Cloud Synced" : "Local Browser"}
                    </span>
                  </div>
                  <div className="text-xs font-mono text-slate-400 flex flex-wrap gap-x-4 gap-y-1">
                    <span>Payer: {row.payer_name}</span>
                    <span>{row.total_claims} Claims</span>
                    <span>Denied: {fmtUsd(row.total_denied)}</span>
                    <span className="text-[#34E8B8] font-bold">
                      Expected Recovery: {fmtUsd(row.total_expected_recovery)}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      const csv = buildEra835Csv(row.report_json);
                      const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
                      const url = URL.createObjectURL(blob);
                      const a = document.createElement("a");
                      a.href = url;
                      a.download = `PavON_835_${row.id}.csv`;
                      a.click();
                      URL.revokeObjectURL(url);
                    }}
                    className="px-3 py-1.5 rounded-lg bg-[#0E1729] hover:bg-[#16233D] border border-[#1E293B] text-xs font-mono text-[#34E8B8] inline-flex items-center gap-1 cursor-pointer"
                  >
                    <FileSpreadsheet className="w-3.5 h-3.5" />
                    <span>CSV</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => openExecutivePdfBrief(row.report_json)}
                    className="px-3 py-1.5 rounded-lg bg-[#0E1729] hover:bg-[#16233D] border border-[#1E293B] text-xs font-mono text-[#67E3F9] inline-flex items-center gap-1 cursor-pointer"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span>PDF</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteSavedAudit(row.id)}
                    className="p-1.5 rounded-lg bg-[#0E1729] hover:bg-[#FB7D95]/15 border border-[#1E293B] text-slate-400 hover:text-[#FB7D95] cursor-pointer"
                    aria-label="Delete saved audit"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}

export default function AccountPage() {
  return (
    <SaasSubpageShell
      moduleName="Cloud Account & Billing Workspace"
      moduleTag="SUPABASE + STRIPE"
      maxWidthClass="max-w-[1440px]"
    >
      <Suspense
        fallback={
          <div className="py-24 flex justify-center">
            <Loader2 className="w-6 h-6 text-[#34E8B8] animate-spin" />
          </div>
        }
      >
        <AccountContent />
      </Suspense>
    </SaasSubpageShell>
  );
}
