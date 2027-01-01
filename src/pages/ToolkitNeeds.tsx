import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { PausableLink as Link } from '@/components/layout/PausableLink';
import { useTranslation } from 'react-i18next';
import { Activity, Check, ChevronRight, CircleCheck, Heart, MessageSquare, Moon, PenLine, Phone, Search, Shield, Split, Users, type LucideIcon } from 'lucide-react';
import { SmartBackButton } from '@/components/navigation/SmartBackButton';
import { MobileBottomNav } from '@/components/MobileBottomNav';
import { DesktopShell } from '@/components/layout/DesktopShell';
import { PageContainer } from '@/components/layout/PageContainer';
import { Button } from '@/components/ui/button';
import { useToolSections } from '@/components/tools/useToolSections';
import { useSkillPractice } from '@/hooks/useSkillPractice';
import { useCrisisCountry } from '@/hooks/useCrisisCountry';
import { useReading } from '@/hooks/useReading';
import { usePageMeta } from '@/hooks/usePageMeta';
import { useAuth } from '@/lib/auth';
import { useSay } from '@/i18n/plain';
import { findCrisisCountry } from '@/config/crisisResources';
import { MAX_NEEDS, NEEDS, planForNeeds, type NeedId, type PlannedStep } from '@/config/needs';
import { emergencyNumberFor, telHref, toCountryCode } from '@/lib/crisisDirectory';
import { MOMENT_IMAGES } from '@/lib/momentImages';
import { FeelNow } from '@/components/toolkit/FeelNow';
import { clearNeeds, keepNeeds, keepNeedSteps, needsProgress, NEEDS_START as START, openNeedStep, readNeeds, stopNeeds } from '@/lib/needsChoice';
import { canGoBackInApp } from '@/lib/navStack';
import { withReturnRoute } from '@/lib/returnRoute';
import { cn } from '@/lib/utils';

const ICONS: Record<NeedId, LucideIcon> = {
  calm: Activity, sleep: Moon, out: PenLine, understand: Search, say: MessageSquare,
  decide: Split, done: CircleCheck, alone: Users, kind: Heart, safe: Shield,
};
/** One photo per suggestion, so the two never look the same. */
const PHOTOS: Record<NeedId, [first: string, second: string, practice: string]> = {
  calm: ['racing-heart', 'ground', 'worst-best-likely'], sleep: ['cant-sleep', 'homesick', 'faraway'],
  out: ['after-argument', 'restless', 'racing-heart'], understand: ['faraway', 'overthinking', 'ground'],
  say: ['saying-no', 'after-argument', 'asking-for-help'], decide: ['life-figured-out', 'worst-best-likely', 'control-everything'],
  done: ['starting-again', 'feeling-stuck', 'not-enough'], alone: ['homesick', 'asking-for-help', 'jealous'],
  kind: ['too-hard-on-yourself', 'homesick', 'rest-guilt'], safe: ['ground', 'ground', 'ground'],
};
const photo = (id: string) => MOMENT_IMAGES[id] ?? MOMENT_IMAGES.ground;

function Frame({ label, children }: { label: string; children: ReactNode }) {
  const { t } = useTranslation('tools');
  return (
    <div className="flex min-h-screen flex-col bg-background pb-28 md:pb-0">
      <DesktopShell className="flex flex-1 flex-col">
        <header className="md:hidden">
          <PageContainer as="div" size="wide" insetFromShell className="flex h-14 items-center">
            <SmartBackButton label="" size="icon" ariaLabel={t('toolkitPage.backAriaLabel')} fallback="/toolkit" />
          </PageContainer>
        </header>
        <PageContainer as="main" id="main-content" size="wide" insetFromShell className="flex-1 py-4 md:py-8" role="main" aria-label={label}>
          {children}
        </PageContainer>
      </DesktopShell>
      <MobileBottomNav />
    </div>
  );
}

