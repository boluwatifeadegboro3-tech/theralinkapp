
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

const GOOGLE_TOKEN_URL = 'https://oauth2.googleapis.com/token'
const GOOGLE_USERINFO_URL = 'https://www.googleapis.com/oauth2/v2/userinfo'

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })
  try {
    const auth = req.headers.get('Authorization')
    if (!auth) return json({ error: 'unauthenticated' }, 401)

    const userClient = getUserClient(auth)
    const { data: { user } } = await verifyJwt(req.headers.get('Authorization'))
    if (!user) return json({ error: 'unauthenticated' }, 401)

    const rl = await checkRateLimit(`oauth-google-callback:user:${user.id}`, 10, 60)
    if (!rl.allowed) return json({ error: 'Too many requests' }, 429)

    const parsed = Body.safeParse(await req.json())
    if (!parsed.success) return json({ error: 'bad_request', detail: parsed.error.flatten() }, 400)
    const { code, state, redirect_uri } = parsed.data

    const stateData = await verifyOAuthState(state)
    if (stateData.user_id !== user.id || stateData.provider !== 'google') {
      return json({ error: 'invalid_state_user' }, 400)
    }

    const clientId = Deno.env.get('GOOGLE_OAUTH_CLIENT_ID')!
    const clientSecret = Deno.env.get('GOOGLE_OAUTH_CLIENT_SECRET')!
    const redirectUri = redirect_uri || 'https://theralinkapp.me/integrations/google/callback'

    const tokenRes = await fetch(GOOGLE_TOKEN_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code,
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: redirectUri,
        grant_type: 'authorization_code',
      }),
    })
    const tokenBody = await tokenRes.json()
    if (!tokenRes.ok) {
      console.error('google token exchange failed', tokenBody)
      return json({ error: 'token_exchange_failed', provider_detail: tokenBody }, 400)
    }

    const accessToken = tokenBody.access_token as string
    const refreshToken = (tokenBody.refresh_token as string) || ''
    const expiresIn = tokenBody.expires_in as number
    const scope = (tokenBody.scope as string) || ''

    const userinfoRes = await fetch(GOOGLE_USERINFO_URL, {
      headers: { Authorization: `Bearer ${accessToken}` },
    })
    const userinfo = await userinfoRes.json()
    const accountEmail = userinfo.email || null

    const admin = getAdminClient()
    const { error: upsertErr } = await admin
      .from('therapist_oauth_connections')
      .upsert({
        therapist_user_id: user.id,
        provider: 'google',
        access_token: await encryptToken(accessToken),
        refresh_token: await encryptToken(refreshToken),
        expires_at: new Date(Date.now() + expiresIn * 1000).toISOString(),
        scope,
        account_email: accountEmail,
        updated_at: new Date().toISOString(),
      }, { onConflict: 'therapist_user_id,provider' })

    if (upsertErr) {
      console.error('google connection upsert failed', upsertErr)
      return json({ error: 'store_failed' }, 500)
    }

    return json({ ok: true, account_email: accountEmail })
  } catch (e) {
    console.error('oauth-google-callback error', e)
    return json({ error: 'internal_error', detail: e instanceof Error ? e.message : undefined }, 500)
  }
})
