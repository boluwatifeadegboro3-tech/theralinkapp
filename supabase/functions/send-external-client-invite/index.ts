import { invokeAppEmail } from '../_shared/send-app-email.ts'

import { verifyJwt } from "../_shared/auth.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.45.0'
import { z } from 'https://esm.sh/zod@3.23.8'
import { checkRateLimit } from '../_shared/rate-limit.ts'
import { checkInviteRecipient, senderHasConfirmedEmail } from '../_shared/invite-guard.ts'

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

    const forbidden = (error: string, status = 403) =>
      new Response(JSON.stringify({ error }), {
        status,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })

    // Only verified therapists (role granted server-side) with a confirmed
    // email address can send invitations to their external clients.
    const [{ data: therapistRole }, { data: adminRole }] = await Promise.all([
      admin.from('user_roles').select('role').eq('user_id', user.id).eq('role', 'therapist').maybeSingle(),
      admin.from('user_roles').select('role').eq('user_id', user.id).eq('role', 'admin').maybeSingle(),
    ])
    if (!therapistRole && !adminRole) return forbidden('forbidden')
    if (!(await senderHasConfirmedEmail(admin, user.id))) return forbidden('email_not_confirmed')

    // Outbound cap per therapist per rolling day.
    const dailyRl = await checkRateLimit(`send-external-client-invite:daily:${user.id}`, 10, 86400)
    if (!dailyRl.allowed) return forbidden('daily_invite_limit_reached', 429)

    // Verify the external client belongs to this therapist
    const { data: extClient, error: extErr } = await admin
      .from('external_clients')
      .select('id, display_name, email, therapist_user_id, invite_sent_at')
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

    const recipientEmail = String(extClient.email).trim().toLowerCase()
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(recipientEmail) || recipientEmail.length > 254) {
      return forbidden('invalid_email', 400)
    }
    if (recipientEmail === (user.email ?? '').toLowerCase()) return forbidden('cannot_invite_self', 400)

    // One invitation per external client per day.
    if (extClient.invite_sent_at &&
        Date.now() - new Date(extClient.invite_sent_at as string).getTime() < 24 * 60 * 60 * 1000) {
      return forbidden('recently_invited', 429)
    }

    // Per-recipient cap across every sender, plus the suppression list.
    const recipientBlock = await checkInviteRecipient(admin, recipientEmail)
    if (recipientBlock) return forbidden(recipientBlock, recipientBlock === 'recipient_limit' ? 429 : 400)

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
          recipientEmail,
          invitedBy: user.id,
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
