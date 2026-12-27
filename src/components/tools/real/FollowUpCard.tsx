import { useEffect, useState } from 'react';
import { REAL_EXERCISES } from '@/config/realExercises';
import { useSay } from '@/i18n/plain';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { readEntry } from '@/lib/realExercise';

/** At the top of the Toolkit: the plan whose time has come, so it is easy to finish. */
export function FollowUpCard({ onOpen }: { onOpen: (toolId: string) => void }) {
  const say = useSay();
  const { user } = useAuth();
  const [due, setDue] = useState<{ toolId: string; title: string } | null>(null);
  const userId = user?.id;
  useEffect(() => {
    if (!userId) return;
    let gone = false;
    const since = new Date(Date.now() - 14 * 86400000).toISOString();
    // A read that fails shows no card: the plan is still in Saved work and in the reminder.
    void supabase.from('user_tool_entries').select('tool_type, entry_data').eq('user_id', userId).is('completed_at', null).is('dismissed_at', null)
      .lte('follow_up_at', new Date().toISOString()).gte('follow_up_at', since).order('follow_up_at', { ascending: false }).limit(5)
      .then(({ data }) => {
        if (gone) return;
        for (const row of data ?? []) {
          const ex = Object.values(REAL_EXERCISES).find((e) => e.toolType === row.tool_type);
          const entry = readEntry(row.entry_data);
          if (ex && entry) { setDue({ toolId: ex.id, title: entry.title }); return; }
        }
      });
    return () => { gone = true; };
  }, [userId]);
  if (!due) return null;
  return (
    <section aria-labelledby="follow-up" className="flex items-center gap-4 rounded-[24px] bg-sage-pale px-5 py-4">
      <div className="min-w-0 flex-1">
        <h3 id="follow-up" className="font-display text-[20px] leading-tight text-foreground">{say('How did it go?')}</h3>
        <p className="mt-0.5 break-words text-[14.5px] leading-snug text-foreground/75">{due.title}</p>
      </div>
      <button type="button" onClick={() => onOpen(due.toolId)} className="min-h-11 shrink-0 rounded-full bg-forest px-5 text-[15px] font-semibold text-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">{say('Tell us')}</button>
    </section>
  );
}
