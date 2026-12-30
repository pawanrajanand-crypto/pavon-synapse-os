import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Inter, JetBrains_Mono } from "next/font/google";
import { LiquidGlassOptics } from "@/components/ui/liquid-glass-optics";
import { DeferredGlobalOverlays } from "@/components/ui/deferred-global-overlays";
import { AuthProvider } from "@/components/context/auth-context";
import { AiModeProvider } from "@/components/context/ai-mode-context";
import { ThemeProvider } from "@/components/context/theme-context";
import { AccessibilityProvider } from "@/components/context/accessibility-context";
import "./globals.css";

const plusJakartaSans = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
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
  title: "PavON — Denial Control Room | Pre-Submission 837P Scrubber & Denial Recovery",
  description:
    "Pre-submission X12 837P claim scrubbing, 835 remittance auditing, live CMS ICD-10-CM & LCD lookup, and policy-backed appeal drafting for US medical billing teams, clinics, and health systems.",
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
    title: "PavON — Denial Control Room | Claim Scrubbing & Denial Recovery",
    description:
      "Catch preventable X12 837P claim errors before submission, audit 835 remittances, and draft policy-backed appeals with live CMS lookups.",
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
    title: "PavON — Denial Control Room | Claim Scrubbing & Denial Recovery",
    description:
      "Pre-submission X12 837P scrubbing, 835 remittance auditing, and appeal drafting built for US billing teams.",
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
        "@type": "AggregateOffer",
        "lowPrice": "0",
        "highPrice": "6100",
        "priceCurrency": "USD",
        "offerCount": "4",
        "description": "Free interactive sandbox; Pro Biller $99/mo ($79/mo billed annually).",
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
      className={`${plusJakartaSans.variable} ${inter.variable} ${jetbrainsMono.variable} dark`}
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var r=document.documentElement;var t=localStorage.getItem('pavon-theme');if(t==='light'||t==='dark'){r.classList.remove('light','dark');r.classList.add(t);r.setAttribute('data-theme',t);r.style.colorScheme=t;}var a=localStorage.getItem('pavon-a11y-prefs');if(a){var p=JSON.parse(a);if(p.reducedTransparency)r.setAttribute('data-reduced-transparency','true');if(p.increasedContrast)r.setAttribute('data-increased-contrast','true');if(p.reducedMotion)r.setAttribute('data-reduced-motion','true');}}catch(e){}})();`,
          }}
        />
      </head>
      <body className="min-h-screen w-full max-w-[100vw] overflow-x-clip bg-[#05070B] text-[#F5F5F7] font-sans flex flex-col selection:bg-[#20D9B7]/30 selection:text-white">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
          }}
        />
        <ThemeProvider>
          <AccessibilityProvider>
            <LiquidGlassOptics>
              <AuthProvider>
                <AiModeProvider>
                  <DeferredGlobalOverlays />
                  {children}
                </AiModeProvider>
              </AuthProvider>
            </LiquidGlassOptics>
          </AccessibilityProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
