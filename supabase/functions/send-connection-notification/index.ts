import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.2";

const resendApiKey = Deno.env.get("RESEND_API_KEY");

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
    );

    const { therapistId, clientNickname, type } = await req.json();
    // type: 'declined' | 'accepted'

    const { data: profile, error } = await supabase
      .from("profiles")
      .select("email, nickname")
      .eq("id", therapistId)
      .single();

    if (error || !profile) throw new Error("Therapist not found");

    const subject = "Connection Request Update";
    const action = type === "accepted" ? "accepted your connection request" : "declined your connection request";
    const html = `
      <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
        <h1 style="color: #6366f1;">Theralink</h1>
        <h2>Connection Request Update</h2>
        <p>Hi ${profile.nickname || "Therapist"},</p>
        <p>${clientNickname || "A client"} has <strong>${action}</strong> on Theralink.</p>
        ${type === "accepted"
          ? `<p>You can now message and work with this client through your therapist portal.</p>
             <div style="margin: 24px 0;">
               <a href="https://theralinkapp.lovable.app/therapist" style="background:#6366f1;color:white;padding:12px 24px;text-decoration:none;border-radius:6px;">Go to Therapist Portal</a>
             </div>`
          : `<p>If you have any questions, please contact support.</p>`
        }
        <hr style="border:none;border-top:1px solid #eee;margin:24px 0;">
        <p style="color:#999;font-size:12px;">This email was sent by Theralink.</p>
      </div>`;

    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${resendApiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: "Theralink <onboarding@resend.dev>",
        to: [profile.email],
        subject,
        html,
      }),
    });

    if (!res.ok) throw new Error(await res.text());

    return new Response(JSON.stringify({ success: true }), {
      headers: { "Content-Type": "application/json", ...corsHeaders },
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: err instanceof Error ? err.message : "Unknown error" }), {
      status: 500,
      headers: { "Content-Type": "application/json", ...corsHeaders },
    });
  }
});
