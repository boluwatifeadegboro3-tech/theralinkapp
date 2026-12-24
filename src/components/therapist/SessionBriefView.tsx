import { useTranslation } from 'react-i18next';
import { ChevronDown, Eye, ShieldAlert, ShieldCheck } from 'lucide-react';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { useSharingPending } from '@/hooks/useSharingPending';
import type { BriefDay, SessionBrief, SourcedLine } from '@/lib/sessionBrief';
import { useSay } from '@/i18n/plain';

const eyebrow = 'mb-3 font-sans text-[11.5px] font-bold uppercase tracking-[0.14em] text-sage';
const card = 'rounded-[22px] border border-card-border bg-card p-5 sm:p-6';

function Fold({ title, hint, items }: { title: string; hint: string; items: string[] }) {
  return (
    <Collapsible defaultOpen className="rounded-[18px] border border-card-border bg-card">
      <CollapsibleTrigger className="group flex w-full items-center justify-between gap-3 rounded-[18px] px-5 py-4 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
        <span className="text-[14.5px] font-semibold text-forest">{title}</span>
        <span className="flex items-center gap-1.5 text-[13px] text-muted-foreground">
          {hint}
          <ChevronDown className="h-4 w-4 transition-transform group-data-[state=open]:rotate-180" aria-hidden="true" />
        </span>
      </CollapsibleTrigger>
      <CollapsibleContent>
        <ul className="space-y-2 px-5 pb-5 text-[14px] leading-relaxed text-foreground/85">
          {items.map((item, i) => <li key={i}>{item}</li>)}
        </ul>
      </CollapsibleContent>
    </Collapsible>
  );
}

