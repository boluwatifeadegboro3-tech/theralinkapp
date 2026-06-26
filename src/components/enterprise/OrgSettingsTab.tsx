import { useState } from 'react';
import { Building2, Upload, Save, Loader2, Trash2 } from 'lucide-react';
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
import { useTranslation } from 'react-i18next';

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
        title: 'Invalid file type',
        description: 'Please upload an image file',
        variant: 'destructive',
      });
      return;
    }

    // Validate file size (max 2MB)
    if (file.size > 2 * 1024 * 1024) {
      toast({
        title: 'File too large',
        description: 'Please upload an image smaller than 2MB',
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
        title: 'Logo uploaded',
        description: 'Your organization logo has been updated',
      });
      onUpdate();
    } catch (error) {
      console.error('Error uploading logo:', error);
      toast({
        title: 'Upload failed',
        description: 'Failed to upload logo. Please try again.',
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

      toast({ title: 'Organization deleted', description: 'Your organization has been permanently deleted.' });
      navigate('/dashboard');
    } catch (error: any) {
      toast({ title: 'Delete failed', description: error.message || 'Failed to delete organization.', variant: 'destructive' });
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
        title: 'Settings saved',
        description: 'Your organization settings have been updated',
      });
      onUpdate();
    } catch (error) {
      console.error('Error saving settings:', error);
      toast({
        title: 'Save failed',
        description: 'Failed to save settings. Please try again.',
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
            Only organization administrators can manage settings.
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
          <CardTitle>Organization Profile</CardTitle>
          <CardDescription>
            Manage your organization's public information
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
                  <Loader2 className="w-5 h-5 animate-spin" />
                </div>
              )}
            </div>
            <div>
              <Label htmlFor="logo-upload" className="cursor-pointer">
                <div className="flex items-center gap-2">
                  <Button variant="outline" size="sm" asChild disabled={uploading}>
                    <span>
                      <Upload className="w-4 h-4 mr-2" />
                      Upload Logo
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
                PNG, JPG up to 2MB
              </p>
            </div>
          </div>

          {/* Organization Name */}
          <div className="space-y-2">
            <Label htmlFor="org-name">Organization Name</Label>
            <Input
              id="org-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter organization name"
            />
          </div>

          {/* Organization Type */}
          <div className="space-y-2">
            <Label htmlFor="org-type">Organization Type</Label>
            <Select value={type} onValueChange={setType}>
              <SelectTrigger>
                <SelectValue placeholder="Select type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="company">Company</SelectItem>
                <SelectItem value="nhs">NHS Trust</SelectItem>
                <SelectItem value="university">University</SelectItem>
                <SelectItem value="government">Government</SelectItem>
                <SelectItem value="nonprofit">Non-Profit</SelectItem>
                <SelectItem value="other">Other</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Privacy Settings */}
      <Card>
        <CardHeader>
          <CardTitle>Privacy Settings</CardTitle>
          <CardDescription>
            Control how member data is collected and displayed
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Allow Analytics Opt-Out</Label>
              <p className="text-sm text-muted-foreground">
                Members can choose not to have their data included in analytics
              </p>
            </div>
            <Switch
              checked={allowAnalyticsOptOut}
              onCheckedChange={setAllowAnalyticsOptOut}
            />
          </div>

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Show Engagement Metrics</Label>
              <p className="text-sm text-muted-foreground">
                Display anonymized individual engagement scores in analytics
              </p>
            </div>
            <Switch
              checked={showIndividualEngagement}
              onCheckedChange={setShowIndividualEngagement}
            />
          </div>

          <div className="space-y-2">
            <Label>Check-in Frequency Expectation</Label>
            <Select value={checkinFrequency} onValueChange={setCheckinFrequency}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="optional">Optional (No requirement)</SelectItem>
                <SelectItem value="weekly">Weekly check ins encouraged</SelectItem>
                <SelectItem value="daily">Daily check ins encouraged</SelectItem>
              </SelectContent>
            </Select>
            <p className="text-xs text-muted-foreground">
              This is shown to members as a suggestion, not enforced
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Danger Zone */}
      <Card className="border-destructive/50">
        <CardHeader>
          <CardTitle className="text-destructive">Danger Zone</CardTitle>
          <CardDescription>Permanently delete this organization and all its data.</CardDescription>
        </CardHeader>
        <CardContent>
          <Button variant="destructive" onClick={() => setDeleteDialogOpen(true)}>
            <Trash2 className="w-4 h-4 mr-2" />
            Delete Organization
          </Button>
        </CardContent>
      </Card>

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Organization</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete <strong>{organization.name}</strong>, remove all members, and revoke all licenses. This cannot be undone.
              <br /><br />
              Type <strong>{organization.name}</strong> to confirm:
            </AlertDialogDescription>
          </AlertDialogHeader>
          <Input
            value={deleteConfirmName}
            onChange={(e) => setDeleteConfirmName(e.target.value)}
            placeholder={organization.name}
            className="mt-2"
          />
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setDeleteConfirmName('')}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteOrg}
              disabled={deleteConfirmName !== organization.name || deleting}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {deleting ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Deleting...</> : 'Delete Organization'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

