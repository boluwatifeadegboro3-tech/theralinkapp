import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { BrandLoader } from '@/components/BrandLoader';
import { LoadFailed } from '@/components/common/LoadFailed';
import { PrintSummaryCard } from '@/components/growth/ProgressExtras';
import { PhotoHeader } from '@/components/layout/PhotoHeader';
import { toast } from '@/hooks/use-toast';
import { useProgressMonth } from '@/hooks/useProgressMonth';
import { useProgressStory } from '@/hooks/useProgressStory';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { MONTH_LINE, monthLine, moveMonth, whatHelped } from '@/lib/progressMonth';
import { COMPARED, comparedWithBefore } from '@/lib/progressReport';
import { useSay } from '@/i18n/plain';
import photo from '@/assets/landing-forest.webp';

interface MyTherapist { id: string; name: string | null }

/** Everyone this person is connected to, by the name that therapist shows. */
function useMyTherapists() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ['my-therapists-named', user?.id],
    enabled: !!user,
    queryFn: async (): Promise<MyTherapist[]> => {
      const { data, error } = await supabase.from('therapist_clients').select('id, therapist_user_id').eq('client_user_id', user!.id).eq('status', 'active').order('connected_at', { ascending: true });
      if (error) throw error;
      return Promise.all((data ?? []).map(async (link) => {
        const { data: shown } = await supabase.rpc('get_connected_therapist_display' as never, { p_therapist_user_id: link.therapist_user_id } as never).maybeSingle();
        return { id: link.id, name: (shown as { display_name?: string | null } | null)?.display_name?.trim() || null };
      }));
    },
  });
}

const card = 'mt-4 rounded-[22px] border border-border bg-card p-5 sm:p-6';

function SendCard({ therapist, words }: { therapist: MyTherapist; words: string | null }) {
  const say = useSay();
  const { t } = useTranslation('dashboard');
  const { user } = useAuth();
  const [state, setState] = useState<'ready' | 'sending' | 'sent'>('ready');
  const send = async () => {
    if (!user || !words || state !== 'ready') return;
    setState('sending');
    const { error } = await supabase.from('therapist_client_messages').insert({ therapist_client_id: therapist.id, sender_id: user.id, content: words });
    if (error) {
      setState('ready');
      toast({ title: t('progress.share.errorToast'), variant: 'destructive' });
      return;
    }
    setState('sent');
    toast({ title: t('progress.share.sentToast') });
  };
  return (
    <section className={card}>
      <h2 className="break-words font-display text-[22px] leading-snug text-foreground">{say('Send to {{name}}', { name: therapist.name ?? say('Your therapist') })}</h2>
      {words ? (
        <>
          <p className="mt-1.5 text-[16px] leading-relaxed text-muted-foreground">{say('Only these words are sent.')}</p>
          <blockquote className="mt-3 whitespace-pre-line break-words border-s-[3px] border-[#a9c4b4] ps-4 font-display text-[17px] italic leading-relaxed text-foreground">{words}</blockquote>
          <button type="button" onClick={() => void send()} disabled={state !== 'ready'} className="mt-5 flex min-h-12 w-full items-center justify-center rounded-full bg-forest px-5 text-[16px] font-semibold text-forest-foreground hover:bg-forest/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-60">{state === 'sent' ? say('Sent') : say('Send')}</button>
        </>
      ) : <p className="mt-1.5 text-[16px] leading-relaxed text-muted-foreground">{say('You can send this once you have checked in on three days.')}</p>}
    </section>
  );
}

/** Send the month to a therapist, or print a page for a doctor. The exact words are shown before anything is sent. */
export function SharePage({ month, name }: { month: string; name: string }) {
  const say = useSay();
  const { t } = useTranslation('dashboard');
  const therapists = useMyTherapists();
  const current = useProgressMonth(month);
  const before = useProgressMonth(moveMonth(month, -1));
  const story = useProgressStory('30d');
  const failed = [therapists, current, before].some((q) => q.isError && !q.data);

  let words: string | null = null;
  if (current.data && before.data) {
    const days = [...current.data.days.values()];
    const line = monthLine(days);
    const compared = comparedWithBefore(days, before.data.days.values());
    const helped = whatHelped(current.data.actions);
    if (line !== 'early') words = t('progress.share.messageContent', {
      summary: [`${name}. ${say(MONTH_LINE[line])}`, compared && say(COMPARED[compared]), helped && `${say('What helped')}: ${say(helped.name)}`].filter(Boolean).join('\n'),
      interpolation: { escapeValue: false },
    });
  }
  return (
    <div className="mx-auto max-w-2xl">
      <PhotoHeader image={photo} back={{ label: say('Back'), fallback: `/progress?month=${month}` }} title={say('Share or print')} subtitle={name} />
      {failed ? <div className="mt-4"><LoadFailed onRetry={() => { void therapists.refetch(); void current.refetch(); void before.refetch(); }} /></div>
        : !therapists.data || !current.data || !before.data ? <div className="flex justify-center py-12"><BrandLoader /></div>
          : therapists.data.map((th) => <SendCard key={th.id} therapist={th} words={words} />)}
      {story.isError && !story.data ? <div className="mt-4"><LoadFailed onRetry={() => void story.refetch()} /></div>
        : story.data ? <PrintSummaryCard className={card} summary={story.data.summary} score={story.data.wellbeingScore} />
          : <div className="flex justify-center py-12"><BrandLoader /></div>}
      <Link to="/history" className="mt-5 inline-flex min-h-11 items-center px-1 text-[16px] font-semibold text-forest hover:underline dark:text-foreground">{say('See everything you wrote and did')}</Link>
    </div>
  );
}
