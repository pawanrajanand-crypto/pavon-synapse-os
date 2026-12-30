import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "CARC & RARC Denial Code Index and Appeals Studio | PavON Denial Control Room",
  description: "Searchable index of 100 CARC and 45 RARC denial codes with root causes, cure steps, timely filing and appeal letter tools. Synthetic, zero-PHI sandbox.",
};

export default function RouteLayout({ children }: { children: ReactNode }) {
  return children;
}
