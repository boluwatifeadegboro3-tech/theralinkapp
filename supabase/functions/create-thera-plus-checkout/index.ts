// Starts a £4.99/month Thera Plus subscription (1,000 Thera replies a day).
// Access is granted only by stripe-webhook after Stripe confirms payment.
import Stripe from "https://esm.sh/stripe@18.5.0";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.2";
import { verifyJwt } from "../_shared/auth.ts";
import { checkRateLimit } from "../_shared/rate-limit.ts";
import { findOwnedCustomerByEmail } from "../_shared/stripe-customer.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });

export const THERA_PLUS_PRICE_ID = "price_1Uh9lQRHrxzpkxJHbAmEOsDA";
const ALLOWED_ORIGINS = ["https://theralinkapp.me", "https://www.theralinkapp.me", "https://theralinkapp.lovable.app"];

function returnOrigin(value: unknown): string {
  if (typeof value !== "string") return ALLOWED_ORIGINS[0];
  try {
    const url = new URL(value);
    if (url.protocol !== "https:") return ALLOWED_ORIGINS[0];
    if (ALLOWED_ORIGINS.includes(url.origin) || url.hostname.endsWith(".lovable.app")) return url.origin;
  } catch { /* fall through */ }
  return ALLOWED_ORIGINS[0];
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  try {
    const stripeKey = Deno.env.get("STRIPE_SECRET_KEY");
    if (!stripeKey) return json({ error: "Payments are not available right now." }, 503);
    const { data: auth, error: authErr } = await verifyJwt(req.headers.get("Authorization"));
    const user = auth?.user;
    if (authErr || !user?.email) return json({ error: "unauthorized" }, 401);
    const rl = await checkRateLimit(`thera-plus-checkout:user:${user.id}`, 5, 60);
    if (!rl.allowed) return json({ error: "Too many requests" }, 429);

    const body = await req.json().catch(() => ({}));
    const origin = returnOrigin(body?.origin);
    const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });

    const { data: existing } = await admin.from("thera_plus_subscriptions").select("status, stripe_customer_id, current_period_end").eq("user_id", user.id).maybeSingle();
    if (existing?.status === "active" && existing.current_period_end && new Date(existing.current_period_end) > new Date()) {
      return json({ already_active: true });
    }

    const stripe = new Stripe(stripeKey, { apiVersion: "2025-08-27.basil" });
    let customerId: string | undefined = existing?.stripe_customer_id ?? undefined;
    if (!customerId) customerId = await findOwnedCustomerByEmail(stripe, user.email, user.id);

    const session = await stripe.checkout.sessions.create({
      mode: "subscription",
      line_items: [{ price: THERA_PLUS_PRICE_ID, quantity: 1 }],
      ...(customerId ? { customer: customerId } : { customer_email: user.email }),
      client_reference_id: user.id,
      metadata: { purpose: "thera_plus", user_id: user.id },
      subscription_data: { metadata: { purpose: "thera_plus", user_id: user.id } },
      success_url: `${origin}/thera?plus=success`,
      cancel_url: `${origin}/thera?plus=cancelled`,
    });
    return json({ url: session.url });
  } catch (e) {
    console.error("create-thera-plus-checkout error", e instanceof Error ? e.message : String(e));
    return json({ error: "The upgrade could not be started. Please try again." }, 500);
  }
});
