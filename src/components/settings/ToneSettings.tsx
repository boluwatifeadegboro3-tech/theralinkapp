import { useEffect, useState } from 'react';
import { MessageCircleHeart, Check, Loader2 } from 'lucide-react';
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

const PRONOUN_OPTIONS = [
  'she/her',
  'he/him',
  'they/them',
  'she/they',
  'he/they',
  'Prefer not to say',
];

export const TONE_OPTIONS: { key: string; label: string; hint: string }[] = [
  {
    key: 'plain_language',
    label: 'Plain language',
    hint: 'No clinical or therapy jargon.',
  },
  {
    key: 'gender_neutral',
    label: 'Gender-neutral wording',
    hint: 'Avoid gendered words entirely.',
  },
  {
    key: 'no_toxic_positivity',
    label: 'Skip the cheerleading',
    hint: 'No "you\'ve got this" or forced brightness.',
  },
  {
    key: 'direct',
    label: 'Be direct with me',
    hint: 'Say the thing. Fewer soft openings.',
  },
  {
    key: 'no_diagnosis_language',
    label: 'Avoid diagnosis words',
    hint: 'Describe experiences, not labels.',
  },
  {
    key: 'shorter_replies',
    label: 'Keep replies short',
    hint: 'A few sentences, not paragraphs.',
  },
  {
    key: 'tough_love',
    label: "I'm okay with tough love",
    hint: 'Thera can be blunt when calling out a pattern will help more than comfort. Never during a safety conversation.',
  },
];

export function ToneSettings() {
  const { user, profile, refreshProfile } = useAuth();
  const [pronouns, setPronouns] = useState('');
  const [nameToUse, setNameToUse] = useState('');
  const [tones, setTones] = useState<string[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    if (!profile || hydrated) return;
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

  const toggleTone = (key: string) =>
    setTones((prev) => (prev.includes(key) ? prev.filter((t) => t !== key) : [...prev, key]));

  return (
    <Card>
      <CardHeader>
        <div className="flex items-start justify-between gap-3">
          <div>
            <CardTitle className="flex items-center gap-2">
              <MessageCircleHeart className="h-5 w-5 text-primary" />
              How Thera speaks to you
            </CardTitle>
            <CardDescription className="mt-1">
              Thera and your daily plans follow these. Change them any time.
            </CardDescription>
          </div>
          {status !== 'idle' && (
            <span
              className="flex shrink-0 items-center gap-1 text-xs text-muted-foreground"
              aria-live="polite"
            >
              {status === 'saving' ? (
                <>
                  <Loader2 className="h-3 w-3 animate-spin" /> Saving
                </>
              ) : (
                <>
                  <Check className="h-3 w-3 text-primary" /> Saved
                </>
              )}
            </span>
          )}
        </div>
      </CardHeader>

      <CardContent className="space-y-6">
        <div className="space-y-2">
          <Label htmlFor="tone-name">What should we call you?</Label>
          <Input
            id="tone-name"
            value={nameToUse}
            onChange={(e) => setNameToUse(e.target.value)}
            placeholder="Your name, a nickname, anything"
            maxLength={50}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="tone-pronouns">Your pronouns</Label>
          <div className="flex flex-wrap gap-2">
            {PRONOUN_OPTIONS.map((p) => {
              const active = pronouns === p;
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
                  {p}
                </button>
              );
            })}
          </div>
          <Input
            id="tone-pronouns"
            value={PRONOUN_OPTIONS.includes(pronouns) ? '' : pronouns}
            onChange={(e) => setPronouns(e.target.value)}
            placeholder="Or type your own"
            maxLength={40}
            className="mt-2"
          />
        </div>

        <div className="space-y-3">
          <div>
            <Label>Language preferences</Label>
            <p className="text-xs text-muted-foreground mt-0.5">
              Pick as many as fit. Leave blank if you have no preference.
            </p>
          </div>
          <div className="grid gap-2 sm:grid-cols-2">
            {TONE_OPTIONS.map(({ key, label, hint }) => {
              const active = tones.includes(key);
              return (
                <button
                  key={key}
                  type="button"
                  aria-pressed={active}
                  onClick={() => toggleTone(key)}
                  className={cn(
                    'rounded-xl border p-3 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2',
                    active
                      ? 'border-primary bg-primary/5'
                      : 'border-border hover:border-primary/40',
                  )}
                >
                  <span className="flex items-center justify-between gap-2">
                    <span className="text-sm font-medium text-foreground">{label}</span>
                    {active && <Check className="h-4 w-4 shrink-0 text-primary" />}
                  </span>
                  <span className="mt-0.5 block text-xs text-muted-foreground">{hint}</span>
                </button>
              );
            })}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
