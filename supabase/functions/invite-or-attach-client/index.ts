// Unified "Add a Client" endpoint.
//
// One entry point that:
//   - Verifies the caller is an approved therapist.
//   - Looks up the target email in auth.users via a security-definer RPC.
//   - If a Theralink account exists → creates a pending therapist_clients row
//     and (best-effort) notifies the client in-app + by email.
//   - If no account exists → creates an external_clients row + therapist_clients
//     row + a single-use invite token, and sends a plain, personal-tone email.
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

    // Authorization: caller must be an approved therapist or admin.
    // The service-role client below bypasses RLS, so we must enforce the
    // therapist-only rule that RLS would normally apply here in code.
    const [{ data: therapistRole }, { data: adminRole }, { data: verifiedProfile }] = await Promise.all([
      admin.from('user_roles').select('role').eq('user_id', user.id).eq('role', 'therapist').maybeSingle(),
      admin.from('user_roles').select('role').eq('user_id', user.id).eq('role', 'admin').maybeSingle(),
      admin.from('profiles').select('therapist_verified').eq('id', user.id).maybeSingle(),
    ])
    const isTherapist = !!therapistRole || !!adminRole || (verifiedProfile as any)?.therapist_verified === true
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

    // -------------------- Path A: existing Theralink user --------------------
    if (foundUserId) {
      // Already actively connected?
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

      // Any pending invitation already?
      const { data: existingInvite } = await admin
        .from('client_invitations')
        .select('id')
        .eq('therapist_user_id', user.id)
        .eq('invited_email', email)
        .eq('status', 'pending')
        .maybeSingle()

      if (existingInvite) {
        return json({
          mode: 'existing_user',
          alreadyConnected: false,
          invitationId: existingInvite.id,
          alreadyInvited: true,
        })
      }

      // Delegate to send-client-invitation — creates client_invitations row,
      // in-app notification, and best-effort email.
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
        mode: 'existing_user',
        alreadyConnected: false,
        invitationId: (inviteResp as any)?.invitationId,
        emailSent: (inviteResp as any)?.emailSent ?? false,
      })
    }

    // -------------------- Path B: no account yet → external + invite --------
    // Create the external_clients row (with the collected name/notes/email).
    const { data: extClient, error: extErr } = await admin
      .from('external_clients')
      .insert({
        therapist_user_id: user.id,
        display_name: name,
        email,
        notes: note ?? null,
      })
      .select('id')
      .single()
    if (extErr || !extClient) {
      console.error('external_clients insert failed', extErr)
      return json({ error: 'external_insert_failed' }, 500)
    }

    const { data: tcRow, error: tcErr } = await admin
      .from('therapist_clients')
      .insert({
        therapist_user_id: user.id,
        external_client_id: extClient.id,
        status: 'active',
        connected_at: new Date().toISOString(),
      } as any)
      .select('id')
      .single()
    if (tcErr) {
      console.error('therapist_clients insert (external) failed', tcErr)
      return json({ error: 'link_insert_failed' }, 500)
    }

    const { data: tok, error: tokErr } = await admin
      .from('therapist_invite_tokens')
      .insert({ therapist_user_id: user.id })
      .select('token')
      .single()
    if (tokErr || !tok) {
      console.error('invite token insert failed', tokErr)
      return json({ error: 'token_failed' }, 500)
    }

    const connectUrl = `https://theralinkapp.me/invite/${tok.token}`

    const { error: emailErr } = await admin.functions.invoke(
      'send-transactional-email',
      {
        body: {
          templateName: 'therapist-client-invite',
          recipientEmail: email,
          idempotencyKey: `client-invite-${tok.token.slice(0, 12)}`,
          templateData: {
            therapistName,
            clientName: name,
            connectUrl,
            note: note ?? '',
            existingAccount: false,
          },
        },
      },
    )
    if (emailErr) {
      console.error('invite email failed', emailErr)
      // We still return success — the client row exists; therapist can resend.
      return json({
        mode: 'external',
        emailSent: false,
        therapistClientId: tcRow.id,
        externalClientId: extClient.id,
        connectUrl,
        warning: 'email_failed',
      })
    }

    await admin
      .from('external_clients')
      .update({ invite_sent_at: new Date().toISOString() })
      .eq('id', extClient.id)

    return json({
      mode: 'external',
      emailSent: true,
      therapistClientId: tcRow.id,
      externalClientId: extClient.id,
      connectUrl,
    })
  } catch (e) {
    console.error('invite-or-attach-client error', e)
    return json({ error: 'internal_error' }, 500)
  }
})
