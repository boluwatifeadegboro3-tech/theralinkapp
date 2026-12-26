import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Trans, useTranslation } from 'react-i18next';
import { ArrowRight, Check } from 'lucide-react';
import { BrandLoader } from '@/components/BrandLoader';
import { TheralinkLogo } from '@/components/TheralinkLogo';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { invokeFn } from '@/lib/invokeFn';
import { toast } from '@/hooks/use-toast';

interface Chip {
  key: string;
  label: string;
  experienceId?: string;
  custom?: boolean;
}

const CHIPS: Chip[] = [
  { key: 'anxiety', label: 'Anxiety', experienceId: 'mind_wont_switch_off' },
  { key: 'stress', label: 'Stress', experienceId: 'feel_overwhelmed' },
  { key: 'burnout', label: 'Burnout', experienceId: 'burnt_out' },
  { key: 'relationship', label: 'Relationship', experienceId: 'worried_about_relationship' },
  { key: 'grief', label: 'Grief', experienceId: 'grieving_someone' },
  { key: 'work', label: 'Work', experienceId: 'work_stressing_me' },
  { key: 'family', label: 'Family', experienceId: 'conflict_with_family' },
  { key: 'loneliness', label: 'Loneliness', experienceId: 'feel_lonely' },
  { key: 'other', label: 'Something else', custom: true },
];

/** Home's first card for someone who has not chosen what they are going through yet. */
export function CarryingStage({
  initialIds,
  initialCustom,
  onSaved,
}: {
  initialIds: string[];
  initialCustom: string[];
  onSaved: () => Promise<void>;
}) {
  const { t, i18n } = useTranslation('dashboard');
  const { user } = useAuth();
  const navigate = useNavigate();
  const initiallySelected = useMemo(() => {
    const set = new Set<string>();
    for (const c of CHIPS) {
      if (c.experienceId && initialIds.includes(c.experienceId)) set.add(c.key);
    }
    if (initialCustom.length > 0) set.add('other');
    return set;
  }, [initialIds, initialCustom]);

  const [selected, setSelected] = useState<Set<string>>(initiallySelected);
  const [customText, setCustomText] = useState(initialCustom[0] ?? '');
  const [saving, setSaving] = useState(false);

  const toggle = (key: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const canContinue = selected.size > 0 && !(selected.has('other') && customText.trim().length === 0);

  const handleContinue = async () => {
    if (!user || !canContinue || saving) return;
    setSaving(true);
    try {
      // Replace, don't merge. the user's current pick IS the truth.
      const experienceIds = CHIPS
        .filter((c) => selected.has(c.key) && c.experienceId)
        .map((c) => c.experienceId!);
      const customs = selected.has('other') && customText.trim()
        ? [customText.trim().slice(0, 80)]
        : [];
      const eventDetail = {
        customText: customs[0],
        lifeExperienceIds: experienceIds,
        customEntries: customs,
      };

      const { error } = await supabase
        .from('profiles')
        .update({
          life_experiences: experienceIds as any,
          custom_focus_areas: customs as any,
          life_experiences_prompted_at: new Date().toISOString(),
          focus_areas_updated_at: new Date().toISOString(),
        } as any)
        .eq('id', user.id);
      if (error) throw error;

      // Mark today's cached plan stale so useFocusActionPlan's own load()
      // path (e.g. a returning user with an existing cache hit) re-fetches
      // instead of showing yesterday's plan — same key QuickCheckInCard sets
      // after a check-in.
      try {
        localStorage.setItem('theralink:focus-plan-dirty', new Date().toISOString().slice(0, 10));
      } catch { /* ignore */ }

      // Regenerate before switching stages so the path opens with actions
      // shaped around the new carrying tags, not yesterday's cached plan.
      await invokeFn('generate-focus-plan', {
          force: true,
          local_hour: new Date().getHours(),
          custom_text: customs[0],
          life_experiences: experienceIds,
          custom_focus_areas: customs,
          language: i18n.language,
      });
      // Refresh the shared intelligence profile so downstream surfaces see
      // the updated carrying snapshot immediately.
      supabase.functions
        .invoke('update-intelligence-profile', { body: {} })
        .catch(() => {});
      try {
        window.dispatchEvent(new CustomEvent('theralink:life-context-saved', { detail: eventDetail }));
      } catch {}


      await onSaved();
    } catch (e: any) {
      toast({
        variant: 'destructive',
        title: t('todaysFocus.carrying.saveErrorTitle'),
        description: e?.message ?? t('todaysFocus.carrying.pleaseTryAgain'),
      });
    } finally {
      setSaving(false);
    }
  };


  return (
    <div>
      <div className="flex items-center gap-3 mb-3">
        <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
          <TheralinkLogo size="sm" />
        </div>
        <div className="min-w-0">
          <p className="eyebrow" style={{ color: 'hsl(var(--sage))' }}>{t('todaysFocus.carrying.eyebrow')}</p>
          <h3 className="font-display font-light text-lg text-foreground leading-tight">
            <Trans i18nKey="todaysFocus.carrying.heading" t={t}>
              What are you <em className="text-gold-ink not-italic italic">carrying?</em>
            </Trans>
          </h3>
        </div>
      </div>

      <p className="text-sm text-foreground/85 leading-snug mb-4">
        {t('todaysFocus.carrying.subtitle')}
      </p>

      <div className="flex flex-wrap gap-2 mb-3">
        {CHIPS.map((chip) => {
          const active = selected.has(chip.key);
          return (
            <button
              key={chip.key}
              type="button"
              onClick={() => (chip.custom ? navigate('/profile/focus-areas?returnTo=/dashboard') : toggle(chip.key))}
              className={`px-3.5 py-2 rounded-full text-sm transition-all border ${
                active
                  ? 'bg-primary text-primary-foreground border-primary shadow-sm'
                  : 'bg-background/70 text-foreground/80 border-border/60 hover:border-primary/40'
              }`}
            >
              {active && <Check className="h-3.5 w-3.5 inline -mt-0.5 mr-1" />}
              {t(`todaysFocus.carrying.chips.${chip.key}`)}
            </button>
          );
        })}
      </div>

      {selected.has('other') && (
        <input
          type="text"
          value={customText}
          onChange={(e) => setCustomText(e.target.value.slice(0, 80))}
          placeholder={t('todaysFocus.carrying.customPlaceholder')}
          className="w-full rounded-lg border border-border/60 bg-background/80 px-3 py-2 text-sm mb-3 focus:outline-none focus:border-primary"
          maxLength={80}
        />
      )}

      <button
        type="button"
        disabled={!canContinue || saving}
        onClick={handleContinue}
        className="w-full inline-flex items-center justify-between gap-3 rounded-xl bg-primary text-primary-foreground px-4 py-3 text-sm font-medium hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
      >
        <span>{saving ? t('todaysFocus.carrying.saving') : t('todaysFocus.carrying.continue')}</span>
        {saving ? <BrandLoader className="h-4 w-4 animate-spin" /> : <ArrowRight className="h-4 w-4" />}
      </button>
    </div>
  );
}
