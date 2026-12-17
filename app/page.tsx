import React from "react";
import dynamic from "next/dynamic";
import { NavbarSection } from "@/components/sections/navbar-section";
import { HeroSection } from "@/components/sections/hero-section";
import { IntegrationsMarquee } from "@/components/sections/integrations-marquee";
import { SaasBentoSection } from "@/components/sections/saas-bento-section";
import { AgentWorkforceSection } from "@/components/sections/agent-workforce-section";
import { PayerClearanceSection } from "@/components/sections/payer-clearance-section";
import { CompetitorComparisonSection } from "@/components/sections/competitor-comparison-section";
import { ClientPilotSection } from "@/components/sections/client-pilot-section";
import { SaasPricingSection } from "@/components/sections/saas-pricing-section";
import { SecurityComplianceSection } from "@/components/sections/security-compliance-section";
import { SaasArchitectStrip } from "@/components/sections/saas-architect-strip";
import { FinalCtaSection } from "@/components/sections/final-cta-section";
import { FooterSection } from "@/components/sections/footer-section";
import { Scroll3DHud } from "@/components/ui/scroll-3d-hud";
import { ProductTour } from "@/components/ui/product-tour";

// Unified 5-Engine Interactive Cloud Sandbox dynamically loaded for fast TTI
const SaasWorkbenchSection = dynamic(
  () =>
    import("@/components/sections/saas-workbench-section").then(
      (mod) => mod.SaasWorkbenchSection
    ),
  {
    loading: () => (
      <div className="py-24 flex items-center justify-center bg-[#060A13]">
        <div className="w-8 h-8 rounded-full border-2 border-[#34E8B8] border-t-transparent animate-spin" />
      </div>
    ),
  }
);

const RoiCalculatorSection = dynamic(
  () =>
    import("@/components/sections/roi-calculator-section").then(
      (mod) => mod.RoiCalculatorSection
    ),
  {
    loading: () => (
      <div className="py-24 flex items-center justify-center bg-[#070B13]">
        <div className="w-8 h-8 rounded-full border-2 border-[#67E3F9] border-t-transparent animate-spin" />
      </div>
    ),
  }
);

export default function Home() {
  return (
    <main className="min-h-screen max-w-[100vw] overflow-x-clip bg-[#05070B] text-[#F5F5F7] flex flex-col selection:bg-[#34E8B8]/30 selection:text-white relative">
      {/* Spatial Scroll Progress & Section Navigator */}
      <Scroll3DHud />

      {/* Interactive 60-Second Guided Product Tour Overlay */}
      <ProductTour />

      {/* Glassmorphic SaaS Command Topbar */}
      <NavbarSection />

      {/* 01 · SaaS Product Hero + Rapid 16-Code CARC Flip + Border-Beam Neural Synapse Console */}
      <HeroSection />

      {/* Native Multi-EHR & Clearinghouse Interoperability Ribbon */}
      <IntegrationsMarquee />

      {/* 02 · Autonomous Control Plane: Animated Dataflow Beam + Telemetry Deltas + 6-Tile Bento */}
      <SaasBentoSection />

      {/* 03 · Named Agentic RCM Workforce (VERA · AEGIS · STRIKER · PavON — Capacity Creation) */}
      <AgentWorkforceSection />

      {/* 04 · Unified Interactive Cloud Sandbox (6 Live Engines via Spring Magnetic Dock) */}
      <SaasWorkbenchSection />

      {/* 05 · Live Payer Friction Leaderboard & 270/271 + 278 Clearance Simulator */}
      <PayerClearanceSection />

      {/* 06 · Market Positioning & Buyer-Role Fit Matrix (BPO, CFO, VP RCM & CIO) */}
      <CompetitorComparisonSection />

      {/* 07 · Real-Time Revenue Yield & Payback ROI Modeler */}
      <RoiCalculatorSection />

      {/* 09 · 30-Day Non-Invasive Rollout Roadmap & Interactive 14-Day Client Pilot Builder */}
      <ClientPilotSection />

      {/* 10 · SaaS Deployment Plans (Annual/Monthly Spring Switch + Border-Beam Tier) */}
      <SaasPricingSection />

      {/* 11 · Zero-Retention Security Enclave & Human-in-the-Loop Governance */}
      <SecurityComplianceSection />

      {/* 12 · Compact Product Architect Card (Pavan Raj. G) + SaaS Conversion CTA + Footer */}
      <SaasArchitectStrip />
      <FinalCtaSection />
      <FooterSection />
    </main>
  );
}
