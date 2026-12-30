import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Pre-Clearinghouse Denial Prevention | PavON Denial Control Room",
  description: "Six-gate 837P pre-flight scrubbing concepts: NPI, prior auth, NCCI modifiers, medical necessity, timely filing and duplicate checks. Synthetic, zero-PHI sandbox.",
};

export default function RouteLayout({ children }: { children: ReactNode }) {
  return children;
}
