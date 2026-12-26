import { useReading } from '@/hooks/useReading';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useBackOverride } from '@/lib/backOverride';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, ArrowRight, LayoutGrid, CalendarCheck, Headphones } from 'lucide-react';
import { SleepSounds } from '@/components/library/SleepSounds';
import { Button } from '@/components/ui/button';
import { SmartBackButton } from '@/components/navigation/SmartBackButton';
import { MobileBottomNav } from '@/components/MobileBottomNav';
import { DesktopShell } from '@/components/layout/DesktopShell';
import { PageContainer } from '@/components/layout/PageContainer';
import { AllToolsHub, type HubNav } from '@/components/tools/AllToolsHub';
import { useToolIndex } from '@/components/tools/useToolSections';
import { SkillsPanel } from '@/components/toolkit/SkillsPanel';
import { NeedFinder, type FinderItem } from '@/components/toolkit/NeedFinder';
import { useSkillPractice } from '@/hooks/useSkillPractice';
import { useAuth } from '@/lib/auth';
import { usePageMeta } from '@/hooks/usePageMeta';
import { PhotoHeader } from '@/components/layout/PhotoHeader';
import TOOLKIT_HERO from '@/assets/moments/rest-guilt.webp';
import { cn } from '@/lib/utils';
import { useSay } from '@/i18n/plain';
import { clearNeeds } from '@/lib/needsChoice';

type View = 'exercises' | 'skills' | 'sounds';

/**
 * One Toolkit. Exercises you open in a difficult moment and Skills you
 * practise repeatedly live here together, but only one is shown at a time so
 * it is always clear what you are looking at. The finder at the top searches
 * both, and opening a suggestion starts it straight away.
 */
