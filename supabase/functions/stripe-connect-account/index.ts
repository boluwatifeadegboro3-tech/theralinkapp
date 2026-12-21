// @ts-nocheck -- runtime-verified; upstream type definitions drift between Deno releases
// Lets a therapist link their own Stripe account so client card payments go
// straight to them. Actions: "onboard" (create/reuse account + setup link),
// "status" (refresh readiness), "dashboard" (open the therapist's Stripe).
// Accounts match the Theralink Connect setup: Stripe carries loss liability,
// each therapist has the full Stripe Dashboard and collects payments directly
// (direct charges), so accounts are created with controller properties, not
// the legacy `type` field that Stripe rejects for this setup.
import Stripe from "https://esm.sh/stripe@18.5.0";
import { createClient } from "npm:@supabase/supabase-js@2";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { z } from "npm:zod@3.23.8";
import { verifyJwt } from "../_shared/auth.ts";
import { checkRateLimit } from "../_shared/rate-limit.ts";
import { SESSION_PAYMENT_CAPABILITIES } from './capabilities.ts';
import { paymentReturnOrigin, therapistReturnPath } from '../_shared/payment-return-origin.ts';

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });

const Body = z.object({
  action: z.enum(["onboard", "status", "dashboard"]),
  origin: z.string().url().optional(),
  // The console screen the therapist started from, so Stripe brings them back to it.
  returnTo: z.string().max(300).optional(),
});

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  try {
    const { data: auth, error: authErr } = await verifyJwt(req.headers.get("Authorization"));
    const user = auth.user;
    if (authErr || !user) return json({ error: "Please sign in again." }, 401);

    const rl = await checkRateLimit(`stripe-connect-account:${user.id}`, 10, 60);
    if (!rl.allowed) return json({ error: "Too many requests" }, 429);

    const parsed = Body.safeParse(await req.json().catch(() => ({})));
    if (!parsed.success) return json({ error: parsed.error.flatten().fieldErrors }, 400);
    const { action } = parsed.data;
    const origin = paymentReturnOrigin(parsed.data.origin);

    const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });

    // Only approved therapists (and admins, who run the therapist console) may take payments.
    const { data: role } = await admin.from("user_roles").select("role").eq("user_id", user.id).in("role", ["therapist", "admin"]).limit(1).maybeSingle();
    // Admins can open the therapist console too; a status check from them is a
    // normal "not eligible" answer, not an error, so the settings screen stays calm.
    if (!role) {
      if (action === "status") return json({ eligible: false, connected: false, charges_enabled: false, details_submitted: false });
      return json({ error: "Only therapists can set up card payments." }, 403);
    }

    const stripe = new Stripe(Deno.env.get("STRIPE_SECRET_KEY")!, { apiVersion: "2025-08-27.basil" });
    const { data: existing } = await admin.from("therapist_payment_accounts").select("*").eq("therapist_id", user.id).maybeSingle();

    const sync = async (accountId: string) => {
      const acct = await stripe.accounts.retrieve(accountId);
      const row = {
        therapist_id: user.id,
        stripe_account_id: accountId,
        charges_enabled: !!acct.charges_enabled,
        details_submitted: !!acct.details_submitted,
        updated_at: new Date().toISOString(),
      };
      const { error: syncError } = await admin.from("therapist_payment_accounts").upsert(row, { onConflict: "therapist_id" });
      if (syncError) throw new Error('Could not save payment account status');
      const due = acct.requirements?.currently_due ?? [];
      const labels = new Set<string>();
      for (const field of due) {
        if (field.startsWith('external_account')) labels.add('Bank account for payouts');
        else if (field.startsWith('tos_acceptance')) labels.add('Accept Stripe’s terms');
        else if (field.includes('support_phone')) labels.add('Practice contact phone');
        else if (field.includes('business_profile.url')) labels.add('Practice website or profile');
        else if (field.startsWith('individual') || field.startsWith('company') || field.startsWith('representative')) labels.add('Business and identity information');
        else labels.add('Additional information requested by Stripe');
      }
      return { ...row, payouts_enabled: !!acct.payouts_enabled, requirements: [...labels], pending_verification: (acct.requirements?.pending_verification?.length ?? 0) > 0 };
    };

    if (action === "status") {
      if (!existing) return json({ eligible: true, connected: false, charges_enabled: false, details_submitted: false });
      const row = await sync(existing.stripe_account_id);
      return json({ eligible: true, connected: true, charges_enabled: row.charges_enabled, details_submitted: row.details_submitted, payouts_enabled: row.payouts_enabled, requirements: row.requirements, pending_verification: row.pending_verification });
    }

    if (action === "dashboard") {
      if (!existing) return json({ error: "No payment account yet." }, 400);
      const acct = await stripe.accounts.retrieve(existing.stripe_account_id);
      // Express-style accounts use a one-time login link; full-Dashboard
      // accounts sign in to Stripe directly.
      if (acct.controller?.stripe_dashboard?.type === "express") {
        const link = await stripe.accounts.createLoginLink(existing.stripe_account_id);
        return json({ url: link.url });
      }
      return json({ url: "https://dashboard.stripe.com/" });
    }

    // onboard
    let accountId = existing?.stripe_account_id;
    if (!accountId) {
      const acct = await stripe.accounts.create({
        controller: {
          losses: { payments: "stripe" },
          fees: { payer: "account" },
          requirement_collection: "stripe",
          stripe_dashboard: { type: "full" },
        },
        email: user.email ?? undefined,
        capabilities: SESSION_PAYMENT_CAPABILITIES,
        business_profile: { mcc: "8099", product_description: "Therapy sessions" },
        metadata: { theralink_user_id: user.id },
      });
      accountId = acct.id;
      const { error: insertError } = await admin.from("therapist_payment_accounts").insert({ therapist_id: user.id, stripe_account_id: accountId });
      if (insertError) throw new Error('Could not save payment account');
    }
    // Existing unfinished accounts may have been created without requesting cards.
    const account = await stripe.accounts.retrieve(accountId);
    if (!account.capabilities?.card_payments || !account.capabilities?.transfers) {
      await stripe.accounts.update(accountId, { capabilities: SESSION_PAYMENT_CAPABILITIES });
    }
    const returnPath = therapistReturnPath(parsed.data.returnTo);
    const joiner = returnPath.includes('?') ? '&' : '?';
    const link = await stripe.accountLinks.create({
      account: accountId,
      type: "account_onboarding",
      refresh_url: `${origin}${returnPath}${joiner}payments=refresh`,
      return_url: `${origin}${returnPath}${joiner}payments=return`,
    });
    return json({ url: link.url });
  } catch (e) {
    const message = e instanceof Error ? e.message : String(e);
    console.error("[stripe-connect-account]", message);
    // The platform's Stripe account must have Connect switched on before any
    // therapist account can be created. Say so plainly instead of a vague 500.
    if (/signed up for Connect/i.test(message)) {
      return json({
        code: "connect_not_enabled",
        error: "Card payments aren't switched on for Theralink yet. The Theralink Stripe account needs Stripe Connect turned on first.",
      }, 409);
    }
    return json({ error: "Card payment setup isn't available right now. Please try again." }, 500);
  }
});
