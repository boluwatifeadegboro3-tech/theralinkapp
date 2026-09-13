import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bookmark, Compass, Search, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

type Kind = 'Try now' | 'Practise' | 'Read and learn';
type Recommendation = { id: string; kind: Kind; title: string; purpose: string; time: string; route: string; terms: string[] };

const OPTIONS: Recommendation[] = [
  { id: 'ground', kind: 'Try now', title: 'Ground in the room', purpose: 'Settle overwhelm, panic, or feeling far away.', time: '2 min', route: '/moments/ground', terms: ['anxious', 'panic', 'overwhelm', 'far away', 'unsafe', 'trauma'] },
  { id: 'breathe', kind: 'Try now', title: 'Slow the body down', purpose: 'Ease physical stress and create a little space.', time: '2 min', route: '/emergency-calm?start=breathing', terms: ['stress', 'tense', 'heart', 'panic', 'angry', 'overwhelm'] },
  { id: 'worry-tree', kind: 'Practise', title: 'Sort out the worry', purpose: 'Separate what can be acted on from what cannot.', time: '3 min', route: '/tools?tool=worry-tree', terms: ['worry', 'overthink', 'thought', 'uncertain', 'decision'] },
  { id: 'boundary', kind: 'Practise', title: 'Prepare a boundary', purpose: 'Find clear words for a difficult relationship moment.', time: '5 min', route: '/tools?tool=boundary-builder', terms: ['relationship', 'boundary', 'partner', 'family', 'work', 'conflict'] },
  { id: 'energy', kind: 'Practise', title: 'Understand what drains you', purpose: 'Notice where your energy is going and what restores it.', time: '5 min', route: '/tools?tool=energy-audit', terms: ['tired', 'burnout', 'drained', 'energy', 'work', 'sleep'] },
  { id: 'skills', kind: 'Practise', title: 'Build a repeatable skill', purpose: 'Choose a short skill you can use again.', time: '3–10 min', route: '/skill-library?explore=1', terms: ['practice', 'skill', 'cope', 'regulate', 'confidence'] },
  { id: 'grief', kind: 'Read and learn', title: 'Make room for grief', purpose: 'A gentle guided space for loss without trying to fix it.', time: '5 min', route: '/moments/grief', terms: ['grief', 'loss', 'miss', 'bereavement'] },
  { id: 'programs', kind: 'Read and learn', title: 'Explore a guided programme', purpose: 'Follow a longer path when you want more structure.', time: 'At your pace', route: '/tracks', terms: ['learn', 'understand', 'longer', 'program', 'anxiety', 'low mood'] },
];

const COMMON_NEEDS = ['Overthinking', 'Feeling overwhelmed', 'Low energy', 'Relationship stress'];

export function ToolkitFinder({ onExplore }: { onExplore?: () => void }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [mode, setMode] = useState<'choose' | 'find' | 'results' | 'explore'>('choose');
  const [need, setNeed] = useState('');
  const [saved, setSaved] = useState<string[]>([]);

  const recommendations = useMemo(() => {
    const words = need.toLowerCase();
    const ranked = OPTIONS.map((item) => ({ item, score: item.terms.filter((term) => words.includes(term)).length }))
      .sort((a, b) => b.score - a.score);
    return ranked.filter((item, index) => item.score > 0 || index < 3).slice(0, 5).map(({ item }) => item);
  }, [need]);

  const save = async (item: Recommendation) => {
    if (!user) return;
    const cleanNeed = need.trim().slice(0, 300);
    const { error } = await supabase.from('user_tool_entries').insert({
      user_id: user.id,
      tool_type: 'saved_recommendation',
      entry_data: { item_id: item.id, title: item.title, purpose: item.purpose, route: item.route, kind: item.kind, need: cleanNeed, source: 'toolkit_finder' },
    });
    if (error) {
      toast({ title: 'Could not save this yet', variant: 'destructive' });
      return;
    }
    setSaved((current) => [...current, item.id]);
    toast({ title: 'Saved for later', description: cleanNeed ? 'Theralink will also remember what you were looking for.' : undefined });
  };

  if (mode === 'choose') return (
    <section className="mb-7 border-b border-border pb-7" aria-labelledby="toolkit-start">
      <p className="text-xs font-medium text-primary">Start where you are</p>
      <h2 id="toolkit-start" className="mt-1 font-display text-2xl">What would be useful right now?</h2>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <Button variant="outline" className="h-auto justify-start gap-3 p-4 text-left" onClick={() => setMode('find')}><Sparkles className="h-5 w-5 text-primary" /><span><strong className="block">Help me find something</strong><span className="text-xs font-normal text-muted-foreground">Describe what is happening</span></span></Button>
        <Button variant="outline" className="h-auto justify-start gap-3 p-4 text-left" onClick={() => { setMode('explore'); onExplore?.(); }}><Compass className="h-5 w-5 text-primary" /><span><strong className="block">Explore everything</strong><span className="text-xs font-normal text-muted-foreground">Browse without answering</span></span></Button>
      </div>
    </section>
  );

  if (mode === 'explore') return null;

  return (
    <section className="mb-7 border-b border-border pb-7" aria-labelledby="toolkit-find">
      <div className="flex items-center justify-between gap-3"><h2 id="toolkit-find" className="font-display text-2xl">Tell us what you need</h2><Button variant="ghost" size="sm" onClick={() => { setNeed(''); setMode('choose'); }}>Close</Button></div>
      <div className="relative mt-4"><Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" /><Input value={need} onChange={(event) => setNeed(event.target.value)} placeholder="For example: I can't stop thinking about work" className="pl-9" maxLength={300} /></div>
      <div className="mt-3 flex flex-wrap gap-2">{COMMON_NEEDS.map((item) => <Button key={item} size="sm" variant="outline" onClick={() => setNeed(item)}>{item}</Button>)}</div>
      <Button className="mt-4" disabled={!need.trim()} onClick={() => setMode('results')}>Find the right support</Button>
      {mode === 'results' && <div className="mt-6 space-y-5">{(['Try now', 'Practise', 'Read and learn'] as Kind[]).map((kind) => { const items = recommendations.filter((item) => item.kind === kind); if (!items.length) return null; return <div key={kind}><p className="mb-2 text-xs font-semibold uppercase text-muted-foreground">{kind}</p><div className="space-y-2">{items.map((item) => <article key={item.id} className="flex items-start gap-3 rounded-lg border border-border bg-card p-4"><button type="button" className="min-w-0 flex-1 text-left" onClick={() => navigate(item.route)}><p className="font-medium">{item.title}</p><p className="mt-1 text-sm text-muted-foreground">{item.purpose}</p><p className="mt-2 text-xs text-primary">{item.time} · Open</p></button><Button variant="ghost" size="icon" aria-label={`Save ${item.title}`} disabled={saved.includes(item.id)} onClick={() => void save(item)}><Bookmark className={`h-4 w-4 ${saved.includes(item.id) ? 'fill-current' : ''}`} /></Button></article>)}</div></div>; })}</div>}
    </section>
  );
}