import { createClient } from "npm:@supabase/supabase-js@2";
import { isTrustedScheduler } from "../_shared/scheduler.ts";
import { refundSessionCharge } from "../_shared/refund-session-charge.ts";

// A session request nobody answered before its own time can no longer happen.
// Closes it (a database trigger tells the client and therapist) and gives a
// client who paid all their money back. Runs every few minutes.
Deno.serve(async (req) => {
  if (!(await isTrustedScheduler(req))) {
    return new Response(JSON.stringify({ error: "Forbidden" }), { status: 403 });
  }
  const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);

  // Only a request still waiting: one accepted or withdrawn a moment ago is left alone.
  const { data: closed, error } = await admin.from("session_requests")
    .update({ status: "expired" })
    .eq("status", "pending").lte("proposed_time", new Date().toISOString())
    .select("id");
  if (error) {
    console.error("could not close passed requests", error.message);
    return new Response(JSON.stringify({ error: "Internal server error" }), { status: 500 });
  }

  // Looks at every closed request that is still paid for, not only the ones
  // closed just now, so a refund Stripe could not take is tried again.
  const { data: owed, error: owedError } = await admin.from("session_charges")
    .select("id, session_requests!inner(status)")
    .eq("session_requests.status", "expired")
    .eq("paid_status", "paid").eq("paid_via", "card").is("refunded_at", null)
    .limit(50);
  if (owedError) {
    console.error("could not read charges to refund", owedError.message);
    return new Response(JSON.stringify({ error: "Internal server error" }), { status: 500 });
  }
  let refunded = 0, failed = 0;
  for (const charge of owed ?? []) {
    try {
      if (await refundSessionCharge(admin, charge.id, "Request not answered in time")) refunded++;
      else { failed++; console.error("refund not possible", charge.id); }
    } catch (e) {
      failed++;
      console.error("refund failed", charge.id, e instanceof Error ? e.message : e);
    }
  }
  return new Response(JSON.stringify({ closed: closed?.length ?? 0, refunded, failed }), { status: 200 });
});
