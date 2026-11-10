import { BrandLoader } from '@/components/BrandLoader';
import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import { useActivePulsePrompt } from '@/hooks/useActivePulsePrompt';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { X, ArrowRight } from 'lucide-react';
import { TheralinkMark } from '@/components/TheralinkMark';
import { toast } from '@/hooks/use-toast';
import { riseIn } from '@/lib/motion';

// Thera Pulse — a short adaptive conversation. Answers save to
// `pulse_responses`, then the client asks `pulse-next-step` for either a
// follow-up question or a closing action CTA.

type FollowUp = {
  text: string;
  question_key: string;
  kind: 'scale' | 'buttons' | 'chips';
  options?: { label: string; value?: number; tags?: string[] }[];
  scale?: { min: number; max: number; low: string; high: string };
};
type ClosingAction = { label: string; route: string; kind: string; copy?: string };

type Turn =
  | { role: 'question'; text: string; question_key: string; kind: FollowUp['kind']; options?: FollowUp['options']; scale?: FollowUp['scale'] }
  | { role: 'answer'; text: string };

export default function TheraPulseCard() {
  const { t, i18n } = useTranslation('dashboard');
  const { prompt, refresh } = useActivePulsePrompt();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [conversationId] = useState(() => crypto.randomUUID());
  const [turns, setTurns] = useState<Turn[]>([]);
  const [current, setCurrent] = useState<FollowUp | null>(null);
  const [closing, setClosing] = useState<ClosingAction | null>(null);
  const [customText, setCustomText] = useState('');
  const [showCustom, setShowCustom] = useState(false);
  const [saving, setSaving] = useState(false);
  const [step, setStep] = useState(0);

  // First render: seed from active prompt into a "scale" question. The
  // prompt's text/labels are resolved from the translated template catalog
  // by prompt_key — the scheduler stores English text in the DB only as a
  // fallback for keys this catalog doesn't recognize.
  const seed: FollowUp | null = useMemo(() => {
    if (!prompt) return null;
    const template = t(`theraPulseCard.templates.${prompt.prompt_key}`, { returnObjects: true }) as
      | { text: string; low: string; high: string }
      | string;
    const hasTemplate = typeof template === 'object' && template !== null;
    return {
      text: hasTemplate ? template.text : prompt.prompt_text,
      question_key: prompt.prompt_key,
      kind: 'scale',
      scale: {
        min: prompt.scale_min,
        max: prompt.scale_max,
        low: hasTemplate ? template.low : (prompt.scale_low_label || t('theraPulseCard.scaleLow')),
        high: hasTemplate ? template.high : (prompt.scale_high_label || t('theraPulseCard.scaleHigh')),
      },
    };
  }, [prompt, t]);

  const active = current ?? seed;
  if (!prompt || (!active && !closing)) return null;

  const dismiss = async () => {
    if (prompt) {
      await supabase.from('pulse_prompts').update({ dismissed_at: new Date().toISOString() }).eq('id', prompt.id);
    }
    refresh();
  };

  const answer = async (opts: { value?: number; label?: string; tags?: string[] }) => {
    if (!active || !user) return;
    setSaving(true);
    const answerLabel = opts.label ?? (typeof opts.value === 'number' ? String(opts.value) : '');
    const displayText = opts.label ?? (typeof opts.value === 'number' ? `${opts.value}/10` : '');

    // Persist the response
    const { error: insertErr } = await supabase.from('pulse_responses').insert({
      user_id: user.id,
      prompt_id: prompt?.id ?? null,
      conversation_id: conversationId,
      step,
      question: active.text,
      question_key: active.question_key,
      answer_value: opts.value ?? null,
      answer_label: answerLabel || null,
      answer_tags: opts.tags ?? [],
    });
    if (insertErr) console.error('pulse response insert', insertErr);

    // On the first turn, also close the original prompt so the scheduler doesn't resurface it.
    if (step === 0 && prompt) {
      await supabase.from('pulse_prompts').update({
        answer_scale: opts.value ?? null,
        answered_at: new Date().toISOString(),
      }).eq('id', prompt.id);
    }

    setTurns(t => [...t, { role: 'question', text: active.text, question_key: active.question_key, kind: active.kind, options: active.options, scale: active.scale }, { role: 'answer', text: displayText }]);

    // Ask the edge function for the next step
    try {
      const { data, error } = await supabase.functions.invoke('pulse-next-step', {
        body: {
          step,
          language: i18n.language,
          lastResponse: {
            question: active.text,
            question_key: active.question_key,
            answer_value: opts.value ?? null,
            answer_label: answerLabel || null,
          },
        },
      });
      if (error) throw error;
      const next = data as { followUp: FollowUp | null; closingAction: ClosingAction };
      if (next?.followUp) {
        setCurrent(next.followUp);
        setStep(s => s + 1);
      } else {
        setCurrent(null);
        setClosing(next?.closingAction ?? { label: t('theraPulseCard.talkToThera'), route: '/support-chat?from=pulse', kind: 'thera' });
      }
    } catch (e) {
      console.error('pulse-next-step failed', e);
      setCurrent(null);
      setClosing({ label: t('theraPulseCard.talkToThera'), route: '/support-chat?from=pulse', kind: 'thera', copy: t('theraPulseCard.talkToTheraCopy') });
    } finally {
      setSaving(false);
      setShowCustom(false);
      setCustomText('');
      refresh();
    }
  };

  const submitCustom = async () => {
    const text = customText.trim();
    if (!text) return;
    await answer({ label: text, tags: ['custom'] });
  };

  const finish = (route?: string) => {
    if (route) navigate(route);
    setClosing(null);
    setCurrent(null);
    setTurns([]);
    toast({ title: t('theraPulseCard.thanksToastTitle'), description: t('theraPulseCard.thanksToastDescription') });
  };

  return (
    <motion.div initial={riseIn.initial} animate={riseIn.animate} transition={riseIn.transition}>
    <Card className="border-primary/30 bg-primary/[0.03]">
      <CardContent className="p-4 sm:p-5 space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2 text-xs font-medium text-primary">
            <TheralinkMark className="h-3.5 w-3.5" />
            {t('theraPulseCard.label')}
          </div>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label={t('theraPulseCard.dismissAriaLabel')}
            onClick={dismiss}
            className="h-7 w-7 text-muted-foreground hover:text-foreground"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>

        {/* Prior turns as small chips */}
        {turns.length > 0 && (
          <div className="space-y-1.5 text-[12px] text-muted-foreground">
            {turns.map((t, i) => (
              <div key={i} className={t.role === 'answer' ? 'text-foreground/80 pl-3' : 'font-medium'}>
                {t.role === 'answer' ? `↳ ${t.text}` : t.text}
              </div>
            ))}
          </div>
        )}

        {/* Active question */}
        {active && !closing && (
          <>
            <p className="text-sm sm:text-base text-foreground leading-snug">{active.text}</p>

            {active.kind === 'scale' && active.scale && (
              <>
                <div className="flex flex-wrap items-center gap-2">
                  {Array.from({ length: active.scale.max - active.scale.min + 1 }, (_, i) => active.scale!.min + i).map(n => (
                    <Button key={n} size="sm" variant="outline" disabled={saving} onClick={() => answer({ value: n })} className="h-9 w-9 rounded-full p-0">
                      {n}
                    </Button>
                  ))}
                </div>
                <div className="flex justify-between text-[11px] text-muted-foreground">
                  <span>{active.scale.low}</span>
                  <span>{active.scale.high}</span>
                </div>
              </>
            )}

            {(active.kind === 'chips' || active.kind === 'buttons') && active.options && (
              <div className="flex flex-wrap gap-2">
                {active.options.map((o, i) => (
                  <Button
                    key={i}
                    size="sm"
                    variant="outline"
                    disabled={saving}
                    onClick={() => answer({ label: o.label, value: o.value, tags: o.tags })}
                    className="rounded-full text-[12px] h-8"
                  >
                    {o.label}
                  </Button>
                ))}
                <Button size="sm" variant="ghost" disabled={saving} onClick={() => setShowCustom(v => !v)} className="rounded-full text-[12px] h-8">
                  {t('theraPulseCard.somethingElse')}
                </Button>
              </div>
            )}

            {showCustom && (
              <div className="flex gap-2">
                <input
                  autoFocus
                  value={customText}
                  onChange={(e) => setCustomText(e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Enter') submitCustom(); }}
                  placeholder={t('theraPulseCard.customPlaceholder')}
                  className="flex-1 rounded-md border border-input bg-background px-3 py-2 text-sm"
                  maxLength={200}
                />
                <Button size="sm" onClick={submitCustom} disabled={saving || !customText.trim()}>
                  {t('theraPulseCard.send')}
                </Button>
              </div>
            )}

            {saving && (
              <div className="flex items-center gap-2 text-[12px] text-muted-foreground">
                <BrandLoader className="h-3 w-3 animate-spin" /> {t('theraPulseCard.thinking')}
              </div>
            )}
          </>
        )}

        {/* Closing action */}
        {closing && (
          <div className="rounded-lg border border-primary/20 bg-background/60 p-3 space-y-2">
            {closing.copy && <p className="text-[13px] text-foreground/85 leading-snug">{closing.copy}</p>}
            <div className="flex items-center gap-2">
              <Button size="sm" onClick={() => finish(closing.route)} className="rounded-full">
                {closing.label} <ArrowRight className="ml-1 h-3 w-3" />
              </Button>
              <Button size="sm" variant="ghost" onClick={() => finish()} className="rounded-full text-muted-foreground">
                {t('theraPulseCard.notNow')}
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
    </motion.div>
  );
}
