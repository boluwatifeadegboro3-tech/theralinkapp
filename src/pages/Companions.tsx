import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, BookOpen } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { MobileBottomNav } from '@/components/MobileBottomNav';
import { NextStepFooter } from '@/components/layout/NextStepFooter';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/integrations/supabase/client';
import { COMPANIONS, TRACK_META, type Companion } from '@/data/companions';
import { LIFE_EXPERIENCE_GROUPS, flattenItemIds } from '@/lib/lifeExperiences';
import { LensToggle, useLensToggle } from '@/components/common/LensToggle';

export default function Companions() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { isFocused } = useLensToggle();
  const [selected, setSelected] = useState<string[]>([]);

  useEffect(() => {
    if (!user) return;
    (async () => {
      const { data } = await (supabase as any)
        .from('profiles')
        .select('life_experiences')
        .eq('id', user.id)
        .maybeSingle();
      setSelected(flattenItemIds((data as any)?.life_experiences));
    })();
  }, [user]);

  const labelByKey = useMemo(() => {
    const m: Record<string, string> = {};
    LIFE_EXPERIENCE_GROUPS.forEach((g) => g.items.forEach((i) => { m[i.id] = i.label; }));
    return m;
  }, []);

  const { forYou, more } = useMemo(() => {
    const set = new Set(selected);
    const matches = (c: Companion) => c.category_tags.some((t) => set.has(t));
    return {
      forYou: COMPANIONS.filter(matches),
      more: COMPANIONS.filter((c) => !matches(c)),
    };
  }, [selected]);

  const Card = ({ c }: { c: Companion }) => {
    const matchedTag = c.category_tags.find((t) => selected.includes(t));
    return (
      <button
        onClick={() => navigate(`/companions/${c.id}`)}
        className="text-left rounded-2xl bg-card border-[1.5px] border-card-border p-4 transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md w-full"
      >
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
            <BookOpen className="h-4 w-4" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-display text-base text-foreground leading-snug">{c.title}</p>
            <p className="text-xs text-muted-foreground mt-1 leading-snug">{c.description}</p>
            <div className="flex items-center gap-1.5 mt-2 flex-wrap">
              <span className="text-[10px] uppercase tracking-wider text-muted-foreground/80">
                {c.sections.length} sections · {c.durationLabel}
              </span>
              <Badge variant="secondary" className="text-[10px] px-2 py-0 h-5">
                Part of: {TRACK_META[c.track_slug].name}
              </Badge>
              {matchedTag && labelByKey[matchedTag] && (
                <Badge variant="outline" className="text-[10px] px-2 py-0 h-5">
                  {labelByKey[matchedTag]}
                </Badge>
              )}
            </div>
          </div>
        </div>
      </button>
    );
  };

  return (
    <div className="min-h-screen flex flex-col bg-background pb-28 md:pb-0">
      <header className="sticky top-0 z-20 bg-background/80 backdrop-blur border-b border-border/50">
        <div className="container mx-auto px-4 h-14 flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={() => navigate('/dashboard')} aria-label="Back">
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <h1 className="font-display font-light text-xl tracking-tight text-foreground">
            Companions
          </h1>
        </div>
      </header>

      <main className="flex-1 container mx-auto px-4 py-5 max-w-2xl">
        <p className="text-base text-foreground/85 leading-snug mb-1">
          Guided support for difficult thoughts and feelings.
        </p>
        <div className="flex items-center justify-between gap-3 mb-4">
          <p className="text-sm text-muted-foreground leading-relaxed">
            Short guided reads to reach for between sessions — chosen around what you're carrying right now.
          </p>
          <LensToggle className="shrink-0" />
        </div>

        {isFocused && forYou.length > 0 && (
          <section className="mb-7">
            <p className="eyebrow mb-3">For you</p>
            <div className="grid gap-3">
              {forYou.map((c) => <Card key={c.id} c={c} />)}
            </div>
          </section>
        )}

        <section>
          <p className="eyebrow mb-3">{isFocused && forYou.length > 0 ? 'More to explore' : 'Library'}</p>
          <div className="grid gap-3">
            {(isFocused ? more : COMPANIONS).map((c) => <Card key={c.id} c={c} />)}
          </div>
        </section>

        {selected.length === 0 && (
          <p className="text-xs text-muted-foreground mt-6 text-center">
            <button onClick={() => navigate('/profile')} className="underline">Tell us what you're carrying</button>{' '}
            to see what's most for you.
          </p>
        )}

        <NextStepFooter currentPage="companion" prefer={['journal', 'check-in', 'skill', 'circle']} />
      </main>


      <MobileBottomNav />
    </div>
  );
}