function Tagged({ id, title, items }: { id: string; title: string; items: SourcedLine[] }) {
  if (!items.length) return null;
  return (
    <section className={card} aria-labelledby={id}>
      <h4 id={id} className={eyebrow}>{title}</h4>
      <ul className="divide-y divide-border/60">
        {items.map((g, i) => (
          <li key={i} className="flex gap-3 py-3 text-[14.5px] leading-relaxed text-foreground first:pt-0 last:pb-0">
            {g.tag && <span className="h-fit min-w-[84px] shrink-0 rounded-full bg-sage-pale px-2.5 py-0.5 text-center text-[12px] font-bold text-forest">{g.tag}</span>}
            <span className="min-w-0 break-words">
              {g.text}
              {g.source && <span className="mt-1 block text-[12.5px] text-muted-foreground">{g.source}</span>}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** One day of their week: what happened, then the feelings they chose. */
function Day({ d }: { d: BriefDay }) {
  const { t } = useTranslation('therapist');
  if (d.quiet) return (
    <li className="flex flex-wrap gap-x-4 gap-y-0.5 py-3 text-[13.5px] text-muted-foreground sm:flex-nowrap">
      <span className="font-semibold sm:w-[88px] sm:shrink-0">{d.day}</span>
      <span>{t('sessionBrief.quietDay', 'Nothing shared')}</span>
    </li>
  );
  return (
    <li className="flex flex-col gap-x-4 gap-y-1 py-4 sm:flex-row">
      <h5 className="font-sans text-[14px] font-semibold text-forest sm:w-[88px] sm:shrink-0">{d.day}</h5>
      <div className="min-w-0 space-y-2.5">
        <p className="break-words text-[15px] leading-relaxed text-foreground">{d.text}</p>
        {d.felt.length > 0 && (
          <ul className="flex flex-wrap gap-1.5" aria-label={t('sessionBrief.dayFelt', 'Feelings they chose')}>
            {d.felt.map((f) => <li key={f} className="rounded-full bg-sage-pale px-2.5 py-0.5 text-[12.5px] font-medium text-forest">{f}</li>)}
          </ul>
        )}
      </div>
    </li>
  );
}

/** The pre-session brief: how their week went, what they are going through, what they may not bring up, and what to focus on. */
export function SessionBriefView({ brief, clientId }: { brief: SessionBrief; /** Explains an empty brief when the client has not chosen what to share. */ clientId?: string | null }) {
  const say = useSay();
  const { t } = useTranslation('therapist');
  const sharingPending = useSharingPending(clientId);
  const pendingNote = sharingPending && (
    <div role="note" className="space-y-1 rounded-[18px] border border-card-border bg-card px-5 py-4">
      <p className="text-[14.5px] font-semibold text-foreground">{t('sharingPending.title', "This client hasn't chosen what to share yet")}</p>
      <p className="text-[14px] leading-relaxed text-muted-foreground">{t('sharingPending.briefBody', 'This brief can only use your own notes until they answer the question in the app. Sharing is their choice, so it may help to talk about it together.')}</p>
    </div>
  );
  const hasEvidence = !!brief.week || brief.days.length > 0 || !!brief.focus || [brief.safety, brief.quotes, brief.triggers, brief.patterns, brief.goingOn, brief.helping, brief.progress, brief.mayNotSay, brief.bring, brief.earlier, brief.plan].some((items) => items.length > 0);
  if (!hasEvidence) return pendingNote || (
    <section className={`${card} space-y-4`} aria-label={say('No shared updates yet')}>
      <h4 className="font-display text-xl text-foreground">{say('No shared updates to prepare from yet')}</h4>
      <p className="text-sm leading-relaxed text-muted-foreground">{say('There are no shared words, session topics or earlier notes in this brief. That does not tell us how your client is feeling, or whether there are safety concerns.')}</p>
      <p className="text-sm leading-relaxed text-foreground">{say('Start with their account of the week. Invite them to add a topic or share an entry if they want to, and record what you agree to pick up next time.')}</p>
    </section>
  );
  return (
    <div className="space-y-6">
      {pendingNote}
      {brief.recordOnly && <p role="note" className="text-sm leading-relaxed text-muted-foreground">{say('From saved records, without AI synthesis. The dated words and earlier notes below are still available for your review.')}</p>}
      {brief.safety.length > 0 ? (
        <div role="note" className="flex items-start gap-3 rounded-[18px] bg-destructive/10 px-5 py-4 text-[14px] text-destructive">
          <ShieldAlert className="mt-0.5 h-[18px] w-[18px] shrink-0" aria-hidden="true" />
          <div>
            <p className="font-semibold">{t('sessionBrief.safetyTitle', 'Safety first')}</p>
            <ul className="mt-1 space-y-1">{brief.safety.map((s, i) => <li key={i}>{s}</li>)}</ul>
          </div>
        </div>
      ) : (
        <p className="flex items-center gap-2.5 rounded-[18px] bg-sage-pale px-5 py-3.5 text-[14px] text-forest">
          <ShieldCheck className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />
          {t('sessionBrief.noSafety', 'No open safety flags or alerts.')}
        </p>
      )}

      {brief.week && (
        <section className={card} aria-labelledby="brief-week">
          <h4 id="brief-week" className={eyebrow}>{t('sessionBrief.overview', 'Quick overview')}</h4>
          <p className="text-[16px] leading-relaxed text-foreground">{brief.week}</p>
        </section>
      )}

      {brief.days.length > 0 && (
        <section className={card} aria-labelledby="brief-days">
          <h4 id="brief-days" className={eyebrow}>{t('sessionBrief.theirWeekDays', 'Their week, day by day')}</h4>
          <ol className="divide-y divide-border/60 [&>li:first-child]:pt-0 [&>li:last-child]:pb-0">
            {brief.days.map((d) => <Day key={d.day} d={d} />)}
          </ol>
        </section>
      )}

      <Tagged id="brief-triggers" title={t('sessionBrief.triggers', 'Triggers')} items={brief.triggers} />
      <Tagged id="brief-patterns" title={t('sessionBrief.patterns', 'Patterns')} items={brief.patterns} />
      <Tagged id="brief-going" title={t('sessionBrief.goingOn', 'What they are going through')} items={brief.goingOn} />
      {brief.quotes.length > 0 && (
        <section className={card} aria-labelledby="brief-words">
          <h4 id="brief-words" className={eyebrow}>{t('sessionBrief.inTheirWords', 'In their words')}</h4>
          <div className="space-y-4">
            {brief.quotes.map((q, i) => (
              <figure key={i} className="border-l-[3px] border-sage-soft pl-4">
                <blockquote className="font-display text-[17px] italic leading-snug text-forest">"{q.text}"</blockquote>
                {q.source && <figcaption className="mt-1.5 text-[12.5px] text-muted-foreground">{q.source}</figcaption>}
              </figure>
            ))}
          </div>
        </section>
      )}

      <Tagged id="brief-helping" title={t('sessionBrief.helping', 'What is helping')} items={brief.helping} />
      <Tagged id="brief-progress" title={t('sessionBrief.progress', 'Progress since last session')} items={brief.progress} />

      {brief.mayNotSay.length > 0 && (
        <section className="rounded-[22px] border border-card-border bg-sage-pale p-5 sm:p-6" aria-labelledby="brief-maynot">
          <h4 id="brief-maynot" className={`${eyebrow} flex items-center gap-2`}>
            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
            {t('sessionBrief.mayNotSay', 'They may not bring up')}
          </h4>
          <ul className="space-y-3">
            {brief.mayNotSay.map((m, i) => (
              <li key={i} className="flex gap-3 text-[14.5px] leading-relaxed text-foreground">
                {m.tag && <span className="h-fit min-w-[76px] shrink-0 rounded-full bg-card px-2.5 py-0.5 text-center text-[12px] font-bold text-forest">{m.tag}</span>}
                <span>{m.text}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {brief.bring.length > 0 && (
        <section className={card} aria-labelledby="brief-bring">
          <h4 id="brief-bring" className={eyebrow}>{t('sessionBrief.wantToTalk', 'They want to talk about')}</h4>
          <ul className="space-y-2.5">
            {brief.bring.map((b, i) => (
              <li key={i} className="flex gap-3 text-[14.5px] text-foreground">
                <span className="h-fit shrink-0 rounded-full bg-sage-pale px-2.5 py-0.5 text-[12px] font-bold text-forest">
                  {b.from === 'them' ? t('sessionBrief.fromThem', 'From them') : t('sessionBrief.fromYou', 'From you')}
                </span>
                <span>"{b.text}"</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {(brief.focus || brief.discuss.length > 0 || brief.questions.length > 0) && (
        <section className={card} aria-labelledby="brief-start">
          <h4 id="brief-start" className={eyebrow}>{t('sessionBrief.startWith', 'Focus for this session')}</h4>
          {brief.focus && <p className="text-[15px] leading-relaxed">{brief.focus}</p>}
          {brief.discuss.length > 0 && (
            <>
              <p className="mt-4 text-[12.5px] text-muted-foreground">{t('sessionBrief.discuss', 'To talk through')}</p>
              <ol className="mt-1.5 list-decimal space-y-1.5 pl-5 text-[14.5px] leading-relaxed marker:text-muted-foreground">
                {brief.discuss.map((d, i) => <li key={i}>{d}</li>)}
              </ol>
            </>
          )}
          {brief.questions.length > 0 && (
            <>
              <p className="mt-4 text-[12.5px] text-muted-foreground">{t('sessionBrief.youCouldAsk', 'You could ask')}</p>
              <ul className="mt-2 space-y-2">
                {brief.questions.map((q, i) => (
                  <li key={i} className="rounded-[14px] bg-muted/40 px-4 py-3 font-display text-[16.5px] italic leading-snug">"{q}"</li>
                ))}
              </ul>
            </>
          )}
        </section>
      )}

      {brief.earlier.length > 0 && (
        <Fold title={t('sessionBrief.earlierNotes', 'From your earlier notes')} hint={t('sessionBrief.thingsToPickUp', { count: brief.earlier.length, defaultValue: '{{count}} to pick up' })} items={brief.earlier} />
      )}
      {brief.plan.length > 0 && (
        <Fold title={t('sessionBrief.planGoals', 'Plan and goals')} hint={t('sessionBrief.lines', { count: brief.plan.length, defaultValue: '{{count}} lines' })} items={brief.plan} />
      )}

      <p className="px-1 text-[12.5px] leading-relaxed text-muted-foreground">
        {brief.basedOn ? `${t('sessionBrief.basedOn', 'Based on')}: ${brief.basedOn} ` : ''}
        {brief.recordOnly ? say('Only shared records and your notes. No inferred feelings, ratings or diagnosis.') : t('sessionBrief.footer', 'Written with AI only from what your client shared and what you recorded. Never ratings, never a diagnosis.')}
      </p>
    </div>
  );
}
