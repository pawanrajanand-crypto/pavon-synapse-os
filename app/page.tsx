import React from "react";
import { NavbarSection } from "@/components/sections/navbar-section";
import { HeroSection } from "@/components/sections/hero-section";
import { IntegrationsMarquee } from "@/components/sections/integrations-marquee";
import { RcmLifecycleSection } from "@/components/sections/rcm-lifecycle-section";
import { PayerClearanceSection } from "@/components/sections/payer-clearance-section";
import { SaasBentoSection } from "@/components/sections/saas-bento-section";
import { AgentWorkforceSection } from "@/components/sections/agent-workforce-section";
import { CompetitorComparisonSection } from "@/components/sections/competitor-comparison-section";
import { ClientPilotSection } from "@/components/sections/client-pilot-section";
import { SaasPricingSection } from "@/components/sections/saas-pricing-section";
import { SecurityComplianceSection } from "@/components/sections/security-compliance-section";
import { SaasArchitectStrip } from "@/components/sections/saas-architect-strip";
import { FinalCtaSection } from "@/components/sections/final-cta-section";
import { FooterSection } from "@/components/sections/footer-section";
import { Scroll3DHud } from "@/components/ui/scroll-3d-hud";
import { ProductTour } from "@/components/ui/product-tour";
import {
  DeferredWorkbenchSection,
  DeferredRoiSection,
} from "@/components/sections/deferred-home-sections";

export default function Home() {
  return (
    <main className="min-h-screen max-w-[100vw] overflow-x-clip bg-[#05070B] text-[#F5F5F7] flex flex-col selection:bg-[#34E8B8]/30 selection:text-white relative">
      {/* Spatial Scroll Progress & Chronological RCM Section Navigator */}
      <Scroll3DHud />

      {/* Interactive 60-Second Guided Product Tour Overlay */}
      <ProductTour />

      {/* Glassmorphic SaaS Command Topbar */}
      <NavbarSection />

      {/* 01 · Hero Control Deck + 3D 6-Gate Firewall + KPI Telemetry Strip */}
      <HeroSection />

      {/* Native Multi-EHR & Clearinghouse Interoperability Ribbon */}
      <IntegrationsMarquee />

      {/* 02 · Structured 5-Stage End-to-End US Healthcare RCM Cycle Master Navigator */}
      <RcmLifecycleSection />

      {/* 03 · RCM Stage 01 — Front-End Patient Access, 270/271 Eligibility & 278 Prior Auth Clearance */}
      <PayerClearanceSection />

      {/* 04 · RCM Stage 02 — Autonomous Control Plane + Governance King Card */}
      <SaasBentoSection />

      {/* 05 · Named Agentic RCM Workforce (VERA · AEGIS · STRIKER · PavON) */}
      <AgentWorkforceSection />

      {/* 06 · RCM Stages 02–05 — Unified 7-Engine Cloud Sandbox (Queue Yield · 837P · 9-Bot · Policy Appeals · PavON · FHIR · 835) */}
      <DeferredWorkbenchSection />

      {/* 07 · Executive Business Case: Market Positioning, ROI Modeler, 30-Day Pilot & Plans */}
      <CompetitorComparisonSection />
      <DeferredRoiSection />
      <ClientPilotSection />
      <SaasPricingSection />

      {/* 08 · Cryptographic Vault (AES-256-GCM · RBAC · RAM tmpfs) & Architect Sign-Off */}
      <SecurityComplianceSection />
      <SaasArchitectStrip />
      <FinalCtaSection />
      <FooterSection />
    </main>
  );
}
