import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.49.4';
import { checkRateLimit, ipPrefixFromRequest } from '../_shared/rate-limit.ts';
import { isEmailSuppressed } from '../_shared/suppressed-emails.ts';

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

    if (await isEmailSuppressed(adminClient, email)) {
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
    const firstName = safeNick || 'there';

    const brandGreen = '#2d4a3a';
    const softBg = '#f7f4ef';
    const gold = '#b8975a';
    const ink = '#2d2d2d';
    const muted = '#6b6b63';

    const p = (text: string, marginBottom = 14) =>
      `<p style="margin:0 0 ${marginBottom}px;color:${ink};font-size:15px;line-height:1.7;">${text}</p>`;

    const checklist = (items: string[]) => `
      <table width="100%" cellpadding="0" cellspacing="0" style="background-color:#ffffff;border:1px solid #e7e0d2;border-radius:12px;padding:4px 20px;margin:0 0 28px;">
        ${items.map((item, i) => `
        <tr>
          <td style="padding:14px 0;${i < items.length - 1 ? `border-bottom:1px solid #efe9db;` : ''}">
            <table cellpadding="0" cellspacing="0"><tr>
              <td style="padding-right:12px;vertical-align:top;">
                <table width="22" height="22" cellpadding="0" cellspacing="0" style="background-color:${brandGreen};border-radius:50%;"><tr><td align="center" style="color:#ffffff;font-size:12px;font-weight:700;line-height:22px;">${i + 1}</td></tr></table>
              </td>
              <td style="color:${ink};font-size:14px;line-height:1.6;vertical-align:middle;">${item}</td>
            </tr></table>
          </td>
        </tr>`).join('')}
      </table>`;

    const ctaButton = (href: string, label: string) => `
      <table cellpadding="0" cellspacing="0" style="margin:0 0 28px;">
        <tr>
          <td align="center" style="background-color:${brandGreen};border-radius:999px;padding:14px 32px;">
            <a href="${href}" style="color:#ffffff;font-size:15px;font-weight:600;text-decoration:none;display:inline-block;">${label} &rarr;</a>
          </td>
        </tr>
      </table>`;

    const eyebrow = (text: string) =>
      `<p style="margin:0 0 10px;color:${gold};font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:1.2px;">${text}</p>`;

    const heading = (text: string) =>
      `<h1 style="margin:0 0 20px;color:${brandGreen};font-size:24px;font-weight:600;line-height:1.3;font-family:Georgia,'Times New Roman',serif;">${text}</h1>`;

    const therapistBody = `
      ${eyebrow('Welcome to the network')}
      ${heading(`Glad you&rsquo;re here, ${firstName}.`)}
      ${p(`We're delighted to have you as part of our network of mental health professionals.`)}
      ${p(`Theralink helps strengthen continuity of care by giving you meaningful insights into your clients' progress, while making your practice easier, more organised, and less stressful.`)}
      ${p(`Privacy and security are at the heart of Theralink. Clients remain in complete control of what they choose to share, and their information is securely protected.`, 24)}
      ${checklist(['Complete your profile', 'Invite your first client'])}
      ${ctaButton('https://theralinkapp.me/therapist', 'Open Therapist Dashboard')}
      ${p(`Thank you for choosing Theralink.`, 6)}
      <p style="margin:0;color:${muted};font-size:14px;line-height:1.7;">&mdash; The Theralink Team</p>
    `;

    const clientBody = `
      ${eyebrow('Your account is ready')}
      ${heading(`Welcome, ${firstName}.`)}
      ${p(`Theralink is your private space for mental wellbeing, whether you're in therapy or not.`)}
      ${p(`Reflect, journal, check in with yourself, explore personalised guidance, and track your wellbeing, all in one secure place. If you're working with a therapist, you can choose to share selected reflections &mdash; you're always in control of what you share.`, 24)}
      ${checklist(["Complete your first check-in", "Explore Today's Focus"])}
      ${ctaButton('https://theralinkapp.me/dashboard', 'Open Theralink')}
      ${p(`Thank you for choosing Theralink.`, 6)}
      <p style="margin:0;color:${muted};font-size:14px;line-height:1.7;">&mdash; The Theralink Team</p>
    `;

    const htmlContent = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Welcome to Theralink</title>
</head>
<body style="margin:0;padding:0;background-color:${softBg};font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color:${softBg};padding:40px 20px;">
    <tr>
      <td align="center">
        <table width="560" cellpadding="0" cellspacing="0" style="max-width:560px;width:100%;">
          <tr>
            <td align="center" style="padding-bottom:28px;">
              <table cellpadding="0" cellspacing="0"><tr><td style="padding-right:10px;vertical-align:middle;"><img src="https://theralinkapp.me/theralink-logo.png" alt="" width="56" height="56" style="height:56px;width:56px;display:block;" /></td><td style="vertical-align:middle;color:${brandGreen};font-size:24px;font-weight:600;font-family:Georgia,\'Times New Roman\',serif;">Theralink</td></tr></table>
            </td>
          </tr>
          <tr>
            <td style="background-color:#ffffff;border-radius:20px;padding:40px 40px 36px;box-shadow:0 2px 16px rgba(45,74,58,0.08);">
              ${role === 'therapist' ? therapistBody : clientBody}
            </td>
          </tr>
          <tr>
            <td align="center" style="padding-top:24px;">
              <p style="margin:0;color:#a3a396;font-size:12px;line-height:1.6;">You're receiving this because you created a Theralink account.</p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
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
        subject: 'Welcome to Theralink',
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
