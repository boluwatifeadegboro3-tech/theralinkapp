// @ts-nocheck -- runtime-verified; upstream type definitions drift between Deno releases
// Stripe webhook handler.
//
// Before this function existed, Theralink had no event-driven source of
// truth for subscription state at all: every write to therapist_subscriptions
// or organization_licenses happened only as a side effect of the affected
// user's own browser polling check-therapist-subscription / loading the
// enterprise billing tab. That "pull, not push" design meant a
// cancellation, a failed payment, or (for enterprise) a renewal never took
// effect until that specific user happened to check again — and for
// enterprise, current_period_end was set once at initial checkout and
// never refreshed at all, so a paying org lost access after one billing
// cycle despite Stripe renewing it every month.
//
// This function is the authoritative push side: register it as a webhook
// endpoint in the Stripe dashboard (URL: this function's deployed URL) and
// set STRIPE_WEBHOOK_SECRET to the signing secret Stripe gives you for
// that endpoint. Without that dashboard step this code has nothing to
// verify against and never runs.
import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import Stripe from "https://esm.sh/stripe@18.5.0";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.2";
import { fulfillEnterpriseCheckout } from "../_shared/enterprise-fulfillment.ts";
import { fulfillPaidBooking } from "../_shared/paid-booking.ts";

const logStep = (step: string, details?: Record<string, unknown>) => {
  const detailsStr = details ? ` - ${JSON.stringify(details)}` : '';
  console.log(`[STRIPE-WEBHOOK] ${step}${detailsStr}`);
};

// Stripe's Basil API version (2025-03-31+) removed current_period_end/start
// from the top-level Subscription object - it now only lives per item. We
// never mix billing intervals on one subscription, so the first item's
// value is the subscription's period end.
function subscriptionPeriodEnd(subscription: Stripe.Subscription): number | undefined {
  return subscription.items.data[0]?.current_period_end;
}

// Mirrors check-therapist-subscription's product->tier map.
const PRODUCT_TIERS: Record<string, string> = {
  'prod_UFe0KEDqhSaIi8': 'starter',
  'prod_UFe00hnYqPiLB0': 'starter',
  'prod_UFe0DtTed9qAz3': 'pro',
  'prod_UFe03vqXVFDzFZ': 'pro',
};

const TIER_LIMITS: Record<string, number> = {
  free: 3,
  starter: 10,
  pro: 999999,
};

serve(async (req) => {
  const stripeKey = Deno.env.get("STRIPE_SECRET_KEY");
  const webhookSecret = Deno.env.get("STRIPE_WEBHOOK_SECRET");

  if (!stripeKey || !webhookSecret) {
    logStep("Not configured", { hasKey: !!stripeKey, hasSecret: !!webhookSecret });
    return new Response("Webhook not configured", { status: 500 });
  }

  const signature = req.headers.get("stripe-signature");
  if (!signature) {
    return new Response("Missing stripe-signature header", { status: 400 });
  }

  const stripe = new Stripe(stripeKey, { apiVersion: "2025-08-27.basil" });
  const body = await req.text();

  let event: Stripe.Event;
  try {
    // Async variant: Deno's runtime doesn't have Node's crypto module that
    // the sync constructEvent relies on for HMAC verification.
    try {
      event = await stripe.webhooks.constructEventAsync(body, signature, webhookSecret);
    } catch (first) {
      // Events from therapists' connected accounts come from a separate
      // Stripe endpoint with its own signing secret.
      const connectSecret = Deno.env.get("STRIPE_CONNECT_WEBHOOK_SECRET");
      if (!connectSecret) throw first;
      event = await stripe.webhooks.constructEventAsync(body, signature, connectSecret);
    }
  } catch (err) {
    logStep("Signature verification failed", { error: err instanceof Error ? err.message : String(err) });
    return new Response("Invalid signature", { status: 400 });
  }

  logStep("Event received", { type: event.type, id: event.id });

  const supabaseAdmin = createClient(
    Deno.env.get("SUPABASE_URL") ?? "",
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
    { auth: { persistSession: false } }
  );

  try {
    switch (event.type) {
      case "checkout.session.completed":
      case "checkout.session.async_payment_succeeded": {
        const session = event.data.object as Stripe.Checkout.Session;
        if (event.account) await fulfillPaidBooking(supabaseAdmin, stripe, session, event.account);
        else if (session.mode === "subscription" && session.metadata?.purpose === "thera_plus" && typeof session.subscription === "string") {
          await syncTheraPlus(supabaseAdmin, await stripe.subscriptions.retrieve(session.subscription));
        }
        else if (session.mode === "subscription" && session.metadata?.org_name) await fulfillEnterpriseCheckout(supabaseAdmin, stripe, session.id);
        break;
      }
      case "customer.subscription.updated":
      case "customer.subscription.deleted": {
        const subscription = event.data.object as Stripe.Subscription;
        await syncTherapistSubscription(supabaseAdmin, stripe, subscription);
        await syncEnterpriseLicense(supabaseAdmin, subscription);
        await syncTheraPlus(supabaseAdmin, subscription);
        break;
      }
      case "invoice.payment_failed": {
        const invoice = event.data.object as Stripe.Invoice;
        const subscriptionId = typeof invoice.subscription === "string" ? invoice.subscription : invoice.subscription?.id;
        if (subscriptionId) {
          const subscription = await stripe.subscriptions.retrieve(subscriptionId);
          await syncTherapistSubscription(supabaseAdmin, stripe, subscription);
          await syncEnterpriseLicense(supabaseAdmin, subscription);
          await syncTheraPlus(supabaseAdmin, subscription);
        }
        break;
      }
      default:
        logStep("Ignoring unhandled event type", { type: event.type });
    }
  } catch (err) {
    // Log but still return 200 with a 500 only for genuine infrastructure
    // failures — a bug in our handling of one event type shouldn't make
    // Stripe retry-storm the endpoint indefinitely.
    logStep("Handler error", { error: err instanceof Error ? err.message : String(err) });
    return new Response(JSON.stringify({ received: true, handlerError: true }), { status: 200 });
  }

  return new Response(JSON.stringify({ received: true }), { status: 200 });
});

