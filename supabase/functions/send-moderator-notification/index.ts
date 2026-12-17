import "../_shared/admin-only-delivery.ts";
import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.2";
import { checkRateLimit, ipPrefixFromRequest } from "../_shared/rate-limit.ts";
import { isEmailSuppressed } from "../_shared/suppressed-emails.ts";
import { redactForLog } from "../_shared/log-redact.ts";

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
  console.log(`[send-moderator-notification] ${step}`, data ? JSON.stringify(redactForLog(data)) : "");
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
                <a href="https://theralinkapp.me/therapist" style="${buttonStyles}">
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
                <a href="https://theralinkapp.me/therapist" style="${buttonStyles}">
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
                <a href="https://theralinkapp.me/therapist" style="${buttonStyles}">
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
      const rlIp = await checkRateLimit(`send-moderator-notification:ip:${ipPrefix}`, 40, 3600);
      if (!rl.allowed || !rlIp.allowed) {
        return new Response(JSON.stringify({ error: "Too many requests" }), {
          status: 429,
          headers: {
            ...corsHeaders, "Content-Type": "application/json",
            "Retry-After": String(Math.max(rl.retryAfter, rlIp.retryAfter)),
          },
        });
      }
    }

    const supabaseClient = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
    );

    const raw = await req.json().catch(() => ({}));
    const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    const optId = (v: unknown) => (v === undefined || v === null || v === "" ? undefined : v);
    const badRequest = () => new Response(JSON.stringify({ error: "bad_request" }), {
      status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
    const type = raw?.type as NotificationRequest["type"];
    if (!["assignment_created", "session_approved", "session_rejected"].includes(type)) return badRequest();
    for (const v of [raw?.therapistId, raw?.circleId, raw?.sessionId]) {
      if (optId(v) !== undefined && (typeof v !== "string" || !UUID.test(v))) return badRequest();
    }
    const circleId = optId(raw?.circleId) as string | undefined;
    const sessionId = optId(raw?.sessionId) as string | undefined;
    let therapistId = optId(raw?.therapistId) as string | undefined;
    // The rate shown in the email is the one saved on the assignment, never a number sent with the request.
    let rate: number | undefined;

    // The recipient comes from the real record, never from the request alone:
    // session emails go to the session's own moderator, assignment emails only
    // to someone who is actually assigned to that circle.
    if (type === "assignment_created") {
      if (!therapistId || !circleId) return badRequest();
      const { data: assignment } = await supabaseClient
        .from("circle_moderator_assignments")
        .select("id, rate_per_session")
        .eq("therapist_user_id", therapistId)
        .eq("circle_id", circleId)
        .order("assigned_at", { ascending: false })
        .limit(1)
        .maybeSingle();
      if (!assignment) {
        return new Response(JSON.stringify({ error: "not_assigned" }), {
          status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      const savedRate = Number(assignment.rate_per_session);
      rate = Number.isFinite(savedRate) && savedRate >= 0 ? savedRate : undefined;
    } else {
      if (!sessionId) return badRequest();
      therapistId = undefined;
    }
    logStep("Received request", { type, therapistId, circleId, rate, sessionId });

    let therapistEmail: string | null = null;
    let therapistName: string = "Therapist";
    let circleName: string | undefined;
    let circleTopic: string | undefined;
    let circleDay: string | undefined;
    let circleTime: string | undefined;
    let sessionDate: string | undefined;
    let amount: number | undefined;
    let pendingTotal = 0;
    let approvedTotal = 0;

    // Fetch therapist info
    const therapistIdToUse = therapistId;
    let finalTherapistId = therapistIdToUse;

    if (sessionId && !therapistIdToUse) {
      // Get therapist from session
      const { data: sessionData, error: sessionError } = await supabaseClient
        .from("moderator_sessions")
        .select("therapist_user_id, circle_id, session_date, rate_applied")
        .eq("id", sessionId)
        .single();

      if (sessionError) {
        logStep("Error fetching session", sessionError);
        throw new Error("Session not found");
      }

      finalTherapistId = sessionData.therapist_user_id;
      amount = sessionData.rate_applied;
      sessionDate = new Date(sessionData.session_date).toLocaleDateString("en-GB", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
      });

      // Get circle info from session
      const { data: circleData } = await supabaseClient
        .from("circles")
        .select("title, topic")
        .eq("id", sessionData.circle_id)
        .single();

      if (circleData) {
        circleName = escapeHtml(circleData.title || "");
        circleTopic = circleData.topic ? escapeHtml(circleData.topic) : undefined;
      }
    }

    // Fetch therapist profile
    if (finalTherapistId) {
      const { data: profileData, error: profileError } = await supabaseClient
        .from("profiles")
        .select("email, nickname")
        .eq("id", finalTherapistId)
        .single();

      if (profileError) {
        logStep("Error fetching therapist profile", profileError);
        throw new Error("Therapist not found");
      }

      therapistEmail = profileData.email;
      therapistName = escapeHtml(profileData.nickname || "Therapist");
      logStep("Found therapist");
    }

    // Fetch circle info for assignment notifications
    if (circleId && !circleName) {
      const { data: circleData, error: circleError } = await supabaseClient
        .from("circles")
        .select("title, topic, day_of_week, start_time")
        .eq("id", circleId)
        .single();

      if (circleError) {
        logStep("Error fetching circle", circleError);
        throw new Error("Circle not found");
      }

      circleName = escapeHtml(circleData.title || "");
      circleTopic = circleData.topic ? escapeHtml(circleData.topic) : undefined;
      circleDay = getDayName(circleData.day_of_week);
      circleTime = formatTime(circleData.start_time);
    }

    // Fetch earnings summary for approved notifications
    if (type === "session_approved" && finalTherapistId) {
      const { data: earningsData } = await supabaseClient.rpc("get_therapist_earnings", {
        p_therapist_id: finalTherapistId,
      });

      if (earningsData) {
        pendingTotal = earningsData.pending_amount || 0;
        approvedTotal = earningsData.approved_amount || 0;
      }
    }

    if (!therapistEmail) {
      throw new Error("No therapist email found");
    }

    if (await isEmailSuppressed(supabaseClient, therapistEmail)) {
      logStep("Recipient is suppressed, skipping send", { therapistId: finalTherapistId });
      return new Response(JSON.stringify({ success: true, skipped: "suppressed" }), {
        status: 200,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }

    // Get email template
    const template = getEmailTemplate(type, {
      therapistName,
      circleName,
      circleTopic,
      circleDay,
      circleTime,
      rate,
      sessionDate,
      amount,
      pendingTotal,
      approvedTotal,
    });

    logStep("Sending email", { subject: template.subject });

    // Send email
    const emailResponse = await sendEmail(therapistEmail, template.subject, template.html);

    logStep("Email sent successfully", emailResponse);

    return new Response(JSON.stringify({ success: true, emailId: emailResponse.id }), {
      status: 200,
      headers: { "Content-Type": "application/json", ...corsHeaders },
    });
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    console.error("[send-moderator-notification] Error:", errorMessage);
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
