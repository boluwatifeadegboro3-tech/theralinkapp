import { useSay } from '@/i18n/plain';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ShieldCheck } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { useToast } from '@/hooks/use-toast';
import { COPING_PLAN_FIELDS, emptyCopingPlan, hasAnyCopingContent, type CopingPlanValues } from './copingPlanFields';
import { LoadFailed } from '@/components/common/LoadFailed';
import { useLoadAttempt } from '@/hooks/useLoadAttempt';

/** Therapist-side editor for one client's personal coping plan. */
export function CopingPlanEditor({ clientUserId }: { clientUserId: string }) {
  const say = useSay();
  const { t } = useTranslation('therapist');
  const { user } = useAuth();
  const { toast } = useToast();
  const [values, setValues] = useState<CopingPlanValues>(emptyCopingPlan());
  const [baseline, setBaseline] = useState('');
  const [exists, setExists] = useState(false);
  const [saving, setSaving] = useState(false);
  const [open, setOpen] = useState(false);

  const { failed: loadFailed, setFailed: setLoadFailed, attempt, retry } = useLoadAttempt();

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    (async () => {
      const { data, error } = await supabase
        .from('therapist_coping_plans')
        .select('*')
        .eq('therapist_user_id', user.id)
        .eq('client_user_id', clientUserId)
        .maybeSingle();
      if (cancelled) return;
      setLoadFailed(!!error);
      if (error) return;
      const next = emptyCopingPlan();
      if (data) {
        for (const f of COPING_PLAN_FIELDS) next[f.key] = (data as Record<string, string | null>)[f.key] ?? '';
        setExists(true);
      }
      setValues(next);
      setBaseline(JSON.stringify(next));
    })();
    return () => { cancelled = true; };
  }, [user, clientUserId, attempt, setLoadFailed]);

  const dirty = JSON.stringify(values) !== baseline;

  const save = async () => {
    if (!user || !hasAnyCopingContent(values)) return;
    setSaving(true);
    const row = { therapist_user_id: user.id, client_user_id: clientUserId, ...Object.fromEntries(
      COPING_PLAN_FIELDS.map((f) => [f.key, values[f.key].trim() || null]),
    ) };
    const { error } = await supabase.from('therapist_coping_plans').upsert(row, { onConflict: 'therapist_user_id,client_user_id' });
    setSaving(false);
    if (error) {
      toast({ title: t('copingPlan.saveFailed', 'Could not save the coping plan'), variant: 'destructive' });
      return;
    }
    setExists(true);
    setBaseline(JSON.stringify(values));
    toast({ title: t('copingPlan.saved', 'Coping plan shared with your client') });
  };

  return (
    <Card>
      <CardHeader className="pb-2 pt-4 px-4">
        <CardTitle className="text-sm flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 text-primary" />
          {t('copingPlan.heading', 'Personal coping plan')}
        </CardTitle>
        <p className="text-xs text-muted-foreground">
          {exists
            ? t('copingPlan.sharedNote', 'Your client can open this plan from My therapist.')
            : t('copingPlan.emptyNote', 'Write a plan together for harder moments. Your client sees it once you save.')}
        </p>
      </CardHeader>
      <CardContent className="px-4 pb-4 space-y-4">
        {loadFailed ? <LoadFailed onRetry={retry} /> : !open ? (
          <Button variant="outline" size="sm" onClick={() => setOpen(true)}>
            {exists ? t('copingPlan.edit', 'View or edit plan') : t('copingPlan.create', 'Create coping plan')}
          </Button>
        ) : (
          <>
            {COPING_PLAN_FIELDS.map((f) => (
              <div key={f.key} className="space-y-1.5">
                <Label htmlFor={`cp-${f.key}`} className="text-sm font-medium">{t(`copingPlan.fields.${f.key}.label`, say(f.label))}</Label>
                <p className="text-xs text-muted-foreground">{t(`copingPlan.fields.${f.key}.hint`, say(f.hint))}</p>
                <Textarea
                  id={`cp-${f.key}`}
                  rows={3}
                  maxLength={2000}
                  value={values[f.key]}
                  onChange={(e) => setValues((v) => ({ ...v, [f.key]: e.target.value }))}
                />
              </div>
            ))}
            <div className="flex justify-end gap-2">
              <Button variant="ghost" size="sm" onClick={() => setOpen(false)}>{t('copingPlan.close', 'Close')}</Button>
              <Button size="sm" onClick={save} disabled={saving || !dirty || !hasAnyCopingContent(values)}>
                {saving ? t('copingPlan.saving', 'Saving…') : t('copingPlan.save', 'Save and share')}
              </Button>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}
