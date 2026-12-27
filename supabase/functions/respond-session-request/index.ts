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
  requestId: z.string().uuid(),
  action: z.enum(['accept', 'decline']),
  note: z.string().max(500).optional(),
})

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })
  try {
    const auth = req.headers.get('Authorization')
    if (!auth) return new Response(JSON.stringify({ error: 'unauthenticated' }), { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })

    const supabaseUrl = Deno.env.get('SUPABASE_URL')!
    const anonKey = Deno.env.get('SUPABASE_ANON_KEY')!
    const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!

    const userClient = createClient(supabaseUrl, anonKey, { global: { headers: { Authorization: auth } } })
    const { data: { user } } = await verifyJwt(req.headers.get('Authorization'))
    if (!user) return new Response(JSON.stringify({ error: 'unauthenticated' }), { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })

    const rl = await checkRateLimit(`respond-session-request:user:${user.id}`, 30, 3600)
    if (!rl.allowed) return new Response(JSON.stringify({ error: 'Too many requests' }), { status: 429, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })

    const parsed = Body.safeParse(await req.json())
    if (!parsed.success) return new Response(JSON.stringify({ error: 'bad_request' }), { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })

    const admin = createClient(supabaseUrl, serviceKey)
    // Plain text only in the email the requester receives: no markup or links.
    const note = String(parsed.data.note ?? '').replace(/<[^>]*>/g, ' ').replace(/https?:\/\/\S+/gi, '').replace(/\bwww\.\S+/gi, '').replace(/\s+/g, ' ').trim().slice(0, 300)
    const { data: reqRow } = await admin.from('public_session_requests').select('*').eq('id', parsed.data.requestId).single()
    if (!reqRow) return new Response(JSON.stringify({ error: 'not_found' }), { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
    if (reqRow.therapist_user_id !== user.id) return new Response(JSON.stringify({ error: 'forbidden' }), { status: 403, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
    if (reqRow.status !== 'new') return new Response(JSON.stringify({ error: 'already_responded' }), { status: 409, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })

    const { data: therapist } = await admin.from('profiles').select('public_display_name, nickname').eq('id', user.id).single()
    const therapistName = therapist?.public_display_name || therapist?.nickname || 'Your therapist'

    if (parsed.data.action === 'accept') {
      // Create invite token
      const { data: tok } = await admin.from('therapist_invite_tokens').insert({ therapist_user_id: user.id }).select('token').single()
      const connectUrl = tok ? `https://theralinkapp.me/invite/${tok.token}` : 'https://theralinkapp.me'

      await admin.from('public_session_requests').update({
        status: 'accepted', responded_at: new Date().toISOString(),
      }).eq('id', reqRow.id)

      await invokeAppEmail({
        headers: { 'x-cron-secret': Deno.env.get('CRON_SECRET') ?? '' },
        body: {
          templateName: 'client-session-request-accepted',
          recipientEmail: reqRow.requester_email,
          invitedBy: user.id,
          idempotencyKey: `psr-accept-${reqRow.id}`,
          templateData: { requesterName: reqRow.requester_name, therapistName, connectUrl },
        },
      })
    } else {
      await admin.from('public_session_requests').update({
        status: 'declined', responded_at: new Date().toISOString(), decline_reason: note || null,
      }).eq('id', reqRow.id)

      await invokeAppEmail({
        headers: { 'x-cron-secret': Deno.env.get('CRON_SECRET') ?? '' },
        body: {
          templateName: 'client-session-request-declined',
          recipientEmail: reqRow.requester_email,
          invitedBy: user.id,
          idempotencyKey: `psr-decline-${reqRow.id}`,
          templateData: { requesterName: reqRow.requester_name, therapistName, note },
        },
      })
    }

    return new Response(JSON.stringify({ ok: true }), { headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
  } catch (e) {
    console.error('respond-session-request error', e)
    return new Response(JSON.stringify({ error: 'Internal server error' }), { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
  }
})
