export type PlanTierId = "pro_biller" | "clinic_growth" | "health_system";
export type PlanCheckoutMode = "stripe" | "audit";

export interface StripePlanSpec {
  id: PlanTierId;
  name: string;
  tagline: string;
  monthlyCents: number;
  annualMonthlyCents: number; // billed annually = annualMonthlyCents * 12
  monthlyDisplay: string;
  annualDisplay: string;
  priceEnvMonthly: string;
  priceEnvAnnual: string;
  checkoutMode: PlanCheckoutMode;
  auditOrgType?: string;
  auditVolume?: string;
  auditPrimaryPain?: string;
  badge?: string;
  featured?: boolean;
  ctaLabel: string;
  features: string[];
}

export const STRIPE_PLANS: StripePlanSpec[] = [
  {
    id: "pro_biller",
    name: "Pro Biller & BPO Seat",
    tagline: "Instant self-serve tier for billing specialists, auditors & independent RCM consultants.",
    monthlyCents: 9900,
    annualMonthlyCents: 7900,
    monthlyDisplay: "$99",
    annualDisplay: "$79",
    priceEnvMonthly: "STRIPE_PRICE_PRO_BILLER_MONTHLY",
    priceEnvAnnual: "STRIPE_PRICE_PRO_BILLER_ANNUAL",
    checkoutMode: "stripe",
    badge: "SELF-SERVE LIVE",
    ctaLabel: "Subscribe Now — Instant Access",
    features: [
      "Unlimited Browser Safe Harbor PHI-Scrubbed 835 Audits",
      "White-label Branded Executive PDF & CSV Worklists",
      "Cloud-saved audit history in Supabase (/account)",
      "Full 100 CARC / 45 RARC index & policy-backed appeal drafter",
      "6-Gate 837P pre-submission scrubber API access",
    ],
  },
  {
    id: "clinic_growth",
    name: "Clinic Growth",
    tagline: "For specialty groups, ASCs & billing teams eliminating front-end rework via guided pilot.",
    monthlyCents: 185000,
    annualMonthlyCents: 149000,
    monthlyDisplay: "$1,850",
    annualDisplay: "$1,490",
    priceEnvMonthly: "STRIPE_PRICE_CLINIC_MONTHLY",
    priceEnvAnnual: "STRIPE_PRICE_CLINIC_ANNUAL",
    checkoutMode: "audit",
    auditOrgType: "Multi-Site / Independent Clinic",
    auditVolume: "15,000 – 75,000 claims / mo",
    auditPrimaryPain: "CO-197 Prior Auth & Scheduling Gaps",
    badge: "GUIDED 30-DAY PILOT",
    ctaLabel: "Book 30-Day Shadow Pilot",
    features: [
      "Up to 15,000 X12 837P claims scrubbed / mo",
      "All 6 pre-submission checks (NPI, Auth, NCCI, LCD)",
      "Multi-seat Billing BPO workspace & team queue",
      "X12 5010 / SFTP clearinghouse onboarding (Availity & Waystar)",
      "Yield-weighted denial priority queue (/dashboard)",
    ],
  },
  {
    id: "health_system",
    name: "Health System",
    tagline: "Full pre-submission scrubbing, 835 auditing, and appeal workflow — BAA-gated pilot rollout.",
    monthlyCents: 610000,
    annualMonthlyCents: 490000,
    monthlyDisplay: "$6,100",
    annualDisplay: "$4,900",
    priceEnvMonthly: "STRIPE_PRICE_HEALTH_SYSTEM_MONTHLY",
    priceEnvAnnual: "STRIPE_PRICE_HEALTH_SYSTEM_ANNUAL",
    checkoutMode: "audit",
    auditOrgType: "Hospital / Health System",
    auditVolume: "75,000 – 250,000 claims / mo",
    auditPrimaryPain: "Silent CO-45 Downcoding & PLB Offsets",
    badge: "FULL PLATFORM · BAA PILOT",
    featured: true,
    ctaLabel: "Request Free 835 Audit",
    features: [
      "Unlimited 837P pre-flight + 835 causal remittance telemetry",
      "Payer denial pattern & PLB recoupment tracking",
      "CMS-0057-F FHIR R4 CRD / DTR / PAS readiness tools",
      "Standards-based Epic, Oracle Health & athenahealth sync",
      "E&M downcoding & CO-45 underpayment monitoring",
      "Dedicated 14-day onboarding & 30-day shadow pilot",
    ],
  },
];

export function getStripePlanById(id: string): StripePlanSpec | undefined {
  return STRIPE_PLANS.find((p) => p.id === id);
}
