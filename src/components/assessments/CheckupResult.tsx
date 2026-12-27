import type { ReactNode } from 'react';
import { ChevronDown } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { format } from '@/lib/dateFormat';
import { useSay } from '@/i18n/plain';
import { Button } from '@/components/ui/button';
import { CHECKUPS, checkupAdvice, checkupBefore, checkupChange } from '@/lib/checkups';
import {
  getAssessmentInfo, getDASS21SubscoreSeverity, getDASS21Subscores, getSeverityExplanation, getSeverityLabel, reportsSelfHarm,
  type ClinicalAssessment,
} from '@/hooks/useClinicalAssessments';
import { SelfHarmHelp } from './SelfHarmHelp';

interface CheckupResultProps {
  result: ClinicalAssessment;
  /** Every past result, newest first, to say what changed. */
  all: ClinicalAssessment[];
  /** Adds what may help and the answers, for the result's own page. */
  full?: boolean;
  heading?: 'h1' | 'h2';
  children?: ReactNode;
}

/** One check-up, in one plain sentence. No score unless the person opens their answers. */
export function CheckupResult({ result, all, full = false, heading: Heading = 'h2', children }: CheckupResultProps) {
  const say = useSay();
  const { t } = useTranslation('assessments');
  const type = result.assessment_type;
  const isWho5 = type === 'who5';
  const info = getAssessmentInfo(t, type);
  const before = checkupBefore(all, result);
  const change = checkupChange(result, before);
  const selfHarm = reportsSelfHarm(type, result.responses);
  const level = getSeverityLabel(t, result.severity, isWho5);
  const parts = type === 'dass21' ? getDASS21Subscores(result.responses) : null;

  const headline = !change ? level
    : change === 'lighter' ? say('A little lighter than last time')
    : change === 'heavier' ? say('A little heavier than last time')
    : say('About the same as last time');

  return (
    <div className="space-y-5">
      {/* After an answer about self-harm there is no level: "minimal" or "lighter" would be the wrong thing to read. */}
      {selfHarm && (full ? <><SelfHarmHelp />{children}</> : (
        <article className="rounded-[26px] border border-rust/25 bg-rust/[0.07] px-6 py-6">
          <Heading className="font-display text-[24px] font-normal leading-tight text-foreground">{t('results.selfHarmTitle', 'You told us you have had thoughts of hurting yourself')}</Heading>
          <p className="mt-3 text-[15px] leading-relaxed text-foreground/85">{t('results.selfHarmBody', 'Thank you for being honest. You deserve support with this, whatever your score says. Please talk to someone today. If you might act on these thoughts, call emergency services now.')}</p>
          <Button asChild className="mt-5 h-auto min-h-12 w-full whitespace-normal rounded-full"><Link to="/get-help">{t('results.selfHarmPlan', 'Open crisis help and my safety plan')}</Link></Button>
          {children && <div className="mt-5">{children}</div>}
        </article>
      ))}
      {!selfHarm && <article className="rounded-[26px] border border-card-border bg-card px-6 py-6">
        <p className="text-[14px] text-muted-foreground">{say(CHECKUPS[type].name)} · {format(new Date(result.created_at), 'd MMMM')}</p>
        <Heading className="mt-2 font-display text-[28px] font-normal leading-tight text-foreground">{headline}</Heading>
        <p className="mt-3 text-[16px] leading-relaxed text-foreground/85">{getSeverityExplanation(t, type, result.severity, say)}</p>
        {before && (
          <p className="mt-2 text-[14px] text-muted-foreground">
            {format(new Date(result.created_at), 'd MMMM')}: {level}. {format(new Date(before.created_at), 'd MMMM')}: {getSeverityLabel(t, before.severity, isWho5)}.
          </p>
        )}
        {parts && full && (
          <dl className="mt-5 divide-y divide-border/60 border-t border-border/60">
            {([['depression', say('Low mood')], ['anxiety', say('Anxiety')], ['stress', say('Stress')]] as const).map(([key, name]) => (
              <div key={key} className="flex items-center justify-between py-3 text-[15px]">
                <dt className="text-muted-foreground">{name}</dt>
                <dd className="font-semibold text-foreground">{getSeverityLabel(t, getDASS21SubscoreSeverity(key, parts[key]))}</dd>
              </div>
            ))}
          </dl>
        )}
        {children && <div className="mt-5">{children}</div>}
      </article>}

      {full && !selfHarm && (
        <section aria-labelledby="checkup-next" className="rounded-[26px] border border-card-border bg-card px-6 py-5">
          <h2 id="checkup-next" className="font-display text-[21px] text-foreground">{t('results.recommendations')}</h2>
          <ul className="mt-3 space-y-3 text-[15px] leading-relaxed text-foreground/85">
            {checkupAdvice(t, result).map((a) => <li key={a.text}>{a.text}</li>)}
          </ul>
        </section>
      )}

      {full && info.questions.length > 0 && (
        <details className="group rounded-[26px] border border-card-border bg-card">
          <summary className="flex min-h-[60px] cursor-pointer list-none items-center justify-between gap-4 px-6 text-[16px] font-semibold text-foreground [&::-webkit-details-marker]:hidden">
            {t('results.yourResponses')}
            <ChevronDown className="h-4 w-4 transition-transform group-open:rotate-180" aria-hidden="true" />
          </summary>
          <div className="px-6 pb-5">
            <p className="text-[14px] leading-relaxed text-muted-foreground">
              {t('history.scoreLabel', { score: result.total_score, max: info.maxScore })}. {say('A doctor or therapist may ask for this number.')}
            </p>
            <dl className="mt-3 divide-y divide-border/60">
              {info.questions.map((q, i) => (
                <div key={q.id} className="py-3">
                  <dt className="text-[14px] leading-snug text-muted-foreground">{q.text}</dt>
                  <dd className="mt-1 text-[15px] text-foreground">{info.responseOptions[result.responses[i]]?.label ?? t('results.notAvailable')}</dd>
                </div>
              ))}
            </dl>
          </div>
        </details>
      )}
    </div>
  );
}
