import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowRight, ChevronDown, LifeBuoy, Plus } from 'lucide-react';
import { MobileBottomNav } from '@/components/MobileBottomNav';
import { DesktopShell } from '@/components/layout/DesktopShell';
import { SmartBackButton } from '@/components/navigation/SmartBackButton';
import { usePageMeta } from '@/hooks/usePageMeta';
import { useAdaptiveOrder } from '@/hooks/useAdaptiveOrder';
import { fireMilestone } from '@/lib/milestones';
import { momentImageForPath } from '@/lib/momentImages';
import { cn } from '@/lib/utils';

interface Reset { id: string; label: string; to: string; isNew?: boolean }
interface MomentItem { id: string; label: string; to: string; isNew?: boolean }
interface Group { id: string; title: string; shown: MomentItem[]; more: MomentItem[]; moreLabel?: string; extra?: { label: string; to: string } }

/** Body-first resets, each about two minutes, for when calming down has to come before thinking. */
export const TWO_MINUTE_RESETS: Reset[] = [
  { id: 'breathe', label: 'Breathe with me', to: '/emergency-calm?start=breathing' },
  { id: 'grounding', label: '5-4-3-2-1 grounding', to: '/emergency-calm?start=grounding' },
  { id: 'cold', label: 'Cold water reset', to: '/tools/cold-reset' },
  { id: 'hand-on-heart', label: 'Hand on heart', to: '/moments/hand-on-heart', isNew: true },
  { id: 'look-around', label: 'Look around the room', to: '/moments/look-around', isNew: true },
  { id: 'tipp', label: 'TIPP', to: '/tools?tool=tipp' },
];

const m = (id: string, label: string, to: string, isNew?: boolean): MomentItem => ({ id, label, to, isNew });

/**
 * Every Moment, grouped by how the person feels rather than listed as one
 * long wall. Each group shows its most common Moments; the rest open in place.
 */
export const MOMENT_GROUPS: Group[] = [
  {
    id: 'alert', title: 'My body is on alert',
    shown: [
      m('panicky', 'My body feels panicky', '/moments/panicky'),
      m('racing-heart', 'My heart is racing', '/moments/racing-heart'),
      m('spiralling', "I'm spiralling", '/moments/spiralling'),
      m('overwhelmed', 'Everything is too much', '/moments/overwhelmed'),
    ],
    more: [
      m('anxious', 'I feel anxious', '/moments/anxious'),
      m('sensory-overload', 'Too much noise and light', '/moments/sensory-overload'),
      m('restless', "I can't sit still", '/moments/restless'),
      m('ground', 'I need to feel grounded', '/moments/ground'),
    ],
    moreLabel: 'Anxious, too much noise, restless and more',
  },
  {
    id: 'mind', title: "My mind won't stop",
    shown: [
      m('overthinking', "I'm overthinking", '/moments/overthinking'),
      m('worst-best-likely', 'Worst, best, most likely', '/moments/worst-best-likely', true),
    ],
    more: [
      m('overthinking-exhaustion', 'Worn out from overthinking', '/moments/overthinking-exhaustion'),
      m('dreading', "I'm dreading something", '/moments/dreading'),
      m('all-or-nothing', 'All-or-nothing thinking', '/moments/all-or-nothing'),
      m('control-everything', 'I need to control everything', '/moments/control-everything'),
    ],
    moreLabel: 'Dreading, all-or-nothing, needing control and more',
  },
  {
    id: 'heavy', title: 'I feel heavy',
    shown: [
      m('low', 'I feel low', '/moments/low'),
      m('tearful', "I can't stop crying", '/moments/tearful'),
      m('lonely', "I'm lonely", '/moments/lonely'),
    ],
    more: [
      m('numb', 'I feel numb', '/moments/numb'),
      m('far-away', 'I feel far away', '/moments/faraway'),
      m('ashamed', 'I feel ashamed', '/moments/ashamed'),
      m('guilty', 'I feel guilty', '/moments/guilty'),
      m('grieving', "I'm grieving", '/moments/grief'),
      m('heartbreak', "I'm heartbroken", '/moments/heartbreak'),
      m('homesick', "I'm homesick", '/moments/homesick'),
    ],
    moreLabel: 'Numb, ashamed, guilty, heartbreak and more',
  },
  {
    id: 'hurt', title: "I'm angry or hurt by someone",
    shown: [m('angry', "I'm so angry", '/moments/anger')],
    more: [
      m('after-argument', 'After an argument', '/moments/after-argument'),
      m('jealous', 'I feel jealous', '/moments/jealous'),
      m('saying-no', 'I need to say no', '/moments/saying-no'),
      m('disappointing-people', "I'm afraid of letting people down", '/moments/disappointing-people'),
    ],
    moreLabel: 'After an argument, jealous, saying no',
  },
  {
    id: 'pressure', title: "I'm under pressure",
    shown: [
      m('fear-of-failure', 'Scared of failing', '/moments/fear-of-failure'),
      m('self-doubt', 'Doubting myself', '/moments/self-doubt'),
    ],
    more: [
      m('exam-nerves', 'Exam or test nerves', '/moments/exam-nerves'),
      m('not-enough', "I'm not doing enough", '/moments/not-enough'),
      m('too-hard-on-yourself', "I'm being too hard on myself", '/moments/too-hard-on-yourself'),
      m('rest-guilt', 'I feel guilty for resting', '/moments/rest-guilt'),
      m('feeling-stuck', 'I feel stuck', '/moments/feeling-stuck'),
      m('starting-again', 'Starting again', '/moments/starting-again'),
      m('asking-for-help', "It's hard to ask for help", '/moments/asking-for-help'),
      m('life-figured-out', "Everyone else has life figured out", '/moments/life-figured-out'),
    ],
  },
  {
    id: 'sleep', title: "I can't sleep",
    shown: [m('cant-sleep', "I can't sleep", '/moments/cant-sleep')],
    more: [],
    extra: { label: 'Calm sounds for sleep', to: '/toolkit?view=sounds' },
  },
];

