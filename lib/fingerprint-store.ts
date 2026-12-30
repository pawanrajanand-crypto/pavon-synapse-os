import fs from "node:fs";
import path from "node:path";

/**
 * Lightweight, zero-PHI persistent SHA-256 fingerprint store for Cross-Batch
 * Duplicate Claim Detection (Gate 6 / CO-18 Shield).
 *
 * Stores ONLY 16-hex SHA-256 fingerprints + UTC timestamp (never patient names,
 * member IDs, or claim payloads). Writes atomically inside `.data/fingerprints.json`.
 */

const MAX_FINGERPRINTS = 50_000;
const STORE_DIR = path.join(process.cwd(), ".data");
const STORE_FILE = path.join(STORE_DIR, "fingerprints.json");
const HEX_FP_RE = /^[a-f0-9]{16}$/i;

export interface FingerprintStoreSnapshot {
  count: number;
  updatedAt: string | null;
  fingerprints: string[];
}

function readRawMap(): Record<string, string> {
  try {
    if (!fs.existsSync(STORE_FILE)) return {};
    const parsed = JSON.parse(fs.readFileSync(STORE_FILE, "utf8")) as unknown;
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return {};
    const out: Record<string, string> = {};
    for (const [k, v] of Object.entries(parsed as Record<string, unknown>)) {
      if (HEX_FP_RE.test(k) && typeof v === "string") {
        out[k.toLowerCase()] = v;
      }
    }
    return out;
  } catch {
    return {};
  }
}

function writeRawMap(map: Record<string, string>): void {
  const entries = Object.entries(map);
  let trimmed = map;
  if (entries.length > MAX_FINGERPRINTS) {
    entries.sort((a, b) => a[1].localeCompare(b[1]));
    trimmed = Object.fromEntries(entries.slice(entries.length - MAX_FINGERPRINTS));
  }
  fs.mkdirSync(STORE_DIR, { recursive: true });
  const tmpFile = `${STORE_FILE}.${process.pid}.tmp`;
  fs.writeFileSync(tmpFile, JSON.stringify(trimmed), "utf8");
  fs.renameSync(tmpFile, STORE_FILE);
}

export function loadPersistedFingerprints(): Set<string> {
  return new Set(Object.keys(readRawMap()));
}

export function getFingerprintStats(): { count: number; updatedAt: string | null } {
  const map = readRawMap();
  const timestamps = Object.values(map).sort();
  return {
    count: timestamps.length,
    updatedAt: timestamps.length > 0 ? timestamps[timestamps.length - 1] : null,
  };
}

export function recordPersistedFingerprints(fps: Iterable<string>): {
  added: number;
  total: number;
} {
  const map = readRawMap();
  const nowIso = new Date().toISOString();
  let added = 0;
  for (const raw of fps) {
    const fp = raw.trim().toLowerCase();
    if (!HEX_FP_RE.test(fp)) continue;
    if (!(fp in map)) {
      map[fp] = nowIso;
      added += 1;
    }
  }
  if (added > 0) {
    writeRawMap(map);
  }
  return { added, total: Object.keys(map).length };
}

export function clearPersistedFingerprints(): void {
  try {
    if (fs.existsSync(STORE_FILE)) {
      fs.unlinkSync(STORE_FILE);
    }
  } catch {
    // ignore cleanup error
  }
}
