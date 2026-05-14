import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.45.0'
import { z } from 'https://esm.sh/zod@3.23.8'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}

const Body = z.object({ requestId: z.string().uuid() })

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })
  try {
    const parsed = Body.safeParse(await req.json())
    if (!parsed.success) return new Response(JSON.stringify({ error: 'bad_request' }), { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })

    const supabaseUrl = Deno.env.get('SUPABASE_URL')!
    const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    const admin = createClient(supabaseUrl, serviceKey)

    const { data: reqRow } = await admin.from('public_session_requests').select('*').eq('id', parsed.data.requestId).single()
    if (!reqRow) return new Response(JSON.stringify({ error: 'not_found' }), { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })

    const { data: therapist } = await admin.from('profiles').select('id, email, nickname, public_display_name').eq('id', reqRow.therapist_user_id).single()
    if (!therapist?.email) return new Response(JSON.stringify({ error: 'therapist_missing' }), { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })

    const { data: settings } = await admin.from('admin_settings').select('cc_admin_on_session_requests, admin_email').eq('id', true).single()
    const cc = settings?.cc_admin_on_session_requests ? settings.admin_email : null

    // In-app notification
    await admin.from('message_notifications').insert({ user_id: therapist.id, message_type: 'public_session_request', reference_id: reqRow.id })

    const therapistName = therapist.public_display_name || therapist.nickname || 'there'
    const openUrl = `https://theralinkapp.me/therapist?tab=requests&request=${reqRow.id}`

    await admin.functions.invoke('send-transactional-email', {
      body: {
        templateName: 'therapist-new-session-request',
        recipientEmail: therapist.email,
        idempotencyKey: `psr-therapist-${reqRow.id}`,
        templateData: {
          therapistName,
          requesterName: reqRow.requester_name,
          requesterEmail: reqRow.requester_email,
          context: reqRow.context || '',
          preferredTimes: reqRow.preferred_times || '',
          openUrl,
        },
      },
    })

    if (cc) {
      await admin.functions.invoke('send-transactional-email', {
        body: {
          templateName: 'therapist-new-session-request',
          recipientEmail: cc,
          idempotencyKey: `psr-admin-${reqRow.id}`,
          templateData: {
            therapistName: `${therapistName} (CC: admin visibility)`,
            requesterName: reqRow.requester_name,
            requesterEmail: reqRow.requester_email,
            context: reqRow.context || '',
            preferredTimes: reqRow.preferred_times || '',
            openUrl,
          },
        },
      })
    }

    return new Response(JSON.stringify({ ok: true }), { headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
  } catch (e) {
    console.error('notify-therapist-session-request error', e)
    return new Response(JSON.stringify({ error: String((e as Error).message ?? e) }), { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
  }
})
