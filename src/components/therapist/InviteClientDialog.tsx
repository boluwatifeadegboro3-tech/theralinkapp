import { useState, useEffect } from 'react';
import { UserPlus, Link2, Copy, Check, QrCode, Mail } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { useToast } from '@/hooks/use-toast';

interface InviteClientDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onInvite: (email: string) => Promise<void>;
  isInviting: boolean;
}

export function InviteClientDialog({ 
  open, 
  onOpenChange, 
  onInvite, 
  isInviting 
}: InviteClientDialogProps) {
  const { user } = useAuth();
  const { toast } = useToast();
  const [email, setEmail] = useState('');
  const [inviteLink, setInviteLink] = useState('');
  const [linkLoading, setLinkLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleSubmit = async () => {
    await onInvite(email);
    setEmail('');
  };

  const generateInviteLink = async () => {
    if (!user) return;
    setLinkLoading(true);
    try {
      const { data, error } = await (supabase as any)
        .from('therapist_invite_tokens')
        .insert([{
          therapist_user_id: user.id,
        }])
        .select('token')
        .single();

      if (error) throw error;

      const baseUrl = window.location.origin;
      const link = `${baseUrl}/join/${data.token}`;
      setInviteLink(link);
    } catch (err) {
      toast({ title: 'Error', description: 'Could not generate invite link.', variant: 'destructive' });
    } finally {
      setLinkLoading(false);
    }
  };

  const copyLink = async () => {
    if (!inviteLink) return;
    await navigator.clipboard.writeText(inviteLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
    toast({ title: 'Copied!', description: 'Invite link copied to clipboard.' });
  };

  // Reset state when dialog closes
  useEffect(() => {
    if (!open) {
      setEmail('');
      setInviteLink('');
      setCopied(false);
    }
  }, [open]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          <UserPlus className="h-4 w-4 mr-2" />
          <span className="hidden sm:inline">Invite Client</span>
          <span className="sm:hidden">Invite</span>
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle>Invite a Client</DialogTitle>
          <DialogDescription>
            Choose how to invite your client to connect with you on Theralink.
          </DialogDescription>
        </DialogHeader>

        <Tabs defaultValue="email" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="email" className="gap-1 text-xs">
              <Mail className="h-3 w-3" />
              Email
            </TabsTrigger>
            <TabsTrigger value="link" className="gap-1 text-xs">
              <Link2 className="h-3 w-3" />
              Link
            </TabsTrigger>
            <TabsTrigger value="qr" className="gap-1 text-xs">
              <QrCode className="h-3 w-3" />
              QR Code
            </TabsTrigger>
          </TabsList>

          {/* Email tab */}
          <TabsContent value="email" className="space-y-4 pt-4">
            <div className="space-y-2">
              <Label htmlFor="email">Client Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="client@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              <p className="text-xs text-muted-foreground">They must have a Theralink account.</p>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => onOpenChange(false)}>
                Cancel
              </Button>
              <Button onClick={handleSubmit} disabled={isInviting || !email.trim()}>
                {isInviting ? 'Sending...' : 'Send Invitation'}
              </Button>
            </DialogFooter>
          </TabsContent>

          {/* Link tab */}
          <TabsContent value="link" className="space-y-4 pt-4">
            <p className="text-sm text-muted-foreground">
              Generate a unique invite link to share with your client via any channel. The link expires in 7 days.
            </p>
            {inviteLink ? (
              <div className="space-y-2">
                <div className="flex gap-2">
                  <Input value={inviteLink} readOnly className="text-xs" />
                  <Button size="icon" variant="outline" onClick={copyLink}>
                    {copied ? <Check className="h-4 w-4 text-[hsl(var(--success,142_70%_45%))]" /> : <Copy className="h-4 w-4" />}
                  </Button>
                </div>
                <Button variant="outline" size="sm" onClick={generateInviteLink} className="w-full">
                  Generate new link
                </Button>
              </div>
            ) : (
              <Button onClick={generateInviteLink} disabled={linkLoading} className="w-full">
                {linkLoading ? 'Generating...' : 'Generate Invite Link'}
              </Button>
            )}
          </TabsContent>

          {/* QR Code tab */}
          <TabsContent value="qr" className="space-y-4 pt-4">
            <p className="text-sm text-muted-foreground">
              Show this QR code to your client during an in-person session. They can scan it to connect with you.
            </p>
            {inviteLink ? (
              <div className="flex flex-col items-center gap-3">
                <div className="w-48 h-48 bg-card border rounded-lg flex items-center justify-center p-4">
                  {/* Simple QR representation using CSS grid */}
                  <img
                    src={`https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${encodeURIComponent(inviteLink)}`}
                    alt="QR Code"
                    className="w-full h-full"
                  />
                </div>
                <p className="text-xs text-muted-foreground text-center">
                  Scan to join as your client
                </p>
                <Button variant="outline" size="sm" onClick={copyLink} className="gap-2">
                  {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                  Copy link
                </Button>
              </div>
            ) : (
              <Button onClick={generateInviteLink} disabled={linkLoading} className="w-full">
                {linkLoading ? 'Generating...' : 'Generate QR Code'}
              </Button>
            )}
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
