import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors'
import { createClient } from 'npm:@supabase/supabase-js@2'
import { verifyJwt } from '../_shared/auth.ts'
import { invokeAppEmail } from '../_shared/send-app-email.ts'
import { checkRateLimit } from '../_shared/rate-limit.ts'

const SUPABASE_URL = Deno.env.get('SUPABASE_URL')!
const SERVICE_ROLE = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })

  try {
    const nudgeToken = req.headers.get('x-nudge-admin-token') || ''
    const envToken = Deno.env.get('NUDGE_ADMIN_TOKEN') || ''
    const isTokenOk = !!envToken && nudgeToken === envToken

    const admin = createClient(SUPABASE_URL, SERVICE_ROLE)

    let callerEmail: string | null = null
    if (!isTokenOk) {
      const { data: { user }, error: authErr } = await verifyJwt(req.headers.get('Authorization'))
      if (authErr || !user) {
        return json({ error: 'Unauthorized' }, 401)
      }
      const { data: isAdmin } = await admin.rpc('has_role', { _user_id: user.id, _role: 'admin' })
      if (!isAdmin) return json({ error: 'Forbidden' }, 403)
      callerEmail = user.email ?? null

      const rl = await checkRateLimit(`send-therapist-profile-nudge:user:${user.id}`, 10, 3600)
      if (!rl.allowed) return json({ error: 'Too many requests' }, 429)
    }

    const body = await req.json().catch(() => ({}))
    const mode = body.mode === 'batch' ? 'batch' : 'test'
    const today = new Date().toISOString().slice(0, 10).replace(/-/g, '')

    const send = async (recipientEmail: string, firstName: string | null, userId: string) => {
      const idempotencyKey = `therapist-profile-nudge-${userId}-${today}`
      const { data, error } = await invokeAppEmail({
        body: {
          templateName: 'therapist-discoverability-nudge',
          recipientEmail,
          idempotencyKey,
          templateData: { therapistFirstName: firstName ?? undefined },
        },
      })
      const text = error ? error.message : JSON.stringify(data)
      return { recipientEmail, ok: !error, status: error ? 500 : 200, body: text.slice(0, 300) }
    }

    if (mode === 'test') {
      // The recipient is server-owned: a test send always goes to the caller's
      // own verified address (or the founder mailbox for token-authenticated
      // internal runs). A caller-supplied address is never honoured.
      const to = callerEmail ?? 'boluwatifeadegboro3@gmail.com'
      const result = await send(to, 'Sam', `test-${Date.now()}`)
      return json({ mode, result })
    }

    // batch: therapists missing bio
    const { data: roleRows, error: roleErr } = await admin
      .from('user_roles')
      .select('user_id')
      .eq('role', 'therapist')
    if (roleErr) return json({ error: roleErr.message }, 500)

    const userIds = Array.from(new Set((roleRows ?? []).map((r: any) => r.user_id)))
    if (userIds.length === 0) return json({ mode, sent: 0, results: [] })

    const { data: profiles, error: profErr } = await admin
      .from('profiles')
      .select('id, email, nickname, therapist_bio')
      .in('id', userIds)
    if (profErr) return json({ error: profErr.message }, 500)

    const targets = (profiles ?? []).filter((p: any) =>
      p.email && (!p.therapist_bio || String(p.therapist_bio).trim() === '')
    )

    const results = []
    for (const p of targets as any[]) {
      const first = p.nickname ? String(p.nickname).split(' ')[0] : null
      results.push(await send(p.email, first, p.id))
    }
    return json({ mode, sent: results.filter(r => r.ok).length, total: results.length, results })
  } catch (e) {
    return json({ error: (e as Error).message }, 500)
  }
})

function json(payload: unknown, status = 200) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  })
}
