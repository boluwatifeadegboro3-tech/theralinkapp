/**
 * Lightweight ad-hoc rate limiter for auth-adjacent edge functions.
 *
 * Backend rate-limiting primitives aren't yet established platform-wide.
 * This helper enforces per-key sliding-window limits using the public.rate_limit
 * table. Service-role only — never exposed to clients.
 *
 * Usage:
 *   import { checkRateLimit, ipPrefixFromRequest } from "../_shared/rate-limit.ts";
 *
 *   const ipPrefix = ipPrefixFromRequest(req);
 *   const rl = await checkRateLimit(`my-fn:${ipPrefix}`, 5, 60);
 *   if (!rl.allowed) {
 *     return new Response(JSON.stringify({ error: "Too many requests" }), {
 *       status: 429,
 *       headers: { ...corsHeaders, "Content-Type": "application/json", "Retry-After": String(rl.retryAfter) },
 *     });
 *   }
 */
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.4";

export function ipPrefixFromRequest(req: Request): string {
  const fwd = req.headers.get("x-forwarded-for") || req.headers.get("cf-connecting-ip") || "";
  const ip = fwd.split(",")[0].trim();
  if (!ip) return "unknown";
  // IPv4: keep first two octets; IPv6: keep first two groups
  if (ip.includes(".")) {
    const p = ip.split(".");
    return p.length >= 2 ? `${p[0]}.${p[1]}` : ip;
  }
  const p = ip.split(":");
  return p.length >= 2 ? `${p[0]}:${p[1]}` : ip;
}

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfter: number;
}

/**
 * Check + increment in a single round-trip using ON CONFLICT.
 * windowSeconds defines the bucket size; max is the cap per bucket.
 */
export async function checkRateLimit(
  key: string,
  max: number,
  windowSeconds: number,
): Promise<RateLimitResult> {
  try {
    const url = Deno.env.get("SUPABASE_URL")!;
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const client = createClient(url, serviceKey, { auth: { persistSession: false } });

    const now = new Date();
    const bucket = new Date(Math.floor(now.getTime() / (windowSeconds * 1000)) * windowSeconds * 1000);

    // Atomic read-and-increment via RPC (INSERT .. ON CONFLICT DO UPDATE
    // under a row lock) — a plain select-then-upsert would let concurrent
    // requests all read the same stale count before any write landed.
    const { data: newCount, error } = await client.rpc("increment_rate_limit", {
      p_key: key,
      p_window_start: bucket.toISOString(),
    });
    if (error) throw error;

    if (newCount > max) {
      const retryAfter = Math.max(
        1,
        Math.ceil((bucket.getTime() + windowSeconds * 1000 - now.getTime()) / 1000),
      );
      return { allowed: false, remaining: 0, retryAfter };
    }

    return { allowed: true, remaining: max - newCount, retryAfter: 0 };
  } catch (err) {
    // Fail open — never block legitimate traffic on infra errors.
    console.error("[rate-limit] error, failing open:", err);
    return { allowed: true, remaining: max, retryAfter: 0 };
  }
}
