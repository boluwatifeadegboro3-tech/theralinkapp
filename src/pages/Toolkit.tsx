import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, Repeat, Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { SmartBackButton } from '@/components/navigation/SmartBackButton';
import { MobileBottomNav } from '@/components/MobileBottomNav';
import { DesktopShell } from '@/components/layout/DesktopShell';
import { PageContainer } from '@/components/layout/PageContainer';
import { AllToolsHub, type HubNav } from '@/components/tools/AllToolsHub';
import { useToolIndex } from '@/components/tools/useToolSections';
import { SkillsPanel } from '@/components/toolkit/SkillsPanel';
import { TopicShelves } from '@/components/toolkit/TopicShelves';
import { NeedFinder, type FinderItem } from '@/components/toolkit/NeedFinder';
import { useSkillPractice } from '@/hooks/useSkillPractice';
import { useAuth } from '@/lib/auth';
import { usePageMeta } from '@/hooks/usePageMeta';
import { cn } from '@/lib/utils';

type View = 'exercises' | 'skills';

/**
 * One Toolkit. Exercises you open in a difficult moment and Skills you
 * practise repeatedly live here together, but only one is shown at a time so
 * it is always clear what you are looking at. The finder at the top searches
 * both, and opening a suggestion starts it straight away.
 */
export default function Toolkit() {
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
  const view: View = rawView === 'skills' || rawView === 'practise' ? 'skills' : 'exercises';
  const skillSearch = params.get('skill') ?? '';
  const openSkillId = params.get('openSkill');

  const setView = (next: View) => {
    const updated = new URLSearchParams(params);
    if (next === 'exercises') updated.delete('view');
    else updated.set('view', 'skills');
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
      title: skill.name,
      detail: skill.description,
      meta: t('toolkitPage.skillMeta', { duration: skill.duration_minutes }),
      kind: 'Skill',
      text: `${skill.name} ${skill.description} ${skill.category}`,
    }));
    return [...exercises, ...skillItems];
  }, [skills, t, toolIndex]);

  if (loading) return <div className="min-h-screen bg-background" aria-hidden />;
  if (!user) return null;

  return (
    <div className="flex min-h-screen flex-col bg-background pb-28 md:pb-0">
      <DesktopShell className="flex flex-col flex-1">
      <header className="border-b border-border/50 bg-background">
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
      </header>

      <PageContainer as="main" id="main-content" size="wide" insetFromShell className="flex-1 py-6" role="main" aria-label={t('toolkitPage.mainAriaLabel')}>
        {!toolOpen && (
          <>
            <div className="mb-7">
              <p className="text-xs font-medium uppercase tracking-[0.14em] text-muted-foreground">{t('toolkitPage.redesign.eyebrow', 'TOOLS FOR A KINDER YOU')}</p>
              <h1 className="mt-3 font-display text-4xl leading-tight tracking-tight text-foreground sm:text-5xl">{t('toolkitPage.redesign.title', 'Your mental health toolkit')}</h1>
              <p className="mt-3 text-base leading-7 text-muted-foreground">{t('toolkitPage.redesign.subtitle', "Evidence-based tools and guided resources for life's ups and downs.")}</p>
            </div>

            <div
              className="grid grid-cols-2 gap-1 rounded-3xl border border-border/60 bg-muted/50 p-1"
              role="tablist"
              aria-label={t('toolkitPage.sectionsAriaLabel')}
            >
              {([
                { id: 'exercises' as View, icon: Zap, label: 'Quick relief', hint: 'When you need help now' },
                { id: 'skills' as View, icon: Repeat, label: 'Daily practice', hint: 'Build calm over time' },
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
                      'flex flex-col items-center justify-center rounded-2xl px-3 py-2 text-sm font-medium transition-all duration-200',
                      active ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground',
                    )}
                  >
                    <span className="flex items-center gap-1.5"><Icon className="h-4 w-4" />{tab.label}</span>
                    <span className="text-[11px] font-normal text-muted-foreground">{tab.hint}</span>
                  </button>
                );
              })}
            </div>
            <div className="mt-5">
              <NeedFinder
                heading={t('toolkitPage.finder.heading')}
                placeholder={t('toolkitPage.finder.placeholder')}
                items={finderItems}
                storageKey="theralink:toolkit-finder"
                emptyText={t('toolkitPage.finder.emptyText')}
                openLabel={t('toolkitPage.finder.openLabel')}
                onOpen={(item) => {
                  if (item.id.startsWith('skill:')) {
                    const next = new URLSearchParams(params);
                    next.set('view', 'skills');
                    next.set('openSkill', item.id.slice('skill:'.length));
                    next.delete('skill');
                    setParams(next, { replace: true });
                    return;
                  }
                  const next = new URLSearchParams(params);
                  next.delete('view');
                  next.set('tool', item.id);
                  setParams(next, { replace: true });
                }}
              />

            </div>
            {view === 'exercises' && (
              <TopicShelves
                onOpenTool={(id) => {
                  const next = new URLSearchParams(params);
                  next.delete('view');
                  next.set('tool', id);
                  setParams(next, { replace: true });
                }}
              />
            )}

          </>
        )}

        {view === 'exercises' ? (
          <section className={toolOpen ? '' : 'mt-5'} aria-labelledby="toolkit-exercises">
            <h2 id="toolkit-exercises" className="sr-only">{t('toolkitPage.exercisesHeading')}</h2>
            {!toolOpen && (
              <p className="mb-4 max-w-xl text-sm leading-6 text-muted-foreground">
                {t('toolkitPage.exercisesIntro')}
              </p>
            )}
            <AllToolsHub onActiveChange={setToolOpen} onNavChange={setHubNav} />
          </section>
        ) : (
          <section className="mt-5" aria-labelledby="toolkit-skills">
            <h2 id="toolkit-skills" className="sr-only">{t('toolkitPage.skillsHeading')}</h2>
            <p className="mb-4 max-w-xl text-sm leading-6 text-muted-foreground">
              {t('toolkitPage.skillsIntro')}
            </p>
            <div className="mb-5 max-w-xl rounded-xl border-l-2 border-primary/60 bg-primary/[0.03] p-4 text-sm leading-6">
              <p className="font-medium text-foreground">{t('toolkitPage.skillsGuideTitle', { defaultValue: 'How skills work' })}</p>
              <ol className="list-decimal pl-5 text-muted-foreground">
                <li>{t('toolkitPage.skillsGuide1', { defaultValue: 'Skills are techniques you practise on calm days so they work when things get hard.' })}</li>
                <li>{t('toolkitPage.skillsGuide2', { defaultValue: 'Open one, read what it is for, then follow the guided steps and timer.' })}</li>
                <li>{t('toolkitPage.skillsGuide3', { defaultValue: 'Afterwards rate how confident you felt. Practising a few times a week builds the habit.' })}</li>
              </ol>
            </div>
            <SkillsPanel initialSearch={skillSearch} openSkillId={openSkillId} onOpened={clearOpenSkill} />
          </section>
        )}
      </PageContainer>
      </DesktopShell>

      <MobileBottomNav />
    </div>
  );
}
