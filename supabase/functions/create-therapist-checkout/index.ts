// @ts-nocheck -- runtime-verified; upstream type definitions drift between Deno releases
import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { findOwnedCustomerByEmail } from "../_shared/stripe-customer.ts";
import Stripe from "https://esm.sh/stripe@18.5.0";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.2";
import { verifyJwt } from "../_shared/auth.ts";
import { checkRateLimit } from "../_shared/rate-limit.ts";
import { redactForLog } from "../_shared/log-redact.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const logStep = (step: string, details?: Record<string, unknown>) => {
  const detailsStr = details ? ` - ${JSON.stringify(redactForLog(details))}` : '';
  console.log(`[CREATE-THERAPIST-CHECKOUT] ${step}${detailsStr}`);
};

// Stripe price IDs for therapist subscriptions
const PRICE_IDS: Record<string, string> = {
  starter_monthly: 'price_1TH8iORHrxzpkxJHOwbb5UIP',
  starter_annual: 'price_1TH8iPRHrxzpkxJHCjxkI2gd',
  pro_monthly: 'price_1TH8iQRHrxzpkxJHFDcIoNox',
  pro_annual: 'price_1TH8iRRHrxzpkxJHxLe0ZPce',
};

const TIER_LIMITS: Record<string, number> = {
  starter: 10,
  pro: 999999,
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    logStep("Function started");

    const stripeKey = Deno.env.get("STRIPE_SECRET_KEY");
    if (!stripeKey) throw new Error("STRIPE_SECRET_KEY is not set");
    logStep("Stripe key verified");

    const supabaseClient = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_ANON_KEY") ?? ""
    );
    const supabaseAdmin = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
      { auth: { persistSession: false } }
    );

    const authHeader = req.headers.get("Authorization");
    if (!authHeader) throw new Error("No authorization header provided");
    logStep("Authorization header found");

    const token = authHeader.replace("Bearer ", "");
    const { data: userData, error: userError } = await verifyJwt(req.headers.get('Authorization'));
    if (userError) throw new Error(`Authentication error: ${userError.message}`);
    const user = userData.user;
    if (!user?.email) throw new Error("User not authenticated or email not available");
    logStep("User authenticated", { userId: user.id });

    const rl = await checkRateLimit(`create-therapist-checkout:user:${user.id}`, 5, 60);
    if (!rl.allowed) {
      return new Response(JSON.stringify({ error: "Too many requests" }), {
        status: 429,
        headers: { ...corsHeaders, "Content-Type": "application/json", "Retry-After": String(rl.retryAfter) },
      });
    }

    const { tier, interval } = await req.json();
    logStep("Request body parsed", { tier, interval });

    if (!tier || !interval) {
      throw new Error("Missing tier or interval in request body");
    }

    const priceKey = `${tier}_${interval}`;
    const priceId = PRICE_IDS[priceKey];
    if (!priceId) {
      throw new Error(`Invalid tier/interval combination: ${priceKey}`);
    }
    logStep("Price ID resolved", { priceKey, priceId });

    const stripe = new Stripe(stripeKey, { apiVersion: "2025-08-27.basil" });

    // Prefer the customer ID already stored from a prior check — email
    // lookup alone breaks silently for a subscriber who has since changed
    // their account email (mirrors check-therapist-subscription).
    const { data: storedSub } = await supabaseAdmin
      .from('therapist_subscriptions')
      .select('stripe_customer_id')
      .eq('therapist_id', user.id)
      .maybeSingle();

    let customerId: string | undefined;
    if (storedSub?.stripe_customer_id) {
      try {
        const existingCustomer = await stripe.customers.retrieve(storedSub.stripe_customer_id);
        if (!existingCustomer.deleted) customerId = existingCustomer.id;
      } catch {
        // Stored ID no longer resolves; fall through to the email lookup below.
      }
    }
    if (!customerId) {
      customerId = await findOwnedCustomerByEmail(stripe, user.email, user.id);
    }
    if (customerId) {
      logStep("Found existing Stripe customer", { customerId });
    } else {
      logStep("No existing customer found, will create during checkout");
    }

    const clientLimit = TIER_LIMITS[tier] || 10;

    // Changing plan while already subscribed must update the existing
    // subscription in place, never create a second Checkout Session — a
    // "subscription" mode Checkout always creates a brand new subscription,
    // which previously left a therapist billed for both the old and new
    // plan simultaneously.
    if (customerId) {
      const therapistPriceIds = new Set(Object.values(PRICE_IDS));
      const existingSubs = await stripe.subscriptions.list({
        customer: customerId,
        status: "active",
        limit: 10,
      });
      const existingSub = existingSubs.data.find((s) =>
        therapistPriceIds.has(s.items.data[0]?.price?.id ?? "")
      );

      if (existingSub) {
        logStep("Existing active therapist subscription found, updating in place", {
          subscriptionId: existingSub.id,
        });
        await stripe.subscriptions.update(existingSub.id, {
          items: [{ id: existingSub.items.data[0].id, price: priceId }],
          proration_behavior: "create_prorations",
          metadata: {
            user_id: user.id,
            tier,
            client_limit: clientLimit.toString(),
            subscription_type: "therapist",
          },
        });

        return new Response(JSON.stringify({ updated: true, url: null }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
          status: 200,
        });
      }
    }

    const ALLOWED_ORIGINS = new Set(["https://theralinkapp.me", "https://www.theralinkapp.me", "https://theralinkapp.lovable.app"]);
    const reqOrigin = req.headers.get("origin") ?? "";
    const origin = ALLOWED_ORIGINS.has(reqOrigin) ? reqOrigin : "https://theralinkapp.me";
    if (!customerId) {
      const created = await stripe.customers.create({
        email: user.email,
        metadata: { supabase_user_id: user.id },
      });
      customerId = created.id;
    }
    const session = await stripe.checkout.sessions.create({
      customer: customerId,
      subscription_data: { metadata: { user_id: user.id, tier, subscription_type: 'therapist' } },
      line_items: [
        {
          price: priceId,
          quantity: 1,
        },
      ],
      mode: "subscription",
      success_url: `${origin}/therapist?subscription=success`,
      cancel_url: `${origin}/therapist?subscription=cancelled`,
      metadata: {
        user_id: user.id,
        tier: tier,
        client_limit: clientLimit.toString(),
        subscription_type: 'therapist',
      },
    });

    logStep("Checkout session created", { sessionId: session.id, url: session.url });

    return new Response(JSON.stringify({ url: session.url }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 200,
    });
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    logStep("ERROR in create-therapist-checkout", { message: errorMessage });
    return new Response(JSON.stringify({ error: "Internal server error" }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 500,
    });
  }
});
