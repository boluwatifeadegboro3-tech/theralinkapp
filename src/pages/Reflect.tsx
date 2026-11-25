import { BrandLoader } from '@/components/BrandLoader';
import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowLeft } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { fireMilestone } from '@/lib/milestones';
import { toast } from '@/hooks/use-toast';
import { ReflectPromptSuggestions } from '@/components/reflect/ReflectPromptSuggestions';
import { useSmartBack } from '@/hooks/useSmartBack';
import { useUnsavedChangesGuard } from '@/hooks/useUnsavedChangesGuard';
import { UnsavedChangesDialog } from '@/components/common/UnsavedChangesDialog';

const CREAM = 'hsl(var(--cream))';
const FOREST = 'hsl(var(--forest))';
const SAGE = 'hsl(var(--sage))';
const INK = 'hsl(var(--ink))';
const INK_MUTED = 'hsl(var(--ink-muted))';

export default function Reflect() {
  const { t, i18n } = useTranslation('dashboard');
  const navigate = useNavigate();
  const { goBack } = useSmartBack('/dashboard');
  const { user } = useAuth();
  const [q1, setQ1] = useState('');
  const [a1, setA1] = useState('');
  const [q2, setQ2] = useState('');
  const [a2, setA2] = useState('');
  const [step, setStep] = useState<1 | 2>(1);
  const [loadingQ1, setLoadingQ1] = useState(true);
  const [loadingQ2, setLoadingQ2] = useState(false);
  const [saving, setSaving] = useState(false);
  const fetchedRef = useRef(false);
  const guard = useUnsavedChangesGuard(!saving && (a1.trim().length > 0 || a2.trim().length > 0));
  // Back from the second question returns to the first, keeping both answers.
  const back = () => (step === 2 ? setStep(1) : goBack());

  useEffect(() => {
    if (fetchedRef.current || !user) return;
    fetchedRef.current = true;
    (async () => {
      try {
        const { data, error } = await supabase.functions.invoke('generate-reflection-prompts', {
          body: { stage: 'question', language: i18n.language },
        });
        if (error) throw error;
        setQ1(data?.question || t('reflectPage.defaultQ1'));
      } catch {
        setQ1(t('reflectPage.defaultQ1'));
      } finally {
        setLoadingQ1(false);
      }
    })();
  }, [user, t, i18n.language]);

  const handleDoneQ1 = async () => {
    if (!a1.trim()) return;
    // Returning from the second question keeps its prompt and answer.
    if (q2) { setStep(2); return; }
    setLoadingQ2(true);
    try {
      const { data, error } = await supabase.functions.invoke('generate-reflection-prompts', {
        body: { stage: 'followup', q1, a1, language: i18n.language },
      });
      if (error) throw error;
      setQ2(data?.question || t('reflectPage.defaultQ2'));
    } catch {
      setQ2(t('reflectPage.defaultQ2'));
    } finally {
      setLoadingQ2(false);
      setStep(2);
    }
  };

  const handleDoneQ2 = async () => {
    if (!a2.trim() || !user || saving) return;
    setSaving(true);
    try {
      const { data, error } = await supabase.functions.invoke('generate-reflection-prompts', {
        body: { stage: 'title', q1, a1, q2, a2, language: i18n.language },
      });
      const title = (error ? null : data?.title) || t('reflectPage.defaultTitle');

      const { error: insertErr } = await (supabase as any)
        .from('reflections')
        .insert({ user_id: user.id, title, q1, a1, q2, a2 });
      if (insertErr) throw insertErr;

      void fireMilestone('first_reflection');
      try { window.dispatchEvent(new CustomEvent('theralink:reflection-saved')); } catch {}
      void import('@/lib/memory')
        .then(({ rememberFromText }) => rememberFromText({ text: `${q1}\n${a1}\n\n${q2}\n${a2}`, source_type: 'reflection' }))
        .catch(() => {/* non-critical: never surfaces to the person reflecting */});
      toast({ title: t('reflectPage.savedTitle'), description: t('reflectPage.savedDescription') });
      navigate('/history', { replace: true });
    } catch (e: any) {
      toast({
        variant: 'destructive',
        title: t('reflectPage.couldNotSaveTitle'),
        description: e?.message ?? t('reflectPage.couldNotSaveDescription'),
      });
      setSaving(false);
    }
  };

  return (
    <div
      className="route-frame"
      style={{
        minHeight: '100dvh',
        background: CREAM,
        display: 'flex',
        flexDirection: 'column',
        padding: '24px 20px 32px',
      }}
    >
      <UnsavedChangesDialog guard={guard} whatIsLost={t('reflectPage.unsavedWhat', 'this reflection')} />
      <h1 className="sr-only">{t('reflectPage.pageTitle', 'Reflect')}</h1>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 32 }}>
        <button
          type="button"
          onClick={back}
          style={{
            background: 'none',
            border: 'none',
            color: INK_MUTED,
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            fontSize: 13,
            cursor: 'pointer',
            fontFamily: 'var(--font-sans)',
          }}
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" /> {t('reflectPage.backAriaLabel')}
        </button>
        <div style={{ display: 'flex', gap: 6 }}>
          <span
            style={{
              width: 8, height: 8, borderRadius: 999,
              background: step >= 1 ? SAGE : 'transparent',
              border: `1px solid ${SAGE}`,
            }}
          />
          <span
            style={{
              width: 8, height: 8, borderRadius: 999,
              background: step >= 2 ? SAGE : 'transparent',
              border: `1px solid ${SAGE}`,
            }}
          />
        </div>
      </div>

      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', maxWidth: 520, width: '100%', margin: '0 auto' }}>
        <AnimatePresence mode="wait">
          {step === 1 ? (
            <motion.div
              key="q1"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.4, ease: [0.25, 0.1, 0.25, 1] }}
            >
              {loadingQ1 ? (
                <div style={{ textAlign: 'center', color: INK_MUTED }}>
                  <BrandLoader className="h-5 w-5 animate-spin inline" />
                </div>
              ) : (
                <>
                  <p
                    style={{
                      fontFamily: "var(--font-display)",
                      fontStyle: 'italic',
                      fontSize: 22,
                      color: FOREST,
                      textAlign: 'center',
                      lineHeight: 1.4,
                      margin: '0 0 28px',
                      fontWeight: 500,
                    }}
                  >
                    {q1}
                  </p>
                  <textarea
                    value={a1}
                    onChange={(e) => setA1(e.target.value)}
                    aria-label={q1}
                    autoFocus
                    rows={8}
                    placeholder={t('reflectPage.placeholder1')}
                    style={{
                      width: '100%',
                      border: 'none',
                      outline: 'none',
                      background: 'transparent',
                      fontFamily: 'var(--font-sans)',
                      fontSize: 15,
                      color: INK,
                      lineHeight: 1.7,
                      resize: 'none',
                    }}
                  />
                  <ReflectPromptSuggestions onPick={(text) => setA1((prev) => prev ? prev : text)} />
                  {a1.trim() && (
                    <div style={{ display: 'flex', justifyContent: 'center', marginTop: 24 }}>
                      <button
                        type="button"
                        onClick={handleDoneQ1}
                        disabled={loadingQ2}
                        style={{
                          background: SAGE, color: CREAM, border: 'none',
                          padding: '10px 28px', borderRadius: 999,
                          fontFamily: 'var(--font-sans)', fontSize: 13, fontWeight: 500,
                          cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 8,
                        }}
                      >
                        {loadingQ2 ? <BrandLoader className="h-4 w-4 animate-spin" /> : t('reflectPage.done')}
                      </button>
                    </div>
                  )}
                </>
              )}
            </motion.div>
          ) : (
            <motion.div
              key="q2"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.4, ease: [0.25, 0.1, 0.25, 1] }}
            >
              <p
                style={{
                  fontFamily: "var(--font-display)",
                  fontStyle: 'italic',
                  fontSize: 22,
                  color: FOREST,
                  textAlign: 'center',
                  lineHeight: 1.4,
                  margin: '0 0 28px',
                  fontWeight: 500,
                }}
              >
                {q2}
              </p>
              <textarea
                value={a2}
                onChange={(e) => setA2(e.target.value)}
                aria-label={q2}
                autoFocus
                rows={8}
                placeholder={t('reflectPage.placeholder2')}
                style={{
                  width: '100%',
                  border: 'none',
                  outline: 'none',
                  background: 'transparent',
                  fontFamily: 'var(--font-sans)',
                  fontSize: 15,
                  color: INK,
                  lineHeight: 1.7,
                  resize: 'none',
                }}
              />
              {a2.trim() && (
                <div style={{ display: 'flex', justifyContent: 'center', marginTop: 24 }}>
                  <button
                    type="button"
                    onClick={handleDoneQ2}
                    disabled={saving}
                    style={{
                      background: SAGE, color: CREAM, border: 'none',
                      padding: '10px 28px', borderRadius: 999,
                      fontFamily: 'var(--font-sans)', fontSize: 13, fontWeight: 500,
                      cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 8,
                    }}
                  >
                    {saving ? <BrandLoader className="h-4 w-4 animate-spin" /> : t('reflectPage.saveReflection')}
                  </button>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
