import type { Metadata } from "next";
import { SaasSubpageShell } from "@/components/ui/saas-subpage-shell";
import { ArCommandWorkspace } from "@/components/ar/ar-command-workspace";

export const metadata: Metadata = {
  title: "A/R Command Center — Underpayments, 276/277 Status & Bank Tie-Out | PavON",
  description:
    "US Healthcare A/R recovery workspace: contract fee-schedule underpayment audit, 276/277 claim status tracking, timely-filing alerts, and 835-to-bank BPR/PLB tie-out.",
};

export default function ArCommandPage() {
  return (
    <SaasSubpageShell
      moduleName="A/R Command Center"
      moduleTag="UNDERPAYMENTS · 276/277 · BPR/PLB"
    >
      <main className="w-full max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <ArCommandWorkspace />
      </main>
    </SaasSubpageShell>
  );
}
