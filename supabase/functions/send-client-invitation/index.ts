import { invokeAppEmail } from '../_shared/send-app-email.ts'

import { verifyJwt } from "../_shared/auth.ts";// Send (or resend) a client invitation.
//
// Body: { email: string, message?: string, resendInvitationId?: string }
//
// Flow:
//  1. Auth the therapist.
//  2. Look up the email in auth.users via admin client.
//  3. Refuse if there is already a pending invite for this (therapist,email)
//     unless the caller is explicitly resending that same invitation.
//  4. Insert a new client_invitations row with a fresh token.
//  5. If the email matches an existing account → also insert a notifications
//     row for that user (in-app "you have a new therapist invitation").
//  6. Send a branded email either way, containing the accept link.

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.45.0'
import { z } from 'https://esm.sh/zod@3.23.8'
import { checkRateLimit } from '../_shared/rate-limit.ts'
import { checkInviteRecipient, senderHasConfirmedEmail } from '../_shared/invite-guard.ts'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}

const Body = z.object({
  email: z.string().email().transform((v) => v.trim().toLowerCase()),
  message: z.string().max(500).optional().nullable(),
  resendInvitationId: z.string().uuid().optional().nullable(),
})

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  })
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })

  try {
    const auth = req.headers.get('Authorization')
    if (!auth) return json({ error: 'unauthenticated' }, 401)

    const supabaseUrl = Deno.env.get('SUPABASE_URL')!
    const anonKey = Deno.env.get('SUPABASE_ANON_KEY')!
    const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!

    const userClient = createClient(supabaseUrl, anonKey, {
      global: { headers: { Authorization: auth } },
    })
    const { data: { user } } = await verifyJwt(req.headers.get('Authorization'))
    if (!user) return json({ error: 'unauthenticated' }, 401)

    const rl = await checkRateLimit(`send-client-invitation:user:${user.id}`, 20, 3600)
    if (!rl.allowed) return json({ error: 'Too many requests' }, 429)

    const parsed = Body.safeParse(await req.json().catch(() => ({})))
    if (!parsed.success) {
      return json({ error: 'bad_request', details: parsed.error.flatten().fieldErrors }, 400)
    }
    const { email, message, resendInvitationId } = parsed.data

    if (email === user.email?.toLowerCase()) {
      return json({ error: 'cannot_invite_self' }, 400)
    }

    const admin = createClient(supabaseUrl, serviceKey)

    const [{ data: therapistRole }, { data: adminRole }] = await Promise.all([
      admin.from('user_roles').select('role').eq('user_id', user.id).eq('role', 'therapist').maybeSingle(),
      admin.from('user_roles').select('role').eq('user_id', user.id).eq('role', 'admin').maybeSingle(),
    ])
    // Only accept a verified therapist/admin role in user_roles.
    // Self-editable profile fields (intent_role, professional_title,
    // therapist_bio, profiles.therapist_verified) do NOT count — any
    // authenticated user can set them and would otherwise be able to
    // impersonate a therapist to send invitations to arbitrary addresses.
    const isVerifiedTherapist = !!therapistRole || !!adminRole
    if (!isVerifiedTherapist) return json({ error: 'forbidden' }, 403)
    if (!(await senderHasConfirmedEmail(admin, user.id))) {
      return json({ error: 'email_not_confirmed' }, 403)
    }

    // Outbound abuse guard: cap how many invitations one therapist can send in
    // a rolling 24 hours, so the sender cannot be used to mail arbitrary
    // addresses at volume.
    const DAILY_INVITE_CAP = 10
    const since = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString()
    const { count: sentToday } = await admin
      .from('client_invitations')
      .select('id', { count: 'exact', head: true })
      .eq('therapist_user_id', user.id)
      .gte('created_at', since)
    if ((sentToday ?? 0) >= DAILY_INVITE_CAP) {
      return json({ error: 'daily_invite_limit_reached', limit: DAILY_INVITE_CAP }, 429)
    }

    // The personal note is free text written by the sender: strip anything
    // that could turn the branded email into a link-bearing phishing vehicle.
    const safeMessage = (message ?? '')
      .replace(/<[^>]*>/g, ' ')
      .replace(/https?:\/\/\S+/gi, '')
      .replace(/\bwww\.\S+/gi, '')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 300)

    // Per-plan client limit enforcement.
    // Free = 3, Starter = 10, Pro/Enterprise = unlimited. Existing active
    // connections + still-pending invitations count toward the cap so a
    // therapist cannot flood invites past their plan.
    if (!resendInvitationId) {
      const { data: sub } = await admin
        .from('therapist_subscriptions')
        .select('tier, client_limit, status')
        .eq('therapist_id', user.id)
        .maybeSingle()
      const subActive = ['active', 'trialing'].includes(String((sub as any)?.status ?? ''))
      const plan = subActive ? (((sub as any)?.tier as string) || 'free') : 'free'
      const rawLimit =
        subActive && typeof (sub as any)?.client_limit === 'number'
          ? (sub as any).client_limit
          : plan === 'starter' ? 10 : plan === 'pro' || plan === 'enterprise' ? Infinity : 3
      const limit = rawLimit == null ? 3 : rawLimit
      if (Number.isFinite(limit)) {
        const [{ count: activeCount }, { count: pendingCount }] = await Promise.all([
          admin
            .from('therapist_clients')
            .select('id', { count: 'exact', head: true })
            .eq('therapist_user_id', user.id)
            .eq('status', 'active'),
          admin
            .from('client_invitations')
            .select('id', { count: 'exact', head: true })
            .eq('therapist_user_id', user.id)
            .eq('status', 'pending'),
        ])
        const total = (activeCount ?? 0) + (pendingCount ?? 0)
        if (total >= (limit as number)) {
          return json({
            error: 'client_limit_reached',
            plan,
            limit,
            currentActive: activeCount ?? 0,
            currentPending: pendingCount ?? 0,
          }, 402)
        }
      }
    }

    // Therapist metadata
    const { data: therapistProfile } = await admin
      .from('profiles')
      .select('public_display_name, nickname, public_photo_url')
      .eq('id', user.id)
      .maybeSingle()
    const therapistName =
      therapistProfile?.public_display_name || therapistProfile?.nickname || 'Your therapist'

    // Look up existing account by email (admin API)
    let invitedUserId: string | null = null
    try {
      const { data: match } = await admin
        .from('profiles')
        .select('id')
        .eq('email', email)
        .maybeSingle()
      invitedUserId = match?.id ?? null
    } catch { /* ignore */ }

    // Duplicate-pending guard
    if (!resendInvitationId) {
      const { data: existing } = await admin
        .from('client_invitations')
        .select('id, expires_at')
        .eq('therapist_user_id', user.id)
        .eq('invited_email', email)
        .eq('status', 'pending')
        .maybeSingle()
      if (existing) {
        return json({ error: 'already_pending', invitationId: existing.id }, 409)
      }
    } else {
      // Cancel the previous pending invite before creating the fresh one.
      await admin
        .from('client_invitations')
        .update({ status: 'cancelled', responded_at: new Date().toISOString() })
        .eq('id', resendInvitationId)
        .eq('therapist_user_id', user.id)
        .eq('status', 'pending')
    }

    // Per-recipient cap across every sender, plus the suppression list.
    const recipientBlock = await checkInviteRecipient(admin, email)
    if (recipientBlock) {
      return json({ error: recipientBlock }, recipientBlock === 'recipient_limit' ? 429 : 400)
    }

    // Generate a URL-safe token
    const bytes = new Uint8Array(24)
    crypto.getRandomValues(bytes)
    const token = btoa(String.fromCharCode(...bytes))
      .replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')

    const { data: inserted, error: insErr } = await admin
      .from('client_invitations')
      .insert({
        therapist_user_id: user.id,
        invited_email: email,
        invited_user_id: invitedUserId,
        token,
        message: safeMessage || null,
      })
      .select('id, token, expires_at')
      .single()

    if (insErr || !inserted) {
      console.error('client_invitations insert error', insErr)
      return json({ error: 'insert_failed' }, 500)
    }

    const inviteUrl = `https://theralinkapp.me/invite/${inserted.token}`

    // In-app notification for existing accounts
    if (invitedUserId) {
      await admin.from('notifications').insert({
        user_id: invitedUserId,
        kind: 'therapist_invitation',
        title: 'New therapist invitation',
        body: `${therapistName} has invited you to connect on Theralink.`,
        route: `/invite/${inserted.token}`,
      })
    }

    // Send the email (best-effort. invitation stays in DB either way).
    const { error: emailErr } = await invokeAppEmail({
      headers: { 'x-cron-secret': Deno.env.get('CRON_SECRET') ?? '' },
        body: {
        templateName: 'therapist-client-invite',
        recipientEmail: email,
        idempotencyKey: `client-invite-${inserted.id}`,
        templateData: {
          therapistName,
          // The therapist's note is shown on the invitation page inside
          // Theralink, never in the email, so the email stays fully templated.
          personalMessage: '',
          connectUrl: inviteUrl,
          hasAccount: !!invitedUserId,
        },
      },
    })
    if (emailErr) {
      console.error('email send error', emailErr)
      return json({
        error: 'email_send_failed',
        message: 'Invitation saved but the email could not be sent. Please try again.',
        invitationId: inserted.id,
      }, 502)
    }


    return json({
      ok: true,
      invitationId: inserted.id,
      status: 'pending',
      matchedExistingUser: !!invitedUserId,
      emailSent: !emailErr,
      inviteUrl,
      expiresAt: inserted.expires_at,
    })
  } catch (e) {
    console.error('send-client-invitation error', e)
    return json({ error: 'internal_error' }, 500)
  }
})
