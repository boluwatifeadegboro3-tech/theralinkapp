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

  const cronSecret = Deno.env.get('CRON_SECRET');
  const provided = req.headers.get('x-cron-secret');
  const authHeader = req.headers.get('Authorization') || '';
  const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '';
  const isCron = cronSecret && provided === cronSecret;
  const isService = serviceKey && authHeader === `Bearer ${serviceKey}`;
  if (!isCron && !isService) {
    return new Response(JSON.stringify({ error: 'Forbidden' }), {
      status: 403,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }

  const supabaseUrl = Deno.env.get('SUPABASE_URL')!
  const supabase = createClient(supabaseUrl, serviceKey)

  // Find unread messages older than 1 hour, not yet emailed
  const { data: messages, error } = await supabase
    .from('therapist_client_messages')
    .select(
      'id, content, sender_id, created_at, therapist_client_id, therapist_clients!inner(therapist_user_id, client_user_id)'
    )
    .is('read_at', null)
    .is('unread_email_sent_at', null)
    .lt('created_at', new Date(Date.now() - 10 * 60 * 1000).toISOString())
    .limit(100)

  if (error) {
    console.error('Query failed', error)
    return new Response(JSON.stringify({ error: "Internal server error" }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }

  let sent = 0
  let skipped = 0

  for (const msg of messages ?? []) {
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
        .eq('id', msg.id)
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
        .eq('id', msg.id)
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
        .eq('id', msg.id)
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
          headers: { 'x-cron-secret': Deno.env.get('CRON_SECRET') ?? '' },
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
        .eq('id', msg.id)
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
