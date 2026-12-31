<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## PavON bridge (read before starting work)

This repo is the shared bridge between Pavan, Antigravity (builder, on
Pavan's machine) and PavON (chief of staff: specs, review, verification).
Before starting a task, read `bridge/README.md`, `bridge/STATUS.md`, and
the open task in `bridge/tasks/`. Work only on the scope the task names,
on a branch, and report back in `bridge/reports/` plus a PR. Nothing is
deployed, published, or promoted without Pavan's explicit approval.
