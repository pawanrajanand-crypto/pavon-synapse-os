import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "835 Leakage and Cash Acceleration Estimator | PavON Denial Control Room",
  description: "Model annual denial leakage prevented and A/R days reduced from claim volume, reimbursement and denial rate. Illustrative estimates, not guarantees.",
};

export default function RouteLayout({ children }: { children: ReactNode }) {
  return children;
}
