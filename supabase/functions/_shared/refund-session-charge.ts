// Full refund of a card-paid session charge on the therapist's Stripe account.
import Stripe from "https://esm.sh/stripe@18.5.0";
export async function refundSessionCharge(admin: any, chargeId: string, reason: string): Promise<boolean> {
  const { data: charge } = await admin.from("session_charges")
    .select("id, therapist_id, paid_status, paid_via, stripe_checkout_session_id, refunded_at")
    .eq("id", chargeId).maybeSingle();
  if (!charge || charge.refunded_at || charge.paid_status !== "paid" || charge.paid_via !== "card" || !charge.stripe_checkout_session_id) return false;
  const { data: acct } = await admin.from("therapist_payment_accounts").select("stripe_account_id").eq("therapist_id", charge.therapist_id).maybeSingle();
  if (!acct?.stripe_account_id) return false;
  const stripe = new Stripe(Deno.env.get("STRIPE_SECRET_KEY") ?? '', { apiVersion: "2025-08-27.basil" });
  const session = await stripe.checkout.sessions.retrieve(charge.stripe_checkout_session_id, {}, { stripeAccount: acct.stripe_account_id });
  if (!session.payment_intent) return false;
  await stripe.refunds.create({ payment_intent: String(session.payment_intent) }, { stripeAccount: acct.stripe_account_id, idempotencyKey: `refund-${charge.id}` });
  await admin.from("session_charges").update({ paid_status: "waived", refunded_at: new Date().toISOString(), refund_reason: reason }).eq("id", charge.id);
  return true;
}
