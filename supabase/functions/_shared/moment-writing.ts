// Collects what a person actually wrote in moments and tools, so AI features
// can use their own words as context. User-scoped by userId.
// deno-lint-ignore no-explicit-any
type SupabaseLike = any;

const TEXT_KEYS = ['thought', 'text', 'note', 'notes', 'answer', 'reflection', 'written', 'entry', 'letter', 'memory', 'worry', 'activity', 'response', 'what_helped', 'body'];

export interface WrittenItem { at: string; source: string; text: string; id: string }

function pickText(data: unknown): string {
  if (!data || typeof data !== 'object') return '';
  const parts: string[] = [];
  for (const [k, v] of Object.entries(data as Record<string, unknown>)) {
    if (typeof v === 'string' && v.trim().length >= 3 && (TEXT_KEYS.includes(k) || v.trim().split(/\s+/).length >= 4)) parts.push(v.trim());
  }
  return parts.join(' | ').slice(0, 400);
}

export interface MomentWritingOptions {
  /** Only entries the person chose to share with their therapist (for therapist-facing AI). */
  sharedWithTherapistOnly?: boolean;
  /** Start of the window, overriding `days` (e.g. the date a connection began). */
  sinceIso?: string;
}

export async function recentMomentWriting(client: SupabaseLike, userId: string, days = 30, limit = 25, opts: MomentWritingOptions = {}): Promise<WrittenItem[]> {
  try {
    const since = opts.sinceIso ?? new Date(Date.now() - days * 86400000).toISOString();
    let query = client
      .from('user_tool_entries')
      .select('id, tool_type, entry_data, created_at')
      .eq('user_id', userId)
      .gte('created_at', since);
    if (opts.sharedWithTherapistOnly) query = query.eq('is_shared_with_therapist', true);
    const { data } = await query
      .order('created_at', { ascending: false })
      .limit(120);
    const out: WrittenItem[] = [];
    for (const row of (data ?? []) as { id: string; tool_type: string; entry_data: unknown; created_at: string }[]) {
      const text = pickText(row.entry_data);
      if (!text) continue;
      out.push({ id: row.id, at: row.created_at, source: String(row.tool_type).replace(/_/g, ' '), text });
      if (out.length >= limit) break;
    }
    return out;
  } catch {
    // A transient network failure here must never take down the caller's
    // whole request (e.g. Promise.all in progress-insights) — degrade to
    // "nothing written" rather than propagate an uncaught rejection.
    return [];
  }
}

export function formatMomentWriting(items: WrittenItem[]): string {
  if (!items.length) return '';
  return items.map((i) => `- ${i.at.slice(0, 10)} (${i.source}): "${i.text}"`).join('\n');
}