/** Step one: tick up to three things. Nothing ticked here is ever saved. */
export default function ToolkitNeeds() {
  const say = useSay();
  usePageMeta({ title: 'What do you need right now?', description: "Tick it and we'll find what fits." });
  const { user } = useAuth();
  const navigate = useNavigate();
  const [picked, setPicked] = useState<NeedId[]>(() => readNeeds(user?.id));

  const toggle = (id: NeedId) => {
    const next = picked.includes(id) ? picked.filter((p) => p !== id) : [...picked, id];
    setPicked(next);
    if (user) keepNeeds(user.id, next);
  };

  return (
    <Frame label={say('What do you need right now?')}>
      <h1 className="font-display text-[28px] leading-tight text-foreground md:text-4xl">{say('What do you need right now?')}</h1>
      <p className="mt-2 text-[15px] text-muted-foreground" id="needs-hint">{say('Choose up to three.')}</p>
      <ul className="mt-3 grid gap-1.5 md:grid-cols-2 md:gap-3" aria-describedby="needs-hint">
        {NEEDS.map(({ id, label }) => {
          const Icon = ICONS[id];
          const on = picked.includes(id);
          // Staying safe can always be ticked, however many others are.
          const full = !on && id !== 'safe' && picked.filter((p) => p !== 'safe').length >= MAX_NEEDS;
          return (
            <li key={id}>
              <label className={cn(
                'flex min-h-[48px] cursor-pointer items-center gap-3.5 rounded-2xl border px-4 py-2 transition-colors focus-within:ring-2 focus-within:ring-ring',
                on ? 'border-forest bg-sage-pale/60' : 'border-card-border bg-card hover:bg-muted/40',
                full && 'cursor-not-allowed opacity-60',
              )}>
                <input type="checkbox" className="sr-only" checked={on} disabled={full} onChange={() => toggle(id)} />
                <Icon className="h-5 w-5 shrink-0 text-forest" strokeWidth={1.7} aria-hidden="true" />
                <span className="flex-1 text-[15.5px] font-medium leading-snug text-foreground">{say(label)}</span>
                <span className={cn('flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-[6px] border', on ? 'border-forest bg-forest text-cream' : 'border-muted-foreground/60')} aria-hidden="true">
                  {on && <Check className="h-3.5 w-3.5" strokeWidth={3} />}
                </span>
              </label>
            </li>
          );
        })}
      </ul>
      {/* Appears with the first tick, so it never covers "To stay safe" before that. */}
      {picked.length > 0 && (
        <div className="sticky bottom-20 mt-2 py-3 md:bottom-0">
          <Button className="h-12 w-full rounded-full text-base shadow-lg" onClick={() => navigate(START)}>{say('Show me')}</Button>
        </div>
      )}
    </Frame>
  );
}

interface ShownStep { key: string; title: string; meta: string; image: string; to: string }

function Rows({ rows, onOpen }: { rows: { key: string; title: string; meta?: string; image: string; to: string }[]; onOpen?: (key: string) => void }) {
  return (
    <ul className="divide-y divide-border/50 overflow-hidden rounded-[22px] border border-card-border bg-card">
      {rows.map((r) => (
        <li key={r.key}>
          <Link to={r.to} onClick={() => onOpen?.(r.key)} className="flex min-h-[68px] items-center gap-3.5 px-4 py-3 transition-colors hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring">
            <img src={r.image} alt="" className="h-[46px] w-[46px] shrink-0 rounded-full object-cover" />
            <span className="min-w-0 flex-1">
              <span className="block text-[15px] font-semibold leading-snug text-foreground">{r.title}</span>
              {r.meta && <span className="block text-[13px] text-muted-foreground">{r.meta}</span>}
            </span>
            <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground rtl:rotate-180" aria-hidden="true" />
          </Link>
        </li>
      ))}
    </ul>
  );
}

