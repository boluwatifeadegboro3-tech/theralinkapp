// Approximate exchange rates, so a client can see roughly what a session fee
// is in their own currency. Display only: the card charge is always made in
// the therapist's currency, and the client's bank does the conversion.
// Rates come from the open ExchangeRate-API endpoint (updated daily, no key),
// held in memory for 12 hours per base currency.
import { verifyJwt } from "../_shared/auth.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });

const TTL_MS = 12 * 60 * 60 * 1000;
const cache = new Map<string, { at: number; rates: Record<string, number> }>();

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  try {
    const { data: auth } = await verifyJwt(req.headers.get("Authorization"));
    if (!auth.user) return json({ error: "unauthorized" }, 401);

    const body = await req.json().catch(() => null);
    const base = typeof body?.base === "string" ? body.base.toUpperCase() : "";
    const to = typeof body?.to === "string" ? body.to.toUpperCase() : "";
    if (!/^[A-Z]{3}$/.test(base) || !/^[A-Z]{3}$/.test(to)) return json({ error: "invalid_currency" }, 400);
    if (base === to) return json({ rate: 1 });

    let hit = cache.get(base);
    if (!hit || Date.now() - hit.at > TTL_MS) {
      const res = await fetch(`https://open.er-api.com/v6/latest/${base}`);
      if (!res.ok) return json({ error: "rates_unavailable" }, 502);
      const data = await res.json();
      if (data?.result !== "success" || typeof data?.rates !== "object") return json({ error: "rates_unavailable" }, 502);
      hit = { at: Date.now(), rates: data.rates as Record<string, number> };
      cache.set(base, hit);
    }
    const rate = hit.rates[to];
    if (typeof rate !== "number" || !Number.isFinite(rate) || rate <= 0) return json({ error: "unknown_currency" }, 404);
    return json({ rate });
  } catch (e) {
    console.error("fx-rates failed", e instanceof Error ? e.message : e);
    return json({ error: "rates_unavailable" }, 500);
  }
});