function MomentTile({ item, onOpen }: { item: MomentItem; onOpen: () => void }) {
  const img = momentImageForPath(item.to);
  return (
    <Link
      to={`${item.to}${item.to.includes('?') ? '&' : '?'}from=moment_${item.id}`}
      onClick={onOpen}
      className="tap group relative flex h-[130px] min-w-0 flex-col justify-end overflow-hidden rounded-2xl border border-card-border bg-card text-left shadow-soft transition-shadow hover:shadow-lift focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:h-[150px]"
    >
      {img ? (
        <img src={img} alt="" width={400} height={300} loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105 motion-reduce:transition-none" />
      ) : (
        <span className="absolute inset-0 bg-gradient-to-br from-sage-pale to-primary/30" aria-hidden="true" />
      )}
      <span className="absolute inset-0 bg-gradient-to-t from-foreground/75 via-foreground/20 to-transparent" aria-hidden="true" />
      {item.isNew && (
        <span className="absolute left-3 top-3 rounded-lg bg-card px-2 py-0.5 text-[11px] font-semibold text-forest">New</span>
      )}
      <span className="relative p-3 font-display text-[17px] leading-tight text-background">{item.label}</span>
    </Link>
  );
}

/** Every Moment in one place: quick resets first, then Moments grouped by how you feel. */
export default function MomentsAll() {
  const { t } = useTranslation('dashboard');
  usePageMeta({ title: 'Moments | Theralink', description: 'Short guided help for hard moments: two-minute resets, and Moments grouped by how you feel.' });
  const { recordUse } = useAdaptiveOrder('moments');
  const [open, setOpen] = useState<Record<string, boolean>>({});
  const opened = (id: string) => { recordUse(id); void fireMilestone('first_moment'); };

  return (
    <div className="min-h-screen bg-background pb-28 text-foreground md:pb-0">
      <DesktopShell>
        <main id="main-content" className="mx-auto w-full max-w-5xl px-4 py-6 sm:px-6 lg:px-8">
          <SmartBackButton
            label={t('momentsAll.back', 'Home')}
            className="mb-4 h-auto gap-1.5 px-0 text-sm text-muted-foreground hover:bg-transparent hover:text-foreground"
            iconClassName="mr-0"
          />
          <h1 className="font-display text-3xl text-foreground sm:text-4xl">{t('momentsAll.titleNew', 'For moments like this')}</h1>
          <p className="mt-2 max-w-2xl text-[15px] leading-relaxed text-muted-foreground">
            {t('momentsAll.subtitleNew', 'Help for right now. Pick what fits how you feel. Each one takes a few minutes, and you can stop whenever you like.')}
          </p>

          <section aria-labelledby="resets-heading" className="mt-7">
            <h2 id="resets-heading" className="font-display text-[22px] leading-tight">{t('momentsAll.resetsTitle', 'Two-minute resets')}</h2>
            <p className="mt-1 text-[14px] text-muted-foreground">{t('momentsAll.resetsSub', 'When you need your body to calm down first.')}</p>
            <ul className="mt-3 flex flex-wrap gap-2">
              {TWO_MINUTE_RESETS.map((r, i) => (
                <li key={r.id}>
                  <Link
                    to={r.to}
                    onClick={() => opened(`reset-${r.id}`)}
                    className={cn(
                      'inline-flex min-h-11 items-center gap-1.5 rounded-full px-4 text-[14px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                      i === 0 ? 'bg-forest font-semibold text-cream hover:bg-forest/90' : 'border border-card-border bg-card font-medium text-foreground hover:border-primary/40',
                    )}
                  >
                    {r.label}
                    {r.isNew && <span className="rounded-md bg-sage-pale px-1.5 py-0.5 text-[11px] font-semibold text-forest">New</span>}
                  </Link>
                </li>
              ))}
            </ul>
          </section>

          {MOMENT_GROUPS.map((g) => {
            const expanded = !!open[g.id];
            const items = expanded ? [...g.shown, ...g.more] : g.shown;
            return (
              <section key={g.id} aria-labelledby={`group-${g.id}`} className="mt-8">
                <h2 id={`group-${g.id}`} className="font-display text-[22px] leading-tight">{g.title}</h2>
                <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-4">
                  {items.map((item) => <MomentTile key={item.id} item={item} onOpen={() => opened(item.id)} />)}
                </div>
                {g.more.length > 0 && (
                  <button
                    type="button"
                    aria-expanded={expanded}
                    onClick={() => setOpen((o) => ({ ...o, [g.id]: !expanded }))}
                    className="mt-2 inline-flex min-h-11 items-center gap-1.5 rounded-lg px-1 text-[14px] font-semibold text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {expanded ? 'Show fewer' : g.moreLabel ?? `Show ${g.more.length} more`}
                    <ChevronDown className={cn('h-4 w-4 transition-transform', expanded && 'rotate-180')} aria-hidden="true" />
                  </button>
                )}
                {g.extra && (
                  <Link to={g.extra.to} className="mt-2 inline-flex min-h-11 items-center gap-1.5 rounded-lg px-1 text-[14px] font-semibold text-primary hover:underline">
                    {g.extra.label}
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                )}
              </section>
            );
          })}

          <Link
            to="/moments/capture"
            className="group mt-10 flex min-h-16 items-center gap-3 rounded-2xl border border-card-border bg-card p-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sage-pale text-forest"><Plus className="h-4 w-4" aria-hidden="true" /></span>
            <span className="min-w-0 flex-1">
              <span className="block text-[15px] font-semibold text-foreground">{t('momentsAll.captureTitle', 'Capture a moment')}</span>
              <span className="mt-0.5 block text-[13px] leading-5 text-muted-foreground">{t('momentsAll.captureBody', "A feeling, something that happened, a thought, or something you're proud of.")}</span>
            </span>
            <ArrowRight className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
          </Link>

          <Link
            to="/get-help"
            className="mt-4 flex min-h-12 items-center justify-center gap-2 rounded-2xl border border-destructive/30 bg-card px-4 text-[15px] font-semibold text-destructive hover:bg-destructive/5"
          >
            <LifeBuoy className="h-4 w-4" aria-hidden="true" />
            {t('momentsAll.urgent', 'Need urgent help?')}
          </Link>
        </main>
      </DesktopShell>
      <MobileBottomNav />
    </div>
  );
}
