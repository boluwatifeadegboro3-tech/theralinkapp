// Optional testing safeguard (off by default): set ADMIN_ONLY_DELIVERY=on to send app emails and phone alerts to admins only.
// Importing this module wraps fetch so Resend emails and Web Push calls to
// non-admin recipients are dropped (logged, reported as delivered so callers
// don't retry). Sign-in/sign-up auth emails are not affected.
// Default: everyone receives emails and alerts.
import { createClient } from 'npm:@supabase/supabase-js@2'
// Every sender imports this file, so the notification pause rides along with it.
import './quiet-mode.ts'

const ENABLED = (Deno.env.get('ADMIN_ONLY_DELIVERY') ?? 'off').toLowerCase() !== 'off'
const FALLBACK_ADMIN = 'info@theralinkapp.me'
let cache: { emails: Set<string>; ids: Set<string>; at: number } | null = null

function db() {
  return createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!)
}

export async function adminRecipients() {
  if (cache && Date.now() - cache.at < 60_000) return cache
  const emails = new Set<string>([FALLBACK_ADMIN])
  const ids = new Set<string>()
  try {
    const s = db()
    const { data: cfg } = await s.from('admin_settings').select('admin_email').eq('id', true).maybeSingle()
    if (cfg?.admin_email) emails.add(String(cfg.admin_email).toLowerCase())
    const { data: roles } = await s.from('user_roles').select('user_id').eq('role', 'admin')
    for (const r of roles ?? []) ids.add(r.user_id)
    if (ids.size) {
      const { data: profs } = await s.from('profiles').select('email').in('id', [...ids])
      for (const p of profs ?? []) if (p.email) emails.add(String(p.email).toLowerCase())
    }
  } catch (e) { console.error('admin lookup failed', e) }
  cache = { emails, ids, at: Date.now() }
  return cache
}

export async function isAdminEmail(email: string) {
  if (!ENABLED) return true
  return (await adminRecipients()).emails.has(email.trim().toLowerCase())
}

const fake = () => new Response(JSON.stringify({ id: 'admin-only-suppressed' }), {
  status: 200, headers: { 'Content-Type': 'application/json' },
})

const g = globalThis as any
if (ENABLED && !g.__adminOnlyDelivery) {
  g.__adminOnlyDelivery = true
  const orig = globalThis.fetch.bind(globalThis)
  globalThis.fetch = (async (input: any, init?: RequestInit) => {
    const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url
    try {
      if (url.startsWith('https://api.resend.com/emails') && typeof init?.body === 'string') {
        const body = JSON.parse(init.body)
        const list: string[] = (Array.isArray(body.to) ? body.to : [body.to]).filter(Boolean)
        const allowed = []
        for (const t of list) if (await isAdminEmail(t)) allowed.push(t)
        if (!allowed.length) { console.log('admin-only: email suppressed'); return fake() }
        body.to = allowed; delete body.cc; delete body.bcc
        return orig(input, { ...init, body: JSON.stringify(body) })
      }
      const method = (init?.method ?? 'GET').toUpperCase()
      if (method === 'POST' && init?.headers && JSON.stringify(init.headers).toLowerCase().includes('vapid')) {
        const { data: sub } = await db().from('push_subscriptions').select('user_id').eq('endpoint', url).maybeSingle()
        const { ids } = await adminRecipients()
        if (!sub || !ids.has(sub.user_id)) { console.log('admin-only: push suppressed'); return new Response(null, { status: 201 }) }
      }
    } catch (e) { console.error('admin-only guard error', e); return fake() }
    return orig(input, init)
  }) as typeof fetch
}
