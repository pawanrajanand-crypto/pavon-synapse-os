import { NextRequest, NextResponse } from "next/server";
import {
  runBattleOfBotsSimulation,
  type DefenseTier,
} from "@/lib/battle-of-bots-engine";

export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  const scenarioId = sp.get("scenarioId") ?? "pxdx-auto-reject";
  const defenseTier = (sp.get("defenseTier") ?? "autonomous") as DefenseTier;
  const claimVolume = Number(sp.get("claimVolume") ?? 500);
  const avgClaimValue = Number(sp.get("avgClaimValue") ?? 1450);

  const result = runBattleOfBotsSimulation({
    scenarioId,
    defenseTier,
    claimVolume: Number.isFinite(claimVolume) ? claimVolume : 500,
    avgClaimValue: Number.isFinite(avgClaimValue) ? avgClaimValue : 1450,
  });

  return NextResponse.json(result, { status: 200 });
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      scenarioId?: string;
      defenseTier?: DefenseTier;
      claimVolume?: number;
      avgClaimValue?: number;
    };

    const started = performance.now();
    const result = runBattleOfBotsSimulation({
      scenarioId: body?.scenarioId,
      defenseTier: body?.defenseTier,
      claimVolume: body?.claimVolume,
      avgClaimValue: body?.avgClaimValue,
    });
    const latencyMs = Number((performance.now() - started).toFixed(2));

    return NextResponse.json({ ...result, latency_ms: latencyMs }, { status: 200 });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to run Battle of Bots simulation.";
    return NextResponse.json({ ok: false, error: message }, { status: 400 });
  }
}
