import type { Metadata } from "next";
import { SaasSubpageShell } from "@/components/ui/saas-subpage-shell";
import { PolicyAppealWorkspace } from "@/components/appeals/policy-appeal-workspace";

export const metadata: Metadata = {
  title: "Policy-Anchored AI Appeal Engine | PavON™ Denial Control Room OS",
  description:
    "Upload X12 835 remittances, run pgvector Hybrid RRF policy verification with request-scoped PHI scrubbing, inspect missing clinical evidence flags, and export bookmarked appeal PDF packets.",
};

export default function AppealsEnginePage() {
  return (
    <SaasSubpageShell
      moduleName="Policy-Anchored AI Appeal Engine"
      moduleTag="pgvector RRF · PHI Scrub · WeasyPrint PDF"
    >
      <main className="w-full max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <PolicyAppealWorkspace />
      </main>
    </SaasSubpageShell>
  );
}
