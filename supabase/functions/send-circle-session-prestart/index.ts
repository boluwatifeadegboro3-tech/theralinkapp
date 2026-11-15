import "../_shared/admin-only-delivery.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

async function sendWebPush(subscription: { endpoint: string; p256dh: string; auth: string }, payload: string, vapidKeys: { publicKey: string; privateKey: string; subject: string }) {
  const { endpoint, p256dh, auth } = subscription;

  // Build VAPID JWT
  const url = new URL(endpoint);
  const audience = `${url.protocol}//${url.hostname}`;
  const expiration = Math.floor(Date.now() / 1000) + 12 * 3600;

  const header = { alg: 'ES256', typ: 'JWT' };
  const claims = { aud: audience, exp: expiration, sub: vapidKeys.subject };

  const encode = (obj: object) => btoa(JSON.stringify(obj)).replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_');
  const headerB64 = encode(header);
  const claimsB64 = encode(claims);
  const signingInput = `${headerB64}.${claimsB64}`;

  // Import private key for signing
  const privateKeyBytes = Uint8Array.from(atob(vapidKeys.privateKey.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
  const cryptoKey = await crypto.subtle.importKey(
    'pkcs8',
    privateKeyBytes,
    { name: 'ECDSA', namedCurve: 'P-256' },
    false,
    ['sign']
  );

  const signatureBuffer = await crypto.subtle.sign(
    { name: 'ECDSA', hash: 'SHA-256' },
    cryptoKey,
    new TextEncoder().encode(signingInput)
  );

  const signatureB64 = btoa(String.fromCharCode(...new Uint8Array(signatureBuffer))).replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_');
  const jwt = `${signingInput}.${signatureB64}`;

  // Encrypt payload using Web Push encryption
  const payloadBytes = new TextEncoder().encode(payload);
  const serverKeyPair = await crypto.subtle.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveKey', 'deriveBits']);
  const serverPublicKeyRaw = await crypto.subtle.exportKey('raw', serverKeyPair.publicKey);

  const clientPublicKeyBytes = Uint8Array.from(atob(p256dh.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
  const clientPublicKey = await crypto.subtle.importKey('raw', clientPublicKeyBytes, { name: 'ECDH', namedCurve: 'P-256' }, false, []);

  const sharedSecret = await crypto.subtle.deriveBits({ name: 'ECDH', public: clientPublicKey }, serverKeyPair.privateKey, 256);

  const authBytes = Uint8Array.from(atob(auth.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
  const salt = crypto.getRandomValues(new Uint8Array(16));

  // HKDF for content encryption key
  const prk = await crypto.subtle.importKey('raw', sharedSecret, { name: 'HKDF' }, false, ['deriveKey', 'deriveBits']);
  const serverPublicKeyRawBytes = new Uint8Array(serverPublicKeyRaw);

  const authInfoLabel = new TextEncoder().encode('Content-Encoding: auth\0');
  const authInfoFull = new Uint8Array(authInfoLabel.length + 1);
  authInfoFull.set(authInfoLabel);

  const prk2 = await crypto.subtle.deriveBits({ name: 'HKDF', hash: 'SHA-256', salt: authBytes, info: authInfoFull }, prk, 256);
  const contentKey = await crypto.subtle.importKey('raw', prk2, { name: 'HKDF' }, false, ['deriveKey', 'deriveBits']);

  const keyLabel = new TextEncoder().encode('Content-Encoding: aesgcm\0');
  const keyInfo = new Uint8Array(keyLabel.length + 1 + 2 + serverPublicKeyRawBytes.length + 2 + clientPublicKeyBytes.length);
  let offset = 0;
  keyInfo.set(keyLabel, offset); offset += keyLabel.length;
  keyInfo[offset++] = 0;
  keyInfo[offset++] = 0;
  keyInfo[offset++] = 65;
  keyInfo.set(serverPublicKeyRawBytes, offset); offset += 65;
  keyInfo[offset++] = 0;
  keyInfo[offset++] = 65;
  keyInfo.set(clientPublicKeyBytes, offset);

  const encryptionKey = await crypto.subtle.deriveBits({ name: 'HKDF', hash: 'SHA-256', salt, info: keyInfo }, contentKey, 128);
  const aesKey = await crypto.subtle.importKey('raw', encryptionKey, 'AES-GCM', false, ['encrypt']);

  const nonceLabel = new TextEncoder().encode('Content-Encoding: nonce\0');
  const nonceInfo = new Uint8Array(nonceLabel.length + 1 + 2 + serverPublicKeyRawBytes.length + 2 + clientPublicKeyBytes.length);
  offset = 0;
  nonceInfo.set(nonceLabel, offset); offset += nonceLabel.length;
  nonceInfo[offset++] = 0;
  nonceInfo[offset++] = 0;
  nonceInfo[offset++] = 65;
  nonceInfo.set(serverPublicKeyRawBytes, offset); offset += 65;
  nonceInfo[offset++] = 0;
  nonceInfo[offset++] = 65;
  nonceInfo.set(clientPublicKeyBytes, offset);

  const nonce = await crypto.subtle.deriveBits({ name: 'HKDF', hash: 'SHA-256', salt, info: nonceInfo }, contentKey, 96);

  // Add padding
  const padded = new Uint8Array(2 + payloadBytes.length);
  padded.set(payloadBytes, 2);
  const encrypted = await crypto.subtle.encrypt({ name: 'AES-GCM', iv: nonce }, aesKey, padded);

  // Build request headers
  const serverPubKeyB64 = btoa(String.fromCharCode(...serverPublicKeyRawBytes)).replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_');
  const saltB64 = btoa(String.fromCharCode(...salt)).replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_');

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      Authorization: `vapid t=${jwt},k=${vapidKeys.publicKey}`,
      'Content-Type': 'application/octet-stream',
      'Content-Encoding': 'aesgcm',
      Encryption: `salt=${saltB64}`,
      'Crypto-Key': `dh=${serverPubKeyB64}`,
      TTL: '86400',
    },
    body: encrypted,
  });

  return response.status;
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { headers: corsHeaders });

  // Authorization: require CRON_SECRET header or service-role bearer
  const _cronSecret = Deno.env.get("CRON_SECRET");
  const _provided = req.headers.get("x-cron-secret");
  const _authHeader = req.headers.get("Authorization") || "";
  const _serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";
  const _isCron = _cronSecret && _provided === _cronSecret;
  const _isService = _serviceKey && _authHeader === `Bearer ${_serviceKey}`;
  if (!_isCron && !_isService) {
    return new Response(JSON.stringify({ error: "Forbidden" }), {
      status: 403,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }


  try {
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
    );

    const vapidPublicKey = Deno.env.get('VAPID_PUBLIC_KEY')!;
    const vapidPrivateKey = Deno.env.get('VAPID_PRIVATE_KEY')!;
    const vapidSubject = Deno.env.get('VAPID_SUBJECT')!;

    // Find circles whose start_time is 28–32 minutes from now (UTC), on today's day_of_week
    const now = new Date();
    const windowStart = new Date(now.getTime() + 28 * 60 * 1000);
    const windowEnd = new Date(now.getTime() + 32 * 60 * 1000);
    const todayDow = now.getUTCDay(); // 0 = Sunday

    // Format as HH:MM for comparison
    const toTimeStr = (d: Date) =>
      `${String(d.getUTCHours()).padStart(2, '0')}:${String(d.getUTCMinutes()).padStart(2, '0')}`;

    const windowStartStr = toTimeStr(windowStart);
    const windowEndStr = toTimeStr(windowEnd);

    const { data: circles, error: circlesError } = await supabase
      .from('circles')
      .select('id, title, start_time, day_of_week')
      .eq('day_of_week', todayDow)
      .gte('start_time', windowStartStr)
      .lte('start_time', windowEndStr);

    if (circlesError) throw circlesError;
    if (!circles || circles.length === 0) {
      return new Response(JSON.stringify({ sent: 0, message: 'No circles starting soon' }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    let totalSent = 0;
    const dedupeWindow = new Date(now.getTime() - 23 * 60 * 60 * 1000).toISOString();

    for (const circle of circles) {
      // Get active members who haven't received a prestart reminder recently
      const { data: members } = await supabase
        .from('circle_members')
        .select('id, user_id, last_prestart_reminder')
        .eq('circle_id', circle.id)
        .in('status', ['active', 'observer'])
        .or(`last_prestart_reminder.is.null,last_prestart_reminder.lt.${dedupeWindow}`);

      if (!members || members.length === 0) continue;

      const userIds = members.map((m: { user_id: string }) => m.user_id);
      const memberIds = members.map((m: { id: string }) => m.id);

      // Get push subscriptions for these users
      const { data: subscriptions } = await supabase
        .from('push_subscriptions')
        .select('user_id, endpoint, p256dh, auth')
        .in('user_id', userIds);

      if (!subscriptions || subscriptions.length === 0) continue;

      const payload = JSON.stringify({
        title: '🟢 Session Starting Soon',
        body: `Your circle "${circle.title}" begins in 30 minutes.`,
        url: '/circles',
      });

      for (const sub of subscriptions) {
        try {
          await sendWebPush(
            { endpoint: sub.endpoint, p256dh: sub.p256dh, auth: sub.auth },
            payload,
            { publicKey: vapidPublicKey, privateKey: vapidPrivateKey, subject: vapidSubject }
          );
          totalSent++;
        } catch (e) {
          console.error(`Push failed for user ${sub.user_id}:`, e);
        }
      }

      // Update last_prestart_reminder for these members
      await supabase
        .from('circle_members')
        .update({ last_prestart_reminder: now.toISOString() })
        .in('id', memberIds);
    }

    return new Response(JSON.stringify({ sent: totalSent, circles: circles.length }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('Error in send-circle-session-prestart:', error);
    return new Response(JSON.stringify({ error: String(error) }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
