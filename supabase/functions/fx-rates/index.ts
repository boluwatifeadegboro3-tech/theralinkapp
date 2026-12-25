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

// The only currencies this function will look up: a caller cannot make it
// fetch anything else.
const CURRENCIES = new Set(("AED AFN ALL AMD ANG AOA ARS AUD AWG AZN BAM BBD BDT BGN BHD BIF BMD BND BOB BRL BSD BTN BWP BYN BZD " +
  "CAD CDF CHF CLP CNY COP CRC CUP CVE CZK DJF DKK DOP DZD EGP ERN ETB EUR FJD FKP GBP GEL GHS GIP GMD GNF GTQ GYD " +
  "HKD HNL HTG HUF IDR ILS INR IQD IRR ISK JMD JOD JPY KES KGS KHR KMF KRW KWD KYD KZT LAK LBP LKR LRD LSL LYD " +
  "MAD MDL MGA MKD MMK MNT MOP MRU MUR MVR MWK MXN MYR MZN NAD NGN NIO NOK NPR NZD OMR PAB PEN PGK PHP PKR PLN PYG " +
  "QAR RON RSD RUB RWF SAR SBD SCR SDG SEK SGD SHP SLE SOS SRD SSP STN SYP SZL THB TJS TMT TND TOP TRY TTD TWD TZS " +
  "UAH UGX USD UYU UZS VES VND VUV WST XAF XCD XOF XPF YER ZAR ZMW ZWL").split(" "));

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
    if (!CURRENCIES.has(base) || !CURRENCIES.has(to)) return json({ error: "invalid_currency" }, 400);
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
