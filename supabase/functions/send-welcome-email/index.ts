import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { createClient } from 'npm:@supabase/supabase-js@2';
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

    const { data: profile } = await adminClient
      .from('profiles')
      .select('nickname, intent_role')
      .eq('id', userId)
      .maybeSingle();

    let requestedRole = 'client';
    try {
      const body = await req.clone().json();
      if (body?.role === 'therapist') requestedRole = 'therapist';
    } catch {
      requestedRole = (profile as any)?.intent_role === 'therapist' ? 'therapist' : 'client';
    }

    const role = requestedRole === 'therapist' || (profile as any)?.intent_role === 'therapist'
      ? 'therapist'
      : 'client';
    const url = role === 'therapist'
      ? 'https://theralinkapp.me/dashboard?as=client'
      : 'https://theralinkapp.me/dashboard';

    const { data: invokeData, error: invokeError } = await adminClient.functions.invoke(
      'send-transactional-email',
      {
        body: {
          templateName: 'welcome-email',
          recipientEmail: email,
          idempotencyKey: `welcome-email-${userId}-${role}`,
          templateData: {
            name: profile?.nickname ?? undefined,
            role,
            url,
          },
        },
      },
    );

    if (invokeError) {
      console.error('Queued welcome email failed', invokeError);
      return new Response(JSON.stringify({ error: 'Failed to queue welcome email' }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    return new Response(JSON.stringify({ success: true, queued: true, data: invokeData }), {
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