/** Someone ticked "To stay safe": a person first, and no exercise in the way. */
function StaySafe() {
  const say = useSay();
  const { profile } = useAuth();
  const { country } = useCrisisCountry();
  const code = country ?? toCountryCode(profile?.country);
  const line = findCrisisCountry(code)?.lines.find((l) => l.call);
  const emergency = emergencyNumberFor(code);
  const main = 'flex min-h-[52px] items-center justify-center gap-2 rounded-full px-5 text-center text-base font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2';
  const filled = 'bg-forest text-cream';
  const outline = 'border border-forest bg-card text-forest';
  const numbers = say('See crisis lines and emergency numbers');
  return (
    <Frame label={say("You don't have to face this alone")}>
      <h1 className="font-display text-[28px] leading-tight text-foreground md:text-4xl">{say("You don't have to face this alone")}</h1>
      <p className="mt-2 text-[15px] leading-relaxed text-muted-foreground">{say('If you are in danger, or might hurt yourself, please reach a person now.')}</p>
      <div className="mt-5 space-y-2.5">
        {line?.call && <a href={telHref(line.call)} className={cn(main, filled)}><Phone className="h-4 w-4" aria-hidden="true" />{say('Call {{name}}', { name: line.name })}</a>}
        {emergency && <a href={telHref(emergency)} className={cn(main, line ? outline : filled)}><Phone className="h-4 w-4" aria-hidden="true" />{say('Emergency services: {{number}}', { number: emergency })}</a>}
        <Link to="/get-help" className={line || emergency ? 'flex min-h-11 items-center justify-center text-sm font-semibold text-forest underline underline-offset-4' : cn(main, filled)}>{numbers}</Link>
      </div>
      <h2 className="mb-3 mt-6 text-base font-semibold text-foreground">{say('While you wait')}</h2>
      <Rows rows={[
        { key: 'plan', title: say('My safety plan'), meta: say('What helps, and who to call'), image: photo('panicky'), to: withReturnRoute('/toolkit?tool=crisis-plan', START) },
        { key: 'someone', title: say('Ask someone to be with you'), meta: say('Write a message you can send'), image: photo('asking-for-help'), to: withReturnRoute('/toolkit?tool=reach-out', START) },
        { key: 'home', title: say('Afraid of someone at home?'), meta: say('How to get help'), image: photo('ground'), to: withReturnRoute('/library?guide=domestic-abuse-coercive-control', START) },
      ]} />
    </Frame>
  );
}

/**
 * Step two: one thing at a time. Each one ends on a button to the next, and
 * "How do you feel now?" is asked once, after the last.
 */
