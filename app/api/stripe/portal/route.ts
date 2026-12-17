import { NextResponse } from "next/server";
import Stripe from "stripe";

export async function POST(request: Request) {
  try {
    const secretKey = process.env.STRIPE_SECRET_KEY;
    if (!secretKey) {
      return NextResponse.json(
        { error: "STRIPE_SECRET_KEY is not configured yet." },
        { status: 503 }
      );
    }

    const body = (await request.json()) as { customerId?: string; email?: string };
    const stripe = new Stripe(secretKey);

    let customerId = body.customerId;
    if (!customerId && body.email) {
      const found = await stripe.customers.list({ email: body.email, limit: 1 });
      customerId = found.data[0]?.id;
    }

    if (!customerId) {
      return NextResponse.json(
        { error: "No active Stripe customer profile found for this account yet." },
        { status: 404 }
      );
    }

    const origin =
      request.headers.get("origin") ||
      process.env.NEXT_PUBLIC_SITE_URL ||
      "https://denial-control-room-os.netlify.app";

    const portal = await stripe.billingPortal.sessions.create({
      customer: customerId,
      return_url: `${origin}/account`,
    });

    return NextResponse.json({ url: portal.url });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Failed to create billing portal session.";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
