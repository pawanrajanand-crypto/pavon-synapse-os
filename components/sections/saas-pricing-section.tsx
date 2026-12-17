"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { SaasBorderBeam, SaasGlowCard, SaasReveal } from "@/components/ui/saas-motion";
import { STRIPE_PLANS, type PlanTierId } from "@/lib/stripe-plans";
import { useAuth } from "@/components/context/auth-context";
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
      const res = await fetch("/api/stripe/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          planId,
          billingCycle,
          userId: user?.id,
          email: user?.email,
        }),
      });
      const json = (await res.json()) as { url?: string; error?: string; configured?: boolean };
      if (res.ok && json.url) {
        window.location.href = json.url;
        return;
      }
      setCheckoutNotice(
        json.error ||
          "Stripe checkout is ready — add STRIPE_SECRET_KEY in Netlify Environment Variables to accept live cards."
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
      className="py-16 sm:py-20 lg:py-24 bg-[#060A13] border-b border-white/[0.08] relative overflow-hidden"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 w-[880px] h-[300px] bg-[radial-gradient(ellipse_at_top,rgba(52,232,184,0.1),transparent_70%)]"
      />

      <div className="w-full max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Header + Animated Billing Cycle Switch */}
        <SaasReveal className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full liquid-glass-pill border border-[#34E8B8]/30 text-[#34E8B8] text-[11px] font-mono font-semibold uppercase tracking-widest mb-3.5">
              <CreditCard className="w-3.5 h-3.5" />
              Real-Time SaaS Checkout · Stripe Powered
            </div>
            <h2 className="text-[1.85rem] sm:text-4xl lg:text-[2.65rem] font-display font-bold text-[#F2F6FA] tracking-[-0.022em] leading-[1.15] text-balance">
              Start Self-Serve at $79/mo.{" "}
              <span className="text-clinical-gradient">Zero Percent-of-Collections Tax.</span>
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
                  className={`relative px-4 py-2 rounded-lg text-xs font-mono font-semibold transition-colors cursor-pointer ${
                    isActive ? "text-[#060B14]" : "text-slate-400 hover:text-slate-200"
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="billingCyclePill"
                      transition={{ type: "spring", stiffness: 420, damping: 32 }}
                      className="absolute inset-0 rounded-lg bg-gradient-to-r from-[#34E8B8] to-[#67E3F9]"
                    />
                  )}
                  <span className="relative z-10 flex items-center gap-1.5">
                    {cycle === "annual" ? "Annual" : "Monthly"}
                    {cycle === "annual" && (
                      <span
                        className={`text-[10px] px-1.5 py-0.2 rounded ${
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

        {/* 4 Commercial Tiers (3 Live Stripe Self-Serve + 1 Custom Clearinghouse API) */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5 items-stretch">
          {STRIPE_PLANS.map((tier, idx) => {
            const Icon = PLAN_ICONS[tier.id];
            const activePrice =
              billingCycle === "annual" ? tier.annualDisplay : tier.monthlyDisplay;
            const isLoading = loadingPlan === tier.id;

            const cardBody = (
              <div className="p-6 h-full flex flex-col justify-between gap-6">
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3.5">
                    <div className="flex items-center gap-2">
                      <div
                        className={`p-2 rounded-xl border ${
                          tier.featured
                            ? "bg-[#34E8B8]/15 border-[#34E8B8]/40 text-[#34E8B8]"
                            : "bg-[#101827] border-[#1E293B] text-[#67E3F9]"
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                      </div>
                      <h3 className="text-base font-heading font-semibold text-[#F2F6FA]">
                        {tier.name}
                      </h3>
                    </div>
                  </div>

                  {tier.badge && (
                    <span className="inline-block mb-2.5 text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full bg-[#34E8B8]/15 text-[#34E8B8] border border-[#34E8B8]/35">
                      {tier.badge}
                    </span>
                  )}

                  <p className="text-xs text-slate-400 leading-relaxed min-h-[2.75rem]">
                    {tier.tagline}
                  </p>

                  {/* Animated Price Swap */}
                  <div className="my-4 pb-4 border-b border-white/[0.08] flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                    <div className="flex items-baseline gap-1 whitespace-nowrap">
                      <AnimatePresence mode="wait">
                        <motion.span
                          key={activePrice}
                          initial={{ opacity: 0.2, y: 6 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0.2, y: -6 }}
                          transition={{ duration: 0.18 }}
                          className="text-3xl font-heading font-semibold text-[#F2F6FA] tabular-nums"
                        >
                          {activePrice}
                        </motion.span>
                      </AnimatePresence>
                      <span className="text-xs font-mono text-slate-400">/ mo</span>
                    </div>
                    {billingCycle === "annual" && (
                      <span className="text-[11px] font-mono text-slate-400 whitespace-nowrap">
                        billed yearly
                      </span>
                    )}
                  </div>

                  <ul className="space-y-2 text-xs text-slate-300">
                    {tier.features.map((feat) => (
                      <li key={feat} className="flex items-start gap-2">
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#34E8B8] shrink-0 mt-0.5" />
                        <span className="leading-snug">{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="pt-2">
                  <button
                    type="button"
                    disabled={Boolean(loadingPlan)}
                    onClick={() => handleCheckout(tier.id)}
                    className={`w-full py-3 px-4 rounded-xl font-mono font-bold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-60 ${
                      tier.featured || tier.id === "pro_biller"
                        ? "saas-cta-shimmer bg-gradient-to-r from-[#34E8B8] to-[#67E3F9] text-[#060B14] shadow-[0_8px_28px_rgba(52,232,184,0.28)]"
                        : "bg-white/[0.05] hover:bg-white/[0.1] text-[#F2F6FA] border border-white/[0.12] hover:border-[#34E8B8]/45"
                    }`}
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
                </div>
              </div>
            );

            return (
              <SaasReveal key={tier.id} delay={idx * 0.05}>
                {tier.featured ? (
                  <SaasBorderBeam
                    accent="mint"
                    className="h-full shadow-[0_24px_70px_-20px_rgba(52,232,184,0.24)]"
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
          <SaasReveal delay={0.15}>
            <SaasGlowCard className="h-full">
              <div className="p-6 h-full flex flex-col justify-between gap-6">
                <div>
                  <div className="flex items-center gap-2 mb-3.5">
                    <div className="p-2 rounded-xl bg-[#101827] border border-[#1E293B] text-[#B8A8FF]">
                      <Server className="w-4 h-4" />
                    </div>
                    <h3 className="text-base font-heading font-semibold text-[#F2F6FA]">
                      Clearinghouse API
                    </h3>
                  </div>

                  <span className="inline-block mb-2.5 text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full bg-[#B8A8FF]/15 text-[#B8A8FF] border border-[#B8A8FF]/35">
                    DEDICATED VPC + BAA
                  </span>

                  <p className="text-xs text-slate-400 leading-relaxed min-h-[2.75rem]">
                    Single-tenant HIPAA BAA enclave &amp; sub-100ms REST/EDI clearinghouse infrastructure.
                  </p>

                  <div className="my-4 pb-4 border-b border-white/[0.08] flex items-baseline gap-1.5">
                    <span className="text-3xl font-heading font-semibold text-[#F2F6FA]">
                      Custom
                    </span>
                    <span className="text-xs font-mono text-slate-400">annual SLA</span>
                  </div>

                  <ul className="space-y-2 text-xs text-slate-300">
                    {[
                      "Dedicated HIPAA BAA AWS/GCP VPC enclave",
                      "Sub-100ms p99 SLA across /scrub-837p & /counter-ai",
                      "Custom regional payer bot playbooks & fee schedules",
                      "White-label multi-client BPO partner licensing",
                      "2FA cryptographic human-in-the-loop audit exports",
                    ].map((feat) => (
                      <li key={feat} className="flex items-start gap-2">
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#B8A8FF] shrink-0 mt-0.5" />
                        <span className="leading-snug">{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() =>
                      window.dispatchEvent(
                        new CustomEvent("dcr:open-audit-modal", {
                          detail: {
                            source: "Enterprise Clearinghouse Tier",
                            orgType: "Hospital / Health System",
                          },
                        })
                      )
                    }
                    className="w-full py-3 px-4 rounded-xl font-mono font-semibold text-xs bg-white/[0.05] hover:bg-white/[0.1] text-[#F2F6FA] border border-white/[0.12] hover:border-[#B8A8FF]/50 flex items-center justify-center gap-2 transition-all cursor-pointer"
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
        <div className="mt-6 flex items-center justify-center gap-2 text-[11px] font-mono text-slate-400 text-center">
          <ShieldCheck className="w-3.5 h-3.5 text-[#34E8B8] shrink-0" />
          <span>
            Self-serve plans operate strictly on browser-scrubbed Safe Harbor (`45 CFR § 164.514(b)`) Zero-PHI data · Upgrade to dedicated BAA enclave for live PHI ingestion.
          </span>
        </div>
      </div>
    </section>
  );
}
