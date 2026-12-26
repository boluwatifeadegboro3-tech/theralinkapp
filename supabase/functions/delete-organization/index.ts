
import { verifyJwt } from "../_shared/auth.ts";
import { checkRateLimit } from "../_shared/rate-limit.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import Stripe from 'https://esm.sh/stripe@18.5.0'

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

    const rl = await checkRateLimit(`delete-organization:user:${user.id}`, 5, 60)
    if (!rl.allowed) {
      return new Response(JSON.stringify({ error: 'Too many requests' }), {
        status: 429,
        headers: { ...corsHeaders, 'Content-Type': 'application/json', 'Retry-After': String(rl.retryAfter) },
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

    // Stop the payments first. If that fails nothing is deleted, because the
    // licence row is the only record of which subscription to cancel.
    const { data: plan, error: planError } = await supabaseAdmin
      .from('organization_licenses')
      .select('stripe_subscription_id')
      .eq('organization_id', organization_id)
      .maybeSingle()
    let paymentsStopped = !planError
    if (plan?.stripe_subscription_id) {
      try {
        const stripe = new Stripe(Deno.env.get('STRIPE_SECRET_KEY')!, { apiVersion: '2025-08-27.basil' })
        const sub = await stripe.subscriptions.retrieve(plan.stripe_subscription_id)
        if (sub.status !== 'canceled' && sub.status !== 'incomplete_expired') await stripe.subscriptions.cancel(sub.id)
      } catch (e) {
        if ((e as { code?: string })?.code !== 'resource_missing') {
          console.error('Could not cancel the subscription:', e)
          paymentsStopped = false
        }
      }
    }
    if (!paymentsStopped) {
      return new Response(JSON.stringify({ error: 'Failed to delete organization' }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    // Step 1: Clear profiles.organization_id FIRST (before any deletes)
    // This prevents the FK constraint violation when deleting the org
    const { error: clearProfilesError } = await supabaseAdmin
      .from('profiles')
      .update({ organization_id: null })
      .eq('organization_id', organization_id)
    if (clearProfilesError) {
      console.error('Failed to clear profiles.organization_id:', clearProfilesError)
      return new Response(JSON.stringify({ error: 'Failed to delete organization' }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    // Step 2: Delete in order: members → departments → licenses → invite codes → org.
    // Each step is checked and bails out immediately on error - continuing past
    // a failed delete here would either corrupt the FK chain for the final org
    // delete, or silently leave orphaned rows (e.g. departments) referencing an
    // organization_id that no longer exists once the org row is gone.
    const cleanupSteps: [string, string][] = [
      ['organization_members', 'members'],
      ['organization_departments', 'departments'],
      ['organization_licenses', 'licenses'],
      ['org_invite_codes', 'invite codes'],
    ]
    for (const [table, label] of cleanupSteps) {
      const { error: stepError } = await supabaseAdmin
        .from(table)
        .delete()
        .eq('organization_id', organization_id)
      if (stepError) {
        console.error(`Failed to delete organization ${label}:`, stepError)
        return new Response(JSON.stringify({ error: 'Failed to delete organization' }), {
          status: 500,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        })
      }
    }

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
