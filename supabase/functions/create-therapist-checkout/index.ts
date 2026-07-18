import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import Stripe from "https://esm.sh/stripe@18.5.0";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.2";
import { verifyJwt } from "../_shared/auth.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const logStep = (step: string, details?: Record<string, unknown>) => {
  const detailsStr = details ? ` - ${JSON.stringify(details)}` : '';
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

    const authHeader = req.headers.get("Authorization");
    if (!authHeader) throw new Error("No authorization header provided");
    logStep("Authorization header found");

    const token = authHeader.replace("Bearer ", "");
    const { data: userData, error: userError } = await verifyJwt(req.headers.get('Authorization'));
    if (userError) throw new Error(`Authentication error: ${userError.message}`);
    const user = userData.user;
    if (!user?.email) throw new Error("User not authenticated or email not available");
    logStep("User authenticated", { userId: user.id, email: user.email });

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
    
    // Check for existing Stripe customer
    const customers = await stripe.customers.list({ email: user.email, limit: 1 });
    let customerId: string | undefined;
    if (customers.data.length > 0) {
      customerId = customers.data[0].id;
      logStep("Found existing Stripe customer", { customerId });
    } else {
      logStep("No existing customer found, will create during checkout");
    }

    const clientLimit = TIER_LIMITS[tier] || 10;

    const ALLOWED_ORIGINS = new Set(["https://theralinkapp.me", "https://www.theralinkapp.me", "https://theralinkapp.lovable.app"]);
    const reqOrigin = req.headers.get("origin") ?? "";
    const origin = ALLOWED_ORIGINS.has(reqOrigin) ? reqOrigin : "https://theralinkapp.me";
    const session = await stripe.checkout.sessions.create({
      customer: customerId,
      customer_email: customerId ? undefined : user.email,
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
