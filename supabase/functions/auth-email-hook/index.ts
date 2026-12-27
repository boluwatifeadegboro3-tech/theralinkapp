import * as React from 'npm:react@18.3.1'
import { renderAsync } from 'npm:@react-email/components@0.0.22'
import { createAuthEmailHandler, type AuthEmailHookData } from 'npm:@lovable.dev/email-js@0.3.1'
import { SignupEmail } from '../_shared/email-templates/signup.tsx'
import { InviteEmail } from '../_shared/email-templates/invite.tsx'
import { MagicLinkEmail } from '../_shared/email-templates/magic-link.tsx'
import { RecoveryEmail } from '../_shared/email-templates/recovery.tsx'
import { EmailChangeEmail } from '../_shared/email-templates/email-change.tsx'
import { ReauthenticationEmail } from '../_shared/email-templates/reauthentication.tsx'
import { languageInLink, type EmailVoice } from '../_shared/email-say.ts'
import { voiceForEmail, voiceInLanguage } from '../_shared/email-reader.ts'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers':
    'authorization, x-client-info, apikey, content-type, x-lovable-signature, x-lovable-timestamp, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version',
}

// Configuration
const SITE_NAME = "Theralink"
const SENDER_DOMAIN = "notify.theralinkapp.me"
const FROM_DOMAIN = "theralinkapp.me"

// Template mapping for preview mode
const EMAIL_TEMPLATES: Record<string, React.ComponentType<any>> = {
  signup: SignupEmail,
  invite: InviteEmail,
  magiclink: MagicLinkEmail,
  recovery: RecoveryEmail,
  email_change: EmailChangeEmail,
  reauthentication: ReauthenticationEmail,
}

// Sample data for preview mode ONLY (not used in actual email sending).
// URLs are baked in at scaffold time from the project's real data.
// The sample email uses a fixed placeholder (RFC 6761 .test TLD) so the Go backend
// can always find-and-replace it with the actual recipient when sending test emails,
// even if the project's domain has changed since the template was scaffolded.
const SAMPLE_PROJECT_URL = "https://theralinkapp.lovable.app"
const SAMPLE_EMAIL = "user@example.test"
const SAMPLE_DATA: Record<string, object> = {
  signup: {
    recipient: SAMPLE_EMAIL,
    confirmationUrl: SAMPLE_PROJECT_URL,
  },
  magiclink: {
    confirmationUrl: SAMPLE_PROJECT_URL,
  },
  recovery: {
    confirmationUrl: SAMPLE_PROJECT_URL,
  },
  invite: {
    confirmationUrl: SAMPLE_PROJECT_URL,
  },
  email_change: {
    oldEmail: SAMPLE_EMAIL,
    newEmail: SAMPLE_EMAIL,
    confirmationUrl: SAMPLE_PROJECT_URL,
  },
  reauthentication: {
    token: '123456',
  },
}

// Preview endpoint handler - returns rendered HTML without sending email
async function handlePreview(req: Request): Promise<Response> {
  const previewCorsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'authorization, content-type',
  }

  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: previewCorsHeaders })
  }

  const apiKey = Deno.env.get('LOVABLE_API_KEY')
  const authHeader = req.headers.get('Authorization')

  if (!apiKey || authHeader !== `Bearer ${apiKey}`) {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), {
      status: 401,
      headers: { ...previewCorsHeaders, 'Content-Type': 'application/json' },
    })
  }

  let type: string
  try {
    const body = await req.json()
    type = body.type
  } catch (error) {
    return new Response(JSON.stringify({ error: 'Invalid JSON in request body' }), {
      status: 400,
      headers: { ...previewCorsHeaders, 'Content-Type': 'application/json' },
    })
  }

  const EmailTemplate = EMAIL_TEMPLATES[type]

  if (!EmailTemplate) {
    return new Response(JSON.stringify({ error: `Unknown email type: ${type}` }), {
      status: 400,
      headers: { ...previewCorsHeaders, 'Content-Type': 'application/json' },
    })
  }

  const sampleData = SAMPLE_DATA[type] || {}
  const html = await renderAsync(React.createElement(EmailTemplate, sampleData))

  return new Response(html, {
    status: 200,
    headers: { ...previewCorsHeaders, 'Content-Type': 'text/html; charset=utf-8' },
  })
}

/**
 * The language someone is reading Theralink in right now is in their link's
 * return address (`?lang=fr`, added by the sign-in screens). A new account is
 * not saved yet when its first email goes out, so that comes first.
 */
async function voiceForSignIn(data: AuthEmailHookData): Promise<EmailVoice> {
  const chosen = languageInLink(data.url, data.callback_url)
  if (chosen) return voiceInLanguage(chosen)
  // While an address is being changed, the account is still under the old one.
  return await voiceForEmail(data.old_email || data.email)
}

const email = <Props extends { voice?: EmailVoice }>(
  subject: string,
  component: React.ComponentType<Props>,
  props: (data: AuthEmailHookData) => Omit<Props, 'voice'>,
) => async (data: AuthEmailHookData) => {
  const voice = await voiceForSignIn(data)
  return {
    subject: voice.say(subject),
    element: React.createElement(component, { ...props(data), voice } as Props),
  }
}

// The SDK handler owns verification, dispatch, and retry semantics; this file
// owns only the email decisions: subjects, templates, and per-type props.
const handler = createAuthEmailHandler({
  apiKey: Deno.env.get('LOVABLE_API_KEY')!,
  from: `${SITE_NAME} <noreply@${FROM_DOMAIN}>`,
  senderDomain: SENDER_DOMAIN,
  sendUrl: Deno.env.get('LOVABLE_SEND_URL'),
  emails: {
    signup: email('Confirm your email', SignupEmail, (data) => ({ recipient: data.email, confirmationUrl: data.url })),
    invite: email('You have been invited', InviteEmail, (data) => ({ confirmationUrl: data.url })),
    magiclink: email('Your sign-in link', MagicLinkEmail, (data) => ({ confirmationUrl: data.url })),
    recovery: email('Reset your password', RecoveryEmail, (data) => ({ confirmationUrl: data.url })),
    email_change: email('Confirm your new email', EmailChangeEmail, (data) => ({
      oldEmail: data.old_email ?? '',
      newEmail: data.new_email ?? '',
      confirmationUrl: data.url,
    })),
    reauthentication: email('Your verification code', ReauthenticationEmail, (data) => ({ token: data.token ?? '' })),
  },
})

Deno.serve(async (req) => {
  const url = new URL(req.url)

  // Handle CORS preflight for main endpoint
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders })
  }

  // Route to preview handler for /preview path
  if (url.pathname.endsWith('/preview')) {
    return handlePreview(req)
  }

  return handler(req)
})
