"use client";

import React from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import {
  Calendar,
  Download,
  Mail,
  CheckCircle2,
  FileCheck2,
  Clock,
  BrainCircuit,
  MapPin,
  Briefcase,
  FileText,
  Workflow,
  Sparkles,
  Shield,
  Zap,
} from "lucide-react";
import { Linkedin } from "@/components/ui/social-icons";

const rcmCompetencies = [
  {
    category: "EHR & Scheduling Systems",
    icon: Workflow,
    badge: "Multi-EHR · FHIR R4",
    title: "EHR Scheduling & Billing Modules",
    description:
      "Operational fluency across major US EHR scheduling, registration workqueues, and billing/RCM modules (Epic Cadence/Resolute, Oracle Health, MEDITECH, athenahealth, eClinicalWorks, NextGen) via HL7 FHIR R4 and ANSI X12 EDI.",
    bullets: [
      "EHR scheduling & registration workqueue clearance before claim drop",
      "Billing & RCM claim editing, DNB (Discharged Not Billed) resolution",
      "Patient demographic & insurance verification (Real-time 270/271)",
      "Scheduling rule audits to prevent out-of-network & missing-auth booking",
    ],
  },
  {
    category: "Prior Authorization",
    icon: FileCheck2,
    badge: "278 EDI & Portals",
    title: "End-to-End Prior Auth Workflow",
    description:
      "Managing the full authorization lifecycle: medical policy guideline review, clinical chart compilation, payer web portal submission, tracking turnaround times, and coordinating doctor Peer-to-Peer reviews.",
    bullets: [
      "Eligibility confirmation & CPT authorization threshold verification",
      "Clinical documentation assembly (EMR progress notes, lab/radiology history)",
      "Payer portal submissions (Availity, CoverMyMeds, UnitedHealthcare, Optum, Carelon)",
      "Urgent stat authorizations & physician Peer-to-Peer review scheduling",
    ],
  },
  {
    category: "Billing & Claims Scrubbing",
    icon: FileText,
    badge: "837P / 837I Formats",
    title: "Medical Billing & Pre-Flight Scrub",
    description:
      "Ensuring clean claim rates >97% through front-end claim scrubbing, ICD-10-CM to CPT medical necessity crosswalks, NCCI edit validation, and proper modifier placement (25, 59, XS, 76).",
    bullets: [
      "ANSI X12 837 Professional & Institutional pre-submission validation",
      "CMS-1500 and UB-04 claim formatting and clearinghouse rejection clearance",
      "NCCI procedure-to-device edit checks & distinct procedural modifiers",
      "Coordination of Benefits (COB) & primary/secondary Medicare MSP rules",
    ],
  },
  {
    category: "Denials & AR Management",
    icon: BrainCircuit,
    badge: "835 CAS & CARC/RARC",
    title: "Denials RCA & Multi-Level Appeals",
    description:
      "Deconstructing 835 remittances, isolating CARC/RARC denial triggers (CO-16, CO-197, CO-50, CO-97), root cause pattern analysis, and drafting compelling clinical appeals citing Medicare LCD/NCD guidelines.",
    bullets: [
      "ANSI X12 835 CAS segment deconstruction (CO, PR, OA group codes)",
      "Aged Accounts Receivable follow-up (30/60/90/120+ day buckets)",
      "Medicare Level 1 Redetermination (CMS-20027) & Commercial appeal packages",
      "LCD / NCD coverage policy citation and ERISA statutory deadline tracking",
    ],
  },
];

