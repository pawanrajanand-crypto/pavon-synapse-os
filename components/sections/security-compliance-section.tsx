"use client";

import React from "react";
import { motion } from "framer-motion";
import { EvervaultCard } from "@/components/ui/evervault-card";
import { MotionHeader } from "@/components/ui/motion-header";
import {
  ShieldCheck,
  FileCheck2,
  Server,
  UserCheck,
  History,
  Network,
} from "lucide-react";

export function SecurityComplianceSection({
  headingAs = "h2",
}: {
  headingAs?: "h1" | "h2";
} = {}) {
  return (
    <section id="security" className="scroll-mt-24 py-12 sm:py-14 lg:py-16 bg-[#0B1220] border-b border-[#1E293B] relative font-sans overflow-hidden">
      <div className="w-full max-w-[1160px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header with High Motion */}
        <MotionHeader
          as={headingAs}
          badge={
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/[0.07] border border-white/[0.12] text-[#34E8B8] text-xs font-mono font-semibold uppercase tracking-widest mb-2">
              <ShieldCheck className="w-3.5 h-3.5" />
              Trust &amp; Security Enclave
            </div>
          }
          title={
            <>
              How Patient Data Is Protected:{" "}
              <strong className="keyword-teal">De-Identified</strong> Before Leaving Your Browser
            </>
          }
          description="Engineered with client-side Safe Harbor tokenization, non-extractable WebCrypto AES-256-GCM browser vault, PostgreSQL AES-256-GCM + HKDF-SHA256 + HMAC-SHA256 tamper seals, RAM-only tmpfs, and Supervisor RBAC 2FA gates."
        />

        {/* Security Diagram Strip: Ingestion -> Cryptographic Enclave -> Human Gate */}
        <motion.div
          initial={{ opacity: 0.94, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: "some" }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="mb-14 p-6 rounded-2xl bg-[#070B13] border border-white/15 hover:border-white/[0.14] transition-all shadow-2xl"
        >
          <div className="flex items-center justify-between pb-4 mb-6 border-b border-[#1E293B] text-xs font-mono text-[#A7B4C7]">
            <span className="text-white font-bold flex items-center gap-2">
              <Network className="w-4 h-4 text-[#20D9B7]" />
              End-to-End Enterprise Data Flow & Trust Perimeter
            </span>
            <span className="text-emerald-400 font-bold bg-white/10 border border-white/[0.12] px-2 py-0.5 rounded">
              Zero-Retention Available
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-xs font-mono">
            {/* Step 1 */}
            <motion.div
              whileHover={{ y: -4 }}
              className="bg-[#101827] p-4 rounded-xl border border-[#1E293B] hover:border-white/[0.14] space-y-2 transition-all shadow-md"
            >
              <div className="flex items-center justify-between text-[#A7B4C7]">
                <span>Layer 1</span>
                <span className="text-[#20D9B7]">Browser Edge</span>
              </div>
              <h4 className="font-heading text-white font-medium text-sm">WebCrypto AES-256-GCM</h4>
              <p className="text-[11px] text-[#A7B4C7] font-sans">
                Client-side X12/text PHI scrubber + non-extractable RAM CryptoKey + Zero-PHI Voice Auto-Stop before any network transit.
              </p>
            </motion.div>

            {/* Step 2 */}
            <motion.div
              whileHover={{ y: -4 }}
              className="bg-[#101827] p-4 rounded-xl border border-[#1E293B] hover:border-white/[0.14] space-y-2 transition-all shadow-md"
            >
              <div className="flex items-center justify-between text-[#A7B4C7]">
                <span>Layer 2</span>
                <span className="text-[#20D9B7]">RAM Enclave</span>
              </div>
              <h4 className="font-heading text-white font-medium text-sm">PHISession &amp; RAM tmpfs</h4>
              <p className="text-[11px] text-[#A7B4C7] font-sans">
                18-ID HIPAA scrubbing (including exact DOS tokens) in RAM + 64MB RAM /tmp tmpfs with 0600 zero-overwrite wipe.
              </p>
            </motion.div>

            {/* Step 3 */}
            <motion.div
              whileHover={{ y: -4 }}
              className="bg-[#101827] p-4 rounded-xl border border-[#1E293B] hover:border-white/[0.14] space-y-2 transition-all shadow-md"
            >
              <div className="flex items-center justify-between text-[#A7B4C7]">
                <span>Layer 3</span>
                <span className="text-[#20D9B7]">At-Rest Vault</span>
              </div>
              <h4 className="font-heading text-white font-medium text-sm">AES-256-GCM + HKDF</h4>
              <p className="text-[11px] text-[#A7B4C7] font-sans">
                PostgreSQL columns encrypted with fresh 96-bit nonces + Claim/Payer/CPT AAD + HMAC-SHA256 tamper seals &amp; SSRF-locked PDFs.
              </p>
            </motion.div>

            {/* Step 4 */}
            <motion.div
              whileHover={{ y: -4 }}
              className="bg-[#101827] p-4 rounded-xl border border-white/[0.10] hover:border-white/[0.18] space-y-2 transition-all shadow-md"
            >
              <div className="flex items-center justify-between text-emerald-400">
                <span>Layer 4</span>
                <span className="font-bold">RBAC + 2FA Gate</span>
              </div>
              <h4 className="font-heading text-white font-medium text-sm">Supervisor Sign-Off</h4>
              <p className="text-[11px] text-slate-300 font-sans">
                Constant-time HMAC-SHA256 RBAC tokens require Supervisor sign-off before approving appeals or committing EHR hard-stops.
              </p>
            </motion.div>
          </div>
        </motion.div>

        {/* 2-Column: Evervault Visual + Controls Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Evervault Encrypted Card on Left */}
          <motion.div
            initial={{ opacity: 0.94, scale: 0.98 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true, amount: "some" }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            whileHover={{ y: -4 }}
            className="lg:col-span-5 rounded-3xl border border-[#1E293B] hover:border-[#35E8FF]/50 bg-[#070B13] p-5 shadow-2xl flex flex-col items-center justify-center transition-all hover:shadow-[0_20px_45px_-10px_rgba(53,232,255,0.2)] relative overflow-hidden group"
          >
            {/* Top ambient highlight glow */}
            <div className="absolute top-0 inset-x-0 h-[1.5px] bg-gradient-to-r from-transparent via-[#35E8FF] to-transparent opacity-75" />

            <div className="w-full max-w-sm h-72 sm:h-80 flex items-center justify-center">
              <EvervaultCard text="PHI ENCRYPTED" />
            </div>

            <div className="text-center pb-2 px-4 mt-2">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#0E1E2C] border border-[#35E8FF]/30 text-[10px] font-mono text-[#35E8FF] mb-2 font-semibold">
                <span className="w-1.5 h-1.5 rounded-full bg-[#20D9B7] animate-ping" />
                Browser WebCrypto Active · Local Scrub
              </div>

              <span className="text-sm font-mono text-[#20D9B7] font-bold block text-glow-teal tracking-wide">
                AES-256-GCM / TLS 1.3
              </span>
              <p className="text-xs text-[#A7B4C7] mt-1 font-sans">
                Patient identifiers are stripped in your browser before any claim leaves your device.
              </p>
            </div>
          </motion.div>

          {/* Compliance & Controls Grid on Right (Symmetric 3x2 + Full-Width RBAC) */}
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <motion.div
              id="hipaa-standards"
              initial={{ opacity: 0.94, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: "some" }}
              transition={{ duration: 0.4 }}
              whileHover={{ y: -5 }}
              className="p-5 rounded-2xl bg-[#070B13] border border-[#1E293B] hover:border-white/[0.14] space-y-2 transition-all hover:shadow-[0_10px_30px_-10px_rgba(255,255,255,0.14)] scroll-mt-28"
            >
              <div className="w-8 h-8 rounded-lg bg-[#101827] border border-[#1E293B] flex items-center justify-center text-[#20D9B7] mb-1">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <div className="flex items-center justify-between gap-2">
                <h4 className="font-heading text-white font-medium text-sm">HIPAA &amp; HITECH</h4>
                <span className="text-[10px] font-mono text-amber-300 bg-amber-500/10 border border-amber-500/25 px-2 py-0.5 rounded font-bold whitespace-nowrap shrink-0">
                  Architecture Ready
                </span>
              </div>
              <p className="text-[#A7B4C7] text-xs leading-relaxed font-sans">
                Engineered around HIPAA Privacy, Security, and Breach Notification controls with 18 Safe Harbor identifier de-identification at ingestion (BAA required prior to production PHI).
              </p>
            </motion.div>

            <motion.div
              id="baa-terms"
              initial={{ opacity: 0.94, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: "some" }}
              transition={{ duration: 0.4 }}
              whileHover={{ y: -5 }}
              className="p-5 rounded-2xl bg-[#070B13] border border-[#1E293B] hover:border-white/[0.14] space-y-2 transition-all hover:shadow-[0_10px_30px_-10px_rgba(255,255,255,0.14)] scroll-mt-28"
            >
              <div className="w-8 h-8 rounded-lg bg-[#101827] border border-[#1E293B] flex items-center justify-center text-[#35E8FF] mb-1">
                <FileCheck2 className="w-4 h-4" />
              </div>
              <div className="flex items-center justify-between gap-2">
                <h4 className="font-heading text-white font-medium text-sm">BAA Agreement Terms</h4>
                <span className="text-[10px] font-mono text-[#35E8FF] bg-[#35E8FF]/10 px-2 py-0.5 rounded font-bold whitespace-nowrap shrink-0">
                  Template Ready
                </span>
              </div>
              <p className="text-[#A7B4C7] text-xs leading-relaxed font-sans">
                Business Associate Agreement (BAA) templates aligned to 45 CFR § 164.504(e) with zero-retention custodial covenants — executed prior to any production PHI onboarding.
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0.94, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: "some" }}
              transition={{ duration: 0.4 }}
              whileHover={{ y: -5 }}
              className="p-5 rounded-2xl bg-[#070B13] border border-[#1E293B] hover:border-white/[0.14] space-y-2 transition-all hover:shadow-[0_10px_30px_-10px_rgba(255,255,255,0.14)]"
            >
              <div className="w-8 h-8 rounded-lg bg-[#101827] border border-[#1E293B] flex items-center justify-center text-amber-400 mb-1">
                <FileCheck2 className="w-4 h-4" />
              </div>
              <div className="flex items-center justify-between gap-2">
                <h4 className="font-heading text-white font-medium text-sm">HIPAA Safe Harbor</h4>
                <span className="text-[10px] font-mono text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20 font-bold whitespace-nowrap shrink-0">
                  Design Architecture
                </span>
              </div>
              <p className="text-[#A7B4C7] text-xs leading-relaxed font-sans">
                Engineered around HIPAA § 164.514(b) Safe Harbor de-identification and ephemeral volatile memory. Portfolio demonstration project (not certified).
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0.94, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: "some" }}
              transition={{ duration: 0.4 }}
              whileHover={{ y: -5 }}
              className="p-5 rounded-2xl bg-[#070B13] border border-[#1E293B] hover:border-white/[0.14] space-y-2 transition-all hover:shadow-[0_10px_30px_-10px_rgba(255,255,255,0.14)]"
            >
              <div className="w-8 h-8 rounded-lg bg-[#101827] border border-[#1E293B] flex items-center justify-center text-emerald-400 mb-1">
                <Server className="w-4 h-4" />
              </div>
              <div className="flex items-center justify-between gap-2">
                <h4 className="font-heading text-white font-medium text-sm">Synthetic Data Only</h4>
                <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded font-bold whitespace-nowrap shrink-0">
                  Zero Real PHI
                </span>
              </div>
              <p className="text-[#A7B4C7] text-xs leading-relaxed font-sans">
                All patient names, claims, and Remittance Advice items are 100% synthetic generated test artifacts. No live clinical records are stored or transmitted.
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0.94, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: "some" }}
              transition={{ duration: 0.4 }}
              whileHover={{ y: -5 }}
              className="p-5 rounded-2xl bg-[#070B13] border border-[#1E293B] hover:border-white/[0.14] space-y-2 transition-all hover:shadow-[0_10px_30px_-10px_rgba(255,255,255,0.14)]"
            >
              <div className="w-8 h-8 rounded-lg bg-[#101827] border border-[#1E293B] flex items-center justify-center text-purple-400 mb-1">
                <History className="w-4 h-4" />
              </div>
              <div className="flex items-center justify-between gap-2">
                <h4 className="font-heading text-white font-medium text-sm">Audit Trail Simulation</h4>
                <span className="text-[10px] font-mono text-purple-400 bg-purple-500/10 px-2 py-0.5 rounded font-bold whitespace-nowrap shrink-0">
                  Human-in-the-Loop
                </span>
              </div>
              <p className="text-[#A7B4C7] text-xs leading-relaxed font-sans">
                Simulated cryptographic hashing tracks every model recommendation, supervisor approval, and EDI transmission for compliance review.
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0.94, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: "some" }}
              transition={{ duration: 0.4 }}
              whileHover={{ y: -5 }}
              className="p-5 rounded-2xl bg-[#070B13] border border-[#1E293B] hover:border-white/[0.14] space-y-2 transition-all hover:shadow-[0_10px_30px_-10px_rgba(255,255,255,0.14)]"
            >
              <div className="w-8 h-8 rounded-lg bg-[#101827] border border-[#1E293B] flex items-center justify-center text-[#67E3F9] mb-1">
                <Network className="w-4 h-4" />
              </div>
              <div className="flex items-center justify-between gap-2">
                <h4 className="font-heading text-white font-medium text-sm">Zero-Retention Isolation</h4>
                <span className="text-[10px] font-mono text-[#67E3F9] bg-[#67E3F9]/10 px-2 py-0.5 rounded font-bold whitespace-nowrap shrink-0">
                  No Model Training
                </span>
              </div>
              <p className="text-[#A7B4C7] text-xs leading-relaxed font-sans">
                Stateless in-memory EDI parsing ensures zero payload persistence to disk and guarantees no payer or patient strings enter model training caches.
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0.96, y: 8 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: "some" }}
              transition={{ duration: 0.4 }}
              whileHover={{ y: -4 }}
              className="p-5 rounded-2xl bg-[#070B13] border border-[#1E293B] hover:border-white/[0.14] sm:col-span-2 flex items-center gap-4 transition-all hover:shadow-[0_10px_30px_-10px_rgba(255,255,255,0.14)]"
            >
              <div className="w-10 h-10 rounded-xl bg-[#101827] border border-[#1E293B] flex items-center justify-center text-[#20D9B7] shrink-0">
                <UserCheck className="w-5 h-5" />
              </div>
              <div className="text-xs">
                <h5 className="font-bold text-white mb-0.5 font-heading">Role-Based Access Control (RBAC) &amp; Enterprise SSO</h5>
                <p className="text-[#A7B4C7] leading-normal font-sans">
                  HMAC-SHA256 RBAC role separation built into the API layer, with SAML 2.0 / SSO integration (Okta, Microsoft Entra ID, Ping Identity) supported for single-tenant enterprise deployments.
                </p>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
