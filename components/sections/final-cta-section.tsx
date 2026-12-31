"use client";

import React from "react";
import Link from "next/link";
import { LampContainer } from "@/components/ui/lamp";
import { motion } from "framer-motion";
import {
  FileSpreadsheet,
  ArrowRight,
  Terminal,
  LayoutDashboard,
  Sparkles,
  ShieldCheck,
  Cpu,
} from "lucide-react";

export function FinalCtaSection() {
  return (
    <section className="bg-[#060A13] relative overflow-hidden border-t border-white/[0.08]">
      <LampContainer>
        {/* PavON Brand Launch Pill */}
        <motion.div
          initial={{ opacity: 0.85, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: "some" }}
          className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/[0.08] border border-slate-900/15 dark:border-white/[0.16] text-emerald-700 dark:text-[#34E8B8] text-[11px] font-mono font-semibold uppercase tracking-widest mb-4"
        >
          <Sparkles className="w-3.5 h-3.5 text-emerald-600 dark:text-[#34E8B8]" />
          PavON · Denial Control Room
        </motion.div>

        <motion.h2
          initial={{ opacity: 0.85, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: "some" }}
          transition={{ delay: 0.08, duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="py-2 text-center text-3xl font-heading font-semibold tracking-[-0.014em] leading-[1.14] text-balance text-[#F2F6FA] sm:text-5xl lg:text-[3.35rem] max-w-4xl"
        >
          Find Missed Denials in One{" "}
          <span className="text-clinical-gradient block sm:inline">De-Identified 835 File.</span>
        </motion.h2>

        <motion.p
          initial={{ opacity: 0.85, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: "some" }}
          transition={{ delay: 0.16, duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="mt-4 text-slate-300 text-sm sm:text-base text-center max-w-[56ch] leading-[1.7] text-pretty font-body"
        >
          Start with a de-identified X12 835 batch. Review CO-45 underpayments, PLB adjustments, and repeat CO-197 auth denials before touching your EHR.
        </motion.p>

        {/* SaaS Action Buttons */}
        <motion.div
          initial={{ opacity: 0.9, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: "some" }}
          transition={{ delay: 0.22, duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="mt-8 flex flex-col sm:flex-row items-center gap-3.5"
        >
          <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.98 }}>
            <button
              type="button"
              onClick={() =>
                window.dispatchEvent(
                  new CustomEvent("dcr:open-audit-modal", { detail: { source: "Final CTA Banner" } })
                )
              }
              className="saas-cta-shimmer px-6 py-3.5 rounded-2xl bg-gradient-to-r from-[#34E8B8] via-[#4FF2C8] to-[#67E3F9] text-[#060B14] border border-white/[0.22] font-bold text-sm flex items-center gap-2 shadow-[0_12px_32px_-8px_rgba(52,232,184,0.32)] transition-all font-mono cursor-pointer"
            >
              <FileSpreadsheet className="w-4 h-4" />
              <span>Request Free 835 Audit</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </motion.div>

          <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.98 }}>
            <Link
              href="/#workspace"
              className="px-6 py-3.5 rounded-2xl liquid-glass-pill border border-white/[0.12] hover:border-[#67E3F9]/55 text-[#F2F6FA] font-semibold text-sm transition-all flex items-center gap-2 shadow-md"
            >
              <Terminal className="w-4 h-4 text-[#67E3F9]" />
              <span>Launch Live Sandbox</span>
            </Link>
          </motion.div>

          <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.98 }}>
            <Link
              href="/dashboard"
              className="px-5 py-3.5 rounded-2xl border border-[#1E293B] hover:border-slate-500 bg-[#0B1220] text-slate-300 hover:text-white font-medium text-sm transition-all flex items-center gap-2"
            >
              <LayoutDashboard className="w-4 h-4 text-[#F2C97D]" />
              <span>Open Queue</span>
            </Link>
          </motion.div>
        </motion.div>

        {/* Enterprise Assurance Strip */}
        <motion.div
          initial={{ opacity: 0.85 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true, amount: "some" }}
          transition={{ delay: 0.28, duration: 0.55 }}
          className="mt-10 flex flex-wrap items-center justify-center gap-5 text-xs font-mono text-slate-400"
        >
          <span className="flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-[#34E8B8]" />
            HIPAA Safe Harbor Design
          </span>
          <span className="text-slate-700">·</span>
          <span className="flex items-center gap-1.5 text-[#67E3F9]">
            <Cpu className="w-4 h-4" />
            Medical Billing BPOs · Clinics · Hospitals
          </span>
          <span className="text-slate-700">·</span>
          <span>30-Day Read-First Rollout</span>
          <span className="text-slate-700">·</span>
          <span className="text-[#F2F6FA] font-semibold">
            No EHR Integration Required to Start
          </span>
        </motion.div>
      </LampContainer>
    </section>
  );
}
