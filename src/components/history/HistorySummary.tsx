import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { formatFeelingTag } from '@/lib/checkin/tagLabels';
import { historyEntryKind } from '@/lib/historyEntry';

interface SummaryRow {
  created_at: string;
  mood_int?: number | null;
  feeling_tags?: string[] | null;
  body_zones?: string[] | null;
  additional_notes?: any;
  entry_type?: string | null;
  mode?: string | null;
}

const CARD = 'rounded-lg border border-border bg-card p-4';

/**
 * History is a record, not a feed. This strip answers the three questions
 * people actually open History for: how the last weeks have gone, what keeps
 * coming back, and what they have said afterwards actually helped.
 * Everything here is counted from saved rows only — nothing is inferred.
 */
export function HistorySummary({ rows }: { rows: SummaryRow[] }) {
  const { user } = useAuth();
  const [helpful, setHelpful] = useState<{ label: string; count: number }[]>([]);

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    (async () => {
      const since = new Date();
      since.setDate(since.getDate() - 30);
      const { data } = await supabase
        .from('action_completions' as any)
        .select('action_title, found_helpful, completed_at')
        .eq('user_id', user.id)
        .eq('found_helpful', true)
        .gte('completed_at', since.toISOString())
        .limit(300);
      if (cancelled) return;
      const counts = new Map<string, number>();
      for (const row of (data ?? []) as any[]) {
        const label = String(row.action_title || '').trim();
        if (label) counts.set(label, (counts.get(label) ?? 0) + 1);
      }
      setHelpful([...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 3).map(([label, count]) => ({ label, count })));
    })();
    return () => {
      cancelled = true;
    };
  }, [user]);

  const summary = useMemo(() => {
    const since = new Date();
    since.setDate(since.getDate() - 30);
    const recent = rows.filter((row) => new Date(row.created_at) >= since);
    const checkIns = recent.filter((row) => historyEntryKind(row as any) === 'check_in');
    const moods = checkIns.map((row) => row.mood_int).filter((value): value is number => typeof value === 'number');
    const average = moods.length ? moods.reduce((sum, value) => sum + value, 0) / moods.length : null;

    const counts = new Map<string, number>();
    const bump = (raw: unknown) => {
      const value = typeof raw === 'string' ? formatFeelingTag(raw).trim() : '';
      if (value && value.length <= 40 && value !== 'evening ritual') counts.set(value, (counts.get(value) ?? 0) + 1);
    };
    for (const row of recent) {
      (row.feeling_tags ?? []).forEach(bump);
      (row.body_zones ?? []).forEach(bump);
      (row.additional_notes?.concerns ?? []).forEach((item: any) => bump(item?.label));
      (row.additional_notes?.themes ?? []).forEach(bump);
    }
    const returning = [...counts.entries()]
      .filter(([, count]) => count >= 2)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 4)
      .map(([label, count]) => ({ label, count }));

    const sentence =
      recent.length === 0
        ? 'Nothing saved in the last 30 days yet.'
        : average == null
          ? `${recent.length} saved ${recent.length === 1 ? 'entry' : 'entries'} in the last 30 days.`
          : average >= 7
            ? 'Your check-ins have read as mostly steady over the last 30 days.'
            : average >= 5
              ? 'Your last 30 days have moved between lighter and harder days.'
              : 'The last 30 days have read as a heavier stretch.';

    return { recentCount: recent.length, checkInCount: checkIns.length, returning, sentence };
  }, [rows]);

  if (rows.length === 0) return null;

  return (
    <section className="mb-7" aria-label="What your history shows">
      <div className={CARD}>
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">Last 30 days</p>
        <p className="mt-2 text-[15px] leading-6 text-foreground">{summary.sentence}</p>
        <p className="mt-1 text-xs text-muted-foreground">
          {summary.recentCount} saved {summary.recentCount === 1 ? 'entry' : 'entries'} · {summary.checkInCount} check-
          {summary.checkInCount === 1 ? 'in' : 'ins'}
        </p>

        {summary.returning.length > 0 && (
          <div className="mt-4">
            <p className="text-xs font-medium text-muted-foreground">What keeps coming back</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {summary.returning.map((item) => (
                <span key={item.label} className="rounded-md border border-border px-2.5 py-1 text-xs capitalize">
                  {item.label} · {item.count}×
                </span>
              ))}
            </div>
          </div>
        )}

        {helpful.length > 0 && (
          <div className="mt-4">
            <p className="text-xs font-medium text-muted-foreground">What you said helped</p>
            <ul className="mt-2 space-y-1">
              {helpful.map((item) => (
                <li key={item.label} className="text-[13px] leading-5 text-foreground">
                  {item.label}
                  {item.count > 1 ? ` · marked helpful ${item.count} times` : ' · marked helpful'}
                </li>
              ))}
            </ul>
          </div>
        )}

        <Link to="/progress" className="mt-4 inline-block text-[13px] font-medium text-primary underline-offset-4 hover:underline">
          See your full progress
        </Link>
      </div>
    </section>
  );
}
