import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, ClipboardList, Moon, Repeat } from 'lucide-react';
import { SleepSounds } from '@/components/library/SleepSounds';
import { Button } from '@/components/ui/button';
import { SmartBackButton } from '@/components/navigation/SmartBackButton';
import { MobileBottomNav } from '@/components/MobileBottomNav';
import { DesktopShell } from '@/components/layout/DesktopShell';
import { PageContainer } from '@/components/layout/PageContainer';
import { AllToolsHub, type HubNav } from '@/components/tools/AllToolsHub';
import { SkillsPanel } from '@/components/toolkit/SkillsPanel';
import { PlansPanel } from '@/components/toolkit/PlansPanel';
import { useAuth } from '@/lib/auth';
import { usePageMeta } from '@/hooks/usePageMeta';
import { cn } from '@/lib/utils';

type View = 'skills' | 'sounds' | 'plans';

/**
 * The Toolkit is for calmer times: Daily practice (skills that build up with
 * repetition), Sounds, and Plans (safety plans, check-ups, therapy prep,
 * habits and written exercises). Help for right now lives on Moments.
 * A tool opened from Plans, or any ?tool= link, opens full page in the hub.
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
  const [hubNav, setHubNav] = useState<HubNav | null>(null);
  // A tool link (?tool= or ?section=) shows the hub until that tool is closed.
  const [hubMode, setHubMode] = useState(() => params.has('tool') || params.has('section'));
  const wasOpen = useRef(false);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- entering hub mode is driven by the URL's ?tool= link
    if (params.has('tool') || params.has('section')) setHubMode(true);
  }, [params]);
  const handleActiveChange = useCallback((active: boolean) => {
    if (active) wasOpen.current = true;
    else if (wasOpen.current) { wasOpen.current = false; setHubMode(false); }
  }, []);

  const rawView = params.get('view');
  const view: View = rawView === 'sounds' ? 'sounds' : rawView === 'plans' ? 'plans' : 'skills';
  const skillSearch = params.get('skill') ?? '';
  const openSkillId = params.get('openSkill');

  const setView = (next: View) => {
    const updated = new URLSearchParams(params);
    if (next === 'skills') updated.delete('view');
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

  if (loading) return <div className="min-h-screen bg-background" aria-hidden />;
  if (!user) return null;

  return (
    <div className="flex min-h-screen flex-col bg-background pb-28 md:pb-0">
      <DesktopShell className="flex flex-col flex-1">
      <header className="border-b border-border/50 bg-background">
        <PageContainer as="div" size="wide" insetFromShell className="flex h-14 items-center gap-3">
          {hubNav && hubMode ? (
            <Button type="button" variant="ghost" size="icon" className="shrink-0" onClick={hubNav.back} aria-label={t('toolkitPage.backAriaLabel')}>
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            </Button>
          ) : (
            <SmartBackButton label="" size="icon" ariaLabel={t('toolkitPage.backAriaLabel')} className="shrink-0" />
          )}
          <p className="truncate text-sm text-muted-foreground">{hubNav && hubMode ? hubNav.title : t('toolkitPage.heading')}</p>
        </PageContainer>
      </header>

      <PageContainer as="main" id="main-content" size="wide" insetFromShell className="flex-1 py-6" role="main" aria-label={t('toolkitPage.mainAriaLabel')}>
        {!hubMode && (
          <>
            <div className="mb-5">
              <h1 className="font-display text-3xl leading-tight tracking-tight text-foreground sm:text-4xl">{t('toolkitPage.redesign.title', 'Your mental health toolkit')}</h1>
              <p className="mt-2 max-w-xl text-sm leading-6 text-muted-foreground">{t('toolkitPage.redesign.subtitleCalm', 'For calmer times: skills to practise, sounds, and plans. For help right now, open Moments.')}</p>
            </div>

            <div
              className="grid grid-cols-3 gap-1 rounded-3xl border border-border/60 bg-muted/50 p-1"
              role="tablist"
              aria-label={t('toolkitPage.sectionsAriaLabel')}
            >
              {([
                { id: 'skills' as View, icon: Repeat, label: 'Daily practice', hint: 'Build calm over time' },
                { id: 'sounds' as View, icon: Moon, label: 'Sounds', hint: 'Rain, sea and wind-downs' },
                { id: 'plans' as View, icon: ClipboardList, label: 'Plans', hint: 'Plans, check-ups and therapy prep' },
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
                    <span className="whitespace-nowrap">{tab.label}</span>
                    <span className="sr-only">{tab.hint}</span>
                  </button>
                );
              })}
            </div>

          </>
        )}

        {hubMode ? (
          <section aria-labelledby="toolkit-tool">
            <h2 id="toolkit-tool" className="sr-only">{t('toolkitPage.exercisesHeading')}</h2>
            <AllToolsHub onActiveChange={handleActiveChange} onNavChange={setHubNav} />
          </section>
        ) : view === 'sounds' ? (
          <section className="mt-5" aria-labelledby="toolkit-sounds">
            <h2 id="toolkit-sounds" className="sr-only">Sounds</h2>
            <SleepSounds />
          </section>
        ) : view === 'plans' ? (
          <section className="mt-6" aria-labelledby="toolkit-plans">
            <h2 id="toolkit-plans" className="sr-only">{t('toolkitPage.plansHeading', 'Plans')}</h2>
            <PlansPanel />
          </section>
        ) : (
          <section className="mt-6" aria-labelledby="toolkit-skills">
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
