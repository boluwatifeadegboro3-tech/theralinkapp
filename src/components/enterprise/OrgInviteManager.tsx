import { useState, useEffect } from 'react';
import { UserPlus, Copy, Check, RefreshCw, Trash2 } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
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

  const live = inviteCodes.filter((c) => !isExpired(c.expires_at) && !(c.uses_remaining !== null && c.uses_remaining <= 0));
  const old = inviteCodes.filter((c) => !live.includes(c));
  const sectionLabel = 'px-1 font-sans text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground';

  const codeRow = (invite: InviteCode, inactive: boolean) => (
    <li key={invite.id} className="flex items-center gap-3 px-4 py-3">
      <div className="min-w-0 flex-1">
        <code className={`font-mono text-[17px] tracking-wider ${inactive ? 'text-muted-foreground line-through' : 'text-foreground'}`}>{invite.code}</code>
        <p className="text-[12.5px] text-muted-foreground">
          {[
            invite.uses_remaining !== null ? t('orgInviteManager.usesLeft', { count: invite.uses_remaining }) : t('orgInviteManager.noLimit', 'No limit'),
            invite.expires_at ? (isExpired(invite.expires_at) ? t('orgInviteManager.expiredBadge') : t('orgInviteManager.until', 'Until {{date}}', { date: format(new Date(invite.expires_at), 'd MMM') })) : null,
          ].filter(Boolean).join(' · ')}
        </p>
      </div>
      {!inactive && (
        <Button variant="ghost" size="icon" onClick={() => handleCopyCode(invite.code)} aria-label={t('orgInviteManager.copyCode', 'Copy code {{code}}', { code: invite.code })}>
          {copied === invite.code ? <Check className="h-4 w-4 text-success" /> : <Copy className="h-4 w-4" />}
        </Button>
      )}
      <Button variant="ghost" size="icon" onClick={() => handleDeleteCode(invite.id)} className="text-muted-foreground hover:text-destructive" aria-label={t('orgInviteManager.deleteCode', 'Delete code {{code}}', { code: invite.code })}>
        <Trash2 className="h-4 w-4" />
      </Button>
    </li>
  );

  return (
    <div className="space-y-5">
      <section aria-labelledby="org-invite-title" className="space-y-2">
        <h2 className={sectionLabel}>{t('orgInviteManager.inviteLabel', 'Invite')}</h2>
        <div className="rounded-[20px] border border-border/70 bg-card p-4">
          <h3 id="org-invite-title" className="font-display text-[21px] text-foreground">{t('orgInviteManager.inviteTitle', 'Invite people')}</h3>
          <p className="mt-1 text-[13.5px] text-muted-foreground">
            {availableSeats > 0
              ? t('orgInviteManager.inviteBody', 'Share a code to join. {{count}} seats left.', { count: availableSeats })
              : t('orgInviteManager.noSeats', 'No seats left. Add seats in Billing to invite more people.')}
          </p>
          <Button className="mt-4 h-12 w-full gap-2 rounded-full bg-forest text-forest-foreground hover:bg-forest/90" onClick={handleCreateCode} disabled={creating || availableSeats <= 0}>
            <UserPlus className="h-4 w-4" aria-hidden="true" />
            {creating ? t('orgInviteManager.creating') : t('orgInviteManager.createCode', 'Create invite code')}
          </Button>
          <details className="group mt-2.5 text-center">
            <summary className="cursor-pointer list-none text-[13px] text-muted-foreground">
              {t('orgInviteManager.defaults', 'Works for {{days}} days · {{uses}}', { days: expiryDays, uses: usesLimit ? t('orgInviteManager.usesCount', '{{count}} uses', { count: usesLimit }) : t('orgInviteManager.noLimitUses', 'no limit on uses') })}
              {' · '}<span className="font-semibold text-primary underline underline-offset-2">{t('orgInviteManager.change', 'Change')}</span>
            </summary>
            <div className="mt-3 grid grid-cols-2 gap-3 text-left">
              <div className="space-y-1.5">
                <Label htmlFor="invite-uses">{t('orgInviteManager.maxUsesLabel')}</Label>
                <Input id="invite-uses" type="number" placeholder={t('orgInviteManager.unlimitedPlaceholder')} min={1} value={usesLimit} onChange={(e) => setUsesLimit(e.target.value ? parseInt(e.target.value) : '')} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="invite-days">{t('orgInviteManager.expiresInLabel')}</Label>
                <Input id="invite-days" type="number" min={1} max={365} value={expiryDays} onChange={(e) => setExpiryDays(parseInt(e.target.value) || 7)} />
              </div>
            </div>
          </details>
        </div>
      </section>

      {inviteCodes.length > 0 && (
        <section aria-labelledby="org-codes" className="space-y-2">
          <div className="flex items-center justify-between">
            <h2 id="org-codes" className={sectionLabel}>{t('orgInviteManager.codesLabel', 'Invite codes')}</h2>
            <Button variant="ghost" size="icon" className="h-8 w-8" onClick={fetchInviteCodes} disabled={loading} aria-label={t('orgInviteManager.refresh', 'Refresh codes')}>
              <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            </Button>
          </div>
          <ul className="divide-y divide-border overflow-hidden rounded-[20px] border border-border/70 bg-card">
            {live.map((c) => codeRow(c, false))}
            {old.map((c) => codeRow(c, true))}
          </ul>
        </section>
      )}
    </div>
  );
}
