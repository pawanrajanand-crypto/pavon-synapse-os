import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Causal Root-Cause Analysis | PavON Denial Control Room",
  description: "Interactive walkthrough of how upstream operational breakdowns become claim denials, and how causal root-cause analysis traces them. Synthetic, zero-PHI sandbox.",
};

export default function RouteLayout({ children }: { children: ReactNode }) {
  return children;
}
