import "../_shared/admin-only-delivery.ts";
import { deliverDuringPause } from "../_shared/quiet-mode.ts";
import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.2";
import { checkRateLimit } from "../_shared/rate-limit.ts";
import { isEmailSuppressed } from "../_shared/suppressed-emails.ts";

// About the account itself, so it is sent even while notifications are paused.
deliverDuringPause();

const resendApiKey = Deno.env.get("RESEND_API_KEY");

const sendEmail = async (to: string, subject: string, html: string) => {
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${resendApiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: "Theralink <info@theralinkapp.me>",
      to: [to],
      subject,
      html,
    }),
  });
  
  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Resend API error: ${error}`);
  }
  
  return response.json();
};

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const escapeHtml = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));

interface NotificationRequest {
  type: "credential_approved" | "credential_rejected";
  therapistId: string;
  rejectionReason?: string;
}

const logStep = (step: string, data?: unknown) => {
  console.log(`[send-credential-notification] ${step}`, data ? JSON.stringify(data) : "");
};

// One calm, branded layout for both outcomes: white page, cream card, forest
// green wordmark and button, and a company footer. Inline styles only, because
// mail apps drop stylesheets.
const FONT = "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif";
const SERIF = "Georgia, 'Times New Roman', serif";
const FOREST = "#2f6b4f";
const INK = "#1f2a24";
const MUTED = "#5f6b64";

const row = (text: string) => `
  <tr>
    <td valign="top" style="padding:0 12px 14px 0;width:20px;">
      <div style="width:8px;height:8px;border-radius:8px;background:${FOREST};margin-top:8px;"></div>
    </td>
    <td valign="top" style="padding:0 0 14px 0;font-family:${FONT};font-size:15px;line-height:24px;color:${INK};">${text}</td>
  </tr>`;

const layout = (opts: {
  preview: string;
  kicker: string;
  heading: string;
  intro: string[];
  panelTitle: string;
  panelRows?: string[];
  panelText?: string;
  stepsTitle: string;
  steps: string[];
  buttonLabel: string;
  buttonUrl: string;
  closing: string;
}) => `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="color-scheme" content="light">
  <meta name="supported-color-schemes" content="light">
  <title>${opts.heading}</title>
