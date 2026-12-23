import { usePageMeta } from '@/hooks/usePageMeta';
import { PAGE_META } from '@/config/pageMeta';
import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Trash2, Bookmark, Unlink2, X, Pencil, Check } from 'lucide-react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Textarea } from '@/components/ui/textarea';
import { TheralinkMark } from '@/components/TheralinkMark';
import { PhotoHeader } from '@/components/layout/PhotoHeader';
import HERO from '@/assets/moments/not-enough.webp';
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
import { flattenItemIds, focusAreaLabel, isKnownExperienceId } from '@/lib/lifeExperiences';
import { useMemoryFacts, type MemoryFact } from '@/hooks/useMemoryFacts';
import { LoadFailed } from '@/components/common/LoadFailed';
import { useLoadAttempt } from '@/hooks/useLoadAttempt';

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
  usePageMeta(PAGE_META.memory);
  const { t } = useTranslation('dashboard');
  const navigate = useNavigate();
  const { user, profile } = useAuth();
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const { failed: loadFailed, setFailed: setLoadFailed, attempt, retry } = useLoadAttempt();
  const [reflections, setReflections] = useState<Reflection[]>([]);
  const [themes, setThemes] = useState<ThemeRow[]>([]);
  const [narrative, setNarrative] = useState<string | null>(null);
  const [captured, setCaptured] = useState<CapturedMoment[]>([]);
  const { facts, loading: factsLoading, loadFailed: factsFailed, refresh: reloadFacts, forget, pin, unlink, updateDetail } = useMemoryFacts();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editText, setEditText] = useState('');
  const [forgetTarget, setForgetTarget] = useState<MemoryFact | null>(null);

  const startEdit = (f: MemoryFact) => { setEditingId(f.id); setEditText(f.detail ?? f.subject ?? ''); };
  const saveEdit = async () => {
    if (!editingId || !editText.trim()) return;
    // Keep the new wording open if it did not save.
    if (await updateDetail(editingId, editText.trim())) setEditingId(null);
  };
  const confirmForget = async () => {
    if (!forgetTarget) return;
    await forget(forgetTarget.id);
    setForgetTarget(null);
  };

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
      const failed = !!(rRes.error || tRes.error || cRes.error);
      setLoadFailed(failed);
      if (failed) { setLoading(false); return; }
      setReflections(rRes.data || []);
      setThemes(tRes.data || []);
      setNarrative(nRes.data?.narrative || null);
      setCaptured(cRes.data || []);
      setLoading(false);
    })();
  }, [user, attempt, setLoadFailed]);

  const deleteCaptured = async (id: string) => {
    const prev = captured;
    setCaptured(captured.filter((c) => c.id !== id));
    const { error } = await (supabase as any).from('captured_moments').delete().eq('id', id);
    if (error) {
      setCaptured(prev);
      toast({ title: t('memoryPage.couldNotDelete'), description: error.message, variant: 'destructive' });
    }
  };

  const experienceLabels = useMemo(() => {
    const ids = flattenItemIds((profile as any)?.life_experiences);
    return ids.filter(isKnownExperienceId).map((id) => focusAreaLabel(t, id));
  }, [profile, t]);

  const topThemes = useMemo(() => {
    const counts: Record<string, number> = {};
    themes.forEach((t) => { counts[t.theme] = (counts[t.theme] || 0) + 1; });
    return Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 8);
  }, [themes]);

  // Groups a chain of linked facts (situation_id shared by every descendant,
  // the root carrying it implicitly as its own id) into chronological
  // threads, so a multi-stage situation ("scared to tell Dad" -> "tried but
  // chickened out" -> "finally told him") reads as one arc instead of
  // scattered, unrelated rows.
  const situations = useMemo(() => {
    const byId = new Map(facts.map((f) => [f.id, f]));
    const groups = new Map<string, MemoryFact[]>();
    for (const f of facts) {
      if (!f.situation_id) continue;
      const arr = groups.get(f.situation_id) ?? [];
      arr.push(f);
      groups.set(f.situation_id, arr);
    }
    return [...groups.entries()]
      .map(([rootId, members]) => {
        const root = byId.get(rootId);
        const all = root ? [root, ...members] : members;
        return all.sort((a, b) => a.last_seen_at.localeCompare(b.last_seen_at));
      })
      .filter((group) => group.length >= 2);
  }, [facts]);

  const longReflections = reflections.filter((r) => (r.reflection_text || '').trim().length >= 60).slice(0, 6);

  // Everything situations (above) didn't already group — the standalone
  // facts, shown so pin/forget have somewhere to act on every remembered
  // thing, not just multi-stage chains. Pinned ones surface first.
  const standaloneFacts = useMemo(() => {
    const grouped = new Set(situations.flat().map((f) => f.id));
    return facts
      .filter((f) => !grouped.has(f.id))
      .slice()
      .sort((a, b) => Number(b.user_pinned) - Number(a.user_pinned));
  }, [facts, situations]);

  return (
    <div className="min-h-screen flex flex-col bg-background pb-28 md:pb-0">
      <DesktopShell>
      <main className="flex-1 container mx-auto px-4 py-5 max-w-2xl space-y-7">
        <PhotoHeader
          image={HERO}
          title={t('memoryPage.titlePlain', 'Your memory')}
          subtitle={t('memoryPage.subtitlePlain', 'What Theralink remembers about you.')}
          back={{ label: t('memoryPage.backAriaLabel') }}
        />

        {/* Narrative */}
        {narrative && (
          <section className="rounded-2xl p-5 border border-primary/20 bg-gradient-to-br from-primary/[0.04] to-primary/[0.02]">
            <div className="flex items-center gap-2 mb-2">
              <TheralinkMark className="h-4 w-4 text-primary" />
              <h2 className="font-display text-lg text-foreground">{t('memoryPage.whereYouAre')}</h2>
            </div>
            <p className="text-sm text-foreground/90 leading-relaxed whitespace-pre-line">{narrative}</p>
          </section>
        )}

        {(loadFailed || factsFailed) && <LoadFailed onRetry={() => { if (loadFailed) retry(); if (factsFailed) void reloadFacts(); }} />}

        {/* Things you captured. anchor target for CaptureFab toast */}
        <section id="captured" className="scroll-mt-20">
          <SectionTitle>{t('memoryPage.thingsCaptured')}</SectionTitle>
          {loading ? (
            <Skeleton className="h-24 w-full" />
          ) : captured.length === 0 ? (
            loadFailed ? null : <p className="text-sm text-muted-foreground">
              {t('memoryPage.captureEmpty')}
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
                      {c.text || <em className="text-muted-foreground">{t('memoryPage.empty')}</em>}
                    </p>
                    <p className="mt-1.5 text-[11px] text-muted-foreground">
                      {formatDistanceToNow(new Date(c.created_at), { addSuffix: true })}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => deleteCaptured(c.id)}
                    aria-label={t('memoryPage.deleteAriaLabel')}
                    className="md:opacity-0 md:group-hover:opacity-100 transition-opacity text-muted-foreground hover:text-destructive p-1 -mr-1"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>


        {situations.length > 0 && (
          <section>
            <SectionTitle>{t('memoryPage.situations.heading')}</SectionTitle>
            <div className="space-y-3">
              {situations.map((group) => (
                <div key={group[0].id} className="rounded-xl border border-card-border bg-card p-4 space-y-2">
                  {group.map((f, i) => (
                    <div key={f.id} className="group flex items-start gap-2">
                      <span className="w-14 shrink-0 pt-0.5 text-[11px] uppercase tracking-wide text-muted-foreground">
                        {format(new Date(f.last_seen_at), 'MMM d')}
                      </span>
                      <p className="flex-1 min-w-0 text-sm text-foreground/90 leading-relaxed">
                        {f.detail}
                      </p>
                      {i > 0 && (
                        <button
                          type="button"
                          onClick={() => unlink(f.id)}
                          aria-label={t('memoryPage.situations.notRelated')}
                          className="md:opacity-0 md:group-hover:opacity-100 transition-opacity text-muted-foreground hover:text-destructive p-1 -mr-1 shrink-0"
                        >
                          <Unlink2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </section>
        )}

        <section>
          <SectionTitle>{t('memoryPage.facts.heading')}</SectionTitle>
          {factsLoading ? (
            <Skeleton className="h-24 w-full" />
          ) : standaloneFacts.length === 0 ? (
            factsFailed ? null : <p className="text-sm text-muted-foreground">{t('memoryPage.facts.empty')}</p>
          ) : (
            <div className="space-y-2">
              {standaloneFacts.map((f) => (
                <div key={f.id} className="group rounded-xl border border-card-border bg-card p-3.5 flex items-start gap-3">
                  <div className="min-w-0 flex-1">
                    <p className="text-[11px] uppercase tracking-wide text-muted-foreground">
                      {f.kind} · {formatDistanceToNow(new Date(f.last_seen_at), { addSuffix: true })}
                    </p>
                    {editingId === f.id ? (
                      <div className="mt-1.5 space-y-2">
                        <Textarea
                          autoFocus
                          value={editText}
                          onChange={(e) => setEditText(e.target.value)}
                          rows={2}
                          className="text-sm resize-none"
                        />
                        <div className="flex gap-2">
                          <Button size="sm" className="h-7 gap-1 text-xs" disabled={!editText.trim()} onClick={saveEdit}>
                            <Check className="h-3 w-3" /> {t('memoryPage.facts.saveEdit')}
                          </Button>
                          <Button size="sm" variant="ghost" className="h-7 text-xs" onClick={() => setEditingId(null)}>
                            {t('memoryPage.facts.cancelEdit')}
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <p className="mt-1 text-sm text-foreground/90 leading-relaxed">{f.detail || f.subject}</p>
                    )}
                  </div>
                  {editingId !== f.id && (
                    <div className="flex shrink-0 items-center gap-1">
                      <button
                        type="button"
                        onClick={() => pin(f.id, !f.user_pinned)}
                        aria-label={f.user_pinned ? t('memoryPage.facts.unpinAriaLabel') : t('memoryPage.facts.pinAriaLabel')}
                        className={`p-1 transition-opacity ${
                          f.user_pinned ? 'text-primary' : 'text-muted-foreground hover:text-primary md:opacity-0 md:group-hover:opacity-100'
                        }`}
                      >
                        <Bookmark className={`h-3.5 w-3.5 ${f.user_pinned ? 'fill-current' : ''}`} aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => startEdit(f)}
                        aria-label={t('memoryPage.facts.editAriaLabel')}
                        className="p-1 text-muted-foreground transition-opacity hover:text-foreground md:opacity-0 md:group-hover:opacity-100"
                      >
                        <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setForgetTarget(f)}
                        aria-label={t('memoryPage.facts.forgetAriaLabel')}
                        className="p-1 text-muted-foreground transition-opacity hover:text-destructive md:opacity-0 md:group-hover:opacity-100"
                      >
                        <X className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>

        {experienceLabels.length > 0 && (
          <section>
            <SectionTitle>{t('memoryPage.whatYoureHereFor')}</SectionTitle>
            <div className="flex flex-wrap gap-2">
              {experienceLabels.map((l) => (
                <Badge key={l} variant="secondary" className="text-xs px-3 py-1">{l}</Badge>
              ))}
            </div>
            <button onClick={() => navigate('/profile')} className="text-xs text-muted-foreground underline mt-3">
              {t('memoryPage.editPlain', 'Edit')}
            </button>
          </section>
        )}

        {/* Recurring themes */}
        <section>
          <SectionTitle>{t('memoryPage.recurringThemes')}</SectionTitle>
          {loading ? <Skeleton className="h-20 w-full" /> : topThemes.length === 0 ? (
            loadFailed ? null : <p className="text-sm text-muted-foreground">{t('memoryPage.themesEmpty')}</p>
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
          <SectionTitle>{t('memoryPage.thingsWritten')}</SectionTitle>
          {loading ? <Skeleton className="h-32 w-full" /> : longReflections.length === 0 ? (
            loadFailed ? null : <p className="text-sm text-muted-foreground">{t('memoryPage.writtenEmpty')}</p>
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

      <AlertDialog open={!!forgetTarget} onOpenChange={(open) => !open && setForgetTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t('memoryPage.facts.forgetConfirmTitle')}</AlertDialogTitle>
            <AlertDialogDescription>{t('memoryPage.facts.forgetConfirmBody')}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t('memoryPage.facts.cancelEdit')}</AlertDialogCancel>
            <AlertDialogAction onClick={confirmForget}>{t('memoryPage.facts.forgetAriaLabel')}</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      </DesktopShell>
      <MobileBottomNav />
    </div>
  );
}

function SectionTitle({ children }: { children: ReactNode }) {
  return <h2 className="mb-3 font-display text-lg text-foreground">{children}</h2>;
}
