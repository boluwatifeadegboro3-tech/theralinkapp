import { invokeAppEmail } from '../_shared/send-app-email.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.45.0'
import { z } from 'https://esm.sh/zod@3.23.8'
import { verifyJwt } from '../_shared/auth.ts'
import { checkRateLimit } from '../_shared/rate-limit.ts'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}

const Body = z.object({ requestId: z.string().uuid() })

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })

/** First name only. Nothing else about the client ever leaves in email. */
function firstNameOf(name: string | null | undefined): string {
  const trimmed = (name || '').trim()
  if (!trimmed) return 'Someone'
  return trimmed.split(/\s+/)[0]!
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })

  try {
    const authHeader = req.headers.get('Authorization') || ''
    const token = authHeader.replace(/^Bearer\s+/i, '')
    if (!token) return json({ error: 'unauthorized' }, 401)

    const parsed = Body.safeParse(await req.json())
    if (!parsed.success) return json({ error: 'bad_request' }, 400)

    const supabaseUrl = Deno.env.get('SUPABASE_URL')!
    const admin = createClient(supabaseUrl, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!)

    const { data: userData } = await verifyJwt(token)
    const caller = userData?.user
    if (!caller) return json({ error: 'unauthorized' }, 401)

    const rl = await checkRateLimit(`notify-therapist-client-request:user:${caller.id}`, 40, 3600)
    if (!rl.allowed) return json({ error: 'Too many requests' }, 429)

    const { data: request } = await admin
      .from('client_requests')
      .select('id, client_user_id, therapist_user_id, created_at, status')
      .eq('id', parsed.data.requestId)
      .maybeSingle()

    // Only the client who created the request can trigger its notification.
    if (!request || request.client_user_id !== caller.id) return json({ error: 'not_found' }, 404)
    if (request.status !== 'pending') return json({ ok: true, skipped: 'not_pending' })

    const [{ data: therapist }, { data: client }, { data: prefs }] = await Promise.all([
      admin.from('profiles').select('id, email, nickname, public_display_name, professional_title').eq('id', request.therapist_user_id).maybeSingle(),
      admin.from('profiles').select('nickname, public_display_name').eq('id', request.client_user_id).maybeSingle(),
      admin.from('notification_preferences').select('email_client_requests').eq('user_id', request.therapist_user_id).maybeSingle(),
    ])

    if (prefs && prefs.email_client_requests === false) return json({ ok: true, skipped: 'opted_out' })
    if (!therapist?.email) return json({ ok: true, skipped: 'no_email' })

    const therapistName = [therapist.professional_title, therapist.public_display_name || therapist.nickname]
      .filter(Boolean)
      .join(' ') || 'there'

    const { error: sendError } = await invokeAppEmail({
      headers: { 'x-cron-secret': Deno.env.get('CRON_SECRET') ?? '' },
        body: {
        templateName: 'therapist-new-connection-request',
        recipientEmail: therapist.email,
        idempotencyKey: `connection-request-${request.id}`,
        templateData: {
          therapistName,
          clientName: firstNameOf(client?.public_display_name || client?.nickname),
          openUrl: 'https://theralinkapp.me/therapist?view=requests',
        },
      },
    })
    if (sendError) {
      console.error('notify-therapist-client-request send failed', sendError)
      return json({ error: 'send_failed' }, 502)
    }

    return json({ ok: true })
  } catch (e) {
    console.error('notify-therapist-client-request error', e)
    return json({ error: 'internal_error' }, 500)
  }
})
