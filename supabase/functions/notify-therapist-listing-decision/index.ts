import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors'
import { createClient } from 'npm:@supabase/supabase-js@2'
import { verifyJwt } from '../_shared/auth.ts'
import { invokeAppEmail } from '../_shared/send-app-email.ts'
import { checkRateLimit } from '../_shared/rate-limit.ts'

// Admin-only: emails a therapist that their public listing was approved or rejected.
// Recipient and name come from the database, never from the browser.
Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })
  const json = (b: unknown, s = 200) =>
    new Response(JSON.stringify(b), { status: s, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
  try {
    const { data: { user }, error: authErr } = await verifyJwt(req.headers.get('Authorization'))
    if (authErr || !user) return json({ error: 'Unauthorized' }, 401)

    const rl = await checkRateLimit(`notify-therapist-listing-decision:user:${user.id}`, 20, 3600)
    if (!rl.allowed) return json({ error: 'Too many requests' }, 429)

    const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!)
    const { data: isAdmin } = await admin.rpc('has_role', { _user_id: user.id, _role: 'admin' })
    if (!isAdmin) return json({ error: 'Forbidden' }, 403)

    const body = await req.json().catch(() => ({}))
    const therapistId = typeof body.therapistId === 'string' ? body.therapistId : ''
    const decision = body.decision === 'approved' ? 'approved' : body.decision === 'rejected' ? 'rejected' : null
    // The note is plain words only: no links, markup or hidden characters go out under Theralink's name.
    const reason = typeof body.reason === 'string'
      ? body.reason
          // eslint-disable-next-line no-control-regex
          .replace(/[\u0000-\u0008\u000B-\u001F\u007F\u200B-\u200F\u202A-\u202E\u2066-\u2069]/g, '')
          .replace(/[<>]/g, '')
          .replace(/\b(?:https?:\/\/|www\.)\S+/gi, '[link removed]')
          .slice(0, 600)
          .trim()
      : ''
    if (!/^[0-9a-f-]{36}$/i.test(therapistId) || !decision) return json({ error: 'Invalid input' }, 400)

    const { data: p } = await admin.from('profiles')
      .select('email, public_display_name, nickname').eq('id', therapistId).maybeSingle()
    if (!p?.email) return json({ error: 'Not found' }, 404)
    const therapistName = p.public_display_name || p.nickname || 'there'

    const { error } = await invokeAppEmail({
      body: decision === 'approved'
        ? {
            templateName: 'therapist-listing-approved',
            recipientEmail: p.email,
            idempotencyKey: `listing-approved-${therapistId}-${Date.now()}`,
            templateData: { therapistName, publicUrl: 'https://theralinkapp.me/find-support' },
          }
        : {
            templateName: 'therapist-listing-rejected',
            recipientEmail: p.email,
            idempotencyKey: `listing-rejected-${therapistId}-${Date.now()}`,
            templateData: { therapistName, reason, editUrl: 'https://theralinkapp.me/profile' },
          },
    })
    if (error) return json({ error: 'send_failed' }, 502)
    return json({ ok: true })
  } catch (e) {
    console.error('notify-therapist-listing-decision error', e)
    return json({ error: 'internal_error' }, 500)
  }
})
