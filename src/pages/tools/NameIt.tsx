import { finishNeedStep } from '@/lib/needsChoice';
import { finishFocusStep } from '@/lib/focusActionPlan';
import { useEffect, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { PhotoHeader } from '@/components/layout/PhotoHeader';
import { mainButton, quietButton, StepActions, stepInput, stepLabel } from '@/components/layout/StepParts';
import { chipClass, StepScreen } from '@/components/tools/real/Parts';
import HERO from '@/assets/topic-grounding.webp';
import { cn } from '@/lib/utils';
import { Input } from '@/components/ui/input';
import { saveToolEntry } from '@/lib/toolEntry';
import { useAuth } from '@/lib/auth';
import { usePageMeta } from '@/hooks/usePageMeta';
import { toast } from '@/hooks/use-toast';
import { triggerIntelligenceUpdate } from '@/lib/intelligence';
import { useActionCompletion } from '@/hooks/useActionCompletion';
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
    finishNeedStep(user?.id);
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

  const again = () => { setWord(null); setCustom(''); setDone(false); };
  // The word is kept in English when it came from the list; people see it in their own language.
  const shown = word && FEELINGS.includes(word) ? say(word) : word ?? '';

  return (
    <div className="min-h-screen bg-background pb-28">
      <main className="mx-auto w-full max-w-2xl px-4 pt-4">
        {!word && (
          <>
            <PhotoHeader
              image={HERO}
              title={say('Name it to tame it')}
              subtitle={say('Putting one word to a feeling settles the part of the brain that is driving it. What is actually here right now?')}
              back={{ fallback: '/dashboard', label: say('Back') }}
            />
            <div className="mt-6 flex flex-wrap gap-2.5">
              {FEELINGS.map((f) => (
                <button key={f} type="button" onClick={() => setWord(f)} className={chipClass(false)}>{say(f)}</button>
              ))}
            </div>
            <form className="mt-8" onSubmit={(e) => { e.preventDefault(); submitCustom(); }}>
              <label htmlFor="own-word" className={stepLabel}>{say('Or use your own word')}</label>
              <div className="mt-2.5 flex gap-2.5">
                <Input id="own-word" value={custom} maxLength={30} onChange={(e) => setCustom(e.target.value)} placeholder={t('nameIt.oneWordPlaceholder')} className={stepInput} />
                <button type="submit" disabled={!custom.trim()} className={cn(mainButton, 'w-auto shrink-0 whitespace-nowrap px-7 disabled:opacity-50')}>{say('Use')}</button>
              </div>
            </form>
          </>
        )}

        {word && !done && (
          <StepScreen onBack={again} title={shown}>
            <p className="mt-2.5 text-[17px] leading-relaxed text-foreground">
              {say('Say it to yourself once: “I am feeling {{word}}.” Let it be there without fixing it.', { word: shown.toLocaleLowerCase() })}
            </p>
            <p className="flex flex-1 items-center justify-center py-10 font-display text-[104px] leading-none tabular-nums text-forest dark:text-foreground">{remaining}</p>
            <StepActions>
              <button
                type="button"
                className={quietButton}
                onClick={() => {
                  if (tickRef.current) window.clearInterval(tickRef.current);
                  setDone(true);
                }}
              >
                {say('Skip the pause')}
              </button>
            </StepActions>
          </StepScreen>
        )}

        {done && (
          <StepScreen onBack={again} title={say('You named it.')}>
            <p className="mt-2.5 text-[17px] leading-relaxed text-foreground">
              {say('{{word}} has a name now. Notice whether it feels even slightly less loud.', { word: shown })}
            </p>
            <StepActions>
              <button type="button" className={mainButton} onClick={finish}>{say("I'm done")}</button>
              <button type="button" className={quietButton} onClick={again}>{say('Name something else')}</button>
            </StepActions>
          </StepScreen>
        )}
      </main>
    </div>
  );
}
