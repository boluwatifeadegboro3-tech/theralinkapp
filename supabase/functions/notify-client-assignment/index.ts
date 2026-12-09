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

const Body = z.object({ assignmentIds: z.array(z.string().uuid()).min(1).max(50) })

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  })
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })
  try {
    const parsed = Body.safeParse(await req.json())
    if (!parsed.success) return json({ error: 'bad_request' }, 400)

    // Caller must be the therapist who owns the assignments.
    const authHeader = req.headers.get('Authorization') || ''
    const token = authHeader.replace('Bearer ', '')
    if (!token) return json({ error: 'unauthorized' }, 401)

    const supabaseUrl = Deno.env.get('SUPABASE_URL')!
    const admin = createClient(supabaseUrl, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!)

    const { data: userData } = await verifyJwt(token)
    const callerId = userData?.user?.id
    if (!callerId) return json({ error: 'unauthorized' }, 401)

    const rl = await checkRateLimit(`notify-client-assignment:user:${callerId}`, 40, 3600)
    if (!rl.allowed) return json({ error: 'Too many requests' }, 429)

    const { data: rows } = await admin
      .from('therapist_assignments')
      .select('id, therapist_id, client_id, title, instructions, due_date')
      .in('id', parsed.data.assignmentIds)
      .eq('therapist_id', callerId)

    if (!rows || rows.length === 0) return json({ ok: true, sent: 0 })

    const { data: therapist } = await admin
      .from('profiles')
      .select('public_display_name, nickname')
      .eq('id', callerId)
      .maybeSingle()
    const therapistName = therapist?.public_display_name || therapist?.nickname || 'Your therapist'

    let sent = 0
    for (const row of rows) {
      if (!row.client_id) continue
      const { data: client } = await admin
        .from('profiles')
        .select('email, nickname')
        .eq('id', row.client_id)
        .maybeSingle()
      if (!client?.email) continue

      await invokeAppEmail({
        headers: { 'x-cron-secret': Deno.env.get('CRON_SECRET') ?? '' },
        body: {
          templateName: 'client-new-assignment',
          recipientEmail: client.email,
          idempotencyKey: `assignment-${row.id}`,
          templateData: {
            clientName: client.nickname || '',
            therapistName,
            title: row.title || 'New assignment',
            instructions: '', // shown inside Theralink only, never emailed
            dueDate: row.due_date || '',
            openUrl: 'https://theralinkapp.me/my-therapist?tab=between',
          },
        },
      })

      await admin.from('message_notifications').insert({
        user_id: row.client_id,
        message_type: 'assignment',
        reference_id: row.id,
      })
      sent++
    }

    return json({ ok: true, sent })
  } catch (e) {
    console.error('notify-client-assignment failed', e)
    return json({ error: 'internal_error' }, 500)
  }
})
