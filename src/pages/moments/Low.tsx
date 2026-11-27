import { useMomentState, useMomentNavigate } from '@/hooks/useMomentState';
import { MomentHowTo } from '@/components/moments/MomentHowTo';
import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Flame, Sprout, Pencil } from 'lucide-react';
import { AnimatePresence } from 'framer-motion';
import { SoftTransition } from '@/components/transitions/SoftTransition';
import { Progress } from '@/components/ui/progress';
import { MomentChrome } from '@/components/moments/MomentChrome';
import { MomentReflection } from '@/components/moments/MomentReflection';
import { usePageMeta } from '@/hooks/usePageMeta';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/integrations/supabase/client';
import { saveToolEntry } from '@/lib/toolEntry';
import { triggerIntelligenceUpdate } from '@/lib/intelligence';

const CREAM = 'hsl(var(--forest))';
const SOFT = 'hsl(var(--forest) / 0.62)';

/** 05 · I'm feeling low — deep indigo, witnessing before action. */
export default function Low() {
  usePageMeta({
    title: 'Feeling low',
    description:
      'A quiet Moment for low days: name the weight in one word, choose one small act of care, and write what would help right now.',
  });
  const { t } = useTranslation('moments');
  useMomentNavigate();
  const [searchParams] = useSearchParams();
  const { user } = useAuth();
  const [weight, setWeight] = useMomentState('weight', '');
  const [care, setCare] = useMomentState<string | null>('care', null);
  const [helps, setHelps] = useMomentState('helps', '');
  const [done, setDone] = useMomentState('done', false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState(false);
  const savedParts = useRef({ tool: false, checkin: false });
  const [lowStep, setLowStep] = useMomentState('lowStep', 0);

  useEffect(() => {
    if (searchParams.get('reflect') === '1') setDone(true);
  }, [searchParams]);

  const CARE_OPTIONS = [t('low.careWater'), t('low.careWarm'), t('low.careWalk'), t('low.careLieDown')];

  const finish = async () => {
    if (saving) return;
    setSaving(true);
    setSaveError(false);
    const w = weight.trim();
    const h = helps.trim();
    if (user?.id && (w || h || care)) {
      const composed = [
        w ? `Today's weight: ${w}` : null,
        care ? `One small act of care: ${care}` : null,
        h ? `What would help: ${h}` : null,
      ].filter(Boolean).join('\n');
      try {
        if (!savedParts.current.tool) {
          const result = await saveToolEntry({
            userId: user.id,
            toolType: 'moment_low',
            entryData: { weight: w || null, care, helps: h || null, source: 'moment_low' },
          });
          if (result.error) throw result.error;
          savedParts.current.tool = true;
        }
        if (!savedParts.current.checkin) {
          const result = await supabase.from('check_ins').insert({
            user_id: user.id,
            mode: 'moment',
            title: 'A low moment',
            reflection_text: composed,
            free_text: composed,
            feeling_tags: ['moment_low', 'low'],
          });
          if (result.error) throw result.error;
          savedParts.current.checkin = true;
        }
        triggerIntelligenceUpdate();
        import('@/lib/memory').then(({ rememberFromText }) => rememberFromText({ text: composed, source_type: 'check_in' }));
      } catch {
        setSaveError(true);
        setSaving(false);
        return;
      }
    }
    setSaving(false);
    setDone(true);
  };

  const pill = {
    background: 'hsl(var(--forest) / 0.09)',
    border: '1px solid hsl(var(--forest) / 0.22)',
    color: CREAM,
  };


  return (
    <MomentChrome
      background="linear-gradient(180deg, #1b1f3d 0%, #2a2f57 65%, #3d4272 100%)"
    >
      <AnimatePresence mode="wait">
      {!done ? (
        <SoftTransition key="active" intent="crisis" className="pt-4">
          <h1 className="text-[26px] leading-tight" style={{ fontFamily: "var(--font-display)", color: CREAM }}>
            {t('low.headingPlain')} <em>{t('low.headingEmphasis')}</em>
          </h1>
          <p className="text-[13.5px] mt-2" style={{ color: SOFT }}>
            {t('low.subtitle')}
          </p>
          <p
            className="text-[14px] italic mt-5 mb-3"
            style={{ fontFamily: "var(--font-display)", color: 'hsl(var(--forest) / 0.82)' }}
          >
            “{t('low.quote')}”
          </p>
          <MomentHowTo>{t('low.howItWorks')}</MomentHowTo>

          <p className="text-[11px] uppercase mb-1.5" style={{ color: SOFT, letterSpacing: '2px' }}>
            {t('low.stepOf', { n: lowStep + 1, total: 3, defaultValue: 'Step {{n}} of {{total}}' })}
          </p>
          <Progress
            value={((lowStep + 1) / 3) * 100}
            className="h-1 mb-3 bg-[hsl(var(--forest) / 0.12)]"
            aria-label={t('low.stepOf', { n: lowStep + 1, total: 3, defaultValue: 'Step {{n}} of {{total}}' })}
          />
          <AnimatePresence mode="wait">
          {lowStep === 0 && <SoftTransition key="step-0" intent="crisis"><div className="rounded-2xl p-4" style={pill}>
            <div className="flex items-center gap-2.5 mb-2">
              <Flame className="h-4 w-4" strokeWidth={1.5} />
              <div>
                <p className="text-[14px]">{t('low.weightLabel')}</p>
                <p className="text-[12.5px]" style={{ color: SOFT }}>{t('low.weightHint')}</p>
              </div>
            </div>
            <input
              value={weight}
              onChange={(e) => setWeight(e.target.value)}
              maxLength={30}
              placeholder={t('low.weightPlaceholder')}
              className="w-full rounded-xl px-3.5 py-2.5 text-[14px] bg-transparent outline-none"
              style={{ border: '1px solid hsl(var(--forest) / 0.2)', color: CREAM }}
            />
          </div></SoftTransition>}

          {lowStep === 1 && <SoftTransition key="step-1" intent="crisis"><div className="rounded-2xl p-4" style={pill}>
            <div className="flex items-center gap-2.5 mb-2">
              <Sprout className="h-4 w-4" strokeWidth={1.5} />
              <div>
                <p className="text-[14px]">{t('low.careLabel')}</p>
                <p className="text-[12.5px]" style={{ color: SOFT }}>{t('low.careHint')}</p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              {CARE_OPTIONS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setCare(care === c ? null : c)}
                  aria-pressed={care === c}
                  className="rounded-full px-3.5 py-2 text-[12.5px]"
                  style={{
                    background: care === c ? 'hsl(var(--forest) / 0.22)' : 'transparent',
                    border: '1px solid hsl(var(--forest) / 0.22)',
                    color: CREAM,
                  }}
                >
                  {c}
                </button>
              ))}
            </div>
          </div></SoftTransition>}

          {lowStep === 2 && <SoftTransition key="step-2" intent="crisis"><div className="rounded-2xl p-4" style={pill}>
            <div className="flex items-center gap-2.5 mb-2">
              <Pencil className="h-4 w-4" strokeWidth={1.5} />
              <div>
                <p className="text-[14px]">{t('low.helpsLabel')}</p>
                <p className="text-[12.5px]" style={{ color: SOFT }}>{t('low.helpsHint')}</p>
              </div>
            </div>
            <textarea
              value={helps}
              onChange={(e) => setHelps(e.target.value)}
              rows={3}
              className="w-full rounded-xl p-3 text-[14px] bg-transparent outline-none resize-none"
              style={{ border: '1px solid hsl(var(--forest) / 0.2)', color: CREAM }}
            />
          </div></SoftTransition>}
          </AnimatePresence>

          <AnimatePresence mode="wait">
          {lowStep < 2 ? (
            <SoftTransition key="next" intent="crisis" className="flex flex-col items-center gap-3 mt-5">
              <button type="button" onClick={() => setLowStep(lowStep + 1)} className="w-full max-w-xs px-5 py-3 rounded-full text-[13.5px]" style={pill}>
                {t('low.next', 'Next')}
              </button>
              <button type="button" onClick={() => setLowStep(lowStep + 1)} className="text-[12.5px] underline-offset-4 hover:underline" style={{ color: SOFT }}>
                {t('low.skipStep', 'Skip this step')}
              </button>
            </SoftTransition>
          ) : (
            <SoftTransition key="closing" intent="crisis">
          <p
            className="text-[15px] italic text-center mt-7"
            style={{ fontFamily: "var(--font-display)", color: 'hsl(var(--forest) / 0.88)' }}
          >
            “{t('low.closingQuote')}”
          </p>

          <div className="flex flex-col items-center gap-3 mt-5">
            {saveError && <p role="alert" className="text-sm text-destructive">{t('newMoments.saveFailed')}</p>}
            <button
              type="button"
              onClick={finish}
              disabled={saving}
              className="w-full max-w-xs px-5 py-3 rounded-full text-[13.5px] disabled:opacity-60"
              style={pill}
            >
              {saving ? t('low.saving') : t('low.saveAndSit')}
            </button>

          </div>
            </SoftTransition>
          )}
          </AnimatePresence>
        </SoftTransition>
      ) : (
        <SoftTransition key="done" intent="crisis" className="flex-1 flex flex-col pt-8">
          <p className="text-[22px] italic text-center" style={{ fontFamily: "var(--font-display)", color: CREAM }}>
            {t('low.closingQuote')}
          </p>

          {(weight.trim() || care || helps.trim()) && (
            <div className="rounded-2xl p-4 mt-6" style={pill}>
              <p className="text-[12px] uppercase tracking-[0.08em]" style={{ color: SOFT }}>{t('low.whatYouSaid')}</p>
              <div className="mt-2 space-y-1.5">
                {weight.trim() && (
                  <p className="text-[14px]">
                    {t('low.todayFelt', { weight: weight.trim() })}
                  </p>
                )}
                {care && <p className="text-[14px]">{t('low.careSaid', { care })}</p>}
                {helps.trim() && (
                  <p className="text-[14px]" style={{ color: SOFT }}>“{helps.trim()}”</p>
                )}
              </div>
              <p className="text-[12.5px] mt-3" style={{ color: SOFT }}>
                {t('low.savedNote')}
              </p>
            </div>
          )}

          <MomentReflection
            settleFirst
            momentId="low"
            engaged={!!weight.trim() || !!helps.trim()}
            theraRef={[weight, helps].map((s) => s.trim()).filter(Boolean).join(' · ')}
            pillBg="hsl(var(--forest) / 0.08)"
            pillBorder="hsl(var(--forest) / 0.22)"
            pillText={CREAM}
            accentColor="hsl(var(--forest))"
          />
        </SoftTransition>

      )}
      </AnimatePresence>
    </MomentChrome>
  );
}
