"use client";

import React from "react";
import { SaasSubpageShell } from "@/components/ui/saas-subpage-shell";
import { RoiCalculatorSection } from "@/components/sections/roi-calculator-section";

export default function RoiPage() {
  return (
    <SaasSubpageShell
      moduleName="Revenue Yield & ROI Modeler"
      moduleTag="FINANCIAL ENGINE"
      maxWidthClass="max-w-[1720px]"
    >
      <RoiCalculatorSection headingAs="h1" />
    </SaasSubpageShell>
  );
}
