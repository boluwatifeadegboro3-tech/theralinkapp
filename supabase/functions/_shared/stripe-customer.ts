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

  const customerId = await findOwnedCustomerByEmail(stripe, email, userId);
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

/**
 * Email-based fallback that only returns a Stripe customer proven to belong
 * to this account. The account email alone is not proof of ownership (anyone
 * can sign up with someone else's address), so a match must also carry this
 * user's id in the customer or subscription metadata.
 */
export async function findOwnedCustomerByEmail(
  stripe: Stripe,
  email: string,
  userId: string,
): Promise<string | undefined> {
  if (!email) return undefined;
  const customers = await stripe.customers.list({ email, limit: 10 });
  for (const c of customers.data) {
    if (c.metadata?.supabase_user_id === userId || c.metadata?.user_id === userId) return c.id;
  }
  for (const c of customers.data) {
    const subs = await stripe.subscriptions.list({ customer: c.id, status: "all", limit: 10 });
    if (subs.data.some((s: { metadata?: Record<string, string> | null }) => s.metadata?.user_id === userId)) {
      try { await stripe.customers.update(c.id, { metadata: { supabase_user_id: userId } }); } catch { /* best effort */ }
      return c.id;
    }
  }
  return undefined;
}
