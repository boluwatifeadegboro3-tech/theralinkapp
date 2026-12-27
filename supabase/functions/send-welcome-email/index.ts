import { voiceForUser } from '../_shared/email-reader.ts';
import "../_shared/admin-only-delivery.ts";
import { deliverDuringPause } from "../_shared/quiet-mode.ts";
import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.49.4';
import { checkRateLimit, ipPrefixFromRequest } from '../_shared/rate-limit.ts';
import { isEmailSuppressed } from '../_shared/suppressed-emails.ts';

// About the account itself, so it is sent even while notifications are paused.
deliverDuringPause();

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Require authenticated caller (welcome email sent post-signup while user is signed in)
    const authHeader = req.headers.get('Authorization');
    if (!authHeader?.startsWith('Bearer ')) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }
    const token = authHeader.replace('Bearer ', '');
    const supabaseAuth = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_ANON_KEY')!,
      { auth: { persistSession: false } },
    );
    const { data: claimsData, error: claimsError } = await supabaseAuth.auth.getClaims(token);
    if (claimsError || !claimsData?.claims?.sub) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }
    const userId = claimsData.claims.sub as string;

    // Rate limit: max 3 welcome emails per user per hour, plus IP cap
    const ipPrefix = ipPrefixFromRequest(req);
    const rlUser = await checkRateLimit(`send-welcome-email:user:${userId}`, 3, 3600);
    const rlIp = await checkRateLimit(`send-welcome-email:ip:${ipPrefix}`, 10, 3600);
    if (!rlUser.allowed || !rlIp.allowed) {
      const retryAfter = Math.max(rlUser.retryAfter, rlIp.retryAfter);
      return new Response(JSON.stringify({ error: 'Too many requests' }), {
        status: 429,
        headers: { ...corsHeaders, 'Content-Type': 'application/json', 'Retry-After': String(retryAfter) },
      });
    }

    // SECURITY: Never trust caller-supplied recipient. fetch the authenticated
    // user's verified email + nickname from the database via service role.
    const adminClient = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
      { auth: { persistSession: false } },
    );
    const { data: authUser, error: authUserErr } = await adminClient.auth.admin.getUserById(userId);
    if (authUserErr || !authUser?.user?.email) {
      return new Response(JSON.stringify({ error: 'User email not found' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }
    const email = authUser.user.email;

    if (await isEmailSuppressed(adminClient as any, email)) {
      return new Response(JSON.stringify({ success: true, skipped: 'suppressed' }), {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Resolve the role server-side from user_roles. The caller hint is only a
    // fallback for brand-new signups whose role row has not landed yet.
    let role: 'client' | 'therapist' = 'client';
    const { data: roleRows } = await adminClient
      .from('user_roles')
      .select('role')
      .eq('user_id', userId);
    if ((roleRows ?? []).some((r: { role: string }) => r.role === 'therapist')) {
      role = 'therapist';
    } else {
      try {
        const body = await req.json().catch(() => ({} as any));
        if (body?.role === 'therapist') role = 'therapist';
      } catch { /* ignore */ }
    }


    const { data: profile } = await adminClient
      .from('profiles')
      .select('nickname')
      .eq('id', userId)
      .maybeSingle();

    const RESEND_API_KEY = Deno.env.get('RESEND_API_KEY');
    if (!RESEND_API_KEY) {
      return new Response(JSON.stringify({ error: 'Email service not configured' }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Full HTML-encode nickname for safe interpolation
    const escapeHtml = (s: string) =>
      s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
    const rawNick = typeof profile?.nickname === 'string' ? profile.nickname.slice(0, 50) : '';
    const safeNick = escapeHtml(rawNick);
    const { say, hi, lang, dir, start } = await voiceForUser(userId);
    const end = start === 'left' ? 'right' : 'left';

    const forest = '#358d61';
    const forestDeep = '#1f5c3e';
    const mint = '#e8f3ec';
    const cream = '#f7f5f0';
    const ink = '#1f2a24';
    const muted = '#5f6b64';
    const line = '#e3e8e4';

    const p = (text: string, marginBottom = 14) =>
      `<p style="margin:0 0 ${marginBottom}px;color:${ink};font-size:15px;line-height:1.7;">${text}</p>`;

    const steps = (items: Array<[string, string]>) => `
      <table width="100%" cellpadding="0" cellspacing="0" style="margin:8px 0 28px;">
        ${items.map(([title, desc], i) => `
        <tr><td style="padding:0 0 10px;">
          <table width="100%" cellpadding="0" cellspacing="0" style="background-color:${mint};border-radius:12px;">
            <tr>
              <td width="44" style="padding:16px;padding-${end}:0;vertical-align:top;">
                <table width="28" height="28" cellpadding="0" cellspacing="0" style="background-color:${forest};border-radius:50%;"><tr><td align="center" style="color:#ffffff;font-size:13px;font-weight:700;line-height:28px;">${i + 1}</td></tr></table>
              </td>
              <td style="padding:14px 16px;padding-${start}:4px;vertical-align:top;">
                <p style="margin:0 0 2px;color:${forestDeep};font-size:15px;font-weight:600;">${title}</p>
                <p style="margin:0;color:${muted};font-size:13px;line-height:1.55;">${desc}</p>
              </td>
            </tr>
          </table>
        </td></tr>`).join('')}
      </table>`;

    const ctaButton = (href: string, label: string) => `
      <table cellpadding="0" cellspacing="0" style="margin:0 0 28px;">
        <tr><td align="center" style="background-color:${forest};border-radius:12px;padding:14px 28px;">
          <a href="${href}" style="color:#ffffff;font-size:15px;font-weight:600;text-decoration:none;display:inline-block;">${label}</a>
        </td></tr>
      </table>`;

    const signoff = `
      <table width="100%" cellpadding="0" cellspacing="0" style="border-top:1px solid ${line};"><tr><td style="padding-top:20px;">
        <p style="margin:0 0 4px;color:${ink};font-size:14px;">${say('Thank you for choosing Theralink.')}</p>
        <p style="margin:0;color:${muted};font-size:14px;">${say('The Theralink team')}</p>
      </td></tr></table>`;

    const isTherapist = role === 'therapist';
    const bandTitle = isTherapist ? say('Welcome to the Theralink network') : say('Your private space is ready');
    const bandSub = isTherapist
      ? say('Continuity of care between sessions, without the admin.')
      : say('Support for everyday mental wellbeing, in your own words.');

    const therapistBody = `
      ${p(hi(safeNick))}
      ${p(say('We are glad you have joined Theralink. It gives you a clear view of how clients are doing between sessions, so you can walk into each appointment prepared.'))}
      ${p(say('Clients decide what they share with you, and everything is encrypted and kept private.'), 20)}
      ${steps([
        [say('Complete your profile'), say('Add your approach, specialties and availability.')],
        [say('Invite your first client'), say('Share your code or link so they can connect.')],
        [say('Review before sessions'), say('See shared check-ins and homework in one place.')],
      ])}
      ${ctaButton('https://theralinkapp.me/therapist', say('Open your workspace'))}
      ${signoff}
    `;

    const clientBody = `
      ${p(hi(safeNick))}
      ${p(say('Welcome to Theralink, a private place to check in with yourself, calm your body when things feel heavy, and notice what helps over time.'))}
      ${p(say('It is free, whether or not you see a therapist. If you do, you choose exactly what to share.'), 20)}
      ${steps([
        [say('Do your first check-in'), say('A minute to note how you are today.')],
        [say('Try a Right Now moment'), say('Short, guided steps for when things feel a lot.')],
        [say("Open Today's Focus"), say('Small, practical steps based on what you shared.')],
      ])}
      ${ctaButton('https://theralinkapp.me/dashboard', say('Open Theralink'))}
      <p style="margin:0 0 24px;color:${muted};font-size:12px;line-height:1.6;">${say('Theralink is not an emergency service. If you are in danger, contact your local emergency number.')}</p>
      ${signoff}
    `;

    const htmlContent = `
<!DOCTYPE html>
<html lang="${lang}" dir="${dir}">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${say('Welcome to Theralink')}</title>
</head>
<body style="margin:0;padding:0;background-color:#ffffff;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color:${cream};padding:32px 16px;">
    <tr><td align="center">
      <table width="560" cellpadding="0" cellspacing="0" style="max-width:560px;width:100%;background-color:#ffffff;border:1px solid ${line};border-radius:16px;overflow:hidden;">
        <tr><td style="background-color:${forestDeep};padding:28px 36px;">
          <table cellpadding="0" cellspacing="0"><tr>
            <td style="padding-${end}:10px;vertical-align:middle;"><img src="https://theralinkapp.me/theralink-logo.png" alt="" width="36" height="36" style="height:36px;width:36px;display:block;border-radius:8px;background-color:#ffffff;" /></td>
            <td style="vertical-align:middle;color:#ffffff;font-size:20px;font-weight:600;letter-spacing:0.2px;">Theralink</td>
          </tr></table>
          <h1 style="margin:24px 0 6px;color:#ffffff;font-size:24px;font-weight:600;line-height:1.3;">${bandTitle}</h1>
          <p style="margin:0;color:#cfe6d8;font-size:14px;line-height:1.6;">${bandSub}</p>
        </td></tr>
        <tr><td style="padding:32px 36px 32px;">
          ${isTherapist ? therapistBody : clientBody}
        </td></tr>
      </table>
      <p style="margin:20px 0 0;color:#8a948e;font-size:12px;line-height:1.6;">${say('You are receiving this because you created a Theralink account.')}</p>
    </td></tr>
  </table>
</body>
</html>`;

    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${RESEND_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: 'Theralink <info@theralinkapp.me>',
        to: [email],
        subject: isTherapist ? say('Welcome to Theralink, your practice workspace is ready') : say('Welcome to Theralink'),
        html: htmlContent,
      }),
    });


    if (!res.ok) {
      const error = await res.text();
      console.error('Resend error:', error);
      return new Response(JSON.stringify({ error: 'Failed to send email' }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    return new Response(JSON.stringify({ success: true }), {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (err) {
    console.error('send-welcome-email error:', err);
    return new Response(JSON.stringify({ error: 'Internal server error' }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
