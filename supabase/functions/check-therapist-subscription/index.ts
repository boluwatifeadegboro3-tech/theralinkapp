// @ts-nocheck -- runtime-verified; upstream type definitions drift between Deno releases
import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { findOwnedCustomerByEmail } from "../_shared/stripe-customer.ts";
import { checkRateLimit } from "../_shared/rate-limit.ts";
import Stripe from "https://esm.sh/stripe@18.5.0";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.2";
import { redactForLog } from "../_shared/log-redact.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const logStep = (step: string, details?: Record<string, unknown>) => {
  const detailsStr = details ? ` - ${JSON.stringify(redactForLog(details))}` : '';
  console.log(`[CHECK-THERAPIST-SUBSCRIPTION] ${step}${detailsStr}`);
};

// Stripe's Basil API version (2025-03-31+) removed current_period_end/start
// from the top-level Subscription object - it now only lives per item. We
// never mix billing intervals on one subscription, so the first item's
// value is the subscription's period end.
function subscriptionPeriodEnd(subscription: Stripe.Subscription): number | undefined {
  return subscription.items.data[0]?.current_period_end;
}

// Product ID to tier mapping
const PRODUCT_TIERS: Record<string, string> = {
  'prod_UFe0KEDqhSaIi8': 'starter', // Starter Monthly
  'prod_UFe00hnYqPiLB0': 'starter', // Starter Annual
  'prod_UFe0DtTed9qAz3': 'pro',     // Pro Monthly
  'prod_UFe03vqXVFDzFZ': 'pro',     // Pro Annual
};

