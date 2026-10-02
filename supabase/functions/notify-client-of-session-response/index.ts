// Emails a client when their therapist confirms or declines a session
// time they requested (the internal session_requests flow). The actual
// status update happens client-side (SessionRequestsCard.tsx, which
// already has RLS-permitted direct write access) — this function only
// sends the notification, verified against the same relationship.
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.45.0'
import { z } from 'https://esm.sh/zod@3.23.8'
import { verifyJwt } from '../_shared/auth.ts'
import { checkRateLimit, ipPrefixFromRequest } from '../_shared/rate-limit.ts'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}

const Body = z.object({
  requestId: z.string().uuid(),
  action: z.enum(['confirmed', 'declined']),
  note: z.string().max(500).optional(),
})

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })
  try {
    const { data: { user } } = await verifyJwt(req.headers.get('Authorization'))
    if (!user) return new Response(JSON.stringify({ error: 'unauthenticated' }), { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })

    const parsed = Body.safeParse(await req.json())
    if (!parsed.success) return new Response(JSON.stringify({ error: 'bad_request' }), { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })

    const ipPrefix = ipPrefixFromRequest(req)
    const rl = await checkRateLimit(`notify-csr:user:${user.id}`, 40, 3600)
    const rlIp = await checkRateLimit(`notify-csr:ip:${ipPrefix}`, 80, 3600)
    if (!rl.allowed || !rlIp.allowed) {
      return new Response(JSON.stringify({ error: 'rate_limited' }), {
        status: 429,
        headers: { ...corsHeaders, 'Content-Type': 'application/json', 'Retry-After': String(Math.max(rl.retryAfter, rlIp.retryAfter)) },
      })
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL')!
    const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    const admin = createClient(supabaseUrl, serviceKey)

    const { data: reqRow } = await admin
      .from('session_requests')
      .select('id, proposed_time, requested_by, therapist_client_id, status')
      .eq('id', parsed.data.requestId)
      .single()
    if (!reqRow) return new Response(JSON.stringify({ error: 'not_found' }), { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })

    const { data: tc } = await admin
      .from('therapist_clients')
      .select('therapist_user_id, client_user_id')
      .eq('id', reqRow.therapist_client_id)
      .eq('therapist_user_id', user.id)
      .single()
    if (!tc) return new Response(JSON.stringify({ error: 'forbidden' }), { status: 403, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })

    const [{ data: client }, { data: therapist }] = await Promise.all([
      admin.from('profiles').select('email, nickname').eq('id', tc.client_user_id).single(),
      admin.from('profiles').select('nickname', ).eq('id', user.id).single(),
    ])
    if (!client?.email) return new Response(JSON.stringify({ error: 'client_missing' }), { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })

    const clientName = client.nickname || 'there'
    const therapistName = therapist?.nickname || 'Your therapist'
    const proposedTime = reqRow.proposed_time
      ? new Date(reqRow.proposed_time).toLocaleString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })
      : ''

    if (parsed.data.action === 'confirmed') {
      await admin.functions.invoke('send-transactional-email', {
        headers: { 'x-cron-secret': Deno.env.get('CRON_SECRET') ?? '' },
        body: {
          templateName: 'client-existing-session-request-accepted',
          recipientEmail: client.email,
          idempotencyKey: `sr-accept-${reqRow.id}`,
          templateData: { clientName, therapistName, proposedTime, openUrl: 'https://theralinkapp.me/my-therapist' },
        },
      })
    } else {
      await admin.functions.invoke('send-transactional-email', {
        headers: { 'x-cron-secret': Deno.env.get('CRON_SECRET') ?? '' },
        body: {
          templateName: 'client-existing-session-request-declined',
          recipientEmail: client.email,
          idempotencyKey: `sr-decline-${reqRow.id}`,
          templateData: { clientName, therapistName, note: parsed.data.note || '', openUrl: 'https://theralinkapp.me/my-therapist' },
        },
      })
    }

    return new Response(JSON.stringify({ ok: true }), { headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
  } catch (e) {
    console.error('notify-client-of-session-response error', e)
    return new Response(JSON.stringify({ error: 'internal_error' }), { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
  }
})
