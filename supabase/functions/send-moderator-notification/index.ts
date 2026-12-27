import type { EmailVoice } from "../_shared/email-say.ts";
import { voiceForUser } from "../_shared/email-reader.ts";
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

const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

const formatTime = (time: string | null): string => (time ?? "").slice(0, 5);

interface ModeratorEmail {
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

const pounds = (amount: number | undefined) => `£${(Number(amount) || 0).toFixed(2)}`;

/** Every value in `data` that a person typed is already escaped. */
const getEmailTemplate = (voice: EmailVoice, type: string, data: ModeratorEmail) => {
  const { say, hi, lang, dir } = voice;
  const text = (words: string) => `<p style="margin:0 0 16px;">${words}</p>`;
  const detail = (label: string, value: string) => `<p style="margin:8px 0;"><strong>${label}</strong> ${value}</p>`;
  const card = (title: string | undefined, rows: string[]) =>
    `<div style="background:#f3f7f4;border-radius:12px;padding:16px 20px;margin:0 0 20px;">${title ? `<h2 style="margin:0 0 8px;font-size:17px;color:#1f5c3e;">${title}</h2>` : ""}${rows.join("")}</div>`;
  const list = (items: string[]) => `<ul style="margin:0 0 20px;padding:0 20px;">${items.map((item) => `<li style="margin:0 0 6px;">${item}</li>`).join("")}</ul>`;
  const page = (heading: string, body: string, button: string) => `<html lang="${lang}" dir="${dir}"><body>
    <div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif;font-size:15px;line-height:1.6;color:#1f2a24;max-width:600px;margin:0 auto;padding:24px 20px;">
      <p style="margin:0 0 20px;font-size:20px;font-weight:600;color:#1f5c3e;">Theralink</p>
      <h1 style="margin:0 0 16px;font-size:22px;line-height:1.3;">${heading}</h1>
      ${text(hi(data.therapistName))}
      ${body}
      <p style="margin:28px 0;"><a href="https://theralinkapp.me/therapist" style="display:inline-block;background:#2f7d56;color:#ffffff;padding:12px 24px;text-decoration:none;border-radius:999px;font-weight:600;">${button}</a></p>
      <p style="margin:0;color:#5f6b64;font-size:13px;">${say("You are receiving this because you are a registered therapist on Theralink.")}</p>
    </div>
  </body></html>`;

  switch (type) {
    case "assignment_created":
      return {
        subject: say('You have been assigned to moderate "{{circle}}"', { circle: data.circleName ?? "" }),
        html: page(
          say("New circle assignment"),
          text(say("You have been assigned as a paid moderator for a peer support circle.")) +
            card(data.circleName, [
              detail(say("Topic:"), data.circleTopic || say("General support")),
              detail(say("Schedule:"), `${data.circleDay ? say(data.circleDay) : say("Not scheduled")}${data.circleTime ? `, ${data.circleTime}` : ""}`),
              detail(say("Rate per session:"), pounds(data.rate)),
            ]) +
            text(`<strong>${say("What happens next")}</strong>`) +
            list([
              say("Sessions appear in your therapist workspace under Moderation."),
              say("After each session, log your attendance so payment can be processed."),
              say("Payments are made once the Theralink team has approved them."),
            ]) +
            text(say("If you have any questions about this assignment, please contact the Theralink team.")),
          say("Open your workspace"),
        ),
      };

    case "session_approved":
      return {
        subject: say("Session approved: {{amount}} added to your balance", { amount: pounds(data.amount) }),
        html: page(
          say("Session approved"),
          text(say("Your moderation session has been approved for payment.")) +
            card(data.circleName, [
              detail(say("Session date:"), voice.day(data.sessionDate)),
              detail(say("Amount approved:"), pounds(data.amount)),
            ]) +
            card(say("Your earnings"), [
              detail(say("Waiting for review:"), pounds(data.pendingTotal)),
              detail(say("Approved, waiting to be paid:"), pounds(data.approvedTotal)),
            ]),
          say("View earnings"),
        ),
      };

    case "session_rejected":
      return {
        subject: say("An update on a session you submitted"),
        html: page(
          say("An update on a session you submitted"),
          text(say("A session you submitted for review was not approved this time.")) +
            card(data.circleName, [detail(say("Session date:"), voice.day(data.sessionDate))]) +
            text(say("This could be because:")) +
            list([
              say("some information about the session was missing"),
              say("the attendance record did not match"),
              say("the Theralink team needs to check something else"),
            ]) +
            text(say("If you think this is a mistake or have questions, please contact the Theralink team.")),
          say("View your sessions"),
        ),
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
    let therapistName = "";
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
      sessionDate = sessionData.session_date;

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
      therapistName = escapeHtml(profileData.nickname || "");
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
      circleDay = DAYS[circleData.day_of_week as number];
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
    const template = getEmailTemplate(await voiceForUser(finalTherapistId!), type, {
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
