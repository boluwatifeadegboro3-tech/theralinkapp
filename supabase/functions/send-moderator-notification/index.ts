import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.2";
import { checkRateLimit, ipPrefixFromRequest } from "../_shared/rate-limit.ts";

const resendApiKey = Deno.env.get("RESEND_API_KEY");

const sendEmail = async (to: string, subject: string, html: string) => {
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${resendApiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: "Theralink <onboarding@resend.dev>",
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
  type: "assignment_created" | "session_approved" | "session_rejected";
  therapistId?: string;
  circleId?: string;
  rate?: number;
  sessionId?: string;
}

const logStep = (step: string, data?: unknown) => {
  console.log(`[send-moderator-notification] ${step}`, data ? JSON.stringify(data) : "");
};

const getDayName = (day: number | null): string => {
  if (day === null) return "Not scheduled";
  const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  return days[day] || "Unknown";
};

const formatTime = (time: string | null): string => {
  if (!time) return "";
  try {
    const [hours, minutes] = time.split(":");
    const hour = parseInt(hours);
    const ampm = hour >= 12 ? "PM" : "AM";
    const hour12 = hour % 12 || 12;
    return `${hour12}:${minutes} ${ampm}`;
  } catch {
    return time;
  }
};

const getEmailTemplate = (
  type: string,
  data: {
    therapistName: string;
    circleName?: string;
    circleTopic?: string;
    circleDay?: string;
    circleTime?: string;
    rate?: number;
    sessionDate?: string;
    amount?: number;
    pendingTotal?: number;
    approvedTotal?: number;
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
    case "assignment_created":
      return {
        subject: `You've been assigned to moderate "${data.circleName}"`,
        html: `
          <div style="${baseStyles}">
            <div style="max-width: 600px; margin: 0 auto; padding: 20px;">
              <div style="text-align: center; margin-bottom: 30px;">
                <h1 style="color: #6366f1; margin: 0;">Theralink</h1>
              </div>
              
              <h2 style="color: #333;">New Circle Assignment</h2>
              
              <p>Hi ${data.therapistName},</p>
              
              <p>Great news! You've been assigned as a paid moderator for a peer support circle.</p>
              
              <div style="background-color: #f8fafc; border-radius: 8px; padding: 20px; margin: 20px 0;">
                <h3 style="margin-top: 0; color: #6366f1;">${data.circleName}</h3>
                <p style="margin: 8px 0;"><strong>Topic:</strong> ${data.circleTopic || "General Support"}</p>
                <p style="margin: 8px 0;"><strong>Schedule:</strong> ${data.circleDay}${data.circleTime ? ` at ${data.circleTime}` : ""}</p>
                <p style="margin: 8px 0;"><strong>Rate:</strong> £${data.rate?.toFixed(2)} per session</p>
              </div>
              
              <p><strong>What's next?</strong></p>
              <ul>
                <li>Sessions will appear in your Therapist Portal under "Moderation"</li>
                <li>After each session, log your attendance for payment processing</li>
                <li>Payments are processed after admin approval</li>
              </ul>
              
              <div style="text-align: center; margin: 30px 0;">
                <a href="https://theralinkapp.lovable.app/therapist" style="${buttonStyles}">
                  View in Therapist Portal
                </a>
              </div>
              
              <p style="color: #666; font-size: 14px;">
                If you have any questions about this assignment, please contact the admin team.
              </p>
              
              <hr style="border: none; border-top: 1px solid #eee; margin: 30px 0;">
              
              <p style="color: #999; font-size: 12px; text-align: center;">
                This email was sent by Theralink. You received this because you are a registered therapist.
              </p>
            </div>
          </div>
        `,
      };

    case "session_approved":
      return {
        subject: `Session Approved - £${data.amount?.toFixed(2)} added to your balance`,
        html: `
          <div style="${baseStyles}">
            <div style="max-width: 600px; margin: 0 auto; padding: 20px;">
              <div style="text-align: center; margin-bottom: 30px;">
                <h1 style="color: #6366f1; margin: 0;">Theralink</h1>
              </div>
              
              <h2 style="color: #22c55e;">✓ Session Approved</h2>
              
              <p>Hi ${data.therapistName},</p>
              
              <p>Your moderation session has been approved for payment.</p>
              
              <div style="background-color: #f0fdf4; border-radius: 8px; padding: 20px; margin: 20px 0; border-left: 4px solid #22c55e;">
                <h3 style="margin-top: 0; color: #333;">${data.circleName}</h3>
                <p style="margin: 8px 0;"><strong>Session Date:</strong> ${data.sessionDate}</p>
                <p style="margin: 8px 0;"><strong>Amount Approved:</strong> £${data.amount?.toFixed(2)}</p>
              </div>
              
              <div style="background-color: #f8fafc; border-radius: 8px; padding: 20px; margin: 20px 0;">
                <h4 style="margin-top: 0;">Your Earnings Summary</h4>
                <p style="margin: 8px 0;"><strong>Pending Review:</strong> £${data.pendingTotal?.toFixed(2) || "0.00"}</p>
                <p style="margin: 8px 0;"><strong>Approved (Awaiting Payout):</strong> £${data.approvedTotal?.toFixed(2) || "0.00"}</p>
              </div>
              
              <div style="text-align: center; margin: 30px 0;">
                <a href="https://theralinkapp.lovable.app/therapist" style="${buttonStyles}">
                  View Earnings
                </a>
              </div>
              
              <hr style="border: none; border-top: 1px solid #eee; margin: 30px 0;">
              
              <p style="color: #999; font-size: 12px; text-align: center;">
                This email was sent by Theralink. You received this because you are a registered therapist.
              </p>
            </div>
          </div>
        `,
      };

    case "session_rejected":
      return {
        subject: "Session Review Update - Action May Be Required",
        html: `
          <div style="${baseStyles}">
            <div style="max-width: 600px; margin: 0 auto; padding: 20px;">
              <div style="text-align: center; margin-bottom: 30px;">
                <h1 style="color: #6366f1; margin: 0;">Theralink</h1>
              </div>
              
              <h2 style="color: #f59e0b;">Session Review Update</h2>
              
              <p>Hi ${data.therapistName},</p>
              
              <p>We wanted to let you know that a session you submitted for review was not approved at this time.</p>
              
              <div style="background-color: #fffbeb; border-radius: 8px; padding: 20px; margin: 20px 0; border-left: 4px solid #f59e0b;">
                <h3 style="margin-top: 0; color: #333;">${data.circleName}</h3>
                <p style="margin: 8px 0;"><strong>Session Date:</strong> ${data.sessionDate}</p>
              </div>
              
              <p>This could be due to:</p>
              <ul>
                <li>Missing or incomplete session information</li>
                <li>Discrepancy in attendance records</li>
                <li>Administrative review requirements</li>
              </ul>
              
              <p>If you believe this was in error or have questions, please reach out to the admin team for clarification.</p>
              
              <div style="text-align: center; margin: 30px 0;">
                <a href="https://theralinkapp.lovable.app/therapist" style="${buttonStyles}">
                  View Session History
                </a>
              </div>
              
              <hr style="border: none; border-top: 1px solid #eee; margin: 30px 0;">
              
              <p style="color: #999; font-size: 12px; text-align: center;">
                This email was sent by Theralink. You received this because you are a registered therapist.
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
  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    logStep("Starting notification handler");

    // Require authenticated caller (moderator admin actions) or service-role
    const authHeader = req.headers.get("Authorization") || "";
    const SERVICE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const isService = authHeader === `Bearer ${SERVICE_KEY}`;
    if (!isService) {
      if (!authHeader.startsWith("Bearer ")) {
        return new Response(JSON.stringify({ error: "Unauthorized" }), {
          status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      const anon = createClient(
        Deno.env.get("SUPABASE_URL")!,
        Deno.env.get("SUPABASE_ANON_KEY")!,
        { auth: { persistSession: false } },
      );
      const { data: claims, error: claimsErr } = await anon.auth.getClaims(
        authHeader.replace("Bearer ", ""),
      );
      if (claimsErr || !claims?.claims?.sub) {
        return new Response(JSON.stringify({ error: "Unauthorized" }), {
          status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      const userId = claims.claims.sub as string;

      // Admin role check. only admins may trigger moderator payment/assignment emails
      const adminClient = createClient(
        Deno.env.get("SUPABASE_URL")!,
        Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
      );
      const { data: isAdmin, error: roleErr } = await adminClient.rpc("has_role", {
        _user_id: userId,
        _role: "admin",
      });
      if (roleErr || !isAdmin) {
        return new Response(JSON.stringify({ error: "Forbidden" }), {
          status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      const ipPrefix = ipPrefixFromRequest(req);
      const rl = await checkRateLimit(`send-moderator-notification:user:${userId}`, 20, 3600);
      const rlIp = await checkRateLimit(`send-moderator-notification:ip:${ipPrefix}`