"use client";

import React from "react";
import { CausalTreeScrollytelling } from "@/components/rca/causal-tree-scrollytelling";
import { RcaWorkspace } from "@/components/rca/rca-workspace";

export function RcaDeepdiveSection() {
  return (
    <section id="rca" className="py-12 bg-[#070B13] border-b border-[#1E293B] relative font-sans">
      {/* Causal Circuit Tree Scrollytelling Experience with Personalized Website Logo */}
      <CausalTreeScrollytelling />

      {/* Role-Aware RCA Intelligence Operational Workspace */}
      <RcaWorkspace />
    </section>
  );
}
