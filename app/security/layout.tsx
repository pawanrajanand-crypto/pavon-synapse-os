import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Security and Zero-PHI Architecture | PavON Denial Control Room",
  description: "How the sandbox handles data: Safe Harbor de-identification, zero retention, encryption design and what is not yet certified.",
};

export default function RouteLayout({ children }: { children: ReactNode }) {
  return children;
}
