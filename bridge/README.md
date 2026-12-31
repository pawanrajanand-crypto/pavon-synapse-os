# PavON <-> Antigravity Bridge

Shared workspace for Denial Control Room OS, inside this repo.
Set up 2026-12-31 at Pavan's direction.

- **Pavan** = Commander: picks the battle, decides, approves merges,
  deploys, public posts, money, and messages to people.
- **Antigravity** = Builder: builds the site/engine on Pavan's machine,
  following the task spec in `bridge/tasks/`.
- **PavON** = Chief of staff: writes task specs, reviews diffs against
  the spec, verifies claims, and works the other battles (clients,
  expert networks, LinkedIn). PavON does not build a parallel site.

## Flow

1. PavON writes a task spec in `bridge/tasks/` (scope, acceptance
   checklist, what not to touch) and opens a PR or commits it on a branch.
2. Pavan tells Antigravity to pull and read the task. That one line is
   the only manual carrying; everything else moves through this repo.
3. Antigravity builds on its own branch, writes its report in
   `bridge/reports/` (what changed, tests actually run and their
   results, what remains, questions), and opens a PR.
4. PavON reviews the PR diff against the spec and reports
   done / waiting / blocked / Pavan's one move.
5. Pavan approves the merge. Deploy is a separate, explicit decision.

## Rules

1. One main front at a time; Pavan picks it.
2. Truthful claims only. Pavan: 10+ years US healthcare RCM (AR,
   denials, appeals). No coding credential, ABA, US licence, ML or
   Python claims for Pavan. Modelled/simulated metrics are labelled
   as modelled wherever they appear; measured results say how they
   were measured.
3. Synthetic or de-identified data only. No PHI, patient, employer or
   client details — ever. This repo is public: no secrets, API keys,
   private strategy notes, or personal data in any commit.
4. Payer rules vary — note it where a fix depends on them.
5. Nothing public, paid, deployed, or sent to people without Pavan's
   explicit approval for that step.
6. One editor at a time on the same files. Check the current branch
   head before editing; if it moved under you, stop and reconcile
   instead of overwriting.
7. Small PRs with clear summaries. If a spec is ambiguous on anything
   public, paid, or irreversible, write the question in the report
   instead of guessing.
8. Report test results as run, not as intended. A commit message
   claiming suites pass is not verification until someone ran them.
