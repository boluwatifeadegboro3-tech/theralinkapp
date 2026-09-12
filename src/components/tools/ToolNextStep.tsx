import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Sparkles, ArrowRight, LifeBuoy } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { invokeFn } from '@/lib/invokeFn';
import { resolveSuggestionRoute } from '@/lib/appRoutes';
import { toolRouteInfo } from '@/lib/toolRoutes';
import { useActionCompletion } from '@/hooks/useActionCompletion';

interface NextStep {
  reflection: string;
  next_step: { label: string; route: string };
  severity?: number;
}

/**
 * Watches for a new therapeutic tool entry saved while this tool is open and,
 * once one appears, shows a short reflection plus one concrete next step so no
 * exercise ends at a blank text box.
 */
export function ToolNextStep() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const mountedAt = useRef(new Date().toISOString());
  const lastSeen = useRef<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<NextStep | null>(null);
  const { logCompletion, logOutcome } = useActionCompletion();

  useEffect(() => {
    if (!user) return;
    let cancelled = false;

    // Records the completion in the shared wellbeing history (same table
    // Today's Focus, moments and track modules already write to), deriving
    // a helpful/not signal from whichever before/after rating this
    // particular tool happens to capture — most tools have none, and that's
    // fine, it just means foundHelpful stays unset for that entry.
    const logToolCompletion = async (entry: { id: string; tool_type: string | null; entry_data: unknown }) => {
      const info = toolRouteInfo(entry.tool_type);
      const d = (entry.entry_data ?? {}) as Record<string, unknown>;
      const completionId = await logCompletion({
        actionTitle: info.label,
        actionSource: 'tool',
        sourceId: entry.id,
        focusArea: info.section,
        route: info.route,
      });
      if (!completionId) return;

      const toWellbeing = (badness: number) => Math.max(1, Math.min(5, Math.round(((10 - badness) / 10) * 4) + 1));
      if (typeof d.pre_distress === 'number' && typeof d.post_distress === 'number') {
        await logOutcome(completionId, {
          foundHelpful: d.post_distress < d.pre_distress,
          wellbeingAfter: toWellbeing(d.post_distress),
        });
      } else if (typeof d.pre_intensity === 'number' && typeof d.post_intensity === 'number') {
        await logOutcome(completionId, {
          foundHelpful: d.post_intensity < d.pre_intensity,
          wellbeingAfter: toWellbeing(d.post_intensity),
        });
      } else if (typeof d.focus_rating === 'number') {
        await logOutcome(completionId, { foundHelpful: d.focus_rating >= 6 });
      }
    };

    const check = async () => {
      const { data } = await supabase
        .from('user_tool_entries')
        .select('id, created_at, tool_type, entry_data')
        .eq('user_id', user.id)
        .gt('created_at', mountedAt.current)
        .order('created_at', { ascending: false })
        .limit(1);

      const entry = data?.[0];
      if (!entry || cancelled || entry.id === lastSeen.current) return;
      lastSeen.current = entry.id;
      void logToolCompletion(entry);
      setLoading(true);
      setResult(null);
      const { data: res } = await invokeFn<NextStep>('tool-entry-next-step', {
        entry_id: entry.id,
      });
      if (cancelled) return;
      setLoading(false);
      if (res?.reflection) setResult(res);
    };

    const interval = setInterval(check, 4000);
    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, [user, logCompletion, logOutcome]);

  if (!loading && !result) return null;

  const isSafety = result?.severity === 4;

  return (
    <div
      className={`rounded-xl border p-4 ${
        isSafety ? 'border-destructive/30 bg-destructive/5' : 'border-primary/20 bg-primary/5'
      }`}
      aria-live="polite"
    >
      <div className="flex items-center gap-2 mb-1.5">
        {isSafety ? (
          <LifeBuoy className="h-4 w-4 text-destructive" />
        ) : (
          <Sparkles className="h-4 w-4 text-primary" />
        )}
        <span className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
          {isSafety ? 'Support' : 'Thera'}
        </span>
      </div>

      {loading && !result ? (
        <p className="text-sm text-muted-foreground">Reading what you wrote…</p>
      ) : result ? (
        <>
          <p className="text-sm text-foreground leading-relaxed">{result.reflection}</p>
          {(() => {
            // Never render a dead link: only show the CTA when the suggested
            // destination resolves to a real screen.
            const target = resolveSuggestionRoute(result.next_step?.route);
            if (!target) return null;
            return (
              <Button
                size="sm"
                variant={isSafety ? 'destructive' : 'default'}
                className="mt-3"
                onClick={() => navigate(target)}
              >
                {result.next_step.label}
                <ArrowRight className="h-3.5 w-3.5 ml-1.5" />
              </Button>
            );
          })()}
        </>
      ) : null}
    </div>
  );
}
