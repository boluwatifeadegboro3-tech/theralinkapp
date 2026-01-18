import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import Stripe from "https://esm.sh/stripe@14.21.0";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, stripe-signature",
};

const logStep = (step: string, details?: any) => {
  const detailsStr = details ? ` - ${JSON.stringify(details)}` : '';
  console.log(`[STRIPE-WEBHOOK] ${step}${detailsStr}`);
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const stripeSecretKey = Deno.env.get("STRIPE_SECRET_KEY");
    if (!stripeSecretKey) {
      throw new Error("STRIPE_SECRET_KEY is not set");
    }

    const stripe = new Stripe(stripeSecretKey, {
      apiVersion: "2023-10-16",
    });

    // Get the raw body for signature verification
    const body = await req.text();
    const signature = req.headers.get("stripe-signature");

    logStep("Received webhook", { hasSignature: !!signature });

    // Verify webhook signature
    const webhookSecret = Deno.env.get("STRIPE_WEBHOOK_SECRET");
    if (!webhookSecret) {
      logStep("STRIPE_WEBHOOK_SECRET is not set");
      return new Response("Webhook secret not configured", { status: 500 });
    }

    if (!signature) {
      logStep("Missing stripe-signature header");
      return new Response("Missing stripe-signature header", { status: 400 });
    }

    let event: Stripe.Event;
    try {
      event = stripe.webhooks.constructEvent(body, signature, webhookSecret);
      logStep("Signature verified successfully");
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Unknown error";
      logStep("Signature verification failed", { error: errorMessage });
      return new Response(`Webhook signature verification failed: ${errorMessage}`, { 
        status: 400 
      });
    }

    logStep("Processing event", { type: event.type });

    // Create Supabase admin client
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey);

    // Handle subscription events
    switch (event.type) {
      case "customer.subscription.created":
      case "customer.subscription.updated":
      case "customer.subscription.resumed": {
        const subscription = event.data.object as Stripe.Subscription;
        const customerId = subscription.customer as string;
        
        logStep("Processing subscription update", { customerId, status: subscription.status });

        // Get customer email
        const customer = await stripe.customers.retrieve(customerId);
        if (customer.deleted) {
          logStep("Customer was deleted");
          break;
        }

        const email = customer.email;
        if (!email) {
          logStep("No email found for customer");
          break;
        }

        // Find user by email
        const { data: profile, error: profileError } = await supabaseAdmin
          .from("profiles")
          .select("id")
          .eq("email", email)
          .single();

        if (profileError || !profile) {
          logStep("Could not find profile for email", { email, error: profileError });
          break;
        }

        const isActive = subscription.status === "active" || subscription.status === "trialing";
        const subscriptionEnd = subscription.current_period_end 
          ? new Date(subscription.current_period_end * 1000).toISOString()
          : null;
        const productId = subscription.items.data[0]?.price?.product as string;

        // Upsert subscription status
        const { error: upsertError } = await supabaseAdmin
          .from("subscription_status")
          .upsert({
            user_id: profile.id,
            is_subscribed: isActive,
            stripe_customer_id: customerId,
            subscription_end: subscriptionEnd,
            product_id: productId,
            updated_at: new Date().toISOString(),
          }, { onConflict: "user_id" });

        if (upsertError) {
          logStep("Failed to upsert subscription status", { error: upsertError });
        } else {
          logStep("Updated subscription status", { userId: profile.id, isActive });
        }
        break;
      }

      case "customer.subscription.deleted":
      case "customer.subscription.paused": {
        const subscription = event.data.object as Stripe.Subscription;
        const customerId = subscription.customer as string;

        logStep("Processing subscription cancellation", { customerId });

        // Get customer email
        const customer = await stripe.customers.retrieve(customerId);
        if (customer.deleted) {
          logStep("Customer was deleted");
          break;
        }

        const email = customer.email;
        if (!email) {
          logStep("No email found for customer");
          break;
        }

        // Find user by email
        const { data: profile, error: profileError } = await supabaseAdmin
          .from("profiles")
          .select("id")
          .eq("email", email)
          .single();

        if (profileError || !profile) {
          logStep("Could not find profile for email", { email, error: profileError });
          break;
        }

        // Update subscription status to inactive
        const { error: updateError } = await supabaseAdmin
          .from("subscription_status")
          .upsert({
            user_id: profile.id,
            is_subscribed: false,
            stripe_customer_id: customerId,
            subscription_end: null,
            updated_at: new Date().toISOString(),
          }, { onConflict: "user_id" });

        if (updateError) {
          logStep("Failed to update subscription status", { error: updateError });
        } else {
          logStep("Marked subscription as inactive", { userId: profile.id });
        }
        break;
      }

      case "checkout.session.completed": {
        const session = event.data.object as Stripe.Checkout.Session;
        
        if (session.mode === "subscription" && session.subscription) {
          const customerId = session.customer as string;
          const subscriptionId = session.subscription as string;
          
          logStep("Checkout completed", { customerId, subscriptionId });

          // Fetch the subscription details
          const subscription = await stripe.subscriptions.retrieve(subscriptionId);
          
          // Get customer email
          const customer = await stripe.customers.retrieve(customerId);
          if (customer.deleted) {
            logStep("Customer was deleted");
            break;
          }

          const email = customer.email;
          if (!email) {
            logStep("No email found for customer");
            break;
          }

          // Find user by email
          const { data: profile, error: profileError } = await supabaseAdmin
            .from("profiles")
            .select("id")
            .eq("email", email)
            .single();

          if (profileError || !profile) {
            logStep("Could not find profile for email", { email, error: profileError });
            break;
          }

          const isActive = subscription.status === "active" || subscription.status === "trialing";
          const subscriptionEnd = subscription.current_period_end 
            ? new Date(subscription.current_period_end * 1000).toISOString()
            : null;
          const productId = subscription.items.data[0]?.price?.product as string;

          // Upsert subscription status
          const { error: upsertError } = await supabaseAdmin
            .from("subscription_status")
            .upsert({
              user_id: profile.id,
              is_subscribed: isActive,
              stripe_customer_id: customerId,
              subscription_end: subscriptionEnd,
              product_id: productId,
              updated_at: new Date().toISOString(),
            }, { onConflict: "user_id" });

          if (upsertError) {
            logStep("Failed to upsert subscription status", { error: upsertError });
          } else {
            logStep("Updated subscription status from checkout", { userId: profile.id, isActive });
          }
        }
        break;
      }

      default:
        logStep("Unhandled event type", { type: event.type });
    }

    return new Response(JSON.stringify({ received: true }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 200,
    });
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    logStep("Webhook error", { error: errorMessage });
    return new Response(JSON.stringify({ error: errorMessage }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 500,
    });
  }
});
