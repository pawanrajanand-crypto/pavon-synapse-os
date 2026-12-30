import { NextRequest, NextResponse } from "next/server";
import {
  runSmartCopilotTurn,
  type CopilotMemory,
} from "@/lib/smart-copilot-engine";
import { scrubFreeTextPhiInBrowser } from "@/lib/phi-safe-harbor-scrubber";
import { checkRateLimit } from "@/lib/rate-limit";

const NO_STORE_HEADERS = {
  "Cache-Control": "no-store, no-cache, must-revalidate, private",
  Pragma: "no-cache",
};

const MAX_QUERY_CHARS = 8000;

function fail(status: number, error: string) {
  return NextResponse.json({ ok: false, error }, { status, headers: NO_STORE_HEADERS });
}

export async function POST(req: NextRequest) {
  const rl = checkRateLimit({
    request: req,
    bucket: "copilot",
    limit: 40,
    windowMs: 60 * 1000,
  });
  if (!rl.ok) {
    return NextResponse.json(
      { ok: false, error: "Rate limit exceeded. Please wait a moment and try again." },
      {
        status: 429,
        headers: { ...NO_STORE_HEADERS, "Retry-After": String(rl.retryAfterSec) },
      }
    );
  }

  let body: { query?: unknown; memory?: unknown };
  try {
    body = (await req.json()) as typeof body;
  } catch {
    return fail(400, "Request body must be valid JSON.");
  }
  if (body === null || typeof body !== "object" || Array.isArray(body)) {
    return fail(400, "Request body must be a JSON object.");
  }

  // Never substitute a canned question for a missing or malformed one.
  if (typeof body.query !== "string" || body.query.trim().length === 0) {
    return fail(400, "query (non-empty string) is required.");
  }
  if (body.query.length > MAX_QUERY_CHARS) {
    return fail(413, `query exceeds the ${MAX_QUERY_CHARS}-character limit.`);
  }
  if (
    body.memory !== undefined &&
    body.memory !== null &&
    (typeof body.memory !== "object" || Array.isArray(body.memory))
  ) {
    return fail(400, "memory must be an object when provided.");
  }

  try {
    // Server-side defense-in-depth Safe Harbor PHI scrub before processing
    const safeQuery = scrubFreeTextPhiInBrowser(body.query).scrubbedText;
    const memory: CopilotMemory = (body.memory as CopilotMemory | null | undefined) ?? {
      turns: 0,
    };

    const started = performance.now();
    const response = runSmartCopilotTurn(safeQuery, memory);
    const latencyMs = Number((performance.now() - started).toFixed(2));

    return NextResponse.json(
      { ok: true, latency_ms: latencyMs, safe_harbor_scrubbed: true, ...response },
      { status: 200, headers: NO_STORE_HEADERS }
    );
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Copilot reasoning request failed.";
    return fail(400, message);
  }
}