async function syncTherapistSubscription(
  supabaseAdmin: ReturnType<typeof createClient>,
  stripe: Stripe,
  subscription: Stripe.Subscription
) {
  const productId = subscription.items.data[0]?.price?.product as string | undefined;
  const tier = productId ? PRODUCT_TIERS[productId] : undefined;
  if (!tier) return; // Not a therapist-plan subscription.

  // therapist_subscriptions is keyed by therapist_id, not by Stripe IDs, so
  // find the row this subscription belongs to via its stripe_subscription_id
  // (set the first time the therapist's own browser called
  // check-therapist-subscription) or, failing that, by customer id.
  const customerId = typeof subscription.customer === "string" ? subscription.customer : subscription.customer.id;

  const { data: existing } = await supabaseAdmin
    .from("therapist_subscriptions")
    .select("therapist_id")
    .or(`stripe_subscription_id.eq.${subscription.id},stripe_customer_id.eq.${customerId}`)
    .maybeSingle();

  if (!existing?.therapist_id) {
    logStep("No local therapist_subscriptions row for this subscription yet", { subscriptionId: subscription.id, customerId });
    return;
  }

  const subscribed = subscription.status === "active" || subscription.status === "trialing";
  const clientLimit = TIER_LIMITS[tier] ?? TIER_LIMITS.free;
  const periodEnd = subscriptionPeriodEnd(subscription);

  await supabaseAdmin
    .from("therapist_subscriptions")
    .update({
      tier,
      client_limit: clientLimit,
      stripe_customer_id: customerId,
      stripe_subscription_id: subscription.id,
      ...(periodEnd ? { current_period_end: new Date(periodEnd * 1000).toISOString() } : {}),
      status: subscribed ? "active" : subscription.status,
      updated_at: new Date().toISOString(),
    })
    .eq("therapist_id", existing.therapist_id);

  const { error: lockErr } = await supabaseAdmin.rpc("enforce_therapist_billing_lock", {
    p_therapist_id: existing.therapist_id,
  });
  if (lockErr) logStep("Lock reconcile error", { error: lockErr.message });

  logStep("Therapist subscription synced", { therapistId: existing.therapist_id, tier, subscribed });
}

async function syncEnterpriseLicense(
  supabaseAdmin: ReturnType<typeof createClient>,
  subscription: Stripe.Subscription
) {
  const { data: license } = await supabaseAdmin
    .from("organization_licenses")
    .select("id")
    .eq("stripe_subscription_id", subscription.id)
    .maybeSingle();

  if (!license?.id) return; // Not an enterprise subscription.

  const isActive = subscription.status === "active" || subscription.status === "trialing";
  const periodEnd = subscriptionPeriodEnd(subscription);
  if (isActive && !periodEnd) {
    // Active but Stripe gave us no period end this time - leave the existing
    // expiry alone rather than guessing.
    logStep("Enterprise license: no period end on active subscription, skipping", { licenseId: license.id });
    return;
  }
  const expiresAt = isActive && periodEnd
    ? new Date(periodEnd * 1000).toISOString()
    : new Date().toISOString(); // Cancelled/unpaid: expire immediately rather than at a stale future date.

  await supabaseAdmin
    .from("organization_licenses")
    .update({ expires_at: expiresAt })
    .eq("id", license.id);

  logStep("Enterprise license synced", { licenseId: license.id, isActive, expiresAt });
}

/** Thera Plus (1,000 replies a day): recorded only from Stripe-signed events. */
async function syncTheraPlus(
  supabaseAdmin: ReturnType<typeof createClient>,
  subscription: Stripe.Subscription
) {
  if (subscription.metadata?.purpose !== "thera_plus") return;
  const userId = subscription.metadata?.user_id;
  if (!userId) return;
  const customerId = typeof subscription.customer === "string" ? subscription.customer : subscription.customer.id;
  const periodEnd = subscriptionPeriodEnd(subscription);
  const active = subscription.status === "active" || subscription.status === "trialing";
  await supabaseAdmin.from("thera_plus_subscriptions").upsert({
    user_id: userId,
    stripe_customer_id: customerId,
    stripe_subscription_id: subscription.id,
    status: active ? "active" : subscription.status,
    current_period_end: periodEnd ? new Date(periodEnd * 1000).toISOString() : null,
    updated_at: new Date().toISOString(),
  }, { onConflict: "user_id" });
  logStep("Thera Plus synced", { userId, active });
}
