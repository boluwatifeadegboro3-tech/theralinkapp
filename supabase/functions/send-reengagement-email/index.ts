import "../_shared/admin-only-delivery.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.89.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const UNSUBSCRIBE_SECRET = Deno.env.get("UNSUBSCRIBE_HMAC_SECRET")!;

function isAuthorizedCron(req: Request): boolean {
  const cronSecret = Deno.env.get("CRON_SECRET");
  const provided = req.headers.get("x-cron-secret");
  const authHeader = req.headers.get("Authorization") || "";
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";
  if (cronSecret && provided === cronSecret) return true;
  if (serviceKey && authHeader === `Bearer ${serviceKey}`) return true;
  return false;
}

async function generateUnsubscribeToken(userId: string): Promise<string> {
  const timestamp = Date.now().toString();
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(UNSUBSCRIBE_SECRET),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const sig = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(`${userId}|${timestamp}`));
  const hmacHex = Array.from(new Uint8Array(sig)).map(b => b.toString(16).padStart(2, "0")).join("");
  return btoa(`${userId}|${timestamp}|${hmacHex}`);
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  if (!isAuthorizedCron(req)) {
    return new Response(JSON.stringify({ error: "Forbidden" }), {
      status: 403,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const resendApiKey = Deno.env.get("RESEND_API_KEY");

    if (!resendApiKey) {
      throw new Error("RESEND_API_KEY is not configured");
    }

    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    const oneDayAgo = new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString();
    const twoDaysAgo = new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString();

    const { data: inactiveUsers, error: queryError } = await supabase
      .from("profiles")
      .select("id, email, nickname")
      .lt("last_active_at", oneDayAgo)
      .or(`last_reengagement_email.is.null,last_reengagement_email.lt.${twoDaysAgo}`)
      .eq("reengagement_email_unsubscribed", false)
      .limit(50);

    if (queryError) {
      console.error("Error querying inactive users:", queryError);
      throw queryError;
    }

    if (!inactiveUsers || inactiveUsers.length === 0) {
      return new Response(JSON.stringify({ sent: 0, message: "No inactive users to email" }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    let sentCount = 0;

    for (const user of inactiveUsers) {
      const escapeHtml = (s: string) =>
        s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
         .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
      const name = escapeHtml(String(user.nickname || 'there').slice(0, 50));
      const unsubscribeToken = await generateUnsubscribeToken(user.id);
      const unsubscribeUrl = `https://theralinkapp.lovable.app/unsubscribe?token=${encodeURIComponent(unsubscribeToken)}`;

      try {
        const emailResponse = await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${resendApiKey}`,
          },
          body: JSON.stringify({
            from: "Theralink <info@theralinkapp.me>",
            to: [user.email],
            subject: `Hey ${name}. we've been thinking about you 🌿`,
            html: `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>We miss you. Theralink</title>
</head>
<body style="margin:0;padding:0;background-color:#f4f0f9;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color:#f4f0f9;padding:40px 20px;">
    <tr>
      <td align="center">
        <table width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;">

          <!-- Logo header -->
          <tr>
            <td align="center" style="padding-bottom:24px;">
              <img src="https://theralinkapp.lovable.app/theralink-logo.webp"
                   alt="Theralink"
                   style="height:48px;width:auto;display:block;" />
            </td>
          </tr>

          <!-- Card -->
          <tr>
            <td style="background-color:#ffffff;border-radius:16px;padding:40px 36px;box-shadow:0 2px 12px rgba(124,92,191,0.08);">

              <!-- Greeting -->
              <table width="100%" cellpadding="0" cellspacing="0">
                <tr>
                  <td style="padding-bottom:20px;">
                    <h1 style="margin:0;font-size:22px;font-weight:700;color:#1a1a2e;line-height:1.3;">
                      Hey ${name}, we've been thinking about you 💜
                    </h1>
                  </td>
                </tr>

                <!-- Body copy -->
                <tr>
                  <td style="padding-bottom:16px;">
                    <p style="margin:0;font-size:15px;line-height:1.7;color:#4a4a6a;">
                      Life gets busy. and sometimes taking care of your mental wellbeing is the first thing that gets pushed aside. That's okay. You don't have to have it all figured out.
                    </p>
                  </td>
                </tr>
                <tr>
                  <td style="padding-bottom:28px;">
                    <p style="margin:0;font-size:15px;line-height:1.7;color:#4a4a6a;">
                      Whenever you're ready, Theralink is here. no pressure, no judgement. Even a small check-in can make a real difference.
                    </p>
                  </td>
                </tr>

                <!-- Feature highlights -->
                <tr>
                  <td style="padding-bottom:28px;">
                    <table width="100%" cellpadding="0" cellspacing="0" style="background-color:#f4f0f9;border-radius:12px;padding:20px 20px;">
                      <tr>
                        <td style="padding-bottom:12px;">
                          <p style="margin:0;font-size:13px;font-weight:600;color:#7c5cbf;text-transform:uppercase;letter-spacing:0.5px;">Pick up where you left off</p>
                        </td>
                      </tr>
                      <tr>
                        <td style="padding-bottom:8px;">
                          <p style="margin:0;font-size:14px;color:#4a4a6a;line-height:1.6;">
                            🌡️ <strong>Mood check-in</strong>. track how you're feeling today
                          </p>
                        </td>
                      </tr>
                      <tr>
                        <td style="padding-bottom:8px;">
                          <p style="margin:0;font-size:14px;color:#4a4a6a;line-height:1.6;">
                            💬 <strong>Thera chat</strong>. talk through what's on your mind
                          </p>
                        </td>
                      </tr>
                      <tr>
                        <td>
                          <p style="margin:0;font-size:14px;color:#4a4a6a;line-height:1.6;">
                            📚 <strong>Guided tracks</strong>. structured support at your own pace
                          </p>
                        </td>
                      </tr>
                    </table>
                  </td>
                </tr>

                <!-- CTA button -->
                <tr>
                  <td align="center" style="padding-bottom:28px;">
                    <a href="https://theralinkapp.me/check-in"
                       style="display:inline-block;background-color:#7c5cbf;color:#ffffff;padding:14px 36px;border-radius:12px;text-decoration:none;font-weight:600;font-size:15px;letter-spacing:0.2px;">
                      Come back to Theralink →
                    </a>
                  </td>
                </tr>

                <!-- Closing note -->
                <tr>
                  <td>
                    <p style="margin:0;font-size:14px;line-height:1.7;color:#888;text-align:center;">
                      You deserve to feel good. We'll be here whenever you need us. 🌿
                    </p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="padding-top:24px;">
              <p style="margin:0;font-size:12px;color:#aaa;text-align:center;line-height:1.6;">
                You're receiving this because you signed up for Theralink.<br/>
                <a href="${unsubscribeUrl}" style="color:#aaa;text-decoration:underline;">Unsubscribe from reminder emails</a>
              </p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>
            `,
          }),
        });

        if (emailResponse.ok) {
          await supabase
            .from("profiles")
            .update({ last_reengagement_email: new Date().toISOString() })
            .eq("id", user.id);

          sentCount++;
        } else {
          const errorText = await emailResponse.text();
          console.error(`Failed to send email to ${user.id}:`, errorText);
        }
      } catch (emailError) {
        console.error(`Error sending email to ${user.id}:`, emailError);
      }
    }

    return new Response(JSON.stringify({ sent: sentCount, total: inactiveUsers.length }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("Re-engagement email error:", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
