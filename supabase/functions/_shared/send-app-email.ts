// Server-only adapter: lets each feature function send its own app email
// through the managed helper while keeping the original call shape
// ({ data, error }) and the email_send_log history rows.
import { createClient } from 'npm:@supabase/supabase-js@2'
import { isAdminEmail } from './admin-only-delivery.ts'
import { heldByQuietMode, quietModeForEmail, type PauseExempt } from './quiet-mode.ts'
import { voiceForEmail } from './email-reader.ts'
import { sendTemplateEmail } from './transactional-email-templates/send-email.ts'

interface AppEmailBody {
  templateName: string
  recipientEmail: string
  idempotencyKey?: string
  templateData?: Record<string, any>
  /** 'always': still sent while the recipient paused notifications; 'safety': sent unless they also turned off safety flags. */
  pauseExempt?: PauseExempt
  /** User id of whoever invites someone without an account: their language is used. */
  invitedBy?: string | null
}

async function log(row: Record<string, unknown>) {
  const url = Deno.env.get('SUPABASE_URL')
  const key = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')
  if (!url || !key) return
  const { error } = await createClient(url, key).from('email_send_log').insert(row)
  if (error) console.error('email_send_log insert failed', { code: error.code, message: error.message })
}

export async function invokeAppEmail(
  opts: { body: AppEmailBody; headers?: Record<string, string> },
): Promise<{ data: any; error: Error | null }> {
  const { templateName, recipientEmail, idempotencyKey, templateData } = opts.body
  const base = { message_id: null, template_name: templateName, recipient_email: recipientEmail }
  if (!(await isAdminEmail(recipientEmail))) {
    await log({ ...base, status: 'suppressed', error_message: 'admin_only_delivery' })
    return { data: { success: false, reason: 'admin_only' }, error: null }
  }
  if (heldByQuietMode(await quietModeForEmail(recipientEmail), templateName, opts.body.pauseExempt)) {
    await log({ ...base, status: 'suppressed', error_message: 'quiet_mode' })
    return { data: { success: false, reason: 'quiet_mode' }, error: null }
  }
  try {
    const voice = await voiceForEmail(recipientEmail, opts.body.invitedBy)
    const result = await sendTemplateEmail(templateName, recipientEmail, { templateData, idempotencyKey, voice })
    if (result.sent) {
      await log({ ...base, status: 'sent' })
      return { data: { success: true }, error: null }
    }
    await log({ ...base, status: 'suppressed' })
    return { data: { success: false, reason: 'email_suppressed' }, error: null }
  } catch (e) {
    const message = e instanceof Error ? e.message : String(e)
    await log({ ...base, status: 'failed', error_message: message })
    console.error('app email send failed', { templateName, message })
    return { data: null, error: e instanceof Error ? e : new Error(message) }
  }
}
