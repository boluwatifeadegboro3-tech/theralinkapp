import { invokeAppEmail } from '../_shared/send-app-email.ts'
import { createClient } from 'npm:@supabase/supabase-js@2'

// Emails every in-app notification to its recipient, once.
// Kinds that already have their own dedicated email are skipped here so
// nobody gets the same news twice.
const DEDICATED = new Set([
  'client_connection_request',
  'session_request',
  'connection_accepted',
  'connection_declined',
  'client_message',
  'therapist_message',
  'therapist_invitation',
  // These already get their own detailed email, so the generic copy is skipped.
  'therapist_application',          // notify-admins-therapist-application (admins only)
  'self_reminder',                  // send-daily-reminder sends the detailed check-in email
  'discoverability_decision',       // send-credential-notification emails the decision
])

// Safety-critical kinds that must still email even when the recipient has
// turned off the generic "email me about everything" preference.
const ALWAYS_EMAIL = new Set(['risk_flag'])

const SITE = 'https://theralinkapp.me'

Deno.serve(async (req) => {
  const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || ''
  const cronSecret = Deno.env.get('CRON_SECRET')
  const auth = req.headers.get('Authorization') || ''
  // verify_jwt=true guarantees the signature; here we require the service role.
  let role: unknown = null
  try {
    const p = auth.replace(/^Bearer\s+/i, '').split('.')[1] || ''
    role = JSON.parse(atob(p.replaceAll('-', '+').replaceAll('_', '/').padEnd(Math.ceil(p.length / 4) * 4, '='))).role
  } catch { /* invalid */ }
  // The anon key is accepted too: this function takes no input and only
  // drains already-queued notifications to their own recipients, so the
  // database trigger and sweep can call it without a privileged secret.
  const anonKey = Deno.env.get('SUPABASE_ANON_KEY') || ''
  const ok = role === 'service_role' || (serviceKey && auth === `Bearer ${serviceKey}`) || (cronSecret && req.headers.get('x-cron-secret') === cronSecret) || role === 'anon' || (anonKey && req.headers.get('apikey') === anonKey)
  if (!ok) return new Response(JSON.stringify({ error: 'Forbidden' }), { status: 403 })
  const { data: adminCfg } = await createClient(Deno.env.get('SUPABASE_URL')!, serviceKey)
    .from('admin_settings').select('admin_email').eq('id', true).maybeSingle()
  const adminInbox: string | null = adminCfg?.admin_email ?? null

  const supabase = createClient(Deno.env.get('SUPABASE_URL')!, serviceKey)
  const { data: rows, error } = await supabase
    .from('notifications')
    .select('id, user_id, kind, title, body, route')
    .is('emailed_at', null)
    .order('created_at', { ascending: true })
    .limit(100)
  if (error) {
    console.error('query failed', error)
    return new Response(JSON.stringify({ error: 'Internal server error' }), { status: 500 })
  }

  let sent = 0, skipped = 0
  const mark = (id: string) => supabase.from('notifications').update({ emailed_at: new Date().toISOString() }).eq('id', id)

  for (const n of rows ?? []) {
    if (DEDICATED.has(n.kind)) { await mark(n.id); skipped++; continue }

    const [{ data: prof }, { data: prefs }] = await Promise.all([
      supabase.from('profiles').select('email').eq('id', n.user_id).maybeSingle(),
      supabase.from('notification_preferences').select('email_all_notifications').eq('user_id', n.user_id).maybeSingle(),
    ])
    if (!prof?.email || (prefs?.email_all_notifications === false && !ALWAYS_EMAIL.has(n.kind))) { await mark(n.id); skipped++; continue }

    const route = typeof n.route === 'string' && n.route.startsWith('/') ? n.route : '/dashboard'
    const { error: sendErr } = await invokeAppEmail({
      headers: { 'x-cron-secret': cronSecret ?? '' },
      body: n.kind === 'daily_quote'
        ? (() => {
            const m = String(n.body ?? '').match(/^"([\s\S]*)"\s*[—-]\s*(.*)$/)
            return {
              templateName: 'daily-moment',
              recipientEmail: prof.email,
              idempotencyKey: `daily-moment-${n.id}`,
              templateData: { quote: (m ? m[1] : String(n.body ?? '')).slice(0, 300), author: (m ? m[2] : '').slice(0, 80), url: `${SITE}/check-in`, settingsUrl: `${SITE}/settings` },
            }
          })()
        : {
            templateName: 'app-notification',
            recipientEmail: prof.email,
            idempotencyKey: `app-notification-${n.id}`,
            templateData: { title: String(n.title ?? '').slice(0, 140), body: String(n.body ?? '').slice(0, 500), url: `${SITE}${route}` },
          },
    })
    if (sendErr) {
      let detail = ''
      try { detail = await (sendErr as any).context?.text?.() } catch { /* ignore */ }
      console.error('send failed', n.id, sendErr.message, detail)
      continue
    }
    await mark(n.id)
    sent++
    // Admin events (applications, bug reports, errors, verifications,
    // feedback) also go to the shared admin inbox, once per event.
    if (adminInbox && adminInbox !== prof.email && n.kind.startsWith('admin_')) {
      // One notification row exists per admin, so key the inbox copy on the
      // event content (not the row id) to send it to the shared inbox once.
      const raw = `${n.kind}|${n.title ?? ''}|${n.body ?? ''}`
      const digest = Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(raw))))
        .map((b) => b.toString(16).padStart(2, '0')).join('').slice(0, 32)
      const key = `admin-cc-${digest}`
      await invokeAppEmail({
        headers: { 'x-cron-secret': cronSecret ?? '' },
        body: {
          templateName: 'app-notification',
          recipientEmail: adminInbox,
          idempotencyKey: key,
          templateData: { title: String(n.title ?? '').slice(0, 140), body: String(n.body ?? '').slice(0, 500), url: `${SITE}${route}` },
        },
      }).catch(() => {})
    }
  }

  return new Response(JSON.stringify({ sent, skipped, scanned: rows?.length ?? 0 }), { headers: { 'Content-Type': 'application/json' } })
})
