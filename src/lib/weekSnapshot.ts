export interface SnapshotCheckIn { created_at: string | null; mood_int: number | null; mood_words?: string[] | null }
export interface SnapshotTool { tool_type: string; completed_at: string | null; created_at: string | null }

/** Builds a week summary from real entries only — nothing is inferred or invented. */
export function buildWeekSnapshot(checkIns: SnapshotCheckIn[], tools: SnapshotTool[]) {
  const moods = checkIns.filter((c) => typeof c.mood_int === 'number' && c.created_at);
  const lowest = moods.length ? moods.reduce((a, b) => ((b.mood_int as number) < (a.mood_int as number) ? b : a)) : null;
  const highest = moods.length ? moods.reduce((a, b) => ((b.mood_int as number) > (a.mood_int as number) ? b : a)) : null;
  const counts = new Map<string, number>();
  for (const t of tools) {
    if (!t.completed_at || t.tool_type === 'session_topic') continue;
    counts.set(t.tool_type, (counts.get(t.tool_type) ?? 0) + 1);
  }
  const topTools = [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 3).map(([type, count]) => ({ type, count }));
  return { checkInCount: checkIns.length, lowest, highest: moods.length > 1 ? highest : null, topTools };
}

export function prettyToolName(type: string) {
  const s = type.replace(/^moment_/, '').replace(/[_-]+/g, ' ').trim();
  return s.charAt(0).toUpperCase() + s.slice(1);
}
