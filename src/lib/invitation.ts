// Centralised pending-invite persistence and post-signup attachment.
//
// A "pending invite" is a therapist invitation token that the user landed on
// but hasn't yet authenticated with. We stash it in BOTH localStorage and
// sessionStorage so it survives:
//   - full-page OAuth redirects (Google / Apple)
//   - PWA cold starts
//   - private-browsing (session-only) contexts
//   - refreshes and switching auth methods mid-flow
//
// After the user signs in, the auth listener calls consumePendingInvite() once
// which validates the pending invitation server-side without accepting it.
// Stored links provide navigation continuity only; consent is an explicit click.

import { supabase } from '@/integrations/supabase/client';

const KEY = 'theralink_pending_invite_token';

export function storePendingInvite(token: string) {
  if (!token) return;
  try { localStorage.setItem(KEY, token); } catch {}
  try { sessionStorage.setItem(KEY, token); } catch {}
}

export function getPendingInvite(): string | null {
  try {
    const s = sessionStorage.getItem(KEY);
    if (s) return s;
  } catch {}
  try {
    return localStorage.getItem(KEY);
  } catch {}
  return null;
}

export function clearPendingInvite() {
  try { localStorage.removeItem(KEY); } catch {}
  try { sessionStorage.removeItem(KEY); } catch {}
}

export type AttachResult =
  | { status: 'pending' | 'accepted' | 'already'; therapist_user_id?: string }
  | { status: 'invalid' | 'expired' | 'email_mismatch' | 'unauthenticated' | 'error' };

/**
 * Consume the pending invite (if any) for the currently signed-in user.
 * Safe to call multiple times — subsequent calls are no-ops.
 * Returns null when there was no pending invite.
 */
export async function consumePendingInvite(): Promise<AttachResult | null> {
  const token = getPendingInvite();
  if (!token) return null;

  try {
    const { data, error } = await supabase.rpc('attach_pending_invite_after_signup' as any, {
      _token: token,
    });
    if (error) {
      console.warn('attach_pending_invite_after_signup error', error);
      return { status: 'error' };
    }
    const result = (data ?? {}) as AttachResult;
    // Clear on any terminal outcome (accepted, already, invalid, expired, mismatch)
    if (result.status && result.status !== 'pending' && result.status !== 'unauthenticated' && result.status !== 'error') {
      clearPendingInvite();
    }
    return result;
  } catch (e) {
    console.warn('consumePendingInvite threw', e);
    return { status: 'error' };
  }
}

/** Accepts the stored therapist invitation for the signed-in person. 'none' means there was nothing to accept. */
export async function acceptPendingInvitation(token: string): Promise<'connected' | 'full' | 'failed' | 'none'> {
  // A stalled request must never hold setup up: after ten seconds it counts as not connected.
  const timeout = new Promise<'failed'>((resolve) => setTimeout(() => resolve('failed'), 10_000));
  return Promise.race([acceptInvitationNow(token), timeout]);
}

async function acceptInvitationNow(token: string): Promise<'connected' | 'full' | 'failed' | 'none'> {
  try {
    const { data, error } = await supabase.rpc('accept_client_invitation', { _token: token });
    const res = (data ?? {}) as { ok?: boolean; error?: string };
    if (!error && res.ok) return 'connected';
    if (res.error === 'client_limit_reached') return 'full';
    if (!error && res.error && res.error !== 'not_found') return res.error === 'accepted' ? 'none' : 'failed';
    // Older links live in a second table; an empty answer there means the list is full.
    const { data: legacyRow } = await supabase.rpc('lookup_invite_token', { p_token: token });
    if (!Array.isArray(legacyRow) || legacyRow.length === 0) return 'none';
    const legacy = await supabase.rpc('accept_invite_token', { p_token: token });
    if (legacy.error) return 'failed';
    return legacy.data ? 'connected' : 'full';
  } catch {
    return 'failed';
  }
}
