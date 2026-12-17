import "../_shared/admin-only-delivery.ts";
import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.2";
import { checkRateLimit } from "../_shared/rate-limit.ts";
import { isEmailSuppressed } from "../_shared/suppressed-emails.ts";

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

const getEmailTemplate = (
  type: string,
  data: {
    therapistName: string;
    rejectionReason?: string;
  }
) => {
  const baseStyles = `
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
    line-height: 1.6;
    color: #333;
  `;

  const buttonStyles = `
    display: inline-block;
    background-color: #6366f1;
    color: white;
    padding: 12px 24px;
    text-decoration: none;
    border-radius: 6px;
    font-weight: 500;
  `;

  switch (type) {
    case "credential_approved":
      return {
        subject: "Your Therapist Credentials Have Been Approved!",
        html: `
          <div style="${baseStyles}">
            <div style="max-width: 600px; margin: 0 auto; padding: 20px;">
              <div style="text-align: center; margin-bottom: 30px;">
                <h1 style="color: #6366f1; margin: 0;">Theralink</h1>
              </div>
              
              <h2 style="color: #22c55e;">✓ Credentials Approved</h2>
              
              <p>Hi ${data.therapistName},</p>
              
              <p>Great news! Your professional credentials have been reviewed and <strong>approved</strong>.</p>
              
              <div style="background-color: #f0fdf4; border-radius: 8px; padding: 20px; margin: 20px 0; border-left: 4px solid #22c55e;">
                <h3 style="margin-top: 0; color: #22c55e;">What this means for you:</h3>
                <ul style="margin: 0; padding-left: 20px;">
                  <li>You now have a <strong>verified badge</strong> on your profile</li>
                  <li>You are now <strong>visible in the therapist marketplace</strong></li>
                  <li>Clients can discover and connect with you</li>
                  <li>You can be assigned as a <strong>paid moderator</strong> for peer support circles</li>
                </ul>
              </div>
              
              <p><strong>Next steps:</strong></p>
              <ul>
                <li>Complete your therapist profile with your bio and specialties</li>
                <li>Set your availability and hourly rate</li>
                <li>Start accepting client connections</li>
              </ul>
              
              <div style="text-align: center; margin: 30px 0;">
                <a href="https://theralinkapp.me/therapist?utm_source=email&utm_campaign=credential_approved" style="${buttonStyles}">
                  Open Your Therapist Console →
                </a>
              </div>
              
              <p style="color: #666; font-size: 14px;">
                Thank you for being part of the Theralink community. We're excited to have you helping others on their mental wellness journey.
              </p>
              
              <hr style="border: none; border-top: 1px solid #eee; margin: 30px 0;">
              
              <p style="color: #999; font-size: 12px; text-align: center;">
                This email was sent by Theralink. You received this because you submitted credentials for verification.
              </p>
            </div>
          </div>
        `,
      };

    case "credential_rejected":
      return {
        subject: "Update on Your Credential Verification",
        html: `
          <div style="${baseStyles}">
            <div style="max-width: 600px; margin: 0 auto; padding: 20px;">
              <div style="text-align: center; margin-bottom: 30px;">
                <h1 style="color: #6366f1; margin: 0;">Theralink</h1>
              </div>
              
              <h2 style="color: #f59e0b;">Credential Verification Update</h2>
              
              <p>Hi ${data.therapistName},</p>
              
              <p>Thank you for submitting your credentials for verification. After careful review, we were unable to approve your application at this time.</p>
              
              <div style="background-color: #fef3c7; border-radius: 8px; padding: 20px; margin: 20px 0; border-left: 4px solid #f59e0b;">
                <h3 style="margin-top: 0; color: #b45309;">Reason for this decision:</h3>
                <p style="margin: 0; color: #92400e;">${data.rejectionReason || "Please contact support for more details."}</p>
              </div>
              
              <p><strong>What you can do:</strong></p>
              <ul>
                <li>Review the feedback above and address any issues</li>
                <li>Ensure all documents are clear and legible</li>
                <li>Verify that your license information is accurate and up-to-date</li>
                <li>Resubmit your credentials once the issues are resolved</li>
              </ul>
              
              <div style="text-align: center; margin: 30px 0;">
                <a href="https://theralinkapp.me/become-therapist" style="${buttonStyles}">
                  Update & Resubmit
                </a>
              </div>
              
              <p style="color: #666; font-size: 14px;">
                If you believe this decision was made in error or have any questions, please don't hesitate to reach out to our support team.
              </p>
              
              <hr style="border: none; border-top: 1px solid #eee; margin: 30px 0;">
              
              <p style="color: #999; font-size: 12px; text-align: center;">
                This email was sent by Theralink. You received this because you submitted credentials for verification.
              </p>
            </div>
          </div>
        `,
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
