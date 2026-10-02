// Emails a client when a therapist accepts or declines their connection
// request (client_requests). The status update happens client-side
// (SessionRequestsCard.tsx); this only sends the notification, verified
// against the same request row.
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
  action: z.enum(['accepted', 'declined']),
})

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })
  try {
    const { data: { user } } = await verifyJwt(req.headers.get('Authorization'))
    if (!user) return new Response(JSON.stringify({ error: 'unauthenticated' }), { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })

    const parsed = Body.safeParse(await req.json())
    if (!parsed.success) return new Response(JSON.stringify({ error: 'bad_request' }), { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })

    const ipPrefix = ipPrefixFromRequest(req)
    const rl = await checkRateLimit(`notify-ccr:user:${user.id}`, 40, 3600)
    const rlIp = await checkRateLimit(`notify-ccr:ip:${ipPrefix}`, 80, 3600)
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
      .from('client_requests')
      .select('id, client_user_id, therapist_user_id')
      .eq('id', parsed.data.requestId)
      .single()
    if (!reqRow) return new Response(JSON.stringify({ error: 'not_found' }), { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
    if (reqRow.therapist_user_id !== user.id) {
      return new Response(JSON.stringify({ error: 'forbidden' }), { status: 403, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
    }

    const [{ data: client }, { data: therapist }] = await Promise.all([
      admin.from('profiles').select('email, nickname').eq('id', reqRow.client_user_id).single(),
      admin.from('profiles').select('nickname, public_display_name').eq('id', user.id).single(),
    ])
    if (!client?.email) return new Response(JSON.stringify({ error: 'client_missing' }), { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })

    const clientName = client.nickname || 'there'
    const therapistName = therapist?.public_display_name || therapist?.nickname || 'Your therapist'

    if (parsed.data.action === 'accepted') {
      await admin.functions.invoke('send-transactional-email', {
        headers: { 'x-cron-secret': Deno.env.get('CRON_SECRET') ?? '' },
        body: {
          templateName: 'client-connection-request-accepted',
          recipientEmail: client.email,
          idempotencyKey: `cr-accept-${reqRow.id}`,
          templateData: { clientName, therapistName, openUrl: 'https://theralinkapp.me/my-therapist' },
        },
      })
    } else {
      await admin.functions.invoke('send-transactional-email', {
        headers: { 'x-cron-secret': Deno.env.get('CRON_SECRET') ?? '' },
        body: {
          templateName: 'client-connection-request-declined',
          recipientEmail: client.email,
          idempotencyKey: `cr-decline-${reqRow.id}`,
          templateData: { clientName, therapistName },
        },
      })
    }

    return new Response(JSON.stringify({ ok: true }), { headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
  } catch (e) {
    console.error('notify-client-of-connection-response error', e)
    return new Response(JSON.stringify({ error: 'internal_error' }), { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
  }
})
