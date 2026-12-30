import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Prioritized Denial Work Queue Dashboard | PavON Denial Control Room",
  description: "Demo dashboard of a prioritized denial work queue, expected-yield ranking and 835 audit views. All data is synthetic.",
};

export default function RouteLayout({ children }: { children: ReactNode }) {
  return children;
}
