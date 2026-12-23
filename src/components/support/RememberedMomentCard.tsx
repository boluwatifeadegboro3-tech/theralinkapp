import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { useAuth } from '@/lib/auth';
import { useAiConsent } from '@/hooks/useAiConsent';
import { momentImageForPath } from '@/lib/momentImages';
import { markMomentNextStepAnswered, readMomentNextStep, type MomentNextStep } from '@/lib/rememberedMoment';
import { dateLanguage } from '@/lib/dateFormat';

/** How long ago, for the card ("On Monday") and for the message ("Monday"). */
function when(at: number, t: (k: string, d: string, o?: Record<string, string>) => string, now = new Date()): { lead: string; plain: string } {
  const startOf = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  const days = Math.round((startOf(now) - startOf(new Date(at))) / 86_400_000);
  if (days <= 0) return { lead: t('remembered.today', 'Today'), plain: t('remembered.todayPlain', 'today') };
  if (days === 1) return { lead: t('remembered.yesterday', 'Yesterday'), plain: t('remembered.yesterdayPlain', 'yesterday') };
  const day = new Date(at).toLocaleDateString(dateLanguage(), { weekday: 'long' });
  return { lead: t('remembered.onDay', 'On {{day}}', { day }), plain: day };
}

/**
 * A new Thera chat opens by asking how the step planned in a recent Moment
 * went. Shown once per Moment, only while AI memory is on. Answering sends a
 * plain message, so Thera picks it up like anything else they say.
 */
export function RememberedMomentCard({ onAnswer, disabled }: { onAnswer: (message: string) => void; disabled?: boolean }) {
  const { t } = useTranslation('support');
  const { user } = useAuth();
  const { settings, loading } = useAiConsent();
  const [answered, setAnswered] = useState(false);
  const step: MomentNextStep | null = user && !answered ? readMomentNextStep(user.id) : null;

  if (!user || !step || loading || !settings.ai_features_enabled || !settings.ai_memory_enabled) return null;

  const day = when(step.at, (k, d, o) => t(k, d, o));
  const photo = momentImageForPath(step.route);
  const answer = (reply: string) => {
    markMomentNextStepAnswered(user.id, step.at);
    setAnswered(true);
    onAnswer(t('remembered.message', 'About my "{{title}}" Moment from {{day}}: my next step was "{{step}}". {{reply}}', {
      title: step.title, day: day.plain, step: step.text, reply,
    }));
  };
  const dismiss = () => { markMomentNextStepAnswered(user.id, step.at); setAnswered(true); };
  const chip = 'min-h-11 rounded-full border border-forest px-4 text-[14px] font-medium text-forest hover:bg-forest/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50';

  return (
    <section aria-labelledby="remembered-moment" className="space-y-3">
      <p id="remembered-moment" className="max-w-[86%] rounded-2xl rounded-bl-md border border-border/70 bg-card px-4 py-3 text-[15px] leading-snug text-foreground">
        {t('remembered.intro', '{{day}} you did a Moment. You planned a next step:', { day: day.lead })}
      </p>
      <Link to={step.route} className="block overflow-hidden rounded-2xl border border-border/70 bg-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
        <div className="relative h-20 bg-sage-pale">
          {photo && <img src={photo} alt="" className="h-full w-full object-cover" loading="lazy" />}
          <div className="absolute inset-0 bg-gradient-to-t from-forest/80 via-forest/20 to-transparent" aria-hidden="true" />
          <span className="absolute bottom-2.5 left-4 right-4 font-display text-lg leading-tight text-forest-foreground">{step.title}</span>
        </div>
        <div className="px-4 py-3">
          <p className="font-sans text-[11px] font-semibold uppercase tracking-[0.1em] text-muted-foreground">{step.label}</p>
          <p className="mt-0.5 text-[15px] font-medium text-foreground">{step.text}</p>
        </div>
      </Link>
      <p className="max-w-[86%] rounded-2xl rounded-bl-md border border-border/70 bg-card px-4 py-3 text-[15px] text-foreground">
        {t('remembered.ask', 'How did it go?')}
      </p>
      <div className="flex flex-wrap gap-2">
        <button type="button" className={chip} disabled={disabled} onClick={() => answer(t('remembered.did', 'I did it'))}>{t('remembered.did', 'I did it')}</button>
        <button type="button" className={chip} disabled={disabled} onClick={() => answer(t('remembered.notYet', 'Not yet'))}>{t('remembered.notYet', 'Not yet')}</button>
        <button type="button" className={chip} disabled={disabled} onClick={dismiss}>{t('remembered.else', 'Something else is on my mind')}</button>
      </div>
      <p className="pt-1 text-center text-xs text-muted-foreground">
        {t('remembered.note', 'Thera remembers your Moments for a week.')}{' '}
        <Link to="/settings#privacy" className="underline underline-offset-2 hover:text-foreground">{t('remembered.change', 'Change in Settings')}</Link>
      </p>
    </section>
  );
}
