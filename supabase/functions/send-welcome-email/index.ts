import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.49.4';
import { checkRateLimit, ipPrefixFromRequest } from '../_shared/rate-limit.ts';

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

    const therapistBody = `
      <p style="margin:0 0 14px;color:#2d2d2d;font-size:15px;line-height:1.7;">Hi ${firstName},</p>
      <p style="margin:0 0 14px;color:#2d2d2d;font-size:15px;line-height:1.7;">Welcome to Theralink.</p>
      <p style="margin:0 0 14px;color:#2d2d2d;font-size:15px;line-height:1.7;">We're delighted to have you as part of our network of mental health professionals.</p>
      <p style="margin:0 0 14px;color:#2d2d2d;font-size:15px;line-height:1.7;">Theralink helps strengthen continuity of care by giving you meaningful insights into your clients' progress while making your practice easier, more organised, and less stressful.</p>
      <p style="margin:0 0 20px;color:#2d2d2d;font-size:15px;line-height:1.7;">Privacy and security are at the heart of Theralink. Clients remain in complete control of what they choose to share, and their information is securely protected.</p>
      <p style="margin:0 0 8px;color:#2d2d2d;font-size:15px;line-height:1.7;"><strong>Your account is ready.</strong></p>
      <ul style="margin:0 0 24px;padding-left:20px;color:#2d2d2d;font-size:15px;line-height:1.8;">
        <li>Complete your profile</li>
        <li>Invite your first client</li>
      </ul>
      <table cellpadding="0" cellspacing="0" style="margin:8px 0 24px;">
        <tr>
          <td align="center" style="background-color:${brandGreen};border-radius:999px;padding:12px 28px;">
            <a href="https://theralinkapp.me/therapist" style="color:#ffffff;font-size:14px;font-weight:600;text-decoration:none;display:inline-block;">Open Therapist Dashboard</a>
          </td>
        </tr>
      </table>
      <p style="margin:0 0 6px;color:#2d2d2d;font-size:15px;line-height:1.7;">Thank you for choosing Theralink.</p>
      <p style="margin:0;color:#2d2d2d;font-size:15px;line-height:1.7;">The Theralink Team</p>
    `;

    const clientBody = `
      <p style="margin:0 0 14px;color:#2d2d2d;font-size:15px;line-height:1.7;">Hi ${firstName},</p>
      <p style="margin:0 0 14px;color:#2d2d2d;font-size:15px;line-height:1.7;">Welcome to Theralink.</p>
      <p style="margin:0 0 14px;color:#2d2d2d;font-size:15px;line-height:1.7;">Theralink is your private space for mental wellbeing, whether you're in therapy or not.</p>
      <p style="margin:0 0 20px;color:#2d2d2d;font-size:15px;line-height:1.7;">Reflect, journal, check in with yourself, explore personalised guidance, and track your wellbeing, all in one secure place. If you're working with a therapist, you can choose to share selected reflections. You're always in control of what you share.</p>
      <p style="margin:0 0 8px;color:#2d2d2d;font-size:15px;line-height:1.7;"><strong>Your account is ready.</strong></p>
      <ul style="margin:0 0 24px;padding-left:20px;color:#2d2d2d;font-size:15px;line-height:1.8;">
        <li>Complete your first check in</li>
        <li>Explore Today's Focus</li>
      </ul>
      <table cellpadding="0" cellspacing="0" style="margin:8px 0 24px;">
        <tr>
          <td align="center" style="background-color:${brandGreen};border-radius:999px;padding:12px 28px;">
            <a href="https://theralinkapp.me/dashboard" style="color:#ffffff;font-size:14px;font-weight:600;text-decoration:none;display:inline-block;">Open Theralink</a>
          </td>
        </tr>
      </table>
      <p style="margin:0 0 6px;color:#2d2d2d;font-size:15px;line-height:1.7;">Thank you for choosing Theralink.</p>
      <p style="margin:0;color:#2d2d2d;font-size:15px;line-height:1.7;">The Theralink Team</p>
    `;

    const htmlContent = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Welcome to Theralink</title>
</head>
<body style="margin:0;padding:0;background-color:#ffffff;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color:#ffffff;padding:32px 0;">
    <tr>
      <td align="center">
        <table width="560" cellpadding="0" cellspacing="0" style="max-width:560px;width:100%;background-color:${softBg};border-radius:16px;">
          <tr>
            <td style="padding:36px 40px;">
              ${role === 'therapist' ? therapistBody : clientBody}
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
