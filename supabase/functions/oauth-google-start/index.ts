
import { verifyJwt } from "../_shared/auth.ts";import { z } from 'https://esm.sh/zod@3.23.8'
import {
  corsHeaders,
  json,
  signOAuthState,
  getUserClient,
  validateRedirectOrigin,
} from '../_shared/oauth.ts'
import { checkRateLimit } from '../_shared/rate-limit.ts'

const Body = z.object({
  origin: z.string().url().max(512),
})

const GOOGLE_SCOPE = 'https://www.googleapis.com/auth/calendar.events'
const CALLBACK_PATH = '/integrations/google/callback'

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })
  try {
    const auth = req.headers.get('Authorization')
    if (!auth) return json({ error: 'unauthenticated' }, 401)

    const userClient = getUserClient(auth)
    const { data: { user } } = await verifyJwt(req.headers.get('Authorization'))
    if (!user) return json({ error: 'unauthenticated' }, 401)

    const rl = await checkRateLimit(`oauth-google-start:user:${user.id}`, 10, 60)
    if (!rl.allowed) return json({ error: 'Too many requests' }, 429)

    const parsed = Body.safeParse(await req.json())
    if (!parsed.success) return json({ error: 'bad_request', detail: parsed.error.flatten() }, 400)

    const { origin } = parsed.data
    if (!validateRedirectOrigin(origin)) {
      return json({ error: 'invalid_redirect_origin' }, 400)
    }

    const clientId = Deno.env.get('GOOGLE_OAUTH_CLIENT_ID')
    if (!clientId) return json({ error: 'google_not_configured' }, 500)

    const redirectUri = `${origin}${CALLBACK_PATH}`
    const state = await signOAuthState('google', user.id)

    const params = new URLSearchParams({
      client_id: clientId,
      redirect_uri: redirectUri,
      response_type: 'code',
      scope: GOOGLE_SCOPE,
      access_type: 'offline',
      prompt: 'consent',
      state,
    })

    return json({
      url: `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`,
      redirect_uri: redirectUri,
    })
  } catch (e) {
    console.error('oauth-google-start error', e)
    return json({ error: 'internal_error' }, 500)
  }
})
