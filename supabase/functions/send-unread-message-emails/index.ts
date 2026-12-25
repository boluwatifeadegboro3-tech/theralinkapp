import { isTrustedScheduler } from '../_shared/scheduler.ts';
import { invokeAppEmail } from '../_shared/send-app-email.ts'
import { createClient } from 'npm:@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, content-type',
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders })
  }

  // Only our own scheduler or server may run this.
  if (!(await isTrustedScheduler(req))) {
    return new Response(JSON.stringify({ error: 'Forbidden' }), {
      status: 403,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }

  const supabaseUrl = Deno.env.get('SUPABASE_URL')!
  const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
  const supabase = createClient(supabaseUrl, serviceKey)

  // Unread for over an hour, and not yet emailed. Anything older than two
  // days is left alone: an email that late would only confuse.
  const { data: messages, error } = await supabase
    .from('therapist_client_messages')
    .select(
      'id, content, sender_id, created_at, therapist_client_id, therapist_clients!inner(therapist_user_id, client_user_id)'
    )
    .is('read_at', null)
    .is('unread_email_sent_at', null)
    .eq('is_demo', false)
    .lt('created_at', new Date(Date.now() - 60 * 60 * 1000).toISOString())
    .gt('created_at', new Date(Date.now() - 48 * 60 * 60 * 1000).toISOString())
    .order('created_at', { ascending: true })
    .limit(200)

  if (error) {
    console.error('Query failed', error)
    return new Response(JSON.stringify({ error: "Internal server error" }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }

  let sent = 0
  let skipped = 0

  // One email per conversation, however many messages are waiting in it.
  const waiting = new Map<string, any[]>()
  for (const m of messages ?? []) {
    const key = `${m.therapist_client_id}:${m.sender_id}`
    waiting.set(key, [...(waiting.get(key) ?? []), m])
  }

  for (const group of waiting.values()) {
    const msg = group[0]
    const ids = group.map((m) => m.id)
    const tc: any = msg.therapist_clients
    const senderId = msg.sender_id
    // Recipient is the other party
    const recipientId =
      senderId === tc.therapist_user_id ? tc.client_user_id : tc.therapist_user_id

    if (!recipientId) {
      // External client, no auth user. skip
      await supabase
        .from('therapist_client_messages')
        .update({ unread_email_sent_at: new Date().toISOString() })
        .in('id', ids)
      skipped++
      continue
    }

    // Fetch recipient + sender profiles
    const { data: profiles } = await supabase
      .from('profiles')
      .select('id, email, nickname')
      .in('id', [recipientId, senderId])

    const recipient = profiles?.find((p) => p.id === recipientId)
    const sender = profiles?.find((p) => p.id === senderId)

    if (!recipient?.email) {
      await supabase
        .from('therapist_client_messages')
        .update({ unread_email_sent_at: new Date().toISOString() })
        .in('id', ids)
      skipped++
      continue
    }

    // Respect the recipient's email preference. Therapists have a
    // "New client messages" switch; default is on.
    const { data: prefs } = await supabase
      .from('notification_preferences')
      .select('email_client_messages')
      .eq('user_id', recipientId)
      .maybeSingle()
    if (prefs && prefs.email_client_messages === false) {
      await supabase
        .from('therapist_client_messages')
        .update({ unread_email_sent_at: new Date().toISOString() })
        .in('id', ids)
      skipped++
      continue
    }

    // Determine recipient role to pick the correct landing route
    const isRecipientTherapist = recipientId === tc.therapist_user_id
    // Open the exact conversation, not just the app.
    const url = isRecipientTherapist
      ? `https://theralinkapp.me/therapist?chat=${encodeURIComponent(msg.therapist_client_id)}`
      : `https://theralinkapp.me/my-therapist?connection=${encodeURIComponent(msg.therapist_client_id)}&chat=1`

    try {
      const { error: invokeError } = await invokeAppEmail({
        body: {
            templateName: 'unread-message-notification',
            recipientEmail: recipient.email,
            idempotencyKey: `unread-msg-${msg.id}`,
            templateData: {
              senderName: sender?.nickname ?? 'Someone',
              url,
            },
          },
        }
      )

      if (invokeError) {
        console.error('Send failed', { id: msg.id, err: invokeError.message })
        continue
      }

      await supabase
        .from('therapist_client_messages')
        .update({ unread_email_sent_at: new Date().toISOString() })
        .in('id', ids)
      sent++
    } catch (e) {
      console.error('Send threw', e)
    }
  }

  return new Response(JSON.stringify({ sent, skipped, scanned: messages?.length ?? 0 }), {
    status: 200,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  })
})
