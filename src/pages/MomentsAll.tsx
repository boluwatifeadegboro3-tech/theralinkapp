import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useSay } from '@/i18n/plain';
import { ArrowRight, ChevronDown, LifeBuoy, Plus } from 'lucide-react';
import { MobileBottomNav } from '@/components/MobileBottomNav';
import { DesktopShell } from '@/components/layout/DesktopShell';
import { usePageMeta } from '@/hooks/usePageMeta';
import { useAdaptiveOrder } from '@/hooks/useAdaptiveOrder';
import { fireMilestone } from '@/lib/milestones';
import { momentImageForPath } from '@/lib/momentImages';
import { PhotoHeader } from '@/components/layout/PhotoHeader';
import { MakeOwnMoment } from '@/components/moments/MakeOwnMoment';
import { cn } from '@/lib/utils';
import MOMENTS_HERO from '@/assets/moments/fear-of-failure.webp';

interface MomentItem { id: string; label: string; to: string; isNew?: boolean }
interface Group { id: string; title: string; items: MomentItem[]; extra?: { label: string; to: string } }

const m = (id: string, label: string, to: string, isNew?: boolean): MomentItem => ({ id, label, to, isNew });

/**
 * Every Moment, grouped by how the person feels rather than listed as one
 * long wall. The first group is open and the rest open with a tap, so the page
 * stays short; coming back from a Moment finds the same groups open.
 * Real-life situations (a breakup, an argument, an exam) live in the group
 * they belong to, so there is one place to find everything.
 */
