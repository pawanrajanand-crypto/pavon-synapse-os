import { NextRequest, NextResponse } from "next/server";
import { isValidNpi } from "@/lib/pre-clearinghouse-engine";
import { checkRateLimit } from "@/lib/rate-limit";

const NO_STORE_HEADERS = {
  "Cache-Control": "no-store, no-cache, must-revalidate, private",
  Pragma: "no-cache",
};

interface NppesAddress {
  address_purpose?: string;
  city?: string;
  state?: string;
  postal_code?: string;
}

interface NppesTaxonomy {
  code?: string;
  desc?: string;
  primary?: boolean;
}

interface NppesBasic {
  first_name?: string;
  last_name?: string;
  organization_name?: string;
  credential?: string;
  status?: string;
  enumeration_date?: string;
}

interface NppesRecord {
  number?: string;
  enumeration_type?: string;
  basic?: NppesBasic;
  taxonomies?: NppesTaxonomy[];
  addresses?: NppesAddress[];
}

/**
 * Live public CMS NPPES NPI Registry verification endpoint (zero API key required).
 * Validates 10-digit Luhn checksum first, then queries https://npiregistry.cms.hhs.gov.
 */
export async function GET(req: NextRequest) {
  const rl = checkRateLimit({
    request: req,
    bucket: "npi-verify",
    limit: 30,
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

  const npi = (req.nextUrl.searchParams.get("npi") || "").trim();
  if (!/^\d{10}$/.test(npi)) {
    return NextResponse.json(
      { ok: false, error: "npi must be exactly 10 digits." },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  const luhnValid = isValidNpi(npi);
  if (!luhnValid) {
    return NextResponse.json(
      { ok: true, npi, luhnValid: false, found: false, source: "cms-luhn" },
      { status: 200, headers: NO_STORE_HEADERS }
    );
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 5000);
  try {
    const upstream = await fetch(
      `https://npiregistry.cms.hhs.gov/api/?version=2.1&number=${encodeURIComponent(npi)}`,
      { signal: controller.signal, headers: { Accept: "application/json" } }
    );
    if (!upstream.ok) {
      return NextResponse.json(
        {
          ok: false,
          npi,
          luhnValid: true,
          error: `CMS NPPES Registry returned HTTP ${upstream.status}.`,
        },
        { status: 502, headers: NO_STORE_HEADERS }
      );
    }

    const data = (await upstream.json()) as {
      result_count?: number;
      results?: NppesRecord[];
    };
    const rec = data.results?.[0];
    if (!rec) {
      return NextResponse.json(
        { ok: true, npi, luhnValid: true, found: false, source: "cms-nppes-v2.1" },
        { status: 200, headers: NO_STORE_HEADERS }
      );
    }

    const basic = rec.basic ?? {};
    const isOrg = rec.enumeration_type === "NPI-2";
    const displayName = isOrg
      ? basic.organization_name || "Unnamed Organization"
      : [basic.first_name, basic.last_name].filter(Boolean).join(" ") +
        (basic.credential ? `, ${basic.credential}` : "");
    const primaryTax =
      rec.taxonomies?.find((t) => t.primary) ?? rec.taxonomies?.[0] ?? null;
    const practiceAddr =
      rec.addresses?.find((a) => a.address_purpose === "LOCATION") ??
      rec.addresses?.[0] ??
      null;

    return NextResponse.json(
      {
        ok: true,
        npi,
        luhnValid: true,
        found: true,
        source: "cms-nppes-v2.1",
        entityType: isOrg ? "Organization (NPI-2)" : "Individual (NPI-1)",
        name: displayName.trim(),
        status: basic.status || "A",
        enumerationDate: basic.enumeration_date || null,
        taxonomy: primaryTax
          ? { code: primaryTax.code || "", description: primaryTax.desc || "" }
          : null,
        location: practiceAddr
          ? {
              city: practiceAddr.city || "",
              state: practiceAddr.state || "",
              zipPrefix: (practiceAddr.postal_code || "").slice(0, 5),
            }
          : null,
      },
      { status: 200, headers: NO_STORE_HEADERS }
    );
  } catch {
    return NextResponse.json(
      {
        ok: false,
        npi,
        luhnValid: true,
        error: "Could not reach CMS NPPES Registry (timeout or network error).",
      },
      { status: 504, headers: NO_STORE_HEADERS }
    );
  } finally {
    clearTimeout(timeout);
  }
}
