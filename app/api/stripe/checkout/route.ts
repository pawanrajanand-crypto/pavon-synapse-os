import { NextResponse } from "next/server";
import Stripe from "stripe";
import { getStripePlanById } from "@/lib/stripe-plans";

export async function POST(request: Request) {
  try {
    const secretKey = process.env.STRIPE_SECRET_KEY;
    if (!secretKey) {
      return NextResponse.json(
        {
          configured: false,
          error:
            "Stripe checkout is ready to activate — add STRIPE_SECRET_KEY in Netlify Environment Variables to start accepting live cards.",
        },
        { status: 503 }
      );
    }

    const body = (await request.json()) as {
      planId?: string;
      billingCycle?: "annual" | "monthly";
      userId?: string;
      email?: string;
    };

    const plan = getStripePlanById(body.planId || "");
    if (!plan) {
      return NextResponse.json({ error: "Invalid subscription plan." }, { status: 400 });
    }

    const cycle = body.billingCycle === "monthly" ? "monthly" : "annual";
    const stripe = new Stripe(secretKey);

    const origin =
      request.headers.get("origin") ||
      process.env.NEXT_PUBLIC_SITE_URL ||
      "https://denial-control-room-os.netlify.app";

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

    const session = await stripe.checkout.sessions.create({
      mode: "subscription",
      line_items: [lineItem],
      allow_promotion_codes: true,
      billing_address_collection: "auto",
      customer_email: body.email || undefined,
      client_reference_id: body.userId || undefined,
      metadata: {
        plan_tier: plan.id,
        billing_cycle: cycle,
        user_id: body.userId || "",
      },
      subscription_data: {
        metadata: {
          plan_tier: plan.id,
          user_id: body.userId || "",
        },
      },
      success_url: `${origin}/account?checkout=success&plan=${plan.id}`,
      cancel_url: `${origin}/account?checkout=canceled`,
    });

    return NextResponse.json({ url: session.url, sessionId: session.id });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Stripe checkout initialization failed.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
