import { createClient } from 'npm:@supabase/supabase-js@2'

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

  let applicationId: string | undefined
  try {
    const body = await req.json()
    applicationId = body.applicationId || body.application_id
  } catch {
    return new Response(JSON.stringify({ error: 'Invalid JSON' }), {
      status: 400,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }

  if (!applicationId || typeof applicationId !== 'string') {
    return new Response(JSON.stringify({ error: 'applicationId is required' }), {
      status: 400,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }

  // Fetch the application
  const { data: app, error: appErr } = await supabase
    .from('therapist_applications')
    .select('id, user_id, full_name, submitted_at')
    .eq('id', applicationId)
    .maybeSingle()

  if (appErr || !app) {
    console.error('Application lookup failed', { appErr, applicationId })
    return new Response(JSON.stringify({ error: 'Application not found' }), {
      status: 404,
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
  for (const row of adminRows ?? []) {
    try {
      const { data: u } = await supabase.auth.admin.getUserById(row.user_id)
      const email = u?.user?.email
      if (!email) continue

      const { error: invokeErr } = await supabase.functions.invoke(
        'send-transactional-email',
        {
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

  return new Response(JSON.stringify({ success: true, sent, failed }), {
    status: 200,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  })
})
