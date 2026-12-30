import { NextRequest, NextResponse } from "next/server";
import {
  PAYER_BOT_PLAYBOOKS,
  findPayerBotByQuery,
  runBattleOfBotsSimulation,
  type DefenseTier,
} from "@/lib/battle-of-bots-engine";

const NO_STORE_HEADERS = {
  "Cache-Control": "no-store, no-cache, must-revalidate, private",
  Pragma: "no-cache",
};

const VALID_DEFENSE_TIERS = new Set<DefenseTier>(["manual", "copilot", "autonomous"]);

function fail(status: number, error: string) {
  return NextResponse.json({ ok: false, error }, { status, headers: NO_STORE_HEADERS });
}

export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  if (sp.get("list") === "all") {
    return NextResponse.json(
      {
        ok: true,
        count: PAYER_BOT_PLAYBOOKS.length,
        playbooks: PAYER_BOT_PLAYBOOKS,
      },
      { status: 200, headers: NO_STORE_HEADERS }
    );
  }

  const rawScenario = sp.get("scenarioId") ?? sp.get("query") ?? "pxdx-auto-reject";
  const matched =
    PAYER_BOT_PLAYBOOKS.find((p) => p.id === rawScenario) ??
    findPayerBotByQuery(rawScenario);
  const scenarioId = matched?.id ?? "pxdx-auto-reject";

  const rawTier = sp.get("defenseTier");
  if (rawTier !== null && !VALID_DEFENSE_TIERS.has(rawTier as DefenseTier)) {
    return fail(400, "defenseTier must be one of: manual, copilot, autonomous.");
  }
  const defenseTier = (rawTier ?? "autonomous") as DefenseTier;

  const rawVolume = sp.get("claimVolume");
  const claimVolume = rawVolume === null ? 500 : Number(rawVolume);
  if (!Number.isFinite(claimVolume)) {
    return fail(400, "claimVolume must be a finite number.");
  }

  const rawAvg = sp.get("avgClaimValue");
  const avgClaimValue = rawAvg === null ? 1450 : Number(rawAvg);
  if (!Number.isFinite(avgClaimValue)) {
    return fail(400, "avgClaimValue must be a finite number.");
  }

  const result = runBattleOfBotsSimulation({
    scenarioId,
    defenseTier,
    claimVolume,
    avgClaimValue,
  });

  return NextResponse.json(result, { status: 200, headers: NO_STORE_HEADERS });
}

export async function POST(req: NextRequest) {
  let body: {
    scenarioId?: unknown;
    defenseTier?: unknown;
    claimVolume?: unknown;
    avgClaimValue?: unknown;
  };
  try {
    const parsed = await req.json();
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return fail(400, "Request body must be a JSON object.");
    }
    body = parsed as typeof body;
  } catch {
    return fail(400, "Request body must be valid JSON.");
  }

  if (
    body.scenarioId !== undefined &&
    body.scenarioId !== null &&
    typeof body.scenarioId !== "string"
  ) {
    return fail(400, "scenarioId must be a string.");
  }

  let defenseTier: DefenseTier | undefined;
  if (body.defenseTier !== undefined && body.defenseTier !== null) {
    if (
      typeof body.defenseTier !== "string" ||
      !VALID_DEFENSE_TIERS.has(body.defenseTier as DefenseTier)
    ) {
      return fail(400, "defenseTier must be one of: manual, copilot, autonomous.");
    }
    defenseTier = body.defenseTier as DefenseTier;
  }

  let claimVolume: number | undefined;
  if (body.claimVolume !== undefined && body.claimVolume !== null) {
    if (typeof body.claimVolume !== "number" || !Number.isFinite(body.claimVolume)) {
      return fail(400, "claimVolume must be a finite number.");
    }
    claimVolume = body.claimVolume;
  }

  let avgClaimValue: number | undefined;
  if (body.avgClaimValue !== undefined && body.avgClaimValue !== null) {
    if (typeof body.avgClaimValue !== "number" || !Number.isFinite(body.avgClaimValue)) {
      return fail(400, "avgClaimValue must be a finite number.");
    }
    avgClaimValue = body.avgClaimValue;
  }

  try {
    const started = performance.now();
    const result = runBattleOfBotsSimulation({
      scenarioId: typeof body.scenarioId === "string" ? body.scenarioId : undefined,
      defenseTier,
      claimVolume,
      avgClaimValue,
    });
    const latencyMs = Number((performance.now() - started).toFixed(2));

    return NextResponse.json(
      { ...result, latency_ms: latencyMs },
      { status: 200, headers: NO_STORE_HEADERS }
    );
  } catch {
    return fail(400, "Failed to run Battle of Bots simulation.");
  }
}
