import { invokeAppEmail } from '../_shared/send-app-email.ts'

import { verifyJwt } from "../_shared/auth.ts";import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.45.0'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })
  try {
    const auth = req.headers.get('Authorization')
    if (!auth) return new Response(JSON.stringify({ error: 'unauthenticated' }), { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })

    const supabaseUrl = Deno.env.get('SUPABASE_URL')!
    const anonKey = Deno.env.get('SUPABASE_ANON_KEY')!
    const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!

    const userClient = createClient(supabaseUrl, anonKey, { global: { headers: { Authorization: auth } } })
    const { data: { user } } = await verifyJwt(req.headers.get('Authorization'))
    if (!user) return new Response(JSON.stringify({ error: 'unauthenticated' }), { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })

    const admin = createClient(supabaseUrl, serviceKey)
    const { data: profile } = await admin.from('profiles').select('id, email, public_display_name, nickname, public_modality, public_region, public_bio, accreditation_body, accreditation_number, discoverable_status').eq('id', user.id).single()
    if (!profile || profile.discoverable_status !== 'pending') {
      return new Response(JSON.stringify({ ok: true, skipped: true }), { headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
    }

    const { data: settings } = await admin.from('admin_settings').select('admin_email').eq('id', true).single()
    const adminEmail = settings?.admin_email || 'info@theralinkapp.me'

    // Find admin user_id for in-app notification (best effort)
    const { data: adminRoles } = await admin.from('user_roles').select('user_id').eq('role', 'admin')
    if (adminRoles) {
      for (const r of adminRoles) {
        await admin.from('message_notifications').insert({ user_id: r.user_id, message_type: 'new_listing_for_review', reference_id: profile.id })
      }
    }

    const therapistName = profile.public_display_name || profile.nickname || profile.email
    await invokeAppEmail({
      headers: { 'x-cron-secret': Deno.env.get('CRON_SECRET') ?? '' },
        body: {
        templateName: 'admin-new-listing',
        recipientEmail: adminEmail,
        idempotencyKey: `listing-${profile.id}-${Date.now()}`,
        templateData: {
          therapistName,
          therapistEmail: profile.email,
          modality: profile.public_modality,
          region: profile.public_region,
          bio: profile.public_bio,
          accreditationBody: profile.accreditation_body,
          accreditationNumber: profile.accreditation_number,
          reviewUrl: 'https://theralinkapp.me/admin/moderation',
        },
      },
    })

    return new Response(JSON.stringify({ ok: true }), { headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
  } catch (e) {
    console.error('notify-admin-new-listing error', e)
    return new Response(JSON.stringify({ error: 'Internal server error' }), { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
  }
})
