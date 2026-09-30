import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Shield, Loader2 } from 'lucide-react';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { useToast } from '@/hooks/use-toast';
import {
  resolveBetweenSessionOptions,
  resolveReviewCadenceOptions,
  type BetweenSessionModel,
  type ReviewCadence,
} from '@/lib/therapistBoundaries';

// Reusable card used inside TherapistSettingsView so therapists can update
// their boundaries after signup.
export function BoundariesCard() {
  const { t } = useTranslation('therapist');
  const BETWEEN_SESSION_OPTIONS = useMemo(() => resolveBetweenSessionOptions(t), [t]);
  const REVIEW_CADENCE_OPTIONS = useMemo(() => resolveReviewCadenceOptions(t), [t]);
  const { user } = useAuth();
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [model, setModel] = useState<BetweenSessionModel | ''>('');
  const [cadence, setCadence] = useState<ReviewCadence | ''>('');
  const [note, setNote] = useState('');

  useEffect(() => {
    if (!user) return;
    (async () => {
      const { data } = await supabase
        .from('profiles')
        .select('between_session_model, review_cadence, boundaries_public_note')
        .eq('id', user.id)
        .maybeSingle();
      if (data) {
        setModel(((data as any).between_session_model ?? '') as BetweenSessionModel | '');
        setCadence(((data as any).review_cadence ?? '') as ReviewCadence | '');
        setNote((data as any).boundaries_public_note ?? '');
      }
      setLoading(false);
    })();
  }, [user]);

  const handleSave = async () => {
    if (!user) return;
    if (!model || !cadence) {
      toast({
        title: t('boundariesCard.validationError'),
        variant: 'destructive',
      });
      return;
    }
    setSaving(true);
    const { error } = await supabase
      .from('profiles')
      .update({
        between_session_model: model,
        review_cadence: cadence,
        boundaries_public_note: note.trim().slice(0, 500) || null,
        boundaries_configured_at: new Date().toISOString(),
      } as any)
      .eq('id', user.id);
    setSaving(false);
    if (error) {
      toast({ title: t('boundariesCard.saveError'), description: error.message, variant: 'destructive' });
    } else {
      toast({ title: t('boundariesCard.saveSuccessTitle'), description: t('boundariesCard.saveSuccessDesc') });
    }
  };

  if (loading) {
    return (
      <div className="rounded-2xl border border-border bg-card p-5 flex items-center justify-center">
        <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-border bg-card p-5 space-y-5">
      <div>
        <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
          <Shield className="h-4 w-4 text-primary" /> {t('boundariesCard.heading')}
        </h3>
        <p className="text-xs text-muted-foreground mt-1">
          {t('boundariesCard.description')}
        </p>
      </div>

      <div className="space-y-2">
        <Label className="text-sm">{t('boundariesCard.modelQuestion')}</Label>
        <RadioGroup value={model} onValueChange={(v) => setModel(v as BetweenSessionModel)}>
          {BETWEEN_SESSION_OPTIONS.map((opt) => (
            <label
              key={opt.value}
              className="flex items-start gap-3 rounded-md border border-border p-3 cursor-pointer hover:bg-muted/40"
            >
              <RadioGroupItem value={opt.value} className="mt-0.5" />
              <div>
                <p className="text-sm font-medium text-foreground">{opt.label}</p>
                <p className="text-xs text-muted-foreground mt-0.5">{opt.description}</p>
              </div>
            </label>
          ))}
        </RadioGroup>
      </div>

      <div className="space-y-2">
        <Label className="text-sm">{t('boundariesCard.cadenceQuestion')}</Label>
        <RadioGroup value={cadence} onValueChange={(v) => setCadence(v as ReviewCadence)}>
          {REVIEW_CADENCE_OPTIONS.map((opt) => (
            <label
              key={opt.value}
              className="flex items-start gap-3 rounded-md border border-border p-3 cursor-pointer hover:bg-muted/40"
            >
              <RadioGroupItem value={opt.value} className="mt-0.5" />
              <div>
                <p className="text-sm font-medium text-foreground">{opt.label}</p>
                <p className="text-xs text-muted-foreground mt-0.5">{opt.clientCopy}</p>
              </div>
            </label>
          ))}
        </RadioGroup>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="boundaries_note" className="text-sm">
          {t('boundariesCard.noteLabel')}
        </Label>
        <Textarea
          id="boundaries_note"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder={t('boundariesCard.notePlaceholder')}
          rows={3}
          maxLength={500}
        />
        <p className="text-[11px] text-muted-foreground">{note.length}/500</p>
      </div>

      <Button size="sm" onClick={handleSave} disabled={saving}>
        {saving ? (
          <>
            <Loader2 className="h-3 w-3 mr-2 animate-spin" /> {t('boundariesCard.saving')}
          </>
        ) : (
          t('boundariesCard.saveBoundaries')
        )}
      </Button>
    </div>
  );
}
