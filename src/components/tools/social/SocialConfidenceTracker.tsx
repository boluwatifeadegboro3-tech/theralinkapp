import { notifySaved } from '@/lib/notifySaved';
import { useState, useEffect } from 'react';
import { Users, Plus, CheckCircle2, XCircle, Clock, Trash2, ChevronDown, ChevronUp } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Slider } from '@/components/ui/slider';
import { supabase } from '@/integrations/supabase/client';
import { saveToolEntry } from '@/lib/toolEntry';
import { useAuth } from '@/lib/auth';
import { toast } from '@/hooks/use-toast';
import { format } from '@/lib/dateFormat';
import { useTranslation } from 'react-i18next';
import { triggerIntelligenceUpdate } from '@/lib/intelligence';
import { ToolHowToCard } from '@/components/tools/ToolHowToCard';
import { SaveAsMomentButton } from '@/components/tools/SaveAsMomentButton';
import { notifyChangeFailed } from '@/lib/notifyChangeFailed';

type Outcome = 'done' | 'avoided' | 'partial';

interface Challenge {
  id: string;
  description: string;
  difficulty: number;
  outcome: Outcome | null;
  reflection: string;
  created_at: string;
}

interface EntryData {
  challenges?: Challenge[];
  [key: string]: unknown;
}

const outcomeIcons: Record<Outcome, React.ComponentType<{ className?: string }>> = {
  done: CheckCircle2,
  partial: Clock,
  avoided: XCircle,
};

const outcomeColors: Record<Outcome, string> = {
  done: 'text-green-600 bg-green-50 border-green-200',
  partial: 'text-yellow-600 bg-yellow-50 border-yellow-200',
  avoided: 'text-muted-foreground bg-muted border-border',
};

