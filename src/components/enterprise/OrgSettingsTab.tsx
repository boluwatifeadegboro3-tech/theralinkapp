import { BrandLoader } from '@/components/BrandLoader';
import { useState } from 'react';
import { Building2, Upload, Save, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { useNavigate } from 'react-router-dom';
import { useTranslation, Trans } from 'react-i18next';

interface Organization {
  id: string;
  name: string;
  type: string;
  logo_url: string | null;
  settings?: {
    allow_analytics_opt_out?: boolean;
    show_individual_engagement?: boolean;
    require_checkin_frequency?: string;
  };
}

interface OrgSettingsTabProps {
  organization: Organization;
  isAdmin: boolean;
  onUpdate: () => void;
}

export function OrgSettingsTab({ organization, isAdmin, onUpdate }: OrgSettingsTabProps) {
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
  const [showIndividualEngagement, setShowIndividualEngagement] = useState(settings.show_individual_engagement ?? false);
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
            allow_analytics_opt_out: allowAnalyticsOptOut,
            show_individual_engagement: showIndividualEngagement,
            require_checkin_frequency: checkinFrequency,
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

  if (!isAdmin) {
    return (
      <Card>
        <CardContent className="p-6">
          <p className="text-muted-foreground text-center">
            {t('orgSettingsTab.adminOnly')}
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Organization Profile */}
      <Card>
        <CardHeader>
          <CardTitle>{t('orgSettingsTab.profileCardTitle')}</CardTitle>
          <CardDescription>
            {t('orgSettingsTab.profileCardDescription')}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Logo Upload */}
          <div className="flex items-center gap-6">
            <div className="relative">
              {logoUrl ? (
                <img 
                  src={logoUrl} 
                  alt={name} 
                  width={80}
                  height={80}
                  loading="lazy"
                  decoding="async"
                  referrerPolicy="no-referrer"
                  className="w-20 h-20 rounded-lg object-cover border border-border"
                />
              ) : (
                <div className="w-20 h-20 rounded-lg bg-muted flex items-center justify-center border border-border">
                  <Building2 className="w-8 h-8 text-muted-foreground" />
                </div>
              )}
              {uploading && (
                <div className="absolute inset-0 bg-background/80 rounded-lg flex items-center justify-center">
                  <BrandLoader className="w-5 h-5 animate-spin" />
                </div>
              )}
            </div>
            <div>
              <Label htmlFor="logo-upload" className="cursor-pointer">
                <div className="flex items-center gap-2">
                  <Button variant="outline" size="sm" asChild disabled={uploading}>
                    <span>
                      <Upload className="w-4 h-4 mr-2" />
                      {t('orgSettingsTab.uploadLogoBtn')}
                    </span>
                  </Button>
                </div>
              </Label>
              <input
                id="logo-upload"
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleLogoUpload}
                disabled={uploading}
              />
              <p className="text-xs text-muted-foreground mt-1">
                {t('orgSettingsTab.logoSizeHint')}
              </p>
            </div>
          </div>

          {/* Organization Name */}
          <div className="space-y-2">
            <Label htmlFor="org-name">{t('orgSettingsTab.orgNameLabel')}</Label>
            <Input
              id="org-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={t('orgSettingsTab.orgNamePlaceholder')}
            />
          </div>

          {/* Organization Type */}
          <div className="space-y-2">
            <Label htmlFor="org-type">{t('orgSettingsTab.orgTypeLabel')}</Label>
            <Select value={type} onValueChange={setType}>
              <SelectTrigger>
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
        </CardContent>
      </Card>

      {/* Privacy Settings */}
      <Card>
        <CardHeader>
          <CardTitle>{t('orgSettingsTab.privacyCardTitle')}</CardTitle>
          <CardDescription>
            {t('orgSettingsTab.privacyCardDescription')}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>{t('orgSettingsTab.allowOptOutLabel')}</Label>
              <p className="text-sm text-muted-foreground">
                {t('orgSettingsTab.allowOptOutDescription')}
              </p>
            </div>
            <Switch
              checked={allowAnalyticsOptOut}
              onCheckedChange={setAllowAnalyticsOptOut}
            />
          </div>

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>{t('orgSettingsTab.showEngagementLabel')}</Label>
              <p className="text-sm text-muted-foreground">
                {t('orgSettingsTab.showEngagementDescription')}
              </p>
            </div>
            <Switch
              checked={showIndividualEngagement}
              onCheckedChange={setShowIndividualEngagement}
            />
          </div>

          <div className="space-y-2">
            <Label>{t('orgSettingsTab.checkinFrequencyLabel')}</Label>
            <Select value={checkinFrequency} onValueChange={setCheckinFrequency}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="optional">{t('orgSettingsTab.frequencyOptional')}</SelectItem>
                <SelectItem value="weekly">{t('orgSettingsTab.frequencyWeekly')}</SelectItem>
                <SelectItem value="daily">{t('orgSettingsTab.frequencyDaily')}</SelectItem>
              </SelectContent>
            </Select>
            <p className="text-xs text-muted-foreground">
              {t('orgSettingsTab.frequencyHint')}
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Danger Zone */}
      <Card className="border-destructive/50">
        <CardHeader>
          <CardTitle className="text-destructive">{t('orgSettingsTab.dangerZoneTitle')}</CardTitle>
          <CardDescription>{t('orgSettingsTab.dangerZoneDescription')}</CardDescription>
        </CardHeader>
        <CardContent>
          <Button variant="destructive" onClick={() => setDeleteDialogOpen(true)}>
            <Trash2 className="w-4 h-4 mr-2" />
            {t('orgSettingsTab.deleteOrgBtn')}
          </Button>
        </CardContent>
      </Card>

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

