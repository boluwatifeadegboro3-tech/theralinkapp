import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Repeat, Zap } from 'lucide-react';
import { SmartBackButton } from '@/components/navigation/SmartBackButton';
import { MobileBottomNav } from '@/components/MobileBottomNav';
import { NextStepFooter } from '@/components/layout/NextStepFooter';
import { AllToolsHub } from '@/components/tools/AllToolsHub';
import { SkillsPanel } from '@/components/toolkit/SkillsPanel';
import { ToolkitFinder } from '@/components/toolkit/ToolkitFinder';
import { useAuth } from '@/lib/auth';
import { usePageMeta } from '@/hooks/usePageMeta';

type Tab = 'now' | 'practise';

/**
 * One Toolkit. Tools and skills used to live on two separate pages, which
 * left people guessing which one they needed. They are now two clearly
 * named halves of the same section: something to use right now, and
 * something to practise again.
 */
export default function Toolkit() {
  usePageMeta({
    title: 'Your toolkit | Theralink',
    description: 'Short tools for difficult moments and repeatable skills you can build up over time.',
  });
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const [tab, setTab] = useState<Tab>(params.get('view') === 'practise' ? 'practise' : 'now');

  useEffect(() => {
    if (!loading && !user) navigate('/auth');
  }, [user, loading, navigate]);

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, []);

  const select = (next: Tab) => {
    setTab(next);
    const updated = new URLSearchParams(params);
    updated.set('view', next);
    setParams(updated, { replace: true });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (loading) return <div className="min-h-screen bg-background" aria-hidden />;
  if (!user) return null;

  return (
    <div className="flex min-h-screen flex-col bg-background pb-28 md:pb-0">
      <header className="sticky top-0 z-20 border-b border-border/50 bg-background/80 backdrop-blur">
        <div className="container mx-auto flex h-14 items-center gap-3 px-4">
          <SmartBackButton label="" size="icon" ariaLabel="Back" className="shrink-0" />
          <h1 className="font-display text-xl font-light tracking-tight text-foreground">Your toolkit</h1>
        </div>
      </header>

      <main id="main-content" className="container mx-auto flex-1 px-4 py-5" role="main" aria-label="Your toolkit">
        <p className="mb-6 max-w-xl text-sm leading-6 text-muted-foreground">
          Everything practical in one place. Use something now when a moment is hard, or practise a skill you want to
          get steadier with.
        </p>

        <ToolkitFinder />

        <div className="mb-6 grid gap-3 sm:grid-cols-2" role="tablist" aria-label="Toolkit sections">
          {([
            { id: 'now' as const, icon: Zap, title: 'Use now', copy: 'Short exercises for a difficult moment' },
            { id: 'practise' as const, icon: Repeat, title: 'Practise again', copy: 'Skills you build up over time' },
          ]).map(({ id, icon: Icon, title, copy }) => {
            const active = tab === id;
            return (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => select(id)}
                className={`flex items-start gap-3 rounded-lg border p-4 text-left transition-colors ${
                  active ? 'border-primary bg-primary/5' : 'border-border bg-card hover:border-primary/40'
                }`}
              >
                <Icon className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
                <span>
                  <strong className="block text-sm font-semibold">{title}</strong>
                  <span className="text-xs text-muted-foreground">{copy}</span>
                </span>
              </button>
            );
          })}
        </div>

        {tab === 'now' ? <AllToolsHub /> : <SkillsPanel />}

        <NextStepFooter currentPage="skill" prefer={['check-in', 'journal', 'circle']} />
      </main>

      <MobileBottomNav />
    </div>
  );
}
