import { useEffect, useState } from 'react';
import { subDays } from 'date-fns';
import { Tags } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { formatFeelingTagWithEmoji } from '@/lib/checkin/tagLabels';

interface ThemeCount {
  theme: string;
  count: number;
  recent: number; // last 14 days
}

/**
 * Maps each tool type to the wellbeing theme it relates to, so every tool
 * a person uses is counted under a theme in Progress — not just check ins.
 */
const TOOL_TYPE_THEME: Record<string, string> = {
  cold_reset: 'stress',
  trigger_tracker: 'anxiety',
  urge_surfing: 'cravings',
  crisis_coping_plan: 'crisis',
  relapse_prevention: 'recovery',
  rumination_timer: 'overthinking',
  worry_scheduler: 'anxiety',
  worry_tree: 'anxiety',
  inner_critic_translator: 'self esteem',
  self_soothing_kit: 'emotional regulation',
  safe_place: 'safety',
  tipp_skill: 'emotional regulation',
  boundary_builder: 'relationships',
  communication_template_favorite: 'relationships',
  social_confidence: 'social connection',
  behavioral_activation: 'motivation',
  habit_tracker: 'routine',
  micro_goals: 'motivation',
  change_readiness: 'motivation',
  session_prep: 'therapy prep',
  weekly_reflection: 'reflection',
  focus_block: 'focus',
  focus_path: 'focus',
  moment_ground_complete: 'grounding',
  moment_low: 'low mood',
  focus_action: 'focus',
};

/**
 * Everything a person does in Theralink — check ins, tools, moments, focus
 * actions — is counted here under the theme it relates to (e.g. anger,
 * sleep, work), so Progress reflects what they are actually working through,
 * not just mood scores.
 */
export function ThemesCard() {
  const { t } = useTranslation('dashboard');
  const { user } = useAuth();
  const [themes, setThemes] = useState<ThemeCount[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    let cancelled = false;

    const load = async () => {
      const since = subDays(new Date(), 90).toISOString();
      const recentSince = subDays(new Date(), 14).toISOString();

      const [checkInsRes, toolsRes] = await Promise.all([
        supabase
          .from('check_ins')
          .select('feeling_tags, created_at')
          .eq('user_id', user.id)
          .gte('created_at', since)
          .limit(500),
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

      // Check-in feeling tags (e.g. anxious, angry, tired)
      for (const row of (checkInsRes.data as any[]) ?? []) {
        const tags = Array.isArray(row.feeling_tags) ? row.feeling_tags : [];
        for (const t of tags) bump(t, row.created_at);
      }
      // Tool entries — derive theme from tool_type, plus any explicit tags
      for (const row of (toolsRes.data as any[]) ?? []) {
        const data = row.entry_data as any;
        // Explicit tags take priority if present
        const tags = Array.isArray(data?.feeling_tags) ? data.feeling_tags : [];
        for (const t of tags) bump(t, row.created_at);
        if (typeof data?.theme === 'string') bump(data.theme, row.created_at);
        // Focus action completions store the focus area in entry_data
        if (row.tool_type === 'focus_action' && typeof data?.focus_area === 'string') {
          bump(data.focus_area, row.created_at);
        }
        // Derive theme from tool_type so every tool counts
        const mapped = TOOL_TYPE_THEME[row.tool_type as string];
        if (mapped) bump(mapped, row.created_at);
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
        <h2 className="font-display text-lg text-foreground">{t('progress.themes.title')}</h2>
      </div>
      <div className="space-y-3">
        {themes.map((theme) => (
          <div key={theme.theme} className="space-y-1">
            <div className="flex items-center justify-between text-sm">
              <span className="text-foreground">{formatFeelingTagWithEmoji(t, theme.theme)}</span>
              <span className="text-xs text-muted-foreground">
                {theme.count === 1 ? t('progress.themes.time', { count: theme.count }) : t('progress.themes.times', { count: theme.count })}
                {theme.recent > 0 && ` · ${t('progress.themes.recently', { count: theme.recent })}`}
              </span>
            </div>
            <div className="h-1.5 rounded-full bg-muted overflow-hidden">
              <div
                className="h-full rounded-full bg-primary transition-all"
                style={{ width: `${Math.max(8, Math.round((theme.count / max) * 100))}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
