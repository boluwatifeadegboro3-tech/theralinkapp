import { useEffect, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Repeat, Zap } from 'lucide-react';
import { SmartBackButton } from '@/components/navigation/SmartBackButton';
import { MobileBottomNav } from '@/components/MobileBottomNav';
import { NextStepFooter } from '@/components/layout/NextStepFooter';
import { AllToolsHub, TOOL_INDEX } from '@/components/tools/AllToolsHub';
import { SkillsPanel } from '@/components/toolkit/SkillsPanel';
import { NeedFinder } from '@/components/toolkit/NeedFinder';
import { useAuth } from '@/lib/auth';
import { usePageMeta } from '@/hooks/usePageMeta';

/**
 * One Toolkit. Exercises you open in a difficult moment and Skills you
 * practise repeatedly now live on the same page, clearly separated, with one
 * plain-language finder at the top.
 */
export default function Toolkit() {
  usePageMeta({
    title: 'Your toolkit | Theralink',
    description: 'Evidence-based exercises for difficult moments and skills you can practise again.',
  });
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const skillsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!loading && !user) navigate('/auth');
  }, [user, loading, navigate]);

  // Old /skill-library links land here asking for the skills half.
  useEffect(() => {
    if (params.get('view') !== 'practise') return;
    const next = new URLSearchParams(params);
    next.delete('view');
    setParams(next, { replace: true });
    window.setTimeout(() => skillsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 250);
  }, [params, setParams]);

  if (loading) return <div className="min-h-screen bg-background" aria-hidden />;
  if (!user) return null;

  return (
    <div className="flex min-h-screen flex-col bg-background pb-28 md:pb-0">
      <header className="sticky top-0 z-20 border-b border-border/50 bg-background/80 backdrop-blur">
        <div className="container mx-auto flex h-14 items-center gap-3 px-4">
          <SmartBackButton label="" size="icon" ariaLabel="Back" className="shrink-0" />
          <h1 className="font-display text-xl font-light tracking-tight text-foreground">Toolkit</h1>
        </div>
      </header>

      <main id="main-content" className="container mx-auto flex-1 px-4 py-5" role="main" aria-label="Toolkit">
        <p className="mb-5 max-w-xl text-sm leading-6 text-muted-foreground">
          Everything practical in one place: exercises to use in a hard moment, and skills you build up by repeating
          them.
        </p>

        <NeedFinder
          heading="Tell us what you're going through"
          placeholder="For example: I can't stop thinking about work"
          items={TOOL_INDEX}
          emptyText="Nothing matched those words yet. Try describing the feeling itself, like overwhelmed, angry or can't sleep."
          openLabel="Start"
          onOpen={(item) => navigate(`/toolkit?tool=${item.id}`)}
        />

        <section className="mt-8" aria-labelledby="toolkit-exercises">
          <div className="mb-3 flex items-start gap-3 border-b border-border pb-3">
            <Zap className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
            <div>
              <h2 id="toolkit-exercises" className="font-display text-2xl">Exercises</h2>
              <p className="text-sm text-muted-foreground">One-off exercises for a moment that is hard right now.</p>
            </div>
          </div>
          <AllToolsHub />
        </section>

        <section className="mt-10" aria-labelledby="toolkit-skills" ref={skillsRef}>
          <div className="mb-3 flex items-start gap-3 border-b border-border pb-3">
            <Repeat className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
            <div>
              <h2 id="toolkit-skills" className="font-display text-2xl">Skills</h2>
              <p className="text-sm text-muted-foreground">Things you practise more than once, so they get easier.</p>
            </div>
          </div>
          <SkillsPanel />
        </section>

        <NextStepFooter currentPage="skill" prefer={['check-in', 'journal', 'circle']} />
      </main>

      <MobileBottomNav />
    </div>
  );
}
