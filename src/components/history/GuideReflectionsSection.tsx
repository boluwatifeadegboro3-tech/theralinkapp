import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { dateLanguage } from '@/lib/dateFormat';
import { useSay } from '@/i18n/plain';

interface Answer { question: string; answer: string }
interface Entry { guide_title?: string; answers?: Answer[] }

/** Saved "Make it yours" guide reflections, shown on History. */
export function GuideReflectionsSection() {
  const say = useSay();
  const { user } = useAuth();
  const { data = [] } = useQuery({
    queryKey: ['user-tool-entries', 'library_guide_reflection', user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('user_tool_entries')
        .select('id, entry_data, created_at')
        .eq('user_id', user!.id)
        .eq('tool_type', 'library_guide_reflection')
        .order('created_at', { ascending: false })
        .limit(20);
      if (error) throw error;
      return data ?? [];
    },
  });
  if (!data.length) {
    return (
      <p className="font-display italic text-lg text-muted-foreground text-center py-12 px-4 leading-relaxed">
        {say('Reflections you write while reading a Library guide will appear here.')}
      </p>
    );
  }
  return (
    <section aria-labelledby="guide-reflections-heading" className="mb-8">
      <h2 id="guide-reflections-heading" className="sr-only">{say('Guided reflections')}</h2>
      <ul className="space-y-3">
        {data.map((row) => {
          const e = (row.entry_data ?? {}) as Entry;
          return (
            <li key={row.id} className="rounded-2xl border border-border bg-card p-4">
              <div className="flex items-baseline justify-between gap-3">
                <p className="font-medium text-foreground">{e.guide_title || say('Guide')}</p>
                <time className="text-xs text-muted-foreground" dateTime={row.created_at}>
                  {new Date(row.created_at).toLocaleDateString(dateLanguage())}
                </time>
              </div>
              <dl className="mt-2 space-y-2 text-sm">
                {(e.answers ?? []).map((a, i) => (
                  <div key={i}>
                    <dt className="text-muted-foreground">{a.question}</dt>
                    <dd className="text-foreground whitespace-pre-wrap">{a.answer}</dd>
                  </div>
                ))}
              </dl>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
