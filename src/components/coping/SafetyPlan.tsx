import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { BrandLoader } from '@/components/BrandLoader';
import { LoadFailed } from '@/components/common/LoadFailed';
import { UnsavedChangesDialog } from '@/components/common/UnsavedChangesDialog';
import { Textarea } from '@/components/ui/textarea';
import { useLoadAttempt } from '@/hooks/useLoadAttempt';
import { useUnsavedChangesGuard } from '@/hooks/useUnsavedChangesGuard';
import { toast } from '@/hooks/use-toast';
import { useSay } from '@/i18n/plain';
import { format } from '@/lib/dateFormat';
import { notifySaveFailed } from '@/lib/notifySaveFailed';
import { SAFETY_PLAN_FIELDS, hasPlan, loadSafetyPlan, planChanges, saveSafetyPlanAsClient, saveSafetyPlanAsTherapist, toPlanValues, type SafetyPlanValues } from './safetyPlan';

const pill = 'inline-flex min-h-[52px] w-full items-center justify-center rounded-full px-6 text-center text-[16px] font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-60';

interface Props {
  viewer: 'therapist' | 'client';
  therapistId: string;
  clientId: string;
  /** The other person's name. */
  otherName: string;
  /** Told when there is typed work not saved yet, for a page that closes around this. */
  onTyping?: (typed: boolean) => void;
}

/** One safety plan, read and changed by the two people who made it. */
export function SafetyPlan({ viewer, therapistId, clientId, otherName, onTyping }: Props) {
  const say = useSay();
  const { t } = useTranslation('common');
  const [stored, setStored] = useState<SafetyPlanValues | null>(null);
  const [updatedAt, setUpdatedAt] = useState<string | null>(null);
  const [values, setValues] = useState<SafetyPlanValues>(toPlanValues(null));
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const { failed, setFailed, attempt, retry } = useLoadAttempt();

  useEffect(() => {
    let active = true;
    loadSafetyPlan(therapistId, clientId).then(({ row, error }) => {
      if (!active) return;
      setFailed(!!error);
      if (error) return;
      const loaded = toPlanValues(row);
      setStored(loaded);
      setValues(loaded);
      setUpdatedAt(row?.updated_at ?? null);
      setEditing(viewer === 'therapist' && !hasPlan(loaded));
    }, () => { if (active) setFailed(true); });
    return () => { active = false; };
  }, [therapistId, clientId, viewer, attempt, setFailed]);

  const changes = stored ? planChanges(stored, values) : {};
  const dirty = editing && Object.keys(changes).length > 0;
  const guard = useUnsavedChangesGuard(dirty);
  useEffect(() => { onTyping?.(dirty); }, [dirty, onTyping]);

  const save = async () => {
    if (!dirty || saving) return;
    setSaving(true);
    const ok = await (viewer === 'therapist' ? saveSafetyPlanAsTherapist(therapistId, clientId, changes) : saveSafetyPlanAsClient(therapistId, changes)).catch(() => false);
    setSaving(false);
    if (!ok) { notifySaveFailed(); return; }
    setStored(values);
    setUpdatedAt(new Date().toISOString());
    setEditing(false);
    toast({ title: say('Saved') });
  };

  if (failed) return <LoadFailed onRetry={retry} />;
  if (!stored) return <BrandLoader />;

  if (editing) {
    return (
      <div className="space-y-6">
        {viewer === 'therapist' && <p className="text-[15px] leading-relaxed text-muted-foreground">{say('Write it together, in their own words. {{name}} sees it when you save.', { name: otherName })}</p>}
        {SAFETY_PLAN_FIELDS.map((f) => (
          <div key={f.key}>
            <label htmlFor={`sp-${f.key}`} className="mb-2 block text-[15px] font-semibold text-foreground">{say(f.label)}</label>
            <Textarea id={`sp-${f.key}`} rows={3} maxLength={2000} value={values[f.key]} aria-describedby={`sp-${f.key}-hint`} onChange={(e) => setValues((v) => ({ ...v, [f.key]: e.target.value }))} className="rounded-2xl bg-card text-[16px] leading-relaxed" />
            <p id={`sp-${f.key}-hint`} className="mt-1.5 text-[14px] text-muted-foreground">{say(f.hint)}</p>
          </div>
        ))}
        <div className="space-y-3">
          <button type="button" className={`${pill} bg-forest text-forest-foreground hover:opacity-90`} disabled={saving || !dirty || !hasPlan(values)} onClick={save}>{saving ? say('Saving…') : say('Save')}</button>
          {hasPlan(stored) && <button type="button" className={`${pill} border border-border text-foreground hover:bg-muted/50`} disabled={saving} onClick={() => { setValues(stored); setEditing(false); }}>{say('Cancel')}</button>}
        </div>
        <UnsavedChangesDialog guard={guard} />
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {updatedAt && <p className="text-[15px] text-muted-foreground">{say('Made with {{name}}. Last changed {{date}}.', { name: otherName, date: format(new Date(updatedAt), 'd MMMM') })}</p>}
      <dl className="divide-y divide-border overflow-hidden rounded-3xl border border-card-border bg-card">
        {SAFETY_PLAN_FIELDS.filter((f) => stored[f.key].trim()).map((f) => (
          <div key={f.key} className="px-5 py-4">
            <dt className="text-[16px] font-semibold text-foreground">{say(f.label)}</dt>
            <dd className="mt-1 whitespace-pre-line break-words text-[16px] leading-relaxed text-foreground/85">{stored[f.key]}</dd>
          </div>
        ))}
      </dl>
      <div className="space-y-3">
        {viewer === 'client' && <Link to="/get-help" className={`${pill} bg-destructive text-destructive-foreground hover:opacity-90`}>{t('common:nav.getHelpNow')}</Link>}
        <button type="button" className={`${pill} border border-border text-foreground hover:bg-muted/50`} onClick={() => setEditing(true)}>{viewer === 'client' ? say('Change my plan') : say('Change')}</button>
      </div>
      {viewer === 'client' && <p className="text-center text-[14px] text-muted-foreground">{say('You can change this at any time. {{name}} sees what you change.', { name: otherName })}</p>}
    </div>
  );
}
