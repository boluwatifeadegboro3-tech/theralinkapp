// Small delivery adapter so the reminder logic never talks to a push
// provider directly. Today this is web push (VAPID); swapping in FCM later
// only means adding another `deliver` implementation here.
import { encode as base64UrlEncode } from "https://deno.land/std@0.168.0/encoding/base64url.ts";

export interface PushSubscriptionRow {
  id: string;
  user_id: string;
  endpoint: string;
  p256dh: string;
  auth: string;
}

export interface PushMessage {
  title: string;
  body: string;
  url: string;
  tag: string;
  icon?: string;
}

export interface DeliveryResult {
  success: boolean;
  /** true when the subscription is gone and should be deleted. */
  stale: boolean;
  status: number;
}

export interface PushSender {
  deliver(sub: PushSubscriptionRow, message: PushMessage): Promise<DeliveryResult>;
}

async function importVapidKeys(publicKeyB64: string, privateKeyB64: string) {
  const padding = "=".repeat((4 - (publicKeyB64.length % 4)) % 4);
  const b64 = (publicKeyB64 + padding).replace(/-/g, "+").replace(/_/g, "/");
  const rawPublic = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));

  const privateKey = await crypto.subtle.importKey(
    "jwk",
    {
      kty: "EC",
      crv: "P-256",
      x: base64UrlEncode(rawPublic.slice(1, 33)),
      y: base64UrlEncode(rawPublic.slice(33, 65)),
      d: privateKeyB64,
    },
    { name: "ECDSA", namedCurve: "P-256" },
    false,
    ["sign"],
  );

  return { privateKey, publicKeyRaw: rawPublic };
}

async function vapidAuthHeader(
  endpoint: string,
  subject: string,
  publicKeyRaw: Uint8Array,
  privateKey: CryptoKey,
) {
  const audience = new URL(endpoint).origin;
  const now = Math.floor(Date.now() / 1000);
  const encoder = new TextEncoder();

  const headerB64 = base64UrlEncode(encoder.encode(JSON.stringify({ typ: "JWT", alg: "ES256" })));
  const payloadB64 = base64UrlEncode(
    encoder.encode(JSON.stringify({ aud: audience, exp: now + 12 * 3600, sub: subject })),
  );
  const unsignedToken = `${headerB64}.${payloadB64}`;

  const signature = await crypto.subtle.sign(
    { name: "ECDSA", hash: "SHA-256" },
    privateKey,
    encoder.encode(unsignedToken),
  );

  const sigBytes = new Uint8Array(signature);
  let r: Uint8Array;
  let s: Uint8Array;
  if (sigBytes.length === 64) {
    r = sigBytes.slice(0, 32);
    s = sigBytes.slice(32, 64);
  } else {
    const rLen = sigBytes[3];
    const rStart = 4;
    const rBytes = sigBytes.slice(rStart, rStart + rLen);
    const sLen = sigBytes[rStart + rLen + 1];
    const sBytes = sigBytes.slice(rStart + rLen + 2, rStart + rLen + 2 + sLen);
    const pad = (b: Uint8Array) =>
      b.length > 32 ? b.slice(b.length - 32) : new Uint8Array([...new Array(32 - b.length).fill(0), ...b]);
    r = pad(rBytes);
    s = pad(sBytes);
  }

  const rawSig = new Uint8Array(64);
  rawSig.set(r, 0);
  rawSig.set(s, 32);

  return `vapid t=${unsignedToken}.${base64UrlEncode(rawSig)}, k=${base64UrlEncode(publicKeyRaw)}`;
}

export async function createWebPushSender(): Promise<PushSender> {
  const publicKey = Deno.env.get("VAPID_PUBLIC_KEY")!;
  const privateKey = Deno.env.get("VAPID_PRIVATE_KEY")!;
  const subject = Deno.env.get("VAPID_SUBJECT") || "mailto:info@theralinkapp.me";
  const keys = await importVapidKeys(publicKey, privateKey);

  return {
    async deliver(sub, message) {
      try {
        const authorization = await vapidAuthHeader(
          sub.endpoint,
          subject,
          keys.publicKeyRaw,
          keys.privateKey,
        );
        const response = await fetch(sub.endpoint, {
          method: "POST",
          headers: {
            Authorization: authorization,
            "Content-Type": "application/json",
            TTL: "86400",
          },
          body: JSON.stringify({ icon: "/favicon.ico", ...message }),
        });
        return {
          success: response.ok,
          stale: response.status === 404 || response.status === 410,
          status: response.status,
        };
      } catch (_err) {
        return { success: false, stale: false, status: 0 };
      }
    },
  };
}

/** Local hour (0-23) for a timezone, falling back to UTC. */
export function localHour(timezone: string | null | undefined, at = new Date()): number {
  try {
    return Number(
      new Intl.DateTimeFormat("en-GB", {
        hour: "numeric",
        hour12: false,
        timeZone: timezone || "UTC",
      }).format(at),
    );
  } catch {
    return at.getUTCHours();
  }
}

/** Local weekday (0 = Sunday) for a timezone, falling back to UTC. */
export function localWeekday(timezone: string | null | undefined, at = new Date()): number {
  const names = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  try {
    const label = new Intl.DateTimeFormat("en-GB", {
      weekday: "short",
      timeZone: timezone || "UTC",
    }).format(at);
    const idx = names.indexOf(label.slice(0, 3));
    return idx >= 0 ? idx : at.getUTCDay();
  } catch {
    return at.getUTCDay();
  }
}
