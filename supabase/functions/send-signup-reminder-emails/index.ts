import { voiceInLanguage } from "../_shared/email-reader.ts";
import "../_shared/admin-only-delivery.ts";
// Cron-invoked (every 15 minutes, see migration 20261008130000). Emails
// anyone who typed a valid email into the signup form 45+ minutes ago and
// never finished creating an account, with a direct link back to the signup
// form (email pre-filled) so they can pick up exactly where they stopped.
// Sends at most once per email address — reminder_sent_at gates re-sends.
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.89.0";
import { isEmailSuppressed } from "../_shared/suppressed-emails.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

function isAuthorizedCron(req: Request): boolean {
  const cronSecret = Deno.env.get("CRON_SECRET");
  const provided = req.headers.get("x-cron-secret");
  const authHeader = req.headers.get("Authorization") || "";
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";
  if (cronSecret && provided === cronSecret) return true;
  if (serviceKey && authHeader === `Bearer ${serviceKey}`) return true;
  return false;
}

function escapeHtml(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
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
    if (!resendApiKey) throw new Error("RESEND_API_KEY is not configured");

    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    const now = Date.now();
    const cutoffRecent = new Date(now - 45 * 60 * 1000).toISOString(); // at least 45 min old
    const cutoffOld = new Date(now - 7 * 24 * 60 * 60 * 1000).toISOString(); // give up after 7 days

    const { data: candidates, error: queryError } = await supabase
      .from("pending_signups")
      .select("*")
      .is("reminder_sent_at", null)
      .lte("first_entered_at", cutoffRecent)
      .gte("first_entered_at", cutoffOld)
      .order("first_entered_at", { ascending: true })
      .limit(50);

    if (queryError) throw queryError;

    if (!candidates || candidates.length === 0) {
      return new Response(JSON.stringify({ sent: 0, message: "No pending signups to remind" }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Someone may have finished signing up since their row was written —
    // skip anyone who already has an account rather than nudging them again.
    const emails = candidates.map((c) => c.email);
    const { data: existingProfiles } = await supabase
      .from("profiles")
      .select("email")
      .in("email", emails);
    const alreadySignedUp = new Set((existingProfiles || []).map((p) => (p.email || "").toLowerCase()));

    let sentCount = 0;

    for (const row of candidates) {
      if (alreadySignedUp.has(row.email.toLowerCase())) {
        // Mark as handled so it's never re-checked, without sending anything.
        await supabase.from("pending_signups").update({ reminder_sent_at: new Date().toISOString() }).eq("id", row.id);
        continue;
      }

      if (await isEmailSuppressed(supabase as any, row.email)) {
        // Mark as handled so it's never re-checked, without sending anything.
        await supabase.from("pending_signups").update({ reminder_sent_at: new Date().toISOString() }).eq("id", row.id);
        console.log(`Skipping signup reminder to ${row.id}: recipient is suppressed`);
        continue;
      }

      const resumeUrl = `https://theralinkapp.me/auth?mode=signup&email=${encodeURIComponent(row.email)}`;
      const safeEmail = escapeHtml(row.email);
      const { say, lang, dir } = voiceInLanguage(row.language);

      try {
        const emailResponse = await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${resendApiKey}`,
          },
          body: JSON.stringify({
            from: "Theralink <info@theralinkapp.me>",
            to: [row.email],
            subject: say('Finish setting up your Theralink account'),
            html: `
<!DOCTYPE html>
<html lang="${lang}" dir="${dir}">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${say('Finish setting up your Theralink account')}</title>
</head>
<body style="margin:0;padding:0;background-color:#f4f0f9;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color:#f4f0f9;padding:40px 20px;">
    <tr>
      <td align="center">
        <table width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;">

          <tr>
            <td align="center" style="padding-bottom:24px;">
              <img src="https://theralinkapp.me/theralink-logo.webp"
                   alt="Theralink"
                   style="height:48px;width:auto;display:block;" />
            </td>
          </tr>

          <tr>
            <td style="background-color:#ffffff;border-radius:16px;padding:40px 36px;box-shadow:0 2px 12px rgba(124,92,191,0.08);">
              <table width="100%" cellpadding="0" cellspacing="0">
                <tr>
                  <td style="padding-bottom:20px;">
                    <h1 style="margin:0;font-size:22px;font-weight:700;color:#1a1a2e;line-height:1.3;">
                      ${say('You are almost there')}
                    </h1>
                  </td>
                </tr>
                <tr>
                  <td style="padding-bottom:16px;">
                    <p style="margin:0;font-size:15px;line-height:1.7;color:#4a4a6a;">
                      ${say('You started creating a Theralink account with {{email}} but did not finish. There is no rush. You can carry on whenever you are ready.', { email: safeEmail })}
                    </p>
                  </td>
                </tr>
                <tr>
                  <td style="padding-bottom:28px;">
                    <p style="margin:0;font-size:15px;line-height:1.7;color:#4a4a6a;">
                      ${say('This link takes you back to where you left off, with your email already filled in.')}
                    </p>
                  </td>
                </tr>

                <tr>
                  <td align="center" style="padding-bottom:28px;">
                    <a href="${resumeUrl}"
                       style="display:inline-block;background-color:#7c5cbf;color:#ffffff;padding:14px 36px;border-radius:12px;text-decoration:none;font-weight:600;font-size:15px;letter-spacing:0.2px;">
                      ${say('Finish creating my account')}
                    </a>
                  </td>
                </tr>

                <tr>
                  <td>
                    <p style="margin:0;font-size:14px;line-height:1.7;color:#888;text-align:center;">
                      ${say('If this was not you, or you have changed your mind, you can safely ignore this email.')}
                    </p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <tr>
            <td style="padding-top:24px;">
              <p style="margin:0;font-size:12px;color:#aaa;text-align:center;line-height:1.6;">
                ${say('You are receiving this one-time email because this address was entered on the Theralink sign-up page.')}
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
          await supabase.from("pending_signups").update({ reminder_sent_at: new Date().toISOString() }).eq("id", row.id);
          sentCount++;
        } else {
          const errorText = await emailResponse.text();
          console.error(`Failed to send signup reminder to ${row.id}:`, errorText);
        }
      } catch (emailError) {
        console.error(`Error sending signup reminder to ${row.id}:`, emailError);
      }
    }

    return new Response(JSON.stringify({ sent: sentCount, total: candidates.length }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("send-signup-reminder-emails error:", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
