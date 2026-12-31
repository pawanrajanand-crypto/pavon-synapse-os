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
import { ProductTour } from "@/components/ui/product-tour";
import { ScrollDepthBeam } from "@/components/ui/scroll-depth-beam";

export default function Home() {
  return (
    <main className="min-h-screen max-w-[100vw] overflow-x-clip bg-[#04070F] text-[#F2F6FA] flex flex-col selection:bg-[#34E8B8]/30 selection:text-white relative">
      {/* 7D Top Scroll-Depth Laser Progress Beam */}
      <ScrollDepthBeam />

      {/* Interactive Guided Product Tour Overlay */}
      <ProductTour />

      {/* Command-Deck Navigation Bar (Chrome Shield Logo + G1-G6 + ⌘K) */}
      <NavbarSection />

      {/* 1) Hero — Fanned Denial Code Cards */}
      <FannedHeroSection />

      {/* 2) 6 Gates — One Fanned Card Per Gate */}
      <FannedGatesSection />

      {/* 3) Sandbox / Simulator Cards + Live Working Workbench Engines */}
      <FannedSandboxHeaderSection />
      <DeferredWorkbenchSection />

      {/* 4) Offers — $30 Queue Review, $299 / $599 / $999 Audits, $25/hr Specialist */}
      <FannedOffersSection />

      {/* 5) Pricing Cards — Free Sandbox + Stripe & Pilot Tiers */}
      <FannedPricingSection />

      {/* 6) Founder Card + Verifiable Proof Cards */}
      <FannedFounderProofSection />

      {/* 7) Final CTA Card */}
      <FannedFinalCtaSection />

      <FooterSection />
    </main>
  );
}
