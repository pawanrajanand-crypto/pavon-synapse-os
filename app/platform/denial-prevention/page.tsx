"use client";

import React from "react";
import { SaasSubpageShell } from "@/components/ui/saas-subpage-shell";
import { BentoCapabilities } from "@/components/sections/bento-capabilities";

export default function DenialPreventionPage() {
  return (
    <SaasSubpageShell
      moduleName="Pre-Flight Denial Prevention Suite"
      moduleTag="6-MODULE ENGINE"
    >
      <BentoCapabilities headingAs="h1" />
    </SaasSubpageShell>
  );
}
