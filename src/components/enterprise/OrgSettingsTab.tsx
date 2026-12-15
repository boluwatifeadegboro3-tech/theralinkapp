import { BrandLoader } from '@/components/BrandLoader';
import { useState } from 'react';
import { Building2, Upload, Download, ChevronRight, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { useNavigate } from 'react-router-dom';
import { useTranslation, Trans } from 'react-i18next';
import type { ReactNode } from 'react';
import { membersCsv } from '@/lib/orgMembersCsv';

interface Organization {
  id: string;
  name: string;
  type: string;
  logo_url: string | null;
  settings?: {
    allow_analytics_opt_out?: boolean;
    show_individual_engagement?: boolean;
    require_checkin_frequency?: string;
    support_line_name?: string;
    support_line_contact?: string;
    wellbeing_contact_name?: string;
    wellbeing_contact_email?: string;
    [key: string]: unknown;
  };
}

interface Member {
  user_id: string;
  role: string;
  joined_at: string;
  profile?: { nickname: string | null; email: string };
}

interface OrgSettingsTabProps {
  organization: Organization;
  isAdmin: boolean;
  onUpdate: () => void;
  members?: Member[];
  currentUserId?: string;
  onManagePeople?: () => void;
}

function SectionLabel({ id, children }: { id?: string; children: ReactNode }) {
  return <h2 id={id} className="mx-1 mb-2 mt-6 text-[11px] font-semibold uppercase tracking-[0.13em] text-muted-foreground">{children}</h2>;
}

export function OrgSettingsTab({ organization, isAdmin, onUpdate, members = [], currentUserId, onManagePeople }: OrgSettingsTabProps) {
  const { t } = useTranslation('enterprise');
  const { toast } = useToast();
  const navigate = useNavigate();
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deleteConfirmName, setDeleteConfirmName] = useState('');
  const [deleting, setDeleting] = useState(false);
  
  // Form state
  const [name, setName] = useState(organization.name);
  const [type, setType] = useState(organization.type);
  const [logoUrl, setLogoUrl] = useState(organization.logo_url);
  
  // Privacy settings from organization.settings
  const settings = organization.settings || {};
  const [allowAnalyticsOptOut, setAllowAnalyticsOptOut] = useState(settings.allow_analytics_opt_out ?? true);
  const [supportLineName, setSupportLineName] = useState(settings.support_line_name ?? '');
  const [supportLineContact, setSupportLineContact] = useState(settings.support_line_contact ?? '');
  const [contactName, setContactName] = useState(settings.wellbeing_contact_name ?? '');
  const [contactEmail, setContactEmail] = useState(settings.wellbeing_contact_email ?? '');
  const [checkinFrequency, setCheckinFrequency] = useState(settings.require_checkin_frequency ?? 'optional');

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      toast({
        title: t('orgSettingsTab.toastInvalidFileTypeTitle'),
        description: t('orgSettingsTab.toastInvalidFileTypeDescription'),
        variant: 'destructive',
      });
      return;
    }

    // Validate file size (max 2MB)
    if (file.size > 2 * 1024 * 1024) {
      toast({
        title: t('orgSettingsTab.toastFileTooLargeTitle'),
        description: t('orgSettingsTab.toastFileTooLargeDescription'),
        variant: 'destructive',
      });
      return;
    }

    setUploading(true);
    try {
      const fileExt = file.name.split('.').pop();
      const filePath = `${organization.id}/logo.${fileExt}`;

      // Upload to storage
      const { error: uploadError } = await supabase.storage
        .from('organization-logos')
        .upload(filePath, file, { upsert: true });

      if (uploadError) throw uploadError;

      // Store the file path (not public URL since bucket is private)
      const storedPath = filePath;

      // Update organization with the storage path
      const { error: updateError } = await supabase
        .from('organizations')
        .update({ logo_url: storedPath })
        .eq('id', organization.id);

      if (updateError) throw updateError;

      // Generate a signed URL for display
      const { data: signedData } = await supabase.storage
        .from('organization-logos')
        .createSignedUrl(storedPath, 3600);

      setLogoUrl(signedData?.signedUrl || null);

      if (updateError) throw updateError;

      toast({
        title: t('orgSettingsTab.toastLogoUploadedTitle'),
        description: t('orgSettingsTab.toastLogoUploadedDescription'),
      });
      onUpdate();
    } catch (error) {
      console.error('Error uploading logo:', error);
      toast({
        title: t('orgSettingsTab.toastUploadFailedTitle'),
        description: t('orgSettingsTab.toastUploadFailedDescription'),
        variant: 'destructive',
      });
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteOrg = async () => {
    if (deleteConfirmName !== organization.name) return;
    setDeleting(true);
    try {
      const { data: sessionData } = await supabase.auth.getSession();
      const token = sessionData?.session?.access_token;
      if (!token) throw new Error('Not authenticated');

      const { data, error } = await supabase.functions.invoke('delete-organization', {
        body: { organizationId: organization.id },
        headers: { Authorization: `Bearer ${token}` },
      });

      if (error) throw error;
      if (data?.error) throw new Error(data.error);

      toast({ title: t('orgSettingsTab.toastOrgDeletedTitle'), description: t('orgSettingsTab.toastOrgDeletedDescription') });
      navigate('/dashboard');
    } catch (error: any) {
      toast({ title: t('orgSettingsTab.toastDeleteFailedTitle'), description: error.message || t('orgSettingsTab.toastDeleteFailedDescription'), variant: 'destructive' });
    } finally {
      setDeleting(false);
      setDeleteDialogOpen(false);
    }
  };

  const handleSaveSettings = async () => {
    if (!isAdmin) return;

    setSaving(true);
    try {
      const { error } = await supabase
        .from('organizations')
        .update({
          name,
          type,
          settings: {
            ...settings,
            allow_analytics_opt_out: allowAnalyticsOptOut,
            // Leaders see totals only: individual engagement is never offered.
            show_individual_engagement: false,
            require_checkin_frequency: checkinFrequency,
            support_line_name: supportLineName.trim(),
            support_line_contact: supportLineContact.trim(),
            wellbeing_contact_name: contactName.trim(),
            wellbeing_contact_email: contactEmail.trim(),
          },
        })
        .eq('id', organization.id);

      if (error) throw error;

      toast({
        title: t('orgSettingsTab.toastSettingsSavedTitle'),
        description: t('orgSettingsTab.toastSettingsSavedDescription'),
      });
      onUpdate();
    } catch (error) {
      console.error('Error saving settings:', error);
      toast({
        title: t('orgSettingsTab.toastSaveFailedTitle'),
        description: t('orgSettingsTab.toastSaveFailedDescription'),
        variant: 'destructive',
      });
    } finally {
      setSaving(false);
    }
  };

  const downloadMembers = () => {
    const blob = new Blob([membersCsv(members)], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${organization.name.replace(/[^a-z0-9]+/gi, '-').toLowerCase() || 'organisation'}-members.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (!isAdmin) {
    return (
      <div className="rounded-[22px] border border-border/70 bg-card p-6 text-center text-muted-foreground">
        {t('orgSettingsTab.adminOnly')}
      </div>
    );
  }

  const admins = members.filter((m) => m.role === 'admin');
  const card = 'divide-y divide-border/60 overflow-hidden rounded-[20px] border border-border/70 bg-card';
  const field = 'block px-4 py-3';
  const fieldLabel = 'block text-[12.5px] text-muted-foreground';
  const input = 'mt-1 h-10 rounded-xl';
  const frequencies = [
    { value: 'optional', label: t('orgSettingsTab.freqOptional', 'Optional') },
    { value: 'weekly', label: t('orgSettingsTab.freqWeekly', 'Weekly') },
    { value: 'daily', label: t('orgSettingsTab.freqDaily', 'Daily') },
  ];

  return (
    <div>
      <SectionLabel>{t('orgSettingsTab.organisation', 'Organisation')}</SectionLabel>
      <div className={card}>
        <div className="flex items-center gap-3 px-4 py-3.5">
          <div className="relative flex-none">
            {logoUrl ? (
              <img src={logoUrl} alt="" width={52} height={52} loading="lazy" decoding="async" referrerPolicy="no-referrer" className="h-[52px] w-[52px] rounded-2xl border border-border object-cover" />
            ) : (
              <div className="flex h-[52px] w-[52px] items-center justify-center rounded-2xl bg-muted" aria-hidden="true">
                <Building2 className="h-6 w-6 text-muted-foreground" />
              </div>
            )}
            {uploading && (
              <div className="absolute inset-0 flex items-center justify-center rounded-2xl bg-background/80">
                <BrandLoader className="h-5 w-5" />
              </div>
            )}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-[15px]">{t('orgSettingsTab.logo', 'Logo')}</p>
            <p className="text-[12.5px] text-muted-foreground">{t('orgSettingsTab.logoSizeHint')}</p>
          </div>
          <label htmlFor="logo-upload" className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border border-border px-3.5 text-[13.5px] font-semibold hover:bg-muted/50">
            <Upload className="h-3.5 w-3.5" aria-hidden="true" /> {t('orgSettingsTab.upload', 'Upload')}
          </label>
          <input id="logo-upload" type="file" accept="image/*" className="sr-only" onChange={handleLogoUpload} disabled={uploading} />
        </div>
        <label className={field} htmlFor="org-name">
          <span className={fieldLabel}>{t('orgSettingsTab.name', 'Name')}</span>
          <Input id="org-name" value={name} onChange={(e) => setName(e.target.value)} placeholder={t('orgSettingsTab.orgNamePlaceholder')} className={input} />
        </label>
        <div className={field}>
          <span id="org-type-label" className={fieldLabel}>{t('orgSettingsTab.type', 'Type')}</span>
          <Select value={type} onValueChange={setType}>
            <SelectTrigger aria-labelledby="org-type-label" className="mt-1 h-10 rounded-xl">
              <SelectValue placeholder={t('orgSettingsTab.selectTypePlaceholder')} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="company">{t('orgSettingsTab.typeCompany')}</SelectItem>
              <SelectItem value="nhs">{t('orgSettingsTab.typeNhs')}</SelectItem>
              <SelectItem value="university">{t('orgSettingsTab.typeUniversity')}</SelectItem>
              <SelectItem value="government">{t('orgSettingsTab.typeGovernment')}</SelectItem>
              <SelectItem value="nonprofit">{t('orgSettingsTab.typeNonprofit')}</SelectItem>
              <SelectItem value="other">{t('orgSettingsTab.typeOther')}</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <SectionLabel>{t('orgSettingsTab.supportTitle', 'Support for your people')}</SectionLabel>
      <div className={card}>
        <label className={field} htmlFor="support-line-name">
          <span className={fieldLabel}>{t('orgSettingsTab.supportLineName', 'Employee assistance line: name')}</span>
          <Input id="support-line-name" value={supportLineName} onChange={(e) => setSupportLineName(e.target.value)} placeholder={t('orgSettingsTab.supportLineNamePh', 'For example, Health Assured')} className={input} />
        </label>
        <label className={field} htmlFor="support-line-contact">
          <span className={fieldLabel}>{t('orgSettingsTab.supportLineContact', 'Phone number or web link')}</span>
          <Input id="support-line-contact" value={supportLineContact} onChange={(e) => setSupportLineContact(e.target.value)} placeholder="0800 000 0000" className={input} />
        </label>
        <label className={field} htmlFor="contact-name">
          <span className={fieldLabel}>{t('orgSettingsTab.contactName', 'Wellbeing contact: name')}</span>
          <Input id="contact-name" value={contactName} onChange={(e) => setContactName(e.target.value)} className={input} />
        </label>
        <label className={field} htmlFor="contact-email">
          <span className={fieldLabel}>{t('orgSettingsTab.contactEmail', 'Wellbeing contact: email')}</span>
          <Input id="contact-email" type="email" value={contactEmail} onChange={(e) => setContactEmail(e.target.value)} className={input} />
        </label>
      </div>
      <p className="mx-1 mt-2 text-[12.5px] text-muted-foreground">{t('orgSettingsTab.supportNote', 'Shown to your people on their Get help page.')}</p>

      <SectionLabel>{t('orgSettingsTab.privacy', 'Privacy')}</SectionLabel>
      <div className={card}>
        <div className="flex items-center gap-3 px-4 py-3.5">
          <div className="min-w-0 flex-1">
            <p id="opt-out-label" className="text-[15px]">{t('orgSettingsTab.optOut', 'Let people leave insights out')}</p>
            <p className="text-[12.5px] text-muted-foreground">{t('orgSettingsTab.optOutHint', "Their check-ins won't count in totals")}</p>
          </div>
          <Switch aria-labelledby="opt-out-label" checked={allowAnalyticsOptOut} onCheckedChange={setAllowAnalyticsOptOut} />
        </div>
      </div>
      <p className="mt-2.5 flex gap-2.5 rounded-2xl bg-forest/10 px-4 py-3 text-[13.5px] leading-snug text-forest">
        <Check className="mt-0.5 h-4 w-4 flex-none" aria-hidden="true" />
        {t('orgSettingsTab.promise', "Leaders see totals only. No one's own check-ins or writing are ever shown.")}
      </p>

      <SectionLabel id="freq-label">{t('orgSettingsTab.checkins', 'Check-ins')}</SectionLabel>
      <div className="rounded-[20px] border border-border/70 bg-card px-4 py-3.5">
        <p className="text-[15px]">{t('orgSettingsTab.freqQuestion', 'How often to suggest a check-in')}</p>
        <div role="radiogroup" aria-labelledby="freq-label" className="mt-2.5 flex rounded-full bg-muted p-1">
          {frequencies.map((f) => (
            <button
              key={f.value}
              type="button"
              role="radio"
              aria-checked={checkinFrequency === f.value}
              onClick={() => setCheckinFrequency(f.value)}
              className={`flex-1 rounded-full py-2 text-[13.5px] font-semibold transition-colors ${checkinFrequency === f.value ? 'bg-card text-forest shadow-sm' : 'text-muted-foreground'}`}
            >
              {f.label}
            </button>
          ))}
        </div>
        <p className="mt-2 text-[12.5px] text-muted-foreground">{t('orgSettingsTab.freqHint', 'A gentle suggestion, never required.')}</p>
      </div>

      {admins.length > 0 && (
        <>
          <SectionLabel>{t('orgSettingsTab.admins', 'Admins')}</SectionLabel>
          <ul className={card}>
            {admins.map((m) => {
              const label = m.profile?.nickname || m.profile?.email || t('orgSettingsTab.member', 'Member');
              return (
                <li key={m.user_id} className="flex items-center gap-3 px-4 py-3">
                  <span aria-hidden="true" className="flex h-8 w-8 flex-none items-center justify-center rounded-full bg-forest/10 text-[13px] font-bold text-forest">{label.charAt(0).toUpperCase()}</span>
                  <span className="min-w-0 flex-1 truncate text-[15px]">
                    {label}{m.user_id === currentUserId && <span className="text-muted-foreground"> · {t('orgSettingsTab.you', 'you')}</span>}
                  </span>
                </li>
              );
            })}
            {onManagePeople && (
              <li>
                <button type="button" onClick={onManagePeople} className="flex w-full items-center justify-between px-4 py-3 text-[14px] font-semibold text-forest hover:bg-muted/40">
                  {t('orgSettingsTab.manageInPeople', 'Change admins in People')}
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </li>
            )}
          </ul>
        </>
      )}

      <SectionLabel>{t('orgSettingsTab.yourData', 'Your data')}</SectionLabel>
      <div className={card}>
        <button type="button" onClick={downloadMembers} disabled={members.length === 0} className="flex w-full items-center gap-3 px-4 py-3.5 text-left hover:bg-muted/40 disabled:opacity-60">
          <span aria-hidden="true" className="flex h-9 w-9 flex-none items-center justify-center rounded-xl bg-forest/10 text-forest"><Download className="h-4 w-4" /></span>
          <span className="min-w-0 flex-1">
            <span className="block text-[15px]">{t('orgSettingsTab.downloadMembers', 'Download member list')}</span>
            <span className="block text-[12.5px] text-muted-foreground">{t('orgSettingsTab.downloadMembersHint', 'Names, emails, roles and join dates (CSV)')}</span>
          </span>
          <ChevronRight className="h-4 w-4 flex-none text-muted-foreground" aria-hidden="true" />
        </button>
      </div>

      <Button onClick={handleSaveSettings} disabled={saving || !name.trim()} className="mt-6 h-12 w-full rounded-full bg-forest text-[15px] text-forest-foreground hover:bg-forest/90">
        {saving ? <BrandLoader className="h-4 w-4" /> : t('orgSettingsTab.saveChanges', 'Save changes')}
      </Button>

      <button type="button" onClick={() => setDeleteDialogOpen(true)} className="mx-auto mt-6 block text-[14px] font-semibold text-rust hover:underline">
        {t('orgSettingsTab.deleteOrgPlain', 'Delete organisation')}
      </button>
      <p className="mt-1 text-center text-[12px] text-muted-foreground">{t('orgSettingsTab.deleteHint', 'Asks you to type the name to confirm.')}</p>

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t('orgSettingsTab.deleteDialogTitle')}</AlertDialogTitle>
            <AlertDialogDescription>
              <Trans i18nKey="orgSettingsTab.deleteDialogDescription" t={t} values={{ name: organization.name }} components={{ 1: <strong /> }} />
              <br /><br />
              <Trans i18nKey="orgSettingsTab.deleteDialogConfirmPrompt" t={t} values={{ name: organization.name }} components={{ 1: <strong /> }} />
            </AlertDialogDescription>
          </AlertDialogHeader>
          <Input
            value={deleteConfirmName}
            onChange={(e) => setDeleteConfirmName(e.target.value)}
            placeholder={organization.name}
            className="mt-2"
          />
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setDeleteConfirmName('')}>{t('orgSettingsTab.cancel')}</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteOrg}
              disabled={deleteConfirmName !== organization.name || deleting}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {deleting ? <><BrandLoader className="w-4 h-4 mr-2 animate-spin" />{t('orgSettingsTab.deleting')}</> : t('orgSettingsTab.deleteOrgBtn')}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

