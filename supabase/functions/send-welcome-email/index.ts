import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { email, nickname } = await req.json();

    if (!email) {
      return new Response(JSON.stringify({ error: 'Email is required' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const RESEND_API_KEY = Deno.env.get('RESEND_API_KEY');
    if (!RESEND_API_KEY) {
      return new Response(JSON.stringify({ error: 'Email service not configured' }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const greeting = nickname ? `Hi ${nickname},` : 'Hi there,';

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
          <!-- Header -->
          <tr>
            <td align="center" style="background-color:#7c5cbf;padding:36px 40px;">
              <h1 style="margin:0;color:#ffffff;font-size:26px;font-weight:700;letter-spacing:0.5px;">🌿 Theralink</h1>
              <p style="margin:8px 0 0;color:#e0d4f7;font-size:14px;">Your mental wellness companion</p>
            </td>
          </tr>
          <!-- Body -->
          <tr>
            <td style="padding:40px 48px 32px;">
              <p style="margin:0 0 8px;color:#7c5cbf;font-size:14px;font-weight:600;text-transform:uppercase;letter-spacing:1px;">Welcome</p>
              <h2 style="margin:0 0 20px;color:#1a1a2e;font-size:24px;font-weight:700;line-height:1.3;">You've taken the first step 🎉</h2>
              <p style="margin:0 0 16px;color:#55575d;font-size:15px;line-height:1.7;">${greeting}</p>
              <p style="margin:0 0 16px;color:#55575d;font-size:15px;line-height:1.7;">
                We're so glad you're here. Theralink is your private space to check in with how you're feeling, 
                build healthy habits, and get the support you need — whether that's through guided tracks, 
                daily check-ins, or a conversation with Thera, your AI wellness companion.
              </p>
              <p style="margin:0 0 32px;color:#55575d;font-size:15px;line-height:1.7;">
                Your journey to better mental wellbeing starts today. We'll be with you every step of the way.
              </p>
              <!-- CTA Button -->
              <table cellpadding="0" cellspacing="0" style="margin:0 0 32px;">
                <tr>
                  <td align="center" style="background-color:#7c5cbf;border-radius:8px;padding:14px 32px;">
                    <a href="https://theralinkapp.lovable.app" style="color:#ffffff;font-size:15px;font-weight:600;text-decoration:none;display:inline-block;">
                      Start your journey →
                    </a>
                  </td>
                </tr>
              </table>
              <!-- Feature highlights -->
              <table width="100%" cellpadding="0" cellspacing="0" style="background-color:#f9f7ff;border-radius:8px;padding:0;margin:0 0 32px;">
                <tr>
                  <td style="padding:20px 24px;">
                    <p style="margin:0 0 12px;color:#7c5cbf;font-size:13px;font-weight:700;text-transform:uppercase;letter-spacing:1px;">What you can do with Theralink</p>
                    <table cellpadding="0" cellspacing="0" width="100%">
                      <tr>
                        <td style="padding:6px 0;color:#4a4a6a;font-size:14px;line-height:1.5;">✅ &nbsp;Daily mood check-ins to track your wellbeing</td>
                      </tr>
                      <tr>
                        <td style="padding:6px 0;color:#4a4a6a;font-size:14px;line-height:1.5;">💬 &nbsp;Chat with Thera, your AI support companion</td>
                      </tr>
                      <tr>
                        <td style="padding:6px 0;color:#4a4a6a;font-size:14px;line-height:1.5;">📚 &nbsp;Explore guided tracks and coping skills</td>
                      </tr>
                      <tr>
                        <td style="padding:6px 0;color:#4a4a6a;font-size:14px;line-height:1.5;">🤝 &nbsp;Connect with a verified therapist</td>
                      </tr>
                    </table>
                  </td>
                </tr>
              </table>
              <p style="margin:0;color:#999999;font-size:13px;line-height:1.6;">
                If you have any questions, simply reply to this email — we're always happy to help.
              </p>
            </td>
          </tr>
          <!-- Footer -->
          <tr>
            <td style="background-color:#f4f1fb;padding:24px 48px;text-align:center;border-top:1px solid #e8e0f5;">
              <p style="margin:0 0 6px;color:#7c5cbf;font-size:13px;font-weight:600;">Theralink</p>
              <p style="margin:0;color:#aaaaaa;font-size:12px;line-height:1.6;">
                You're receiving this email because you just created a Theralink account.<br/>
                Your data is private and protected under UK GDPR.
              </p>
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
    console.error('Unexpected error:', err);
    return new Response(JSON.stringify({ error: 'Internal server error' }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
