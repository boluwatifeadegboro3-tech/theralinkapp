import { useEffect, useState } from 'react';
import { subDays } from 'date-fns';
import { Tags } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { formatFeelingTagWithEmoji } from '@/lib/checkin/tagLabels';

interface ThemeCount {
  theme: string;
  count: number;
  recent: number; // last 14 days
}

/**
 * Everything a person does in Theralink — check ins, tools, moments, focus
 * actions — is counted here under the theme it relates to (e.g. anger,
 * sleep, work), so Progress reflects what they are actually working through,
 * not just mood scores.
 */
export function ThemesCard() {
  const { user } = useAuth();
  const [themes, setThemes] = useState<ThemeCount[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    let cancelled = false;

    const load = async () => {
      const since = subDays(new Date(), 90).toISOString();
      const recentSince = subDays(new Date(), 14).toISOString();

      const [checkInsRes, actionsRes, toolsRes] = await Promise.all([
        supabase
          .from('check_ins')
          .select('feeling_tags, created_at')
          .eq('user_id', user.id)
          .gte('created_at', since)
          .limit(500),
        (supabase as any)
          .from('action_completions')
          .select('focus_area, created_at')
          .eq('user_id', user.id)
          .gte('created_at', since)
          .limit(300),
        supabase
          .from('user_tool_entries')
          .select('tool_type, entry_data, created_at')
          .eq('user_id', user.id)
          .gte('created_at', since)
          .limit(300),
      ]);

      if (cancelled) return;

      const counts = new Map<string, ThemeCount>();
      const bump = (raw: string | null | undefined, createdAt: string) => {
        if (!raw) return;
        const theme = String(raw).replace(/[_-]+/g, ' ').trim().toLowerCase();
        if (!theme || theme.length > 40) return;
        const entry = counts.get(theme) ?? { theme, count: 0, recent: 0 };
        entry.count += 1;
        if (createdAt >= recentSince) entry.recent += 1;
        counts.set(theme, entry);
      };

      for (const row of (checkInsRes.data as any[]) ?? []) {
        const tags = Array.isArray(row.feeling_tags) ? row.feeling_tags : [];
        for (const t of tags) bump(t, row.created_at);
      }
      for (const row of (actionsRes.data as any[]) ?? []) {
        bump(row.focus_area, row.created_at);
      }
      for (const row of (toolsRes.data as any[]) ?? []) {
        const data = row.entry_data as any;
        const tags = Array.isArray(data?.feeling_tags) ? data.feeling_tags : [];
        for (const t of tags) bump(t, row.created_at);
        if (typeof data?.theme === 'string') bump(data.theme, row.created_at);
      }

      const sorted = [...counts.values()]
        .sort((a, b) => b.count - a.count)
        .slice(0, 6);
      setThemes(sorted);
      setLoading(false);
    };

    load();
    return () => {
      cancelled = true;
    };
  }, [user]);

  if (loading || themes.length === 0) return null;

  const max = themes[0].count;

  return (
    <section className="rounded-2xl border border-card-border bg-card p-5 space-y-4">
      <div className="flex items-center gap-2">
        <Tags className="h-4 w-4 text-primary" />
        <h2 className="font-display text-lg text-foreground">Themes you're working through</h2>
      </div>
      <div className="space-y-3">
        {themes.map((t) => (
          <div key={t.theme} className="space-y-1">
            <div className="flex items-center justify-between text-sm">
              <span className="text-foreground">{formatFeelingTagWithEmoji(t.theme)}</span>
              <span className="text-xs text-muted-foreground">
                {t.count} {t.count === 1 ? 'time' : 'times'}
                {t.recent > 0 && ` · ${t.recent} recently`}
              </span>
            </div>
            <div className="h-1.5 rounded-full bg-muted overflow-hidden">
              <div
                className="h-full rounded-full bg-primary transition-all"
                style={{ width: `${Math.max(8, Math.round((t.count / max) * 100))}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
