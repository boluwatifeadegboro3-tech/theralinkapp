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

  useEffect(() => {
    fetchInviteCodes();
  }, [organizationId]);

  const fetchInviteCodes = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('org_invite_codes')
      .select('*')
      .eq('organization_id', organizationId)
      .order('created_at', { ascending: false });

    if (data) {
      setInviteCodes(data);
    }
    setLoading(false);
  };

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
        title: 'Invite code created',
        description: `Code: ${code}`,
      });

      fetchInviteCodes();
      setUsesLimit('');
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to create invite code.',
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
      title: 'Copied!',
      description: 'Invite code copied to clipboard.',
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
        title: 'Code deleted',
        description: 'The invite code has been removed.',
      });

      fetchInviteCodes();
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to delete code.',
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
            Only organization admins can manage invite codes.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Create New Code */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <UserPlus className="h-5 w-5" />
            Create Invite Code
          </CardTitle>
          <CardDescription>
            Generate a code for new members to join your organization.
            {availableSeats > 0 && (
              <span className="block mt-1 text-success">
                {availableSeats} seat{availableSeats !== 1 ? 's' : ''} available
              </span>
            )}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Max Uses (optional)</Label>
              <Input
                type="number"
                placeholder="Unlimited"
                min={1}
                value={usesLimit}
                onChange={(e) => setUsesLimit(e.target.value ? parseInt(e.target.value) : '')}
              />
            </div>
            <div className="space-y-2">
              <Label>Expires In (days)</Label>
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
            variant="hero"
            onClick={handleCreateCode}
            disabled={creating || availableSeats <= 0}
          >
            {creating ? 'Creating...' : 'Generate Invite Code'}
            <UserPlus className="h-4 w-4" />
          </Button>
        </CardContent>
      </Card>

      {/* Existing Codes */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Active Invite Codes</CardTitle>
            <Button variant="ghost" size="sm" onClick={fetchInviteCodes} disabled={loading}>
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
                  className={`flex items-center justify-between p-3 rounded-lg border ${
                    inactive ? 'border-muted bg-muted/30' : 'border-border'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <code className={`text-lg font-mono ${inactive ? 'text-muted-foreground' : 'text-foreground'}`}>
                      {invite.code}
                    </code>
                    {expired && (
                      <Badge variant="outline" className="text-destructive border-destructive">
                        Expired
                      </Badge>
                    )}
                    {exhausted && !expired && (
                      <Badge variant="outline" className="text-muted-foreground">
                        No uses left
                      </Badge>
                    )}
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-right text-sm text-muted-foreground">
                      {invite.uses_remaining !== null && (
                        <p>{invite.uses_remaining} uses left</p>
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
                No invite codes yet. Create one to invite team members.
              </p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
