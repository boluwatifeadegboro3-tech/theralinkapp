
import { verifyJwt } from "../_shared/auth.ts";import { z } from 'https://esm.sh/zod@3.23.8'
import {
  corsHeaders,
  json,
  verifyOAuthState,
  getUserClient,
  getAdminClient,
  encryptToken,
} from '../_shared/oauth.ts'
import { checkRateLimit } from '../_shared/rate-limit.ts'

const Body = z.object({
  code: z.string().min(1).max(512),
  state: z.string().min(1).max(2048),
  redirect_uri: z.string().url().max(512).optional(),
})

const ZOOM_TOKEN_URL = 'https://zoom.us/oauth/token'
const ZOOM_USERINFO_URL = 'https://api.zoom.us/v2/users/me'

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })
  try {
    const auth = req.headers.get('Authorization')
    if (!auth) return json({ error: 'unauthenticated' }, 401)

    const userClient = getUserClient(auth)
    const { data: { user } } = await verifyJwt(req.headers.get('Authorization'))
    if (!user) return json({ error: 'unauthenticated' }, 401)

    const rl = await checkRateLimit(`oauth-zoom-callback:user:${user.id}`, 10, 60)
    if (!rl.allowed) return json({ error: 'Too many requests' }, 429)

    const parsed = Body.safeParse(await req.json())
    if (!parsed.success) return json({ error: 'bad_request', detail: parsed.error.flatten() }, 400)
    const { code, state, redirect_uri } = parsed.data

    const stateData = await verifyOAuthState(state)
    if (stateData.user_id !== user.id || stateData.provider !== 'zoom') {
      return json({ error: 'invalid_state_user' }, 400)
    }

    const clientId = Deno.env.get('ZOOM_OAUTH_CLIENT_ID')!
    const clientSecret = Deno.env.get('ZOOM_OAUTH_CLIENT_SECRET')!
    const redirectUri = redirect_uri || 'https://theralinkapp.me/integrations/zoom/callback'
    const basic = btoa(`${clientId}:${clientSecret}`)

    const tokenRes = await fetch(ZOOM_TOKEN_URL, {
      method: 'POST',
      headers: {
        Authorization: `Basic ${basic}`,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({
        code,
        grant_type: 'authorization_code',
        redirect_uri: redirectUri,
      }),
    })
    const tokenBody = await tokenRes.json()
    if (!tokenRes.ok) {
      console.error('zoom token exchange failed', tokenBody)
      return json({ error: 'token_exchange_failed', provider_detail: tokenBody }, 400)
    }

    const accessToken = tokenBody.access_token as string
    const refreshToken = (tokenBody.refresh_token as string) || ''
    const expiresIn = tokenBody.expires_in as number
    const scope = (tokenBody.scope as string) || ''

    const userinfoRes = await fetch(ZOOM_USERINFO_URL, {
      headers: { Authorization: `Bearer ${accessToken}` },
    })
    const userinfo = await userinfoRes.json()
    const accountEmail = userinfo.email || null

    const admin = getAdminClient()
    const { error: upsertErr } = await admin
      .from('therapist_oauth_connections')
      .upsert({
        therapist_user_id: user.id,
        provider: 'zoom',
        access_token: await encryptToken(accessToken),
        refresh_token: await encryptToken(refreshToken),
        expires_at: new Date(Date.now() + expiresIn * 1000).toISOString(),
        scope,
        account_email: accountEmail,
        updated_at: new Date().toISOString(),
      }, { onConflict: 'therapist_user_id,provider' })

    if (upsertErr) {
      console.error('zoom connection upsert failed', upsertErr)
      return json({ error: 'store_failed' }, 500)
    }

    return json({ ok: true, account_email: accountEmail })
  } catch (e) {
    console.error('oauth-zoom-callback error', e)
    return json({ error: 'internal_error', detail: e instanceof Error ? e.message : undefined }, 500)
  }
})
