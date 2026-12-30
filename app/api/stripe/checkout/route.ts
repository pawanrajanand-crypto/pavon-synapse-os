import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import Stripe from "stripe";
import { getStripePlanById } from "@/lib/stripe-plans";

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

export async function POST(request: Request) {
  try {
    let body: {
      planId?: unknown;
      billingCycle?: unknown;
      userId?: unknown;
      email?: unknown;
    };
    try {
      const parsed = await request.json();
      if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
        return NextResponse.json(
          { error: "Request body must be a JSON object." },
          { status: 400, headers: NO_STORE_HEADERS }
        );
      }
      body = parsed as typeof body;
    } catch {
      return NextResponse.json(
        { error: "Request body must be valid JSON." },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    const plan = getStripePlanById(typeof body?.planId === "string" ? body.planId : "");
    if (!plan) {
      return NextResponse.json(
        { error: "Invalid subscription plan." },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }
    if (plan.checkoutMode !== "stripe") {
      return NextResponse.json(
        {
          error: `${plan.name} starts with a guided 30-day shadow pilot and BAA review — please submit a Free 835 Audit request instead.`,
        },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    // Never trust client-supplied userId without verifying a Supabase Bearer token server-side
    const verifiedUser = await resolveVerifiedSupabaseUser(request);
    if (
      typeof body.userId === "string" &&
      body.userId.trim().length > 0 &&
      (!verifiedUser || verifiedUser.id !== body.userId.trim())
    ) {
      return NextResponse.json(
        { error: "Authenticated session token is required to bind checkout to an account." },
        { status: 401, headers: NO_STORE_HEADERS }
      );
    }

    const secretKey = process.env.STRIPE_SECRET_KEY;
    if (!secretKey) {
      return NextResponse.json(
        {
          configured: false,
          error:
            "Online card checkout isn't active in this sandbox environment yet. Request a free 835 audit or contact us to activate a plan.",
        },
        { status: 503, headers: NO_STORE_HEADERS }
      );
    }

    const cycle = body.billingCycle === "monthly" ? "monthly" : "annual";
    const stripe = new Stripe(secretKey);
    const origin = resolveSafeOrigin(request);

    const configuredPriceId =
      cycle === "annual"
        ? process.env[plan.priceEnvAnnual]
        : process.env[plan.priceEnvMonthly];

    const lineItem: Stripe.Checkout.SessionCreateParams.LineItem = configuredPriceId
      ? { price: configuredPriceId, quantity: 1 }
      : {
          price_data: {
            currency: "usd",
            unit_amount:
              cycle === "annual" ? plan.annualMonthlyCents * 12 : plan.monthlyCents,
            recurring: {
              interval: cycle === "annual" ? "year" : "month",
            },
            product_data: {
              name: `PavON™ Denial Control Room OS — ${plan.name}`,
              description: plan.tagline,
            },
          },
          quantity: 1,
        };

    const safeEmail =
      verifiedUser?.email ??
      (typeof body.email === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.email.trim())
        ? body.email.trim()
        : undefined);

    const session = await stripe.checkout.sessions.create({
      mode: "subscription",
      line_items: [lineItem],
      allow_promotion_codes: true,
      billing_address_collection: "auto",
      customer_email: safeEmail,
      client_reference_id: verifiedUser?.id || undefined,
      metadata: {
        plan_tier: plan.id,
        billing_cycle: cycle,
        user_id: verifiedUser?.id || "",
      },
      subscription_data: {
        metadata: {
          plan_tier: plan.id,
          user_id: verifiedUser?.id || "",
        },
      },
      success_url: `${origin}/account?checkout=success&plan=${plan.id}`,
      cancel_url: `${origin}/account?checkout=canceled`,
    });

    return NextResponse.json(
      { url: session.url, sessionId: session.id },
      { headers: NO_STORE_HEADERS }
    );
  } catch (err) {
    const message = err instanceof Error ? err.message : "Stripe checkout initialization failed.";
    return NextResponse.json({ error: message }, { status: 500, headers: NO_STORE_HEADERS });
  }
}
