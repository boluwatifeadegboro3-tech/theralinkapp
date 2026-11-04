import { invokeAppEmail } from '../_shared/send-app-email.ts'

import { verifyJwt } from "../_shared/auth.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.45.0'
import { z } from 'https://esm.sh/zod@3.23.8'
import { checkRateLimit } from '../_shared/rate-limit.ts'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}

const Body = z.object({
  externalClientId: z.string().uuid(),
})

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })
  try {
    const auth = req.headers.get('Authorization')
    if (!auth) {
      return new Response(JSON.stringify({ error: 'unauthenticated' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL')!
    const anonKey = Deno.env.get('SUPABASE_ANON_KEY')!
    const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!

    const userClient = createClient(supabaseUrl, anonKey, {
      global: { headers: { Authorization: auth } },
    })
    const { data: { user } } = await verifyJwt(req.headers.get('Authorization'))
    if (!user) {
      return new Response(JSON.stringify({ error: 'unauthenticated' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    const rl = await checkRateLimit(`send-external-client-invite:user:${user.id}`, 20, 3600)
    if (!rl.allowed) {
      return new Response(JSON.stringify({ error: 'Too many requests' }), {
        status: 429,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    const parsed = Body.safeParse(await req.json())
    if (!parsed.success) {
      return new Response(JSON.stringify({ error: 'bad_request' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    const admin = createClient(supabaseUrl, serviceKey)

    // Verify the external client belongs to this therapist
    const { data: extClient, error: extErr } = await admin
      .from('external_clients')
      .select('id, display_name, email, therapist_user_id')
      .eq('id', parsed.data.externalClientId)
      .single()

    if (extErr || !extClient) {
      return new Response(JSON.stringify({ error: 'not_found' }), {
        status: 404,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }
    if (extClient.therapist_user_id !== user.id) {
      return new Response(JSON.stringify({ error: 'forbidden' }), {
        status: 403,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }
    if (!extClient.email) {
      return new Response(JSON.stringify({ error: 'no_email' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    // Therapist display name
    const { data: therapist } = await admin
      .from('profiles')
      .select('public_display_name, nickname')
      .eq('id', user.id)
      .single()
    const therapistName =
      therapist?.public_display_name || therapist?.nickname || 'Your therapist'

    // Create single-use invite token (7-day expiry handled by default)
    const { data: tok, error: tokErr } = await admin
      .from('therapist_invite_tokens')
      .insert({ therapist_user_id: user.id })
      .select('token')
      .single()
    if (tokErr || !tok) {
      console.error('token insert error', tokErr)
      return new Response(JSON.stringify({ error: 'token_failed' }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    const connectUrl = `https://theralinkapp.me/invite/${tok.token}`

    const { error: emailErr } = await invokeAppEmail({
        headers: { 'x-cron-secret': Deno.env.get('CRON_SECRET') ?? '' },
        body: {
          templateName: 'external-client-invite',
          recipientEmail: extClient.email,
          idempotencyKey: `ext-invite-${extClient.id}-${tok.token.slice(0, 8)}`,
          templateData: {
            therapistName,
            clientName: extClient.display_name || '',
            connectUrl,
          },
        },
      },
    )
    if (emailErr) {
      console.error('email send error', emailErr)
      return new Response(JSON.stringify({ error: 'email_failed' }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    await admin
      .from('external_clients')
      .update({ invite_sent_at: new Date().toISOString() })
      .eq('id', extClient.id)

    return new Response(
      JSON.stringify({ ok: true, connectUrl }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
    )
  } catch (e) {
    console.error('send-external-client-invite error', e)
    return new Response(JSON.stringify({ error: 'internal_error' }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }
})
