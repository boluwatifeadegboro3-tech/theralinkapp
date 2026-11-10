import { BrandLoader } from '@/components/BrandLoader';
import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Shield, MoonStar } from 'lucide-react';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Card, CardContent } from '@/components/ui/card';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { useToast } from '@/hooks/use-toast';
import {
  resolveBetweenSessionOptions,
  resolveReviewCadenceOptions,
  type BetweenSessionModel,
  type ReviewCadence,
} from '@/lib/therapistBoundaries';

interface QuietHours {
  enabled: boolean;
  start_time: string;
  end_time: string;
  timezone: string;
}

const DEFAULT_QUIET_HOURS: QuietHours = {
  enabled: false,
  start_time: '21:00',
  end_time: '08:00',
  timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC',
};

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
  const [quietHours, setQuietHours] = useState<QuietHours>(DEFAULT_QUIET_HOURS);

  useEffect(() => {
    if (!user) return;
    (async () => {
      let { data, error: loadError } = await supabase
        .from('profiles')
        .select('between_session_model, review_cadence, boundaries_public_note, messaging_quiet_hours')
        .eq('id', user.id)
        .maybeSingle();
      // Quiet hours may not exist in the database yet; still load the rest.
      if (loadError && /messaging_quiet_hours/.test(loadError.message)) {
        ({ data } = await supabase
          .from('profiles')
          .select('between_session_model, review_cadence, boundaries_public_note')
          .eq('id', user.id)
          .maybeSingle());
      }
      if (data) {
        setModel(((data as any).between_session_model ?? '') as BetweenSessionModel | '');
        setCadence(((data as any).review_cadence ?? '') as ReviewCadence | '');
        setNote((data as any).boundaries_public_note ?? '');
        const qh = (data as any).messaging_quiet_hours;
        if (qh && typeof qh === 'object') {
          setQuietHours({
            enabled: !!qh.enabled,
            start_time: qh.start_time || DEFAULT_QUIET_HOURS.start_time,
            end_time: qh.end_time || DEFAULT_QUIET_HOURS.end_time,
            timezone: qh.timezone || DEFAULT_QUIET_HOURS.timezone,
          });
        }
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
    const base = {
      between_session_model: model,
      review_cadence: cadence,
      boundaries_public_note: note.trim().slice(0, 500) || null,
      boundaries_configured_at: new Date().toISOString(),
    };
    let { error } = await supabase
      .from('profiles')
      .update({ ...base, messaging_quiet_hours: quietHours as any } as any)
      .eq('id', user.id);
    if (error && /messaging_quiet_hours/.test(error.message)) {
      ({ error } = await supabase.from('profiles').update(base as any).eq('id', user.id));
    }
    setSaving(false);
    if (error) {
      toast({ title: t('boundariesCard.saveError'), description: error.message, variant: 'destructive' });
    } else {
      toast({ title: t('boundariesCard.saveSuccessTitle'), description: t('boundariesCard.saveSuccessDesc') });
    }
  };

  if (loading) {
    return (
      <Card>
        <CardContent className="p-5 flex items-center justify-center">
          <BrandLoader className="h-4 w-4 animate-spin text-muted-foreground" />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
    <CardContent className="p-5 space-y-5">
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

      <div className="space-y-3 rounded-xl border border-border p-3">
        <div className="flex items-center justify-between gap-4">
          <div>
            <Label htmlFor="quiet_hours_enabled" className="text-sm flex items-center gap-1.5">
              <MoonStar className="h-3.5 w-3.5 text-primary" /> {t('boundariesCard.quietHours.heading')}
            </Label>
            <p className="text-xs text-muted-foreground mt-0.5">
              {t('boundariesCard.quietHours.description')}
            </p>
          </div>
          <Switch
            id="quiet_hours_enabled"
            checked={quietHours.enabled}
            onCheckedChange={(checked) => setQuietHours((prev) => ({ ...prev, enabled: checked }))}
          />
        </div>
        {quietHours.enabled && (
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label htmlFor="quiet_hours_start" className="text-xs text-muted-foreground">
                {t('boundariesCard.quietHours.from')}
              </Label>
              <Input
                id="quiet_hours_start"
                type="time"
                value={quietHours.start_time}
                onChange={(e) => setQuietHours((prev) => ({ ...prev, start_time: e.target.value }))}
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="quiet_hours_end" className="text-xs text-muted-foreground">
                {t('boundariesCard.quietHours.to')}
              </Label>
              <Input
                id="quiet_hours_end"
                type="time"
                value={quietHours.end_time}
                onChange={(e) => setQuietHours((prev) => ({ ...prev, end_time: e.target.value }))}
              />
            </div>
            <p className="col-span-2 text-[11px] text-muted-foreground">
              {t('boundariesCard.quietHours.timezoneNote', { timezone: quietHours.timezone })}
            </p>
          </div>
        )}
      </div>

      <Button size="sm" onClick={handleSave} disabled={saving}>
        {saving ? (
          <>
            <BrandLoader className="h-3 w-3 mr-2 animate-spin" /> {t('boundariesCard.saving')}
          </>
        ) : (
          t('boundariesCard.saveBoundaries')
        )}
      </Button>
    </CardContent>
    </Card>
  );
}
