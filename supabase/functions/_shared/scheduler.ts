import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.2";

/**
 * True only for calls from our own scheduler (server-owned token stored in the
 * database), the CRON_SECRET header, or the service-role key. The public key
 * is never accepted, because it ships in the browser bundle.
 */
export async function isTrustedScheduler(req: Request): Promise<boolean> {
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";
  const cronSecret = Deno.env.get("CRON_SECRET");
  const bearer = (req.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
  if (serviceKey && bearer === serviceKey) return true;
  if (cronSecret && req.headers.get("x-cron-secret") === cronSecret) return true;
  const token = req.headers.get("x-scheduler-token");
  if (!token || !serviceKey) return false;
  try {
    const admin = createClient(Deno.env.get("SUPABASE_URL")!, serviceKey, { auth: { persistSession: false } });
    const { data } = await admin.rpc("verify_scheduler_token", { _token: token });
    return data === true;
  } catch {
    return false;
  }
}
