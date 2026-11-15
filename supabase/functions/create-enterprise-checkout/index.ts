import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import Stripe from "https://esm.sh/stripe@18.5.0";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.2";
import { verifyJwt } from "../_shared/auth.ts";
import { resolveStripeCustomerId } from "../_shared/stripe-customer.ts";
import { checkRateLimit } from "../_shared/rate-limit.ts";
import { redactForLog } from "../_shared/log-redact.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// Enterprise pricing - seat count to price ID mapping (standard tiers)
const ENTERPRISE_PRICES: Record<number, string> = {
  10: "price_1SsrT3RHrxzpkxJHnb3Lx8lY",   // £99/month
  25: "price_1SsrTCRHrxzpkxJHRw2Bml85",   // £199/month
  50: "price_1SsrTDRHrxzpkxJHGsg50DzT",   // £349/month
  100: "price_1SsrTERHrxzpkxJH7fkuDxIT",  // £599/month
  250: "price_1SsrTFRHrxzpkxJHkYJxB1zd",  // £1,299/month
};

// Custom pricing constants
const PER_SEAT_RATE_PENCE = 550; // £5.50 in pence
const MIN_CUSTOM_SEATS = 300;
const MAX_CUSTOM_SEATS = 1000;

const logStep = (step: string, details?: Record<string, unknown>) => {
  const detailsStr = details ? ` - ${JSON.stringify(redactForLog(details))}` : '';
  console.log(`[CREATE-ENTERPRISE-CHECKOUT] ${step}${detailsStr}`);
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  const supabaseClient = createClient(
    Deno.env.get("SUPABASE_URL") ?? "",
    Deno.env.get("SUPABASE_ANON_KEY") ?? ""
  );
  const supabaseAdmin = createClient(
    Deno.env.get("SUPABASE_URL") ?? "",
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
    { auth: { persistSession: false } }
  );

  try {
    logStep("Function started");

    const stripeKey = Deno.env.get("STRIPE_SECRET_KEY");
    if (!stripeKey) throw new Error("STRIPE_SECRET_KEY is not set");
    logStep("Stripe key verified");

    const authHeader = req.headers.get("Authorization");
    if (!authHeader) throw new Error("No authorization header provided");

    const token = authHeader.replace("Bearer ", "");
    const { data: userData, error: userError } = await verifyJwt(req.headers.get('Authorization'));
    if (userError) throw new Error(`Authentication error: ${userError.message}`);
    
    const user = userData.user;
    if (!user?.email) throw new Error("User not authenticated or email not available");
    logStep("User authenticated", { userId: user.id });

    const rl = await checkRateLimit(`create-enterprise-checkout:user:${user.id}`, 5, 60);
    if (!rl.allowed) {
      return new Response(JSON.stringify({ error: "Too many requests" }), {
        status: 429,
        headers: { ...corsHeaders, "Content-Type": "application/json", "Retry-After": String(rl.retryAfter) },
      });
    }

    // Parse request body
    const { seatCount, orgName, orgType } = await req.json();
    
    if (!seatCount || !orgName || !orgType) {
      throw new Error("Missing required fields: seatCount, orgName, orgType");
    }

    const seatCountNum = parseInt(String(seatCount), 10);
    if (isNaN(seatCountNum) || seatCountNum < 1) {
      throw new Error("Invalid seat count");
    }

    logStep("Validated request", { seatCount: seatCountNum, orgName, orgType });

    const stripe = new Stripe(stripeKey, { apiVersion: "2025-08-27.basil" });

    // Check for existing Stripe customer (cached mapping first, email as fallback)
    const customerId = await resolveStripeCustomerId(supabaseAdmin, stripe, user.id, user.email);
    if (customerId) {
      logStep("Found existing Stripe customer", { customerId });
    }

    // Determine line item based on seat count
    let lineItem: Stripe.Checkout.SessionCreateParams.LineItem;

    if (ENTERPRISE_PRICES[seatCountNum]) {
      // Use predefined price for standard tiers
      logStep("Using standard tier pricing", { tier: seatCountNum, priceId: ENTERPRISE_PRICES[seatCountNum] });
      lineItem = {
        price: ENTERPRISE_PRICES[seatCountNum],
        quantity: 1,
      };
    } else if (seatCountNum >= MIN_CUSTOM_SEATS && seatCountNum <= MAX_CUSTOM_SEATS) {
      // Use dynamic pricing for custom seats
      const customPricePence = seatCountNum * PER_SEAT_RATE_PENCE;
      const customPricePounds = customPricePence / 100;
      logStep("Using custom dynamic pricing", { 
        seats: seatCountNum, 
        totalPence: customPricePence,
        totalPounds: customPricePounds 
      });
      
      lineItem = {
        price_data: {
          currency: 'gbp',
          product_data: {
            name: `Theralink Enterprise - ${seatCountNum} Seats`,
            description: `Monthly subscription for ${seatCountNum} team members`,
          },
          unit_amount: customPricePence,
          recurring: {
            interval: 'month',
          },
        },
        quantity: 1,
      };
    } else {
      throw new Error(`Invalid seat count: ${seatCountNum}. Standard tiers: 10, 25, 50, 100, 250. Custom range: ${MIN_CUSTOM_SEATS}-${MAX_CUSTOM_SEATS}.`);
    }

    // Create checkout session with organization metadata
    const ALLOWED_ORIGINS = new Set(["https://theralinkapp.me", "https://www.theralinkapp.me", "https://theralinkapp.lovable.app"]);
    const reqOrigin = req.headers.get("origin") ?? "";
    const origin = ALLOWED_ORIGINS.has(reqOrigin) ? reqOrigin : "https://theralinkapp.me";
    
    const session = await stripe.checkout.sessions.create({
      customer: customerId,
      customer_email: customerId ? undefined : user.email,
      line_items: [lineItem],
      mode: "subscription",
      success_url: `${origin}/enterprise/setup?success=true&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/enterprise/setup?canceled=true`,
      metadata: {
        user_id: user.id,
        org_name: orgName,
        org_type: orgType,
        seat_count: String(seatCountNum),
      },
      subscription_data: {
        metadata: {
          user_id: user.id,
          org_name: orgName,
          org_type: orgType,
          seat_count: String(seatCountNum),
        },
      },
    });

    logStep("Checkout session created", { sessionId: session.id, url: session.url });

    return new Response(JSON.stringify({ url: session.url }), {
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
