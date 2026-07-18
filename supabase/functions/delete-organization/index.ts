import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import { verifyJwt } from "../_shared/auth.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version',
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders })
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!
    const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!

    // Verify caller identity
    const authHeader = req.headers.get('Authorization')
    if (!authHeader) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    const supabaseAdmin = createClient(supabaseUrl, serviceRoleKey)
    const supabaseUser = createClient(supabaseUrl, Deno.env.get('SUPABASE_ANON_KEY')!, {
      global: { headers: { Authorization: authHeader } },
    })

    const { data: { user }, error: userError } = await verifyJwt(req.headers.get('Authorization'))
    if (userError || !user) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    const body = await req.json()
    // Support both camelCase (from client) and snake_case
    const organization_id = body.organizationId || body.organization_id
    if (!organization_id) {
      return new Response(JSON.stringify({ error: 'organization_id required' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    // Verify user is admin of this org
    const { data: isAdmin } = await supabaseAdmin.rpc('is_org_admin', {
      check_org_id: organization_id,
      check_user_id: user.id,
    })

    if (!isAdmin) {
      return new Response(JSON.stringify({ error: 'Only org admins can delete' }), {
        status: 403,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    // Step 1: Clear profiles.organization_id FIRST (before any deletes)
    // This prevents the FK constraint violation when deleting the org
    await supabaseAdmin
      .from('profiles')
      .update({ organization_id: null })
      .eq('organization_id', organization_id)

    // Step 2: Delete in order: members → departments → licenses → invite codes → org
    await supabaseAdmin.from('organization_members').delete().eq('organization_id', organization_id)
    await supabaseAdmin.from('organization_departments').delete().eq('organization_id', organization_id)
    await supabaseAdmin.from('organization_licenses').delete().eq('organization_id', organization_id)
    await supabaseAdmin.from('org_invite_codes').delete().eq('organization_id', organization_id)

    // Delete the organization itself
    const { error: deleteError } = await supabaseAdmin
      .from('organizations')
      .delete()
      .eq('id', organization_id)

    if (deleteError) {
      console.error('Failed to delete org:', deleteError)
      return new Response(JSON.stringify({ error: 'Failed to delete organization' }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    return new Response(JSON.stringify({ success: true }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  } catch (err) {
    console.error('Error:', err)
    return new Response(JSON.stringify({ error: 'Internal error' }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }
})
