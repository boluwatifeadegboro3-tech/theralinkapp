// @ts-nocheck -- runtime-verified
// Enterprise licence fulfilment. Called only from the signed Stripe webhook
// (checkout.session.completed), never from a browser-facing endpoint.
import Stripe from "https://esm.sh/stripe@18.5.0";
import { rememberStripeCustomerId } from "./stripe-customer.ts";

export async function fulfillEnterpriseCheckout(admin: any, stripe: Stripe, sessionId: string): Promise<string | null> {
  const session = await stripe.checkout.sessions.retrieve(sessionId, { expand: ["subscription"] });
  if (session.mode !== "subscription" || session.status !== "complete" || session.payment_status !== "paid") return null;
  const sub = session.subscription as Stripe.Subscription | null;
  if (!sub || !["active", "trialing"].includes(sub.status)) return null;
  const m = session.metadata ?? {};
  const userId = m.user_id;
  const orgName = m.org_name;
  const seatCount = parseInt(m.seat_count, 10);
  if (!userId || !orgName || !Number.isFinite(seatCount) || seatCount < 1 || seatCount > 100000) return null;
  if (sub.metadata?.user_id && sub.metadata.user_id !== userId) return null;

  const { data: used } = await admin.from("organization_licenses").select("organization_id").eq("stripe_subscription_id", sub.id).maybeSingle();
  if (used) return used.organization_id;
  const { data: existing } = await admin.from("organization_members").select("organization_id").eq("user_id", userId).eq("role", "admin").maybeSingle();
  if (existing) return existing.organization_id;

  const { data: org, error: orgError } = await admin.from("organizations").insert({ name: orgName, type: m.org_type }).select().single();
  if (orgError) throw new Error("Failed to create organization");
  const { error: memberError } = await admin.from("organization_members").insert({ organization_id: org.id, user_id: userId, role: "admin" });
  if (memberError) {
    await admin.from("organizations").delete().eq("id", org.id);
    if (memberError.code === "23505") return null;
    throw new Error("Failed to add admin member");
  }
  await admin.from("profiles").update({ organization_id: org.id }).eq("id", userId);
  const periodEnd = sub.items.data[0]?.current_period_end;
  const customerId = session.customer as string;
  const { error: licenseError } = await admin.from("organization_licenses").insert({
    organization_id: org.id, seat_count: seatCount, used_seats: 0, license_type: "standard", billing_period: "monthly",
    stripe_subscription_id: sub.id, stripe_customer_id: customerId,
    expires_at: periodEnd ? new Date(periodEnd * 1000).toISOString() : null,
  });
  if (licenseError) throw new Error("Failed to create license");
  if (customerId) await rememberStripeCustomerId(admin, userId, customerId);
  return org.id;
}
