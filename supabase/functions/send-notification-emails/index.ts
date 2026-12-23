import { invokeAppEmail } from '../_shared/send-app-email.ts'
import { isTrustedScheduler } from "../_shared/scheduler.ts";
import { createClient } from 'npm:@supabase/supabase-js@2'

// Emails every in-app notification to its recipient, once.
// Kinds that already have their own dedicated email are skipped here so
// nobody gets the same news twice.
const DEDICATED = new Set([
  'client_connection_request',
  'session_request',
  'client_message',
  'therapist_message',
  'therapist_invitation',
  // These already get their own detailed email, so the generic copy is skipped.
  'therapist_application',          // notify-admins-therapist-application (admins only)
  'self_reminder',                  // send-daily-reminder sends the detailed check-in email
  'discoverability_decision',       // send-credential-notification emails the decision
  'therapist_shared',               // notify-client-assignment emails the assignment
])

// Safety-critical kinds that must still email even when the recipient has
// turned off the generic "email me about everything" preference.
// Request outcomes are expected answers, so they always reach the person too.
const ALWAYS_EMAIL = new Set([
  'risk_flag',
  'connection_accepted',
  'connection_declined',
  'session_request_accepted',
  'session_request_declined',
  // Money: a therapist is always told about a payment, a client about a refund.
  'payment_received',
  'payment_refunded',
])

const MONEY = new Set(['payment_received', 'payment_refunded'])

const SITE = 'https://theralinkapp.me'

Deno.serve(async (req) => {
  const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || ''
  const cronSecret = Deno.env.get('CRON_SECRET')
  const ok = await isTrustedScheduler(req)
  if (!ok) return new Response(JSON.stringify({ error: 'Forbidden' }), { status: 403 })
  const { data: adminCfg } = await createClient(Deno.env.get('SUPABASE_URL')!, serviceKey)
    .from('admin_settings').select('admin_email').eq('id', true).maybeSingle()
  const adminInbox: string | null = adminCfg?.admin_email ?? null

  const supabase = createClient(Deno.env.get('SUPABASE_URL')!, serviceKey)
  const { data: rows, error } = await supabase
    .from('notifications')
    .select('id, user_id, kind, title, body, route, created_at')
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
              templateData: { date: n.created_at, quote: (m ? m[1] : String(n.body ?? '')).slice(0, 300), author: (m ? m[2] : '').slice(0, 80), url: `${SITE}/check-in`, settingsUrl: `${SITE}/settings` },
            }
          })()
        : {
            templateName: 'app-notification',
            recipientEmail: prof.email,
            idempotencyKey: `app-notification-${n.id}`,
            // A paused therapist still gets safety flags (unless they turned that off) and money news.
            pauseExempt: n.kind === 'risk_flag' ? 'safety' as const : MONEY.has(n.kind) ? 'always' as const : undefined,
            templateData: { title: String(n.title ?? '').slice(0, 140), body: String(n.body ?? '').slice(0, 500), url: `${SITE}${route}` },
          },
    })
    if (sendErr) {
      let detail = ''
      try { detail = await (sendErr as any).context?.text?.() } catch { /* ignore */ }
      console.error('send failed', n.id, sendErr.message, detail)
      // Stop retrying sends the email service has permanently refused
      // (same key already failed) or that are over a day old.
      const permanent = /\b409\b|already failed/i.test(`${sendErr.message} ${detail}`)
      const stale = n.created_at && Date.now() - new Date(n.created_at).getTime() > 24 * 3600_000
      if (permanent || stale) await mark(n.id)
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
