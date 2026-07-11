import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.45.0'

export const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}

export const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  })

export function getAdminClient() {
  const supabaseUrl = Deno.env.get('SUPABASE_URL')!
  const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
  return createClient(supabaseUrl, serviceKey)
}

export function getUserClient(authHeader: string) {
  const supabaseUrl = Deno.env.get('SUPABASE_URL')!
  const anonKey = Deno.env.get('SUPABASE_ANON_KEY')!
  return createClient(supabaseUrl, anonKey, {
    global: { headers: { Authorization: authHeader } },
  })
}

function base64urlEncode(buf: ArrayBuffer): string {
  const binary = Array.from(new Uint8Array(buf)).map((b) => String.fromCharCode(b)).join('')
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

function base64urlDecode(s: string): Uint8Array {
  const normalized = s.replace(/-/g, '+').replace(/_/g, '/').padEnd(s.length + ((4 - (s.length % 4)) % 4), '=')
  const binary = atob(normalized)
  return Uint8Array.from(binary.split('').map((c) => c.charCodeAt(0)))
}

const enc = new TextEncoder()
const dec = new TextDecoder()

async function getSigningKey(): Promise<CryptoKey> {
  const secret = Deno.env.get('OAUTH_STATE_SECRET')
  if (!secret) throw new Error('OAUTH_STATE_SECRET is not configured')
  return await crypto.subtle.importKey(
    'raw',
    enc.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign', 'verify'],
  )
}

async function getEncryptionKey(): Promise<CryptoKey> {
  const secret = Deno.env.get('OAUTH_TOKEN_ENCRYPTION_KEY')
  if (!secret) throw new Error('OAUTH_TOKEN_ENCRYPTION_KEY is not configured')
  return await crypto.subtle.importKey(
    'raw',
    enc.encode(secret),
    { name: 'AES-GCM' },
    false,
    ['encrypt', 'decrypt'],
  )
}

export async function signOAuthState(provider: 'google' | 'zoom', userId: string): Promise<string> {
  const payload = JSON.stringify({ u: userId, p: provider, t: Date.now() })
  const data = enc.encode(payload)
  const key = await getSigningKey()
  const sig = await crypto.subtle.sign('HMAC', key, data)
  return `${base64urlEncode(data)}.${base64urlEncode(sig)}`
}

export async function verifyOAuthState(state: string): Promise<{ user_id: string; provider: 'google' | 'zoom'; ts: number }> {
  const [payloadB64, sigB64] = state.split('.')
  if (!payloadB64 || !sigB64) throw new Error('invalid_state')
  const payloadBytes = base64urlDecode(payloadB64)
  const sig = base64urlDecode(sigB64)
  const key = await getSigningKey()
  const valid = await crypto.subtle.verify('HMAC', key, sig, payloadBytes)
  if (!valid) throw new Error('invalid_state_signature')
  const parsed = JSON.parse(dec.decode(payloadBytes))
  const TEN_MIN = 10 * 60 * 1000
  if (typeof parsed.t !== 'number' || Date.now() - parsed.t > TEN_MIN) throw new Error('state_expired')
  return { user_id: parsed.u, provider: parsed.p, ts: parsed.t }
}

export async function encryptToken(plaintext: string): Promise<string> {
  if (!plaintext) return ''
  const iv = crypto.getRandomValues(new Uint8Array(12))
  const key = await getEncryptionKey()
  const ciphertext = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, enc.encode(plaintext))
  return `${base64urlEncode(iv)}.${base64urlEncode(ciphertext)}`
}

export async function decryptToken(ciphertext: string): Promise<string> {
  if (!ciphertext) return ''
  const [ivB64, cipherB64] = ciphertext.split('.')
  if (!ivB64 || !cipherB64) throw new Error('invalid_ciphertext')
  const iv = base64urlDecode(ivB64)
  const data = base64urlDecode(cipherB64)
  const key = await getEncryptionKey()
  const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, key, data)
  return dec.decode(plain)
}

const GOOGLE_TOKEN_URL = 'https://oauth2.googleapis.com/token'
const ZOOM_TOKEN_URL = 'https://zoom.us/oauth/token'

