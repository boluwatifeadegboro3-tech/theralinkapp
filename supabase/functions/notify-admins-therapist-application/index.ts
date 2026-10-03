import { invokeAppEmail } from '../_shared/send-app-email.ts'
import { createClient } from 'npm:@supabase/supabase-js@2'
import { checkRateLimit, ipPrefixFromRequest } from '../_shared/rate-limit.ts'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers':
    'authorization, x-client-info, apikey, content-type',
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders })
  }

  const supabaseUrl = Deno.env.get('SUPABASE_URL')!
  const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
  const supabase = createClient(supabaseUrl, serviceKey)

  // Require authenticated caller OR internal service-role/cron secret
  const authHeader = req.headers.get('Authorization') || ''
  const cronSecret = req.headers.get('x-cron-secret')
  const CRON_SECRET = Deno.env.get('CRON_SECRET')
  const SERVICE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
  const isService =
    authHeader === `Bearer ${SERVICE_KEY}` ||
    (CRON_SECRET && (cronSecret === CRON_SECRET || authHeader === `Bearer ${CRON_SECRET}`))

  let callerUserId: string | null = null
  if (!isService) {
    if (!authHeader.startsWith('Bearer ')) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }
    const anon = createClient(supabaseUrl, Deno.env.get('SUPABASE_ANON_KEY')!, {
      auth: { persistSession: false },
    })
    const { data: claims, error: claimsErr } = await anon.auth.getClaims(
      authHeader.replace('Bearer ', ''),
    )
    if (claimsErr || !claims?.claims?.sub) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }
    const userId = claims.claims.sub as string
    callerUserId = userId
    const ipPrefix = ipPrefixFromRequest(req)
    const rl = await checkRateLimit(`notify-admins-therapist-app:user:${userId}`, 3, 3600)
    const rlIp = await checkRateLimit(`notify-admins-therapist-app:ip:${ipPrefix}`, 10, 3600)
    if (!rl.allowed || !rlIp.allowed) {
      return new Response(JSON.stringify({ error: 'Too many requests' }), {
        status: 429,
        headers: {
          ...corsHeaders,
          'Content-Type': 'application/json',
          'Retry-After': String(Math.max(rl.retryAfter, rlIp.retryAfter)),
        },
      })
    }
  }


  let applicationId: string | undefined
  let userIdArg: string | undefined
  try {
    const body = await req.json()
    applicationId = body.applicationId || body.application_id
    userIdArg = body.userId || body.user_id
  } catch {
    return new Response(JSON.stringify({ error: 'Invalid JSON' }), {
      status: 400,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }

  if (!applicationId && !userIdArg) {
    return new Response(JSON.stringify({ error: 'applicationId or userId is required' }), {
      status: 400,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }

  // Fetch the application (by id, or latest for the given user)
  let appQuery = supabase
    .from('therapist_applications')
    .select('id, user_id, full_name, submitted_at')
  if (applicationId) {
    appQuery = appQuery.eq('id', applicationId)
  } else if (userIdArg) {
    appQuery = appQuery.eq('user_id', userIdArg).order('submitted_at', { ascending: false }).limit(1)
  }
  const { data: app, error: appErr } = await appQuery.maybeSingle()

  if (appErr || !app) {
    console.error('Application lookup failed', { appErr, applicationId, userIdArg })
    return new Response(JSON.stringify({ error: 'Application not found' }), {
      status: 404,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }


  // Ownership check: non-service callers may only notify about their own application
  if (!isService && callerUserId && app.user_id !== callerUserId) {
    return new Response(JSON.stringify({ error: 'Forbidden' }), {
      status: 403,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }



  // Get applicant email via admin API
  let applicantEmail: string | undefined
  try {
    const { data: userRes } = await supabase.auth.admin.getUserById(app.user_id)
    applicantEmail = userRes?.user?.email ?? undefined
  } catch (e) {
    console.warn('Could not fetch applicant email', e)
  }

  // Find admins
  const { data: adminRows, error: adminErr } = await supabase
    .from('user_roles')
    .select('user_id')
    .eq('role', 'admin')

  if (adminErr) {
    console.error('Admin role lookup failed', adminErr)
    return new Response(JSON.stringify({ error: 'Admin lookup failed' }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }

  const submittedAt = app.submitted_at
    ? new Date(app.submitted_at).toUTCString()
    : new Date().toUTCString()

  let sent = 0
  let failed = 0
  let notified = 0
  for (const row of adminRows ?? []) {
    // In-app notification (defense in depth. reaches admins even if email is filtered)
    try {
      const { error: notifErr } = await supabase.from('notifications').insert({
        user_id: row.user_id,
        kind: 'therapist_application',
        title: 'New therapist application',
        body: `${app.full_name || 'A new therapist'} submitted an application for review.`,
        route: '/admin',
        data: { application_id: app.id, applicant_email: applicantEmail ?? null },
      })
      if (notifErr) console.error('notification insert failed', notifErr)
      else notified++
    } catch (e) {
      console.error('Per-admin in-app notify error', e)
    }

    try {
      const { data: u } = await supabase.auth.admin.getUserById(row.user_id)
      const email = u?.user?.email
      if (!email) continue

      const { error: invokeErr } = await invokeAppEmail({
          headers: { 'x-cron-secret': Deno.env.get('CRON_SECRET') ?? '' },
        body: {
            templateName: 'therapist-application-submitted',
            recipientEmail: email,
            idempotencyKey: `therapist-app-${app.id}-${row.user_id}`,
            templateData: {
              applicantName: app.full_name || 'A new therapist',
              applicantEmail,
              submittedAt,
              reviewUrl: 'https://theralinkapp.me/admin',
            },
          },
        }
      )
      if (invokeErr) {
        failed++
        console.error('send-transactional-email invoke failed', invokeErr)
      } else {
        sent++
      }
    } catch (e) {
      failed++
      console.error('Per-admin notify error', e)
    }
  }

  return new Response(JSON.stringify({ success: true, sent, failed, notified }), {
    status: 200,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  })
})
