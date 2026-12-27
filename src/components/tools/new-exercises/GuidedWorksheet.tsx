import { notifySaveFailed } from '@/lib/notifySaveFailed';
import { useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Save } from 'lucide-react';
import { saveToolEntry } from '@/lib/toolEntry';
import { useAuth } from '@/lib/auth';
import { notifySaved } from '@/lib/notifySaved';
import { ToolHowToCard } from '@/components/tools/ToolHowToCard';
import { SaveAsMomentButton } from '@/components/tools/SaveAsMomentButton';
import { StuckIdeas } from '@/components/tools/StuckIdeas';
import { SoftTransition } from '@/components/transitions/SoftTransition';
import { cn } from '@/lib/utils';
import { useSay } from '@/i18n/plain';
import { useReading } from '@/hooks/useReading';

export interface WorksheetField {
  id: string;
  label: string;
  hint?: string;
  /** Tap-to-fill options shown above the text box. */
  options?: string[];
}

export interface WorksheetConfig {
  toolType: string;
  title: string;
  summary: string;
  howTo: string[];
  fields: WorksheetField[];
  saveLabel?: string;
}

/**
 * A calm, one-question-at-a-time worksheet shared by the newer Toolkit
 * exercises. Answers save to Your saved work with a link to open them.
 */
export function GuidedWorksheet({ config: english, published = false }: { config: WorksheetConfig; /** Content from the exercise library, translated like Library reads. */ published?: boolean }) {
  const say = useSay();
  const { read } = useReading();
  const tr = published ? read : (text: string) => say(text);
  // The whole worksheet in the reader's language, so what is saved is what they saw.
  const config: WorksheetConfig = {
    ...english,
    title: tr(english.title),
    summary: tr(english.summary),
    howTo: english.howTo.map((step) => tr(step)),
    saveLabel: english.saveLabel && tr(english.saveLabel),
    fields: english.fields.map((f) => ({ ...f, label: tr(f.label), hint: f.hint && tr(f.hint), options: f.options?.map((o) => tr(o)) })),
  };
  const { user } = useAuth();
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const field = config.fields[index];
  const last = index === config.fields.length - 1;
  const value = answers[field.id] ?? '';

  const set = (v: string) => setAnswers((a) => ({ ...a, [field.id]: v }));
  // A hint written as "For example: …" is this question's worked example.
  const workedExample = /^For example:/i.test(english.fields[index].hint ?? '') ? field.hint?.split(/[:：]\s*/).slice(1).join(': ').trim() : undefined;

  const composedText = config.fields
    .map((f) => answers[f.id]?.trim())
    .filter((v): v is string => !!v)
    .join(' ');

  const save = async () => {
    if (!user) return;
    setSaving(true);
    const { error } = await saveToolEntry({
      userId: user.id,
      toolType: config.toolType,
      entryData: { title: config.title, answers },
      completedAt: new Date().toISOString(),
    });
    if (error) { setSaving(false); notifySaveFailed(); return; }
    if (composedText) {
      import('@/lib/memory').then(({ rememberFromText }) => rememberFromText({ text: `${config.title}: ${composedText}`, source_type: 'tool_entry' }));
    }
    setSaving(false);
    notifySaved(say('{{title}} saved', { title: config.title }));
    setAnswers({});
    setIndex(0);
  };

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="text-base font-semibold">{config.title}</CardTitle>
          <p className="text-sm text-muted-foreground">{config.summary}</p>
        </CardHeader>
        <CardContent className="space-y-5">
          <ToolHowToCard howTo={{ summary: config.summary, steps: config.howTo }} />

          <div className="h-1 overflow-hidden rounded-full bg-muted">
            <div className="h-full bg-primary transition-all duration-500" style={{ width: `${((index + 1) / config.fields.length) * 100}%` }} />
          </div>
          <p className="text-xs text-muted-foreground">{say('Step {{index}} of {{number}}', { index: index + 1, number: config.fields.length })}</p>

          <AnimatePresence mode="wait">
            <SoftTransition key={field.id} className="space-y-3">
              <p className="text-base font-medium text-foreground">{field.label}</p>
              {field.hint && <p className="text-sm text-muted-foreground">{field.hint}</p>}
              {field.options && (
                <div className="flex flex-wrap gap-2">
                  {field.options.map((o) => (
                    <button
                      key={o}
                      type="button"
                      onClick={() => set(o)}
                      className={cn(
                        'rounded-full border px-3 py-1 text-xs transition-colors',
                        value === o ? 'border-primary bg-primary/10 text-primary' : 'border-border hover:bg-muted',
                      )}
                    >
                      {o}
                    </button>
                  ))}
                </div>
              )}
              <Textarea value={value} onChange={(e) => set(e.target.value.slice(0, 500))} rows={3} placeholder={say('Write a few words…')} />
              {!field.options && (
                <StuckIdeas answer={value} question={english.fields[index].label} about={`${english.title} ${english.fields[index].label}`} example={workedExample} onUse={set} />
              )}
            </SoftTransition>
          </AnimatePresence>

          <div className="flex gap-2">
            <Button variant="outline" disabled={index === 0} onClick={() => setIndex((i) => i - 1)}>{say('Back')}</Button>
            {!last ? (
              <Button className="flex-1" onClick={() => setIndex((i) => i + 1)}>{say('Next')}</Button>
            ) : (
              <Button className="flex-1" disabled={saving || !composedText} onClick={save}>
                <Save className="mr-2 h-4 w-4" />{config.saveLabel ?? say('Save to my work')}
              </Button>
            )}
          </div>

          {last && composedText && (
            <div className="flex justify-center">
              <SaveAsMomentButton text={`${config.title}: ${composedText}`} />
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
