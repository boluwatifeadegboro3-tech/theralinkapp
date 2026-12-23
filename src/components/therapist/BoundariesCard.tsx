import { BrandLoader } from '@/components/BrandLoader';
import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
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
import { LoadFailed } from '@/components/common/LoadFailed';
import { useLoadAttempt } from '@/hooks/useLoadAttempt';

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
/** `messagingToggle` renders first, in the same card as quiet hours. */
export function BoundariesCard({ messagingToggle }: { messagingToggle?: ReactNode } = {}) {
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

  const { failed: loadFailed, setFailed: setLoadFailed, attempt, retry } = useLoadAttempt();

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
        ({ data, error: loadError } = await supabase
          .from('profiles')
          .select('between_session_model, review_cadence, boundaries_public_note')
          .eq('id', user.id)
          .maybeSingle());
      }
      setLoadFailed(!!loadError);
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
  }, [user, attempt, setLoadFailed]);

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

  const kicker = 'px-1 text-[10.5px] font-bold uppercase tracking-[0.14em] text-muted-foreground';
  const card = 'overflow-hidden rounded-[20px] border border-card-border bg-card';
  const SHORT_MODEL: Record<string, { label: string; description: string }> = {
    pre_session_only: { label: t('boundariesCard.short.reflectionOnly', 'Reflection only'), description: t('boundariesCard.short.reflectionOnlyDesc', 'I review only what comes up in our sessions.') },
    reviews_summaries: { label: t('boundariesCard.short.reviewsSummaries', 'Summaries before appointments'), description: t('boundariesCard.short.reviewsSummariesDesc', 'I read the brief before each session, not every entry.') },
    occasional: { label: t('boundariesCard.short.occasional', 'Occasional checks'), description: t('boundariesCard.short.occasionalDesc', 'I may look at shared entries between sessions.') },
    per_client: { label: t('boundariesCard.short.perClient', 'Decide per client'), description: t('boundariesCard.short.perClientDesc', 'I agree this with each client.') },
  };
  const SHORT_CADENCE: Record<string, string> = {
    before_appointments: t('boundariesCard.short.beforeAppointments', 'Before appointments'),
    weekly: t('boundariesCard.short.weekly', 'Weekly'),
    on_demand: t('boundariesCard.short.onDemand', 'When I choose'),
    never: t('boundariesCard.short.never', 'Never'),
  };
  const modelLine = BETWEEN_SESSION_OPTIONS.find((o) => o.value === model)?.description;
  const cadenceLine = REVIEW_CADENCE_OPTIONS.find((o) => o.value === cadence)?.clientCopy;

  if (loadFailed) return <LoadFailed onRetry={() => { setLoading(true); retry(); }} />;

  if (loading) {
    return (
      <div className="flex items-center justify-center rounded-[20px] border border-card-border bg-card p-6">
        <BrandLoader className="h-4 w-4" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Messages from clients: on/off and quiet hours together */}
      <section className="space-y-2" aria-labelledby="mb-messages">
        <h3 id="mb-messages" className={kicker}>{t('boundariesCard.sections.messages', 'Messages from clients')}</h3>
        <div className={card}>
          {messagingToggle}
          <div className={`flex items-center justify-between gap-4 px-4 py-3.5 ${messagingToggle ? 'border-t border-border' : ''}`}>
            <div>
              <Label htmlFor="quiet_hours_enabled" className="text-[15px] font-semibold">{t('boundariesCard.quietHours.heading')}</Label>
              <p className="mt-0.5 text-[12.5px] text-muted-foreground">{t('boundariesCard.quietHours.description')}</p>
            </div>
            <Switch
              id="quiet_hours_enabled"
              checked={quietHours.enabled}
              onCheckedChange={(checked) => setQuietHours((prev) => ({ ...prev, enabled: checked }))}
            />
          </div>
          {quietHours.enabled && (
            <div className="grid grid-cols-2 gap-2 px-4 pb-4">
              <div className="space-y-1">
                <Label htmlFor="quiet_hours_start" className="text-[11px] text-muted-foreground">{t('boundariesCard.quietHours.from')}</Label>
                <Input id="quiet_hours_start" type="time" className="h-11 rounded-[14px]" value={quietHours.start_time} onChange={(e) => setQuietHours((prev) => ({ ...prev, start_time: e.target.value }))} />
              </div>
              <div className="space-y-1">
                <Label htmlFor="quiet_hours_end" className="text-[11px] text-muted-foreground">{t('boundariesCard.quietHours.to')}</Label>
                <Input id="quiet_hours_end" type="time" className="h-11 rounded-[14px]" value={quietHours.end_time} onChange={(e) => setQuietHours((prev) => ({ ...prev, end_time: e.target.value }))} />
              </div>
              <p className="col-span-2 text-[11.5px] text-muted-foreground">{t('boundariesCard.quietHours.timezoneNote', { timezone: quietHours.timezone })}</p>
            </div>
          )}
        </div>
      </section>

      {/* How you work between sessions */}
      <section className="space-y-2" aria-labelledby="mb-model">
        <h3 id="mb-model" className={kicker}>{t('boundariesCard.sections.model', 'How you work between sessions')}</h3>
        <RadioGroup value={model} onValueChange={(v) => setModel(v as BetweenSessionModel)} aria-labelledby="mb-model" className={`${card} gap-0`}>
          {BETWEEN_SESSION_OPTIONS.map((opt, i) => (
            <label key={opt.value} className={`flex cursor-pointer items-start gap-3 px-4 py-3 hover:bg-muted/40 ${i > 0 ? 'border-t border-border' : ''}`}>
              <RadioGroupItem value={opt.value} className="mt-0.5" aria-label={SHORT_MODEL[opt.value]?.label ?? opt.label} />
              <span>
                <span className="block text-[14.5px] font-medium text-foreground">{SHORT_MODEL[opt.value]?.label ?? opt.label}</span>
                <span className="mt-0.5 block text-[12.5px] text-muted-foreground">{SHORT_MODEL[opt.value]?.description ?? opt.description}</span>
              </span>
            </label>
          ))}
        </RadioGroup>
      </section>

      {/* How often you review, and an optional note */}
      <section className="space-y-2" aria-labelledby="mb-cadence">
        <h3 id="mb-cadence" className={kicker}>{t('boundariesCard.sections.cadence', 'How often you review')}</h3>
        <div className={`${card} p-4`}>
          <div role="radiogroup" aria-labelledby="mb-cadence" className="flex flex-wrap gap-1.5">
            {REVIEW_CADENCE_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                role="radio"
                aria-checked={cadence === opt.value}
                onClick={() => setCadence(opt.value)}
                className={`rounded-full px-3 py-2 text-[13px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${cadence === opt.value ? 'bg-forest text-forest-foreground' : 'bg-muted text-foreground/80 hover:bg-muted/70'}`}
              >
                {SHORT_CADENCE[opt.value] ?? opt.label}
              </button>
            ))}
          </div>
          <Label htmlFor="boundaries_note" className="mt-4 block text-[12.5px] text-muted-foreground">{t('boundariesCard.noteLabel')}</Label>
          <Textarea id="boundaries_note" value={note} onChange={(e) => setNote(e.target.value)} placeholder={t('boundariesCard.notePlaceholder')} rows={2} maxLength={500} className="mt-1 rounded-[14px] text-[14px]" />
          <p className="mt-1 text-right text-[11px] text-muted-foreground">{note.length}/500</p>
        </div>
      </section>

      {/* What clients are told, from the choices above */}
      <section className="space-y-2" aria-labelledby="mb-preview">
        <h3 id="mb-preview" className={kicker}>{t('boundariesCard.sections.preview', 'What your clients see')}</h3>
        <div className="rounded-[20px] bg-forest p-4 text-forest-foreground" aria-live="polite">
          <p className="text-[10.5px] font-bold uppercase tracking-[0.14em] opacity-75">{t('boundariesCard.previewKicker', 'On your profile and in chat')}</p>
          <p className="mt-2 text-[14.5px] leading-relaxed">
            {[modelLine, cadenceLine, quietHours.enabled ? t('boundariesCard.previewQuiet', 'Messages are paused {{from}} to {{to}}.', { from: quietHours.start_time, to: quietHours.end_time }) : null, t('boundariesCard.previewHelp', 'In an emergency, use Get help now.')].filter(Boolean).join(' ')}
          </p>
          {note.trim() && <p className="mt-2 text-[13.5px] italic opacity-90">"{note.trim()}"</p>}
        </div>
      </section>

      <Button onClick={handleSave} disabled={saving} className="h-[48px] w-full rounded-full text-[15px] font-semibold">
        {saving ? <><BrandLoader className="mr-2 h-3 w-3" /> {t('boundariesCard.saving')}</> : t('boundariesCard.saveChanges', 'Save changes')}
      </Button>
    </div>
  );
}
