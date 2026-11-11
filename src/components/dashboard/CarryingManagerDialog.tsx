import { BrandLoader } from '@/components/BrandLoader';
import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { Plus, X } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { toast } from '@/hooks/use-toast';
import { focusAreaLabel, isKnownExperienceId } from '@/lib/lifeExperiences';

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  ids: string[];
  customEntries: string[];
  /** Called after a successful save so the card can refresh and re-shape the day. */
  onSaved: (next: { ids: string[]; customEntries: string[] }) => void | Promise<void>;
}

/**
 * The full list of everything the user is carrying, with the ability to
 * remove an item, add a new one in their own words, and save. Replaces the
 * old "+N more" chip, which showed a count and led nowhere.
 */
export function CarryingManagerDialog({ open, onOpenChange, ids, customEntries, onSaved }: Props) {
  const { t } = useTranslation(['dashboard', 'common']);
  const { user } = useAuth();
  const navigate = useNavigate();
  const [workingIds, setWorkingIds] = useState<string[]>(ids);
  const [workingCustom, setWorkingCustom] = useState<string[]>(customEntries);
  const [draft, setDraft] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- resetting the dialog's editable draft fields when it opens; these are also user-edited afterward (onChange handlers), so not purely derivable during render
      setWorkingIds(ids.filter(isKnownExperienceId));
      setWorkingCustom(customEntries.filter(Boolean));
      setDraft('');
    }
  }, [open, ids, customEntries]);

  const rows = useMemo(
    () => [
      ...workingIds.map((id) => ({ key: `id:${id}`, label: focusAreaLabel(t, id), id, custom: false as const })),
      ...workingCustom.map((c) => ({ key: `c:${c}`, label: c, id: c, custom: true as const })),
    ],
    [workingIds, workingCustom, t],
  );

  const addDraft = () => {
    const value = draft.trim().slice(0, 80);
    if (!value) return;
    if (workingCustom.some((c) => c.toLowerCase() === value.toLowerCase())) {
      setDraft('');
      return;
    }
    setWorkingCustom((prev) => [...prev, value]);
    setDraft('');
  };

  const save = async () => {
    if (!user || saving) return;
    setSaving(true);
    try {
      const { error } = await supabase
        .from('profiles')
        .update({
          life_experiences: workingIds as any,
          custom_focus_areas: workingCustom as any,
          life_experiences_prompted_at: new Date().toISOString(),
          focus_areas_updated_at: new Date().toISOString(),
        } as any)
        .eq('id', user.id);
      if (error) throw error;
      try {
        localStorage.setItem('theralink:focus-plan-dirty', new Date().toISOString().slice(0, 10));
      } catch { /* ignore */ }
      // Close as soon as the list is saved. Rebuilding the day's steps is an
      // AI call that can take a while — it happens quietly behind the card.
      onOpenChange(false);
      void Promise.resolve(onSaved({ ids: workingIds, customEntries: workingCustom })).catch(() => undefined);
    } catch (e: any) {
      toast({
        variant: 'destructive',
        title: t('carryingManagerDialog.saveErrorTitle'),
        description: e?.message ?? t('carryingManagerDialog.saveErrorFallback'),
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>{t('carryingManagerDialog.title')}</DialogTitle>
          <DialogDescription>
            {t('carryingManagerDialog.description')}
          </DialogDescription>
        </DialogHeader>

        <ul className="max-h-64 space-y-1.5 overflow-y-auto overscroll-contain pr-0.5">
          {rows.length === 0 && (
            <li className="rounded-lg border border-border px-3 py-3 text-sm text-muted-foreground">
              {t('carryingManagerDialog.emptyState')}
            </li>
          )}
          {rows.map((row) => (
            <li
              key={row.key}
              className="flex items-center justify-between gap-2 rounded-lg border border-border bg-muted/40 px-3 py-2"
            >
              <span className="min-w-0 flex-1 truncate text-sm text-foreground">{row.label}</span>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label={t('carryingManagerDialog.removeLabel', { label: row.label })}
                onClick={() =>
                  row.custom
                    ? setWorkingCustom((prev) => prev.filter((c) => c !== row.id))
                    : setWorkingIds((prev) => prev.filter((i) => i !== row.id))
                }
                className="shrink-0 h-7 w-7"
              >
                <X className="h-4 w-4" />
              </Button>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-2">
          <input
            type="text"
            value={draft}
            maxLength={80}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                addDraft();
              }
            }}
            placeholder={t('carryingManagerDialog.addPlaceholder')}
            className="h-10 w-full rounded-lg border border-border bg-background px-3 text-sm outline-none focus:border-primary"
          />
          <Button type="button" variant="outline" size="icon" onClick={addDraft} aria-label={t('carryingManagerDialog.addAriaLabel')}>
            <Plus className="h-4 w-4" />
          </Button>
        </div>

        <button
          type="button"
          onClick={() => {
            onOpenChange(false);
            navigate('/profile/focus-areas');
          }}
          className="self-start text-xs font-medium text-primary hover:underline"
        >
          {t('carryingManagerDialog.browseAllFocusAreas')}
        </button>

        <div className="flex justify-end gap-2 pt-1">
          <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>
            {t('common:actions.cancel')}
          </Button>
          <Button type="button" onClick={save} disabled={saving}>
            {saving && <BrandLoader className="mr-2 h-4 w-4 animate-spin" />}
            {t('carryingManagerDialog.update')}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
