import React from "react";
import { NavbarSection } from "@/components/sections/navbar-section";
import {
  FannedHeroSection,
  FannedGatesSection,
  FannedSandboxHeaderSection,
  FannedOffersSection,
  FannedPricingSection,
  FannedFounderProofSection,
  FannedFinalCtaSection,
} from "@/components/sections/fanned-site-sections";
import { DeferredWorkbenchSection } from "@/components/sections/deferred-home-sections";
import { FooterSection } from "@/components/sections/footer-section";

export default function Home() {
  return (
    <main className="lg-page-root relative min-h-screen max-w-[100vw] overflow-x-clip flex flex-col pb-24 lg:pb-0 selection:bg-[#14C8B4]/30 selection:text-[#F2FAF8]">
      {/* Fixed Living Aurora Backdrop — Real Glass Transparency & Blur Shows Over This Everywhere */}
      <div
        aria-hidden="true"
        className="fixed inset-0 z-0 pointer-events-none overflow-hidden bg-[#06121F]"
      >
        <div className="lg-bg-grid absolute inset-0 opacity-70" />
        <div
          className="lg-blob-teal absolute -top-[14%] -left-[10%] w-[62vw] h-[62vw] max-w-[780px] max-h-[780px] rounded-full"
        />
        <div
          className="lg-blob-cyan absolute top-[22%] -right-[14%] w-[56vw] h-[56vw] max-w-[720px] max-h-[720px] rounded-full"
        />
        <div
          className="lg-blob-violet absolute bottom-[-16%] left-[20%] w-[60vw] h-[60vw] max-w-[760px] max-h-[760px] rounded-full"
        />
        {/* Subtle orbital ellipses behind the entire canvas */}
        <svg
          viewBox="0 0 1440 900"
          preserveAspectRatio="xMidYMid slice"
          className="absolute inset-0 w-full h-full opacity-[0.14]"
          fill="none"
        >
          <ellipse cx="720" cy="450" rx="560" ry="260" stroke="#38BDF8" strokeWidth="1" strokeDasharray="4 10" />
          <ellipse cx="720" cy="450" rx="760" ry="380" stroke="#14C8B4" strokeWidth="0.8" />
        </svg>
      </div>

      {/* Foreground Content Layer */}
      <div className="relative z-10 flex flex-col flex-1">
        {/* Floating Glass Pill Nav (Desktop) + iPhone Bottom Glass Tab Bar (Mobile) */}
        <NavbarSection />

        {/* 1) Hero Fan */}
        <FannedHeroSection />

        {/* 2) 6 Gates Fan */}
        <FannedGatesSection />

        {/* 3) Sandbox Fan + Working Engines Workbench */}
        <FannedSandboxHeaderSection />
        <DeferredWorkbenchSection />

        {/* 4) Offers Fan ($30 / $299 / $599 / $999 / $25/hr) */}
        <FannedOffersSection />

        {/* 5) Pricing Fan (Waitlist Pilot Pricing Only) */}
        <FannedPricingSection />

        {/* 6) Founder + Verifiable Proof Fan */}
        <FannedFounderProofSection />

        {/* 7) Final CTA Fan */}
        <FannedFinalCtaSection />

        <FooterSection />
      </div>
    </main>
  );
}
