"use client";

import dynamic from "next/dynamic";

export const DeferredWorkbenchSection = dynamic(
  () =>
    import("@/components/sections/saas-workbench-section").then(
      (mod) => mod.SaasWorkbenchSection
    ),
  {
    ssr: false,
    loading: () => (
      <section
        id="workspace"
        className="min-h-[1180px] py-16 flex items-start justify-center bg-[#05070B] border-b border-slate-900/[0.06] dark:border-white/[0.06]"
      >
        <div className="pt-20 w-8 h-8 rounded-full border-2 border-white/70 border-t-transparent animate-spin" />
      </section>
    ),
  }
);

export const DeferredRoiSection = dynamic(
  () =>
    import("@/components/sections/roi-calculator-section").then(
      (mod) => mod.RoiCalculatorSection
    ),
  {
    ssr: false,
    loading: () => (
      <section
        id="roi"
        className="min-h-[680px] py-16 flex items-start justify-center bg-[#05070B] border-b border-slate-900/[0.06] dark:border-white/[0.06]"
      >
        <div className="pt-20 w-8 h-8 rounded-full border-2 border-[#67E3F9] border-t-transparent animate-spin" />
      </section>
    ),
  }
);
