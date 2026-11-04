
import { verifyJwt } from "../_shared/auth.ts";
import { z } from 'https://esm.sh/zod@3.23.8'
import {
  corsHeaders,
  json,
  getUserClient,
  getAdminClient,
  getValidAccessToken,
} from '../_shared/oauth.ts'
import { checkRateLimit } from '../_shared/rate-limit.ts'

const Body = z.object({
  video_session_id: z.string().uuid().min(1),
  action: z.enum(['create', 'cancel']),
})

const ZOOM_MEETINGS_URL = 'https://api.zoom.us/v2/users/me/meetings'
const GOOGLE_CALENDAR_EVENTS_URL = 'https://www.googleapis.com/calendar/v3/calendars/primary/events'

function toISOUTC(date: Date): string {
  return date.toISOString()
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })
  try {
    const auth = req.headers.get('Authorization')
    if (!auth) return json({ error: 'unauthenticated' }, 401)

    const userClient = getUserClient(auth)
    const { data: { user } } = await verifyJwt(req.headers.get('Authorization'))
    if (!user) return json({ error: 'unauthenticated' }, 401)

    const rl = await checkRateLimit(`sync-video-session-integrations:user:${user.id}`, 10, 60)
    if (!rl.allowed) return json({ error: 'Too many requests' }, 429)

    const parsed = Body.safeParse(await req.json())
    if (!parsed.success) return json({ error: 'bad_request', detail: parsed.error.flatten() }, 400)
    const { video_session_id, action } = parsed.data

    const admin = getAdminClient()

    const { data: session, error: sessionErr } = await admin
      .from('therapist_client_video_sessions')
      .select('*')
      .eq('id', video_session_id)
      .single()
    if (sessionErr || !session) return json({ error: 'session_not_found' }, 404)

    const { data: link } = await admin
      .from('therapist_clients')
      .select('therapist_user_id')
      .eq('id', session.therapist_client_id)
      .single()
    if (link?.therapist_user_id !== user.id) return json({ error: 'forbidden' }, 403)

    const result: { zoom_url?: string; calendar_event_id?: string; skipped?: string[] } = { skipped: [] }

    if (action === 'create') {
      // Zoom: create meeting if connected
      try {
        const zoomToken = await getValidAccessToken('zoom', user.id, admin)
        const start = new Date(session.scheduled_for)
        const zoomRes = await fetch(ZOOM_MEETINGS_URL, {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${zoomToken}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            topic: 'Theralink Session',
            type: 2,
            start_time: toISOUTC(start),
            duration: session.duration_minutes || 60,
            timezone: 'UTC',
            agenda: session.notes || undefined,
            settings: {
              join_before_host: true,
              waiting_room: false,
              mute_upon_entry: true,
            },
          }),
        })
        const zoomBody = await zoomRes.json()
        if (!zoomRes.ok) {
          console.error('Zoom meeting creation failed', zoomBody)
          result.skipped!.push(`zoom: ${zoomBody.message || zoomRes.status}`)
        } else {
          result.zoom_url = zoomBody.join_url as string
          await admin
            .from('therapist_client_video_sessions')
            .update({ join_url: result.zoom_url })
            .eq('id', video_session_id)
        }
      } catch (e) {
        console.error('Zoom integration skipped', e)
        result.skipped!.push('zoom: not_connected_or_refresh_failed')
      }

      // Google Calendar: create event if connected
      try {
        const googleToken = await getValidAccessToken('google', user.id, admin)
        const start = new Date(session.scheduled_for)
        const end = new Date(start.getTime() + (session.duration_minutes || 60) * 60_000)
        const gcalRes = await fetch(GOOGLE_CALENDAR_EVENTS_URL, {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${googleToken}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            summary: 'Theralink Session',
            description: session.notes || 'Video session scheduled via Theralink',
            start: { dateTime: toISOUTC(start), timeZone: 'UTC' },
            end: { dateTime: toISOUTC(end), timeZone: 'UTC' },
            reminders: { useDefault: true },
          }),
        })
        const gcalBody = await gcalRes.json()
        if (!gcalRes.ok) {
          console.error('Google Calendar event creation failed', gcalBody)
          result.skipped!.push(`google_calendar: ${gcalBody.error?.message || gcalRes.status}`)
        } else {
          result.calendar_event_id = gcalBody.id as string
          await admin
            .from('therapist_client_video_sessions')
            .update({ calendar_event_id: result.calendar_event_id })
            .eq('id', video_session_id)
        }
      } catch (e) {
        console.error('Google Calendar integration skipped', e)
        result.skipped!.push('google_calendar: not_connected_or_refresh_failed')
      }
    }

    if (action === 'cancel') {
      if (session.calendar_event_id) {
        try {
          const googleToken = await getValidAccessToken('google', user.id, admin)
          const deleteRes = await fetch(`${GOOGLE_CALENDAR_EVENTS_URL}/${session.calendar_event_id}`, {
            method: 'DELETE',
            headers: { Authorization: `Bearer ${googleToken}` },
          })
          if (!deleteRes.ok && deleteRes.status !== 410) {
            const errBody = await deleteRes.text()
            console.error('Google Calendar event deletion failed', errBody)
          } else {
            await admin
              .from('therapist_client_video_sessions')
              .update({ calendar_event_id: null })
              .eq('id', video_session_id)
          }
        } catch (e) {
          console.error('Google Calendar cancellation skipped', e)
        }
      }
    }

    return json({ ok: true, ...result })
  } catch (e) {
    console.error('sync-video-session-integrations error', e)
    return json({ error: 'internal_error', detail: e instanceof Error ? e.message : undefined }, 500)
  }
})
