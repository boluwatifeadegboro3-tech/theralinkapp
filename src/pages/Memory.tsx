import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Sparkles, Trash2, Bookmark } from 'lucide-react';
import { SmartBackButton } from '@/components/navigation/SmartBackButton';
import { subDays } from 'date-fns';
import { format, formatDistanceToNow } from '@/lib/dateFormat';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { MobileBottomNav } from '@/components/MobileBottomNav';
import { DesktopShell } from '@/components/layout/DesktopShell';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { LIFE_EXPERIENCE_GROUPS, flattenItemIds } from '@/lib/lifeExperiences';
import { MemoryFactsPanel } from '@/components/memory/MemoryFactsPanel';

interface Reflection {
  id: string;
  created_at: string;
  reflection_text: string | null;
  mood_int: number | null;
  feeling_tags: string[] | null;
}

interface ThemeRow { theme: string; created_at: string }
interface CapturedMoment {
  id: string;
  text: string | null;
  kind: string | null;
  created_at: string;
}

export default function Memory() {
  const navigate = useNavigate();
  const { user, profile } = useAuth();
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [reflections, setReflections] = useState<Reflection[]>([]);
  const [themes, setThemes] = useState<ThemeRow[]>([]);
  const [narrative, setNarrative] = useState<string | null>(null);
  const [captured, setCaptured] = useState<CapturedMoment[]>([]);

  useEffect(() => {
    if (!user) return;
    (async () => {
      setLoading(true);
      const since = subDays(new Date(), 60).toISOString();
      const [rRes, tRes, nRes, cRes] = await Promise.all([
        (supabase as any)
          .from('check_ins')
          .select('id, created_at, reflection_text, mood_int, feeling_tags')
          .eq('user_id', user.id)
          .gte('created_at', since)
          .order('created_at', { ascending: false })
          .limit(60),
        (supabase as any)
          .from('check_in_themes')
          .select('theme, created_at')
          .eq('user_id', user.id)
          .gte('created_at', since)
          .order('created_at', { ascending: false }),
        (supabase as any)
          .from('user_memory_narratives')
          .select('narrative, generated_at')
          .eq('user_id', user.id)
          .maybeSingle(),
        (supabase as any)
          .from('captured_moments')
          .select('id, text, kind, created_at')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false })
          .limit(30),
      ]);
      setReflections(rRes.data || []);
      setThemes(tRes.data || []);
      setNarrative(nRes.data?.narrative || null);
      setCaptured(cRes.data || []);
      setLoading(false);
    })();
  }, [user]);

  const deleteCaptured = async (id: string) => {
    const prev = captured;
    setCaptured(captured.filter((c) => c.id !== id));
    const { error } = await (supabase as any).from('captured_moments').delete().eq('id', id);
    if (error) {
      setCaptured(prev);
      toast({ title: 'Could not delete', description: error.message, variant: 'destructive' });
    }
  };

  const labelByKey = useMemo(() => {
    const m: Record<string, string> = {};
    LIFE_EXPERIENCE_GROUPS.forEach((g) => g.items.forEach((i) => { m[i.id] = i.label; }));
    return m;
  }, []);

  const experienceLabels = useMemo(() => {
    const ids = flattenItemIds((profile as any)?.life_experiences);
    return ids.map((k) => labelByKey[k]).filter(Boolean);
  }, [profile, labelByKey]);

  const topThemes = useMemo(() => {
    const counts: Record<string, number> = {};
    themes.forEach((t) => { counts[t.theme] = (counts[t.theme] || 0) + 1; });
    return Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 8);
  }, [themes]);

  const longReflections = reflections.filter((r) => (r.reflection_text || '').trim().length >= 60).slice(0, 6);

  return (
    <div className="min-h-screen flex flex-col bg-background pb-28 md:pb-0">
      <DesktopShell>
      <header className="sticky top-0 z-20 bg-background/80 backdrop-blur border-b border-border/50">
        <div className="container mx-auto px-4 h-14 flex items-center gap-3">
          <SmartBackButton label="" size="icon" ariaLabel="Back" />

          <h1 className="font-display font-light text-xl tracking-tight text-foreground">
            Your <em className="text-gold not-italic italic font-light">memory</em>
          </h1>
        </div>
      </header>

      <main className="flex-1 container mx-auto px-4 py-5 max-w-2xl space-y-6">
        <p className="text-sm text-muted-foreground leading-relaxed">
          A quiet record of what you've been carrying. the themes you keep coming back to, the things you've written down, the shape of the last few weeks.
        </p>

        {/* What Thera remembers. facts panel with pin/forget controls */}
        <MemoryFactsPanel />


        {/* Narrative */}
        {narrative && (
          <section className="rounded-2xl p-5 border border-primary/20 bg-gradient-to-br from-primary/[0.04] to-primary/[0.02]">
            <div className="flex items-center gap-2 mb-2">
              <Sparkles className="h-4 w-4 text-primary" />
              <p className="eyebrow" style={{ color: 'hsl(var(--sage))' }}>Where you are</p>
            </div>
            <p className="text-sm text-foreground/90 leading-relaxed whitespace-pre-line">{narrative}</p>
          </section>
        )}

        {/* Things you captured. anchor target for CaptureFab toast */}
        <section id="captured" className="scroll-mt-20">
          <div className="flex items-center gap-2 mb-3">
            <Bookmark className="h-3.5 w-3.5 text-primary" />
            <p className="eyebrow" style={{ color: 'hsl(var(--sage))' }}>Things you captured</p>
          </div>
          {loading ? (
            <Skeleton className="h-24 w-full" />
          ) : captured.length === 0 ? (
            <p className="text-sm text-muted-foreground italic">
              Anything you tap "capture" on from the dashboard will land here. No pressure to write a lot.
            </p>
          ) : (
            <div className="space-y-2">
              {captured.map((c) => (
                <div
                  key={c.id}
                  className="group rounded-xl border border-card-border bg-card p-3.5 flex items-start gap-3"
                >
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-foreground/90 leading-relaxed whitespace-pre-wrap break-words">
                      {c.text || <em className="text-muted-foreground">(empty)</em>}
                    </p>
                    <p className="mt-1.5 text-[11px] text-muted-foreground">
                      {formatDistanceToNow(new Date(c.created_at), { addSuffix: true })}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => deleteCaptured(c.id)}
                    aria-label="Delete"
                    className="opacity-0 group-hover:opacity-100 transition-opacity text-muted-foreground hover:text-destructive p-1 -mr-1"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>


        {experienceLabels.length > 0 && (
          <section>
            <p className="eyebrow mb-3">What you're here for</p>
            <div className="flex flex-wrap gap-2">
              {experienceLabels.map((l) => (
                <Badge key={l} variant="secondary" className="text-xs px-3 py-1">{l}</Badge>
              ))}
            </div>
            <button onClick={() => navigate('/profile')} className="text-xs text-muted-foreground underline mt-3">
              Update
            </button>
          </section>
        )}

        {/* Recurring themes */}
        <section>
          <p className="eyebrow mb-3">Recurring themes</p>
          {loading ? <Skeleton className="h-20 w-full" /> : topThemes.length === 0 ? (
            <p className="text-sm text-muted-foreground italic">A few more check ins and patterns will start to appear here.</p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {topThemes.map(([theme, n]) => (
                <span key={theme} className="rounded-full bg-card border border-card-border px-3 py-1.5 text-xs text-foreground">
                  {theme} <span className="text-muted-foreground">×{n}</span>
                </span>
              ))}
            </div>
          )}
        </section>

        {/* Things you've written */}
        <section>
          <p className="eyebrow mb-3">Things you've written</p>
          {loading ? <Skeleton className="h-32 w-full" /> : longReflections.length === 0 ? (
            <p className="text-sm text-muted-foreground italic">Nothing here yet. Your written reflections will gather here as you check in.</p>
          ) : (
            <div className="space-y-3">
              {longReflections.map((r) => (
                <div key={r.id} className="rounded-xl border border-card-border bg-card p-4">
                  <p className="text-xs uppercase tracking-wider text-muted-foreground mb-1.5">
                    {format(new Date(r.created_at), 'MMM d')}
                  </p>
                  <p className="text-sm text-foreground/90 italic leading-relaxed">"{r.reflection_text}"</p>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>

      </DesktopShell>
      <MobileBottomNav />
    </div>
  );
}
