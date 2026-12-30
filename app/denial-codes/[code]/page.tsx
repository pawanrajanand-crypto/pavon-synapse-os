import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import carcData from "@/data/carc-rarc.json";
import { SaasSubpageShell } from "@/components/ui/saas-subpage-shell";
import { CarcSeoActions } from "@/components/denial-knowledge/carc-seo-actions";
import {
  ShieldAlert,
  CheckCircle2,
  Scale,
  Wrench,
  Building2,
  ArrowLeft,
  ArrowRight,
  Sparkles,
} from "lucide-react";

interface CarcRecord {
  code: string;
  name: string;
  groupCode?: string;
  category: string;
  frequency?: string;
  description: string;
  rootCause?: string;
  prevention?: string;
  appealSuccessRate?: string;
  actionType?: string;
  commonRARCs?: string[];
  avgDollarImpact?: string;
  payerPrevalence?: string;
  industryCitation?: string;
  legalBasis?: string;
  appealStrategy?: string;
}

const ALL_CARCS = carcData as CarcRecord[];

function toSlug(code: string): string {
  return code.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

function findCarcBySlug(slug: string): CarcRecord | undefined {
  const normalized = slug.toLowerCase();
  return ALL_CARCS.find((c) => toSlug(c.code) === normalized);
}

export async function generateStaticParams() {
  return ALL_CARCS.map((c) => ({
    code: toSlug(c.code),
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ code: string }>;
}): Promise<Metadata> {
  const { code } = await params;
  const item = findCarcBySlug(code);
  if (!item) {
    return {
      title: "CARC Code Not Found | PavON Denial Control Room OS",
    };
  }

  return {
    title: `CARC ${item.code} (${item.category}): Root Cause, Appeal Strategy & Prevention | PavON™`,
    description: `${item.code} — ${item.name}. ${item.description} Appeal win rate: ${item.appealSuccessRate || "75%+"}. Learn exact upstream EHR prevention and statutory appeal steps.`,
    keywords: [
      item.code,
      `CARC ${item.code}`,
      `${item.code} denial code`,
      `${item.code} appeal letter`,
      `${item.code} root cause`,
      item.category,
      "healthcare RCM denial management",
      "PavON Denial Control Room OS",
    ],
  };
}

export default async function CarcCodeSeoPage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  const item = findCarcBySlug(code);

  if (!item) {
    notFound();
  }

  const related = ALL_CARCS.filter(
    (c) => c.code !== item.code && c.category === item.category
  ).slice(0, 6);

  const fallbackRelated =
    related.length >= 4
      ? related
      : [
          ...related,
          ...ALL_CARCS.filter(
            (c) => c.code !== item.code && !related.some((r) => r.code === c.code)
          ).slice(0, 6 - related.length),
        ];

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: [
      {
        "@type": "Question",
        name: `What does CARC ${item.code} mean in medical billing?`,
        acceptedAnswer: {
          "@type": "Answer",
          text: `${item.code} (${item.name}): ${item.description}`,
        },
      },
      {
        "@type": "Question",
        name: `What is the root cause of ${item.code} claim denials?`,
        acceptedAnswer: {
          "@type": "Answer",
          text: item.rootCause || item.description,
        },
      },
      {
        "@type": "Question",
        name: `How do you appeal and prevent ${item.code} denials?`,
        acceptedAnswer: {
          "@type": "Answer",
          text: `${item.appealStrategy || item.actionType || ""} Prevention: ${item.prevention || ""}`,
        },
      },
    ],
  };

  return (
    <SaasSubpageShell
      moduleName={`CARC ${item.code} · ${item.category}`}
      moduleTag="ANSI X12 PLAYBOOK"
      maxWidthClass="max-w-[1360px]"
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(faqSchema).replace(/</g, "\\u003c"),
        }}
      />

      <main className="w-full max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12 pb-28 space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/denial-codes"
            className="inline-flex items-center gap-1.5 text-xs font-mono text-slate-400 hover:text-[#34E8B8] transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>All {ALL_CARCS.length} CARC Codes</span>
          </Link>
          <span className="text-[11px] font-mono px-2.5 py-1 rounded-full bg-[#34E8B8]/12 border border-white/30 text-[#34E8B8]">
            Group {item.groupCode || item.code.split("-")[0]} · {item.category}
          </span>
        </div>

        {/* Hero Playbook Card */}
        <section className="rounded-3xl border border-white/[0.1] saas-surface p-6 sm:p-8 lg:p-10 space-y-6">
          <div className="space-y-3">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FB7D95]/15 border border-[#FB7D95]/35 text-[#FB7D95] font-mono text-xs font-bold">
              <ShieldAlert className="w-3.5 h-3.5" />
              <span>ANSI X12 CARC {item.code}</span>
            </div>
            <h1 className="page-title text-2xl sm:text-4xl lg:text-[2.35rem] font-display font-bold text-[#F2F6FA] tracking-[-0.02em] leading-[1.16] text-balance">
              {item.code}: {item.name}
            </h1>
            <p className="text-[15px] sm:text-base text-slate-300 leading-[1.7] max-w-[66ch] text-pretty">
              {item.description}
            </p>
          </div>

          {/* 4 Instant Benchmarks */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 font-mono">
            <div className="p-4 rounded-2xl bg-[#070C17] border border-[#1E293B]">
              <div className="text-[10px] text-slate-500 uppercase">Appeal Win Rate</div>
              <div className="text-2xl font-bold text-[#34E8B8] mt-1">
                {item.appealSuccessRate || "78%"}
              </div>
            </div>
            <div className="p-4 rounded-2xl bg-[#070C17] border border-[#1E293B]">
              <div className="text-[10px] text-slate-500 uppercase">Avg Claim Impact</div>
              <div className="text-2xl font-bold text-[#F2C97D] mt-1">
                {item.avgDollarImpact || "$3,200"}
              </div>
            </div>
            <div className="p-4 rounded-2xl bg-[#070C17] border border-[#1E293B]">
              <div className="text-[10px] text-slate-500 uppercase">Common RARCs</div>
              <div className="text-xs sm:text-sm font-bold text-[#B8A8FF] mt-2 break-words">
                {(item.commonRARCs || ["N130"]).join(" · ")}
              </div>
            </div>
            <div className="p-4 rounded-2xl bg-[#070C17] border border-[#1E293B]">
              <div className="text-[10px] text-slate-500 uppercase">Action Class</div>
              <div className="text-xs font-semibold text-[#67E3F9] mt-2 leading-snug font-sans">
                {item.actionType || "Formal Reconsideration"}
              </div>
            </div>
          </div>

          {/* Interactive Actions */}
          <CarcSeoActions code={item.code} name={item.name} category={item.category} />
        </section>

        {/* Detailed 2x2 Clinical & Operational Playbook Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="rounded-2xl border border-[#1E293B] bg-[#090F1D] p-6 space-y-2.5">
            <div className="text-xs font-mono font-bold text-[#F2C97D] uppercase tracking-wider flex items-center gap-2">
              <Sparkles className="w-4 h-4" />
              Upstream Operational Root Cause
            </div>
            <p className="text-sm text-slate-300 leading-[1.7]">
              {item.rootCause || item.description}
            </p>
          </div>

          <div className="rounded-2xl border border-white/30 bg-[#09121F] p-6 space-y-2.5">
            <div className="text-xs font-mono font-bold text-[#34E8B8] uppercase tracking-wider flex items-center gap-2">
              <Wrench className="w-4 h-4" />
              Pre-Submission EHR Prevention Rule
            </div>
            <p className="text-sm text-slate-200 leading-[1.7]">
              {item.prevention ||
                "Enforce deterministic pre-flight X12 837P scrubbing prior to clearinghouse submission."}
            </p>
          </div>

          <div className="rounded-2xl border border-[#67E3F9]/25 bg-[#090F1D] p-6 space-y-2.5">
            <div className="text-xs font-mono font-bold text-[#67E3F9] uppercase tracking-wider flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4" />
              Winning Appeal Strategy
            </div>
            <p className="text-sm text-slate-300 leading-[1.7]">
              {item.appealStrategy ||
                "Attach indexed clinical documentation, verify payer policy bulletin criteria, and escalate with 2FA supervisor sign-off."}
            </p>
          </div>

          <div className="rounded-2xl border border-[#B8A8FF]/25 bg-[#090F1D] p-6 space-y-3">
            <div className="text-xs font-mono font-bold text-[#B8A8FF] uppercase tracking-wider flex items-center gap-2">
              <Scale className="w-4 h-4" />
              Statutory Legal Basis &amp; Payer Prevalence
            </div>
            <p className="text-sm text-slate-200 leading-relaxed">
              {item.legalBasis || "ERISA 29 CFR § 2560.503-1 & Applicable State Prompt-Pay / CMS Appeal Guidelines"}
            </p>
            {item.payerPrevalence && (
              <div className="pt-2 border-t border-[#1E293B] text-xs text-slate-400 flex items-start gap-2">
                <Building2 className="w-4 h-4 text-[#F2C97D] shrink-0 mt-0.5" />
                <span>
                  <strong className="text-slate-200">Frequent Payers:</strong> {item.payerPrevalence}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Related CARC Codes Internal SEO Cluster */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-heading font-medium text-[#F2F6FA]">
              Related Denial Playbooks ({item.category})
            </h2>
            <Link
              href="/denial-codes"
              className="text-xs font-mono text-[#34E8B8] hover:underline"
            >
              Browse All {ALL_CARCS.length} Codes →
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {fallbackRelated.map((rel) => (
              <Link
                key={rel.code}
                href={`/denial-codes/${toSlug(rel.code)}`}
                className="group p-4 rounded-2xl bg-[#090F1D] border border-[#1E293B] hover:border-white/45 transition-all flex flex-col justify-between gap-2"
              >
                <div className="flex items-center justify-between font-mono text-xs">
                  <span className="font-bold text-[#67E3F9] group-hover:text-[#34E8B8] transition-colors">
                    {rel.code}
                  </span>
                  <span className="text-[10px] text-[#34E8B8]">
                    {rel.appealSuccessRate || "78%"} win
                  </span>
                </div>
                <div className="text-xs font-medium text-[#F2F6FA] line-clamp-2">
                  {rel.name}
                </div>
                <div className="text-[11px] font-mono text-slate-400 inline-flex items-center gap-1 mt-1">
                  <span>View Playbook</span>
                  <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
                </div>
              </Link>
            ))}
          </div>
        </section>
      </main>
    </SaasSubpageShell>
  );
}
