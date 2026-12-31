"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { SaasBorderBeam, SaasGlowCard, SaasReveal } from "@/components/ui/saas-motion";
import { STRIPE_PLANS, type PlanTierId } from "@/lib/stripe-plans";
import { useAuth } from "@/components/context/auth-context";
import { getSupabaseBrowserClient } from "@/lib/supabase";
import {
  CheckCircle2,
  Sparkles,
  ArrowRight,
  Building2,
  Zap,
  Server,
  ShieldCheck,
  CreditCard,
  Loader2,
  AlertCircle,
  UserCheck,
} from "lucide-react";

const PLAN_ICONS: Record<PlanTierId, React.ComponentType<{ className?: string }>> = {
  pro_biller: UserCheck,
  clinic_growth: Zap,
  health_system: Building2,
};

export function SaasPricingSection() {
  const { user } = useAuth();
  const [billingCycle, setBillingCycle] = useState<"annual" | "monthly">("annual");
  const [loadingPlan, setLoadingPlan] = useState<string | null>(null);
  const [checkoutNotice, setCheckoutNotice] = useState<string | null>(null);

  const handleCheckout = async (planId: PlanTierId) => {
    setLoadingPlan(planId);
    setCheckoutNotice(null);
    try {
      const headers: Record<string, string> = { "Content-Type": "application/json" };
      const sb = getSupabaseBrowserClient();
      if (sb) {
        const { data } = await sb.auth.getSession();
        if (data.session?.access_token) {
          headers.Authorization = `Bearer ${data.session.access_token}`;
        }
      }

      const res = await fetch("/api/stripe/checkout", {
        method: "POST",
        headers,
        body: JSON.stringify({
          planId,
          billingCycle,
          userId: headers.Authorization ? user?.id : undefined,
          email: user?.email,
        }),
      });
      const json = (await res.json()) as { url?: string; error?: string; configured?: boolean };
      if (res.ok && json.url) {
        window.location.assign(json.url);
        return;
      }
      setCheckoutNotice(
        json.error ||
          "Online checkout isn't active in this sandbox yet. Request a free 835 audit or contact us to activate a plan."
      );
    } catch {
      setCheckoutNotice("Could not reach checkout endpoint. Try requesting a Free 835 Audit below.");
    } finally {
      setLoadingPlan(null);
    }
  };

  return (
    <section
      id="pricing"
      className="py-6 sm:py-8 bg-[#060A13] border-b border-white/[0.08] relative overflow-hidden"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 w-[880px] h-[220px] bg-[radial-gradient(ellipse_at_top,rgba(255,255,255,0.09),transparent_70%)]"
      />

      <div className="w-full max-w-[1160px] mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Header + Animated Billing Cycle Switch */}
        <SaasReveal className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-4">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-0.5 rounded-full bg-white/[0.08] border border-slate-900/15 dark:border-white/[0.14] text-emerald-700 dark:text-[#34E8B8] text-[10px] font-mono font-semibold uppercase tracking-widest mb-2">
              <CreditCard className="w-3 h-3" />
              Self-Serve Analyst Tool · Guided Pilots for Teams
            </div>
            <h2 className="text-[1.6rem] sm:text-3xl lg:text-[2.1rem] font-display font-bold text-[#F2F6FA] tracking-[-0.022em] leading-[1.12] text-balance">
              Start at {billingCycle === "annual" ? "$79" : "$99"}/mo.{" "}
              <span className="text-clinical-gradient">No Percent-of-Collections Fee.</span>
            </h2>
          </div>

          {/* Spring-Animated Annual / Monthly Switch */}
          <div className="inline-flex items-center p-1 rounded-xl liquid-glass-pill border border-white/[0.1] self-start lg:self-end">
            {(["annual", "monthly"] as const).map((cycle) => {
              const isActive = billingCycle === cycle;
              return (
                <button
                  key={cycle}
                  type="button"
                  onClick={() => setBillingCycle(cycle)}
                  className={`tab-bubble-outpush relative px-4 py-2 rounded-xl text-xs font-mono font-semibold transition-colors cursor-pointer ${
                    isActive ? "tab-bubble-active text-[#060B14]" : "text-slate-400 hover:text-slate-200"
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="billingCyclePill"
                      transition={{ type: "spring", stiffness: 520, damping: 20 }}
                      className="absolute inset-0 rounded-xl bg-gradient-to-b from-[#5FF5CE] via-[#34E8B8] to-[#38BDF8] shadow-[inset_0_1.5px_1px_rgba(255,255,255,0.6)]"
                    />
                  )}
                  <span className="relative z-10 flex items-center gap-1.5">
                    {cycle === "annual" ? "Annual" : "Monthly"}
                    {cycle === "annual" && (
                      <span
                        className={`text-[10px] px-1.5 py-0.5 rounded ${
                          isActive
                            ? "bg-[#060B14]/15 text-[#060B14]"
                            : "bg-[#34E8B8]/15 text-[#34E8B8]"
                        }`}
                      >
                        -20%
                      </span>
                    )}
                  </span>
                </button>
              );
            })}
          </div>
        </SaasReveal>

        {/* Inline Checkout Activation Notice (if Stripe env var not yet configured) */}
        {checkoutNotice && (
          <div className="mb-6 p-4 rounded-2xl bg-[#F2C97D]/10 border border-[#F2C97D]/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs font-mono text-[#F2C97D]">
            <div className="flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{checkoutNotice}</span>
            </div>
            <button
              type="button"
              onClick={() =>
                window.dispatchEvent(
                  new CustomEvent("dcr:open-audit-modal", { detail: { source: "Pricing Fallback" } })
                )
              }
              className="px-3.5 py-1.5 rounded-lg bg-[#34E8B8] text-[#060B14] font-bold shrink-0 cursor-pointer"
            >
              Request Free 835 Audit →
            </button>
          </div>
        )}

        {/* 4 Commercial Tiers (1 Self-Serve Stripe Tool + 2 Guided 30-Day Shadow Pilots + 1 Custom Clearinghouse API) */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 items-stretch">
          {STRIPE_PLANS.map((tier, idx) => {
            const Icon = PLAN_ICONS[tier.id];
            const activePrice =
              billingCycle === "annual" ? tier.annualDisplay : tier.monthlyDisplay;
            const isLoading = loadingPlan === tier.id;
            const isSelfServe = tier.checkoutMode === "stripe";

            const cardBody = (
              <div className="p-4 h-full flex flex-col justify-between gap-3">
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <div
                        className={`p-1.5 rounded-xl border shrink-0 ${
                          tier.featured
                            ? "bg-[#34E8B8]/15 border-white/[0.16] text-[#34E8B8]"
                            : "bg-[#101827] border-[#1E293B] text-[#67E3F9]"
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                      </div>
                      <h3 className="text-[14.5px] font-heading font-semibold text-[#F2F6FA] leading-tight">
                        {tier.name}
                      </h3>
                    </div>
                  </div>

                  <div className="min-h-[22px] mb-1.5 flex items-center">
                    {tier.badge && (
                      <span className="inline-block text-[9.5px] font-mono font-bold px-2.5 py-0.5 rounded-full bg-white/[0.08] text-[#34E8B8] border border-slate-900/15 dark:border-white/[0.14]">
                        {tier.badge}
                      </span>
                    )}
                  </div>

                  <p className="text-[11px] text-slate-400 leading-snug min-h-[2.85rem]">
                    {tier.tagline}
                  </p>

                  {/* Animated Price Swap */}
                  <div className="my-2.5 pb-2.5 border-b border-white/[0.08] flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                    <div className="flex items-baseline gap-1 whitespace-nowrap">
                      <AnimatePresence mode="wait">
                        <motion.span
                          key={activePrice}
                          initial={{ opacity: 0.2, y: 6 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0.2, y: -6 }}
                          transition={{ duration: 0.18 }}
                          className="text-2xl sm:text-[1.65rem] font-heading font-semibold text-[#F2F6FA] tabular-nums leading-none"
                        >
                          {activePrice}
                        </motion.span>
                      </AnimatePresence>
                      <span className="text-[11px] font-mono text-slate-400">/ mo</span>
                    </div>
                    {billingCycle === "annual" && (
                      <span className="text-[10px] font-mono text-slate-400 whitespace-nowrap">
                        billed yearly
                      </span>
                    )}
                  </div>

                  <ul className="space-y-1 text-[11px] text-slate-300">
                    {tier.features.map((feat) => (
                      <li key={feat} className="flex items-start gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#34E8B8] shrink-0 mt-0.5" />
                        <span className="leading-snug">{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="pt-1">
                  {isSelfServe ? (
                    <button
                      type="button"
                      disabled={Boolean(loadingPlan)}
                      onClick={() => handleCheckout(tier.id)}
                      className="w-full py-2.5 px-3.5 rounded-xl font-mono font-bold text-[11.5px] flex items-center justify-center gap-1.5 transition-all cursor-pointer disabled:opacity-60 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-700 dark:text-[#34E8B8] border border-emerald-600/35 dark:border-[#34E8B8]/55"
                    >
                      {isLoading ? (
                        <>
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          <span>Opening Stripe…</span>
                        </>
                      ) : (
                        <>
                          <CreditCard className="w-3.5 h-3.5" />
                          <span>{tier.ctaLabel}</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </>
                      )}
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() =>
                        window.dispatchEvent(
                          new CustomEvent("dcr:open-audit-modal", {
                            detail: {
                              source: `Pricing Tier: ${tier.name} (${activePrice}/mo ${billingCycle})`,
                              orgType: tier.auditOrgType,
                              monthlyVolume: tier.auditVolume,
                              primaryPain: tier.auditPrimaryPain,
                              planInterest: `${tier.name} (${activePrice}/mo ${billingCycle})`,
                            },
                          })
                        )
                      }
                      className={`w-full py-2.5 px-3.5 rounded-xl font-mono font-bold text-[11.5px] flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                        tier.featured
                          ? "saas-cta-shimmer bg-gradient-to-r from-[#34E8B8] to-[#67E3F9] text-[#060B14] border border-white/[0.22] shadow-[0_8px_22px_-6px_rgba(52,232,184,0.35)]"
                          : "bg-white/[0.05] hover:bg-white/[0.1] text-[#F2F6FA] border border-white/25 hover:border-white/[0.20]"
                      }`}
                    >
                      <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                      <span>{tier.ctaLabel}</span>
                      <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                    </button>
                  )}
                </div>
              </div>
            );

            return (
              <SaasReveal key={tier.id} delay={idx * 0.05} className="h-full">
                {tier.featured ? (
                  <SaasBorderBeam
                    accent="mint"
                    className="h-full shadow-[0_24px_60px_-24px_rgba(52,232,184,0.28)]"
                    innerClassName="h-full bg-[#0A1222]"
                  >
                    {cardBody}
                  </SaasBorderBeam>
                ) : (
                  <SaasGlowCard className="h-full">{cardBody}</SaasGlowCard>
                )}
              </SaasReveal>
            );
          })}

          {/* 4th Card: Custom Clearinghouse / BAA Enclave */}
          <SaasReveal delay={0.15} className="h-full">
            <SaasGlowCard className="h-full">
              <div className="p-4 h-full flex flex-col justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <div className="p-1.5 rounded-xl bg-[#101827] border border-[#1E293B] text-[#B8A8FF] shrink-0">
                      <Server className="w-4 h-4" />
                    </div>
                    <h3 className="text-[14.5px] font-heading font-semibold text-[#F2F6FA] leading-tight">
                      Clearinghouse API
                    </h3>
                  </div>

                  <div className="min-h-[22px] mb-1.5 flex items-center">
                    <span className="inline-block text-[9.5px] font-mono font-bold px-2.5 py-0.5 rounded-full bg-[#B8A8FF]/15 text-[#B8A8FF] border border-[#B8A8FF]/35">
                      DEDICATED VPC + BAA
                    </span>
                  </div>

                  <p className="text-[11px] text-slate-400 leading-snug min-h-[2.85rem]">
                    Single-tenant HIPAA BAA enclave and dedicated REST/EDI clearinghouse API.
                  </p>

                  <div className="my-2.5 pb-2.5 border-b border-white/[0.08] flex items-baseline gap-1.5">
                    <span className="text-2xl sm:text-[1.65rem] font-heading font-semibold text-[#F2F6FA] leading-none">
                      Custom
                    </span>
                    <span className="text-[11px] font-mono text-slate-400">annual SLA</span>
                  </div>

                  <ul className="space-y-1 text-[11px] text-slate-300">
                    {[
                      "Dedicated HIPAA BAA AWS/GCP VPC enclave",
                      "Dedicated SLA for batch 837P scrubbing & 835 auditing",
                      "Custom payer rulesets & contract fee schedules",
                      "Multi-client billing company partner licensing",
                      "Supervisor sign-off & exportable audit logs",
                    ].map((feat) => (
                      <li key={feat} className="flex items-start gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#B8A8FF] shrink-0 mt-0.5" />
                        <span className="leading-snug">{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="pt-1">
                  <button
                    type="button"
                    onClick={() =>
                      window.dispatchEvent(
                        new CustomEvent("dcr:open-audit-modal", {
                          detail: {
                            source: "Enterprise Clearinghouse Tier",
                            orgType: "Hospital / Health System",
                            monthlyVolume: "250,000+ claims / mo (Multi-Client)",
                            planInterest: "Clearinghouse API (Custom Annual SLA)",
                          },
                        })
                      )
                    }
                    className="w-full py-2.5 px-3.5 rounded-xl font-mono font-semibold text-[11.5px] bg-white/[0.05] hover:bg-white/[0.1] text-[#F2F6FA] border border-white/[0.12] hover:border-[#B8A8FF]/50 flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-[#B8A8FF]" />
                    <span>Request Enclave Proposal</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </SaasGlowCard>
          </SaasReveal>
        </div>

        {/* Compliance & Safe Harbor Note */}
        <div className="mt-3 flex items-center justify-center gap-2 text-[10.5px] font-mono text-slate-400 text-center">
          <ShieldCheck className="w-3.5 h-3.5 text-[#34E8B8] shrink-0" />
          <span>
            Self-serve Pro Biller operates strictly on browser-scrubbed Safe Harbor (45 CFR § 164.514(b)) Zero-PHI data · Clinic Growth &amp; Health System tiers begin with a free de-identified 835 audit and BAA-gated 30-day shadow pilot.
          </span>
        </div>
      </div>
    </section>
  );
}
