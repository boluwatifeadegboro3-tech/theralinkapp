// @ts-nocheck -- runtime-verified; upstream type definitions drift between Deno releases
// A client pays one of their own unpaid session charges by card. The money
// goes straight to the therapist's linked Stripe account as a direct charge
// (the therapist is the merchant; Stripe carries loss liability, matching the
// Theralink Connect setup). Actions: "checkout" | "verify".
import Stripe from "https://esm.sh/stripe@18.5.0";
import { createClient } from "npm:@supabase/supabase-js@2";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { z } from "npm:zod@3.23.8";
import { verifyJwt } from "../_shared/auth.ts";
import { checkRateLimit } from "../_shared/rate-limit.ts";
import { paymentReturnOrigin } from '../_shared/payment-return-origin.ts';
import { PAY_IN_OWN_CURRENCY, toMinorUnits, mayAccessCharge, checkoutMatchesCharge, verifiedCardPayment } from '../_shared/session-payment.ts';

// Theralink's share of each card payment, in percent. 0 = therapist keeps it all.
const PLATFORM_FEE_PERCENT = 0;

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });

const Body = z.object({
  action: z.enum(["checkout", "verify"]),
  charge_id: z.string().uuid(),
  origin: z.string().url().optional(),
});

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  try {
    const { data: auth, error: authErr } = await verifyJwt(req.headers.get("Authorization"));
    const user = auth.user;
    if (authErr || !user) return json({ error: "Please sign in again." }, 401);

    const rl = await checkRateLimit(`pay-session-charge:${user.id}`, 15, 60);
    if (!rl.allowed) return json({ error: "Too many requests" }, 429);

    const parsed = Body.safeParse(await req.json().catch(() => ({})));
    if (!parsed.success) return json({ error: parsed.error.flatten().fieldErrors }, 400);
    const { action, charge_id } = parsed.data;
    const origin = paymentReturnOrigin(parsed.data.origin);

    const admin = createClient(Deno.env.get("SUPABASE_URL") ?? '', Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? '', { auth: { persistSession: false } });
    const { data: charge } = await admin
      .from("session_charges")
      .select("id, therapist_id, client_id, amount, currency, session_date, paid_status, stripe_checkout_session_id, slot_proposal_id")
      .eq("id", charge_id)
      .maybeSingle();
    // Only the client can pay; either participant can check their own charge.
    if (!charge || !mayAccessCharge(charge, user.id, action)) return json({ error: "Charge not found." }, 404);

    const stripe = new Stripe(Deno.env.get("STRIPE_SECRET_KEY") ?? '', { apiVersion: "2025-08-27.basil" });

    const { data: acct } = await admin.from("therapist_payment_accounts")
      .select("stripe_account_id, charges_enabled").eq("therapist_id", charge.therapist_id).maybeSingle();

    if (action === "verify") {
      if (charge.paid_status === "paid") return json({ paid: true });
      if (!charge.stripe_checkout_session_id || !acct?.stripe_account_id) return json({ paid: false });
      // Direct charges live on the therapist's own Stripe account.
      const session = await stripe.checkout.sessions.retrieve(
        charge.stripe_checkout_session_id,
        {},
        { stripeAccount: acct.stripe_account_id },
      );
      if (verifiedCardPayment(session, charge)) {
        const { error } = await admin.from("session_charges")
          .update({ paid_status: "paid", paid_via: "card", paid_at: new Date().toISOString() })
          .eq("id", charge.id).eq('paid_status', 'unpaid');
        if (error) throw new Error('Could not record verified payment');
        return json({ paid: true });
      }
      return json({ paid: false });
    }

    if (charge.paid_status !== "unpaid") return json({ error: "This session is already settled." }, 409);
    // Booking payments must go through book-paid-session so payment confirms the time.
    if (charge.slot_proposal_id) return json({ error: "Pay for this session from the suggested times." }, 409);
    const amountMinor = toMinorUnits(Number(charge.amount), charge.currency);
    if (amountMinor < 50) return json({ error: "This amount is too small to pay by card." }, 400);

    if (!acct?.charges_enabled || !acct.stripe_account_id) return json({ error: "Your therapist doesn't take card payments yet." }, 409);

    // Reuse an open Checkout so repeated taps never create competing payments.
    if (charge.stripe_checkout_session_id) {
      const previous = await stripe.checkout.sessions.retrieve(charge.stripe_checkout_session_id, {}, { stripeAccount: acct.stripe_account_id });
      if (previous.payment_status === 'paid') return json({ error: 'Payment already received. Refresh your receipt to confirm it.' }, 409);
      if (previous.status === 'open' && previous.url && checkoutMatchesCharge(previous, charge)) return json({ url: previous.url });
      if (previous.status === 'open') await stripe.checkout.sessions.expire(previous.id, {}, { stripeAccount: acct.stripe_account_id });
    }

    const fee = Math.floor((amountMinor * PLATFORM_FEE_PERCENT) / 100);
    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      ...PAY_IN_OWN_CURRENCY,
      customer_email: user.email ?? undefined,
      line_items: [{
        quantity: 1,
        price_data: {
          currency: charge.currency.toLowerCase(),
          unit_amount: amountMinor,
          product_data: { name: `Therapy session on ${charge.session_date}` },
        },
      }],
      payment_intent_data: {
        ...(fee > 0 ? { application_fee_amount: fee } : {}),
        metadata: { charge_id: charge.id },
        ...(user.email ? { receipt_email: user.email } : {}),
      },
      metadata: { charge_id: charge.id },
      success_url: `${origin}/my-therapist?paid=${charge.id}`,
      cancel_url: `${origin}/my-therapist`,
    }, { stripeAccount: acct.stripe_account_id, idempotencyKey: `session-charge-own-currency:${charge.id}:${charge.stripe_checkout_session_id ?? 'first'}:${amountMinor}:${charge.currency}` });
    const { error: saveError } = await admin.from("session_charges").update({ stripe_checkout_session_id: session.id }).eq("id", charge.id).eq('paid_status', 'unpaid');
    if (saveError) throw new Error('Could not save Checkout reference');
    return json({ url: session.url });
  } catch (e) {
    console.error("[pay-session-charge]", e instanceof Error ? e.message : e);
    return json({ error: "Card payment isn't available right now. Please try again." }, 500);
  }
});
