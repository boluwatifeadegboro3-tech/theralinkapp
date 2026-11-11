// Therapist-initiated "Flag a concern" write path.
//
// This is a fully separate, additive write into risk_flags alongside the
// existing automated crisis-detection writers (flag_checkin_risk,
// flag_client_message_risk) — it does not call, import, or alter any of
// that detection logic (src/lib/riskDetection.ts,
// supabase/functions/_shared/risk-keywords.ts). It exists so a therapist
// can record their own clinical judgment about a client, something no
// existing write path allowed (every risk_flags row previously originated
// from system-side keyword scanning or the admin console).
//
// Privileged-write pattern: the client has no RLS INSERT policy on
// risk_flags (same situation cancel-session found on session_requests), so
// this uses the service-role client with an explicit application-level
// ownership check instead — a therapist may only flag a client they have
// an ACTIVE therapist_clients relationship with, the same condition
// get_client_risk_flags_for_therapist / get_client_checkins_for_therapist
// already enforce for reads.
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.45.0'
import { z } from 'https://esm.sh/zod@3.23.8'
import { verifyJwt } from '../_shared/auth.ts'
import { checkRateLimit, ipPrefixFromRequest } from '../_shared/rate-limit.ts'
import {
  normalizeConcernNote,
  therapistOwnsActiveClient,
  buildTherapistConcernFlagInsert,
} from '../_shared/flagConcern.ts'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}

const json = (body: Record<string, unknown>, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })

const Body = z.object({
  client_user_id: z.string().uuid(),
  note: z.string().min(1).max(1000),
})

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })
  if (req.method !== 'POST') return json({ error: 'method_not_allowed' }, 405)

  try {
    const { data: { user } } = await verifyJwt(req.headers.get('Authorization'))
    if (!user) return json({ error: 'unauthenticated' }, 401)

    const parsed = Body.safeParse(await req.json().catch(() => null))
    if (!parsed.success) return json({ error: 'bad_request' }, 400)

    const note = normalizeConcernNote(parsed.data.note)
    if (!note) return json({ error: 'note_required' }, 400)

    const ipPrefix = ipPrefixFromRequest(req)
    const rl = await checkRateLimit(`flag-client-concern:user:${user.id}`, 20, 3600)
    const rlIp = await checkRateLimit(`flag-client-concern:ip:${ipPrefix}`, 40, 3600)
    if (!rl.allowed || !rlIp.allowed) {
      return json({ error: 'rate_limited' }, 429)
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL')!
    const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    const admin = createClient(supabaseUrl, serviceKey)

    // The therapist may only flag a client they actually, currently have —
    // never an arbitrary user id passed from the client.
    const owns = await therapistOwnsActiveClient(admin, user.id, parsed.data.client_user_id)
    if (!owns) return json({ error: 'forbidden' }, 403)

    const insert = buildTherapistConcernFlagInsert(parsed.data.client_user_id, note)
    const { data, error } = await admin
      .from('risk_flags')
      .insert(insert)
      .select('id')
      .single()

    if (error) {
      console.error('flag-client-concern insert error', error)
      return json({ error: 'insert_failed' }, 500)
    }

    return json({ ok: true, id: data?.id ?? null })
  } catch (e) {
    console.error('flag-client-concern error', e)
    return json({ error: 'internal_error' }, 500)
  }
})
