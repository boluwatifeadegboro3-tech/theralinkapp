import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import type { Organization } from '@/hooks/useEnterprise';
import { useToast } from '@/hooks/use-toast';
import { useSay } from '@/i18n/plain';
import { supabase } from '@/integrations/supabase/client';
import { notifySaveFailed } from '@/lib/notifySaveFailed';
import { saveOrgDetails, type OrgChanges } from '@/lib/orgDetails';

export type EditPart = 'support' | 'contact' | 'name';

interface EditDetailsDialogProps {
  part: EditPart;
  organization: Organization;
  onClose: () => void;
  onSaved: () => Promise<void> | void;
}

/** Edits one part of the organisation and saves only that part. */
export function EditDetailsDialog({ part, organization, onClose, onSaved }: EditDetailsDialogProps) {
  const { t } = useTranslation('enterprise');
  const say = useSay();
  const { toast } = useToast();
  const s = organization.settings ?? {};
  const fields: { key: 'name' | 'support_line_name' | 'support_line_contact' | 'wellbeing_contact_name' | 'wellbeing_contact_email'; label: string; type?: string; start: string }[] = {
    support: [
      { key: 'support_line_name' as const, label: t('orgSettingsTab.name'), start: s.support_line_name ?? '' },
      { key: 'support_line_contact' as const, label: t('orgSettingsTab.supportLineContact'), start: s.support_line_contact ?? '' },
    ],
    contact: [
      { key: 'wellbeing_contact_name' as const, label: t('orgSettingsTab.name'), start: s.wellbeing_contact_name ?? '' },
      { key: 'wellbeing_contact_email' as const, label: say('Email'), type: 'email', start: s.wellbeing_contact_email ?? '' },
    ],
    name: [{ key: 'name' as const, label: t('orgSettingsTab.name'), start: organization.name }],
  }[part];
  const [values, setValues] = useState<Record<string, string>>(() => Object.fromEntries(fields.map((f) => [f.key, f.start])));
  const [type, setType] = useState(organization.type);
  const [logo, setLogo] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const title = { support: say('Support line'), contact: say('Wellbeing contact'), name: say('Name and logo') }[part];

  const pickLogo = (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) return void toast({ title: t('orgSettingsTab.toastInvalidFileTypeDescription'), variant: 'destructive' });
    if (file.size > 2 * 1024 * 1024) return void toast({ title: t('orgSettingsTab.toastFileTooLargeDescription'), variant: 'destructive' });
    setLogo(file);
  };

  const save = async () => {
    setBusy(true);
    const changes: OrgChanges = {};
    for (const f of fields) if (values[f.key].trim() !== f.start) changes[f.key] = values[f.key].trim();
    if (part === 'name' && type !== organization.type) changes.type = type;
    let ok = true;
    if (logo) {
      const path = `${organization.id}/logo.${logo.name.split('.').pop()}`;
      const { error } = await supabase.storage.from('organization-logos').upload(path, logo, { upsert: true });
      ok = !error;
      changes.logo_url = path;
    }
    if (ok && Object.keys(changes).length) ok = await saveOrgDetails(organization.id, changes);
    if (ok) await onSaved();
    setBusy(false);
    if (ok) onClose();
    else notifySaveFailed();
  };

  return (
    <Dialog open onOpenChange={(o) => { if (!o) onClose(); }}>
      <DialogContent>
        <form onSubmit={(e) => { e.preventDefault(); void save(); }} className="space-y-5">
          <DialogHeader>
            <DialogTitle className="font-display text-[24px] font-normal">{title}</DialogTitle>
            <DialogDescription>{part === 'name' ? t('orgSettingsTab.logoSizeHint') : t('orgSettingsTab.supportNote')}</DialogDescription>
          </DialogHeader>
          {fields.map((f) => (
            <div key={f.key} className="space-y-1.5">
              <Label htmlFor={`org-${f.key}`}>{f.label}</Label>
              <Input id={`org-${f.key}`} type={f.type ?? 'text'} maxLength={120} required={f.key === 'name'} value={values[f.key]} onChange={(e) => setValues((v) => ({ ...v, [f.key]: e.target.value }))} className="h-11" />
            </div>
          ))}
          {part === 'name' && (
            <>
              <div className="space-y-1.5">
                <Label id="org-type">{t('orgSettingsTab.type')}</Label>
                <Select value={type} onValueChange={setType}>
                  <SelectTrigger aria-labelledby="org-type" className="h-11"><SelectValue placeholder={t('orgSettingsTab.selectTypePlaceholder')} /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="company">{t('orgSettingsTab.typeCompany')}</SelectItem>
                    <SelectItem value="nhs">{t('orgSettingsTab.typeNhs')}</SelectItem>
                    <SelectItem value="university">{t('orgSettingsTab.typeUniversity')}</SelectItem>
                    <SelectItem value="government">{t('orgSettingsTab.typeGovernment')}</SelectItem>
                    <SelectItem value="nonprofit">{t('orgSettingsTab.typeNonprofit')}</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="org-logo">{t('orgSettingsTab.logo')}</Label>
                <Input id="org-logo" type="file" accept="image/*" className="h-11" onChange={(e) => pickLogo(e.target.files?.[0])} />
              </div>
            </>
          )}
          <DialogFooter className="gap-2">
            <Button type="button" variant="ghost" className="h-11 rounded-full" disabled={busy} onClick={onClose}>{say('Cancel')}</Button>
            <Button type="submit" className="h-11 rounded-full bg-forest px-7 text-forest-foreground hover:bg-forest/90" disabled={busy || (part === 'name' && !values.name.trim())}>{say('Save')}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
