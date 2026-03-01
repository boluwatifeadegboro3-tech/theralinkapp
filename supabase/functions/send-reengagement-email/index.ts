import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.89.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const UNSUBSCRIBE_SECRET = "theralink-unsub-2024";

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
      const name = user.nickname || "there";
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
            subject: `Hey ${name} — Theralink is here when you're ready`,
            html: `
              <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 520px; margin: 0 auto; padding: 32px 20px; color: #2d2d2d;">
                <div style="text-align: center; margin-bottom: 24px;">
                  <img src="https://theralinkapp.lovable.app/theralink-logo.webp" alt="Theralink" style="height: 48px; width: auto;" />
                </div>
                
                <h2 style="font-size: 22px; font-weight: 600; margin-bottom: 16px; color: #1a1a1a;">
                  Hey ${name},
                </h2>
                
                <p style="font-size: 16px; line-height: 1.6; color: #444; margin-bottom: 16px;">
                  Just checking in. Life gets busy, and sometimes we forget to pause and check in with ourselves — that's totally okay.
                </p>
                
                <p style="font-size: 16px; line-height: 1.6; color: #444; margin-bottom: 16px;">
                  Whenever you're ready, Theralink is here. Whether you need a quick mood check-in, someone to talk to, or just a moment of calm — we're not going anywhere.
                </p>
                
                <div style="text-align: center; margin: 32px 0;">
                  <a href="https://theralinkapp.lovable.app" 
                     style="display: inline-block; background: #7c5cbf; color: white; padding: 14px 32px; border-radius: 12px; text-decoration: none; font-weight: 600; font-size: 16px;">
                    Open Theralink
                  </a>
                </div>
                
                <p style="font-size: 14px; line-height: 1.6; color: #888; margin-top: 32px; text-align: center;">
                  Take care of yourself. You deserve it.
                </p>
                
                <hr style="border: none; border-top: 1px solid #eee; margin: 32px 0;" />
                
                <p style="font-size: 12px; color: #aaa; text-align: center;">
                  You're receiving this because you signed up for Theralink.<br/>
                  <a href="${unsubscribeUrl}" style="color: #aaa; text-decoration: underline;">Unsubscribe from reminder emails</a>
                </p>
              </div>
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
