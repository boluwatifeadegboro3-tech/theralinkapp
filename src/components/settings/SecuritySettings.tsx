import { useEffect, useState } from 'react';
import { Lock, Eye, EyeOff } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { useTranslation } from 'react-i18next';
import { TwoStepVerificationCard } from './TwoStepVerificationCard';
import { SecurityHealthCard } from './SecurityHealthCard';

export function SecuritySettings() {
  const { t } = useTranslation('settings');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [updating, setUpdating] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    const open = () => setDialogOpen(true);
    window.addEventListener('security:open-password', open);
    return () => window.removeEventListener('security:open-password', open);
  }, []);


  const [signingOutOthers, setSigningOutOthers] = useState(false);

  const handleSignOutOthers = async () => {
    setSigningOutOthers(true);
    try {
      const { error } = await supabase.auth.signOut({ scope: 'others' });
      if (error) throw error;
      toast({
        title: t('securitySettings.toastSignedOutOthersTitle'),
        description: t('securitySettings.toastSignedOutOthersDescription'),
      });
    } catch (error: any) {
      toast({
        title: t('securitySettings.error'),
        description: error.message || t('securitySettings.toastSignOutFailedDescription'),
        variant: 'destructive',
      });
    } finally {
      setSigningOutOthers(false);
    }
  };

  const handleChangePassword = async () => {
    if (newPassword.length < 6) {
      toast({
        title: t('securitySettings.toastPasswordTooShortTitle'),
        description: t('securitySettings.toastPasswordTooShortDescription'),
        variant: 'destructive',
      });
      return;
    }

    if (newPassword !== confirmPassword) {
      toast({
        title: t('securitySettings.toastPasswordsDontMatchTitle'),
        description: t('securitySettings.toastPasswordsDontMatchDescription'),
        variant: 'destructive',
      });
      return;
    }

    setUpdating(true);
    try {
      const { error } = await supabase.auth.updateUser({
        password: newPassword
      });

      if (error) throw error;

      toast({
        title: t('securitySettings.toastPasswordUpdatedTitle'),
        description: t('securitySettings.toastPasswordUpdatedDescription'),
      });
      setDialogOpen(false);
      setNewPassword('');
      setConfirmPassword('');
      window.dispatchEvent(new CustomEvent('security:rechecked'));
    } catch (error: any) {
      toast({
        title: t('securitySettings.error'),
        description: error.message || t('securitySettings.toastUpdateFailedDescription'),
        variant: 'destructive',
      });
    } finally {
      setUpdating(false);
    }
  };

  return (
    <div className="space-y-4">
    <SecurityHealthCard />
    <Card id="password-card">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Lock className="h-5 w-5 text-primary" />
          {t('securitySettings.title')}
        </CardTitle>
        <CardDescription>
          {t('securitySettings.description')}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex items-center justify-between p-3 rounded-lg bg-muted/30">
          <div>
            <p className="font-medium text-foreground">{t('securitySettings.otherDevices')}</p>
            <p className="text-sm text-muted-foreground">
              {t('securitySettings.otherDevicesDescription')}
            </p>
          </div>
          <Button variant="outline" size="sm" onClick={handleSignOutOthers} disabled={signingOutOthers}>
            {signingOutOthers ? t('securitySettings.signingOut') : t('securitySettings.signOutOthers')}
          </Button>
        </div>
        <div className="flex items-center justify-between p-3 rounded-lg bg-muted/30 mt-3">
          <div>
            <p className="font-medium text-foreground">{t('securitySettings.password')}</p>
            <p className="text-sm text-muted-foreground">
              {t('securitySettings.passwordDescription')}
            </p>
          </div>
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button variant="outline" size="sm">
                {t('securitySettings.change')}
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>{t('securitySettings.changePasswordTitle')}</DialogTitle>
                <DialogDescription>
                  {t('securitySettings.changePasswordDescription')}
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="new-password">{t('securitySettings.newPassword')}</Label>
                  <div className="relative">
                    <Input
                      id="new-password"
                      type={showPassword ? 'text' : 'password'}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder={t('securitySettings.newPasswordPlaceholder')}
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="absolute right-0 top-0 h-full px-3 hover:bg-transparent"
                      onClick={() => setShowPassword(!showPassword)}
                      aria-label={showPassword ? t('securitySettings.hidePasswordAria') : t('securitySettings.showPasswordAria')}
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4 text-muted-foreground" />
                      ) : (
                        <Eye className="h-4 w-4 text-muted-foreground" />
                      )}
                    </Button>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="confirm-password">{t('securitySettings.confirmPassword')}</Label>
                  <Input
                    id="confirm-password"
                    type={showPassword ? 'text' : 'password'}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder={t('securitySettings.confirmPasswordPlaceholder')}
                  />
                </div>
              </div>
              <div className="flex gap-3 justify-end">
                <Button variant="outline" onClick={() => setDialogOpen(false)}>
                  {t('securitySettings.cancel')}
                </Button>
                <Button
                  onClick={handleChangePassword}
                  disabled={updating || !newPassword || !confirmPassword}
                >
                  {updating ? t('securitySettings.updating') : t('securitySettings.updatePassword')}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </CardContent>
    </Card>
    <TwoStepVerificationCard />
    </div>
  );
}
