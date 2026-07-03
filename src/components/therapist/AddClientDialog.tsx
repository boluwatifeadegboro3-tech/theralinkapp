import { useState, useEffect } from 'react';
import { UserPlus, Globe, User } from 'lucide-react';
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
  
} from '@/components/ui/dialog';

interface AddClientDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onInvite: (email: string) => Promise<void>;
  onAddExternal: (data: { displayName: string; email?: string; phone?: string; notes?: string }) => Promise<void>;
  isInviting: boolean;
}

export function AddClientDialog({ open, onOpenChange, onInvite, onAddExternal, isInviting }: AddClientDialogProps) {
  const [email, setEmail] = useState('');
  const [extName, setExtName] = useState('');
  const [extEmail, setExtEmail] = useState('');
  const [extPhone, setExtPhone] = useState('');
  const [extNotes, setExtNotes] = useState('');
  const [activeTab, setActiveTab] = useState('invite');

  const handleInviteSubmit = async () => {
    await onInvite(email);
    setEmail('');
  };

  const externalEmailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(extEmail.trim());

  const handleExternalSubmit = async () => {
    if (!extName.trim() || !externalEmailValid) return;
    await onAddExternal({
      displayName: extName.trim(),
      email: extEmail.trim(),
      phone: extPhone.trim() || undefined,
      notes: extNotes.trim() || undefined,
    });
    setExtName('');
    setExtEmail('');
    setExtPhone('');
    setExtNotes('');
  };

  useEffect(() => {
    if (!open) {
      setEmail('');
      setExtName('');
      setExtEmail('');
      setExtPhone('');
      setExtNotes('');
    }
  }, [open]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Add a Client</DialogTitle>
          <DialogDescription>
            Invite an existing Theralink user or add an external client to manage offline.
          </DialogDescription>
        </DialogHeader>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="mt-2">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="invite" className="text-xs gap-1.5">
              <Globe className="h-3.5 w-3.5" />
              Invite User
            </TabsTrigger>
            <TabsTrigger value="external" className="text-xs gap-1.5">
              <User className="h-3.5 w-3.5" />
              External Client
            </TabsTrigger>
          </TabsList>

          <TabsContent value="invite" className="space-y-4 pt-2">
            <div className="space-y-2">
              <Label htmlFor="invite-email">Client email</Label>
              <Input
                id="invite-email"
                type="email"
                placeholder="client@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              <p className="text-xs text-muted-foreground">
                We'll email them a private invite. They don't need a Theralink account yet — they can sign up when they accept.
              </p>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
              <Button onClick={handleInviteSubmit} disabled={isInviting || !email.trim()}>
                {isInviting ? 'Sending...' : 'Send invitation'}
              </Button>
            </DialogFooter>
          </TabsContent>

          <TabsContent value="external" className="space-y-3 pt-2">
            <div className="space-y-2">
              <Label htmlFor="ext-name">Client name *</Label>
              <Input
                id="ext-name"
                placeholder="Full name"
                value={extName}
                onChange={(e) => setExtName(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="ext-email">Client email *</Label>
              <Input
                id="ext-email"
                type="email"
                placeholder="client@example.com"
                value={extEmail}
                onChange={(e) => setExtEmail(e.target.value)}
                aria-invalid={extEmail.length > 0 && !externalEmailValid}
              />
              <p className="text-xs text-muted-foreground">
                Required — this is how we'll send them their private invite.
              </p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="ext-phone">Phone (optional)</Label>
              <Input
                id="ext-phone"
                type="tel"
                placeholder="+44 7700 900000"
                value={extPhone}
                onChange={(e) => setExtPhone(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="ext-notes">Private notes (optional)</Label>
              <Input
                id="ext-notes"
                placeholder="Referral source, context, etc."
                value={extNotes}
                onChange={(e) => setExtNotes(e.target.value)}
              />
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
              <Button
                onClick={handleExternalSubmit}
                disabled={isInviting || !extName.trim() || !externalEmailValid}
              >
                {isInviting ? 'Adding...' : 'Add client'}
              </Button>
            </DialogFooter>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
