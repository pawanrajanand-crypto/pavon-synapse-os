import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Inter, JetBrains_Mono } from "next/font/google";
import { Cursor3D } from "@/components/ui/cursor-3d";
import { LiquidGlassOptics } from "@/components/ui/liquid-glass-optics";
import { AiVoiceChatBot } from "@/components/ui/ai-voice-chat-bot";
import { CommandPalette } from "@/components/ui/command-palette";
import { AuditLeadModal } from "@/components/ui/audit-lead-modal";
import { AuthModal } from "@/components/ui/auth-modal";
import { AuthProvider } from "@/components/context/auth-context";
import { AiModeProvider } from "@/components/context/ai-mode-context";
import { ThemeProvider } from "@/components/context/theme-context";
import "./globals.css";

const plusJakartaSans = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  display: "swap",
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://denial-control-room-os.netlify.app"),
  title: "PavON™ — Denial Control Room OS | Autonomous Healthcare RCM & Pre-Adjudication AI",
  description:
    "PavON Denial Control Room OS architected by Pavan Raj. G. Autonomous 6-Gate X12 837P firewall, agentic payer counter-AI, CMS-0057-F FHIR R4 lab, 79 CARC/30 RARC engine, and multi-claim 835 audit recovery for medical billing companies, clinics & health systems.",
  keywords: [
    "Denial Control Room",
    "Autonomous RCM SaaS",
    "Healthcare Revenue Intelligence",
    "Pre-Flight 837P Scrubber",
    "CMS-0057-F FHIR R4",
    "Pavan Raj. G",
    "Multi-EHR RCM",
    "Epic Resolute",
    "Oracle Health Cerner",
    "athenahealth RCM",
    "Prior Authorization AI",
    "Denials Management Platform",
    "CARC RARC Engine",
    "ANSI X12 835 837",
  ],
  authors: [{ name: "Pavan Raj. G" }],
  openGraph: {
    title: "Denial Control Room OS — Autonomous Healthcare RCM & Denial Prevention SaaS",
    description:
      "Deterministic 6-Gate 837P firewall, agentic payer counter-AI, CMS-0057-F FHIR lab, and sub-140ms causal remittance intelligence.",
    type: "website",
    locale: "en_US",
    images: [
      {
        url: "/images/Healthcare Denial Management AI Dashboard.png",
        width: 1200,
        height: 630,
        alt: "Denial Control Room OS Console",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Denial Control Room OS — Autonomous Healthcare RCM Platform",
    description:
      "Prevent claim denials before adjudication with 6-Gate X12 837P scrubbing, agentic counter-bot defense & FHIR R4 automation.",
    images: ["/images/Healthcare Denial Management AI Dashboard.png"],
  },
  robots: {
    index: true,
    follow: true,
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Person",
      "@id": "https://denial-control-room-os.netlify.app/#pavan-raj",
      "name": "Pavan Raj. G",
      "jobTitle": "End-to-End Revenue Cycle Management Specialist",
      "knowsAbout": [
        "Multi-EHR RCM (Epic, Oracle Health, MEDITECH, athenahealth, eClinicalWorks, NextGen)",
        "HL7 FHIR R4 & ANSI X12 EDI",
        "Prior Authorization (278)",
        "ANSI X12 835 Remittance & 837P Scrubbing",
        "Denials & Appeals (CARC/RARC, LCD/NCD)",
        "AR Follow-up",
      ],
      "url": "https://denial-control-room-os.netlify.app",
    },
    {
      "@type": "SoftwareApplication",
      "@id": "https://denial-control-room-os.netlify.app/#software",
      "name": "Denial Control Room — by Pavan Raj. G",
      "applicationCategory": "BusinessApplication",
      "operatingSystem": "Web Cloud",
      "author": {
        "@type": "Person",
        "name": "Pavan Raj. G",
      },
      "offers": {
        "@type": "Offer",
        "price": "0",
        "priceCurrency": "USD",
      },
    },
    {
      "@type": "FAQPage",
      "@id": "https://denial-control-room-os.netlify.app/#faq",
      "mainEntity": [
        {
          "@type": "Question",
          "name": "What CARC/RARC codes does Denial Control Room resolve?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text":
              "The platform resolves all X12 standard Claim Adjustment Reason Codes including CO-16 (missing info), CO-197 (prior authorization), CO-50 (medical necessity), CO-97 (bundling/NCCI), and PR-204 (benefit exclusions).",
          },
        },
        {
          "@type": "Question",
          "name": "Is patient health information (PHI) protected?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text":
              "Yes. Clinical 835 remittances are de-identified client-side in your browser under HIPAA Safe Harbor (45 CFR § 164.514(b)) before cloud workspace sync, and all interactive sandboxes run on synthetic data.",
          },
        },
      ],
    },
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${plusJakartaSans.variable} ${inter.variable} ${jetbrainsMono.variable} dark scroll-smooth`}
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem('pavon-theme');if(t==='light'||t==='dark'){var r=document.documentElement;r.classList.remove('light','dark');r.classList.add(t);r.setAttribute('data-theme',t);r.style.colorScheme=t;}}catch(e){}})();`,
          }}
        />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen w-full max-w-[100vw] overflow-x-clip bg-[#05070B] text-[#F5F5F7] font-sans flex flex-col selection:bg-[#20D9B7]/30 selection:text-white">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <ThemeProvider>
          <LiquidGlassOptics />
          <AuthProvider>
            <AiModeProvider>
              <CommandPalette />
              <AuditLeadModal />
              <AuthModal />
              <AiVoiceChatBot />
              {children}
              <Cursor3D />
            </AiModeProvider>
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
