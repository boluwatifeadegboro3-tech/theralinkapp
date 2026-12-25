// "Pause all notifications" (therapist Quiet Mode). Importing this module wraps
// fetch so direct Resend emails and Web Push calls to someone who paused
// notifications are dropped (reported as delivered so callers don't retry).
// Emails sent through invokeAppEmail are checked there. In-app notifications
// are untouched, so everything still shows when the person opens Theralink.
// Any lookup failure delivers as normal: a pause must never lose mail by mistake.
import { createClient } from 'npm:@supabase/supabase-js@2'
import { readQuietMode, type QuietModeState } from './quiet-mode-rules.ts'

export { heldByQuietMode, type PauseExempt } from './quiet-mode-rules.ts'

const OFF: QuietModeState = { paused: false, safetyOverride: true }
const cache = new Map<string, { state: QuietModeState; at: number }>()
let deliverAlways = false

/** Call in a function whose emails are about the account itself (decisions, welcome, deletion). */
export function deliverDuringPause() { deliverAlways = true }

function db() {
  return createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!)
}

async function lookup(key: string, column: 'id' | 'email', value: string): Promise<QuietModeState> {
  const hit = cache.get(key)
  if (hit && Date.now() - hit.at < 60_000) return hit.state
  try {
    const { data, error } = await db().from('profiles').select('therapist_quiet_mode').eq(column, value).limit(1).maybeSingle()
    if (error) return OFF
    const state = readQuietMode(data?.therapist_quiet_mode)
    cache.set(key, { state, at: Date.now() })
    return state
  } catch (e) {
    console.error('quiet mode lookup failed', e)
    return OFF
  }
}

export function quietModeForUser(userId: string | null | undefined): Promise<QuietModeState> {
  return userId ? lookup(`id:${userId}`, 'id', userId) : Promise.resolve(OFF)
}

export function quietModeForEmail(email: string | null | undefined): Promise<QuietModeState> {
  const clean = String(email ?? '').trim().toLowerCase()
  return clean ? lookup(`email:${clean}`, 'email', clean) : Promise.resolve(OFF)
}

const g = globalThis as any
if (!g.__quietModeDelivery) {
  g.__quietModeDelivery = true
  const orig = globalThis.fetch.bind(globalThis)
  globalThis.fetch = (async (input: any, init?: RequestInit) => {
    if (deliverAlways) return orig(input, init)
    try {
      const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url
      if (url.startsWith('https://api.resend.com/emails') && typeof init?.body === 'string') {
        const body = JSON.parse(init.body)
        const list: string[] = (Array.isArray(body.to) ? body.to : [body.to]).filter(Boolean)
        const allowed: string[] = []
        for (const to of list) if (!(await quietModeForEmail(to)).paused) allowed.push(to)
        if (list.length && !allowed.length) {
          console.log('quiet mode: email held')
          return new Response(JSON.stringify({ id: 'quiet-mode-held' }), { status: 200, headers: { 'Content-Type': 'application/json' } })
        }
        if (allowed.length !== list.length) {
          body.to = allowed
          return orig(input, { ...init, body: JSON.stringify(body) })
        }
      } else if ((init?.method ?? 'GET').toUpperCase() === 'POST' && init?.headers && JSON.stringify(init.headers).toLowerCase().includes('vapid')) {
        const { data: sub } = await db().from('push_subscriptions').select('user_id').eq('endpoint', url).limit(1).maybeSingle()
        const state = sub?.user_id ? await quietModeForUser(sub.user_id) : OFF
        const safety = (g.__safetyPushEndpoints as Set<string> | undefined)?.has(url) && state.safetyOverride
        if (state.paused && !safety) {
          console.log('quiet mode: push held')
          return new Response(null, { status: 201 })
        }
      }
    } catch (e) {
      console.error('quiet mode guard error', e)
    }
    return orig(input, init)
  }) as typeof fetch
}
