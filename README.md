# PavON™ — Denial Control Room OS (`v5.0`)

Autonomous Healthcare Revenue Cycle Management (RCM) pre-adjudication firewall, counter-adjudication AI control plane, and X12 837P / 835 intelligence platform — engineered with an **Apple iOS 27.3 Light & Obsidian Dark Liquid Glass** spatial interface.

**Live Production Preview:** https://denial-control-room-os.netlify.app/

---

## Core Capabilities

- **3D Spatial 6-Gate 837P Firewall (`SpatialFirewall3D`):** Interactive 3-layer perspective stage (`G1: X12 Schema`, `G2: 278 Auth Gate`, `G3: Eligibility 271`, `G4: LCD Necessity`, `G5: NCCI Modifiers`, `G6: Timely Filing`) with live CARC interception (`CO-197`, `CO-50`, `CO-16`, `CO-97`) and automated X12 segment patching.
- **Interactive Payer × CPT Claim-Denial Simulator (`DenialRiskSimulator`):** Test `UnitedHealthcare`, `Aetna PPO`, `BCBS Texas`, and `Medicare Part B (MAC)` scenarios with instant switching between **Control Room View** (root cause, patches, copyable statutory appeal citation) and **Raw X12 EDI Diff View** (`CLM*`, `REF*G1*`, `HI*BK:`, `CAS*`).
- **6-Engine Interactive Cloud Sandbox (`#workspace`):** Pre-flight 837P scrubbing API (`/api/scrub-837p`), Counter-Bot engine (`/api/battle-of-bots`), PavON AI Copilot (`/api/copilot`), CMS-0057-F FHIR Prior Auth Lab, 835 Remittance Audit, and FIFO vs. Causal Yield Queue comparison.
- **835 Leakage & Cash Acceleration Estimator (`RcmRoiCalculator`):** Real-time financial modeler for monthly claim volume, average net reimbursement, and baseline denial rate.
- **79 CARC & 30 RARC Knowledge Index (`/denial-codes`):** Static-prerendered denial taxonomy, NCCI bundling matrix, timely filing calculator, and appeal letter generator.
- **PavON AI Bridge & `⌘K` Command Palette:** Hover-expanding floating bridge dock (`Chat | Voice | Matrix | ⌘K | Ask AI`) plus global keyboard search across CARC/RARC codes, payer playbooks, and routes.
- **Switchable Apple iOS 27.3 Light & Obsidian Dark Liquid Glass:** Persistent navbar & mobile-drawer segmented switcher with zero-flash SSR hydration and daylight-calibrated translucent surfaces.

---

## Tech Stack

- **Framework:** Next.js `16.4.6` (App Router + Turbopack) · React `19` · TypeScript
- **Styling & Motion:** Tailwind CSS v4 · Framer Motion · Lucide Icons · Recharts
- **Auth, Billing & Hosting:** Supabase Auth (`@supabase/supabase-js`) · Stripe Checkout / Customer Portal / Webhooks · Netlify (`@netlify/plugin-nextjs`)

---

## Local Development

1. Install dependencies:

```bash
npm install
```

2. Configure environment variables by copying `.env.example` to `.env.local` and adding your Supabase / Stripe credentials.

3. Run the development server:

```bash
npm run dev
```

4. Build and run production locally:

```bash
npm run build
npm run start -- -p 3001
```

---

## Architecture & Security

Built around **HIPAA Safe Harbor Zero-PHI Sandbox** principles with de-identified synthetic X12 835/837P & FHIR R4 telemetry and human-in-the-loop governance gates.
