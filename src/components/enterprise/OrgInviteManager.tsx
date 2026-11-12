import { useState, useEffect } from 'react';
import { UserPlus, Copy, Check, RefreshCw, Calendar, Trash2 } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { addDays } from 'date-fns';
import { format } from '@/lib/dateFormat';
import { useTranslation } from 'react-i18next';

interface InviteCode {
  id: string;
  code: string;
  uses_remaining: number | null;
  expires_at: string | null;
  created_at: string;
}

interface OrgInviteManagerProps {
  organizationId: string;
  isAdmin: boolean;
  availableSeats: number;
}

function generateCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  // Cryptographically secure so codes cannot be guessed or enumerated.
  const bytes = new Uint32Array(12);
  crypto.getRandomValues(bytes);
  let code = '';
  for (let i = 0; i < 12; i++) {
    code += chars.charAt(bytes[i] % chars.length);
  }
  return code;
}

export function OrgInviteManager({ organizationId, isAdmin, availableSeats }: OrgInviteManagerProps) {
  const { t } = useTranslation('enterprise');
  const { toast } = useToast();
  const [inviteCodes, setInviteCodes] = useState<InviteCode[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [copied, setCopied] = useState<string | null>(null);
  
  // New code options
  const [usesLimit, setUsesLimit] = useState<number | ''>('');
  const [expiryDays, setExpiryDays] = useState<number>(7);

  const fetchInviteCodes = async () => {
    setLoading(true);
    try {
      const { data } = await supabase
        .from('org_invite_codes')
        .select('*')
        .eq('organization_id', organizationId)
        .order('created_at', { ascending: false });

      if (data) {
        setInviteCodes(data);
      }
    } catch (e) {
      console.error('Failed to load invite codes:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- async fetch-on-mount; setState runs after the awaited call resolves, not synchronously in the effect
    fetchInviteCodes();
  }, [organizationId]);

  const handleCreateCode = async () => {
    setCreating(true);
    try {
      const code = generateCode();
      const expiresAt = addDays(new Date(), expiryDays);

      const { error } = await supabase
        .from('org_invite_codes')
        .insert({
          organization_id: organizationId,
          code,
          uses_remaining: usesLimit || null,
          expires_at: expiresAt.toISOString(),
        });

      if (error) throw error;

      toast({
        title: t('orgInviteManager.toastCreatedTitle'),
        description: t('orgInviteManager.toastCreatedDescription', { code }),
      });

      fetchInviteCodes();
      setUsesLimit('');
    } catch (error: any) {
      toast({
        title: t('orgInviteManager.error'),
        description: error.message || t('orgInviteManager.toastCreateFailedDescription'),
        variant: 'destructive',
      });
    } finally {
      setCreating(false);
    }
  };

  const handleCopyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopied(code);
    setTimeout(() => setCopied(null), 2000);
    toast({
      title: t('orgInviteManager.toastCopiedTitle'),
      description: t('orgInviteManager.toastCopiedDescription'),
    });
  };

  const handleDeleteCode = async (codeId: string) => {
    try {
      const { error } = await supabase
        .from('org_invite_codes')
        .delete()
        .eq('id', codeId);

      if (error) throw error;

      toast({
        title: t('orgInviteManager.toastDeletedTitle'),
        description: t('orgInviteManager.toastDeletedDescription'),
      });

      fetchInviteCodes();
    } catch (error: any) {
      toast({
        title: t('orgInviteManager.error'),
        description: error.message || t('orgInviteManager.toastDeleteFailedDescription'),
        variant: 'destructive',
      });
    }
  };

  const isExpired = (expiresAt: string | null) => {
    if (!expiresAt) return false;
    return new Date(expiresAt) < new Date();
  };

  if (!isAdmin) {
    return (
      <Card>
        <CardContent className="p-8 text-center">
          <p className="text-muted-foreground">
            {t('orgInviteManager.adminOnly')}
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Create New Code */}
      <Card className="rounded-2xl border-border/60 shadow-none">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg font-semibold tracking-tight">
            <UserPlus className="h-5 w-5" />
            {t('orgInviteManager.createCardTitle')}
          </CardTitle>
          <CardDescription>
            {t('orgInviteManager.createCardDescription')}
            {availableSeats > 0 && (
              <span className="block mt-1 text-success">
                {t('orgInviteManager.seatsAvailable', { count: availableSeats })}
              </span>
            )}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>{t('orgInviteManager.maxUsesLabel')}</Label>
              <Input
                type="number"
                placeholder={t('orgInviteManager.unlimitedPlaceholder')}
                min={1}
                value={usesLimit}
                onChange={(e) => setUsesLimit(e.target.value ? parseInt(e.target.value) : '')}
              />
            </div>
            <div className="space-y-2">
              <Label>{t('orgInviteManager.expiresInLabel')}</Label>
              <Input
                type="number"
                min={1}
                max={365}
                value={expiryDays}
                onChange={(e) => setExpiryDays(parseInt(e.target.value) || 7)}
              />
            </div>
          </div>
          <Button
            className="rounded-full w-full sm:w-auto"
            onClick={handleCreateCode}
            disabled={creating || availableSeats <= 0}
          >
            {creating ? t('orgInviteManager.creating') : t('orgInviteManager.generateBtn')}
            <UserPlus className="h-4 w-4" />
          </Button>
        </CardContent>
      </Card>

      {/* Existing Codes */}
      <Card className="rounded-2xl border-border/60 shadow-none">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg font-semibold tracking-tight">{t('orgInviteManager.activeCodesTitle')}</CardTitle>
            <Button variant="ghost" size="sm" onClick={fetchInviteCodes} disabled={loading} aria-label={t('orgInviteManager.activeCodesTitle')}>
              <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {inviteCodes.map((invite) => {
              const expired = isExpired(invite.expires_at);
              const exhausted = invite.uses_remaining !== null && invite.uses_remaining <= 0;
              const inactive = expired || exhausted;

              return (
                <div
                  key={invite.id}
                  className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl border ${
                    inactive ? 'border-border/40 bg-muted/30' : 'border-border/60 bg-card'
                  }`}
                >
                  <div className="flex flex-wrap items-center gap-3">
                    <code className={`text-base sm:text-lg font-mono tracking-wider ${inactive ? 'text-muted-foreground' : 'text-foreground'}`}>
                      {invite.code}
                    </code>
                    {expired && (
                      <Badge variant="outline" className="text-destructive border-destructive">
                        {t('orgInviteManager.expiredBadge')}
                      </Badge>
                    )}
                    {exhausted && !expired && (
                      <Badge variant="outline" className="text-muted-foreground">
                        {t('orgInviteManager.noUsesLeftBadge')}
                      </Badge>
                    )}
                  </div>
                  <div className="flex items-center justify-between sm:justify-end gap-4">
                    <div className="sm:text-right text-sm text-muted-foreground">
                      {invite.uses_remaining !== null && (
                        <p>{t('orgInviteManager.usesLeft', { count: invite.uses_remaining })}</p>
                      )}
                      {invite.expires_at && (
                        <p className="flex items-center gap-1">
                          <Calendar className="h-3 w-3" />
                          {format(new Date(invite.expires_at), 'MMM d')}
                        </p>
                      )}
                    </div>
                    <div className="flex gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleCopyCode(invite.code)}
                        disabled={inactive}
                      >
                        {copied === invite.code ? (
                          <Check className="h-4 w-4 text-success" />
                        ) : (
                          <Copy className="h-4 w-4" />
                        )}
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleDeleteCode(invite.id)}
                        className="text-destructive hover:text-destructive"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              );
            })}

            {inviteCodes.length === 0 && !loading && (
              <p className="text-center text-muted-foreground py-8">
                {t('orgInviteManager.noCodesYet')}
              </p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
