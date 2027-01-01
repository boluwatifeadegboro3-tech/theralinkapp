import { useReading } from '@/hooks/useReading';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useBackOverride } from '@/lib/backOverride';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowRight } from 'lucide-react';
import { SleepSounds } from '@/components/library/SleepSounds';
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
  const [practiceTopicOpen, setPracticeTopicOpen] = useState(false);
  const [hubNav, setHubNav] = useState<HubNav | null>(null);

  const rawView = params.get('view');
  const view: View = rawView === 'sounds' ? 'sounds' : rawView === 'skills' || rawView === 'practise' ? 'skills' : 'exercises';
  // Inside a group or exercise, every Back steps out to the Toolkit first.
  useBackOverride(hubNav && view === 'exercises' ? hubNav.back : null);
  // Inside a topic, exercise or practice list the page's own photo and tabs step aside.
  const inside = view === 'exercises' ? toolOpen : view === 'skills' && practiceTopicOpen;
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
      <PageContainer as="main" id="main-content" size="wide" insetFromShell className="flex-1 py-6" role="main" aria-label={t('toolkitPage.mainAriaLabel')}>
        {!inside && (
          <>
            <div className="mb-[18px]">
              <PhotoHeader
                image={TOOLKIT_HERO}
                title={t('toolkitPage.titlePlain', 'Toolkit')}
                subtitle={t('toolkitPage.subtitleSkills', 'Skills to build between hard moments.')}
                back={{ label: t('toolkitPage.backAriaLabel') }}
              />
            </div>

            <div
              className="grid grid-cols-3 gap-1 rounded-full bg-muted p-1"
              role="tablist"
              aria-label={t('toolkitPage.sectionsAriaLabel')}
            >
              {([
                { id: 'exercises' as View, label: t('toolkitPage.tabExercises', 'Exercises'), hint: t('toolkitPage.tabExercisesHint', 'Skills by topic') },
                { id: 'skills' as View, label: 'Daily practice', hint: 'Build calm over time' },
                { id: 'sounds' as View, label: 'Sounds', hint: 'Rain, sea and wind-downs' },
              ]).map((tab) => {
                const active = view === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setView(tab.id)}
                    className={cn(
                      'flex min-h-[46px] items-center justify-center rounded-full px-1 py-1.5 text-center text-[15px] font-medium leading-tight transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                      active ? 'bg-card font-semibold text-forest shadow-sm' : 'text-muted-foreground hover:text-foreground',
                    )}
                  >
                    <span>{say(tab.label)}</span>
                    <span className="sr-only">{say(tab.hint)}</span>
                  </button>
                );
              })}
            </div>
          </>
        )}

        {view === 'exercises' ? (
          <section className={toolOpen ? '' : 'mt-5'} aria-labelledby="toolkit-exercises">
            <h2 id="toolkit-exercises" className="sr-only">{t('toolkitPage.exercisesHeading')}</h2>
            {!toolOpen && (
              // Each visit starts with nothing ticked: needs change from day to day.
              <button
                type="button"
                onClick={() => { clearNeeds(); navigate('/toolkit/needs'); }}
                className="mb-7 flex w-full items-center gap-2 rounded-[22px] bg-forest py-[18px] pe-[18px] ps-5 text-start text-cream transition-opacity hover:opacity-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              >
                <span className="min-w-0 flex-1">
                  <span className="block font-display text-[19.5px] leading-tight">{say('What do you need right now?')}</span>
                  <span className="mt-1 block text-[15px]">{say("Tick it and we'll find what fits.")}</span>
                </span>
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-cream/15" aria-hidden="true"><ArrowRight className="h-[18px] w-[18px] rtl:rotate-180" /></span>
              </button>
            )}
            <AllToolsHub onActiveChange={setToolOpen} onNavChange={setHubNav} />
          </section>
        ) : view === 'sounds' ? (
          <section className="mt-6" aria-labelledby="toolkit-sounds">
            <h2 id="toolkit-sounds" className="sr-only">{say('Sounds')}</h2>
            <SleepSounds />
          </section>
        ) : (
          <section className={practiceTopicOpen ? '' : 'mt-6'} aria-labelledby="toolkit-skills">
            <h2 id="toolkit-skills" className="sr-only">{t('toolkitPage.skillsHeading')}</h2>
            {!inside && <p className="mb-6 max-w-2xl text-[16px] leading-relaxed text-foreground">{say('One short skill to repeat each day, so it comes easily when things get hard.')}</p>}
            <SkillsPanel initialSearch={skillSearch} openSkillId={openSkillId} onOpened={clearOpenSkill} onActiveChange={setPracticeTopicOpen} />
          </section>
        )}
      </PageContainer>
      </DesktopShell>

      <MobileBottomNav />
    </div>
  );
}
