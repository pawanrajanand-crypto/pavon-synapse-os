import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import Stripe from "stripe";

const NO_STORE_HEADERS = {
  "Cache-Control": "no-store, no-cache, must-revalidate, private",
  Pragma: "no-cache",
};

const DEFAULT_SITE_URL = "https://denial-control-room-os.netlify.app";

function resolveSafeOrigin(request: Request): string {
  const configured = (process.env.NEXT_PUBLIC_SITE_URL || "").trim().replace(/\/+$/, "");
  const allowlist = new Set<string>([
    DEFAULT_SITE_URL,
    "http://localhost:3000",
    "http://localhost:3001",
    ...(configured ? [configured] : []),
  ]);
  const incoming = (request.headers.get("origin") || "").trim().replace(/\/+$/, "");
  if (incoming && allowlist.has(incoming)) {
    return incoming;
  }
  return configured || DEFAULT_SITE_URL;
}

async function resolveVerifiedSupabaseUser(
  request: Request
): Promise<{ id: string; email?: string } | null> {
  const authHeader = (request.headers.get("authorization") || "").trim();
  if (!authHeader.toLowerCase().startsWith("bearer ")) return null;
  const token = authHeader.slice(7).trim();
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!token || !url || !anonKey) return null;

  const sb = createClient(url, anonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data, error } = await sb.auth.getUser(token);
  if (error || !data.user) return null;
  return { id: data.user.id, email: data.user.email ?? undefined };
}

async function resolveCustomerIdForUser(
  user: { id: string; email?: string },
  stripe: Stripe
): Promise<string | null> {
  // 1. Prefer verified profile.stripe_customer_id stored in Supabase for this authenticated user
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (url && serviceRoleKey) {
    const admin = createClient(url, serviceRoleKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { data } = await admin
      .from("profiles")
      .select("stripe_customer_id")
      .eq("id", user.id)
      .maybeSingle();
    if (data && typeof data.stripe_customer_id === "string" && data.stripe_customer_id.trim()) {
      return data.stripe_customer_id.trim();
    }
  }

  // 2. Fallback: look up Stripe customer using ONLY the server-verified user email
  if (user.email) {
    const found = await stripe.customers.list({ email: user.email, limit: 1 });
    return found.data[0]?.id ?? null;
  }

  return null;
}

export async function POST(request: Request) {
  try {
    // Strict server-side authentication first: never accept untrusted customerId/email or leak config state
    const verifiedUser = await resolveVerifiedSupabaseUser(request);
    if (!verifiedUser) {
      return NextResponse.json(
        { error: "Authenticated session token is required to open the billing portal." },
        { status: 401, headers: NO_STORE_HEADERS }
      );
    }

    const secretKey = process.env.STRIPE_SECRET_KEY;
    if (!secretKey) {
      return NextResponse.json(
        { error: "STRIPE_SECRET_KEY is not configured yet." },
        { status: 503, headers: NO_STORE_HEADERS }
      );
    }

    const stripe = new Stripe(secretKey);
    const customerId = await resolveCustomerIdForUser(verifiedUser, stripe);

    if (!customerId) {
      return NextResponse.json(
        { error: "No active Stripe customer profile found for this account yet." },
        { status: 404, headers: NO_STORE_HEADERS }
      );
    }

    const origin = resolveSafeOrigin(request);
    const portal = await stripe.billingPortal.sessions.create({
      customer: customerId,
      return_url: `${origin}/account`,
    });

    return NextResponse.json({ url: portal.url }, { headers: NO_STORE_HEADERS });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Failed to create billing portal session.";
    return NextResponse.json({ error: msg }, { status: 500, headers: NO_STORE_HEADERS });
  }
}
