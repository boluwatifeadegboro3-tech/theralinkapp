import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Headphones, BookOpen, Play, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { MobileBottomNav } from '@/components/MobileBottomNav';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/integrations/supabase/client';
import { COMPANIONS, type Companion } from '@/data/companions';
import { LIFE_EXPERIENCE_GROUPS } from '@/lib/lifeExperiences';

const KIND_META: Record<Companion['kind'], { icon: any; label: string }> = {
  audio: { icon: Headphones, label: 'Listen' },
  video: { icon: Play, label: 'Watch' },
  read: { icon: BookOpen, label: 'Read' },
};

export default function Companions() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [selected, setSelected] = useState<string[]>([]);
  const [active, setActive] = useState<Companion | null>(null);
  const [filterKind, setFilterKind] = useState<Companion['kind'] | 'all'>('all');

  useEffect(() => {
    if (!user) return;
    (async () => {
      const { data } = await (supabase as any)
        .from('profiles')
        .select('life_experiences')
        .eq('user_id', user.id)
        .maybeSingle();
      const exp = (data as any)?.life_experiences;
      if (Array.isArray(exp)) setSelected(exp as string[]);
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
    const kindOk = (c: Companion) => filterKind === 'all' || c.kind === filterKind;
    const f = COMPANIONS.filter((c) => matches(c) && kindOk(c));
    const m = COMPANIONS.filter((c) => !matches(c) && kindOk(c));
    return { forYou: f, more: m };
  }, [selected, filterKind]);

  const Card = ({ c }: { c: Companion }) => {
    const Icon = KIND_META[c.kind].icon;
    const matchedTag = c.category_tags.find((t) => selected.includes(t));
    return (
      <button
        onClick={() => setActive(c)}
        className="text-left rounded-2xl bg-card border-[1.5px] border-card-border p-4 transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md w-full"
      >
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
            <Icon className="h-4 w-4" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-display text-base text-foreground leading-snug">{c.title}</p>
            <p className="text-xs text-muted-foreground mt-1 leading-snug">{c.description}</p>
            <div className="flex items-center gap-1.5 mt-2 flex-wrap">
              <span className="text-[10px] uppercase tracking-wider text-muted-foreground/80">
                {KIND_META[c.kind].label} · {c.durationLabel}
              </span>
              {matchedTag && labelByKey[matchedTag] && (
                <Badge variant="secondary" className="text-[10px] px-2 py-0 h-5">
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
        <p className="text-sm text-muted-foreground mb-5 leading-relaxed">
          Short pieces to reach for between sessions — chosen around what you're carrying right now.
        </p>

        <div className="flex items-center gap-2 mb-5 overflow-x-auto pb-1">
          {(['all', 'audio', 'video', 'read'] as const).map((k) => (
            <button
              key={k}
              onClick={() => setFilterKind(k)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors whitespace-nowrap ${
                filterKind === k
                  ? 'bg-primary text-primary-foreground border-primary'
                  : 'bg-card text-muted-foreground border-card-border hover:border-primary/40'
              }`}
            >
              {k === 'all' ? 'All' : k.charAt(0).toUpperCase() + k.slice(1)}
            </button>
          ))}
        </div>

        {forYou.length > 0 && (
          <section className="mb-7">
            <p className="eyebrow mb-3">For you</p>
            <div className="grid gap-3">
              {forYou.map((c) => <Card key={c.id} c={c} />)}
            </div>
          </section>
        )}

        <section>
          <p className="eyebrow mb-3">{forYou.length > 0 ? 'More to explore' : 'Library'}</p>
          <div className="grid gap-3">
            {more.map((c) => <Card key={c.id} c={c} />)}
          </div>
        </section>

        {selected.length === 0 && (
          <p className="text-xs text-muted-foreground mt-6 text-center">
            <button onClick={() => navigate('/profile')} className="underline">Tell us what you're carrying</button>{' '}
            to see what's most for you.
          </p>
        )}
      </main>

      <Dialog open={!!active} onOpenChange={(o) => !o && setActive(null)}>
        <DialogContent className="max-w-lg">
          {active && (
            <>
              <DialogHeader>
                <DialogTitle className="font-display text-xl font-light leading-snug">
                  {active.title}
                </DialogTitle>
              </DialogHeader>
              <div className="space-y-3">
                <p className="text-xs uppercase tracking-wider text-muted-foreground">
                  {KIND_META[active.kind].label} · {active.durationLabel}
                </p>
                {active.kind === 'read' && active.body && (
                  <div className="text-sm text-foreground/90 leading-relaxed whitespace-pre-line font-sans">
                    {active.body}
                  </div>
                )}
                {active.kind !== 'read' && (
                  <div className="rounded-xl bg-muted/50 p-6 text-center text-sm text-muted-foreground">
                    {active.kind === 'audio' ? 'Audio companion coming soon. For now, find a quiet spot — close your eyes for one slow breath, then read the title back to yourself like a kindness.' : 'Video coming soon.'}
                  </div>
                )}
                <p className="text-xs text-muted-foreground italic pt-2 border-t border-border/40">
                  {active.description}
                </p>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      <MobileBottomNav />
    </div>
  );
}
