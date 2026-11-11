import { BrandLoader } from '@/components/BrandLoader';
import { memo, useState } from 'react';
import { Calendar, AlertTriangle, Trash2, Gift, X, ShieldOff, ShieldCheck, Ban, Users, ChevronDown, ChevronUp } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { format } from '@/lib/dateFormat';
import type { Profile } from './types';
import { ROLE_BADGE_STYLES } from './types';
import { useTranslation } from 'react-i18next';

interface FeatureGrant {
  id: string;
  user_id: string;
  grant_type: string;
  note: string | null;
  expires_at: string | null;
}

interface CaseloadSummary {
  active_client_count: number;
  open_risk_flag_count: number;
  quiet_7d_count: number;
  quiet_14d_count: number;
}

interface UserCardProps {
  profile: Profile;
  role: string;
  hasGrant: boolean;
  onRoleChange: (userId: string, newRole: string) => void | Promise<void>;
  onAddStrike: (userId: string, currentStrikes: number) => void | Promise<void>;
  onDeleteAccount?: (userId: string) => void;
  onGrantPremium: (userId: string, note: string, expiresAt: string | null) => void;
  onRevokePremium: (userId: string) => void;
  onModerationChange?: () => void;
}

export const UserCard = memo(function UserCard({
  profile, role, hasGrant, onRoleChange, onAddStrike, onDeleteAccount, onGrantPremium, onRevokePremium, onModerationChange
}: UserCardProps) {
  const { t } = useTranslation('admin');
  const { toast } = useToast();
  const getBadgeStyle = () => ROLE_BADGE_STYLES[role] || '';
  const roleBadgeLabels: Record<string, string> = {
    user: t('userCard.roleUser'),
    moderator: t('userCard.roleModerator'),
    therapist: t('userCard.roleTherapist'),
    enterprise_admin: t('userCard.roleEnterpriseShort'),
    partner: t('userCard.rolePartner'),
    admin: t('userCard.roleAdmin'),
  };
  const [deleting, setDeleting] = useState(false);
  const [grantNote, setGrantNote] = useState('');
  const [grantExpiry, setGrantExpiry] = useState('');
  const [grantOpen, setGrantOpen] = useState(false);
  const [moderateOpen, setModerateOpen] = useState(false);
  const [moderateReason, setModerateReason] = useState('');
  const [customDays, setCustomDays] = useState('');
  const [moderating, setModerating] = useState(false);
  const [savingRole, setSavingRole] = useState(false);
  const [addingStrike, setAddingStrike] = useState(false);
  const [caseloadOpen, setCaseloadOpen] = useState(false);
  const [caseloadLoading, setCaseloadLoading] = useState(false);
  const [caseloadSummary, setCaseloadSummary] = useState<CaseloadSummary | null>(null);
  const [caseloadError, setCaseloadError] = useState<string | null>(null);
  const caseloadPanelId = `caseload-panel-${profile.id}`;

  const handleRoleChange = async (value: string) => {
    setSavingRole(true);
    try {
      await onRoleChange(profile.id, value);
    } finally {
      setSavingRole(false);
    }
  };

  const handleAddStrike = async () => {
    setAddingStrike(true);
    try {
      await onAddStrike(profile.id, profile.strikes_count);
    } finally {
      setAddingStrike(false);
    }
  };

  const isBanned = !!profile.is_banned;
  const isSuspended = profile.suspended_until && new Date(profile.suspended_until) > new Date();

  const callModeration = async (
    action: 'ban' | 'suspend' | 'clear',
    suspendDays?: number,
  ) => {
    setModerating(true);
    // The RPC only knows 'ban' | 'suspend' | 'reinstate', and takes a
    // duration in hours rather than a target timestamp.
    const rpcAction = action === 'clear' ? 'reinstate' : action;
    const durationHours = action === 'suspend' && suspendDays && suspendDays > 0
      ? suspendDays * 24
      : null;
    const { error } = await supabase.rpc('admin_set_user_moderation' as any, {
      p_user_id: profile.id,
      p_action: rpcAction,
      p_duration_hours: durationHours,
      p_reason: moderateReason.trim() || null,
    });
    setModerating(false);
    if (error) {
      toast({ title: t('userCard.toastFailed'), description: error.message, variant: 'destructive' });
      return;
    }
    toast({
      title:
        action === 'ban' ? t('userCard.toastUserBanned') :
        action === 'suspend' ? t('userCard.toastUserSuspended', { count: suspendDays }) :
        t('userCard.toastModerationCleared'),
    });
    setModerateOpen(false);
    setModerateReason('');
    setCustomDays('');
    onModerationChange?.();
  };

  const handleDelete = async () => {
    setDeleting(true);
    await onDeleteAccount?.(profile.id);
    setDeleting(false);
  };

  const handleGrant = () => {
    onGrantPremium(profile.id, grantNote, grantExpiry || null);
    setGrantOpen(false);
    setGrantNote('');
    setGrantExpiry('');
  };

  // Read-only admin drill-in: aggregate caseload health for a therapist.
  // No action here can modify or disconnect anything -- strictly visibility,
  // via the audited admin_get_therapist_caseload_summary RPC (never raw
  // check-in content or clinical free text).
  const handleToggleCaseload = async () => {
    const nextOpen = !caseloadOpen;
    setCaseloadOpen(nextOpen);
    if (nextOpen && !caseloadSummary && !caseloadLoading) {
      setCaseloadLoading(true);
      setCaseloadError(null);
      const { data, error } = await supabase.rpc('admin_get_therapist_caseload_summary' as any, {
        p_therapist_id: profile.id,
      } as any);
      setCaseloadLoading(false);
      if (error) {
        setCaseloadError(error.message);
        return;
      }
      const row = Array.isArray(data) ? data[0] : data;
      setCaseloadSummary((row as CaseloadSummary) ?? null);
    }
  };


  return (
    <Card>
    <CardContent className="p-4 space-y-3">
      {/* Top row: Name, role badge */}
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <p className="font-medium text-foreground">
              {profile.nickname || t('userCard.noNickname')}
            </p>
            <Badge
              variant={['admin', 'moderator', 'therapist', 'enterprise_admin', 'partner'].includes(role) ? 'default' : 'outline'}
              className={getBadgeStyle()}
            >
              {roleBadgeLabels[role] || role}
            </Badge>
            {hasGrant && (
              <Badge variant="secondary" className="text-xs">
                <Gift className="h-3 w-3 mr-1" />
                {t('userCard.freePremium')}
              </Badge>
            )}
            {profile.strikes_count > 0 && (
              <Badge variant={profile.strikes_count >= 3 ? 'destructive' : 'secondary'}>
                <AlertTriangle className="h-3 w-3 mr-1" />
                {t('userCard.strikeCount', { count: profile.strikes_count })}
              </Badge>
            )}
            {isBanned && (
              <Badge variant="destructive">
                <Ban className="h-3 w-3 mr-1" /> {t('userCard.banned')}
              </Badge>
            )}
            {!isBanned && isSuspended && (
              <Badge variant="destructive" className="bg-orange-600 hover:bg-orange-600">
                <ShieldOff className="h-3 w-3 mr-1" />
                {t('userCard.suspendedUntil', { date: format(new Date(profile.suspended_until!), 'MMM d') })}
              </Badge>
            )}
          </div>

          <p className="text-sm text-muted-foreground mt-1">{profile.email}</p>
          <div className="flex items-center gap-3 mt-1 text-xs text-muted-foreground">
            <span className="flex items-center gap-1">
              <Calendar className="h-3 w-3" />
              {t('userCard.joined', { date: new Date(profile.created_at).toLocaleDateString() })}
            </span>
          </div>
        </div>
      </div>
      
      {/* Bottom row: Actions */}
      <div className="flex items-center gap-2 pt-2 border-t border-border flex-wrap">
        <Select
          value={role}
          onValueChange={handleRoleChange}
          disabled={savingRole}
        >
          <SelectTrigger className="w-32" aria-label={t('userCard.roleSelectAriaLabel')}>
            {savingRole ? <BrandLoader className="h-3.5 w-3.5 animate-spin" /> : <SelectValue />}
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="user">{t('userCard.selectRoleUser')}</SelectItem>
            <SelectItem value="moderator">{t('userCard.selectRoleModerator')}</SelectItem>
            <SelectItem value="therapist">{t('userCard.selectRoleTherapist')}</SelectItem>
            <SelectItem value="enterprise_admin">{t('userCard.selectRoleEnterpriseAdmin')}</SelectItem>
            <SelectItem value="partner">{t('userCard.selectRolePartner')}</SelectItem>
            <SelectItem value="admin">{t('userCard.selectRoleAdmin')}</SelectItem>
          </SelectContent>
        </Select>
        <Button
          variant="outline"
          size="sm"
          onClick={handleAddStrike}
          disabled={addingStrike}
        >
          {addingStrike && <BrandLoader className="h-3.5 w-3.5 animate-spin" />}
          {t('userCard.addStrike')}
        </Button>

        {/* Grant/Revoke Premium */}
        {hasGrant ? (
          <Button
            variant="outline"
            size="sm"
            onClick={() => onRevokePremium(profile.id)}
            className="text-muted-foreground"
          >
            <X className="h-3 w-3 mr-1" />
            {t('userCard.revokePremium')}
          </Button>
        ) : (
          <Popover open={grantOpen} onOpenChange={setGrantOpen}>
            <PopoverTrigger asChild>
              <Button variant="outline" size="sm">
                <Gift className="h-3 w-3 mr-1" />
                {t('userCard.grantPremium')}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-72" align="start" aria-label={t('userCard.grantPopoverTitle')}>
              <div className="space-y-3">
                <div>
                  <h4 className="font-medium text-sm">{t('userCard.grantPopoverTitle')}</h4>
                  <p className="text-xs text-muted-foreground mt-0.5">{t('userCard.grantPopoverDescription')}</p>
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">{t('userCard.noteLabel')}</Label>
                  <Input
                    placeholder={t('userCard.notePlaceholder')}
                    value={grantNote}
                    onChange={e => setGrantNote(e.target.value)}
                    className="h-8 text-sm"
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">{t('userCard.expiresLabel')}</Label>
                  <Input
                    type="date"
                    value={grantExpiry}
                    onChange={e => setGrantExpiry(e.target.value)}
                    className="h-8 text-sm"
                    aria-label={t('userCard.expiresLabel')}
                  />
                </div>
                <div className="flex gap-2">
                  <Button size="sm" className="flex-1" onClick={handleGrant}>
                    {t('userCard.confirm')}
                  </Button>
                  <Button size="sm" variant="outline" className="flex-1" onClick={() => setGrantOpen(false)}>
                    {t('userCard.cancel')}
                  </Button>
                </div>
              </div>
            </PopoverContent>
          </Popover>
        )}

        {/* Moderate (Suspend / Ban) */}
        <Popover open={moderateOpen} onOpenChange={setModerateOpen}>
          <PopoverTrigger asChild>
            <Button variant="outline" size="sm" className={isBanned || isSuspended ? 'text-destructive border-destructive/40' : ''}>
              {isBanned || isSuspended ? <ShieldCheck className="h-3 w-3 mr-1" /> : <ShieldOff className="h-3 w-3 mr-1" />}
              {t('userCard.moderate')}
            </Button>
          </PopoverTrigger>
          <PopoverContent
            className="w-80"
            align="start"
            aria-label={t('userCard.moderatePopoverTitle', { name: profile.nickname || profile.email })}
          >
            <div className="space-y-3">
              <div>
                <h4 className="font-medium text-sm">{t('userCard.moderatePopoverTitle', { name: profile.nickname || profile.email })}</h4>
                <p className="text-xs text-muted-foreground mt-0.5">
                  {t('userCard.moderatePopoverDescription')}
                </p>
              </div>

              {(isBanned || isSuspended) && (
                <Button
                  size="sm"
                  variant="outline"
                  className="w-full"
                  disabled={moderating}
                  onClick={() => callModeration('clear')}
                >
                  <ShieldCheck className="h-3.5 w-3.5 mr-1.5" />
                  {isBanned ? t('userCard.liftBan') : t('userCard.liftSuspension')}
                </Button>
              )}

              <div className="space-y-1">
                <Label className="text-xs">{t('userCard.reasonLabel')}</Label>
                <Input
                  placeholder={t('userCard.reasonPlaceholder')}
                  value={moderateReason}
                  onChange={(e) => setModerateReason(e.target.value)}
                  className="h-8 text-sm"
                />
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs">{t('userCard.suspendForLabel')}</Label>
                <div className="grid grid-cols-3 gap-1.5">
                  <Button size="sm" variant="outline" disabled={moderating} onClick={() => callModeration('suspend', 1)}>{t('userCard.suspend24h')}</Button>
                  <Button size="sm" variant="outline" disabled={moderating} onClick={() => callModeration('suspend', 7)}>{t('userCard.suspend7d')}</Button>
                  <Button size="sm" variant="outline" disabled={moderating} onClick={() => callModeration('suspend', 30)}>{t('userCard.suspend30d')}</Button>
                </div>
                <div className="flex gap-1.5">
                  <Input
                    type="number"
                    min={1}
                    placeholder={t('userCard.customDaysPlaceholder')}
                    value={customDays}
                    onChange={(e) => setCustomDays(e.target.value)}
                    className="h-8 text-sm"
                  />
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={moderating || !customDays || Number(customDays) < 1}
                    onClick={() => callModeration('suspend', Number(customDays))}
                  >
                    {t('userCard.suspend')}
                  </Button>
                </div>
              </div>

              <div className="pt-2 border-t border-border">
                <Button
                  size="sm"
                  variant="destructive"
                  className="w-full"
                  disabled={moderating}
                  onClick={() => callModeration('ban')}
                >
                  <Ban className="h-3.5 w-3.5 mr-1.5" />
                  {t('userCard.banPermanently')}
                </Button>
              </div>
            </div>
          </PopoverContent>
        </Popover>

        {role === 'therapist' && (
          <Button
            variant="outline"
            size="sm"
            onClick={handleToggleCaseload}
            aria-expanded={caseloadOpen}
            aria-controls={caseloadPanelId}
          >
            <Users className="h-3.5 w-3.5 mr-1" />
            {t('userCard.viewCaseload')}
            {caseloadOpen ? (
              <ChevronUp className="h-3.5 w-3.5 ml-1" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5 ml-1" />
            )}
          </Button>
        )}

        {onDeleteAccount && (
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="destructive" size="sm" disabled={deleting}>
                <Trash2 className="h-4 w-4 mr-1" />
                {t('userCard.delete')}
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>{t('userCard.deleteDialogTitle')}</AlertDialogTitle>
                <AlertDialogDescription>
                  {t('userCard.deleteDialogDescription', { name: profile.nickname || profile.email })}
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>{t('userCard.cancel')}</AlertDialogCancel>
                <AlertDialogAction onClick={handleDelete} disabled={deleting} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                  {deleting ? t('userCard.deleting') : t('userCard.deleteAccount')}
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        )}
      </div>

      {/* Read-only caseload summary (therapist rows only). Strictly
          visibility: no action here modifies or disconnects anything. */}
      {role === 'therapist' && caseloadOpen && (
        <div
          id={caseloadPanelId}
          className="rounded-lg border border-border bg-muted/30 p-3 space-y-2"
        >
          {caseloadLoading && (
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <BrandLoader className="h-3.5 w-3.5 animate-spin" />
              {t('userCard.caseloadLoading')}
            </div>
          )}
          {!caseloadLoading && caseloadError && (
            <p className="text-sm text-destructive">{caseloadError}</p>
          )}
          {!caseloadLoading && !caseloadError && caseloadSummary && (
            <dl className="grid grid-cols-2 gap-2 text-sm">
              <div>
                <dt className="text-xs text-muted-foreground">{t('userCard.caseloadActiveClients')}</dt>
                <dd className="font-semibold text-foreground">{caseloadSummary.active_client_count}</dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">{t('userCard.caseloadOpenRiskFlags')}</dt>
                <dd className="font-semibold text-foreground">{caseloadSummary.open_risk_flag_count}</dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">{t('userCard.caseloadQuiet7d')}</dt>
                <dd className="font-semibold text-foreground">{caseloadSummary.quiet_7d_count}</dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">{t('userCard.caseloadQuiet14d')}</dt>
                <dd className="font-semibold text-foreground">{caseloadSummary.quiet_14d_count}</dd>
              </div>
            </dl>
          )}
        </div>
      )}
    </CardContent>
    </Card>
  );
});