export function AboutMeSection() {
  return (
    <section id="about" className="py-16 md:py-22 bg-[#070B13] border-t border-b border-[#1E293B] relative overflow-hidden text-slate-100">
      {/* Background Cybernetic Grid & Glow */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#0B132B_1px,transparent_1px),linear-gradient(to_bottom,#0B132B_1px,transparent_1px)] bg-[size:3.5rem_3.5rem] opacity-20 pointer-events-none" />
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[700px] h-[350px] bg-gradient-to-b from-[#20D9B7]/10 via-[#35E8FF]/5 to-transparent blur-3xl pointer-events-none" />

      <div className="w-full max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Section Pill Badge */}
        <div className="text-center mb-4">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-xs font-mono font-semibold uppercase tracking-wider shadow-xs">
            <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
            12 · Healthcare RCM Portfolio · Candidate Profile
          </div>
        </div>

        {/* Section Header */}
        <div className="text-center max-w-4xl mx-auto mb-12">
          <h2 className="text-3xl sm:text-5xl font-heading font-medium text-[#F2F6FA] tracking-[-0.01em] leading-[1.18] text-balance">
            Built by <span className="text-[#F2C97D]">Pavan Raj. G</span> — End-to-End RCM Specialist
          </h2>
          <p className="mt-4 text-base sm:text-[1.0625rem] text-slate-400 leading-[1.68] font-body max-w-[62ch] mx-auto text-pretty">
            I designed and built the <span className="font-semibold text-slate-200">Denial Control Room</span> to demonstrate how deep healthcare billing knowledge, EHR operational expertise, and modern AI automation eliminate revenue leakage at the source.
          </p>
        </div>

        {/* Hero Candidate Profile Card */}
        <div className="p-6 sm:p-8 lg:p-10 mb-12 border border-[#1E293B] bg-[#0B1220]/90 backdrop-blur-md shadow-2xl rounded-3xl relative overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Left: Professional Headshot & Quick Facts */}
            <div className="lg:col-span-4 flex flex-col items-center text-center">
              <div className="relative w-44 h-44 sm:w-52 sm:h-52 rounded-3xl overflow-hidden border-2 border-[#20D9B7]/40 shadow-[0_0_30px_rgba(32,217,183,0.2)] bg-[#101827] mb-5">
                <Image
                  src="/images/pavan_headshot.png"
                  alt="Pavan Raj. G - End-to-End Healthcare RCM Specialist"
                  fill
                  sizes="(max-width: 640px) 176px, 208px"
                  priority
                  className="object-cover object-top hover:scale-105 transition-transform duration-300"
                />
              </div>

              <h3 className="text-2xl font-medium text-white font-heading">Pavan Raj. G</h3>
              <p className="text-sm font-semibold text-[#20D9B7] font-mono mt-1">
                Healthcare RCM Specialist &amp; Denial Analyst
              </p>

              {/* Location & Availability Badge */}
              <div className="mt-3.5 inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#101827] border border-[#1E293B] text-xs font-mono text-slate-300">
                <MapPin className="w-3.5 h-3.5 text-emerald-400" />
                <span>Based in UAE · Available for US EST Hours (Remote)</span>
              </div>

              {/* Action Links */}
              <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
                <a
                  href="https://calendly.com/pavanraj-rcm/15min"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2 rounded-xl text-xs font-mono font-semibold text-[#070B13] bg-[#20D9B7] hover:bg-[#00BFA5] flex items-center gap-1.5 shadow-md shadow-[#20D9B7]/20 transition-all hover:scale-105"
                >
                  <Calendar className="w-3.5 h-3.5" />
                  <span>Book 15 min</span>
                </a>
                <a
                  href="/resume.pdf"
                  download="Pavan_Raj_G_RCM_Resume.pdf"
                  className="px-3.5 py-2 rounded-xl text-xs font-mono font-semibold text-slate-200 bg-[#101827] border border-[#1E293B] hover:text-white hover:border-[#20D9B7]/40 flex items-center gap-1.5 transition-all"
                >
                  <Download className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Resume</span>
                </a>
                <a
                  href="https://www.linkedin.com/in/pavan-raj-rcm/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2 rounded-xl bg-[#101827] border border-[#1E293B] text-sky-400 hover:text-white hover:border-sky-500/40 transition-colors"
                  title="LinkedIn Profile"
                >
                  <Linkedin className="w-4 h-4" />
                </a>
                <a
                  href="mailto:pavanraj.rcm@gmail.com"
                  className="p-2 rounded-xl bg-[#101827] border border-[#1E293B] text-emerald-400 hover:text-white hover:border-emerald-500/40 transition-colors"
                  title="Send Email"
                >
                  <Mail className="w-4 h-4" />
                </a>
              </div>
            </div>

            {/* Right: Candidate Story & Focus */}
            <div className="lg:col-span-8 space-y-5 text-left border-t lg:border-t-0 lg:border-l border-[#1E293B] pt-6 lg:pt-0 lg:pl-8">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs font-semibold">
                <Briefcase className="w-3.5 h-3.5 text-amber-400" />
                Targeting US Remote Roles: Prior Auth · Denials · AR Follow-up
              </div>

              <h4 className="text-xl sm:text-2xl font-medium text-white leading-[1.3] tracking-[-0.01em] font-heading text-balance">
                Bridging Front-End Scheduling, Clinical Auth &amp; Back-End AR Resolution
              </h4>

              <div className="space-y-4 text-sm sm:text-[15px] text-slate-300 leading-[1.7] font-body max-w-[68ch]">
                <p>
                  With comprehensive hands-on experience in <strong className="text-white">UAE clinic RCM operations</strong>, I have managed high-volume outpatient claim cycles from front-desk insurance eligibility and prior authorization down to remits, payment posting, and aged AR collection.
                </p>
                <p>
                  I am now targeting <strong className="text-[#20D9B7]">US remote healthcare roles</strong> where I can immediately contribute to reducing initial denial rates, accelerating insurance appeal cycles, and preventing recurring eligibility and authorization breakdowns.
                </p>
              </div>

              {/* Key Candidate Pillars */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 pt-2">
                <div className="p-3.5 rounded-2xl bg-[#09101E] border border-[#1E293B]">
                  <div className="flex items-center gap-2 text-xs font-bold text-[#67E3F9] uppercase font-mono mb-1">
                    <Shield className="w-4 h-4 text-[#67E3F9]" />
                    <span>Multi-EHR Operations</span>
                  </div>
                  <p className="text-xs text-slate-400">
                    Scheduling workqueues, demographic scrubbing &amp; billing across Epic, Oracle Health, athenahealth &amp; MEDITECH.
                  </p>
                </div>

                <div className="p-3.5 rounded-2xl bg-[#09101E] border border-[#1E293B]">
                  <div className="flex items-center gap-2 text-xs font-bold text-[#20D9B7] uppercase font-mono mb-1">
                    <CheckCircle2 className="w-4 h-4 text-[#20D9B7]" />
                    <span>Prior Auth Mastery</span>
                  </div>
                  <p className="text-xs text-slate-400">
                    Clinical documentation assembly, payer portal submissions, and physician Peer-to-Peer setup.
                  </p>
                </div>

                <div className="p-3.5 rounded-2xl bg-[#09101E] border border-[#1E293B]">
                  <div className="flex items-center gap-2 text-xs font-bold text-amber-400 uppercase font-mono mb-1">
                    <Zap className="w-4 h-4 text-amber-400" />
                    <span>835 EDI &amp; Appeals</span>
                  </div>
                  <p className="text-xs text-slate-400">
                    Remittance parsing (CARC/RARC), root-cause grouping, and LCD/NCD medical necessity appeals.
                  </p>
                </div>
              </div>

              {/* Experience Note Banner */}
              <div className="p-4 rounded-2xl bg-gradient-to-r from-emerald-500/10 via-teal-500/5 to-[#09101E] border border-emerald-500/30 text-xs sm:text-sm text-slate-300 flex items-start gap-3">
                <Clock className="w-5 h-5 text-[#34E8B8] shrink-0 mt-0.5" />
                <div className="space-y-1.5">
                  <div>
                    <span className="font-bold text-[#F2F6FA]">Career Trajectory Note:</span>{" "}
                    Experience in UAE clinic RCM operations, now targeting US remote RCM roles — specializing in{" "}
                    <span className="font-semibold text-[#34E8B8]">Prior Auth + Denials + AR Follow-up</span>. Available to start immediately across US Eastern, Central, or Pacific clinic hours.
                  </div>
                  <div className="text-xs font-mono text-[#94A3B8]">
                    Compatible with major US EHR &amp; PM systems —{" "}
                    <span className="text-[#F2C97D]">
                      Epic, Oracle Health (Cerner), MEDITECH, athenahealth, eClinicalWorks, NextGen
                    </span>{" "}
                    — via HL7 FHIR R4 and ANSI X12 EDI.
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 4 Core Competency Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {rcmCompetencies.map((item) => {
            const Icon = item.icon;
            return (
              <motion.div
                key={item.category}
                initial={{ opacity: 1, y: 0 }}
                whileHover={{ y: -4, transition: { duration: 0.2 } }}
                className="p-6 sm:p-7 bg-[#0B1220]/80 border border-[#1E293B] hover:border-[#20D9B7]/40 rounded-2xl shadow-xl flex flex-col justify-between transition-colors"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2.5">
                      <div className="p-2.5 rounded-xl bg-[#101827] border border-[#1E293B] text-[#20D9B7]">
                        <Icon className="w-5 h-5 text-[#20D9B7]" />
                      </div>
                      <span className="text-xs font-mono font-bold uppercase tracking-wider text-slate-400">
                        {item.category}
                      </span>
                    </div>
                    <span className="text-xs font-mono font-semibold px-2.5 py-1 rounded-md bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 whitespace-nowrap shrink-0">
                      {item.badge}
                    </span>
                  </div>

                  <h4 className="text-lg font-medium text-white font-heading mb-2">
                    {item.title}
                  </h4>
                  <p className="text-sm text-slate-400 leading-relaxed font-body mb-4">
                    {item.description}
                  </p>

                  <ul className="space-y-2 border-t border-[#1E293B] pt-3.5">
                    {item.bullets.map((b, bIdx) => (
                      <li key={bIdx} className="flex items-start gap-2 text-xs text-slate-300 font-body">
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#20D9B7] shrink-0 mt-0.5" />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Hiring Callout Banner */}
        <div className="mt-14 p-6 sm:p-8 rounded-3xl bg-[#09101E] border border-emerald-500/30 shadow-2xl flex flex-col md:flex-row items-center justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-400 text-xs font-mono font-semibold uppercase mb-2">
              <Sparkles className="w-3.5 h-3.5" />
              Direct Hiring Pipeline
            </div>
            <h3 className="text-xl sm:text-2xl font-medium font-heading text-white">
              Have an open remote RCM, Prior Auth, or Denials role?
            </h3>
            <p className="text-sm text-slate-300 mt-1 max-w-2xl font-body">
              Let&apos;s schedule a 15-minute introductory call to review how my hands-on workflow and denial triage experience can accelerate your revenue recovery goals.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <a
              href="https://calendly.com/pavanraj-rcm/15min"
              target="_blank"
              rel="noopener noreferrer"
              className="px-6 py-3 rounded-xl font-mono text-sm font-semibold text-[#070B13] bg-[#20D9B7] hover:bg-[#00BFA5] flex items-center gap-2 shadow-lg shadow-[#20D9B7]/25 transition-all hover:scale-105"
            >
              <Calendar className="w-4 h-4 text-[#070B13]" />
              <span>Book 15 Min</span>
            </a>
            <a
              href="mailto:pavanraj.rcm@gmail.com"
              className="px-5 py-3 rounded-xl bg-[#101827] hover:bg-[#151F30] text-white border border-[#1E293B] text-sm font-semibold flex items-center gap-2 transition-colors"
            >
              <Mail className="w-4 h-4 text-emerald-400" />
              <span>Email Pavan</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
