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

    // SECURITY: Never trust caller-supplied recipient — fetch the authenticated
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
    const greeting = safeNick ? `Hi ${safeNick},` : 'Hi there,';


    const htmlContent = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Welcome to Theralink</title>
</head>
<body style="margin:0;padding:0;background-color:#f4f1fb;font-family:Arial,Helvetica,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color:#f4f1fb;padding:40px 0;">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0" style="background-color:#ffffff;border-radius:12px;overflow:hidden;max-width:600px;width:100%;">
          <tr>
            <td align="center" style="background-color:#7c5cbf;padding:36px 40px;">
              <h1 style="margin:0;color:#ffffff;font-size:26px;font-weight:700;letter-spacing:0.5px;">🌿 Theralink</h1>
              <p style="margin:8px 0 0;color:#e0d4f7;font-size:14px;">Your mental wellness companion</p>
            </td>
          </tr>
          <tr>
            <td style="padding:40px 48px 32px;">
              <h2 style="margin:0 0 20px;color:#1a1a2e;font-size:24px;font-weight:700;line-height:1.3;">You've taken the first step 🎉</h2>
              <p style="margin:0 0 16px;color:#55575d;font-size:15px;line-height:1.7;">${greeting}</p>
              <p style="margin:0 0 16px;color:#55575d;font-size:15px;line-height:1.7;">
                We're so glad you're here. Theralink is your private space to check in with how you're feeling, build healthy habits, and get the support you need.
              </p>
              <table cellpadding="0" cellspacing="0" style="margin:24px 0;">
                <tr>
                  <td align="center" style="background-color:#7c5cbf;border-radius:8px;padding:14px 32px;">
                    <a href="https://theralinkapp.me" style="color:#ffffff;font-size:15px;font-weight:600;text-decoration:none;display:inline-block;">Start your journey →</a>
                  </td>
                </tr>
              </table>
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
        subject: 'Welcome to Theralink 🌿',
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