</head>
<body style="margin:0;padding:0;background:#ffffff;">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;">${opts.preview}</div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#ffffff;">
    <tr>
      <td align="center" style="padding:32px 16px 40px;">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;">
          <tr>
            <td style="padding:0 4px 24px;font-family:${SERIF};font-size:24px;letter-spacing:0.2px;color:${FOREST};">Theralink</td>
          </tr>
          <tr>
            <td style="background:#faf8f3;border:1px solid #e7e2d6;border-radius:18px;padding:36px 32px;">
              <p style="margin:0 0 10px;font-family:${FONT};font-size:12px;line-height:18px;letter-spacing:1.4px;text-transform:uppercase;font-weight:600;color:${FOREST};">${opts.kicker}</p>
              <h1 style="margin:0 0 20px;font-family:${SERIF};font-weight:400;font-size:30px;line-height:38px;color:${INK};">${opts.heading}</h1>
              ${opts.intro.map((p) => `<p style="margin:0 0 16px;font-family:${FONT};font-size:16px;line-height:26px;color:${INK};">${p}</p>`).join("")}
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:12px 0 28px;background:#ffffff;border:1px solid #e7e2d6;border-radius:14px;">
                <tr>
                  <td style="padding:22px 22px 8px;">
                    <p style="margin:0 0 14px;font-family:${FONT};font-size:13px;line-height:18px;letter-spacing:0.6px;text-transform:uppercase;font-weight:600;color:${MUTED};">${opts.panelTitle}</p>
                    ${opts.panelRows ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0">${opts.panelRows.map(row).join("")}</table>` : ""}
                    ${opts.panelText ? `<p style="margin:0 0 14px;font-family:${FONT};font-size:15px;line-height:24px;color:${INK};">${opts.panelText}</p>` : ""}
                  </td>
                </tr>
              </table>
              <p style="margin:0 0 14px;font-family:${FONT};font-size:13px;line-height:18px;letter-spacing:0.6px;text-transform:uppercase;font-weight:600;color:${MUTED};">${opts.stepsTitle}</p>
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
                ${opts.steps.map((step, i) => `
                <tr>
                  <td valign="top" style="padding:0 12px 14px 0;width:26px;font-family:${SERIF};font-size:18px;line-height:24px;color:${FOREST};">${i + 1}</td>
                  <td valign="top" style="padding:0 0 14px;font-family:${FONT};font-size:15px;line-height:24px;color:${INK};">${step}</td>
                </tr>`).join("")}
              </table>
              <table role="presentation" cellpadding="0" cellspacing="0" style="margin:18px 0 26px;">
                <tr>
                  <td style="background:${FOREST};border-radius:999px;">
                    <a href="${opts.buttonUrl}" style="display:inline-block;padding:15px 30px;font-family:${FONT};font-size:16px;line-height:20px;font-weight:600;color:#ffffff;text-decoration:none;">${opts.buttonLabel}</a>
                  </td>
                </tr>
              </table>
              <p style="margin:0;font-family:${FONT};font-size:14px;line-height:22px;color:${MUTED};">${opts.closing}</p>
              <p style="margin:22px 0 0;font-family:${FONT};font-size:15px;line-height:24px;color:${INK};">The Theralink team</p>
            </td>
          </tr>
          <tr>
            <td style="padding:24px 4px 0;font-family:${FONT};font-size:12px;line-height:19px;color:#8a938d;">
              Theralink, the operating system for modern mental healthcare.<br>
              <a href="https://theralinkapp.me" style="color:#8a938d;">theralinkapp.me</a> &nbsp;·&nbsp; <a href="mailto:info@theralinkapp.me" style="color:#8a938d;">info@theralinkapp.me</a><br>
              You are receiving this because you submitted professional credentials for verification.
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;

export const getEmailTemplate = (
  type: string,
  data: {
    therapistName: string;
    rejectionReason?: string;
  }
) => {
  switch (type) {
    case "credential_approved":
      return {
        subject: "Your credentials are verified",
        html: layout({
          preview: "Your professional credentials have been reviewed and approved.",
          kicker: "Credentials verified",
          heading: `Welcome aboard, ${data.therapistName}`,
          intro: [
            "We have reviewed your professional credentials and approved them. Your Theralink practice is ready to use.",
          ],
          panelTitle: "What is now switched on",
          panelRows: [
            "A <strong>verified</strong> mark on your profile, so clients know your registration was checked.",
            "Your profile can appear in <strong>Find a therapist</strong>, where new clients can ask to work with you.",
            "You can invite your own clients and connect with them straight away.",
            "You can be considered as a paid moderator for peer support circles.",
          ],
          stepsTitle: "Your first three steps",
          steps: [
            "Finish your profile: a short bio, what you work with and how sessions with you feel.",
            "Set your session fee and connect card payments, so clients can pay when they book.",
            "Invite your first client, or add an example client to see how the workspace works.",
          ],
          buttonLabel: "Open your therapist console",
          buttonUrl: "https://theralinkapp.me/therapist?utm_source=email&utm_campaign=credential_approved",
          closing: "If anything looks wrong, or you need a hand getting set up, reply to this email and a person will answer.",
        }),
      };

    case "credential_rejected":
      return {
        subject: "An update on your credential verification",
        html: layout({
          preview: "We could not verify your credentials yet. Here is what to do next.",
          kicker: "Verification update",
          heading: "We could not verify your credentials yet",
          intro: [
            `Hello ${data.therapistName},`,
            "Thank you for sending your credentials. After reviewing them, we were not able to approve your application at this stage. You are welcome to send them again.",
          ],
          panelTitle: "Why",
          panelText: data.rejectionReason || "Please reply to this email and we will explain what was missing.",
          stepsTitle: "What you can do",
          steps: [
            "Check that every document is clear, complete and easy to read.",
            "Check that your registration number and professional body match your documents.",
            "Send your credentials again once those are in place.",
          ],
          buttonLabel: "Update and send again",
          buttonUrl: "https://theralinkapp.me/become-therapist",
          closing: "If you think this decision is a mistake, reply to this email and a person will look at it again.",
        }),
      };

    default:
      throw new Error(`Unknown notification type: ${type}`);
  }
};

const handler = async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    logStep("Starting credential notification handler");

    const supabaseUrl = Deno.env.get("SUPABASE_URL") ?? "";
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
    const anonKey = Deno.env.get("SUPABASE_ANON_KEY") ?? "";

    // Require admin caller (or internal service-role bearer).
    const authHeader = req.headers.get("Authorization") || "";
    const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : "";
    if (!token) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401, headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }
    const isServiceRole = token === serviceKey;
    if (!isServiceRole) {
      const authClient = createClient(supabaseUrl, anonKey);
      const { data: claimsData, error: claimsError } = await authClient.auth.getClaims(token);
      const userId = claimsData?.claims?.sub as string | undefined;
      if (claimsError || !userId) {
        return new Response(JSON.stringify({ error: "Unauthorized" }), {
          status: 401, headers: { "Content-Type": "application/json", ...corsHeaders },
        });
      }
      const adminClient = createClient(supabaseUrl, serviceKey);
      const { data: roleRow } = await adminClient
        .from("user_roles").select("role").eq("user_id", userId).eq("role", "admin").maybeSingle();
      if (!roleRow) {
        return new Response(JSON.stringify({ error: "Forbidden" }), {
          status: 403, headers: { "Content-Type": "application/json", ...corsHeaders },
        });
      }

      const rl = await checkRateLimit(`send-credential-notification:user:${userId}`, 20, 3600);
      if (!rl.allowed) {
        return new Response(JSON.stringify({ error: "Too many requests" }), {
          status: 429, headers: { "Content-Type": "application/json", ...corsHeaders },
        });
      }
    }

    const supabaseClient = createClient(supabaseUrl, serviceKey);

    const raw = await req.json().catch(() => ({}));
    const type = raw?.type as NotificationRequest["type"];
    const therapistId = typeof raw?.therapistId === "string" ? raw.therapistId : "";
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(therapistId)) {
      return new Response(JSON.stringify({ error: "bad_request" }), {
        status: 400, headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }
    // The reason is plain text only: no markup, no links, and a fixed length,
    // so the branded email cannot carry someone else's message.
    const rejectionReason = typeof raw?.rejectionReason === "string"
      ? raw.rejectionReason.replace(/<[^>]*>/g, " ").replace(/https?:\/\/\S+/gi, "").replace(/\bwww\.\S+/gi, "").replace(/\s+/g, " ").trim().slice(0, 500)
      : undefined;
    logStep("Received request", { type, therapistId, rejectionReason: rejectionReason ? "provided" : "none" });

    // Fetch therapist profile
    const { data: profileData, error: profileError } = await supabaseClient
      .from("profiles")
      .select("email, nickname")
      .eq("id", therapistId)
      .single();

    if (profileError || !profileData) {
      logStep("Error fetching therapist profile", profileError);
      throw new Error("Therapist not found");
    }

    const therapistEmail = profileData.email;
    const therapistName = escapeHtml(profileData.nickname || "Therapist");
    logStep("Found therapist", { therapistId });

    if (await isEmailSuppressed(supabaseClient, therapistEmail)) {
      logStep("Recipient is suppressed, skipping send", { therapistId });
      return new Response(JSON.stringify({ success: true, skipped: "suppressed" }), {
        status: 200,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }

    // Get email template (rejectionReason is also user/admin-supplied text)
    const template = getEmailTemplate(type, {
      therapistName,
      rejectionReason: rejectionReason ? escapeHtml(rejectionReason) : undefined,
    });

    logStep("Sending email", { therapistId, type });

    // Send email
    const emailResponse = await sendEmail(therapistEmail, template.subject, template.html);

    logStep("Email sent successfully", { therapistId });

    return new Response(JSON.stringify({ success: true, emailId: emailResponse.id }), {
      status: 200,
      headers: { "Content-Type": "application/json", ...corsHeaders },
    });
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    console.error("[send-credential-notification] Error:", errorMessage);
    return new Response(
      JSON.stringify({ error: "Internal server error" }),
      {
        status: 500,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      }
    );
  }
};

serve(handler);
