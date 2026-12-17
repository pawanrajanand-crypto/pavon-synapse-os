import { NextRequest, NextResponse } from "next/server";
import {
  runSmartCopilotTurn,
  type CopilotMemory,
} from "@/lib/smart-copilot-engine";

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      query?: unknown;
      memory?: CopilotMemory;
    };
    const query =
      typeof body?.query === "string" && body.query.trim().length > 0
        ? body.query
        : "How do we crack the Battle of the Bots in healthcare RCM?";

    const memory: CopilotMemory =
      body?.memory && typeof body.memory === "object"
        ? body.memory
        : { turns: 0 };

    const started = performance.now();
    const response = runSmartCopilotTurn(query, memory);
    const latencyMs = Number((performance.now() - started).toFixed(2));

    return NextResponse.json(
      { ok: true, latency_ms: latencyMs, ...response },
      { status: 200 }
    );
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Copilot reasoning request failed.";
    return NextResponse.json({ ok: false, error: message }, { status: 400 });
  }
}
