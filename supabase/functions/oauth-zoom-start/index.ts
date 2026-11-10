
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

const ZOOM_SCOPE = 'user:read meeting:write'
const CALLBACK_PATH = '/integrations/zoom/callback'

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })
  try {
    const auth = req.headers.get('Authorization')
    if (!auth) return json({ error: 'unauthenticated' }, 401)

    const userClient = getUserClient(auth)
    const { data: { user } } = await verifyJwt(req.headers.get('Authorization'))
    if (!user) return json({ error: 'unauthenticated' }, 401)

    const rl = await checkRateLimit(`oauth-zoom-start:user:${user.id}`, 10, 60)
    if (!rl.allowed) return json({ error: 'Too many requests' }, 429)

    const parsed = Body.safeParse(await req.json())
    if (!parsed.success) return json({ error: 'bad_request', detail: parsed.error.flatten() }, 400)

    const { origin } = parsed.data
    if (!validateRedirectOrigin(origin)) {
      return json({ error: 'invalid_redirect_origin' }, 400)
    }

    const clientId = Deno.env.get('ZOOM_OAUTH_CLIENT_ID')
    if (!clientId) return json({ error: 'zoom_not_configured' }, 500)

    const redirectUri = `${origin}${CALLBACK_PATH}`
    const state = await signOAuthState('zoom', user.id)

    const params = new URLSearchParams({
      response_type: 'code',
      client_id: clientId,
      redirect_uri: redirectUri,
      state,
    })
    if (ZOOM_SCOPE) params.set('scope', ZOOM_SCOPE)

    return json({
      url: `https://zoom.us/oauth/authorize?${params.toString()}`,
      redirect_uri: redirectUri,
    })
  } catch (e) {
    console.error('oauth-zoom-start error', e)
    return json({ error: 'internal_error' }, 500)
  }
})
