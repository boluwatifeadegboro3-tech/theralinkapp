import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.89.0";

// Handles the "Unsubscribe" link in send-therapist-weekly-review's emails.
// Mirrors unsubscribe-reengagement/index.ts's token verification and
// HTML-response structure exactly, but flips
// profiles.therapist_weekly_review_unsubscribed instead of
// profiles.reengagement_email_unsubscribed -- these are different email
// types with independent opt-outs.

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const UNSUBSCRIBE_SECRET = Deno.env.get("UNSUBSCRIBE_HMAC_SECRET")!;

async function verifyToken(token: string): Promise<string | null> {
  try {
    const decoded = atob(token);
    const [userId, timestamp, hmacHex] = decoded.split("|");
    if (!userId || !timestamp || !hmacHex) return null;

    // Verify not too old (7 days)
    const ts = parseInt(timestamp, 10);
    if (Date.now() - ts > 7 * 24 * 60 * 60 * 1000) return null;

    // Verify HMAC
    const key = await crypto.subtle.importKey(
      "raw",
      new TextEncoder().encode(UNSUBSCRIBE_SECRET),
      { name: "HMAC", hash: "SHA-256" },
      false,
      ["sign"]
    );
    const sig = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(`${userId}|${timestamp}`));
    const expectedHex = Array.from(new Uint8Array(sig)).map(b => b.toString(16).padStart(2, "0")).join("");

    if (expectedHex !== hmacHex) return null;
    return userId;
  } catch {
    return null;
  }
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  const url = new URL(req.url);
  const token = url.searchParams.get("token");

  const htmlResponse = (title: string, message: string, success: boolean) => `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${title}. Theralink</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; display: flex; justify-content: center; align-items: center; min-height: 100vh; margin: 0; background: #f9fafb; color: #1a1a1a; }
    .card { background: white; border-radius: 16px; padding: 48px 40px; max-width: 480px; text-align: center; box-shadow: 0 4px 24px rgba(0,0,0,0.08); }
    .icon { font-size: 48px; margin-bottom: 16px; }
    h1 { font-size: 24px; font-weight: 600; margin: 0 0 12px; }
    p { color: #555; line-height: 1.6; margin: 0 0 24px; }
    a { display: inline-block; background: #7c5cbf; color: white; padding: 12px 28px; border-radius: 10px; text-decoration: none; font-weight: 600; font-size: 15px; }
  </style>
</head>
<body>
  <div class="card">
    <div class="icon">${success ? "✓" : "⚠️"}</div>
    <h1>${title}</h1>
    <p>${message}</p>
    <a href="https://theralinkapp.lovable.app">Go to Theralink</a>
  </div>
</body>
</html>`;

  if (!token) {
    return new Response(htmlResponse("Invalid Link", "This unsubscribe link is invalid or has expired.", false), {
      status: 400,
      headers: { ...corsHeaders, "Content-Type": "text/html" },
    });
  }

  const userId = await verifyToken(token);
  if (!userId) {
    return new Response(htmlResponse("Invalid Link", "This unsubscribe link is invalid or has expired.", false), {
      status: 400,
      headers: { ...corsHeaders, "Content-Type": "text/html" },
    });
  }

  try {
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    await supabase
      .from("profiles")
      .update({ therapist_weekly_review_unsubscribed: true })
      .eq("id", userId);

    return new Response(
      htmlResponse(
        "You're unsubscribed",
        "You won't receive the Sunday weekly review email from Theralink anymore.",
        true
      ),
      { headers: { ...corsHeaders, "Content-Type": "text/html" } }
    );
  } catch (e) {
    console.error("Unsubscribe error:", e);
    return new Response(
      htmlResponse("Something went wrong", "We couldn't process your request. Please try again or contact support.", false),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "text/html" } }
    );
  }
});