export function SocialConfidenceTracker() {
  const { t } = useTranslation('tools');
  const { user } = useAuth();
  const [challenges, setChallenges] = useState<Challenge[]>([]);
  const [loading, setLoading] = useState(true);
  const [addingNew, setAddingNew] = useState(false);
  const [newDesc, setNewDesc] = useState('');
  const [newDifficulty, setNewDifficulty] = useState(5);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const fetchChallenges = async (userId: string) => {
    const { data } = await supabase
      .from('user_tool_entries')
      .select('id, entry_data, created_at')
      .eq('user_id', userId)
      .eq('tool_type', 'social_confidence')
      .order('created_at', { ascending: false })
      .limit(20);
    // Plans from the newer exercise share this type; shown here, a tap would erase their words.
    return (data || []).filter(row => typeof (row.entry_data as EntryData)?.description === 'string').map(row => {
      const d = row.entry_data as EntryData;
      return {
        id: row.id,
        description: (d?.description as string) || '',
        difficulty: (d?.difficulty as number) || 5,
        outcome: (d?.outcome as Outcome | null) || null,
        reflection: (d?.reflection as string) || '',
        created_at: row.created_at,
      };
    });
  };

  useEffect(() => {
    if (!user) return;
    const load = async () => {
      setLoading(true);
      setChallenges(await fetchChallenges(user.id));
      setLoading(false);
    };
    load();
  }, [user]);

  const addChallenge = async () => {
    if (!newDesc.trim() || !user) return;
    setSaving(true);
    const { error } = await saveToolEntry({
      userId: user.id,
      toolType: 'social_confidence',
      entryData: { description: newDesc.trim(), difficulty: newDifficulty, outcome: null, reflection: '' },
    });
    if (!error) {
      setChallenges(await fetchChallenges(user.id));
      setNewDesc('');
      setNewDifficulty(5);
      setAddingNew(false);
      triggerIntelligenceUpdate();
      notifySaved(t('socialConfidence.toastAddedTitle'));
    } else {
      toast({ title: t('socialConfidence.toastAddFailedTitle'), variant: 'destructive' });
    }
    setSaving(false);
  };

  const updateChallenge = async (id: string, patch: Partial<Challenge>) => {
    if (!user) return;
    const existing = challenges.find(c => c.id === id);
    if (!existing) return;
    const updated = { ...existing, ...patch };
    const justResolved = !existing.outcome && !!patch.outcome;
    const { error } = await supabase
      .from('user_tool_entries')
      .update({
        entry_data: {
          description: updated.description,
          difficulty: updated.difficulty,
          outcome: updated.outcome,
          reflection: updated.reflection,
        },
        ...(justResolved ? { completed_at: new Date().toISOString() } : {}),
      })
      .eq('id', id);
    if (error) { notifyChangeFailed(); return; }
    if (patch.outcome) triggerIntelligenceUpdate();
    if (patch.reflection?.trim() && updated.outcome) {
      const text = `${updated.description} — ${outcomeLabels[updated.outcome]}: ${patch.reflection.trim()}`;
      import('@/lib/memory').then(({ rememberFromText }) => rememberFromText({ text, source_type: 'tool_entry' }));
    }
    setChallenges(prev => prev.map(c => c.id === id ? { ...c, ...patch } : c));
  };

  const deleteChallenge = async (id: string) => {
    const { error } = await supabase.from('user_tool_entries').delete().eq('id', id);
    if (error) { notifyChangeFailed(); return; }
    setChallenges(prev => prev.filter(c => c.id !== id));
    toast({ title: t('socialConfidence.toastRemovedTitle') });
  };

  const doneCount = challenges.filter(c => c.outcome === 'done').length;
  const exampleChallenges = t('socialConfidence.exampleChallenges', { returnObjects: true }) as string[];
  const outcomeLabels: Record<Outcome, string> = {
    done: t('socialConfidence.outcomeDone'),
    partial: t('socialConfidence.outcomePartial'),
    avoided: t('socialConfidence.outcomeAvoided'),
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-base flex items-center gap-2">
            <Users className="h-5 w-5 text-primary" />
            {t('socialConfidence.title')}
          </CardTitle>
          {challenges.length > 0 && (
            <Badge variant="secondary">{t('socialConfidence.doneRatio', { done: doneCount, total: challenges.length })}</Badge>
          )}
        </div>
        <p className="text-sm text-muted-foreground mt-1">
          {t('socialConfidence.description')}
        </p>
      </CardHeader>
      <CardContent className="space-y-4">
        <ToolHowToCard foldSummary howTo={{
          summary: t('socialConfidence.howToSummary', 'Set small social challenges, track your attempts, and build confidence step by step — the goal is practice, not perfection.'),
          steps: t('socialConfidence.howToSteps', { returnObjects: true, defaultValue: [
            'Add a small social challenge — pick an example or write your own.',
            'Rate how difficult it feels before you attempt it.',
            'After trying, log whether you did it, did it partially, or avoided it, and why.',
            'Start with easier challenges and work up to harder ones as your confidence builds.',
          ] }) as string[],
        }} />
        {/* Add new */}
        {addingNew ? (
          <div className="border border-border rounded-lg p-4 space-y-3 bg-muted/30">
            <Input
              placeholder={t('socialConfidence.challengePlaceholder')}
              value={newDesc}
              onChange={e => setNewDesc(e.target.value)}
              autoFocus
            />
            <div className="space-y-1">
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>{t('socialConfidence.difficultyLabel', { value: newDifficulty })}</span>
                <span>{newDifficulty <= 3 ? t('socialConfidence.difficultyLow') : newDifficulty <= 6 ? t('socialConfidence.difficultyMedium') : t('socialConfidence.difficultyHigh')}</span>
              </div>
              <Slider value={[newDifficulty]} onValueChange={([v]) => setNewDifficulty(v)} min={1} max={10} step={1} className="py-1" aria-label={t('socialConfidence.difficultyLabel', { value: newDifficulty })} />
            </div>
            <div className="flex gap-2">
              <Button size="sm" onClick={addChallenge} disabled={saving || !newDesc.trim()} className="flex-1">
                {saving ? t('socialConfidence.saving') : t('socialConfidence.addChallenge')}
              </Button>
              <Button size="sm" variant="outline" onClick={() => setAddingNew(false)}>{t('common.back', 'Back')}</Button>
            </div>
            {/* Example prompts */}
            <div className="pt-1">
              <p className="text-xs text-muted-foreground mb-1.5">{t('socialConfidence.orPickExample')}</p>
              <div className="flex flex-wrap gap-1.5">
                {exampleChallenges.map(ex => (
                  <button
                    key={ex}
                    onClick={() => setNewDesc(ex)}
                    className="text-xs px-2 py-1 rounded border border-border hover:border-primary/50 hover:bg-accent/50 text-muted-foreground transition-colors"
                  >
                    {ex}
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <Button variant="outline" onClick={() => setAddingNew(true)} className="w-full gap-2">
            <Plus className="h-4 w-4" /> {t('socialConfidence.addChallenge')}
          </Button>
        )}

        {/* Challenge list */}
        {loading ? (
          <div className="text-center py-4 text-muted-foreground text-sm">{t('socialConfidence.loadingChallenges')}</div>
        ) : challenges.length === 0 ? (
          <div className="text-center py-6 text-muted-foreground text-sm">
            {t('socialConfidence.emptyState')}
          </div>
        ) : (
          <div className="space-y-2">
            {challenges.map(c => {
              const isExpanded = expandedId === c.id;
              return (
                <Card key={c.id} className="overflow-hidden">
                  <CardContent
                    className="flex items-center gap-3 p-3 cursor-pointer hover:bg-muted/30 transition-colors"
                    onClick={() => setExpandedId(isExpanded ? null : c.id)}
                  >
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{c.description}</p>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className="text-xs text-muted-foreground">{t('socialConfidence.difficultyShort', { value: c.difficulty })}</span>
                        {c.outcome && (
                          <span className={`text-xs px-1.5 py-0.5 rounded border ${outcomeColors[c.outcome]}`}>
                            {outcomeLabels[c.outcome]}
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <span className="text-xs text-muted-foreground">{format(new Date(c.created_at), 'MMM d')}</span>
                      {isExpanded ? <ChevronUp className="h-4 w-4 text-muted-foreground" /> : <ChevronDown className="h-4 w-4 text-muted-foreground" />}
                    </div>
                  </CardContent>
                  {isExpanded && (
                    <CardContent className="border-t border-border p-3 space-y-3 bg-muted/20">
                      {/* Outcome selection */}
                      <div>
                        <p className="text-xs font-medium mb-2">{t('socialConfidence.howDidItGo')}</p>
                        <div className="flex gap-2 flex-wrap">
                          {(Object.keys(outcomeColors) as Outcome[]).map(o => {
                            const Icon = outcomeIcons[o];
                            return (
                              <button
                                key={o}
                                onClick={() => updateChallenge(c.id, { outcome: o })}
                                className={`flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-full border transition-all ${
                                  c.outcome === o ? outcomeColors[o] + ' font-medium' : 'border-border text-muted-foreground hover:border-primary/40'
                                }`}
                              >
                                <Icon className="h-3.5 w-3.5" />
                                {outcomeLabels[o]}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                      {/* Reflection */}
                      <div>
                        <p className="text-xs font-medium mb-1">{t('socialConfidence.reflectionLabel')}</p>
                        <Textarea
                          placeholder={t('socialConfidence.reflectionPlaceholder')}
                          value={c.reflection}
                          onChange={e => updateChallenge(c.id, { reflection: e.target.value })}
                          rows={2}
                          className="text-sm resize-none"
                        />
                      </div>
                      <div className="flex items-center justify-between">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => deleteChallenge(c.id)}
                          className="text-destructive hover:text-destructive gap-1.5 text-xs"
                        >
                          <Trash2 className="h-3.5 w-3.5" /> {t('socialConfidence.removeChallenge')}
                        </Button>
                        {c.outcome && c.reflection.trim() && (
                          <SaveAsMomentButton text={`${c.description} — ${outcomeLabels[c.outcome]}: ${c.reflection.trim()}`} />
                        )}
                      </div>
                    </CardContent>
                  )}
                </Card>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
