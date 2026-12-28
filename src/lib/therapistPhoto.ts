import { supabase } from '@/integrations/supabase/client';

/**
 * Therapist photos are private: an old address stops working once the
 * therapist is no longer sharing the photo. A stored photo address is only a
 * pointer; what an <img> shows is a short-lived link the database agrees to
 * hand out (the owner, an admin, anyone while the therapist is listed, and
 * the people they are connected to or have invited).
 */
const BUCKET = 'therapist-public-photos';
const LINK_SECONDS = 3600;
/** Ask again a little before a link runs out, so an open screen never breaks. */
const REUSE_MS = (LINK_SECONDS - 300) * 1000;

const links = new Map<string, { url: string; until: number }>();
const waiting = new Map<string, Promise<string | null>>();

/** The file a stored photo address points to, or null when it is not a therapist photo. */
export function therapistPhotoPath(url: string | null | undefined): string | null {
  if (!url) return null;
  const at = url.indexOf(`/${BUCKET}/`);
  if (at < 0) return null;
  const rest = url.slice(at + BUCKET.length + 2).split(/[?#]/)[0];
  if (!rest) return null;
  try { return decodeURIComponent(rest); } catch { return rest; }
}

/** What can be shown straight away: other images as they are, a therapist photo only once it has a link. */
export function knownTherapistPhotoLink(url: string | null | undefined): string | null {
  if (!url) return null;
  const path = therapistPhotoPath(url);
  if (!path) return url;
  const kept = links.get(path);
  return kept && kept.until > Date.now() ? kept.url : null;
}

/**
 * A link that shows the photo, or null when this person may not see it.
 * `inviteToken` lets someone opening an invitation, who has no account yet,
 * see the photo of the therapist who invited them.
 */
export async function therapistPhotoLink(url: string | null | undefined, inviteToken?: string): Promise<string | null> {
  if (!url) return null;
  const path = therapistPhotoPath(url);
  if (!path) return url;
  const ready = knownTherapistPhotoLink(url);
  if (ready) return ready;
  const key = `${path}|${inviteToken ?? ''}`;
  const running = waiting.get(key);
  if (running) return running;
  const run = (async () => {
    try {
      const { data, error } = await supabase.storage.from(BUCKET).createSignedUrl(path, LINK_SECONDS);
      let link = error ? null : data?.signedUrl ?? null;
      if (!link && inviteToken) {
        const { data: invited, error: inviteError } = await supabase.functions.invoke('therapist-photo', { body: { token: inviteToken } });
        link = !inviteError && typeof invited?.url === 'string' ? invited.url : null;
      }
      if (link) links.set(path, { url: link, until: Date.now() + REUSE_MS });
      return link;
    } catch {
      return null;
    } finally {
      waiting.delete(key);
    }
  })();
  waiting.set(key, run);
  return run;
}

/** Forget every link, for signing out and for tests. */
export function forgetTherapistPhotoLinks() {
  links.clear();
  waiting.clear();
}
