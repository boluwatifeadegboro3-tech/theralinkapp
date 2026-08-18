// Captures UTM + referrer at first page load and records it on sign-up.
// Admin-only readable via the `signup_attributions` table.

import { supabase } from '@/integrations/supabase/client';

const STORAGE_KEY = 'tl_attribution';
const FIELDS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'] as const;

type Attribution = {
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
  utm_content?: string;
  utm_term?: string;
  referrer?: string;
  landing_path?: string;
};

export function captureAttribution() {
  if (typeof window === 'undefined') return;
  try {
    const existing = localStorage.getItem(STORAGE_KEY);
    if (existing) return; // first-touch attribution wins
    const params = new URLSearchParams(window.location.search);
    const data: Attribution = {};
    for (const f of FIELDS) {
      const v = params.get(f);
      if (v) (data as any)[f] = v.slice(0, 120);
    }
    const ref = document.referrer || '';
    if (ref && !ref.startsWith(window.location.origin)) {
      data.referrer = ref.slice(0, 250);
    }
    data.landing_path = window.location.pathname.slice(0, 250);
    if (Object.keys(data).length > 0) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    }
  } catch {
    // ignore
  }
}

function deriveSourceLabel(a: Attribution): string {
  const s = (a.utm_source || '').toLowerCase();
  const r = (a.referrer || '').toLowerCase();
  const haystack = `${s} ${r}`;
  if (/tiktok/.test(haystack)) return 'tiktok';
  if (/instagram|ig\b/.test(haystack)) return 'instagram';
  if (/facebook|fb\b|meta/.test(haystack)) return 'facebook';
  if (/twitter|\bx\.com/.test(haystack)) return 'twitter';
  if (/linkedin/.test(haystack)) return 'linkedin';
  if (/youtube/.test(haystack)) return 'youtube';
  if (/reddit/.test(haystack)) return 'reddit';
  if (/google/.test(haystack)) return 'google';
  if (/bing|duckduckgo/.test(haystack)) return 'search';
  // Unrecognised referrer → name it by its domain so the Founder view never
  // renders a bare "Other" bucket (e.g. "medium.com", "theralinkapp.me").
  if (a.referrer) {
    try {
      return new URL(a.referrer).hostname.replace(/^www\./, '').toLowerCase();
    } catch {
      return 'referral';
    }
  }
  return 'direct';
}

export async function recordAttributionForCurrentUser() {
  if (typeof window === 'undefined') return;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const data: Attribution = raw ? JSON.parse(raw) : {};
    const source_label = deriveSourceLabel(data);
    await supabase.rpc('record_signup_attribution' as any, {
      _utm_source: data.utm_source ?? null,
      _utm_medium: data.utm_medium ?? null,
      _utm_campaign: data.utm_campaign ?? null,
      _utm_content: data.utm_content ?? null,
      _utm_term: data.utm_term ?? null,
      _referrer: data.referrer ?? null,
      _landing_path: data.landing_path ?? null,
      _source_label: source_label,
    });
    // Keep localStorage entry — RPC is idempotent (ON CONFLICT DO NOTHING).
  } catch (e) {
    console.warn('attribution record failed', e);
  }
}
