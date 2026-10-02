import type Stripe from "https://esm.sh/stripe@18.5.0";

type AdminClient = {
  from: (table: string) => any;
};

/**
 * Resolves a user's Stripe customer id, preferring the cached mapping in
 * user_stripe_customers over an email-based Stripe lookup. Email search is
 * unreliable once a user changes their account email after subscribing, so
 * it's only used as a fallback the first time we see this user, and the
 * result is cached immediately so every later call skips it entirely.
 */
export async function resolveStripeCustomerId(
  supabaseAdmin: AdminClient,
  stripe: Stripe,
  userId: string,
  email: string,
): Promise<string | undefined> {
  const { data: cached } = await supabaseAdmin
    .from("user_stripe_customers")
    .select("stripe_customer_id")
    .eq("user_id", userId)
    .maybeSingle();

  if (cached?.stripe_customer_id) {
    return cached.stripe_customer_id as string;
  }

  const customers = await stripe.customers.list({ email, limit: 1 });
  const customerId = customers.data[0]?.id;
  if (customerId) {
    await rememberStripeCustomerId(supabaseAdmin, userId, customerId);
  }
  return customerId;
}

/** Caches a known user -> Stripe customer id mapping for future lookups. */
export async function rememberStripeCustomerId(
  supabaseAdmin: AdminClient,
  userId: string,
  customerId: string,
): Promise<void> {
  await supabaseAdmin
    .from("user_stripe_customers")
    .upsert({ user_id: userId, stripe_customer_id: customerId }, { onConflict: "user_id" });
}
