"use client";

import React from "react";
import Link from "next/link";
import { Bot, FileSpreadsheet, ShieldCheck, ArrowRight } from "lucide-react";

interface CarcSeoActionsProps {
  code: string;
  name: string;
  category: string;
}

export function CarcSeoActions({ code, name, category }: CarcSeoActionsProps) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <button
        type="button"
        onClick={() =>
          window.dispatchEvent(
            new CustomEvent("dcr:ask-pavon", {
              detail: {
                query: `Draft a formal payer appeal letter and upstream EHR prevention checklist for ${code} (${name}).`,
              },
            })
          )
        }
        className="saas-cta-shimmer px-5 py-3 rounded-xl bg-gradient-to-r from-[#34E8B8] to-[#67E3F9] text-[#060B14] font-mono font-bold text-xs inline-flex items-center gap-2 shadow-[0_6px_24px_rgba(52,232,184,0.28)] cursor-pointer transition-all"
      >
        <Bot className="w-4 h-4" />
        <span>Draft {code} Appeal With PavON AI</span>
      </button>

      <button
        type="button"
        onClick={() =>
          window.dispatchEvent(
            new CustomEvent("dcr:open-audit-modal", {
              detail: {
                source: `SEO Page ${code}`,
                primaryPain: `${code} (${category})`,
              },
            })
          )
        }
        className="px-4 py-3 rounded-xl liquid-glass-pill border border-[#34E8B8]/35 hover:border-[#34E8B8]/70 text-[#34E8B8] hover:text-white font-mono font-semibold text-xs inline-flex items-center gap-2 cursor-pointer transition-colors"
      >
        <FileSpreadsheet className="w-4 h-4" />
        <span>Request Free 835 Audit for {code}</span>
      </button>

      <Link
        href="/#pre-clearinghouse"
        className="px-4 py-3 rounded-xl bg-[#0D1628] hover:bg-[#142038] border border-[#1E293B] text-slate-200 font-mono text-xs inline-flex items-center gap-1.5 transition-colors"
      >
        <ShieldCheck className="w-4 h-4 text-[#67E3F9]" />
        <span>Test 6-Gate 837P Firewall</span>
        <ArrowRight className="w-3.5 h-3.5" />
      </Link>
    </div>
  );
}
