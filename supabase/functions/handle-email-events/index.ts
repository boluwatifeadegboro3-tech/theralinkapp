import { createClient } from 'npm:@supabase/supabase-js@2'
import { createEmailWebhookHandler } from 'npm:@lovable.dev/email-js@0.3.1'

// Records delivery outcomes in the app's kept email history tables.
// Notification-only: Lovable enforces suppression at send time.
const supabase = createClient(
  Deno.env.get('SUPABASE_URL')!,
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
)

type Reason = 'bounce' | 'complaint' | 'unsubscribe'

const STATUS: Record<Reason, string> = { bounce: 'bounced', complaint: 'complained', unsubscribe: 'suppressed' }
const MESSAGE: Record<Reason, string> = {
  bounce: 'Permanent bounce. email address is invalid or rejected',
  complaint: 'Spam complaint. recipient marked email as spam',
  unsubscribe: 'Recipient unsubscribed',
}

async function record(event: { event_id: string; data: { recipient: string } }, reason: Reason) {
  const email = event.data.recipient.toLowerCase()
  const { error: suppressError } = await supabase
    .from('suppressed_emails')
    .upsert({ email, reason, metadata: null }, { onConflict: 'email' })
  if (suppressError) {
    console.error('suppressed_emails upsert failed', { code: suppressError.code, message: suppressError.message, event_id: event.event_id })
    throw new Error('Failed to write suppression')
  }
  const { error: logError } = await supabase.from('email_send_log').insert({
    message_id: null,
    template_name: 'system',
    recipient_email: email,
    status: STATUS[reason],
    error_message: MESSAGE[reason],
    metadata: null,
  })
  if (logError) {
    console.error('email_send_log insert failed', { code: logError.code, message: logError.message, event_id: event.event_id })
    throw new Error('Failed to write send log')
  }
}

const handler = createEmailWebhookHandler({
  apiKey: Deno.env.get('LOVABLE_API_KEY')!,
  on: {
    'email.bounced': async (event) => { await record(event as any, 'bounce') },
    'email.complaint': async (event) => { await record(event as any, 'complaint') },
    'email.unsubscribed': async (event) => { await record(event as any, 'unsubscribe') },
  },
})

Deno.serve((req) => handler(req))
