// Unified "Add a Client" endpoint.
//
// One entry point that:
//   - Verifies the caller is a therapist.
//   - Looks up the target email in auth.users via a security-definer RPC.
//   - Creates one canonical client_invitations record for both account and
//     no-account recipients.
//   - Existing users also receive an in-app notification.
//   - No account users become real connected clients only after signup + accept.
//
// Callers pass { name, email, note? } and get back { mode, therapistClientId, connectUrl? }.

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.45.0'
import { z } from 'https://esm.sh/zod@3.23.8'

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
    const { data: { user } } = await userClient.auth.getUser()
    if (!user) return json({ error: 'unauthenticated' }, 401)

    const parsed = Body.safeParse(await req.json())
    if (!parsed.success) return json({ error: 'bad_request', detail: parsed.error.flatten() }, 400)
    const { name, email: rawEmail, note } = parsed.data
    const email = rawEmail.toLowerCase()

    const admin = createClient(supabaseUrl, serviceKey)

    // Authorization: caller must be a therapist or admin. Manual verification
    // is no longer required for core console actions.
    // The service-role client below bypasses RLS, so we must enforce the
    // therapist-only rule that RLS would normally apply here in code.
    const [{ data: therapistRole }, { data: adminRole }, { data: roleProfile }] = await Promise.all([
      admin.from('user_roles').select('role').eq('user_id', user.id).eq('role', 'therapist').maybeSingle(),
      admin.from('user_roles').select('role').eq('user_id', user.id).eq('role', 'admin').maybeSingle(),
      admin.from('profiles').select('intent_role, therapist_bio, professional_title').eq('id', user.id).maybeSingle(),
    ])
    const isTherapist = !!therapistRole || !!adminRole || (roleProfile as any)?.intent_role === 'therapist' || !!(roleProfile as any)?.therapist_bio || !!(roleProfile as any)?.professional_title
    if (!isTherapist) return json({ error: 'forbidden' }, 403)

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
          mode: 'existing_user',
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
      return json({
        mode: foundUserId ? 'existing_user' : 'new_user',
        alreadyConnected: false,
        invitationId: existingInvite.id,
        connectUrl: `https://theralinkapp.me/invite/${existingInvite.token}`,
        alreadyInvited: true,
      })
    }

    // Delegate to send-client-invitation — creates client_invitations row,
    // in-app notification for existing accounts, and best-effort email.
    const { data: inviteResp, error: inviteErr } = await admin.functions.invoke(
      'send-client-invitation',
      {
        body: {
          email,
          message: note ?? undefined,
        },
        headers: { Authorization: auth },
      },
    )
    if (inviteErr) {
      console.error('send-client-invitation failed', inviteErr)
      return json({ error: 'invitation_failed' }, 500)
    }

    return json({
      mode: foundUserId ? 'existing_user' : 'new_user',
      alreadyConnected: false,
      invitationId: (inviteResp as any)?.invitationId,
      emailSent: (inviteResp as any)?.emailSent ?? true,
      connectUrl: (inviteResp as any)?.inviteUrl,
      matchedExistingUser: !!foundUserId,
    })
  } catch (e) {
    console.error('invite-or-attach-client error', e)
    return json({ error: 'internal_error' }, 500)
  }
})
