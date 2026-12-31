import { invokeAppEmail } from '../_shared/send-app-email.ts'
import { z } from 'npm:zod@3.23.8'

// Client-initiated invite: creates a client_therapist_invites row and emails the therapist.
import { createClient } from 'npm:@supabase/supabase-js@2'
import { checkRateLimit } from '../_shared/rate-limit.ts'
import { checkInviteRecipient, senderHasConfirmedEmail } from '../_shared/invite-guard.ts'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers':
    'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}

interface Payload {
  therapistName?: string
  therapistEmail?: string
  note?: string
  clientName?: string
  resendInviteId?: string
  signedName?: string
  agreementVersion?: string
  consentFullHistory?: boolean
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })

  try {
    const authHeader = req.headers.get('Authorization') || ''
    const jwt = authHeader.replace(/^Bearer\s+/i, '')
    if (!jwt) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    const url = Deno.env.get('SUPABASE_URL')!
    const anonKey = Deno.env.get('SUPABASE_ANON_KEY')!
    const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!

    // Resolve the caller. getClaims is preferred; if it cannot verify the
    // token (signing-key rotation, clock skew) fall back to validating the
    // token against the auth server directly before giving up.
    let userId: string | null = null
    try {
      const authClient = createClient(url, anonKey)
      const { data: claimsData } = await authClient.auth.getClaims(jwt)
      userId = (claimsData?.claims?.sub as string) ?? null
    } catch (e) {
      console.warn('getClaims threw', (e as Error)?.message)
    }
    if (!userId) {
      const probe = createClient(url, anonKey, {
        global: { headers: { Authorization: `Bearer ${jwt}` } },
      })
      const { data: userData, error: userErr } = await probe.auth.getUser(jwt)
      if (userErr || !userData?.user?.id) {
        console.error('unauthorized invite attempt', userErr?.message)
        return new Response(JSON.stringify({ error: 'Unauthorized', code: 'unauthorized' }), {
          status: 401,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        })
      }
      userId = userData.user.id
    }
    const user = { id: userId }

    const rl = await checkRateLimit(`send-client-therapist-invite:user:${user.id}`, 20, 3600)
    if (!rl.allowed) {
      return new Response(JSON.stringify({ error: 'Too many requests' }), {
        status: 429,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    const parsed = z.object({ therapistName: z.string().max(80).optional(), therapistEmail: z.string().email().max(200).optional(), note: z.string().max(300).optional(), resendInviteId: z.string().uuid().optional(), signedName: z.string().trim().min(2).max(100).optional(), agreementVersion: z.enum(['2026-11-27.v1', '2026-12-22.v2', '2026-12-31.v3']).optional(), consentFullHistory: z.boolean().optional() }).safeParse(await req.json())
    if (!parsed.success) return new Response(JSON.stringify({ error: 'invalid_input' }), { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
    const body: Payload = parsed.data
    if (!body.resendInviteId && (!body.signedName || !body.agreementVersion || body.consentFullHistory !== true)) return new Response(JSON.stringify({ error: 'agreement_required' }), { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
    let resendInvite: { id: string; token: string; therapist_email: string; therapist_name: string | null } | null = null
    if (body.resendInviteId) {
      if (!/^[0-9a-f-]{36}$/i.test(body.resendInviteId)) {
        return new Response(JSON.stringify({ error: 'Invalid invite' }), { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
      }
      const { data } = await createClient(url, serviceKey)
        .from('client_therapist_invites')
        .select('id, token, therapist_email, therapist_name, status, sharing_agreement_id')
        .eq('id', body.resendInviteId).eq('client_user_id', user.id).maybeSingle()
      if (!data || data.status !== 'sent') {
        return new Response(JSON.stringify({ error: 'not_resendable' }), { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
      }
      const { data: agreement } = await createClient(url, serviceKey).from('client_sharing_agreements').select('id').eq('id', data.sharing_agreement_id).eq('client_user_id', user.id).is('revoked_at', null).maybeSingle()
      if (!agreement) return new Response(JSON.stringify({ error: 'agreement_required' }), { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
      resendInvite = data
      body.therapistEmail = data.therapist_email
      body.therapistName = data.therapist_name ?? ''
    }
    const therapistEmail = String(body.therapistEmail || '').trim().toLowerCase()
    const stripLinks = (v: string) => v.replace(/<[^>]*>/g, ' ').replace(/https?:\/\/\S+/gi, '').replace(/\bwww\.\S+/gi, '').replace(/\S+\.(com|net|org|io|co|me|xyz|ru|info|link|app)\b\S*/gi, '').replace(/\s+/g, ' ').trim()
    const therapistName = stripLinks(String(body.therapistName || '')).slice(0, 80)
    const note = String(body.note || '').trim().slice(0, 300)

    const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(therapistEmail)
    if (!emailOk) {
      return new Response(JSON.stringify({ error: 'Invalid therapist email' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    const admin = createClient(url, serviceKey)

    // Only people who have confirmed their own email address can send
    // invitations, so throwaway accounts cannot be used to mail strangers.
    if (!(await senderHasConfirmedEmail(admin, user.id))) {
      return new Response(JSON.stringify({ error: 'email_not_confirmed' }), {
        status: 403,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    // One open invite per therapist address per client.
    const { data: existingInvite } = await admin
      .from('client_therapist_invites')
      .select('id')
      .eq('client_user_id', user.id)
      .eq('therapist_email', therapistEmail)
      .eq('status', 'sent')
      .maybeSingle()
    if (existingInvite && !resendInvite) {
      return new Response(JSON.stringify({ error: 'already_invited', inviteId: existingInvite.id }), {
        status: 409,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    // The sender name shown in the email comes from the caller's own
    // profile, never from the request, so nobody can impersonate someone else.
    const { data: senderProfile } = await admin
      .from('profiles')
      .select('nickname')
      .eq('id', user.id)
      .maybeSingle()
    const clientName = stripLinks(String((senderProfile as any)?.nickname || '')).slice(0, 80) || 'A Theralink client'

    // Outbound abuse guard: one client may only invite a few therapists per
    // rolling 24 hours, and the note cannot carry links.
    const DAILY_INVITE_CAP = 3
    const since = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString()
    const { count: sentToday } = await admin
      .from('client_therapist_invites')
      .select('id', { count: 'exact', head: true })
      .eq('client_user_id', user.id)
      .gte('created_at', since)
    if (!resendInvite && (sentToday ?? 0) >= DAILY_INVITE_CAP) {
      return new Response(
        JSON.stringify({ error: 'daily_invite_limit_reached', limit: DAILY_INVITE_CAP }),
        { status: 429, headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
      )
    }

    const recipientBlock = await checkInviteRecipient(admin, therapistEmail)
    if (recipientBlock) {
      return new Response(JSON.stringify({ error: recipientBlock }), {
        status: recipientBlock === 'recipient_limit' ? 429 : 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    const safeNote = note
      .replace(/<[^>]*>/g, ' ')
      .replace(/https?:\/\/\S+/gi, '')
      .replace(/\bwww\.\S+/gi, '')
      .replace(/\S+\.(com|net|org|io|co|me|xyz|ru|info|link|app)\b\S*/gi, '')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 300)

    const { data: invite, error: insertErr } = resendInvite
      ? { data: { id: resendInvite.id, token: resendInvite.token }, error: null }
      : await createClient(url, anonKey, { global: { headers: { Authorization: `Bearer ${jwt}` } } }).rpc('create_signed_therapist_invite', {
        p_email: therapistEmail, p_name: therapistName, p_note: safeNote,
        p_signature: body.signedName, p_version: body.agreementVersion,
      })

    if (insertErr || !invite) {
      return new Response(JSON.stringify({ error: insertErr?.message || 'Failed to create invite' }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    const joinUrl = `https://theralinkapp.me/join-therapist?invite=${invite.token}`

    const { data: sendData, error: sendErr } = await invokeAppEmail({
      headers: { 'x-cron-secret': Deno.env.get('CRON_SECRET') ?? '' },
        body: {
        templateName: 'client-invites-therapist',
        recipientEmail: therapistEmail,
        invitedBy: user.id,
        idempotencyKey: `client-invites-therapist-${invite.id}${resendInvite ? `-r${Date.now()}` : ''}`,
        templateData: {
          therapistName: therapistName || 'there',
          clientName,
          joinUrl,
          // The client's note is shown on the invite page inside Theralink,
          // never in the email, so the email body stays fully templated.
          note: '',
        },
      },
    })

    if (sendErr || sendData?.success !== true) {
      // The invite record exists and the therapist can still be connected via
      // the join link, so a failed email is a partial success, not a failure.
      console.error('invite email not sent', {
        message: (sendErr as any)?.message,
        reason: sendData?.reason,
      })
      return new Response(JSON.stringify({
        success: true,
        emailSent: false,
        code: sendErr ? 'email_send_failed' : 'email_suppressed',
        inviteId: invite.id,
        joinUrl,
      }), {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    console.log('invite email dispatched', { inviteId: invite.id })

    return new Response(JSON.stringify({ success: true, emailSent: true, inviteId: invite.id, joinUrl }), {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })

  } catch (e) {
    console.error(e)
    return new Response(JSON.stringify({ error: (e as Error).message }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }
})
