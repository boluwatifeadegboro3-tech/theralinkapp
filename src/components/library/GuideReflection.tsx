import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { useAuth } from '@/lib/auth';
import { saveToolEntry } from '@/lib/toolEntry';
import { useToast } from '@/hooks/use-toast';
import { useSay, withParts } from '@/i18n/plain';

const QUESTIONS = [
  'Which part of this felt most true for you?',
  'Where did you notice this in your own week?',
  'What is one small thing you could try before tomorrow?',
];

/** Answer-and-save box at the end of every Library guide; entries go to Saved Work. */
export function GuideReflection({ guideId, guideTitle }: { guideId: string; guideTitle: string }) {
  const say = useSay();
  const { user } = useAuth();
  const { toast } = useToast();
  const [answers, setAnswers] = useState<string[]>(['', '', '']);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const hasText = answers.some((a) => a.trim());

  const save = async () => {
    if (!user || !hasText) return;
    setSaving(true);
    const { error } = await saveToolEntry({
      userId: user.id,
      toolType: 'library_guide_reflection',
      entryData: { guide_id: guideId, guide_title: guideTitle, answers: QUESTIONS.map((q, i) => ({ question: q, answer: answers[i].trim().slice(0, 1000) })).filter((a) => a.answer) },
      completedAt: new Date().toISOString(),
    });
    setSaving(false);
    if (error) { toast({ title: say('Could not save'), description: say('Please try again.'), variant: 'destructive' }); return; }
    setSaved(true);
  };

  return (
    <section className="mt-10 rounded-3xl border border-card-border/70 bg-card p-5 md:p-6" aria-labelledby="guide-reflection-heading">
      <h3 id="guide-reflection-heading" className="font-display text-[22px] text-foreground">{say('Make it yours')}</h3>
      <p className="mt-1 text-sm text-muted-foreground">{say('Answer any of these. Only what you write is saved.')}</p>
      <div className="mt-5 space-y-4">
        {QUESTIONS.map((q, i) => (
          <div key={q}>
            <label htmlFor={`guide-q-${i}`} className="text-sm font-medium text-foreground">{q}</label>
            <Textarea
              id={`guide-q-${i}`}
              value={answers[i]}
              maxLength={1000}
              onChange={(e) => { setSaved(false); setAnswers((prev) => prev.map((a, j) => (j === i ? e.target.value : a))); }}
              className="mt-2 min-h-[80px]"
            />
          </div>
        ))}
      </div>
      {user ? (
        saved ? (
          <p className="mt-5 flex items-center gap-2 text-sm text-primary" role="status"><Check className="h-4 w-4" aria-hidden="true" />{say('Saved to your Saved work.')}</p>
        ) : (
          <Button className="mt-5 w-full rounded-full h-12" onClick={save} disabled={!hasText || saving}>{saving ? say('Saving…') : say('Keep my answers')}</Button>
        )
      ) : (
        <p className="mt-5 text-sm text-muted-foreground">{withParts(say('<link>Sign in</link> to save your answers.'), { link: (words) => <Link to="/auth" className="text-primary underline">{words}</Link> })}</p>
      )}
    </section>
  );
}
