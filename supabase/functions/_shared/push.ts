// Small delivery adapter so the reminder logic never talks to a push
// provider directly. Today this is web push (VAPID); swapping in FCM later
// only means adding another `deliver` implementation here.
import { encode as stdBase64UrlEncode } from "https://deno.land/std@0.168.0/encoding/base64url.ts";
import { encryptPushPayload } from "./push-encrypt.ts";

export function base64UrlEncode(data: Uint8Array | ArrayBuffer | string): string {
  if (typeof data === "string") return stdBase64UrlEncode(data);
  const bytes = data instanceof Uint8Array ? data : new Uint8Array(data);
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  return stdBase64UrlEncode(copy.buffer as ArrayBuffer);
}

/**
 * Only real browser push services may receive server-signed push requests.
 * Endpoints are user-writable, so anything else (internal hosts, arbitrary
 * URLs) is refused before any network request is made.
 */
const ALLOWED_PUSH_HOST_SUFFIXES = [
  "fcm.googleapis.com",
  "android.googleapis.com",
  "push.apple.com",
  "push.services.mozilla.com",
  "notify.windows.com",
];

export function isAllowedPushEndpoint(endpoint: unknown): boolean {
  if (typeof endpoint !== "string" || endpoint.length > 2048) return false;
  let url: URL;
  try {
    url = new URL(endpoint);
  } catch {
    return false;
  }
  if (url.protocol !== "https:" || url.username || url.password || url.port) return false;
  const host = url.hostname.toLowerCase();
  return ALLOWED_PUSH_HOST_SUFFIXES.some((s) => host === s || host.endsWith(`.${s}`));
}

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
  /** Safety alerts: delivered straight away, and through "Pause all notifications" when the person allows it. */
  urgent?: boolean;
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
  const publicKey = Deno.env.get("VAPID_PUBLIC_KEY");
  const privateKey = Deno.env.get("VAPID_PRIVATE_KEY");
  if (!publicKey || !privateKey) {
    throw new Error("VAPID_PUBLIC_KEY/VAPID_PRIVATE_KEY not configured");
  }
  const subject = Deno.env.get("VAPID_SUBJECT") || "mailto:info@theralinkapp.me";
  const keys = await importVapidKeys(publicKey, privateKey);

  return {
    async deliver(sub, message) {
      if (!isAllowedPushEndpoint(sub.endpoint)) {
        return { success: false, stale: true, status: 410 };
      }
      try {
        const authorization = await vapidAuthHeader(
          sub.endpoint,
          subject,
          keys.publicKeyRaw,
          keys.privateKey,
        );
        const body = await encryptPushPayload(
          new TextEncoder().encode(JSON.stringify({ icon: "/favicon.ico", ...message })),
          sub,
        );
        const response = await fetch(sub.endpoint, {
          method: "POST",
          headers: {
            Authorization: authorization,
            "Content-Type": "application/octet-stream",
            "Content-Encoding": "aes128gcm",
            TTL: "86400",
            Urgency: message.urgent ? "high" : "normal",
          },
          body,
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

/** Minutes since local midnight (0-1439) for a timezone, falling back to UTC. */
export function localMinuteOfDay(timezone: string | null | undefined, at = new Date()): number {
  try {
    const parts = new Intl.DateTimeFormat("en-GB", {
      hour: "numeric",
      minute: "numeric",
      hour12: false,
      timeZone: timezone || "UTC",
    }).formatToParts(at);
    const hour = Number(parts.find((p) => p.type === "hour")?.value ?? "0");
    const minute = Number(parts.find((p) => p.type === "minute")?.value ?? "0");
    return (hour % 24) * 60 + minute;
  } catch {
    return at.getUTCHours() * 60 + at.getUTCMinutes();
  }
}

/** 'YYYY-MM-DD' for a timezone's current calendar day, falling back to UTC. */
export function localDateKey(timezone: string | null | undefined, at = new Date()): string {
  try {
    return new Intl.DateTimeFormat("en-CA", { timeZone: timezone || "UTC" }).format(at);
  } catch {
    return at.toISOString().slice(0, 10);
  }
}

/** Parses a 'HH:MM' or 'HH:MM:SS' time-of-day string into minutes since midnight. */
export function parseHHMM(value: string | null | undefined): number | null {
  if (!value) return null;
  const match = /^(\d{1,2}):(\d{2})/.exec(value);
  if (!match) return null;
  const hour = Number(match[1]);
  const minute = Number(match[2]);
  if (!Number.isFinite(hour) || !Number.isFinite(minute)) return null;
  return hour * 60 + minute;
}

/**
 * True when `at` (in `timezone`) falls in the same `windowMinutes`-wide
 * bucket of the day as `reminderTime` — e.g. with a 5-minute window, a
 * 09:03 preference matches any run between 09:00 and 09:04:59. The cron
 * driving these reminder functions runs every `windowMinutes` on the same
 * boundaries, so each bucket is visited exactly once: this is what turns
 * "pick an exact time" into real delivery without needing per-second cron.
 */
export function inReminderWindow(
  reminderTime: string | null | undefined,
  timezone: string | null | undefined,
  at = new Date(),
  windowMinutes = 5,
): boolean {
  const target = parseHHMM(reminderTime);
  if (target == null) return false;
  const nowMinute = localMinuteOfDay(timezone, at);
  return Math.floor(target / windowMinutes) === Math.floor(nowMinute / windowMinutes);
}

let sharedSender: Promise<PushSender> | null = null;

/**
 * Sends one push to every device a person turned push on for, and removes
 * subscriptions the browser has given up. Returns how many devices got it.
 * Never throws: a failed push must not stop the caller's other work.
 */
// deno-lint-ignore no-explicit-any
export async function pushToUser(db: any, userId: string, message: PushMessage): Promise<number> {
  try {
    sharedSender ??= createWebPushSender();
    const sender = await sharedSender;
    const { data: subs } = await db
      .from("push_subscriptions")
      .select("id, user_id, endpoint, p256dh, auth")
      .eq("user_id", userId);
    let sent = 0;
    for (const sub of (subs ?? []) as PushSubscriptionRow[]) {
      if (message.urgent) markSafetyPush(sub.endpoint);
      const result = await sender.deliver(sub, message);
      if (result.success) sent++;
      else if (result.stale) await db.from("push_subscriptions").delete().eq("id", sub.id);
    }
    return sent;
  } catch (err) {
    console.error("push failed", err);
    return 0;
  }
}

/** Marks an endpoint as carrying a safety alert; the pause guard (quiet-mode.ts) lets it through when the person allows it. */
function markSafetyPush(endpoint: string) {
  // deno-lint-ignore no-explicit-any
  ((globalThis as any).__safetyPushEndpoints ??= new Set<string>()).add(endpoint);
}