const TIER_LIMITS: Record<string, number> = {
  free: 3,
  starter: 10,
  pro: 999999,
  enterprise: 999999,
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

    // Use getClaims() for local JWT validation (works with Lovable Cloud ES256 JWTs)
    // getUser() fails because it does a server-side session lookup (session_not_found)
    const authClient = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_ANON_KEY") ?? "",
      { global: { headers: { Authorization: authHeader } }, auth: { persistSession: false } }
    );
    const { data: claimsData, error: claimsError } = await authClient.auth.getClaims(token);
    if (claimsError || !claimsData?.claims) {
      throw new Error(`Authentication error: ${claimsError?.message ?? "Invalid token"}`);
    }
    const userId = claimsData.claims.sub;
    const userEmail = claimsData.claims.email as string | undefined;
    if (!userId || !userEmail) throw new Error("User not authenticated or email not available");
    logStep("User authenticated via claims", { userId });

    const rl = await checkRateLimit(`check-therapist-subscription:user:${userId}`, 10, 60);
    if (!rl.allowed) {
      return new Response(JSON.stringify({ error: "Too many requests" }), {
        status: 429,
        headers: { ...corsHeaders, "Content-Type": "application/json", "Retry-After": String(rl.retryAfter) },
      });
    }

    // Service role client for DB operations
    const supabaseClient = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
      { auth: { persistSession: false } }
    );
    // Get current client count from database
    const { data: clientCountData } = await supabaseClient.rpc('get_therapist_client_count', {
      p_therapist_id: userId
    });
    const currentClientCount = clientCountData || 0;
    logStep("Current client count", { currentClientCount });

    // Pilot access granted by an admin (free paid plan until a date).
    const { data: pilotGrant } = await supabaseClient
      .from('therapist_pilot_grants')
      .select('tier, ends_at')
      .eq('therapist_id', userId)
      .gt('ends_at', new Date().toISOString())
      .maybeSingle();
    const pilotTier: string | null = pilotGrant?.tier ?? null;
    const pilotUntil: string | null = pilotGrant?.ends_at ?? null;
    if (pilotTier) logStep("Active pilot grant", { pilotTier, pilotUntil });

    const stripe = new Stripe(stripeKey, { apiVersion: "2025-08-27.basil" });

    // Prefer the customer ID already stored from a prior check — email
    // lookup alone breaks silently for a subscriber who has since changed
    // their account email (they'd be treated as free tier, which for a
    // therapist can wrongly trigger enforce_therapist_billing_lock on
    // their real clients).
    const { data: existingSub } = await supabaseClient
      .from('therapist_subscriptions')
      .select('stripe_customer_id')
      .eq('therapist_id', userId)
      .maybeSingle();

    let resolvedCustomerId: string | null = null;
    if (existingSub?.stripe_customer_id) {
      try {
        const existingCustomer = await stripe.customers.retrieve(existingSub.stripe_customer_id);
        if (!existingCustomer.deleted) resolvedCustomerId = existingCustomer.id;
      } catch {
        // Stored ID no longer resolves (e.g. test/live key mismatch); fall
        // through to the email lookup below.
      }
    }

    const customers = resolvedCustomerId
      ? { data: [{ id: resolvedCustomerId } as Stripe.Customer] }
      : await (async () => {
          const owned = await findOwnedCustomerByEmail(stripe, userEmail, userId);
          return { data: owned ? [{ id: owned } as Stripe.Customer] : [] };
        })();

    if (customers.data.length === 0) {
      const freeTier = pilotTier ?? 'free';
      logStep("No Stripe customer found", { tier: freeTier });

      await supabaseClient
        .from('therapist_subscriptions')
        .upsert({
          therapist_id: userId,
          tier: freeTier,
          client_limit: TIER_LIMITS[freeTier],
          status: 'active',
        }, { onConflict: 'therapist_id' });
      if (pilotTier) await supabaseClient.rpc('enforce_therapist_billing_lock', { p_therapist_id: userId });

      return new Response(JSON.stringify({
        subscribed: !!pilotTier,
        tier: freeTier,
        clientLimit: TIER_LIMITS[freeTier],
        effectiveClientLimit: TIER_LIMITS[freeTier],
        lapsed: false,
        stripeStatus: pilotTier ? 'pilot' : 'inactive',
        currentClientCount,
        subscriptionEnd: pilotUntil,
        pilotUntil,
      }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 200,
      });

    }

    const customerId = customers.data[0].id;
    logStep("Found Stripe customer", { customerId });

    // Check for therapist-specific subscriptions (include lapsed statuses)
    const subscriptions = await stripe.subscriptions.list({
      customer: customerId,
      status: "all",
      limit: 20,
    });

    // Find therapist subscription — prefer active, otherwise the most recent therapist sub (for lapse detection)
    let therapistSubscription: Stripe.Subscription | null = null;
    let tier = 'free';
    let subscriptionEnd: string | null = null;
    let stripeStatus = 'inactive';

    const therapistSubs = subscriptions.data
      .filter((s) => PRODUCT_TIERS[s.items.data[0]?.price?.product as string])
      .sort((a, b) => (b.created || 0) - (a.created || 0));

    const activeSub = therapistSubs.find((s) => s.status === 'active' || s.status === 'trialing');
    const pickedSub = activeSub ?? therapistSubs[0] ?? null;

    if (pickedSub) {
      therapistSubscription = pickedSub;
      const productId = pickedSub.items.data[0]?.price?.product as string;
      tier = PRODUCT_TIERS[productId];
      const periodEnd = subscriptionPeriodEnd(pickedSub);
      subscriptionEnd = periodEnd ? new Date(periodEnd * 1000).toISOString() : null;
      stripeStatus = pickedSub.status;
      logStep("Found therapist subscription", { subscriptionId: pickedSub.id, productId, tier, stripeStatus });
    }

    let subscribed = stripeStatus === 'active' || stripeStatus === 'trialing';
    // A pilot grant wins unless the therapist already pays for an equal or higher plan.
    const TIER_RANK: Record<string, number> = { free: 0, starter: 1, pro: 2, enterprise: 3 };
    if (pilotTier && (!subscribed || (TIER_RANK[tier] ?? 0) < (TIER_RANK[pilotTier] ?? 0))) {
      tier = pilotTier;
      subscribed = true;
      stripeStatus = 'pilot';
      subscriptionEnd = pilotUntil;
    }
    const lapsed = tier !== 'free' && !subscribed;
    const effectiveClientLimit = lapsed ? TIER_LIMITS.free : (TIER_LIMITS[tier] || TIER_LIMITS.free);
    const clientLimit = TIER_LIMITS[tier] || TIER_LIMITS.free;

    // Update database with subscription info
    await supabaseClient
      .from('therapist_subscriptions')
      .upsert({
        therapist_id: userId,
        tier,
        client_limit: clientLimit,
        stripe_customer_id: customerId,
        stripe_subscription_id: therapistSubscription?.id || null,
        current_period_end: subscriptionEnd,
        status: subscribed ? 'active' : (stripeStatus === 'inactive' ? 'inactive' : stripeStatus),
      }, { onConflict: 'therapist_id' });

    // Reconcile per-client billing locks
    const { error: lockErr } = await supabaseClient.rpc('enforce_therapist_billing_lock', { p_therapist_id: userId });
    if (lockErr) logStep("Lock reconcile error", { error: lockErr.message });

    logStep("Subscription check complete", { subscribed, tier, lapsed, effectiveClientLimit });

    return new Response(JSON.stringify({
      subscribed,
      tier,
      clientLimit,
      effectiveClientLimit,
      lapsed,
      stripeStatus,
      currentClientCount,
      subscriptionEnd,
      pilotUntil,
    }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 200,
    });

  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    logStep("ERROR in check-therapist-subscription", { message: errorMessage });
    return new Response(JSON.stringify({ error: "Internal server error" }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 500,
    });
  }
});
