import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import Stripe from "https://esm.sh/stripe@18.5.0";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.1";
import { verifyJwt } from "../_shared/auth.ts";
import { resolveStripeCustomerId } from "../_shared/stripe-customer.ts";
import { checkRateLimit } from "../_shared/rate-limit.ts";
import { redactForLog } from "../_shared/log-redact.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const logStep = (step: string, details?: Record<string, unknown>) => {
  const detailsStr = details ? ` - ${JSON.stringify(redactForLog(details))}` : '';
  console.log(`[CHECK-SUBSCRIPTION] ${step}${detailsStr}`);
};

// Stripe's Basil API version (2025-03-31+) removed current_period_end/start
// from the top-level Subscription object - it now only lives per item. We
// never mix billing intervals on one subscription, so the first item's
// value is the subscription's period end.
function subscriptionPeriodEnd(subscription: Stripe.Subscription): number | undefined {
  return subscription.items.data[0]?.current_period_end;
}

// Product IDs for tier identification - Updated to new products
const PRODUCT_TIERS: Record<string, string> = {
  "prod_TtcxySl6vSRZFZ": "premium",           // Monthly premium (£7.99)
  "prod_Ttcxk0q7AoA76O": "premium_annual",    // Annual premium (£63.99)
  // Legacy product IDs (keep for existing subscribers)
  "prod_Tk4xQHETSPqlpj": "premium",
  "prod_TqGUbq8Kv5wvGB": "premium_annual",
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

    const authHeader = req.headers.get("Authorization");
    if (!authHeader) throw new Error("No authorization header provided");
    logStep("Authorization header found");

    const token = authHeader.replace("Bearer ", "");
    logStep("Authenticating user with token");

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabaseClient = createClient(supabaseUrl, supabaseServiceKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    });
    
    const { data: { user }, error: userError } = await verifyJwt(req.headers.get('Authorization'));
    if (userError || !user) {
      logStep("Auth failed - returning free tier", { error: userError?.message });
      // Return unsubscribed state instead of 401 to prevent blank screens
      // when cached client tokens reference invalidated sessions
      return new Response(JSON.stringify({ 
        subscribed: false,
        tier: "free",
        subscription_end: null,
        product_id: null
      }), {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    if (!user.email) throw new Error("User email not available");
    logStep("User authenticated", { userId: user.id });

    const rl = await checkRateLimit(`check-subscription:user:${user.id}`, 10, 60);
    if (!rl.allowed) {
      return new Response(JSON.stringify({ error: "Too many requests" }), {
        status: 429,
        headers: { ...corsHeaders, "Content-Type": "application/json", "Retry-After": String(rl.retryAfter) },
      });
    }

    const stripe = new Stripe(stripeKey, { apiVersion: "2025-08-27.basil" });
    const customerId = await resolveStripeCustomerId(supabaseClient, stripe, user.id, user.email);

    if (!customerId) {
      logStep("No customer found, returning unsubscribed state");
      return new Response(JSON.stringify({
        subscribed: false,
        tier: "free",
        subscription_end: null,
        product_id: null
      }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 200,
      });
    }

    logStep("Found Stripe customer", { customerId });

    const subscriptions = await stripe.subscriptions.list({
      customer: customerId,
      status: "active",
      limit: 1,
    });
    
    const hasActiveSub = subscriptions.data.length > 0;
    let productId: string | null = null;
    let tier = "free";
    let subscriptionEnd: string | null = null;

    if (hasActiveSub) {
      const subscription = subscriptions.data[0];
      
      // Basil moved current_period_end off the subscription object onto its items.
      const periodEnd = subscriptionPeriodEnd(subscription);
      if (periodEnd) {
        subscriptionEnd = new Date(periodEnd * 1000).toISOString();
      }
      logStep("Active subscription found", { subscriptionId: subscription.id, endDate: subscriptionEnd });
      
      // Safely get product ID
      const priceItem = subscription.items?.data?.[0]?.price;
      if (priceItem?.product) {
        productId = priceItem.product as string;
        tier = PRODUCT_TIERS[productId] || "premium";
      } else {
        tier = "premium"; // Default to premium if we can't determine tier
      }
      logStep("Determined subscription tier", { productId, tier });
    } else {
      logStep("No active subscription found");
    }

    return new Response(JSON.stringify({
      subscribed: hasActiveSub,
      tier,
      product_id: productId,
      subscription_end: subscriptionEnd
    }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 200,
    });
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    logStep("ERROR", { message: errorMessage });
    return new Response(JSON.stringify({ error: "Internal server error" }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 500,
    });
  }
});
