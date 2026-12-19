// @ts-nocheck -- runtime-verified
// Paid booking fulfilment. Called only from the signed Stripe webhook
// (checkout.session.completed on a therapist's connected account).
import Stripe from "https://esm.sh/stripe@18.5.0";
import { verifiedCardPayment } from "./session-payment.ts";
import { invokeAppEmail } from "./send-app-email.ts";

export async function fulfillPaidBooking(admin: any, stripe: Stripe, session: Stripe.Checkout.Session, stripeAccount: string) {
  const chargeId = session.metadata?.charge_id;
  if (!chargeId) return;
  const { data: charge } = await admin.from("session_charges")
    .select("id, therapist_id, client_id, amount, currency, paid_status, stripe_checkout_session_id, slot_proposal_id, video_session_id, therapist_client_id, request_time, request_note, request_rescheduled_from, session_request_id")
    .eq("id", chargeId).maybeSingle();
  if (charge && !charge.slot_proposal_id && charge.request_time) return fulfillPaidRequest(admin, stripe, session, stripeAccount, charge);
  if (!charge || !charge.slot_proposal_id || charge.video_session_id) return;
  if (charge.stripe_checkout_session_id !== session.id) return;
  const { data: acct } = await admin.from("therapist_payment_accounts").select("stripe_account_id").eq("therapist_id", charge.therapist_id).maybeSingle();
  if (acct?.stripe_account_id !== stripeAccount) return;
  const fresh = await stripe.checkout.sessions.retrieve(session.id, {}, { stripeAccount });
  if (!verifiedCardPayment(fresh, charge)) return;
  const { data: videoId, error } = await admin.rpc("confirm_paid_session_booking", { p_charge_id: charge.id });
  if (error) throw new Error("Could not confirm booking");
  if (!videoId && fresh.payment_intent) {
    await stripe.refunds.create({ payment_intent: String(fresh.payment_intent) }, { stripeAccount, idempotencyKey: `refund-${charge.id}` });
    await admin.from("session_charges").update({ paid_status: "waived", notes: "Refunded: time no longer available" }).eq("id", charge.id);
  }
}

// Paid session request: once the card payment is verified, send the request to
// the therapist. If the time can no longer be requested, refund in full.
async function fulfillPaidRequest(admin: any, stripe: Stripe, session: Stripe.Checkout.Session, stripeAccount: string, charge: any) {
  if (charge.session_request_id || charge.stripe_checkout_session_id !== session.id) return;
  const { data: acct } = await admin.from("therapist_payment_accounts").select("stripe_account_id").eq("therapist_id", charge.therapist_id).maybeSingle();
  if (acct?.stripe_account_id !== stripeAccount) return;
  const fresh = await stripe.checkout.sessions.retrieve(session.id, {}, { stripeAccount });
  if (!verifiedCardPayment(fresh, charge)) return;
  // Claim: only one webhook delivery turns this charge into a request.
  const { data: claimed } = await admin.from("session_charges")
    .update({ paid_status: "paid", paid_via: "card", paid_at: new Date().toISOString() })
    .eq("id", charge.id).eq("paid_status", "unpaid").select("id");
  if (!claimed?.length) return;
  const { data: tc } = await admin.from("therapist_clients").select("status").eq("id", charge.therapist_client_id).maybeSingle();
  let requestId: string | null = null;
  if (tc?.status === "active") {
    const { data: created, error } = await admin.from("session_requests").insert({
      therapist_client_id: charge.therapist_client_id,
      requested_by: charge.client_id,
      proposed_time: charge.request_time,
      status: "pending",
      client_note: charge.request_note,
      rescheduled_from_id: charge.request_rescheduled_from,
    }).select("id").single();
    if (error) console.error("[paid-request] could not create request", error.message);
    requestId = created?.id ?? null;
  }
  if (requestId) {
    await admin.from("session_charges").update({ session_request_id: requestId }).eq("id", charge.id);
    try { await emailTherapistOfPaidRequest(admin, charge, requestId); }
    catch (e) { console.error("[paid-request] therapist email failed", e instanceof Error ? e.message : e); }
    return;
  }
  if (fresh.payment_intent) {
    await stripe.refunds.create({ payment_intent: String(fresh.payment_intent) }, { stripeAccount, idempotencyKey: `refund-${charge.id}` });
    await admin.from("session_charges").update({ paid_status: "waived", refunded_at: new Date().toISOString(), refund_reason: "Time no longer available" }).eq("id", charge.id);
  }
}

async function emailTherapistOfPaidRequest(admin: any, charge: any, requestId: string) {
  const [{ data: therapist }, { data: client }, { data: prefs }] = await Promise.all([
    admin.from("profiles").select("email, nickname, public_display_name").eq("id", charge.therapist_id).single(),
    admin.from("profiles").select("nickname").eq("id", charge.client_id).single(),
    admin.from("notification_preferences").select("email_client_requests").eq("user_id", charge.therapist_id).maybeSingle(),
  ]);
  if (!therapist?.email || prefs?.email_client_requests === false) return;
  const proposedTime = new Date(charge.request_time).toLocaleString("en-GB", { weekday: "short", day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });
  await invokeAppEmail({
    headers: { "x-cron-secret": Deno.env.get("CRON_SECRET") ?? "" },
    body: {
      templateName: "therapist-existing-client-session-request",
      recipientEmail: therapist.email,
      idempotencyKey: `sr-therapist-${requestId}`,
      templateData: {
        therapistName: therapist.public_display_name || therapist.nickname || "there",
        clientName: client?.nickname || "Your client",
        proposedTime,
        note: String(charge.request_note || "").replace(/<[^>]*>/g, " ").replace(/https?:\/\/\S+/gi, "").replace(/\bwww\.\S+/gi, "").replace(/\s+/g, " ").trim().slice(0, 300),
        openUrl: "https://theralinkapp.me/therapist?tab=requests",
      },
    },
  });
}
