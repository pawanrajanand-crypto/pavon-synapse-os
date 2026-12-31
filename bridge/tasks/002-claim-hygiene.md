# Task 002 — Claim hygiene + service bridge

Owner: Antigravity (build) / PavON (review) / Pavan (approve merge + deploy)
Status: ready, after Task 001. One editor at a time.
Site: https://denial-control-room-os.netlify.app/
Evidence: PavON live recheck 2026-12-31 afternoon IST. The issues
below were verified live that day; re-verify against current code
before editing, and report anything already fixed instead of
re-changing it.

Goal: trust-first. Every claim is either measured, labelled modelled,
or removed. No visual redesign. Copy, CTA, and the two named UI
glitches only. Do not deploy or promote without Pavan's explicit
approval; deliver as a PR with screenshots.

## P0 — Remove / correct (credibility and legal risk)

1. Deployment/checkout badges: remove "MOST DEPLOYED" (Health System
   OS), "SELF-SERVE LIVE", and "REAL-TIME SAAS CHECKOUT · STRIPE
   POWERED" until a live USD checkout is verified working end to end.
   Pricing CTAs ("Subscribe Now — Instant Access" etc.) become
   "Join pilot waitlist" / "Book founder walkthrough" until then.
   If checkout is in fact live, prove it in the report (test-mode vs
   live-mode evidence) and ask Pavan before keeping the badges.
2. HIPAA/BAA language: replace "HIPAA & HITECH — Implemented",
   "BAA Agreement Terms — Standard Clause", executed-BAA wording,
   "DEDICATED VPC + BAA", and single-tenant BAA enclave claims with
   design language: "Designed for HIPAA-aligned handling. Synthetic
   data only today. Not SOC 2 / HIPAA certified. BAA available at
   pilot stage subject to security review." The honest footer framing
   ("Synthetic Sandbox · Not SOC 2 / HIPAA Certified") stays and must
   no longer contradict anything above it.
3. Metrics labelling: label every outcome number "Modelled —
   synthetic sandbox" at its point of display, including the hero
   98.4% first-pass, <140ms, 3.8x yield, and the settlement strip,
   which are unlabelled today. Same for any 94.2% auto-cure, 92.4%
   counter-bot, $4.20 vs $118, ROI 280x / $16.4M, pilot dollar ranges,
   CO-197 cut percentages, and payer leaderboard rates still present.
   Leaderboard and KLAS/HFMA comparison claims get a source + date or
   an "illustrative benchmark" label, or the citation comes out.
   Sections already labelled "Modeled" keep their labels.
4. Version consistency: OS 5.0 everywhere. Remove the OS 4.2
   reference in the final CTA section.
5. Founder section: add "10+ years US healthcare RCM — AR, denials,
   appeals". Personal systems list only what Pavan has personally
   used: Epic, athenahealth, eClinicalWorks, AdvancedMD (plus X12
   837P/835/270/278, FHIR R4). Oracle Health and MEDITECH move to an
   integration-roadmap context or come out of the personal list.
   Location: "Hyderabad, India · US EST/CST/PST overlap". Remove the
   current non-Hyderabad location line.
6. Pricing clarity: annual view shows the annual total next to the
   monthly figure ($79/mo = $948/yr, $1,490/mo = $17,880/yr,
   $4,900/mo = $58,800/yr). Monthly view heading must not still say
   "Start Self-Serve at $79/mo". Add "Pilot pricing, subject to
   change" until live checkout exists.

## P1 — Service bridge (revenue path)

7. Hero primary CTA becomes "Book $30 Denial Queue Review" (30 min,
   de-identified queue, FIGHT/FIX/WRITE-OFF decisions, $30 credited
   toward the Denial & A/R Audit within 7 days). Secondary stays
   "Try Live 6-Engine Sandbox". Free 835 audit becomes a tertiary
   link. Booking link: use the booking route Pavan confirms in the
   PR discussion; do not invent a payment link, and no test-mode
   checkout goes public.
8. Offers strip under the hero: $30 Denial Queue Review ->
   Denial & A/R Audit from $299 (tiers $299/$599/$999) -> expert
   hours at $25/hr. One line each: deliverable, turnaround, and
   "no PHI needed — de-identified data only".
9. Prices on the site must match these current offers exactly. If
   Pavan has changed an offer since 2026-12-31, flag it in the
   report instead of publishing a stale price.

## P2 — Proof and polish

10. "Measured vs Modelled" scoreboard section with an honest empty
    state: "Pilot scoreboard publishing soon — predictions graded
    against 835s."
11. Fix the stuck "PavON Working…" overlay that remains over the
    header/headings after running the scrubber demo (verified live
    2026-12-31). Reduce floating dock overlap of page content.
12. Competitor table scrolls cleanly on narrow screens (horizontal
    scroll wrapper). Footer keeps synthetic-data note, privacy/terms
    links, and contact details.

## Deliver

Branch + PR + `bridge/reports/002-claim-hygiene.md` stating: what
changed per numbered item, anything already fixed or not found,
tests/build actually run with results, and questions. Screenshots:
desktop + mobile hero, pricing, and founder sections.

## Acceptance checklist

- [ ] No MOST DEPLOYED / SELF-SERVE LIVE / live-checkout language
      without verified live checkout evidence and Pavan approval
- [ ] No HIPAA "Implemented" / executed-BAA claims; honest framing
      consistent site-wide
- [ ] Every outcome metric labelled modelled at display point
- [ ] Founder: 10+ years, true personal systems, Hyderabad location
- [ ] Hero CTA = $30 review; offers strip visible without deep scroll
- [ ] One version number (OS 5.0) site-wide
- [ ] Pricing annual totals shown; monthly heading correct
- [ ] Stuck overlay fixed; dock overlap reduced
- [ ] Screenshots attached for Pavan approval; nothing deployed
