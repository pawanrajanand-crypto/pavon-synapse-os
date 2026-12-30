"use client";

import React from "react";
import { SaasSubpageShell } from "@/components/ui/saas-subpage-shell";
import { CausalTreeScrollytelling } from "@/components/rca/causal-tree-scrollytelling";
import { RcaWorkspace } from "@/components/rca/rca-workspace";

export default function RcaPage() {
  return (
    <SaasSubpageShell
      moduleName="Causal Root-Cause Graph"
      moduleTag="ROOT-CAUSE ANALYSIS"
    >
      <main className="pb-16">
        <CausalTreeScrollytelling />
        <RcaWorkspace />
      </main>
    </SaasSubpageShell>
  );
}
