import { NextResponse } from "next/server";
import {
  clearPersistedFingerprints,
  getFingerprintStats,
} from "@/lib/fingerprint-store";

const NO_STORE_HEADERS = {
  "Cache-Control": "no-store, no-cache, must-revalidate, private",
  Pragma: "no-cache",
};

export async function GET() {
  const stats = getFingerprintStats();
  return NextResponse.json(
    { ok: true, ...stats, zeroPhi: true },
    { status: 200, headers: NO_STORE_HEADERS }
  );
}

export async function DELETE() {
  clearPersistedFingerprints();
  return NextResponse.json(
    { ok: true, count: 0, updatedAt: null, cleared: true },
    { status: 200, headers: NO_STORE_HEADERS }
  );
}
