import { voiceForUser } from "../_shared/email-reader.ts";
import type { EmailVoice } from "../_shared/email-say.ts";
import "../_shared/admin-only-delivery.ts";
import { deliverDuringPause } from "../_shared/quiet-mode.ts";
import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.2";
import { checkRateLimit } from "../_shared/rate-limit.ts";
import { isEmailSuppressed } from "../_shared/suppressed-emails.ts";
import { decisionToSend, plainReason } from "./decision.ts";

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

const row = (text: string, end: string) => `
  <tr>
    <td valign="top" style="padding:0 0 14px;padding-${end}:12px;width:20px;">
      <div style="width:8px;height:8px;border-radius:8px;background:${FOREST};margin-top:8px;"></div>
    </td>
    <td valign="top" style="padding:0 0 14px 0;font-family:${FONT};font-size:15px;line-height:24px;color:${INK};">${text}</td>
  </tr>`;

const layout = ({ say, lang, dir, start }: EmailVoice, opts: {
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
}) => {
  const end = start === "left" ? "right" : "left";
  return `<!DOCTYPE html>
<html lang="${lang}" dir="${dir}">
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
                    ${opts.panelRows ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0">${opts.panelRows.map((text) => row(text, end)).join("")}</table>` : ""}
                    ${opts.panelText ? `<p style="margin:0 0 14px;font-family:${FONT};font-size:15px;line-height:24px;color:${INK};">${opts.panelText}</p>` : ""}
                  </td>
                </tr>
              </table>
              <p style="margin:0 0 14px;font-family:${FONT};font-size:13px;line-height:18px;letter-spacing:0.6px;text-transform:uppercase;font-weight:600;color:${MUTED};">${opts.stepsTitle}</p>
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
                ${opts.steps.map((step, i) => `
                <tr>
                  <td valign="top" style="padding:0 0 14px;padding-${end}:12px;width:26px;font-family:${SERIF};font-size:18px;line-height:24px;color:${FOREST};">${i + 1}</td>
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
              <p style="margin:22px 0 0;font-family:${FONT};font-size:15px;line-height:24px;color:${INK};">${say('The Theralink team')}</p>
            </td>
          </tr>
          <tr>
            <td style="padding:24px 4px 0;font-family:${FONT};font-size:12px;line-height:19px;color:#8a938d;">
              <a href="https://theralinkapp.me" style="color:#8a938d;">theralinkapp.me</a> &nbsp;·&nbsp; <a href="mailto:info@theralinkapp.me" style="color:#8a938d;">info@theralinkapp.me</a><br>
              ${say('You are receiving this because you submitted professional credentials for verification.')}
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
};

export const getEmailTemplate = (
  voice: EmailVoice,
  type: string,
  data: {
    therapistName: string;
    rejectionReason?: string;
  }
) => {
  const { say, hi } = voice;
  switch (type) {
    case "credential_approved":
      return {
        subject: say("Your credentials are verified"),
        html: layout(voice, {
          preview: say("Your professional credentials have been reviewed and approved."),
          kicker: say("Credentials verified"),
          heading: say('Welcome aboard, {{name}}', { name: data.therapistName }),
          intro: [
            say("We have reviewed your professional credentials and approved them. Your Theralink practice is ready to use."),
          ],
          panelTitle: say("What is now switched on"),
          panelRows: [
            say("A verified mark on your profile, so clients know your registration was checked."),
            say("Your profile can appear in Find a therapist, where new clients can ask to work with you."),
            say("You can invite your own clients and connect with them straight away."),
            say("You can be considered as a paid moderator for peer support circles."),
          ],
          stepsTitle: say("Your first three steps"),
          steps: [
            say("Finish your profile: a short bio, what you work with and how sessions with you feel."),
            say("Set your session fee and connect card payments, so clients can pay when they book."),
            say("Invite your first client, or add an example client to see how the workspace works."),
          ],
          buttonLabel: say("Open your therapist console"),
          buttonUrl: "https://theralinkapp.me/therapist?utm_source=email&utm_campaign=credential_approved",
          closing: say("If anything looks wrong, or you need a hand getting set up, reply to this email and a person will answer."),
        }),
      };

    case "credential_rejected":
      return {
        subject: say("An update on your credential verification"),
        html: layout(voice, {
          preview: say("We could not verify your credentials yet. Here is what to do next."),
          kicker: say("Verification update"),
          heading: say("We could not verify your credentials yet"),
          intro: [
            hi(data.therapistName),
            say("Thank you for sending your credentials. After reviewing them, we were not able to approve your application at this stage. You are welcome to send them again."),
          ],
          panelTitle: say("Why"),
          panelText: data.rejectionReason || say("Please reply to this email and we will explain what was missing."),
          stepsTitle: say("What you can do"),
          steps: [
            say("Check that every document is clear, complete and easy to read."),
            say("Check that your registration number and professional body match your documents."),
            say("Send your credentials again once those are in place."),
          ],
          buttonLabel: say("Update and send again"),
          buttonUrl: "https://theralinkapp.me/become-therapist",
          closing: say("If you think this decision is a mistake, reply to this email and a person will look at it again."),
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
      // has_role also refuses a paused or closed admin account.
      const { data: roleRow } = await adminClient.rpc("has_role", { _user_id: userId, _role: "admin" });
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
    if (type !== "credential_approved" && type !== "credential_rejected") {
      return new Response(JSON.stringify({ error: "bad_request" }), {
        status: 400, headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }
    // The decision and its reason are read from what was saved, never from the
    // request, so this email can only say what was really decided.
    const wanted = type === "credential_approved" ? "approved" : "rejected";
    const [{ data: application, error: applicationError }, { data: credential, error: credentialError }] = await Promise.all([
      supabaseClient.from("therapist_applications").select("rejection_reason, reviewed_at")
        .eq("user_id", therapistId).eq("status", wanted).order("reviewed_at", { ascending: false, nullsFirst: false }).limit(1).maybeSingle(),
      supabaseClient.from("therapist_credentials").select("rejection_reason, reviewed_at")
        .eq("therapist_user_id", therapistId).eq("status", wanted).order("reviewed_at", { ascending: false, nullsFirst: false }).limit(1).maybeSingle(),
    ]);
    if (applicationError || credentialError) throw new Error("Could not read the decision");
    const decision = decisionToSend(application, credential);
    if (!decision) {
      return new Response(JSON.stringify({ error: "no_such_decision" }), {
        status: 409, headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }
    const rejectionReason = type === "credential_rejected" ? plainReason(decision.rejection_reason) : undefined;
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
    const therapistName = escapeHtml(profileData.nickname || "");
    logStep("Found therapist", { therapistId });

    if (await isEmailSuppressed(supabaseClient, therapistEmail)) {
      logStep("Recipient is suppressed, skipping send", { therapistId });
      return new Response(JSON.stringify({ success: true, skipped: "suppressed" }), {
        status: 200,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }

    // Get email template (rejectionReason is also user/admin-supplied text)
    const template = getEmailTemplate(await voiceForUser(therapistId), type, {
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
