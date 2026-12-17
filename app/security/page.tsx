"use client";

import React from "react";
import { SaasSubpageShell } from "@/components/ui/saas-subpage-shell";
import { SecurityComplianceSection } from "@/components/sections/security-compliance-section";

export default function SecurityPage() {
  return (
    <SaasSubpageShell
      moduleName="Trust & Zero-Retention Enclave"
      moduleTag="SAFE HARBOR SPEC"
      maxWidthClass="max-w-[1360px]"
    >
      <SecurityComplianceSection headingAs="h1" />
    </SaasSubpageShell>
  );
}
