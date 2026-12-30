import { NextRequest, NextResponse } from "next/server";
import { buildArCommandSnapshot } from "@/lib/ar-command-engine";

const NO_STORE_HEADERS = {
  "Cache-Control": "no-store, no-cache, must-revalidate, private",
  Pragma: "no-cache",
};

export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  const mult = Number(sp.get("contractMultiplierPct") ?? 145);
  const stateCode = sp.get("statePromptPayCode") ?? "TX";

  const snapshot = buildArCommandSnapshot({
    contractMultiplierPct: Number.isFinite(mult) ? mult : 145,
    statePromptPayCode: stateCode,
  });

  return NextResponse.json(snapshot, { status: 200, headers: NO_STORE_HEADERS });
}

export async function POST(req: NextRequest) {
  let body: {
    contractMultiplierPct?: unknown;
    statePromptPayCode?: unknown;
  };
  try {
    const parsed = await req.json();
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return NextResponse.json(
        { ok: false, error: "Request body must be a JSON object." },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }
    body = parsed as typeof body;
  } catch {
    return NextResponse.json(
      { ok: false, error: "Request body must be valid JSON." },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  let contractMultiplierPct: number | undefined;
  if (body.contractMultiplierPct !== undefined && body.contractMultiplierPct !== null) {
    if (
      typeof body.contractMultiplierPct !== "number" ||
      !Number.isFinite(body.contractMultiplierPct)
    ) {
      return NextResponse.json(
        { ok: false, error: "contractMultiplierPct must be a finite number." },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }
    contractMultiplierPct = body.contractMultiplierPct;
  }

  if (
    body.statePromptPayCode !== undefined &&
    body.statePromptPayCode !== null &&
    typeof body.statePromptPayCode !== "string"
  ) {
    return NextResponse.json(
      { ok: false, error: "statePromptPayCode must be a string." },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  try {
    const started = performance.now();
    const snapshot = buildArCommandSnapshot({
      contractMultiplierPct,
      statePromptPayCode:
        typeof body.statePromptPayCode === "string"
          ? body.statePromptPayCode
          : undefined,
    });
    const latencyMs = Number((performance.now() - started).toFixed(2));

    return NextResponse.json(
      { ...snapshot, latency_ms: latencyMs },
      { status: 200, headers: NO_STORE_HEADERS }
    );
  } catch {
    return NextResponse.json(
      { ok: false, error: "Failed to compute A/R Command snapshot." },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }
}