export default function Toolkit() {
  const { read } = useReading();
  const say = useSay();
  const { t } = useTranslation('tools');
  usePageMeta({
    title: t('toolkitPage.meta.title'),
    description: t('toolkitPage.meta.description'),
  });
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const { skills } = useSkillPractice();
  const [toolOpen, setToolOpen] = useState(false);
  const [hubNav, setHubNav] = useState<HubNav | null>(null);

  const rawView = params.get('view');
  const view: View = rawView === 'sounds' ? 'sounds' : rawView === 'skills' || rawView === 'practise' ? 'skills' : 'exercises';
  // Inside a group or exercise, every Back steps out to the Toolkit first.
  useBackOverride(hubNav && view === 'exercises' ? hubNav.back : null);
  const skillSearch = params.get('skill') ?? '';
  const openSkillId = params.get('openSkill');

  const setView = (next: View) => {
    const updated = new URLSearchParams(params);
    if (next === 'exercises') updated.delete('view');
    else updated.set('view', next);
    updated.delete('skill');
    updated.delete('openSkill');
    setParams(updated, { replace: true });
  };

  useEffect(() => {
    if (!loading && !user) navigate('/auth');
  }, [user, loading, navigate]);

  // Old /skill-library links arrive as ?view=practise — normalise the wording.
  useEffect(() => {
    if (params.get('view') !== 'practise') return;
    const next = new URLSearchParams(params);
    next.set('view', 'skills');
    setParams(next, { replace: true });
  }, [params, setParams]);

  const clearOpenSkill = useCallback(() => {
    setParams(
      (current) => {
        const next = new URLSearchParams(current);
        next.delete('openSkill');
        return next;
      },
      { replace: true },
    );
  }, [setParams]);

  const toolIndex = useToolIndex();
  const finderItems = useMemo<FinderItem[]>(() => {
    const exercises = toolIndex.map((item) => ({ ...item, kind: 'Exercise' }));
    const skillItems: FinderItem[] = (skills ?? []).map((skill) => ({
      id: `skill:${skill.id}`,
      title: read(skill.name),
      detail: read(skill.description),
      meta: t('toolkitPage.skillMeta', { duration: skill.duration_minutes }),
      kind: 'Skill',
      text: `${read(skill.name)} ${read(skill.description)} ${skill.category}`,
    }));
    return [...exercises, ...skillItems];
  }, [skills, t, toolIndex, read]);

  if (loading) return <div className="min-h-screen bg-background" aria-hidden />;
  if (!user) return null;

  return (
    <div className="flex min-h-screen flex-col bg-background pb-28 md:pb-0">
      <DesktopShell className="flex flex-col flex-1">
      {!(hubNav?.hero && view === 'exercises') && <header className="border-b border-border/50 bg-background md:hidden">
        <PageContainer as="div" size="wide" insetFromShell className="flex h-14 items-center gap-3">
          {hubNav && view === 'exercises' ? (
            <Button type="button" variant="ghost" size="icon" className="shrink-0" onClick={hubNav.back} aria-label={t('toolkitPage.backAriaLabel')}>
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            </Button>
          ) : (
            <SmartBackButton label="" size="icon" ariaLabel={t('toolkitPage.backAriaLabel')} className="shrink-0" />
          )}
          <p className="truncate text-sm text-muted-foreground">{hubNav && view === 'exercises' ? hubNav.title : t('toolkitPage.heading')}</p>
        </PageContainer>
      </header>}

      <PageContainer as="main" id="main-content" size="wide" insetFromShell className="flex-1 py-6" role="main" aria-label={t('toolkitPage.mainAriaLabel')}>
        {!toolOpen && (
          <>
            <div className="mb-8">
              <PhotoHeader
                image={TOOLKIT_HERO}
                title={t('toolkitPage.titlePlain', 'Toolkit')}
                subtitle={t('toolkitPage.subtitleSkills', 'Skills to build between hard moments.')}
              />
            </div>

            <div
              className="grid grid-cols-3 gap-1 rounded-3xl border border-border/60 bg-muted/50 p-1"
              role="tablist"
              aria-label={t('toolkitPage.sectionsAriaLabel')}
            >
              {([
                { id: 'exercises' as View, icon: LayoutGrid, label: t('toolkitPage.tabExercises', 'Exercises'), hint: t('toolkitPage.tabExercisesHint', 'Skills by topic') },
                { id: 'skills' as View, icon: CalendarCheck, label: 'Daily practice', hint: 'Build calm over time' },
                { id: 'sounds' as View, icon: Headphones, label: 'Sounds', hint: 'Rain, sea and wind-downs' },
              ]).map((tab) => {
                const Icon = tab.icon;
                const active = view === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setView(tab.id)}
                    className={cn(
                      'flex min-h-[64px] flex-col items-center justify-center gap-1 rounded-2xl px-1 py-2 text-center text-[13px] font-medium leading-tight sm:text-sm transition-all duration-200',
                      active ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground',
                    )}
                  >
                    <Icon className="h-4 w-4" aria-hidden="true" />
                    <span className="whitespace-nowrap">{say(tab.label)}</span>
                    <span className="sr-only">{say(tab.hint)}</span>
                  </button>
                );
              })}
            </div>
            <p className="mt-5 px-1 text-[15px] leading-relaxed text-muted-foreground">
              {view === 'exercises' ? say("Short guided steps for when something is hard. Choose what you're dealing with, then do one.")
                : view === 'sounds' ? say('Calm sounds to help you rest, sleep or concentrate.')
                : say('Small skills to repeat most days, so they come easily when you need them.')}
            </p>
          </>
        )}

        {view === 'exercises' ? (
          <section className={toolOpen ? '' : 'mt-8'} aria-labelledby="toolkit-exercises">
            <h2 id="toolkit-exercises" className="sr-only">{t('toolkitPage.exercisesHeading')}</h2>
            {!toolOpen && (
              // Each visit starts with nothing ticked: needs change from day to day.
              <button
                type="button"
                onClick={() => { clearNeeds(); navigate('/toolkit/needs'); }}
                className="mb-7 flex w-full items-center gap-4 rounded-[22px] bg-forest p-5 text-left text-cream transition-opacity hover:opacity-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              >
                <span className="min-w-0 flex-1">
                  <span className="block font-display text-xl leading-tight">{say('What do you need right now?')}</span>
                  <span className="mt-1.5 block text-sm">{say("Tick it and we'll find what fits.")}</span>
                </span>
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-cream/15" aria-hidden="true"><ArrowRight className="h-[18px] w-[18px] rtl:rotate-180" /></span>
              </button>
            )}
            <AllToolsHub onActiveChange={setToolOpen} onNavChange={setHubNav} />
          </section>
        ) : view === 'sounds' ? (
          <section className="mt-8" aria-labelledby="toolkit-sounds">
            <h2 id="toolkit-sounds" className="sr-only">{say('Sounds')}</h2>
            <SleepSounds />
          </section>
        ) : (
          <section className="mt-8" aria-labelledby="toolkit-skills">
            <h2 id="toolkit-skills" className="sr-only">{t('toolkitPage.skillsHeading')}</h2>
            <SkillsPanel initialSearch={skillSearch} openSkillId={openSkillId} onOpened={clearOpenSkill} />
          </section>
        )}
      </PageContainer>
      </DesktopShell>

      <MobileBottomNav />
    </div>
  );
}