export function ToolkitNeedsStart() {
  const say = useSay();
  const { read } = useReading();
  const { t } = useTranslation(['tools', 'skills']);
  usePageMeta({ title: 'What do you need right now?', description: "Tick it and we'll find what fits." });
  const { user } = useAuth();
  const navigate = useNavigate();
  const { skills } = useSkillPractice();
  const sections = useToolSections(t);
  const ids = readNeeds(user?.id);
  const names = useMemo(() => new Set(skills.map((s) => s.name)), [skills]);

  const safe = ids.includes('safe');
  const plan = safe ? null : planForNeeds(ids, names);
  const chosen = NEEDS.filter((n) => ids.includes(n.id));
  const photoFor = (step: PlannedStep) => {
    for (const n of chosen) {
      const at = step.kind === 'practice'
        ? (n.practice === step.name ? 2 : -1)
        : n.steps.findIndex((s) => (typeof s === 'string' ? step.kind === 'tool' && s === step.id : step.kind === 'page' && s.path === step.path));
      if (at >= 0) return photo(PHOTOS[n.id][at]);
    }
    return photo('ground');
  };
  const tools = new Map(sections.flatMap((s) => s.tools.map((tool) => [tool.id, tool] as const)));
  const show = (step: PlannedStep): ShownStep | null => {
    const image = photoFor(step);
    if (step.kind === 'page') return { key: step.path, title: say(step.title), meta: say(step.time), image, to: withReturnRoute(step.path, START) };
    if (step.kind === 'practice') {
      const skill = skills.find((s) => s.name === step.name);
      return skill ? { key: skill.id, title: read(skill.name), meta: `${say('Daily practice')} · ${t('skills:skillsPanel.minutes', { count: skill.duration_minutes, defaultValue: '{{count}} min' })}`, image, to: withReturnRoute(`/toolkit?view=skills&openSkill=${encodeURIComponent(skill.id)}`, START) } : null;
    }
    const tool = tools.get(step.id);
    return tool ? { key: tool.id, title: tool.title, meta: `${say('Exercise')} · ${tool.time}`, image, to: withReturnRoute(tool.externalPath ?? `/toolkit?tool=${tool.id}`, START) } : null;
  };
  const all = plan ? [plan.first, ...plan.then].map(show).filter((s): s is ShownStep => Boolean(s)) : [];
  // An exercise names what comes after it, so it needs the list as it is shown here.
  useEffect(() => { keepNeedSteps(user?.id, all.map(({ key, title, to }) => ({ key, title, to }))); });
  // Back here without finishing: nothing is open any more.
  useEffect(() => { openNeedStep(user?.id, null); }, [user?.id]);
  const [stopped, setStopped] = useState(() => needsProgress(user?.id).stopped);

  if (!ids.length) return <Navigate to="/toolkit/needs" replace />;
  if (safe) return <StaySafe />;
  if (!all.length) return <Navigate to="/toolkit/needs" replace />;

  const { done } = needsProgress(user?.id);
  const left = all.filter((s) => !done.includes(s.key));
  const started = left.length < all.length;
  if (!left.length || stopped) {
    return <Frame label={say('How do you feel now?')}><FeelNow userId={user?.id} onLeave={() => { clearNeeds(); navigate('/toolkit', { replace: true }); }} /></Frame>;
  }
  const [first, ...then] = left;
  const open = (key: string) => openNeedStep(user?.id, key);
  const heading = started ? say('Next') : say('Start here');

  return (
    <Frame label={heading}>
      {started ? (
        <div role="progressbar" aria-label={say('Step {{index}} of {{number}}', { index: done.length + 1, number: all.length })} aria-valuemin={1} aria-valuemax={all.length} aria-valuenow={done.length + 1} className="mb-6 flex gap-1.5">
          {all.map((s, i) => <span key={s.key} className={cn('h-1.5 flex-1 rounded-full', i < done.length ? 'bg-forest' : 'bg-border')} />)}
        </div>
      ) : <div className="mb-5 flex items-start gap-3">
        <ul className="flex flex-1 flex-wrap gap-2">
          {chosen.map((n) => <li key={n.id} className="rounded-full bg-sage-pale px-3 py-1.5 text-[13px] font-semibold text-forest">{say(n.label)}</li>)}
        </ul>
        {/* The list is one step back; going there keeps Back simple. */}
        <button type="button" onClick={() => (canGoBackInApp() ? navigate(-1) : navigate('/toolkit/needs', { replace: true }))} className="inline-flex min-h-8 items-center text-sm font-semibold text-forest hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">{say('Change')}</button>
      </div>}
      <h1 className="font-display text-[28px] leading-tight text-foreground md:text-4xl">{heading}</h1>
        <Link to={first.to} onClick={() => open(first.key)} className="on-photo relative isolate mt-4 flex min-h-[216px] flex-col items-start justify-end overflow-hidden rounded-3xl p-5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">
          <img src={first.image} alt="" className="absolute inset-0 -z-10 h-full w-full object-cover" />
          <span className="absolute inset-0 -z-10 bg-gradient-to-t from-foreground/85 via-foreground/40 to-foreground/5" aria-hidden="true" />
          <span className="text-[13px] font-semibold text-background">{first.meta}</span>
          <span className="mt-1 font-display text-[25px] leading-tight text-background">{first.title}</span>
          <span className="mt-3 rounded-full bg-card px-6 py-2.5 text-[15px] font-semibold text-foreground">{say('Start')}</span>
        </Link>
      {then.length > 0 && <><h2 className="mb-3 mt-6 text-base font-semibold text-foreground">{say('Then')}</h2><Rows rows={then} onOpen={open} /></>}
      {started ? (
        <button type="button" onClick={() => { stopNeeds(user?.id); setStopped(true); }} className="mt-6 min-h-11 text-[15px] font-semibold text-forest underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">{say('Stop here')}</button>
      ) : <>
        <h2 className="mb-3 mt-6 text-base font-semibold text-foreground">{say('Or')}</h2>
        <Rows rows={[{ key: 'thera', title: say('Talk it through with Thera'), image: photo('lonely'), to: '/support-chat' }]} />
      </>}
    </Frame>
  );
}
