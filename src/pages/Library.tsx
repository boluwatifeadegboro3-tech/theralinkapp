import '@/i18n/english/library';
import { momentImageForPath } from '@/lib/momentImages';
import { Fragment, useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { PausableLink as Link } from '@/components/layout/PausableLink';
import { useTranslation } from 'react-i18next';
import { useSay } from '@/i18n/plain';
import { useReading } from '@/hooks/useReading';
import { ReadingNotice } from '@/components/library/ReadingNotice';
import { ArrowRight, Bookmark, BookmarkCheck, ChevronDown, ChevronRight, Clock, MessageCircle, Search } from 'lucide-react';
import type { LibraryGuideCategory } from '@/config/libraryGuides';
import { READ_NEXT_STEPS } from '@/config/readNextSteps';
import { HUMAN_HELP_FIRST } from '@/config/humanHelpFirst';
import { readExtras, TOOL_SECTION } from '@/config/readExercises';
import { LIBRARY_LIST, PHRASE_LIST, SUBTOPICS, TOPIC_LIST, WELLBEING_AREAS, type GuideListing } from '@/config/libraryLists';
import { tookOverBakedGuide } from '@/lib/bakedGuide';
import { loadAllGuideText, useGuideText, type GuideText } from '@/lib/guideText';
import { ListenToGuide } from '@/components/library/ListenToGuide';
import { AREA_SHORT, LIBRARY_THEMES, START_HERE_GUIDES, areaPhoto } from '@/config/libraryThemes';
import { Input } from '@/components/ui/input';
import { SmartBackButton } from '@/components/navigation/SmartBackButton';
import { Button } from '@/components/ui/button';
import { MobileBottomNav } from '@/components/MobileBottomNav';
import { DesktopShell } from '@/components/layout/DesktopShell';
import { PageContainer } from '@/components/layout/PageContainer';
import { usePageMeta } from '@/hooks/usePageMeta';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { DAILY_PLANS } from '@/config/dailyPlans';
import { DailyPlanOffer } from '@/components/library/DailyPlanOffer';
import { useAdaptiveOrder } from '@/hooks/useAdaptiveOrder';
import { pickLibraryReads } from '@/lib/libraryPicks';
import { libraryAreasForFocus } from '@/config/libraryFocus';
import { useFocusAreas } from '@/hooks/useFocusAreas';
import { TopicTiles } from '@/components/toolkit/TopicTiles';
import { flattenItemIds, focusAreaLabel } from '@/lib/lifeExperiences';
import { cn } from '@/lib/utils';
import { toLessonBlocks } from '@/lib/lessonText';
import { formatGuideDate, guideUpdated, relatedGuides } from '@/lib/guideSeo';
import { CircleLinks, type CircleLinkItem } from '@/components/layout/CircleLinks';
import { sectionPhoto } from '@/components/tools/sectionPhotos';
import { circlePhotos } from '@/lib/circlePhotos';
import { LIBRARY_EXERCISES } from '@/config/exerciseLibrary';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import anxietyPhoto from '@/assets/topic-anxiety.webp';
import lowMoodPhoto from '@/assets/topic-low-mood.webp';
import burnoutPhoto from '@/assets/topic-burnout.webp';
import sleepPhoto from '@/assets/topic-sleep.webp';
import griefPhoto from '@/assets/topic-grief.webp';
import lakePhoto from '@/assets/auth-forest-lake.webp';
import riverPhoto from '@/assets/auth-misty-river.webp';
import overthinkingPhoto from '@/assets/topic-overthinking.webp';
import groundingPhoto from '@/assets/topic-grounding.webp';
import { MOMENT_IMAGES } from '@/lib/momentImages';
import valleyPhoto from '@/assets/home-valley.webp';
import mistyForestPhoto from '@/assets/landing-forest.webp';
import sunlitForestPhoto from '@/assets/landing-hero-forest.webp';
import stonesPhoto from '@/assets/focus-stones.webp';
import hillsPhoto from '@/assets/circle-hills.webp';
import { PhotoHeader } from '@/components/layout/PhotoHeader';
import LIBRARY_HERO from '@/assets/moments/too-hard-on-yourself.webp';
import cosyPhoto from '@/assets/circle-everyday.webp';

/** The heading every Wellbeing Map topic read gives its one practical step. */
const TODAY_STEP_HEADING = 'A small step for today';

/** Core programmes shown as photo cards, matched to real programme names. */
const FEATURED_PROGRAMMES: { match: RegExp; photo: string }[] = [
  { match: /^anxiety/i, photo: anxietyPhoto },
  { match: /^low mood/i, photo: lowMoodPhoto },
  { match: /^burnout/i, photo: burnoutPhoto },
  { match: /^trauma/i, photo: lakePhoto },
];

/**
 * Guide photos (grid thumbnails and the reader header), keyed by guide id.
 * Quiet scenery chosen to suit each topic; a guide missing here simply
 * shows no photo rather than a placeholder.
 */
const GUIDE_FALLBACK_PHOTO = MOMENT_IMAGES['starting-again'];
const GUIDE_PHOTOS: Record<string, string> = {
  'anxiety-body': anxietyPhoto,
  'thinking-traps': overthinkingPhoto,
  'defusion-values': mistyForestPhoto,
  'big-emotions': sunlitForestPhoto,
  'low-mood-action': lowMoodPhoto,
  'burnout-rest': burnoutPhoto,
  sleep: sleepPhoto,
  'too-much-to-do': stonesPhoto,
  'conflict-without-damage': cosyPhoto,
  'feeling-disconnected': mistyForestPhoto,
  'family-tension': groundingPhoto,
  'work-stress': burnoutPhoto,
  'exam-and-deadline-anxiety': overthinkingPhoto,
  'switching-off-after-work': lakePhoto,
  'body-image': sunlitForestPhoto,
  'comparing-bodies': riverPhoto,
  'eating-and-emotions': hillsPhoto,
  'what-is-urgent': valleyPhoto,
  'decision-fatigue': overthinkingPhoto,
  'unrealistic-expectations': hillsPhoto,
  'fear-of-failure': mistyForestPhoto,
  'future-anxiety': riverPhoto,
  'feeling-behind': sunlitForestPhoto,
  'rest-without-guilt': lakePhoto,
  'people-pleasing': cosyPhoto,
  'not-your-responsibility': groundingPhoto,
  'feeling-stuck': burnoutPhoto,
  'pressure-to-succeed': MOMENT_IMAGES['self-doubt'],
  'racing-mind-at-night': sleepPhoto,
  'after-a-bad-night': valleyPhoto,
  'self-compassion': riverPhoto,
  'attachment-relationships': cosyPhoto,
  'self-esteem-evidence': hillsPhoto,
  'healthy-boundaries': groundingPhoto,
  'grief-process': griefPhoto,
  'habits-that-stick': stonesPhoto,
  'trauma-informed-support': lakePhoto,
  'loneliness-connection': cosyPhoto,
  'life-transitions': valleyPhoto,
  'anger-secondary-emotion': sunlitForestPhoto,
  'breakup-or-divorce': griefPhoto,
  'trust-after-being-let-down': hillsPhoto,
  'coping-with-a-new-diagnosis': valleyPhoto,
  'financial-stress': stonesPhoto,
  'parenting-when-stretched-thin': cosyPhoto,
  'carrying-something-unsaid': overthinkingPhoto,
  'who-am-i-right-now': riverPhoto,
  'panic-attacks': MOMENT_IMAGES.panicky,
  'avoidance-and-exposure': MOMENT_IMAGES.restless,
  perfectionism: MOMENT_IMAGES['self-doubt'],
  procrastination: stonesPhoto,
  'worry-vs-problem-solving': overthinkingPhoto,
  'urges-and-cravings': MOMENT_IMAGES.anger,
  'window-of-tolerance': MOMENT_IMAGES['racing-heart'],
  'movement-and-mood': sunlitForestPhoto,
};

/** Every read with its own address, in the order the public pages use. */
const ALL_READS: GuideListing[] = [...LIBRARY_LIST, ...PHRASE_LIST, ...TOPIC_LIST];

const guidesInCategory = (category: LibraryGuideCategory) =>
  LIBRARY_LIST.filter((g) => g.category === category || g.alsoIn?.some((a) => a.category === category));

const subtopicFor = (g: GuideListing, category: LibraryGuideCategory) =>
  g.category === category ? g.subtopic : g.alsoIn?.find((a) => a.category === category)?.subtopic;

interface AreaRead { id: string; title: string; detail: string; minutes?: number; to: string; saved?: boolean }

/**
 * "See everything" in one area: a short line, filter chips, then one simple
 * list. The first eight show; the rest are one tap away.
 */
function AreaReads({ title, groups, urgent }: { title: string; groups: { heading: string; items: AreaRead[] }[]; urgent?: boolean }) {
  const say = useSay();
  const [filter, setFilter] = useState<string>('all');
  const [showAll, setShowAll] = useState(false);
  const seen = new Set<string>();
  const all = groups.flatMap((g) => g.items).filter((r) => (seen.has(r.to) ? false : (seen.add(r.to), true)));
  const list = filter === 'all' ? all : groups.find((g) => g.heading === filter)?.items ?? [];
  const shown = showAll ? list : list.slice(0, 8);
  return (
    <div>
      <h2 className="font-display text-[26px] leading-tight text-foreground">{title}</h2>
      <p className="mt-1.5 text-[14.5px] text-muted-foreground">{say('{{number}} reads. Not sure where to begin? Start with the first one.', { number: all.length })}</p>
      {groups.length > 1 && (
        <div role="group" aria-label={say('Filter reads')} className="-mx-5 mt-4 flex gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0 [&::-webkit-scrollbar]:hidden">
          {[{ id: 'all', label: say('All') }, ...groups.map((g) => ({ id: g.heading, label: g.heading }))].map((c) => (
            <button
              key={c.id}
              type="button"
              aria-pressed={filter === c.id}
              onClick={() => { setFilter(c.id); setShowAll(false); }}
              className={cn('shrink-0 rounded-full border px-3.5 py-2 text-[13px] font-medium transition-colors', filter === c.id ? 'border-forest bg-forest text-background' : 'border-card-border bg-card text-foreground hover:bg-muted/50')}
            >
              {c.label}
            </button>
          ))}
        </div>
      )}
      <ul className="mt-4 overflow-hidden rounded-[22px] border border-card-border bg-card">
        {shown.map((r) => (
          <li key={r.to} className="border-t border-border/50 first:border-t-0">
            <Link to={r.to} className="flex items-start gap-3 px-5 py-4 transition-colors hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring">
              <span className="min-w-0 flex-1">
                <span className="flex items-center gap-1.5 text-[15px] font-semibold leading-snug text-foreground">
                  {r.title}
                  {r.saved && <BookmarkCheck className="h-3.5 w-3.5 shrink-0 text-primary" aria-label={say('Saved')} />}
                </span>
                {r.detail && <span className="mt-0.5 line-clamp-2 text-[13px] leading-snug text-muted-foreground">{r.detail}</span>}
              </span>
              {r.minutes ? <span className="shrink-0 pt-0.5 text-[12px] text-muted-foreground">{say('{{minutes}} min', { minutes: r.minutes })}</span> : null}
            </Link>
          </li>
        ))}
      </ul>
      {list.length > shown.length && (
        <button type="button" onClick={() => setShowAll(true)} className="mt-3 w-full rounded-full py-3 text-[14px] font-semibold text-forest hover:bg-muted/40">
          {say('Show {{number}} more', { number: list.length - shown.length })}
        </button>
      )}
      {urgent && <Link to="/get-help" className="mt-4 block font-medium text-destructive underline">{say('Get urgent human support')}</Link>}
    </div>
  );
}

const STOP = new Set('about after again also because before being between could does doing every feel feeling feels from have having help helps into just know like living makes many more most much never often only other over really same should some still such than that their them then there these they thing things this those through very what when where which while with without would your yours yourself'.split(' '));
const stems = (text: string) => new Set((text.toLowerCase().match(/[a-z]{4,}/g) ?? []).filter((w) => !STOP.has(w)).map((w) => w.slice(0, 6)));

/**
 * Up to three reads on the same subject: the same subtopic first, then reads
 * in the same area that share at least two real words with this one. Reads
 * that only share an area of life are left out.
 */
function closelyRelatedReads(g: GuideListing, all: GuideListing[]): GuideListing[] {
  const cat = 'category' in g ? g.category : undefined;
  const sub = 'subtopic' in g ? g.subtopic : undefined;
  const mine = stems(`${g.title} ${g.title} ${g.summary}`);
  const shared = (o: GuideListing) => { let n = 0; for (const w of stems(`${o.title} ${o.summary}`)) if (mine.has(w)) n += 1; return n; };
  const inArea = (o: GuideListing) => !cat || ('category' in o && (o.category === cat || o.alsoIn?.some((a) => a.category === cat)));
  const sameSub = sub && cat ? all.filter((o) => o.id !== g.id && subtopicFor(o, cat) === sub) : [];
  const near = all
    .filter((o) => o.id !== g.id && inArea(o))
    .map((o) => ({ o, n: shared(o) }))
    .filter((x) => x.n >= 2)
    .sort((x, y) => y.n - x.n)
    .map((x) => x.o);
  const out: GuideListing[] = [];
  for (const o of [...sameSub, ...near]) if (!out.some((x) => x.id === o.id || x.title === o.title)) out.push(o);
  return out.slice(0, 3);
}


type LibArea = (typeof WELLBEING_AREAS)[number];
/** Every Library topic, in the order of its themes. */
const LIB_AREAS: LibArea[] = LIBRARY_THEMES.flatMap((th) => th.areas).map((id) => WELLBEING_AREAS.find((a) => a.id === id)).filter((a): a is LibArea => !!a);
/** Everyday topics, in the order they are offered to someone with no focus areas yet. */
const HOME_AREAS = ['anxiety-fear', 'low-mood', 'sleep-rest', 'stress-overwhelm', 'grief-loss', 'relationships-love', 'thought-patterns', 'self-worth', 'trauma-recovery'];

/** Round photo tiles, three to a row. Each opens that topic's own page. */
function TopicCircles({ areas, label }: { areas: LibArea[]; label: string }) {
  const say = useSay();
  return (
    <ul aria-label={label} className="mt-4 grid grid-cols-3 gap-x-2.5 gap-y-5 sm:grid-cols-4">
      {areas.map((a) => (
        <li key={a.id}>
          <Link to={`/library?area=${a.id}`} className="group flex flex-col items-center gap-2 rounded-2xl text-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
            <span className="block h-[76px] w-[76px] overflow-hidden rounded-full border-2 border-card shadow-[0_1px_4px_rgba(0,0,0,0.14)] transition-transform group-hover:scale-[1.03] motion-reduce:transform-none">
              <img src={areaPhoto(a.id)} alt="" aria-hidden="true" loading="lazy" decoding="async" className="h-full w-full object-cover" />
            </span>
            <span className="text-[12.5px] font-semibold leading-tight text-foreground">{say(AREA_SHORT[a.id] ?? a.title)}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

/** A numbered step heading on a topic page: 1 Understand it, 2 Work on it, 3 Practise a skill. */
function TopicStep({ n, id, title, sub }: { n: number; id: string; title: string; sub: string }) {
  return (
    <div className="flex items-start gap-3">
      <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-forest text-[13px] font-semibold text-background" aria-hidden="true">{n}</span>
      <div>
        <h3 id={id} className="font-display text-[21px] leading-tight text-foreground">{title}</h3>
        <p className="mt-0.5 text-[13.5px] text-muted-foreground">{sub}</p>
      </div>
    </div>
  );
}

/** A course as a small card: photo on the left, length, name and what it helps with. */
function CourseCard({ course, days }: { course: { id: string; name: string; description: string | null; photo: string }; days?: number }) {
  const say = useSay();
  const { read } = useReading();
  return (
    <Link to={`/tracks?trackId=${course.id}`} className="flex overflow-hidden rounded-[22px] border border-card-border bg-card transition-colors hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
      <span className="relative w-[104px] shrink-0"><img src={course.photo} alt="" aria-hidden="true" loading="lazy" className="absolute inset-0 h-full w-full object-cover" /></span>
      <span className="min-w-0 flex-1 p-4">
        {days ? <span className="inline-block rounded-full bg-sage-pale px-2.5 py-0.5 text-[10.5px] font-bold uppercase tracking-[0.08em] text-forest">{say('{{number}} days', { number: days })}</span> : null}
        <span className="mt-1.5 block font-display text-[17px] leading-tight text-foreground">{read(course.name)}</span>
        {course.description && <span className="mt-1 line-clamp-2 text-[12.5px] leading-snug text-muted-foreground">{read(course.description)}</span>}
      </span>
    </Link>
  );
}

/**
 * What a topic page offers: its reads and the exercises they suggest. Built
 * from the same links the reads use, so a topic never offers something
 * unrelated. Courses are not offered on topic pages: the daily plan is how a
 * person works on a topic, so reading lives in one place.
 */
function topicPlan(area: LibArea) {
  const guides = guidesInCategory(area.category).filter((g) => !g.id.startsWith('wellbeing-'));
  const reads = guides.length
    ? guides.map((g) => ({ title: g.title, detail: g.summary, minutes: g.minutes, to: `/library/${g.id}` }))
    : area.topics.map((topicTitle, index) => {
        const r = TOPIC_LIST.find((g) => g.id.startsWith(`wellbeing-${area.id}-`) && g.title === topicTitle);
        return { title: topicTitle, detail: r?.summary ?? '', minutes: r?.minutes, to: `/library/${r?.id ?? `wellbeing-${area.id}?topic=${index}`}` };
      });
  const exerciseCount = new Map<string, number>();
  for (const g of guides.length ? guides : [{ id: area.id }]) {
    const extras = readExtras(g.id, area.category);
    for (const id of extras.exercises) exerciseCount.set(id, (exerciseCount.get(id) ?? 0) + 1);
  }
  const ranked = (m: Map<string, number>) => [...m.entries()].sort((a, b) => b[1] - a[1]).map(([k]) => k);
  return { reads, total: reads.length + area.topics.length * (guides.length ? 1 : 0), exercises: ranked(exerciseCount).slice(0, 4) };
}

/**
 * /library — On-demand reading. Describe what you are looking for and the
 * right reads are offered; otherwise browse the programmes.
 *
 * The page carries a light list of every read; the text of the one being read
 * is fetched when it opens (src/lib/guideText.ts). Per-user interaction with a guide -- bookmarked,
 * last viewed -- is real user data, so it lives in user_library_guide_state.
 */
/** Theme names contain spaces and commas, which are not allowed inside an id reference. */
const themeHeadingId = (title: string) => `theme-${title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;

export default function Library() {
  const { t } = useTranslation('tracks');
  const { t: tLife } = useTranslation('lifeExperiences');
  const say = useSay();
  const { read, peek, isReady, language, english } = useReading();
  const navigate = useNavigate();
  const { user, profile } = useAuth();
  const { counts: momentCounts } = useAdaptiveOrder('moments');
  // Their own words from the last week, read on this device only to pick reads.
  const [recentWriting, setRecentWriting] = useState<string[]>([]);
  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    const since = new Date(Date.now() - 7 * 86_400_000).toISOString();
    (async () => {
      try {
        const { data } = await supabase.from('check_ins')
          .select('reflection_text, free_text, opening_answer, one_sentence, trigger_text')
          .eq('user_id', user.id).gte('created_at', since).order('created_at', { ascending: false }).limit(15);
        if (cancelled || !data) return;
        setRecentWriting(data.map((r) => [r.reflection_text, r.free_text, r.opening_answer, r.one_sentence, r.trigger_text].filter(Boolean).join(' ')).filter(Boolean));
      } catch {
        // Picks still work from sign-up answers and Moments.
      }
    })();
    return () => { cancelled = true; };
  }, [user]);
  // "Picked for you": reads chosen from sign-up answers and the Moments used most.
  const picks = useMemo(() => {
    if (!user) return [];
    const p = profile as { life_experiences?: unknown; onboarding_goals?: string[] | null } | null;
    const chosen: [string, string][] = [
      ...flattenItemIds(p?.life_experiences).map((id): [string, string] => [id, focusAreaLabel(tLife, id)]),
      ...(p?.onboarding_goals ?? []).map((g): [string, string] => [g, g.replace(/_/g, ' ')]),
    ];
    return pickLibraryReads({
      chosen,
      momentCounts,
      recentWriting,
      reasons: {
        // Short, because they sit under a small circle.
        wrote: (label) => label,
        chose: (label) => label,
        choseGeneric: t('libraryPage.pickedSignupShort', 'For you'),
        moments: t('libraryPage.pickedMomentsShort', 'Your Moments'),
      },
    });
  }, [user, profile, momentCounts, recentWriting, t, tLife]);
  const [params, setParams] = useSearchParams();
  const { guideId } = useParams();
  // A read opens from its own public address (/library/<id>) or the older ?guide= link.
  const wantedGuide = guideId ?? params.get('guide');
  const guide = ALL_READS.find((g) => g.id === wantedGuide) ?? null;
  const { text: guideText, failed: guideTextFailed, retry: retryGuideText } = useGuideText(guide?.id);
  usePageMeta({
    title: guide ? read(guide.title) : t('libraryPage.pageTitle'),
    description: guide ? read(guide.summary) : t('libraryPage.pageDescription'),
  });
  const topic = guide && /^\d+$/.test(params.get('topic') ?? '') ? params.get('topic') : null;
  useEffect(() => { if (!tookOverBakedGuide()) window.scrollTo({ top: 0 }); }, [guide?.id, params]);
  // A link to one part of a read can only be followed once its text is there.
  const hasText = guideText !== null;
  // A read's own step for today sits with "Try this now" at the end, above the
  // exercises, so the practical part is in one place instead of mid-article.
  const todayStep = guide && guideText && READ_NEXT_STEPS[guide.category] && guide.id !== 'wellbeing-professional-help'
    ? guideText.sections.find((sec) => sec.heading === TODAY_STEP_HEADING) ?? null
    : null;
  useEffect(() => {
    if (topic && hasText) document.getElementById(`topic-${topic}`)?.scrollIntoView({ block: 'start' });
  }, [guide?.id, topic, hasText, params]);
  const [tracks, setTracks] = useState<{ id: string; name: string; description: string | null }[]>([]);
  const activeArea = WELLBEING_AREAS.find(area => area.id === params.get('area'));
  const showAllReads = params.get('all') === '1';
  // Each Library screen has its own address, so choosing a topic opens a new
  // page and Back returns to where you were.
  const view: 'home' | 'topics' | 'courses' | 'area' = activeArea ? 'area'
    : params.get('topics') === 'all' ? 'topics'
    : params.get('courses') === 'all' || params.get('section') === 'programmes' ? 'courses'
    : 'home';
  const [readSearch, setReadSearch] = useState('');
  const { ids: focusIds, loading: focusLoading } = useFocusAreas();
  const focusAreas = useMemo(() => libraryAreasForFocus(focusIds), [focusIds]);
  const [lessonCounts, setLessonCounts] = useState<Record<string, number>>({});
  const [guideState, setGuideState] = useState<Map<string, { bookmarked: boolean; last_viewed_at: string | null }>>(new Map());

  useEffect(() => {
    supabase
      .from('tracks')
      .select('id, name, description')
      .order('name')
      .then(({ data }) => setTracks(data ?? []));
    void Promise.resolve(supabase.from('modules').select('track_id, status'))
      .then((res) => {
        const rows = ((res as { data?: { track_id: string; status: string }[] } | undefined)?.data) ?? [];
        const counts: Record<string, number> = {};
        for (const m of rows) if (m.status === 'published') counts[m.track_id] = (counts[m.track_id] ?? 0) + 1;
        setLessonCounts(counts);
      })
      .catch(() => { /* counts are optional */ });
  }, []);

  useEffect(() => {
    if (!user) return;
    supabase
      .from('user_library_guide_state')
      .select('guide_id, bookmarked, last_viewed_at')
      .eq('user_id', user.id)
      .then(({ data }) => {
        if (!data) return;
        setGuideState(new Map(data.map((row) => [row.guide_id, { bookmarked: row.bookmarked, last_viewed_at: row.last_viewed_at }])));
      });
  }, [user]);

  // Record that this guide was opened, for the recently-viewed list.
  useEffect(() => {
    if (!user || !guide) return;
    const now = new Date().toISOString();
    supabase
      .from('user_library_guide_state')
      .upsert({ user_id: user.id, guide_id: guide.id, last_viewed_at: now }, { onConflict: 'user_id,guide_id' })
      .then(() => {
        setGuideState((prev) => {
          const next = new Map(prev);
          next.set(guide.id, { bookmarked: next.get(guide.id)?.bookmarked ?? false, last_viewed_at: now });
          return next;
        });
      });
    // guide is re-derived from LIBRARY_LIST.find() every render, so depending
    // on the object itself (rather than its stable id) would re-run this on
    // every render instead of only when the viewed guide actually changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, guide?.id]);

  const toggleBookmark = (guideId: string) => {
    if (!user) return;
    const current = guideState.get(guideId)?.bookmarked ?? false;
    const next = !current;
    setGuideState((prev) => {
      const updated = new Map(prev);
      updated.set(guideId, { bookmarked: next, last_viewed_at: updated.get(guideId)?.last_viewed_at ?? null });
      return updated;
    });
    supabase
      .from('user_library_guide_state')
      .upsert({ user_id: user.id, guide_id: guideId, bookmarked: next }, { onConflict: 'user_id,guide_id' })
      .then((result) => {
        if (result.error) {
          // Roll back optimistic update on failure.
          setGuideState((prev) => {
            const updated = new Map(prev);
            updated.set(guideId, { bookmarked: current, last_viewed_at: updated.get(guideId)?.last_viewed_at ?? null });
            return updated;
          });
        }
      });
  };


  const featured = FEATURED_PROGRAMMES
    .map((f) => {
      const track = tracks.find((tr) => f.match.test(tr.name));
      return track ? { ...track, photo: f.photo } : null;
    })
    .filter((x): x is { id: string; name: string; description: string | null; photo: string } => Boolean(x));

  const featuredIds = new Set(featured.map((f) => f.id));
  const EXTRA_PHOTOS = [sleepPhoto, griefPhoto, riverPhoto, hillsPhoto, groundingPhoto, overthinkingPhoto, valleyPhoto, mistyForestPhoto, sunlitForestPhoto, stonesPhoto, cosyPhoto];
  const allProgrammes = [
    ...featured,
    ...tracks.filter((tr) => !featuredIds.has(tr.id)).map((tr, i) => ({ ...tr, photo: EXTRA_PHOTOS[i % EXTRA_PHOTOS.length] })),
  ].sort((a, b) => Number(/4-week/i.test(b.name)) - Number(/4-week/i.test(a.name)));

  const selectedCategory = activeArea?.category ?? null;
  const visibleGuides = selectedCategory ? guidesInCategory(selectedCategory).filter(item => !item.id.startsWith('wellbeing-')) : [];
  const subtopics = selectedCategory ? SUBTOPICS[selectedCategory] : undefined;
  const guideGroups: { heading?: string; guides: GuideListing[] }[] = selectedCategory
    ? subtopics
      ? [...subtopics.map((h) => ({ heading: say(h), guides: visibleGuides.filter((g) => subtopicFor(g, selectedCategory) === h) })), { heading: say('More in this area'), guides: visibleGuides.filter(g => !subtopics.includes(subtopicFor(g, selectedCategory) ?? '')) }].filter((grp) => grp.guides.length > 0)
      : [{ guides: visibleGuides }]
    : [];
  const areaLabel = guide && 'category' in guide && guide.category ? t(`libraryPage.categories.${guide.category}`, { defaultValue: '' }) : '';
  const [readProgress, setReadProgress] = useState(0);
  useEffect(() => {
    if (!guide) return;
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setReadProgress(max > 0 ? Math.min(100, Math.round((window.scrollY / max) * 100)) : 0);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [guide]);
  // Titles and summaries match at once; matches inside the reads join them as
  // soon as the full text has loaded.
  const searching = readSearch.trim().length > 0;
  const [allText, setAllText] = useState<Map<string, GuideText> | null>(null);
  const [allTextFailed, setAllTextFailed] = useState(false);
  useEffect(() => {
    if (!searching || allText) return;
    let current = true;
    loadAllGuideText()
      .then((all) => { if (current) setAllText(all); })
      .catch(() => { if (current) setAllTextFailed(true); });
    return () => { current = false; };
  }, [searching, allText]);
  const searchResults = searching ? LIBRARY_LIST.filter(item => `${item.title} ${item.summary} ${peek(item.title)} ${peek(item.summary)} ${allText?.get(item.id)?.sections.map(section => section.body).join(' ') ?? ''}`.toLowerCase().includes(readSearch.trim().toLowerCase())) : [];

  // Read aloud in the person's language once the whole page is translated.
  const spokenParts = guide && guideText && !english
    ? [guide.title, guide.summary, ...guideText.sections.flatMap((s) => [s.heading, ...toLessonBlocks(s.body).flatMap((b) => (b.kind === 'paragraph' ? [b.text] : b.items))])]
    : [];
  const spokenInEnglish = spokenParts.length === 0 || !isReady(spokenParts);

  // Two at most, so the Library opens on a choice, not a wall. Calm first reads fill any gap.
  const firstReads = [...new Map([
    ...picks.map((p) => p.guide),
    ...START_HERE_GUIDES.map((id) => LIBRARY_LIST.find((g) => g.id === id)).filter((g): g is GuideListing => !!g),
  ].map((g) => [g.id, g])).values()].slice(0, 2);

  return (
    <div className="min-h-screen flex flex-col bg-background pb-[var(--bottom-nav-height)] md:pb-0">
      <DesktopShell className="flex flex-col flex-1">
      {!guide && view !== 'home' && <header className="bg-background">
        <PageContainer as="div" size={guide ? 'article' : 'narrow'} insetFromShell className="h-14 flex items-center gap-3">
          {guide ? (
            <SmartBackButton label={say('Back')} ariaLabel={t('libraryPage.backAriaLabel')} className="h-9 px-2 text-muted-foreground" />
          ) : (
            <SmartBackButton label="" size="icon" ariaLabel={t('libraryPage.backAriaLabel')} className="h-9 w-9 text-muted-foreground" />
          )}
          {guide && <span className="font-display text-lg">{t('libraryPage.heading')}</span>}
        </PageContainer>
      </header>}

      {guide ? (
      <>
      <div className="fixed inset-x-0 top-0 z-40 h-[3px] bg-muted/60" aria-hidden="true"><div className="h-full bg-forest transition-[width] duration-150" style={{ width: `${readProgress}%` }} /></div>
      <div className="on-photo relative h-[330px] w-full overflow-hidden sm:h-[380px]">
        <img src={GUIDE_PHOTOS[guide.id] ?? GUIDE_FALLBACK_PHOTO} alt="" className="absolute inset-0 h-full w-full object-cover" />
        <span className="absolute inset-0 bg-gradient-to-t from-foreground/85 via-foreground/30 to-foreground/10" aria-hidden="true" />
        <div className="absolute left-3 top-3 rounded-full bg-card/90">
          <SmartBackButton label="" size="icon" ariaLabel={t('libraryPage.backAriaLabel')} className="h-10 w-10 text-foreground" />
        </div>
        <div className="absolute right-3 top-3 flex items-start gap-2">
          <div className="[&>div]:mt-0 [&_button]:h-10 [&_button]:border-0 [&_button]:bg-card/95 [&_button]:text-foreground [&_[role=status]]:rounded-xl [&_[role=status]]:bg-card/95 [&_[role=status]]:p-2">{guideText && <ListenToGuide compact guideId={guide.id} text={spokenInEnglish ? [guide.title, guide.summary, ...guideText.sections.flatMap((s) => [s.heading, s.body])].join('. ') : spokenParts.map(read).join(' ')} language={spokenInEnglish ? 'en' : language} />}</div>
          {user && (
            <Button
              variant="ghost"
              size="sm"
              className="h-10 gap-1.5 rounded-full bg-card/95 px-3.5 text-foreground hover:bg-card"
              onClick={() => toggleBookmark(guide.id)}
              aria-pressed={guideState.get(guide.id)?.bookmarked ?? false}
            >
              {guideState.get(guide.id)?.bookmarked
                ? <><BookmarkCheck className="h-4 w-4 text-primary" aria-hidden="true" /> {t('libraryPage.saved', 'Saved')}</>
                : <><Bookmark className="h-4 w-4" aria-hidden="true" /> {t('libraryPage.save', 'Save')}</>}
            </Button>
          )}
        </div>
        <div className="absolute inset-x-0 bottom-0 mx-auto max-w-2xl px-5 pb-5 text-background">
          <p className="flex items-center gap-1.5 text-[13px] opacity-90"><Clock className="h-3.5 w-3.5" aria-hidden="true" /> {t('libraryPage.minRead', { count: guide.minutes, defaultValue: '{{count}} min read' })}{areaLabel && <> · {areaLabel}</>}</p>
          <h1 className="mt-1.5 font-display text-[32px] leading-[1.1] tracking-tight md:text-[40px]">{read(guide.title)}</h1>
        </div>
      </div>
      <PageContainer as="main" size="article" insetFromShell className="flex-1 py-6">
        <ReadingNotice className="mb-4" />
        <section aria-labelledby="in-short" className="rounded-3xl border border-card-border bg-card p-4">
          <h2 id="in-short" className="text-[12px] font-semibold uppercase tracking-wide text-muted-foreground">{t('libraryPage.inShort', 'In short')}</h2>
          <p className="mt-1.5 text-[16px] leading-7 text-foreground">{read(guide.summary)}</p>
          <p className="mt-2 text-[12.5px] text-muted-foreground">{say('Last updated')} <time dateTime={guideUpdated(guide)}>{formatGuideDate(guideUpdated(guide))}</time></p>
        </section>
        {HUMAN_HELP_FIRST.has(guide.id) && <Link to="/get-help" className="mt-4 flex items-center justify-between rounded-full bg-destructive px-6 py-4 font-semibold text-destructive-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-destructive focus-visible:ring-offset-2">{say('Get urgent human support')} <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>}
        {guideText ? <>
        <div className="mt-8 space-y-8">
          {guideText.sections.map((sec, secIndex) => (todayStep && sec === todayStep ? null :
            <Fragment key={sec.heading}>
            <section id={`topic-${secIndex}`}>
              <h3 className="font-display text-[22px] text-foreground mb-2">{read(sec.heading)}</h3>
              <div className="space-y-4">
                {toLessonBlocks(sec.body).map((block, i) => block.kind === 'paragraph'
                  ? <p key={i} className="font-display text-[18px] leading-8 text-foreground/85">{read(block.text)}</p>
                  : block.ordered
                    ? <ol key={i} className="list-decimal space-y-2 pl-6 font-display text-[18px] leading-8 text-foreground/85">{block.items.map((item, j) => <li key={j}>{read(item)}</li>)}</ol>
                    : <ul key={i} className="list-disc space-y-2 pl-6 font-display text-[18px] leading-8 text-foreground/85">{block.items.map((item, j) => <li key={j}>{read(item)}</li>)}</ul>)}
              </div>
            </section>
            {secIndex === 0 && guide.tryIt && (
              <Link to={guide.tryIt.to} className="on-photo relative block h-40 overflow-hidden rounded-3xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest focus-visible:ring-offset-2">
                <img src={momentImageForPath(guide.tryIt.to) ?? GUIDE_FALLBACK_PHOTO} alt="" className="absolute inset-0 h-full w-full object-cover" />
                <span className="absolute inset-0 bg-gradient-to-t from-foreground/85 via-foreground/35 to-transparent" aria-hidden="true" />
                <span className="absolute inset-x-4 bottom-4 text-background">
                  <span className="block text-[12px] font-semibold uppercase tracking-wide opacity-90">{t('libraryPage.tryThisNow', 'Try this now')}</span>
                  <span className="block font-display text-[19px] leading-tight">{read(guide.tryIt.label)}</span>
                  <span className="mt-2 inline-flex items-center gap-1 rounded-full bg-card px-4 py-1.5 text-[14px] font-semibold text-foreground">{t('libraryPage.start', 'Start')} <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" /></span>
                </span>
              </Link>
            )}
            </Fragment>
          ))}
        </div>
        {guideText.faq && guideText.faq.length > 0 && (
          <section aria-labelledby="guide-faq" className="mt-10">
            <h2 id="guide-faq" className="font-display text-[22px] text-foreground mb-3">{t('libraryPage.commonQuestions', 'Common questions')}</h2>
            <div className="divide-y divide-border/70 rounded-3xl border border-card-border bg-card">
              {guideText.faq.map((f) => (
                <Collapsible key={f.q}>
                  <CollapsibleTrigger className="group flex w-full items-center justify-between gap-3 px-5 py-4 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-forest">
                    <h3 className="text-[15.5px] font-semibold text-foreground">{read(f.q)}</h3>
                    <ChevronDown className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-data-[state=open]:rotate-180" aria-hidden="true" />
                  </CollapsibleTrigger>
                  <CollapsibleContent>
                    <p className="px-5 pb-4 text-[15.5px] leading-7 text-foreground/85">{read(f.a)}</p>
                  </CollapsibleContent>
                </Collapsible>
              ))}
            </div>
          </section>
        )}
        </> : guideTextFailed ? (
          <div role="alert" className="mt-8 rounded-3xl border border-card-border bg-card p-5">
            <p className="text-[16px] leading-7 text-foreground">{t('libraryPage.couldNotLoad', 'This read could not load. Check your connection and try again.')}</p>
            <Button type="button" variant="outline" className="mt-3 rounded-full" onClick={retryGuideText}>{t('libraryPage.tryAgain', 'Try again')}</Button>
          </div>
        ) : (
          <div role="status" className="mt-8 space-y-3">
            <span className="sr-only">{t('common:actions.loading')}</span>
            {['w-1/2', 'w-full', 'w-full', 'w-11/12', 'w-full', 'w-3/4'].map((width, i) => <span key={i} aria-hidden="true" className={cn('block h-4 rounded-full bg-muted', width)} />)}
          </div>
        )}
        {(() => {
          const next = READ_NEXT_STEPS[guide.category];
          if (!next || guide.id === 'wellbeing-professional-help') return null;
          const extras = readExtras(guide.id, guide.category);
          const course = tracks.find((tr) => tr.name === extras.course) ?? tracks.find((tr) => next.course.test(tr.name));
          const back = encodeURIComponent(`/library/${guide.id}`);
          const toolTitle = (id: string) => LIBRARY_EXERCISES[id]?.title ?? t(`tools:allToolsHub.sections.${TOOL_SECTION[id]}.tools.${id}.title`, { defaultValue: id.replace(/-/g, ' ').replace(/^./, (c) => c.toUpperCase()) });
          const tryItems: CircleLinkItem[] = [
            ...extras.exercises.map((id) => ({ to: `/toolkit?tool=${id}&returnTo=${back}`, label: read(toolTitle(id)), sub: t('libraryPage.nextExercise', 'Exercise'), image: sectionPhoto(next.section) })),
            ...(course ? [{ to: `/tracks?trackId=${course.id}`, label: read(course.name), sub: t('libraryPage.nextCourse', 'Course'), image: cosyPhoto }] : []),
          ];
          const related = closelyRelatedReads(guide, ALL_READS);
          const tryPhotos = circlePhotos(tryItems.map((i) => i.to));
          tryItems.forEach((item, i) => { item.image = tryPhotos[i]; });
          const relatedPhotos = circlePhotos(related.map((r) => `${r.id}-read`));
          return (
            <div className="mt-10 border-t border-border pt-6">
              <section aria-labelledby="try-this-now">
                <h2 id="try-this-now" className="mb-3 font-display text-[19px] text-foreground">{say('Try this now')}</h2>
                {todayStep && (
                  <div className="mb-5 rounded-3xl border border-card-border bg-card p-5">
                    <h3 className="text-[12px] font-semibold uppercase tracking-wide text-muted-foreground">{read(todayStep.heading)}</h3>
                    <div className="mt-2 space-y-3">
                      {toLessonBlocks(todayStep.body).map((block, i) => block.kind === 'paragraph'
                        ? <p key={i} className="font-display text-[18px] leading-8 text-foreground">{read(block.text)}</p>
                        : block.ordered
                          ? <ol key={i} className="list-decimal space-y-2 pl-6 font-display text-[18px] leading-8 text-foreground">{block.items.map((item, j) => <li key={j}>{read(item)}</li>)}</ol>
                          : <ul key={i} className="list-disc space-y-2 pl-6 font-display text-[18px] leading-8 text-foreground">{block.items.map((item, j) => <li key={j}>{read(item)}</li>)}</ul>)}
                    </div>
                  </div>
                )}
                <CircleLinks items={tryItems} label={say('Try this now')} size="sm" />
              </section>
              {related.length > 0 && (
                <section aria-labelledby="guide-related" className="mt-6">
                  <h2 id="guide-related" className="mb-3 font-display text-[19px] text-foreground">{t('libraryPage.relatedReads', 'Related reads')}</h2>
                  <CircleLinks
                    items={related.map((r, i) => ({ to: `/library/${r.id}`, label: read(r.title), sub: t('libraryPage.minShort', { count: r.minutes, defaultValue: '{{count}} min' }), image: GUIDE_PHOTOS[r.id] ?? relatedPhotos[i] }))}
                    label={t('libraryPage.relatedReads', 'Related reads')}
                    size="sm"
                  />
                </section>
              )}
            </div>
          );
        })()}
        <Link
          to={guide.id === 'wellbeing-professional-help' || HUMAN_HELP_FIRST.has(guide.id) ? '/therapists' : `/thera?from=focus_step&ref=${encodeURIComponent(guideText?.talkPrompt ? read(guideText.talkPrompt) : say('I just read "{{title}}". Can we talk about it?', { title: read(guide.title) }))}`}
          className="mt-4 flex items-center justify-between rounded-full border border-border px-6 py-4 text-foreground font-medium transition-colors hover:border-primary/40"
        >
          {guide.id === 'wellbeing-professional-help' || HUMAN_HELP_FIRST.has(guide.id) ? say('Find a therapist') : say('Talk it through with Thera')} <MessageCircle className="h-4 w-4" aria-hidden="true" />
        </Link>
        <Button variant="outline" className="mt-4 w-full rounded-full h-12" onClick={() => (guideId ? navigate('/library') : setParams({}, { replace: false }))}>
          {say('Go back')}
        </Button>
        <section className="mt-10 pt-6 border-t border-border">
          {guideText && <>
          <h3 className="text-xs uppercase tracking-[0.14em] text-muted-foreground mb-3">{say('References')}</h3>
          <ol className="space-y-2 list-decimal pl-5">
            {guideText.references.map((r) => (
              <li key={r} className="text-xs leading-5 text-muted-foreground">{r}</li>
            ))}
          </ol>
          </>}
          <p className="text-xs text-muted-foreground mt-4 italic">{say('For learning only. It does not replace advice from your therapist or doctor.')}</p>
        </section>
      </PageContainer>
      </>
      ) : (
      <PageContainer as="main" size="narrow" insetFromShell className={cn('flex-1 pb-10', view === 'home' ? 'space-y-8 pt-6' : 'space-y-9 pt-2 md:space-y-10')}>
        {view === 'home' && (<>
        <div className="space-y-[18px]">
          <PhotoHeader
            image={LIBRARY_HERO}
            title={t('libraryPage.heading')}
            subtitle={say("Short reads for what you're going through.")}
            back={{ label: t('libraryPage.backAriaLabel') }}
          />
          <div className="relative">
            <Search className="pointer-events-none absolute start-[18px] top-1/2 h-5 w-5 -translate-y-1/2 text-forest" strokeWidth={1.8} aria-hidden="true" />
            <Input type="search" aria-label={say('Search Library reads')} placeholder={say('Search topics and reads')} value={readSearch} onChange={event => setReadSearch(event.target.value)} className="h-[52px] rounded-full pe-5 ps-12 placeholder:not-italic md:text-base" />
          </div>
        </div>
        {readSearch.trim() ? (
          <section className="space-y-3">
            <h2 className="font-display text-xl" aria-live="polite">{!allText && !allTextFailed && searchResults.length === 0 ? t('libraryPage.searching', 'Searching…') : say('{{number}} matching reads', { number: searchResults.length })}</h2>
            {searchResults.map(item => <Button key={item.id} variant="outline" className="h-auto w-full justify-between whitespace-normal py-4 text-left" onClick={() => navigate(`/library/${item.id}`)}><span>{read(item.title)}<span className="mt-1 block text-xs text-muted-foreground">{say('{{minutes}} min', { minutes: item.minutes })}</span></span><ArrowRight className="ml-3 h-4 w-4 shrink-0" /></Button>)}
            {!english && <Link to={`/search?q=${encodeURIComponent(readSearch.trim())}`} className="inline-flex min-h-11 items-center gap-1.5 font-medium text-primary underline-offset-4 hover:underline">{say('Search by meaning, in your own language')}<ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>}
          </section>
        ) : (<>
        <section aria-labelledby="start-here-heading">
          <h2 id="start-here-heading" className="px-1 font-display text-[21px] leading-tight text-foreground">{picks.length ? t('libraryPage.pickedTitle', 'Picked for you') : t('libraryPage.startHere', 'Start here')}</h2>
          <ul aria-label={picks.length ? t('libraryPage.pickedReads', 'Reads picked for you') : t('libraryPage.startHereReads', 'Start here reads')} className="mt-1 divide-y divide-border px-1">
            {firstReads.map((g) => (
              <li key={g.id}>
                <Link to={`/library/${g.id}`} className="flex min-h-[62px] items-center justify-between gap-3 py-3 text-[17px] font-medium leading-snug text-foreground hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                  <span className="min-w-0">{read(g.title)}</span>
                  <ChevronRight className="h-[18px] w-[18px] shrink-0 text-muted-foreground rtl:rotate-180" aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
        </section>
        <section aria-labelledby="library-topics">
          <div className="mb-2 flex min-h-11 items-center justify-between gap-3 px-1">
            <h2 id="library-topics" className="font-display text-[21px] leading-tight text-foreground">{focusAreas.length || focusLoading ? say('For your focus') : say('What are you going through?')}</h2>
            <Link to="/library?topics=all" className="inline-flex min-h-11 shrink-0 items-center rounded-lg px-1 text-[15px] font-semibold text-forest hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">{say('All topics')}</Link>
          </div>
          {focusLoading ? <div className="h-[132px] animate-pulse rounded-[20px] bg-muted" aria-hidden="true" /> : (
            <TopicTiles
              labelledBy="library-topics"
              items={(focusAreas.length ? focusAreas : HOME_AREAS.slice(0, 4)).map((id) => ({ id, label: say(AREA_SHORT[id]), image: areaPhoto(id) ?? '', to: `/library?area=${id}` }))}
            />
          )}
        </section>
        </>)}
        </>)}

        {view === 'topics' && (
          <div className="space-y-8">
            <h2 className="font-display text-[26px] leading-tight text-foreground">{say('What are you going through?')}</h2>
            {LIBRARY_THEMES.map((theme) => (
              <section key={theme.title} aria-labelledby={themeHeadingId(theme.title)}>
                <h3 id={themeHeadingId(theme.title)} className="text-[12px] font-bold uppercase tracking-[0.12em] text-sage">{say(theme.title)}</h3>
                <TopicCircles areas={theme.areas.map((id) => LIB_AREAS.find((a) => a.id === id)).filter((a): a is LibArea => !!a)} label={say(theme.title)} />
              </section>
            ))}
          </div>
        )}

        {view === 'courses' && (
          <div className="space-y-8">
            <div>
              <h2 className="font-display text-[26px] leading-tight text-foreground">{say('All courses')}</h2>
              <p className="mt-1.5 text-[14.5px] text-muted-foreground">{say('Courses. One short lesson a day, step by step.')}</p>
            </div>
            <section aria-labelledby="course-topics">
              <h3 id="course-topics" className="font-display text-xl text-foreground">{say('Pick a topic.')}</h3>
              <TopicCircles areas={HOME_AREAS.map((id) => LIB_AREAS.find((a) => a.id === id)).filter((a): a is LibArea => !!a)} label={say('Pick a topic.')} />
            </section>
            <ul className="space-y-3" aria-label={t('libraryPage.programsTitle')}>
              {allProgrammes.map((tr) => <li key={tr.id}><CourseCard course={tr} days={lessonCounts[tr.id]} /></li>)}
              <li>
                <Link to="/sprint" className="flex overflow-hidden rounded-[22px] border border-card-border bg-card transition-colors hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                  <span className="relative w-[104px] shrink-0"><img src={momentImageForPath('/moments/starting-again')} alt="" aria-hidden="true" loading="lazy" className="absolute inset-0 h-full w-full object-cover" /></span>
                  <span className="min-w-0 flex-1 p-4">
                    <span className="inline-block rounded-full bg-sage-pale px-2.5 py-0.5 text-[10.5px] font-bold uppercase tracking-[0.08em] text-forest">{say('{{number}} days', { number: 7 })}</span>
                    <span className="mt-1.5 block font-display text-[17px] leading-tight text-foreground">{t('libraryPage.weekCourseTitle', { defaultValue: 'A week to get unstuck' })}</span>
                    <span className="mt-1 block text-[12.5px] leading-snug text-muted-foreground">{t('libraryPage.weekCourseDescription', { defaultValue: 'One question and one practical step a day, for seven days. Go at your own pace.' })}</span>
                  </span>
                </Link>
              </li>
            </ul>
          </div>
        )}

        {view === 'area' && activeArea && (showAllReads ? (
          <AreaReads
            key={activeArea.id}
            title={say(activeArea.title)}
            groups={[
              ...(activeArea.topics.length ? [{ heading: say('Key topics'), items: activeArea.topics.map((topicTitle, index) => {
                const r = TOPIC_LIST.find((g) => g.id.startsWith(`wellbeing-${activeArea.id}-`) && g.title === topicTitle);
                return { id: `t-${index}`, title: read(topicTitle), detail: r ? read(r.summary) : '', minutes: r?.minutes, to: `/library/${r?.id ?? `wellbeing-${activeArea.id}?topic=${index}`}` };
              }) }] : []),
              ...guideGroups.map((grp) => ({ heading: grp.heading ?? say('Reads'), items: grp.guides.map((g) => ({ id: g.id, title: read(g.title), detail: read(g.summary), minutes: g.minutes, to: `/library/${g.id}`, saved: guideState.get(g.id)?.bookmarked })) })),
            ]}
            urgent={activeArea.id === 'professional-help'}
          />
        ) : (() => {
          const plan = topicPlan(activeArea);
          const back = encodeURIComponent(`/library?area=${activeArea.id}`);
          const exerciseItems: CircleLinkItem[] = plan.exercises.map((id) => ({ to: `/toolkit?tool=${id}&returnTo=${back}`, label: read(LIBRARY_EXERCISES[id]?.title ?? t(`tools:allToolsHub.sections.${TOOL_SECTION[id]}.tools.${id}.title`, { defaultValue: id.replace(/-/g, ' ').replace(/^./, (c) => c.toUpperCase()) })), sub: say('Exercise'), image: '' }));
          const photos = circlePhotos(exerciseItems.map((i) => i.to));
          exerciseItems.forEach((item, i) => { item.image = photos[i]; });
          return (
            <div>
              <div className="on-photo relative h-40 overflow-hidden rounded-[24px]">
                <img src={areaPhoto(activeArea.id)} alt="" aria-hidden="true" className="absolute inset-0 h-full w-full object-cover" />
                <span className="absolute inset-0 bg-gradient-to-t from-foreground/70 via-foreground/20 to-transparent" aria-hidden="true" />
                <h2 className="absolute bottom-4 left-5 right-5 font-display text-[27px] leading-tight text-background">{say(activeArea.title)}</h2>
              </div>
              {plan.reads.length > 0 && (
                <section aria-labelledby="topic-understand" className="mt-7">
                  <TopicStep n={1} id="topic-understand" title={say('Understand it')} sub={say('Short reads. A few minutes each.')} />
                  <ul className="mt-3 overflow-hidden rounded-[22px] border border-card-border bg-card">
                    {plan.reads.slice(0, 4).map((r) => (
                      <li key={r.to} className="border-t border-border/50 first:border-t-0">
                        <Link to={r.to} className="flex items-center gap-3 px-5 py-4 transition-colors hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring">
                          <span className="min-w-0 flex-1">
                            <span className="block text-[15px] font-semibold leading-snug text-foreground">{read(r.title)}</span>
                            {r.detail && <span className="mt-0.5 line-clamp-2 text-[13px] leading-snug text-muted-foreground">{read(r.detail)}</span>}
                          </span>
                          {r.minutes ? <span className="shrink-0 text-[12px] text-muted-foreground">{say('{{minutes}} min', { minutes: r.minutes })}</span> : null}
                          <ArrowRight className="h-4 w-4 shrink-0 text-muted-foreground rtl:rotate-180" aria-hidden="true" />
                        </Link>
                      </li>
                    ))}
                  </ul>
                  {plan.total > 4 && (
                    <Link to={`/library?area=${activeArea.id}&all=1`} className="mt-3 block w-full rounded-full border border-card-border bg-card py-3.5 text-center text-[15px] font-semibold text-forest transition-colors hover:bg-muted/40">
                      {say('All {{number}} reads', { number: plan.total })}
                    </Link>
                  )}
                </section>
              )}
              {DAILY_PLANS[activeArea.id] && (
                <section aria-labelledby="topic-work" className="mt-9">
                  <TopicStep n={2} id="topic-work" title={say('Work on it')} sub={say('A daily plan built around your life.')} />
                  <DailyPlanOffer area={activeArea.id} />
                </section>
              )}
              {exerciseItems.length > 0 && (
                <section aria-labelledby="topic-try" className="mt-9">
                  <TopicStep n={DAILY_PLANS[activeArea.id] ? 3 : 2} id="topic-try" title={say('Practise a skill')} sub={say('Exercises for this topic.')} />
                  <div className="mt-3"><CircleLinks items={exerciseItems} label={say('Practise a skill')} size="sm" /></div>
                </section>
              )}
              {activeArea.id === 'professional-help' && <Link to="/get-help" className="mt-6 block font-medium text-destructive underline">{say('Get urgent human support')}</Link>}
            </div>
          );
        })())}

        <p className="text-xs text-muted-foreground text-center pt-2">
          {t('libraryPage.footer')}
        </p>
      </PageContainer>
      )}
      </DesktopShell>

      <MobileBottomNav />
    </div>
  );
}
