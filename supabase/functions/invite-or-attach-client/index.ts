
import { verifyJwt } from "../_shared/auth.ts";// Unified "Add a Client" endpoint.
//
// One entry point that:
//   - Verifies the caller is a therapist.
//   - Looks up the target email in auth.users via a security-definer RPC.
//   - Creates one canonical client_invitations record for both account and
//     no-account recipients.
//   - Existing users also receive an in-app notification.
//   - No account users become real connected clients only after signup + accept.
//
// Callers pass { name, email, note? } and get back { mode: 'invited', ... }. The reply
// never says whether the address already has a Theralink account.

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.45.0'
import { z } from 'https://esm.sh/zod@3.23.8'
import { checkRateLimit } from '../_shared/rate-limit.ts'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}

const Body = z.object({
  name: z.string().trim().min(1).max(120),
  email: z.string().trim().email().max(255),
  note: z.string().trim().max(500).optional(),
})

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  })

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

    const rl = await checkRateLimit(`invite-or-attach-client:user:${user.id}`, 30, 3600)
    if (!rl.allowed) return json({ error: 'Too many requests' }, 429)

    const parsed = Body.safeParse(await req.json())
    if (!parsed.success) return json({ error: 'bad_request', detail: parsed.error.flatten() }, 400)
    const { name, email: rawEmail, note } = parsed.data
    const email = rawEmail.toLowerCase()

    const admin = createClient(supabaseUrl, serviceKey)

    // Authorization: caller must have a verified therapist or admin role.
    // Self-editable profile fields (intent_role, professional_title, therapist_bio)
    // are NOT sufficient — any authenticated user can set them.
    const [{ data: therapistRole }, { data: adminRole }, { data: verifiedProfile }] = await Promise.all([
      admin.from('user_roles').select('role').eq('user_id', user.id).eq('role', 'therapist').maybeSingle(),
      admin.from('user_roles').select('role').eq('user_id', user.id).eq('role', 'admin').maybeSingle(),
      admin.from('profiles').select('therapist_verified').eq('id', user.id).maybeSingle(),
    ])
    const isVerifiedTherapist = !!therapistRole || !!adminRole || (verifiedProfile as any)?.therapist_verified === true
    if (!isVerifiedTherapist) return json({ error: 'forbidden' }, 403)

    // Therapist display name for the email
    const { data: therapist } = await admin
      .from('profiles')
      .select('public_display_name, nickname')
      .eq('id', user.id)
      .single()
    const therapistName =
      therapist?.public_display_name || therapist?.nickname || 'Your therapist'

    // Look up whether an account already exists for this email
    const { data: profileLookup } = await admin
      .rpc('lookup_profile_by_email', { _email: email })

    const foundUserId: string | null =
      profileLookup && profileLookup.length > 0 ? profileLookup[0].id : null

    // Already actively connected? Applies to existing platform users only.
    if (foundUserId) {
      const { data: existing } = await admin
        .from('therapist_clients')
        .select('id, status')
        .eq('therapist_user_id', user.id)
        .eq('client_user_id', foundUserId)
        .maybeSingle()

      if (existing && existing.status === 'active') {
        return json({
          // Only their own active client: nothing new is revealed.
          mode: 'invited',
          alreadyConnected: true,
          therapistClientId: existing.id,
          status: existing.status,
        })
      }
    }

    // Any pending invitation already?
    const { data: existingInvite } = await admin
      .from('client_invitations')
      .select('id, token, expires_at')
      .eq('therapist_user_id', user.id)
      .eq('invited_email', email)
      .eq('status', 'pending')
      .maybeSingle()

    if (existingInvite) {
      // Same reply whether or not the address has an account, so the
      // console never reveals who is on Theralink.
      return json({
        mode: 'invited',
        alreadyConnected: false,
        invitationId: existingInvite.id,
        connectUrl: `https://theralinkapp.me/invite/${existingInvite.token}`,
        alreadyInvited: true,
      })
    }

    // Delegate to send-client-invitation — creates client_invitations row,
    // in-app notification for existing accounts, and best-effort email.
    // Called over fetch (not functions.invoke) so the downstream status code and
    // error message survive — invoke collapses everything into a generic non-2xx.
    const inviteRes = await fetch(`${supabaseUrl}/functions/v1/send-client-invitation`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: auth,
        apikey: anonKey,
      },
      body: JSON.stringify({ email, message: note ?? undefined }),
    })

    const inviteText = await inviteRes.text()
    let inviteResp: any = null
    try { inviteResp = inviteText ? JSON.parse(inviteText) : null } catch { /* non-JSON body */ }

    if (!inviteRes.ok) {
      console.error('send-client-invitation failed', inviteRes.status, inviteText)
      return json(
        {
          error: inviteResp?.error || 'invitation_failed',
          message:
            inviteResp?.message ||
            inviteResp?.error ||
            'We could not send that invitation. Please try again.',
        },
        inviteRes.status,
      )
    }

    return json({
      mode: 'invited',
      alreadyConnected: false,
      invitationId: inviteResp?.invitationId,
      emailSent: inviteResp?.emailSent ?? true,
      connectUrl: inviteResp?.inviteUrl,
    })
  } catch (e) {
    console.error('invite-or-attach-client error', e)
    return json({ error: 'internal_error' }, 500)
  }
})
