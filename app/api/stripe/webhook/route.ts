import { NextResponse } from "next/server";
import Stripe from "stripe";
import { getSupabaseServiceClient } from "@/lib/supabase";

const NO_STORE_HEADERS = {
  "Cache-Control": "no-store, no-cache, must-revalidate, private",
  Pragma: "no-cache",
};

function assertSupabaseOk(
  result: { error: { message: string } | null },
  context: string
) {
  if (result.error) {
    throw new Error(`${context}: ${result.error.message}`);
  }
}

export async function POST(request: Request) {
  const secretKey = process.env.STRIPE_SECRET_KEY;
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

  if (!secretKey || !webhookSecret) {
    return NextResponse.json(
      { error: "Stripe webhook environment variables are not configured." },
      { status: 503, headers: NO_STORE_HEADERS }
    );
  }

  const signature = request.headers.get("stripe-signature");
  if (!signature) {
    return NextResponse.json(
      { error: "Missing stripe-signature header." },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  const stripe = new Stripe(secretKey);
  const rawBody = await request.text();

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(rawBody, signature, webhookSecret);
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Invalid webhook signature.";
    return NextResponse.json(
      { error: msg },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  const sb = getSupabaseServiceClient();

  try {
    if (event.type === "checkout.session.completed") {
      const session = event.data.object as Stripe.Checkout.Session;
      const planTier = session.metadata?.plan_tier || "pro_biller";
      const userId = session.metadata?.user_id || session.client_reference_id || "";
      const customerId =
        typeof session.customer === "string" ? session.customer : session.customer?.id || null;
      const subscriptionId =
        typeof session.subscription === "string"
          ? session.subscription
          : session.subscription?.id || null;
      const customerEmail = session.customer_details?.email || session.customer_email || null;

      if (sb) {
        if (userId) {
          const profileRes = await sb
            .from("profiles")
            .update({
              plan_tier: planTier,
              stripe_customer_id: customerId,
              stripe_subscription_id: subscriptionId,
              subscription_status: "active",
              updated_at: new Date().toISOString(),
            })
            .eq("id", userId);
          assertSupabaseOk(profileRes, "profiles.update(by id) failed");
        } else if (customerEmail) {
          const profileRes = await sb
            .from("profiles")
            .update({
              plan_tier: planTier,
              stripe_customer_id: customerId,
              stripe_subscription_id: subscriptionId,
              subscription_status: "active",
              updated_at: new Date().toISOString(),
            })
            .eq("email", customerEmail);
          assertSupabaseOk(profileRes, "profiles.update(by email) failed");
        }

        const eventRes = await sb.from("billing_events").upsert(
          {
            stripe_event_id: event.id,
            event_type: event.type,
            customer_email: customerEmail,
            plan_tier: planTier,
            amount_cents: session.amount_total ?? 0,
          },
          { onConflict: "stripe_event_id" }
        );
        assertSupabaseOk(eventRes, "billing_events.upsert failed");
      }
    } else if (
      event.type === "customer.subscription.updated" ||
      event.type === "customer.subscription.deleted"
    ) {
      const sub = event.data.object as Stripe.Subscription;
      const customerId = typeof sub.customer === "string" ? sub.customer : sub.customer?.id;
      const isActive = sub.status === "active" || sub.status === "trialing";
      const planTier = isActive ? sub.metadata?.plan_tier || "pro_biller" : "free";

      if (sb && customerId) {
        const profileRes = await sb
          .from("profiles")
          .update({
            plan_tier: planTier,
            subscription_status: sub.status,
            updated_at: new Date().toISOString(),
          })
          .eq("stripe_customer_id", customerId);
        assertSupabaseOk(profileRes, "profiles.update(by stripe_customer_id) failed");

        const eventRes = await sb.from("billing_events").upsert(
          {
            stripe_event_id: event.id,
            event_type: event.type,
            plan_tier: planTier,
          },
          { onConflict: "stripe_event_id" }
        );
        assertSupabaseOk(eventRes, "billing_events.upsert failed");
      }
    }

    return NextResponse.json({ received: true }, { headers: NO_STORE_HEADERS });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Webhook processing error.";
    return NextResponse.json(
      { error: msg },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}
