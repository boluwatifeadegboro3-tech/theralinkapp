import { BrandLoader } from '@/components/BrandLoader';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { MessageCircleHeart, Check } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';
import { useAuth } from '@/lib/auth';
import { useProfileAutosave } from '@/hooks/useProfileAutosave';

/**
 * Inclusive language settings. Everything here is about *how* Theralink speaks
 * to this person. It never changes what they can do in the app, and every
 * option is optional. Saved automatically.
 */

// Pronoun values are stored and compared as literal English tokens (the
// backend prompt in supabase/functions/_shared/tone.ts checks against
// "prefer not to say" verbatim) — only the "prefer not to say" option's
// displayed label is translated; the pronoun tokens themselves stay in
// English since they're forwarded as-is to the AI regardless of UI language.
const PRONOUN_OPTIONS = [
  'she/her',
  'he/him',
  'they/them',
  'she/they',
  'he/they',
  'Prefer not to say',
];

export const TONE_OPTION_KEYS = [
  'plain_language',
  'gender_neutral',
  'no_toxic_positivity',
  'direct',
  'no_diagnosis_language',
  'shorter_replies',
  'gentle',
  'tough_love',
] as const;

export function ToneSettings() {
  const { t } = useTranslation('settings');
  const { user, profile, refreshProfile } = useAuth();
  const [pronouns, setPronouns] = useState('');
  const [nameToUse, setNameToUse] = useState('');
  const [tones, setTones] = useState<string[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    if (!profile || hydrated) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time hydration of editable local form state from async-loaded profile data; the fields must stay independently editable afterward, so this can't be derived purely during render
    setPronouns(((profile as any).pronouns as string) || '');
    setNameToUse(((profile as any).nickname as string) || '');
    const raw = (profile as any).tone_preferences;
    setTones(Array.isArray(raw) ? raw : []);
    setHydrated(true);
  }, [profile, hydrated]);

  const status = useProfileAutosave(
    hydrated ? user?.id : undefined,
    {
      pronouns: pronouns.trim() || null,
      nickname: nameToUse.trim().slice(0, 50) || null,
      tone_preferences: tones,
    },
    [pronouns, nameToUse, tones],
  );

  useEffect(() => {
    if (status === 'saved') refreshProfile?.();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status]);

  const MAX_TONES = 2;
  const toggleTone = (key: string) =>
    setTones((prev) => {
      if (prev.includes(key)) return prev.filter((t) => t !== key);
      if (prev.length >= MAX_TONES) return prev;
      return [...prev, key];
    });

  return (
    <Card>
      <CardHeader>
        <div className="flex items-start justify-between gap-3">
          <div>
            <CardTitle className="flex items-center gap-2">
              <MessageCircleHeart className="h-5 w-5 text-primary" />
              {t('tone.title')}
            </CardTitle>
            <CardDescription className="mt-1">
              {t('tone.description')}
            </CardDescription>
          </div>
          {status !== 'idle' && (
            <span
              className="flex shrink-0 items-center gap-1 text-xs text-muted-foreground"
              aria-live="polite"
            >
              {status === 'saving' ? (
                <>
                  <BrandLoader className="h-3 w-3 animate-spin" /> {t('tone.saving')}
                </>
              ) : (
                <>
                  <Check className="h-3 w-3 text-primary" /> {t('tone.saved')}
                </>
              )}
            </span>
          )}
        </div>
      </CardHeader>

      <CardContent className="space-y-6">
        <div className="space-y-2">
          <Label htmlFor="tone-name">{t('tone.nameLabel')}</Label>
          <Input
            id="tone-name"
            value={nameToUse}
            onChange={(e) => setNameToUse(e.target.value)}
            placeholder={t('tone.namePlaceholder')}
            maxLength={50}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="tone-pronouns">{t('tone.pronounsLabel')}</Label>
          <div className="flex flex-wrap gap-2">
            {PRONOUN_OPTIONS.map((p) => {
              const active = pronouns === p;
              const displayLabel = p === 'Prefer not to say' ? t('tone.preferNotToSay') : p;
              return (
                <button
                  key={p}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setPronouns(active ? '' : p)}
                  className={cn(
                    'rounded-full border px-3.5 py-1.5 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2',
                    active
                      ? 'border-primary bg-primary/10 text-foreground'
                      : 'border-border text-muted-foreground hover:border-primary/40 hover:text-foreground',
                  )}
                >
                  {displayLabel}
                </button>
              );
            })}
          </div>
          <Input
            id="tone-pronouns"
            value={PRONOUN_OPTIONS.includes(pronouns) ? '' : pronouns}
            onChange={(e) => setPronouns(e.target.value)}
            placeholder={t('tone.pronounsCustomPlaceholder')}
            maxLength={40}
            className="mt-2"
          />
        </div>

        <div className="space-y-3">
          <div>
            <Label>{t('tone.languagePrefsLabel')}</Label>
            <p className="text-xs text-muted-foreground mt-0.5">
              {t('tone.languagePrefsHint')}
            </p>
          </div>
          <div className="grid gap-2 sm:grid-cols-2">
            {TONE_OPTION_KEYS.map((key) => {
              const active = tones.includes(key);
              const disabled = !active && tones.length >= MAX_TONES;
              return (
                <button
                  key={key}
                  type="button"
                  aria-pressed={active}
                  aria-disabled={disabled}
                  disabled={disabled}
                  onClick={() => toggleTone(key)}
                  className={cn(
                    'rounded-xl border p-3 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2',
                    active
                      ? 'border-primary bg-primary/5'
                      : disabled
                        ? 'border-border opacity-40 cursor-not-allowed'
                        : 'border-border hover:border-primary/40',
                  )}
                >
                  <span className="flex items-center justify-between gap-2">
                    <span className="text-sm font-medium text-foreground">{t(`tone.options.${key}.label`)}</span>
                    {active && <Check className="h-4 w-4 shrink-0 text-primary" />}
                  </span>
                  <span className="mt-0.5 block text-xs text-muted-foreground">{t(`tone.options.${key}.hint`)}</span>
                </button>
              );
            })}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
