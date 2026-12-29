// Cancels or reschedules a session_requests row (pending or confirmed),
// keeping the matching therapist_client_video_sessions row in sync, and
// notifies whichever party didn't initiate the change (bell + email).
//
// This is the one place that performs this dual-table update — it replaces
// three previously-divergent call sites:
//   - MyTherapist.tsx's client-side pending-cancel (which silently did
//     nothing: session_requests has no client UPDATE RLS policy at all, so
//     that direct .update() call always affected 0 rows without erroring)
//   - SessionRequestsCard.tsx's cancelClientSession (therapist-side, correct
//     dual-table logic, now centralized here)
//   - TherapistSessionsView.tsx's own independent cancelSession (which only
//     touched therapist_client_video_sessions and never synced back to
//     session_requests or notified anyone)
//
// Because the client has no RLS-permitted write path on session_requests,
// every update here goes through the service-role client with an explicit
// application-level authorization check instead of relying on RLS.
import { invokeAppEmail } from '../_shared/send-app-email.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.45.0'
import { z } from 'https://esm.sh/zod@3.23.8'
import { verifyJwt } from '../_shared/auth.ts'
import { checkRateLimit, ipPrefixFromRequest } from '../_shared/rate-limit.ts'
import { shouldAutoRefund } from '../_shared/cancellation-policy.ts'
import { refundSessionCharge } from '../_shared/refund-session-charge.ts'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}

const json = (body: Record<string, unknown>, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })

