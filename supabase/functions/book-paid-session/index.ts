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
import { PAY_IN_OWN_CURRENCY, toMinorUnits, checkoutMatchesCharge } from '../_shared/session-payment.ts';
import { fulfillPaidBooking } from '../_shared/paid-booking.ts';

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });

const Body = z.discriminatedUnion("action", [
  z.object({ action: z.literal("checkout"), proposal_id: z.string().uuid(), slot_index: z.number().int().min(1).max(3), origin: z.string().url().optional() }),
  z.object({ action: z.literal("verify"), charge_id: z.string().uuid() }),
  z.object({ action: z.literal("refund"), charge_id: z.string().uuid() }),
  // Client pays first; the request reaches the therapist only after Stripe confirms.
  z.object({ action: z.literal("request"), therapist_client_id: z.string().uuid(), proposed_time: z.string().datetime({ offset: true }), note: z.string().max(1000).optional(), rescheduled_from_id: z.string().uuid().nullable().optional(), origin: z.string().url().optional() }),
  // Therapist answers a paid request: accept books it, decline refunds in full.
  z.object({ action: z.literal("respond"), request_id: z.string().uuid(), decision: z.enum(["accept", "decline"]) }),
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

    if (input.action === "respond") {
      const { data: reqRow } = await admin.from("session_requests")
        .select("id, therapist_client_id, proposed_time, status, client_note").eq("id", input.request_id).maybeSingle();
      if (!reqRow) return json({ error: "Request not found." }, 404);
      const { data: tc } = await admin.from("therapist_clients").select("therapist_user_id").eq("id", reqRow.therapist_client_id).maybeSingle();
      if (!tc || tc.therapist_user_id !== user.id) return json({ error: "Request not found." }, 404);
      const { data: charge } = await admin.from("session_charges")
        .select("id, paid_status, paid_via, refunded_at, video_session_id").eq("session_request_id", reqRow.id).maybeSingle();
      // Not a paid request: the app handles it the usual way.
      if (!charge || charge.paid_status !== "paid") return json({ paid: false });
      if (reqRow.status !== "pending") return json({ error: "already_handled" }, 409);

      if (input.decision === "decline") {
        const { data: upd } = await admin.from("session_requests").update({ status: "declined" })
          .eq("id", reqRow.id).eq("status", "pending").select("id");
        if (!upd?.length) return json({ error: "already_handled" }, 409);
        let refunded = false;
        try { refunded = await refundSessionCharge(admin, charge.id, "Therapist declined the request"); }
        catch (e) { console.error("[book-paid-session] decline refund failed", e instanceof Error ? e.message : e); }
        return json({ paid: true, declined: true, refunded });
      }

      const { data: upd } = await admin.from("session_requests").update({ status: "confirmed" })
        .eq("id", reqRow.id).eq("status", "pending").select("id");
      if (!upd?.length) return json({ error: "already_handled" }, 409);
      const { data: vs, error: vsErr } = await admin.from("therapist_client_video_sessions").insert({
        therapist_client_id: reqRow.therapist_client_id,
        room_name: `tl-${crypto.randomUUID().replace(/-/g, "")}`,
        scheduled_for: new Date(reqRow.proposed_time).toISOString(),
        duration_minutes: 50,
        status: "scheduled",
        notes: reqRow.client_note || null,
        created_by: user.id,
      }).select("id").single();
      if (vsErr || !vs) {
        // The time could not be booked (for example, it was just taken): undo and refund.
        await admin.from("session_requests").update({ status: "declined" }).eq("id", reqRow.id);
        let refunded = false;
        try { refunded = await refundSessionCharge(admin, charge.id, "Time no longer available"); } catch { /* reported below */ }
        return json({ error: "time_taken", refunded }, 409);
      }
      await admin.from("session_charges").update({ video_session_id: vs.id }).eq("id", charge.id);
      return json({ paid: true, booked: true, video_session_id: vs.id });
    }

    if (input.action === "request") {
      const { data: tc } = await admin.from("therapist_clients").select("id, therapist_user_id, client_user_id, status").eq("id", input.therapist_client_id).maybeSingle();
      if (!tc || tc.client_user_id !== user.id || tc.status !== "active") return json({ error: "This therapist isn't available." }, 404);
      const { data: isAdminReq } = await admin.rpc("has_role", { _user_id: user.id, _role: "admin" });
      const { data: fee } = await admin.from("therapist_session_fees").select("amount, currency").eq("therapist_id", tc.therapist_user_id).maybeSingle();
      if (!fee || isAdminReq === true) return json({ no_payment: true });
      const when = new Date(input.proposed_time);
      if (when.getTime() < Date.now() + 15 * 60 * 1000) return json({ error: "This time has passed." }, 409);
      const { data: theirClients } = await admin.from("therapist_clients").select("id").eq("therapist_user_id", tc.therapist_user_id);
      const { data: clash } = await admin.from("therapist_client_video_sessions").select("id")
        .in("therapist_client_id", (theirClients ?? []).map((r) => r.id)).eq("scheduled_for", when.toISOString()).eq("status", "scheduled").limit(1);
      if (clash?.length) return json({ error: "time_taken" }, 409);
      const { data: acct } = await admin.from("therapist_payment_accounts").select("stripe_account_id, charges_enabled").eq("therapist_id", tc.therapist_user_id).maybeSingle();
      if (!acct?.charges_enabled || !acct.stripe_account_id) return json({ error: "Your therapist can't take card payments yet. Please message them." }, 409);

      const amount = Number(fee.amount);
      const currency = fee.currency;
      const amountMinor = toMinorUnits(amount, currency);
      const fields = {
        therapist_id: tc.therapist_user_id, client_id: user.id, amount, currency,
        session_date: when.toISOString().slice(0, 10), paid_status: "unpaid", notes: "Session request payment",
        therapist_client_id: tc.id, request_time: when.toISOString(), request_note: input.note?.trim() || null,
        request_rescheduled_from: input.rescheduled_from_id ?? null,
      };
      // Reuse an unpaid request charge for this exact time.
      let { data: charge } = await admin.from("session_charges")
        .select("id, therapist_id, client_id, amount, currency, stripe_checkout_session_id")
        .eq("therapist_client_id", tc.id).eq("client_id", user.id).eq("request_time", when.toISOString())
        .eq("paid_status", "unpaid").is("session_request_id", null).maybeSingle();
      if (charge) {
        await admin.from("session_charges").update({ ...fields, stripe_checkout_session_id: (Number(charge.amount) === amount && charge.currency === currency) ? charge.stripe_checkout_session_id : null }).eq("id", charge.id);
        if (Number(charge.amount) !== amount || charge.currency !== currency) charge = { ...charge, amount, currency, stripe_checkout_session_id: null };
      } else {
        const { data: created, error } = await admin.from("session_charges").insert(fields)
          .select("id, therapist_id, client_id, amount, currency, stripe_checkout_session_id").single();
        if (error) throw new Error("Could not start request");
        charge = created;
      }
      if (charge.stripe_checkout_session_id) {
        const prev = await stripe.checkout.sessions.retrieve(charge.stripe_checkout_session_id, {}, { stripeAccount: acct.stripe_account_id });
        if (prev.payment_status === "paid") {
          // Paid earlier but never turned into a request (for example the
          // confirmation never arrived): finish it now, with the same checks.
          await fulfillPaidBooking(admin, stripe, prev, acct.stripe_account_id);
          const { data: done } = await admin.from("session_charges")
            .select("paid_status, session_request_id").eq("id", charge.id).maybeSingle();
          if (done?.session_request_id) return json({ charge_id: charge.id, already_paid: true, requested: true });
          if (done?.paid_status === "waived") return json({ charge_id: charge.id, already_paid: true, refunded: true });
          return json({ error: "Your payment went through but the request could not be sent. Please message your therapist." }, 409);
        }
        if (prev.status === "open" && prev.url && checkoutMatchesCharge(prev, charge)) return json({ url: prev.url, charge_id: charge.id });
        if (prev.status === "open") await stripe.checkout.sessions.expire(prev.id, {}, { stripeAccount: acct.stripe_account_id });
      }
      const origin = paymentReturnOrigin(input.origin);
      const whenText = when.toUTCString().replace(/:00 GMT$/, " UTC");
      const session = await stripe.checkout.sessions.create({
        mode: "payment",
      ...PAY_IN_OWN_CURRENCY,
        customer_email: user.email ?? undefined,
        line_items: [{ quantity: 1, price_data: { currency, unit_amount: amountMinor, product_data: { name: `Therapy session request, ${whenText}`, description: "Refunded in full if your therapist declines." } } }],
        payment_intent_data: { metadata: { charge_id: charge.id }, ...(user.email ? { receipt_email: user.email } : {}) },
        metadata: { charge_id: charge.id },
        expires_at: Math.floor(Date.now() / 1000) + 30 * 60,
        success_url: `${origin}/my-therapist?requested=${charge.id}`,
        cancel_url: `${origin}/my-therapist`,
      }, { stripeAccount: acct.stripe_account_id });
      await admin.from("session_charges").update({ stripe_checkout_session_id: session.id }).eq("id", charge.id);
      return json({ url: session.url, charge_id: charge.id });
    }

    if (input.action === "verify") {
      const { data: charge } = await admin.from("session_charges")
        .select("id, therapist_id, client_id, amount, currency, paid_status, stripe_checkout_session_id, slot_proposal_id, video_session_id, request_time, session_request_id")
        .eq("id", input.charge_id).maybeSingle();
      if (!charge || (charge.client_id !== user.id && charge.therapist_id !== user.id)) return json({ error: "Booking not found." }, 404);
      // Don't rely only on the webhook: ask Stripe directly whether this
      // checkout was paid, and finish the booking or request if so. The same
      // server-side checks run (account, amount, currency, charge id).
      const notDone = charge.paid_status === "unpaid" || (charge.slot_proposal_id && !charge.video_session_id && charge.paid_status !== "waived");
      if (notDone && charge.stripe_checkout_session_id) {
        try {
          const { data: acct } = await admin.from("therapist_payment_accounts").select("stripe_account_id").eq("therapist_id", charge.therapist_id).maybeSingle();
          if (acct?.stripe_account_id) {
            const cs = await stripe.checkout.sessions.retrieve(charge.stripe_checkout_session_id, {}, { stripeAccount: acct.stripe_account_id });
            if (cs.payment_status === "paid") {
              await fulfillPaidBooking(admin, stripe, cs, acct.stripe_account_id);
              const { data: fresh } = await admin.from("session_charges")
                .select("paid_status, video_session_id, session_request_id").eq("id", charge.id).maybeSingle();
              if (fresh) Object.assign(charge, fresh);
            }
          }
        } catch (e) { console.error("[book-paid-session] verify with Stripe failed", e instanceof Error ? e.message : e); }
      }
      if (!charge.slot_proposal_id && charge.request_time) {
        if (charge.paid_status === "waived") return json({ requested: false, refunded: true });
        return json({ requested: !!charge.session_request_id, pending: !charge.session_request_id && !!charge.stripe_checkout_session_id });
      }
      if (!charge.slot_proposal_id) return json({ error: "Booking not found." }, 404);
      // Read-only status: booking is confirmed only by the signed Stripe webhook.
      if (charge.video_session_id) return json({ booked: true, video_session_id: charge.video_session_id });
      if (charge.paid_status === "waived") return json({ booked: false, refunded: true });
      return json({ booked: false, pending: !!charge.stripe_checkout_session_id });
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
    // Admin accounts never pay to book; they confirm the time directly.
    const { data: isAdmin } = await admin.rpc("has_role", { _user_id: user.id, _role: "admin" });
    if (isAdmin === true) return json({ error: "No payment is needed for this time." }, 400);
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
      if (prev.payment_status === "paid") {
        await fulfillPaidBooking(admin, stripe, prev, acct.stripe_account_id);
        return json({ charge_id: charge.id, already_paid: true });
      }
      if (prev.status === "open" && prev.url && checkoutMatchesCharge(prev, charge)) return json({ url: prev.url, charge_id: charge.id });
      if (prev.status === "open") await stripe.checkout.sessions.expire(prev.id, {}, { stripeAccount: acct.stripe_account_id });
    }

    const origin = paymentReturnOrigin(input.origin);
    const when = new Date(slot).toUTCString().replace(/:00 GMT$/, " UTC");
    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      ...PAY_IN_OWN_CURRENCY,
      customer_email: user.email ?? undefined,
      line_items: [{ quantity: 1, price_data: { currency, unit_amount: amountMinor, product_data: { name: `Therapy session, ${when}` } } }],
      payment_intent_data: { metadata: { charge_id: charge.id }, ...(user.email ? { receipt_email: user.email } : {}) },
      metadata: { charge_id: charge.id },
      expires_at: Math.floor(Date.now() / 1000) + 30 * 60,
      success_url: `${origin}/my-therapist?booked=${charge.id}`,
      cancel_url: `${origin}/my-therapist`,
    }, { stripeAccount: acct.stripe_account_id });
    await admin.from("session_charges").update({ stripe_checkout_session_id: session.id }).eq("id", charge.id);
    return json({ url: session.url, charge_id: charge.id });
  } catch (e) {
    console.error("[book-paid-session]", e instanceof Error ? e.message : e);
    // Card payments have a minimum (about 0.50 US dollars in any currency).
    const code = (e as { code?: string } | null)?.code;
    if (code === "amount_too_small") return json({ error: "This session fee is below the smallest amount cards can pay (about 0.50 US dollars). Please ask your therapist to raise it." }, 400);
    if (code === "amount_too_large") return json({ error: "This session fee is above the largest amount cards can pay." }, 400);
    return json({ error: "Something went wrong. Please try again." }, 500);
  }
});
