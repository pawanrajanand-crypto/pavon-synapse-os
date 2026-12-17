import { NextRequest, NextResponse } from "next/server";
import {
  SAMPLE_837P_PRESETS,
  scrubEdi837pBatch,
} from "@/lib/pre-clearinghouse-engine";

export async function GET() {
  try {
    const result = scrubEdi837pBatch(SAMPLE_837P_PRESETS[0].rawEdi, "2026-12-05");
    return NextResponse.json(result, { status: 200 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to scrub sample 837P.";
    return NextResponse.json({ ok: false, error: message }, { status: 400 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      rawEdi?: unknown;
      evaluationDate?: unknown;
    };
    const rawEdi =
      typeof body?.rawEdi === "string" && body.rawEdi.trim().length > 0
        ? body.rawEdi
        : SAMPLE_837P_PRESETS[0].rawEdi;

    const evaluationDate =
      typeof body?.evaluationDate === "string" &&
      /^\d{4}-\d{2}-\d{2}$/.test(body.evaluationDate)
        ? body.evaluationDate
        : "2026-12-05";

    const started = performance.now();
    const result = scrubEdi837pBatch(rawEdi, evaluationDate);
    const elapsedMs = Number((performance.now() - started).toFixed(2));

    return NextResponse.json(
      { ...result, latency_ms: elapsedMs },
      { status: 200 }
    );
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Invalid X12 837P payload.";
    return NextResponse.json({ ok: false, error: message }, { status: 400 });
  }
}
