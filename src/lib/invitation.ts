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
// which invokes attach_pending_invite_after_signup() server-side. That RPC is
// idempotent and handles both the new client_invitations table and the legacy
// therapist_invite_tokens table.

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
  | { status: 'accepted' | 'already'; therapist_user_id?: string }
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
    if (result.status && result.status !== 'unauthenticated' && result.status !== 'error') {
      clearPendingInvite();
    }
    return result;
  } catch (e) {
    console.warn('consumePendingInvite threw', e);
    return { status: 'error' };
  }
}