export const MOMENT_GROUPS: Group[] = [
  {
    id: 'alert', title: 'My body is on alert',
    items: [
      m('panicky', 'My body feels panicky', '/moments/panicky'),
      m('racing-heart', 'My heart is racing', '/moments/racing-heart'),
      m('spiralling', "I'm spiralling", '/moments/spiralling'),
      m('overwhelmed', 'Everything is too much', '/moments/overwhelmed'),
      m('anxious', 'I feel anxious', '/moments/anxious'),
      m('sensory-overload', 'Too much noise and light', '/moments/sensory-overload'),
      m('restless', "I can't sit still", '/moments/restless'),
      m('ground', 'I need to feel grounded', '/moments/ground'),
    ],
  },
  {
    id: 'mind', title: "My mind won't stop",
    items: [
      m('overthinking', "I'm overthinking", '/moments/overthinking'),
      m('worst-best-likely', 'Worst, best, most likely', '/moments/worst-best-likely', true),
      m('overthinking-exhaustion', 'Worn out from overthinking', '/moments/overthinking-exhaustion'),
      m('dreading', "I'm dreading something", '/moments/dreading'),
      m('all-or-nothing', 'All-or-nothing thinking', '/moments/all-or-nothing'),
      m('control-everything', 'I need to control everything', '/moments/control-everything'),
    ],
  },
  {
    id: 'heavy', title: 'I feel heavy',
    items: [
      m('low', 'I feel low', '/moments/low'),
      m('tearful', "I can't stop crying", '/moments/tearful'),
      m('lonely', "I'm lonely", '/moments/lonely'),
      m('numb', 'I feel numb', '/moments/numb'),
      m('far-away', 'I feel far away', '/moments/faraway'),
      m('ashamed', 'I feel ashamed', '/moments/ashamed'),
      m('guilty', 'I feel guilty', '/moments/guilty'),
      m('grieving', "I'm grieving", '/moments/grief'),
      m('homesick', "I'm homesick", '/moments/homesick'),
    ],
  },
  {
    id: 'hurt', title: "I'm angry or hurt by someone",
    items: [
      m('angry', "I'm so angry", '/moments/anger'),
      m('heartbreak', 'After a breakup', '/moments/heartbreak'),
      m('message-my-ex', 'I want to message my ex', '/moments/message-my-ex', true),
      m('thinking-about-them', "I can't stop thinking about them", '/moments/thinking-about-them', true),
      m('after-argument', 'After an argument', '/moments/after-argument'),
      m('jealous', 'I feel jealous', '/moments/jealous'),
      m('saying-no', 'I need to say no', '/moments/saying-no'),
      m('disappointing-people', "I'm afraid of letting people down", '/moments/disappointing-people'),
    ],
  },
  {
    id: 'pressure', title: "I'm under pressure",
    items: [
      m('fear-of-failure', 'Scared of failing', '/moments/fear-of-failure'),
      m('self-doubt', 'Doubting myself', '/moments/self-doubt'),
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
    items: [m('cant-sleep', "I can't sleep", '/moments/cant-sleep')],
    extra: { label: 'Calm sounds for sleep', to: '/toolkit?view=sounds' },
  },
];

/** Groups left open, kept for this visit so Back from a Moment returns to the same place. */
let openGroups: string[] = [MOMENT_GROUPS[0].id];
const rememberOpen = (ids: string[]) => { openGroups = ids; };

function MomentTile({ item, onOpen }: { item: MomentItem; onOpen: () => void }) {
  const say = useSay();
  const img = momentImageForPath(item.to);
  return (
    <Link
      to={`${item.to}${item.to.includes('?') ? '&' : '?'}from=moment_${item.id}`}
      onClick={onOpen}
      className="on-photo tap group relative flex h-[130px] min-w-0 flex-col justify-end overflow-hidden rounded-2xl border border-card-border bg-card text-left shadow-soft transition-shadow hover:shadow-lift focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:h-[150px]"
    >
      {img ? (
        <img src={img} alt="" width={400} height={300} loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105 motion-reduce:transition-none" />
      ) : (
        <span className="absolute inset-0 bg-gradient-to-br from-sage-pale to-primary/30" aria-hidden="true" />
      )}
      <span className="absolute inset-0 bg-gradient-to-t from-foreground/75 via-foreground/20 to-transparent" aria-hidden="true" />
      {item.isNew && (
        <span className="absolute left-3 top-3 rounded-lg bg-card px-2 py-0.5 text-[11px] font-semibold text-forest">{say('New')}</span>
      )}
      <span className="relative p-3 font-display text-[17px] leading-tight text-background">{say(item.label)}</span>
    </Link>
  );
}

/** Every Moment in one place: make your own first, then every Moment grouped by how you feel. */
export default function MomentsAll() {
  const { t } = useTranslation('dashboard');
  const say = useSay();
  usePageMeta({ title: 'Moments | Theralink', description: 'Short guided help for hard moments: two-minute resets, and Moments grouped by how you feel.' });
  const { recordUse } = useAdaptiveOrder('moments');
  const [open, setOpen] = useState(openGroups);
  const toggleGroup = (id: string) => {
    const next = open.includes(id) ? open.filter((g) => g !== id) : [...open, id];
    rememberOpen(next);
    setOpen(next);
  };
  const opened = (id: string) => { recordUse(id); void fireMilestone('first_moment'); };

  return (
    <div className="min-h-screen bg-background pb-28 text-foreground md:pb-0">
      <DesktopShell>
        <main id="main-content" className="mx-auto w-full max-w-5xl px-4 py-6 sm:px-6 lg:px-8">
          <PhotoHeader
            image={MOMENTS_HERO}
            title={t('momentsAll.titleMoments', 'Moments')}
            subtitle={t('momentsAll.subtitlePlain', 'Help for right now. Pick what fits.')}
            back={{ label: t('momentsAll.back', 'Home') }}
          />


          <MakeOwnMoment variant="panel" className="mt-6" />

          <Link
            to="/moments/capture"
            className="group mt-3 flex min-h-16 items-center gap-3 rounded-2xl border border-card-border bg-card p-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sage-pale text-forest"><Plus className="h-4 w-4" aria-hidden="true" /></span>
            <span className="min-w-0 flex-1">
              <span className="block text-[15px] font-semibold text-foreground">{t('momentsAll.captureTitle', 'Capture a moment')}</span>
              <span className="mt-0.5 block text-[13px] leading-5 text-muted-foreground">{t('momentsAll.captureBody', "A feeling, something that happened, a thought, or something you're proud of.")}</span>
            </span>
            <ArrowRight className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
          </Link>

          <div className="mt-8 divide-y divide-border/60 border-y border-border/60">
          {MOMENT_GROUPS.map((g) => (
            <section key={g.id} aria-labelledby={`group-${g.id}`}>
              <h2 className="font-display text-[21px] leading-tight">
                <button
                  type="button"
                  id={`group-${g.id}`}
                  aria-expanded={open.includes(g.id)}
                  aria-controls={`moments-${g.id}`}
                  onClick={() => toggleGroup(g.id)}
                  className="flex min-h-16 w-full items-center justify-between gap-3 rounded-lg py-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {say(g.title)}
                  <ChevronDown className={cn('h-5 w-5 shrink-0 text-muted-foreground transition-transform motion-reduce:transition-none', open.includes(g.id) && 'rotate-180')} aria-hidden="true" />
                </button>
              </h2>
              <div id={`moments-${g.id}`} hidden={!open.includes(g.id)} className="pb-6">
              <div className="mt-1 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-4">
                {g.items.map((item) => <MomentTile key={item.id} item={item} onOpen={() => opened(item.id)} />)}
              </div>
              {g.extra && (
                <Link to={g.extra.to} className="mt-2 inline-flex min-h-11 items-center gap-1.5 rounded-lg px-1 text-[14px] font-semibold text-primary hover:underline">
                  {say(g.extra.label)}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              )}
              </div>
            </section>
          ))}
          </div>

          <Link
            to="/get-help"
            className="mt-8 flex min-h-12 items-center justify-center gap-2 rounded-2xl border border-destructive/30 bg-card px-4 text-[15px] font-semibold text-destructive hover:bg-destructive/5"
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
