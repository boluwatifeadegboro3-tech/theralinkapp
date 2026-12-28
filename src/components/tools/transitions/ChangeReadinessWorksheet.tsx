import { notifySaved } from '@/lib/notifySaved';
import { useState, useEffect } from 'react';
import { Compass, ChevronRight, Save, RotateCcw, History, ChevronDown } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { supabase } from '@/integrations/supabase/client';
import { saveToolEntry } from '@/lib/toolEntry';
import { useAuth } from '@/lib/auth';
import { toast } from '@/hooks/use-toast';
import { format } from '@/lib/dateFormat';
import { useTranslation } from 'react-i18next';
import { triggerIntelligenceUpdate } from '@/lib/intelligence';
import { ToolHowToCard } from '@/components/tools/ToolHowToCard';
import { SaveAsMomentButton } from '@/components/tools/SaveAsMomentButton';
import { useSay } from '@/i18n/plain';
import { StuckIdeas } from '@/components/tools/StuckIdeas';

type Stage =
  | 'pre-contemplation'
  | 'contemplation'
  | 'preparation'
  | 'action'
  | 'maintenance';

interface StageConfig {
  label: string;
  description: string;
  color: string;
  prompts: string[];
}

const STAGES: Record<Stage, StageConfig> = {
  'pre-contemplation': {
    label: 'Pre-contemplation',
    description: "Not yet thinking about changing. Or feeling like change isn't possible.",
    color: 'bg-cream-deep text-slate-700 border-slate-200',
    prompts: [
      "What concerns, if any, do you have about the current situation?",
      "What would need to be different for you to consider making a change?",
      "What have others said about this situation that you might be dismissing?",
    ],
  },
  contemplation: {
    label: 'Contemplation',
    description: "Aware change may be needed. But ambivalent or not yet committed.",
    color: 'bg-yellow-50 text-yellow-700 border-yellow-200',
    prompts: [
      "What are the pros and cons of making this change?",
      "What would your life look like in 12 months if nothing changed?",
      "What is holding you back from committing to a decision?",
    ],
  },
  preparation: {
    label: 'Preparation',
    description: "Planning to make the change. Building readiness and resources.",
    color: 'bg-blue-50 text-blue-700 border-blue-200',
    prompts: [
      "What is one concrete first step you can take in the next week?",
      "What resources, support, or information do you need?",
      "What obstacles might arise, and how will you handle them?",
    ],
  },
  action: {
    label: 'Action',
    description: "Actively making changes. Requires energy and commitment.",
    color: 'bg-green-50 text-green-700 border-green-200',
    prompts: [
      "What has gone well since you began making changes?",
      "What has been harder than expected?",
      "Who or what is supporting you through this transition?",
    ],
  },
  maintenance: {
    label: 'Maintenance',
    description: "Sustaining the change. Focus on preventing relapse to old patterns.",
    color: 'bg-purple-50 text-purple-700 border-purple-200',
    prompts: [
      "What strategies are helping you maintain this change?",
      "What situations or emotions feel risky for slipping back?",
      "How will you celebrate and acknowledge your progress?",
    ],
  },
};

interface PastEntry {
  id: string;
  transition: string;
  stage: Stage;
  responses: string[];
  created_at: string;
}

interface EntryData {
  transition?: string;
  stage?: Stage;
  responses?: string[];
  [key: string]: unknown;
}

