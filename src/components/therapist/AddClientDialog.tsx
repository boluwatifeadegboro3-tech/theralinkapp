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
  DialogTrigger,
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

  const handleExternalSubmit = async () => {
    await onAddExternal({
      displayName: extName.trim(),
      email: extEmail.trim() || undefined,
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
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          <UserPlus className="h-4 w-4 mr-2" />
          <span className="hidden sm:inline">Add Client</span>
          <span className="sm:hidden">Add</span>
        </Button>
      </DialogTrigger>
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
              <Label htmlFor="invite-email">Client Email</Label>
              <Input
                id="invite-email"
                type="email"
                placeholder="client@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              <p className="text-xs text-muted-foreground">
                They must have a Theralink account. A connection request will be sent.
              </p>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
              <Button onClick={handleInviteSubmit} disabled={isInviting || !email.trim()}>
                {isInviting ? 'Sending...' : 'Send Invitation'}
              </Button>
            </DialogFooter>
          </TabsContent>

          <TabsContent value="external" className="space-y-3 pt-2">
            <div className="space-y-2">
              <Label htmlFor="ext-name">Client Name *</Label>
              <Input
                id="ext-name"
                placeholder="Full name"
                value={extName}
                onChange={(e) => setExtName(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="ext-email">Email (optional)</Label>
              <Input
                id="ext-email"
                type="email"
                placeholder="client@example.com"
                value={extEmail}
                onChange={(e) => setExtEmail(e.target.value)}
              />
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
              <Label htmlFor="ext-notes">Private Notes (optional)</Label>
              <Input
                id="ext-notes"
                placeholder="Referral source, context, etc."
                value={extNotes}
                onChange={(e) => setExtNotes(e.target.value)}
              />
            </div>
            <p className="text-xs text-muted-foreground">
              External clients don't need a Theralink account. You can invite them later.
            </p>
            <DialogFooter>
              <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
              <Button onClick={handleExternalSubmit} disabled={isInviting || !extName.trim()}>
                {isInviting ? 'Adding...' : 'Add Client'}
              </Button>
            </DialogFooter>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