function tokenExpiryISO(expiresInSeconds: number): string {
  return new Date(Date.now() + expiresInSeconds * 1000).toISOString()
}

export async function refreshGoogleToken(refreshToken: string) {
  const clientId = Deno.env.get('GOOGLE_OAUTH_CLIENT_ID')!
  const clientSecret = Deno.env.get('GOOGLE_OAUTH_CLIENT_SECRET')!
  const res = await fetch(GOOGLE_TOKEN_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      client_id: clientId,
      client_secret: clientSecret,
      refresh_token: refreshToken,
      grant_type: 'refresh_token',
    }),
  })
  const body = await res.json()
  if (!res.ok) throw new Error(`google_refresh_failed: ${JSON.stringify(body)}`)
  return {
    access_token: body.access_token as string,
    expires_at: tokenExpiryISO(body.expires_in as number),
    scope: (body.scope as string) || '',
  }
}

export async function refreshZoomToken(refreshToken: string) {
  const clientId = Deno.env.get('ZOOM_OAUTH_CLIENT_ID')!
  const clientSecret = Deno.env.get('ZOOM_OAUTH_CLIENT_SECRET')!
  const basic = btoa(`${clientId}:${clientSecret}`)
  const res = await fetch(ZOOM_TOKEN_URL, {
    method: 'POST',
    headers: {
      Authorization: `Basic ${basic}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: new URLSearchParams({
      grant_type: 'refresh_token',
      refresh_token: refreshToken,
    }),
  })
  const body = await res.json()
  if (!res.ok) throw new Error(`zoom_refresh_failed: ${JSON.stringify(body)}`)
  return {
    access_token: body.access_token as string,
    refresh_token: (body.refresh_token as string) || refreshToken,
    expires_at: tokenExpiryISO(body.expires_in as number),
    scope: (body.scope as string) || '',
  }
}

export async function getValidAccessToken(
  provider: 'google' | 'zoom',
  therapistUserId: string,
  admin: ReturnType<typeof getAdminClient>,
  thresholdMinutes = 5,
): Promise<string> {
  const { data: row } = await admin
    .from('therapist_oauth_connections')
    .select('*')
    .eq('therapist_user_id', therapistUserId)
    .eq('provider', provider)
    .single()
  if (!row) throw new Error(`no_${provider}_connection`)

  const threshold = new Date(Date.now() + thresholdMinutes * 60 * 1000).toISOString()
  const accessToken = await decryptToken(row.access_token)

  if (row.expires_at && row.expires_at > threshold) {
    return accessToken
  }

  if (!row.refresh_token) throw new Error(`no_${provider}_refresh_token`)
  const refreshToken = await decryptToken(row.refresh_token)

  const refreshed = provider === 'google'
    ? await refreshGoogleToken(refreshToken)
    : await refreshZoomToken(refreshToken)

  const update: Record<string, unknown> = {
    access_token: await encryptToken(refreshed.access_token),
    expires_at: refreshed.expires_at,
    scope: refreshed.scope || row.scope,
    updated_at: new Date().toISOString(),
  }
  if ('refresh_token' in refreshed && refreshed.refresh_token && refreshed.refresh_token !== refreshToken) {
    update.refresh_token = await encryptToken(refreshed.refresh_token)
  }

  const { error } = await admin.from('therapist_oauth_connections').update(update).eq('id', row.id)
  if (error) throw new Error(`token_save_failed: ${error.message}`)

  return refreshed.access_token
}

export function validateRedirectOrigin(origin: string): boolean {
  try {
    const url = new URL(origin)
    const host = url.host
    const isAllowed =
      host === 'theralinkapp.me' ||
      host === 'www.theralinkapp.me' ||
      host.endsWith('.lovable.app') ||
      host.endsWith('.lovableproject.com') ||
      host.endsWith('.lovable.dev') ||
      (host === 'localhost' && url.protocol === 'http:' && url.port === '8080')
    return isAllowed && (url.protocol === 'https:' || url.protocol === 'http:')
  } catch {
    return false
  }
}
