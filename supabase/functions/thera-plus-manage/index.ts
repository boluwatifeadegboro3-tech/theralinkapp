// Thera Plus in Settings: see the plan, cancel at the end of the paid month,
// keep it after cancelling, or open Stripe for receipts and the card.
// Only the signed-in person's own subscription is ever read or changed, and
// access itself is still granted only by stripe-webhook.
import Stripe from "https://esm.sh/stripe@18.5.0";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.2";
import { verifyJwt } from "../_shared/auth.ts";
import { checkRateLimit } from "../_shared/rate-limit.ts";
import { paymentReturnOrigin } from "../_shared/payment-return-origin.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });

type Action = "status" | "cancel" | "resume" | "portal";
const ACTIONS: Action[] = ["status", "cancel", "resume", "portal"];

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  try {
    const { data: auth, error: authErr } = await verifyJwt(req.headers.get("Authorization"));
    const user = auth?.user;
    if (authErr || !user) return json({ error: "unauthorized" }, 401);
    const rl = await checkRateLimit(`thera-plus-manage:user:${user.id}`, 20, 60);
    if (!rl.allowed) return json({ error: "Too many requests" }, 429);

    const body = await req.json().catch(() => ({}));
    const action: Action = ACTIONS.includes(body?.action) ? body.action : "status";

    const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
    const { data: row, error: rowErr } = await admin.from("thera_plus_subscriptions")
      .select("status, stripe_customer_id, stripe_subscription_id, current_period_end")
      .eq("user_id", user.id).maybeSingle();
    if (rowErr) console.error("thera-plus-manage row read failed", rowErr.message);

    const periodEnd = row?.current_period_end ?? null;
    const active = row?.status === "active" && !!periodEnd && new Date(periodEnd) > new Date();
    const stripeKey = Deno.env.get("STRIPE_SECRET_KEY");

    if (!active || !row?.stripe_subscription_id || !stripeKey) {
      if (action !== "status") return json({ error: "Thera Plus is not on for this account." }, 400);
      return json({ plan: active ? "plus" : "free", periodEnd: active ? periodEnd : null, cancelling: false });
    }

    const stripe = new Stripe(stripeKey, { apiVersion: "2025-08-27.basil" });
    let sub: Stripe.Subscription;
    try {
      sub = await stripe.subscriptions.retrieve(row.stripe_subscription_id);
    } catch (e) {
      // Stripe unreachable or the stored id is stale: the plan itself is still
      // known from the webhook-written row, so show it rather than an error.
      console.error("thera-plus-manage stripe read failed", e instanceof Error ? e.message : String(e));
      if (action === "status") return json({ plan: "plus", periodEnd, cancelling: false });
      throw e;
    }
    // The stored id must be this person's Thera Plus, never anything else.
    if (sub.metadata?.purpose !== "thera_plus" || sub.metadata?.user_id !== user.id) {
      return json({ error: "Thera Plus could not be found." }, 404);
    }

    if (action === "portal") {
      const origin = paymentReturnOrigin(typeof body?.origin === "string" ? body.origin : undefined);
      const customer = typeof sub.customer === "string" ? sub.customer : sub.customer.id;
      const portal = await stripe.billingPortal.sessions.create({ customer, return_url: `${origin}/settings#theraPlus` });
      return json({ url: portal.url });
    }

    let current = sub;
    if (action === "cancel" && !sub.cancel_at_period_end) {
      current = await stripe.subscriptions.update(sub.id, { cancel_at_period_end: true });
    } else if (action === "resume" && sub.cancel_at_period_end) {
      current = await stripe.subscriptions.update(sub.id, { cancel_at_period_end: false });
    }
    const end = current.items.data[0]?.current_period_end;
    return json({
      plan: "plus",
      periodEnd: end ? new Date(end * 1000).toISOString() : periodEnd,
      cancelling: !!current.cancel_at_period_end,
    });
  } catch (e) {
    console.error("thera-plus-manage error", e instanceof Error ? e.message : String(e));
    return json({ error: "Thera Plus could not be updated. Please try again." }, 500);
  }
});
