// @ts-nocheck -- runtime-verified; upstream type definitions drift between Deno releases
// Upfront payment to book a therapist-proposed session time.
// The time is only confirmed (video session created) after Stripe confirms payment
// on the therapist's connected account. Actions: "checkout" | "verify".
import Stripe from "https://esm.sh/stripe@18.5.0";
import { createClient } from "npm:@supabase/supabase-js@2";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { z } from "npm:zod@3.23.8";
import { verifyJwt } from "../_shared/auth.ts";
import { checkRateLimit } from "../_shared/rate-limit.ts";
import { refundSessionCharge } from '../_shared/refund-session-charge.ts';
import { paymentReturnOrigin } from '../_shared/payment-return-origin.ts';
import { toMinorUnits, checkoutMatchesCharge, verifiedCardPayment } from '../_shared/session-payment.ts';

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });

const Body = z.discriminatedUnion("action", [
  z.object({ action: z.literal("checkout"), proposal_id: z.string().uuid(), slot_index: z.number().int().min(1).max(3), origin: z.string().url().optional() }),
  z.object({ action: z.literal("verify"), charge_id: z.string().uuid() }),
  z.object({ action: z.literal("refund"), charge_id: z.string().uuid() }),
]);

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  try {
    const { data: auth, error: authErr } = await verifyJwt(req.headers.get("Authorization"));
    const user = auth.user;
    if (authErr || !user) return json({ error: "Please sign in again." }, 401);
    const rl = await checkRateLimit(`book-paid-session:${user.id}`, 15, 60);
    if (!rl.allowed) return json({ error: "Too many requests" }, 429);

    const parsed = Body.safeParse(await req.json().catch(() => ({})));
    if (!parsed.success) return json({ error: "Invalid request" }, 400);
    const input = parsed.data;

    const admin = createClient(Deno.env.get("SUPABASE_URL") ?? '', Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? '', { auth: { persistSession: false } });
    const stripe = new Stripe(Deno.env.get("STRIPE_SECRET_KEY") ?? '', { apiVersion: "2025-08-27.basil" });

    if (input.action === "refund") {
      // Therapist discretion: only the charge's therapist can issue a full refund.
      const { data: c } = await admin.from("session_charges").select("therapist_id").eq("id", input.charge_id).maybeSingle();
      if (!c || c.therapist_id !== user.id) return json({ error: "Payment not found." }, 404);
      const ok = await refundSessionCharge(admin, input.charge_id, "Refunded by therapist");
      return ok ? json({ refunded: true }) : json({ error: "This payment can't be refunded." }, 409);
    }

    if (input.action === "verify") {
      const { data: charge } = await admin.from("session_charges")
        .select("id, therapist_id, client_id, amount, currency, paid_status, stripe_checkout_session_id, slot_proposal_id, video_session_id")
        .eq("id", input.charge_id).maybeSingle();
      if (!charge || (charge.client_id !== user.id && charge.therapist_id !== user.id) || !charge.slot_proposal_id) return json({ error: "Booking not found." }, 404);
      if (charge.video_session_id) return json({ booked: true, video_session_id: charge.video_session_id });
      const { data: acct } = await admin.from("therapist_payment_accounts").select("stripe_account_id").eq("therapist_id", charge.therapist_id).maybeSingle();
      if (!charge.stripe_checkout_session_id || !acct?.stripe_account_id) return json({ booked: false });
      const session = await stripe.checkout.sessions.retrieve(charge.stripe_checkout_session_id, {}, { stripeAccount: acct.stripe_account_id });
      if (!verifiedCardPayment(session, charge)) return json({ booked: false });
      const { data: videoId, error } = await admin.rpc("confirm_paid_session_booking", { p_charge_id: charge.id });
      if (error) throw new Error("Could not confirm booking");
      if (!videoId) {
        // Time no longer available (therapist cancelled or it was taken): refund in full.
        if (session.payment_intent) {
          await stripe.refunds.create({ payment_intent: String(session.payment_intent) }, { stripeAccount: acct.stripe_account_id, idempotencyKey: `refund-${charge.id}` });
          await admin.from("session_charges").update({ paid_status: "waived", notes: "Refunded: time no longer available" }).eq("id", charge.id);
        }
        return json({ booked: false, refunded: true });
      }
      try {
        await fetch(`${Deno.env.get("SUPABASE_URL")}/functions/v1/sync-video-session-integrations`, {
          method: "POST", headers: { "Content-Type": "application/json", Authorization: req.headers.get("Authorization") ?? '' },
          body: JSON.stringify({ video_session_id: videoId, action: "create" }),
        });
      } catch (_) { /* calendar sync is best-effort */ }
      return json({ booked: true, video_session_id: videoId });
    }

    // checkout
    const { data: prop } = await admin.from("session_slot_proposals")
      .select("id, therapist_client_id, status, expires_at, slot_1, slot_2, slot_3, session_fee, fee_currency, duration_minutes")
      .eq("id", input.proposal_id).maybeSingle();
    if (!prop) return json({ error: "This time is no longer available." }, 404);
    const { data: tc } = await admin.from("therapist_clients").select("therapist_user_id, client_user_id, status").eq("id", prop.therapist_client_id).maybeSingle();
    if (!tc || tc.client_user_id !== user.id || tc.status !== "active") return json({ error: "This time is no longer available." }, 404);
    if (prop.status !== "pending" || (prop.expires_at && new Date(prop.expires_at) < new Date())) return json({ error: "This time is no longer available." }, 409);
    if (prop.session_fee == null) return json({ error: "No payment is needed for this time." }, 400);
    const slot = [prop.slot_1, prop.slot_2, prop.slot_3][input.slot_index - 1];
    if (!slot || new Date(slot) < new Date()) return json({ error: "This time has passed." }, 409);

    const { data: acct } = await admin.from("therapist_payment_accounts").select("stripe_account_id, charges_enabled").eq("therapist_id", tc.therapist_user_id).maybeSingle();
    if (!acct?.charges_enabled || !acct.stripe_account_id) return json({ error: "Your therapist can't take card payments yet. Please message them." }, 409);

    const amount = Number(prop.session_fee);
    const currency = prop.fee_currency;
    const amountMinor = toMinorUnits(amount, currency);
    if (amountMinor < 50) return json({ error: "This amount is too small to pay by card." }, 400);

    // Reuse an existing unpaid booking charge for this exact time.
    let { data: charge } = await admin.from("session_charges")
      .select("id, therapist_id, client_id, amount, currency, stripe_checkout_session_id, paid_status")
      .eq("slot_proposal_id", prop.id).eq("slot_index", input.slot_index).eq("client_id", user.id).eq("paid_status", "unpaid").maybeSingle();
    if (charge && (Number(charge.amount) !== amount || charge.currency !== currency)) {
      await admin.from("session_charges").update({ amount, currency, stripe_checkout_session_id: null }).eq("id", charge.id);
      charge = { ...charge, amount, currency, stripe_checkout_session_id: null };
    }
    if (!charge) {
      const { data: created, error } = await admin.from("session_charges").insert({
        therapist_id: tc.therapist_user_id, client_id: user.id, amount, currency,
        session_date: String(slot).slice(0, 10), paid_status: "unpaid",
        slot_proposal_id: prop.id, slot_index: input.slot_index, notes: "Booking payment",
      }).select("id, therapist_id, client_id, amount, currency, stripe_checkout_session_id, paid_status").single();
      if (error) throw new Error("Could not start booking");
      charge = created;
    }

    if (charge.stripe_checkout_session_id) {
      const prev = await stripe.checkout.sessions.retrieve(charge.stripe_checkout_session_id, {}, { stripeAccount: acct.stripe_account_id });
      if (prev.payment_status === "paid") return json({ charge_id: charge.id, already_paid: true });
      if (prev.status === "open" && prev.url && checkoutMatchesCharge(prev, charge)) return json({ url: prev.url, charge_id: charge.id });
      if (prev.status === "open") await stripe.checkout.sessions.expire(prev.id, {}, { stripeAccount: acct.stripe_account_id });
    }

    const origin = paymentReturnOrigin(input.origin);
    const when = new Date(slot).toUTCString().replace(/:00 GMT$/, " UTC");
    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      customer_email: user.email ?? undefined,
      line_items: [{ quantity: 1, price_data: { currency, unit_amount: amountMinor, product_data: { name: `Therapy session, ${when}` } } }],
      payment_intent_data: { metadata: { charge_id: charge.id } },
      metadata: { charge_id: charge.id },
      expires_at: Math.floor(Date.now() / 1000) + 30 * 60,
      success_url: `${origin}/my-therapist?booked=${charge.id}`,
      cancel_url: `${origin}/my-therapist`,
    }, { stripeAccount: acct.stripe_account_id });
    await admin.from("session_charges").update({ stripe_checkout_session_id: session.id }).eq("id", charge.id);
    return json({ url: session.url, charge_id: charge.id });
  } catch (e) {
    console.error("[book-paid-session]", e instanceof Error ? e.message : e);
    return json({ error: "Something went wrong. Please try again." }, 500);
  }
});
