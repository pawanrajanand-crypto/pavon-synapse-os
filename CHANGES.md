# Patch notes (2026-12-19)

## 1. Deleted ICD-10 code M54.5 (low back pain)
- ICD-10-CM M54.5 was deleted effective 2021-10-01 (replaced by M54.50, M54.51, M54.59).
- `lib/pre-clearinghouse-engine.ts`: sample 837P claims now use `M54.50` (`M5450`); the CPT 72148 LCD map lists M54.50 / M54.51 / M54.59 instead of M54.5.
- New gate 4a: any claim carrying a code in `DELETED_ICD10_CODES` is blocked (CO-16) with the replacement codes in the fix action.
- Limitation: that list is a small curated one, not a full ICD-10-CM validity check. A production scrubber should validate against the CMS/CDC code table for the date of service.

## 3. Invalid input no longer turns into demo output
- `POST /api/scrub-837p`: missing/non-string `rawEdi` -> 400; over 250,000 chars -> 413 (was silently truncated); invalid `evaluationDate` -> 400; bad JSON -> generic 400 message.
- `POST /api/copilot`: missing/empty/non-string `query` -> 400; over 8,000 chars -> 413; non-object `memory` -> 400.
- `GET /api/scrub-837p` still returns the built-in sample and now says `"sample": true`.

## 4. Evaluation date
- Scrubber defaults now use today's UTC date (`todayIsoUtc()`); the API echoes `evaluation_date`.
- Built-in sample/demo presets keep a named, pinned date (`DEMO_EVALUATION_DATE = 2026-12-05`) so the demo stays deterministic. Text pasted into the copilot as raw 837P uses today.
- Not changed: seed data in `lib/ar-command-engine.ts` and `lib/policy-appeals-client.ts` still contains fixed 2026-12-05 dates (fixtures).

## Page titles
- Added `layout.tsx` metadata (unique title + description) for /denial-codes, /platform/root-cause-analysis, /platform/denial-prevention, /dashboard, /roi, /security and /account (/account is noindex).

## Claims labeling (second pass)
- Pricing: removed the unsupported "MOST DEPLOYED" badge on Health System OS (now "FULL PLATFORM"; `lib/stripe-plans.ts`). The tier is still the visually featured one.
- Hero stat cards: "First-Pass Clean Rate" -> "Sandbox Clean Rate" (sub: "Simulated · synthetic claims"); removed the unsupported "+14.2% vs baseline"; "Analyst Capacity" -> "Modeled Analyst Yield" (sub: "Modeled · not a customer result"); the <140ms card now says "Sandbox design target". The sub-lines wrap instead of truncating so the disclosure is readable on mobile.
- Hero paragraph: "140ms" now followed by "(simulated)"; hero footer strip reads "98.4% simulated clean rate · synthetic claims".
- The same 98.4% clean-rate claim now says "Simulated" in `personas-section`, `rcm-lifecycle-section`, `agent-workforce-section` and `ui/saas-motion`.
- Still unlabeled: other "3.8×" (about 11 places) and "140ms" (about 35 places, many are API-latency labels) mentions; the "98.4%" values that are AI-confidence figures; "Benchmarked against 2026 KLAS & HFMA buyer criteria"; "HIPAA & HITECH - Implemented"; dashboard KPIs.

## Not changed (from the earlier review)
Stripe checkout auth, backend fail-open auth, CSP header, and the 10 ESLint errors (react-hooks rules) are untouched.