const Body = z.object({
  session_request_id: z.string().uuid().optional(),
  video_session_id: z.string().uuid().optional(),
  reason: z.enum(['cancel', 'reschedule']).default('cancel'),
}).refine((b) => b.session_request_id || b.video_session_id, { message: 'missing_id' })

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })
  try {
    const { data: { user } } = await verifyJwt(req.headers.get('Authorization'))
    if (!user) return json({ error: 'unauthenticated' }, 401)

    const parsed = Body.safeParse(await req.json())
    if (!parsed.success) return json({ error: 'bad_request' }, 400)
    const { session_request_id, video_session_id, reason } = parsed.data

    const ipPrefix = ipPrefixFromRequest(req)
    const rl = await checkRateLimit(`cancel-session:user:${user.id}`, 30, 3600)
    const rlIp = await checkRateLimit(`cancel-session:ip:${ipPrefix}`, 60, 3600)
    if (!rl.allowed || !rlIp.allowed) {
      return json({ error: 'rate_limited' }, 429)
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL')!
    const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    const admin = createClient(supabaseUrl, serviceKey)

    // Resolve both rows (whichever side wasn't given), via the therapist_client_id
    // + matching timestamp — the only link between the two tables.
    let reqRow: { id: string; therapist_client_id: string; proposed_time: string; status: string } | null = null
    let vsRow: { id: string; therapist_client_id: string; scheduled_for: string; status: string } | null = null

    if (session_request_id) {
      const { data } = await admin.from('session_requests')
        .select('id, therapist_client_id, proposed_time, status')
        .eq('id', session_request_id).maybeSingle()
      reqRow = data
      if (reqRow) {
        const { data: vs } = await admin.from('therapist_client_video_sessions')
          .select('id, therapist_client_id, scheduled_for, status')
          .eq('therapist_client_id', reqRow.therapist_client_id)
          .eq('scheduled_for', new Date(reqRow.proposed_time).toISOString())
          .eq('status', 'scheduled')
          .maybeSingle()
        vsRow = vs
      }
    } else if (video_session_id) {
      const { data } = await admin.from('therapist_client_video_sessions')
        .select('id, therapist_client_id, scheduled_for, status')
        .eq('id', video_session_id).maybeSingle()
      vsRow = data
      if (vsRow) {
        const { data: sr } = await admin.from('session_requests')
          .select('id, therapist_client_id, proposed_time, status')
          .eq('therapist_client_id', vsRow.therapist_client_id)
          .eq('proposed_time', vsRow.scheduled_for)
          .eq('status', 'confirmed')
          .maybeSingle()
        reqRow = sr
      }
    }

    if (!reqRow && !vsRow) return json({ error: 'not_found' }, 404)

    const therapistClientId = (reqRow ?? vsRow)!.therapist_client_id
    const { data: tc } = await admin.from('therapist_clients')
      .select('therapist_user_id, client_user_id')
      .eq('id', therapistClientId)
      .maybeSingle()
    if (!tc) return json({ error: 'not_found' }, 404)

    const isTherapist = user.id === tc.therapist_user_id
    const isClient = user.id === tc.client_user_id
    if (!isTherapist && !isClient) return json({ error: 'forbidden' }, 403)

    if (reqRow && !['pending', 'confirmed'].includes(reqRow.status)) {
      return json({ error: 'already_handled' }, 409)
    }
    if (!reqRow && vsRow && vsRow.status !== 'scheduled') {
      return json({ error: 'already_handled' }, 409)
    }

    if (reqRow) {
      const targetStatus = reason === 'reschedule' ? 'rescheduled' : 'cancelled'
      const { data: updated } = await admin.from('session_requests')
        .update({ status: targetStatus })
        .eq('id', reqRow.id)
        .in('status', ['pending', 'confirmed'])
        .select('id')
      if (!updated || updated.length === 0) return json({ error: 'already_handled' }, 409)
    }

    if (vsRow) {
      const { data: closed } = await admin.from('therapist_client_video_sessions')
        .update({ status: 'cancelled' })
        .eq('id', vsRow.id)
        .eq('status', 'scheduled')
        .select('id')
      // Nothing changed and no request was closed either: someone already
      // cancelled this, so nobody is refunded or told a second time.
      if (!reqRow && (!closed || closed.length === 0)) return json({ error: 'already_handled' }, 409)
    }

    // Paid booking refund policy: therapist cancels -> full refund; client cancels
    // 24h+ ahead -> full refund; later -> fee kept (therapist may refund manually).
    let refunded = false
    let feeKept = false
    if (vsRow) {
      const { data: paid } = await admin.from('session_charges')
        .select('id').eq('video_session_id', vsRow.id).eq('paid_status', 'paid').eq('paid_via', 'card').is('refunded_at', null)
      for (const c of paid ?? []) {
        if (shouldAutoRefund(isTherapist ? 'therapist' : 'client', new Date(vsRow.scheduled_for))) {
          try { refunded = (await refundSessionCharge(admin, c.id, isTherapist ? 'Therapist cancelled' : 'Cancelled 24+ hours ahead')) || refunded }
          catch (e) { console.error('refund failed', e instanceof Error ? e.message : e) }
        } else {
          feeKept = true
          await admin.from('session_charges').update({ notes: 'Late cancellation: fee kept' }).eq('id', c.id)
        }
      }
    }

    // A paid request withdrawn or cancelled before the therapist accepted it is
    // always refunded in full: no session was ever booked.
    if (reqRow && reqRow.status === 'pending') {
      const { data: paidReq } = await admin.from('session_charges')
        .select('id').eq('session_request_id', reqRow.id).eq('paid_status', 'paid').eq('paid_via', 'card').is('refunded_at', null)
      for (const c of paidReq ?? []) {
        try { refunded = (await refundSessionCharge(admin, c.id, isTherapist ? 'Therapist cancelled the request' : 'Request withdrawn before it was accepted')) || refunded }
        catch (e) { console.error('refund failed', e instanceof Error ? e.message : e) }
      }
    }

    // Notify whichever party did not initiate the change.
    const [{ data: client }, { data: therapist }] = await Promise.all([
      admin.from('profiles').select('email, nickname').eq('id', tc.client_user_id).single(),
      admin.from('profiles').select('email, nickname').eq('id', tc.therapist_user_id).single(),
    ])

    const sessionTime = reqRow?.proposed_time ?? vsRow?.scheduled_for
    const whenText = sessionTime
      ? new Date(sessionTime).toLocaleString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })
      : ''
    // Written out in full so each language can order it its own way (see email-words).
    const sentence = reason === 'reschedule'
      ? '{{name}} asked to reschedule the session on {{when}}.'
      : '{{name}} asked to cancel the session on {{when}}.'
    const inApp = (name: string) => sentence.replace('{{name}}', name).replace('{{when}}', whenText)

    let emailed = false
    if (isClient) {
      const title = reason === 'reschedule' ? 'Your client requested a reschedule' : 'A session was cancelled'
      const body = inApp(client?.nickname || 'Your client')
      if (therapist?.email) {
        const { error: mailError } = await invokeAppEmail({
          headers: { 'x-cron-secret': Deno.env.get('CRON_SECRET') ?? '' },
          body: {
            templateName: 'app-notification',
            recipientEmail: therapist.email,
            idempotencyKey: `cancel-session-${reqRow?.id ?? vsRow?.id}-therapist`,
            templateData: { title, body: sentence, values: { name: client?.nickname || 'Your client' }, at: sessionTime ?? undefined, url: 'https://theralinkapp.me/therapist?tab=sessions' },
          },
        })
        emailed = !mailError
      }
      await admin.from('notifications').insert({
        user_id: tc.therapist_user_id,
        kind: 'session_request_cancelled',
        title,
        body,
        route: '/therapist?tab=sessions',
        emailed_at: emailed ? new Date().toISOString() : null, // otherwise the email sweep sends it
        data: { request_id: reqRow?.id ?? null },
      })
    } else {
      const title = reason === 'reschedule' ? 'Your therapist requested a reschedule' : 'A session was cancelled'
      const body = inApp(therapist?.nickname || 'Your therapist')
      if (client?.email) {
        const { error: mailError } = await invokeAppEmail({
          headers: { 'x-cron-secret': Deno.env.get('CRON_SECRET') ?? '' },
          body: {
            templateName: 'app-notification',
            recipientEmail: client.email,
            idempotencyKey: `cancel-session-${reqRow?.id ?? vsRow?.id}-client`,
            templateData: { title, body: sentence, values: { name: therapist?.nickname || 'Your therapist' }, at: sessionTime ?? undefined, url: 'https://theralinkapp.me/my-therapist' },
          },
        })
        emailed = !mailError
      }
      await admin.from('notifications').insert({
        user_id: tc.client_user_id,
        kind: 'session_request_cancelled',
        title,
        body,
        route: '/my-therapist',
        emailed_at: emailed ? new Date().toISOString() : null, // otherwise the email sweep sends it
        data: { request_id: reqRow?.id ?? null },
      })
    }

    return json({ ok: true, refunded, fee_kept: feeKept })
  } catch (e) {
    console.error('cancel-session error', e)
    return json({ error: 'internal_error' }, 500)
  }
})
