export type PlanTierId = "pro_biller" | "clinic_growth" | "health_system";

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
    badge: "SELF-SERVE LIVE",
    ctaLabel: "Subscribe Now — Instant Access",
    features: [
      "Unlimited Browser Safe Harbor PHI-Scrubbed 835 Audits",
      "White-label Branded Executive PDF & CSV Worklists",
      "Cloud-saved audit history in Supabase (/account)",
      "Full 79 CARC / 30 RARC & PavON Statutory Appeal Drafter",
      "Live 6-Gate 837P Pre-Flight Firewall API access",
    ],
  },
  {
    id: "clinic_growth",
    name: "Clinic Growth",
    tagline: "For specialty groups, ASCs & billing teams eliminating front-end rework.",
    monthlyCents: 185000,
    annualMonthlyCents: 149000,
    monthlyDisplay: "$1,850",
    annualDisplay: "$1,490",
    priceEnvMonthly: "STRIPE_PRICE_CLINIC_MONTHLY",
    priceEnvAnnual: "STRIPE_PRICE_CLINIC_ANNUAL",
    ctaLabel: "Start Clinic Growth Checkout",
    features: [
      "Up to 15,000 X12 837P claims scrubbed / mo",
      "All 6 Pre-Flight Firewall Gates (NPI, Auth, NCCI, LCD)",
      "Multi-seat Billing BPO workspace & team queue",
      "Availity & Waystar EDI clearinghouse adapters",
      "Yield-weighted denial priority queue (/dashboard)",
    ],
  },
  {
    id: "health_system",
    name: "Health System OS",
    tagline: "Full autonomous denial prevention & counter-adjudication control plane.",
    monthlyCents: 610000,
    annualMonthlyCents: 490000,
    monthlyDisplay: "$6,100",
    annualDisplay: "$4,900",
    priceEnvMonthly: "STRIPE_PRICE_HEALTH_SYSTEM_MONTHLY",
    priceEnvAnnual: "STRIPE_PRICE_HEALTH_SYSTEM_ANNUAL",
    badge: "MOST DEPLOYED",
    featured: true,
    ctaLabel: "Subscribe Health System OS",
    features: [
      "Unlimited 837P pre-flight + 835 causal remittance telemetry",
      "Agentic Counter-Bot Shield (PxDx, nH Predict & PLB Defense)",
      "CMS-0057-F FHIR R4 CRD / DTR / PAS automation suite",
      "Bi-directional Epic, Oracle Health & athenahealth sync",
      "Silent E&M downcoding & CO-45 underpayment sentinel",
      "Dedicated 14-day onboarding & 30-day EHR rollout",
    ],
  },
];

export function getStripePlanById(id: string): StripePlanSpec | undefined {
  return STRIPE_PLANS.find((p) => p.id === id);
}
