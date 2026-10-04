// Emails a therapist when an already-connected client requests a session
// time (the internal session_requests flow — distinct from
// notify-therapist-session-request, which handles the public/marketplace
// "request a session with a therapist you're not yet connected to" flow).
import { invokeAppEmail } from '../_shared/send-app-email.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.45.0'
import { z } from 'https://esm.sh/zod@3.23.8'
import { verifyJwt } from '../_shared/auth.ts'
import { checkRateLimit, ipPrefixFromRequest } from '../_shared/rate-limit.ts'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}

const Body = z.object({ requestId: z.string().uuid() })

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })
  try {
    const { data: { user } } = await verifyJwt(req.headers.get('Authorization'))
    if (!user) return new Response(JSON.stringify({ error: 'unauthenticated' }), { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })

    const parsed = Body.safeParse(await req.json())
    if (!parsed.success) return new Response(JSON.stringify({ error: 'bad_request' }), { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })

    const ipPrefix = ipPrefixFromRequest(req)
    const rl = await checkRateLimit(`notify-tsr:user:${user.id}`, 20, 3600)
    const rlIp = await checkRateLimit(`notify-tsr:ip:${ipPrefix}`, 40, 3600)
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
      .select('id, proposed_time, client_note, requested_by, therapist_client_id')
      .eq('id', parsed.data.requestId)
      .single()
    if (!reqRow) return new Response(JSON.stringify({ error: 'not_found' }), { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
    if (reqRow.requested_by !== user.id) {
      return new Response(JSON.stringify({ error: 'forbidden' }), { status: 403, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
    }

    const { data: tc } = await admin
      .from('therapist_clients')
      .select('therapist_user_id')
      .eq('id', reqRow.therapist_client_id)
      .eq('client_user_id', user.id)
      .single()
    if (!tc) return new Response(JSON.stringify({ error: 'forbidden' }), { status: 403, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })

    const [{ data: therapist }, { data: client }] = await Promise.all([
      admin.from('profiles').select('email, nickname, public_display_name').eq('id', tc.therapist_user_id).single(),
      admin.from('profiles').select('nickname').eq('id', user.id).single(),
    ])
    if (!therapist?.email) return new Response(JSON.stringify({ error: 'therapist_missing' }), { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })

    const { data: prefs } = await admin
      .from('notification_preferences')
      .select('email_client_requests')
      .eq('user_id', tc.therapist_user_id)
      .maybeSingle()
    if (prefs && prefs.email_client_requests === false) {
      return new Response(JSON.stringify({ ok: true, emailSkipped: true }), { headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
    }

    const therapistName = therapist.public_display_name || therapist.nickname || 'there'
    const clientName = client?.nickname || 'Your client'
    const proposedTime = reqRow.proposed_time
      ? new Date(reqRow.proposed_time).toLocaleString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })
      : ''

    await invokeAppEmail({
      headers: { 'x-cron-secret': Deno.env.get('CRON_SECRET') ?? '' },
        body: {
        templateName: 'therapist-existing-client-session-request',
        recipientEmail: therapist.email,
        idempotencyKey: `sr-therapist-${reqRow.id}`,
        templateData: {
          therapistName,
          clientName,
          proposedTime,
          note: String(reqRow.client_note || '').replace(/<[^>]*>/g, ' ').replace(/https?:\/\/\S+/gi, '').replace(/\bwww\.\S+/gi, '').replace(/\s+/g, ' ').trim().slice(0, 300),
          openUrl: `https://theralinkapp.me/therapist?tab=requests`,
        },
      },
    })

    return new Response(JSON.stringify({ ok: true }), { headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
  } catch (e) {
    console.error('notify-therapist-of-session-request error', e)
    return new Response(JSON.stringify({ error: 'internal_error' }), { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
  }
})
