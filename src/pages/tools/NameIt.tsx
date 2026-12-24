import { finishFocusStep } from '@/lib/focusActionPlan';
import { useEffect, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Tag, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { saveToolEntry } from '@/lib/toolEntry';
import { useAuth } from '@/lib/auth';
import { usePageMeta } from '@/hooks/usePageMeta';
import { toast } from '@/hooks/use-toast';
import { triggerIntelligenceUpdate } from '@/lib/intelligence';
import { useActionCompletion } from '@/hooks/useActionCompletion';
import { useSmartBack } from '@/hooks/useSmartBack';
import { ToolHowToCard } from '@/components/tools/ToolHowToCard';
import { useTranslation } from 'react-i18next';
import { useSay } from '@/i18n/plain';

const FEELINGS = [
  'Grief',
  'Anxiety',
  'Overwhelm',
  'Anger',
  'Sadness',
  'Fear',
  'Guilt',
  'Helplessness',
  'Loneliness',
  'Exhaustion',
  'Resentment',
  'Numbness',
];

const PAUSE_SECONDS = 20;

/**
 * /tools/name-it — affect labelling ("Name it to tame it").
 *
 * One word, a short pause to sit with it, then completion logged to
 * user_tool_entries. Replaces the old (incorrect) route into /emergency-calm.
 */
export default function NameIt() {
  const say = useSay();
  usePageMeta({
    title: 'Name it to tame it · Theralink',
    description: 'Name what you are feeling in one word. Naming reduces its grip.',
  });
  const { t } = useTranslation('tools');
  const navigate = useNavigate();
  const { goBack } = useSmartBack('/dashboard');
  const [searchParams] = useSearchParams();
  const returnTo = searchParams.get('returnTo');
  const { user } = useAuth();
  const { logCompletion: logActionCompletion } = useActionCompletion();

  const [word, setWord] = useState<string | null>(null);
  const [custom, setCustom] = useState('');
  const [remaining, setRemaining] = useState(PAUSE_SECONDS);
  const [done, setDone] = useState(false);
  const tickRef = useRef<number | null>(null);

  useEffect(() => {
    if (!word || done) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- resetting the countdown before starting the setInterval subscription managed by this same effect
    setRemaining(PAUSE_SECONDS);
    tickRef.current = window.setInterval(() => {
      setRemaining((s) => {
        if (s <= 1) {
          if (tickRef.current) window.clearInterval(tickRef.current);
          setDone(true);
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => {
      if (tickRef.current) window.clearInterval(tickRef.current);
    };
  }, [word, done]);

  const finish = async () => {
    if (!user || !word) {
      navigate(returnTo || (await finishFocusStep(searchParams.get('step'), user?.id)) || '/dashboard', { replace: true });
      return;
    }
    try {
      const { error } = await saveToolEntry({
        userId: user.id,
        toolType: 'affect_labelling',
        entryData: { feeling: word },
        completedAt: new Date().toISOString(),
      });
      if (error) throw error;
      triggerIntelligenceUpdate();
    } catch {
      toast({ title: t('nameIt.toastSaveFailedTitle'), variant: 'destructive' });
    }
    void logActionCompletion({
      actionTitle: `Name it to tame it · ${word}`,
      actionSource: 'tool',
      sourceId: 'name-it',
      checkinId: null,
      focusArea: 'Emotional regulation',
      route: '/tools/name-it',
    });
    navigate(returnTo || (await finishFocusStep(searchParams.get('step'), user?.id)) || '/dashboard', { replace: true });
  };

  const submitCustom = () => {
    const trimmed = custom.trim().slice(0, 30);
    if (trimmed) setWord(trimmed);
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <header className="px-5 pt-4 pb-2">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => goBack()}
          className="font-sans"
        >
          <ArrowLeft className="h-4 w-4 mr-2" aria-hidden="true" />
          {say('Back')}
        </Button>
      </header>

      <main className="flex-1 flex flex-col items-center justify-center px-6 max-w-md mx-auto w-full pb-28">
        <div
          aria-hidden
          className="h-14 w-14 rounded-full bg-primary/10 flex items-center justify-center mb-5 text-primary"
        >
          <Tag className="h-7 w-7" />
        </div>

        {!word && (
          <div className="w-full space-y-5 text-center">
            <h1 className="font-display text-2xl text-foreground">{say('Name it to tame it')}</h1>
            <p className="text-sm text-muted-foreground">
              {say('Putting one word to a feeling settles the part of the brain that is driving it. What is actually here right now?')}
            </p>
            <ToolHowToCard foldSummary howTo={{
              summary: t('nameIt.howToSummary'),
              steps: t('nameIt.howToSteps', { returnObjects: true }) as string[],
            }} />
            <div className="flex flex-wrap justify-center gap-2">
              {FEELINGS.map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setWord(f)}
                  className="rounded-full border border-border bg-card px-4 py-2 text-sm text-foreground hover:border-primary/50 transition-colors"
                >
                  {f}
                </button>
              ))}
            </div>
            <div className="pt-2 text-left">
              <label htmlFor="own-word" className="text-xs text-muted-foreground">
                {say('Or use your own word')}
              </label>
              <div className="mt-1.5 flex gap-2">
                <Input
                  id="own-word"
                  value={custom}
                  maxLength={30}
                  onChange={(e) => setCustom(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') submitCustom();
                  }}
                  placeholder={t('nameIt.oneWordPlaceholder')}
                />
                <Button type="button" variant="secondary" onClick={submitCustom} disabled={!custom.trim()}>
                  {say('Use')}
                </Button>
              </div>
            </div>
          </div>
        )}

        {word && !done && (
          <div className="w-full text-center space-y-5">
            <p className="text-xs uppercase tracking-wider text-muted-foreground">{say('This is')}</p>
            <div className="font-display text-4xl text-foreground">{word}</div>
            <p className="text-sm text-muted-foreground">
              {say('Say it to yourself once: “I am feeling {{word}}.” Let it be there without fixing it.', { word: word.toLowerCase() })}
            </p>
            <div className="text-5xl font-display tabular-nums text-primary">{remaining}</div>
            <button
              type="button"
              onClick={() => {
                if (tickRef.current) window.clearInterval(tickRef.current);
                setDone(true);
              }}
              className="text-xs text-muted-foreground underline underline-offset-2"
            >
              {say('Skip the pause')}
            </button>
          </div>
        )}

        {done && (
          <div className="w-full text-center space-y-5">
            <CheckCircle2 className="h-10 w-10 text-primary mx-auto" />
            <h2 className="font-display text-xl text-foreground">{say('You named it.')}</h2>
            <p className="text-sm text-muted-foreground">
              {say('{{word}} has a name now. Notice whether it feels even slightly less loud.', { word })}
            </p>
            <Button onClick={finish} className="w-full">
              {say("I'm done")}
            </Button>
            <button
              type="button"
              onClick={() => {
                setWord(null);
                setCustom('');
                setDone(false);
              }}
              className="text-xs text-muted-foreground underline underline-offset-2"
            >
              {say('Name something else')}
            </button>
          </div>
        )}
      </main>
    </div>
  );
}
