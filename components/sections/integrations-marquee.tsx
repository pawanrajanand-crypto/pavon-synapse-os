"use client";

import React from "react";
import { Layers } from "lucide-react";

const ECOSYSTEM_NODES = [
  { name: "Epic Resolute & Cadence", protocol: "FHIR R4 / EDI", accent: "#34E8B8" },
  { name: "Oracle Health (Cerner)", protocol: "Millennium API", accent: "#67E3F9" },
  { name: "athenahealth Collector", protocol: "276 / 277 Sync", accent: "#B8A8FF" },
  { name: "MEDITECH Expanse", protocol: "HL7 / X12 5010", accent: "#34E8B8" },
  { name: "eClinicalWorks PM", protocol: "837P Pre-Scrub", accent: "#67E3F9" },
  { name: "NextGen Enterprise", protocol: "Workqueue API", accent: "#F2C97D" },
  { name: "Availity Essentials", protocol: "270 / 278 Gateway", accent: "#34E8B8" },
  { name: "Waystar Clearinghouse", protocol: "835 ERA Stream", accent: "#67E3F9" },
  { name: "Optum / Change EDI", protocol: "277CA Telemetry", accent: "#B8A8FF" },
  { name: "CMS-0057-F PAS", protocol: "FHIR Da Vinci", accent: "#F2C97D" },
];

export function IntegrationsMarquee() {
  const doubled = [...ECOSYSTEM_NODES, ...ECOSYSTEM_NODES];

  return (
    <section
      id="integrations"
      aria-label="Supported EHR and Clearinghouse Protocols"
      className="py-7 sm:py-9 bg-[#060A13] border-b border-[#1E293B] relative overflow-hidden"
    >
      <div className="w-full max-w-[1160px] mx-auto px-4 sm:px-6 lg:px-8 mb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div className="inline-flex items-center gap-2 text-[11px] font-mono font-semibold uppercase tracking-widest text-slate-400">
          <Layers className="w-3.5 h-3.5 text-[#34E8B8]" />
          <span>Standards-Based X12 &amp; FHIR R4 · Zero Rip-and-Replace</span>
        </div>
        <span className="text-[11px] font-mono text-slate-500">
          Compatible via HL7 FHIR R4 · ANSI X12 837P / 835 / 270 / 278 · SFTP
        </span>
      </div>

      {/* Smooth Fading-Edge SaaS Logo Ribbon */}
      <div className="relative overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)]">
        <div className="flex w-max gap-3 animate-saas-marquee py-1">
          {doubled.map((node, idx) => (
            <div
              key={`${node.name}-${idx}`}
              className="shrink-0 flex items-center gap-3 px-4 py-2.5 rounded-xl bg-[#0B1220] border border-[#1E293B] hover:border-white/45 transition-colors"
            >
              <span
                className="w-2 h-2 rounded-full shrink-0"
                style={{ backgroundColor: node.accent }}
              />
              <span className="font-heading font-medium text-xs sm:text-[13px] text-[#F2F6FA] whitespace-nowrap">
                {node.name}
              </span>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-[#101A2D] text-slate-400 border border-[#1E293B] whitespace-nowrap">
                {node.protocol}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