export function ChangeReadinessWorksheet() {
  const say = useSay();
  const { t } = useTranslation('tools');
  const { user } = useAuth();
  const [transition, setTransition] = useState('');
  const [stage, setStage] = useState<Stage | null>(null);
  const [responses, setResponses] = useState<string[]>(['', '', '']);
  const [saving, setSaving] = useState(false);
  const [pastEntries, setPastEntries] = useState<PastEntry[]>([]);
  const [showHistory, setShowHistory] = useState(false);
  const [loading, setLoading] = useState(true);

  const fetchPastEntries = async (userId: string) => {
    const { data } = await supabase
      .from('user_tool_entries')
      .select('id, entry_data, created_at')
      .eq('user_id', userId)
      .eq('tool_type', 'change_readiness')
      .order('created_at', { ascending: false })
      .limit(10);
    // The Toolkit's own version is saved under the same type, in another shape.
    return (data || []).filter((row) => (row.entry_data as EntryData | null)?.transition).map(row => {
      const d = row.entry_data as EntryData;
      return {
        id: row.id,
        transition: (d?.transition as string) || '',
        stage: (d?.stage as Stage) || 'contemplation',
        responses: (d?.responses as string[]) || [],
        created_at: row.created_at,
      };
    });
  };

  useEffect(() => {
    if (!user) return;
    const load = async () => {
      setLoading(true);
      setPastEntries(await fetchPastEntries(user.id));
      setLoading(false);
    };
    load();
  }, [user]);

  const handleSave = async () => {
    if (!user || !transition.trim() || !stage) return;
    setSaving(true);
    try {
      const { error } = await saveToolEntry({
        userId: user.id,
        toolType: 'change_readiness',
        entryData: { transition: transition.trim(), stage, responses },
        completedAt: new Date().toISOString(),
      });
      if (error) throw error;
      if (momentText) {
        import('@/lib/memory').then(({ rememberFromText }) => rememberFromText({ text: momentText, source_type: 'tool_entry' }));
      }
      setPastEntries(await fetchPastEntries(user.id));
      triggerIntelligenceUpdate();
      notifySaved(t('changeReadiness.toastSavedTitle'));
      setTransition('');
      setStage(null);
      setResponses(['', '', '']);
    } catch {
      toast({ title: t('changeReadiness.toastSaveFailedTitle'), variant: 'destructive' });
    } finally {
      setSaving(false);
    }
  };

  const stageConfig = stage ? STAGES[stage] : null;
  const canSave = transition.trim() && stage && responses.some(r => r.trim());
  const answered = responses.filter((r) => r.trim());
  const momentText = stage && transition.trim() && answered.length
    ? `${transition.trim()} (${STAGES[stage].label}): ${answered.join(' ')}`
    : '';

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-base flex items-center gap-2">
            <Compass className="h-5 w-5 text-primary" />
            {say('Change Readiness Worksheet')}
          </CardTitle>
          {pastEntries.length > 0 && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowHistory(h => !h)}
              className="gap-1.5 text-xs text-muted-foreground"
            >
              <History className="h-3.5 w-3.5" />
              {say('{{number}} saved', { number: pastEntries.length })}
              <ChevronDown className={`h-3 w-3 transition-transform ${showHistory ? 'rotate-180' : ''}`} />
            </Button>
          )}
        </div>
        <p className="text-sm text-muted-foreground mt-1">
          {say('Based on the Stages of Change model. Meet yourself exactly where you are.')}
        </p>
      </CardHeader>
      <CardContent className="space-y-5">
        <ToolHowToCard howTo={{
          summary: t('changeReadiness.howToSummary', 'Based on the Stages of Change model, this worksheet helps you figure out exactly where you are with a transition, so you can take the next realistic step instead of pushing toward one that is too far ahead.'),
          steps: t('changeReadiness.howToSteps', { returnObjects: true, defaultValue: [
            'Describe the specific change or transition you are navigating.',
            'Pick the stage that honestly matches where you are right now — not where you wish you were.',
            'Answer the reflection prompts for that stage.',
            'Save it and revisit later to see how your stage has shifted over time.',
          ] }) as string[],
        }} />
        {/* History panel */}
        {showHistory && (
          <Card className="divide-y divide-border">
            {loading ? (
              <div className="p-3 text-center text-sm text-muted-foreground">{say('Loading…')}</div>
            ) : pastEntries.map(entry => (
              <div key={entry.id} className="p-3 space-y-1">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium truncate flex-1">{entry.transition}</p>
                  <span className="text-xs text-muted-foreground ml-2 shrink-0">
                    {format(new Date(entry.created_at), 'MMM d, yyyy')}
                  </span>
                </div>
                <Badge variant="outline" className={`text-xs ${STAGES[entry.stage]?.color}`}>
                  {say(STAGES[entry.stage]?.label)}
                </Badge>
              </div>
            ))}
          </Card>
        )}

        {/* Step 1 */}
        <div className="space-y-2">
          <label className="text-sm font-semibold">{say('1. What is changing in your life?')}</label>
          <Textarea
            placeholder={say("Describe the transition or change you're navigating…")}
            value={transition}
            onChange={e => setTransition(e.target.value)}
            rows={2}
            className="resize-none"
          />
        </div>

        {/* Step 2 */}
        <div className="space-y-2">
          <label className="text-sm font-semibold">{say('2. Where are you right now?')}</label>
          <div className="space-y-2">
            {(Object.keys(STAGES) as Stage[]).map(s => (
              <button
                key={s}
                onClick={() => { setStage(s); setResponses(['', '', '']); }}
                className={`w-full text-left p-3 rounded-lg border transition-all ${
                  stage === s
                    ? `border-primary bg-primary/5`
                    : 'border-border hover:border-primary/40 hover:bg-muted/30'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-medium text-sm">{say(STAGES[s].label)}</span>
                  {stage === s && <ChevronRight className="h-4 w-4 text-primary" />}
                </div>
                <p className="text-xs text-muted-foreground mt-0.5">{say(STAGES[s].description)}</p>
              </button>
            ))}
          </div>
        </div>

        {/* Step 3. prompts specific to stage */}
        {stageConfig && (
          <div className="space-y-3">
            <label className="text-sm font-semibold">{say('3. Reflect on your stage')}</label>
            <div className={`rounded-lg border px-3 py-2 text-xs font-medium ${stageConfig.color}`}>
              {say('You selected: {{label}}', { label: stageConfig.label })}
            </div>
            {stageConfig.prompts.map((prompt, i) => (
              <div key={i} className="space-y-1">
                <label className="text-xs font-medium text-muted-foreground">{prompt}</label>
                <Textarea
                  placeholder={say('Your thoughts…')}
                  value={responses[i] || ''}
                  onChange={e => {
                    const updated = [...responses];
                    updated[i] = e.target.value;
                    setResponses(updated);
                  }}
                  rows={2}
                  className="resize-none text-sm"
                />
                <StuckIdeas
                  answer={responses[i] || ''}
                  question={stage ? STAGES[stage].prompts[i] ?? '' : ''}
                  about={`${transition} ${stage ? STAGES[stage].prompts[i] ?? '' : ''}`}
                  onUse={(text) => { const updated = [...responses]; updated[i] = text; setResponses(updated); }}
                />
              </div>
            ))}
          </div>
        )}

        <div className="flex gap-2">
          <Button onClick={handleSave} disabled={saving || !canSave} className="flex-1 gap-2">
            <Save className="h-4 w-4" />
            {saving ? say('Saving…') : say('Save worksheet')}
          </Button>
          <Button
            variant="outline"
            onClick={() => { setTransition(''); setStage(null); setResponses(['', '', '']); }}
            className="gap-2"
            aria-label={say('Reset worksheet')}
          >
            <RotateCcw className="h-4 w-4" />
          </Button>
        </div>

        {momentText && (
          <div className="flex justify-center">
            <SaveAsMomentButton text={momentText} />
          </div>
        )}
      </CardContent>
    </Card>
  );
}
