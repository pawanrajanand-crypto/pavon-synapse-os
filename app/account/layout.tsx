import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Account and Billing | PavON Denial Control Room",
  description: "Sign in and manage your PavON Denial Control Room account and subscription.",
  robots: { index: false, follow: false },
};

export default function RouteLayout({ children }: { children: ReactNode }) {
  return children;
}
