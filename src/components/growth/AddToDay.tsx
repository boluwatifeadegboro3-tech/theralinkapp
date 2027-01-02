import { useId, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { UnsavedChangesDialog } from '@/components/common/UnsavedChangesDialog';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { useUnsavedChangesGuard } from '@/hooks/useUnsavedChangesGuard';
import { supabase } from '@/integrations/supabase/client';
import { useSay } from '@/i18n/plain';
import { useAuth } from '@/lib/auth';
import { dateLanguage } from '@/lib/dateFormat';
import { notifySaveFailed } from '@/lib/notifySaveFailed';

/** A line written later about an earlier day. It is a journal entry that remembers which day it is about. */
export function AddToDay({ day, date }: { day: string; /** The day in words. */ date: string }) {
  const say = useSay();
  const { user } = useAuth();
  const cache = useQueryClient();
  const id = useId();
  const [text, setText] = useState('');
  const [saving, setSaving] = useState(false);
  const guard = useUnsavedChangesGuard(!!text.trim(), { includeQuery: true });
  const key = ['day-added', user?.id, day];
  const { data: added } = useQuery({
    queryKey: key,
    enabled: !!user,
    queryFn: async () => {
      const { data, error } = await supabase.from('check_ins').select('id, created_at, reflection_text').eq('user_id', user!.id).eq('additional_notes->>about_day', day).order('created_at', { ascending: true }).limit(20);
      if (error) throw error;
      return data ?? [];
    },
  });

  const save = async () => {
    const words = text.trim();
    if (!user || !words || saving) return;
    setSaving(true);
    const { error } = await supabase.from('check_ins').insert({
      user_id: user.id, entry_type: 'journal', mode: 'dump', mood_int: null, stress_int: null, feeling_tags: [],
      title: say('About {{date}}', { date }), reflection_text: words, additional_notes: { about_day: day },
    } as never);
    setSaving(false);
    if (error) { notifySaveFailed(); return; }
    setText('');
    void cache.invalidateQueries({ queryKey: key });
    void cache.invalidateQueries({ queryKey: ['progress-month'] });
  };

  return (
    <section aria-labelledby={`${id}-title`} className="mt-5 rounded-[22px] border border-border bg-card px-5 py-5 sm:px-6">
      <h2 id={`${id}-title`} className="font-display text-[21px] leading-snug text-foreground">{say('Anything to add, now it has passed?')}</h2>
      {!!added?.length && (
        <ul className="mt-3 space-y-3">
          {added.map((a) => (
            <li key={a.id} className="border-s-[3px] border-sage/50 ps-4">
              <p className="text-[14px] text-muted-foreground">{say('Added on {{date}}', { date: new Date(a.created_at).toLocaleDateString(dateLanguage(), { day: 'numeric', month: 'long' }) })}</p>
              <p className="mt-0.5 whitespace-pre-line break-words font-display text-[18px] leading-relaxed text-foreground">{a.reflection_text}</p>
            </li>
          ))}
        </ul>
      )}
      <Textarea aria-labelledby={`${id}-title`} value={text} onChange={(e) => setText(e.target.value)} rows={2} placeholder={say('Write a line to this day')} className="mt-3 resize-y rounded-[16px] bg-background text-[16px] leading-relaxed" />
      {text.trim() && <Button className="mt-3 h-12 rounded-full px-6 text-[16px]" disabled={saving} onClick={() => void save()}>{saving ? say('Saving…') : say('Save')}</Button>}
      <UnsavedChangesDialog guard={guard} />
    </section>
  );
}
