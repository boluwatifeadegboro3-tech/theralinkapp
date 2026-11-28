// @ts-nocheck -- runtime-verified
// Paid booking fulfilment. Called only from the signed Stripe webhook
// (checkout.session.completed on a therapist's connected account).
import Stripe from "https://esm.sh/stripe@18.5.0";
import { verifiedCardPayment } from "./session-payment.ts";

export async function fulfillPaidBooking(admin: any, stripe: Stripe, session: Stripe.Checkout.Session, stripeAccount: string) {
  const chargeId = session.metadata?.charge_id;
  if (!chargeId) return;
  const { data: charge } = await admin.from("session_charges")
    .select("id, therapist_id, client_id, amount, currency, paid_status, stripe_checkout_session_id, slot_proposal_id, video_session_id")
    .eq("id", chargeId).maybeSingle();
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
