import { useEffect, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { useSay } from '@/i18n/plain';

interface ExampleClientDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Called once the example client exists, so the console can reload its client list. */
  onAdded: () => void | Promise<void>;
  onOpenWorkspace: (clientId: string) => void;
  onOpenClients: () => void;
}

/**
 * Practice run of inviting a client. The person is imaginary: nothing is
 * emailed, the invitation is accepted at once, and the client appears in the
 * client list like any other, marked as an example and removable.
 */
export function ExampleClientDialog({ open, onOpenChange, onAdded, onOpenWorkspace, onOpenClients }: ExampleClientDialogProps) {
  const say = useSay();
  const { toast } = useToast();
  const [name, setName] = useState('Ella Morgan');
  const [email, setEmail] = useState('ella.morgan@example.com');
  const [sending, setSending] = useState(false);
  const [acceptedId, setAcceptedId] = useState<string | null>(null);

  useEffect(() => {
    if (open) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- resets the form each time the dialog closes
    setAcceptedId(null);
    setSending(false);
  }, [open]);

  const send = async () => {
    if (sending || !name.trim()) return;
    setSending(true);
    const { data, error } = await supabase.rpc('add_example_client', { p_name: name.trim(), p_email: email.trim() });
    const result = (data ?? {}) as { ok?: boolean; client_id?: string };
    setSending(false);
    if (error || !result.ok || !result.client_id) {
      toast({ title: say("Couldn't add the example client"), description: say('Please try again in a moment.'), variant: 'destructive' });
      return;
    }
    setAcceptedId(result.client_id);
    await onAdded();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] max-w-md overflow-y-auto">
        {acceptedId ? (
          <>
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <CheckCircle2 className="h-5 w-5 text-primary" aria-hidden="true" />
                {say('Invitation accepted')}
              </DialogTitle>
              <DialogDescription>
                {say('{{name}} is now in your client list, marked as an example. This is what you see when a real client accepts. No email was sent.', { name: name.trim() })}
              </DialogDescription>
            </DialogHeader>
            <p className="text-sm leading-relaxed text-muted-foreground">
              {say('Open the workspace to write notes, build a plan, share an exercise or prepare a session, exactly as you would with a real client. Remove the example from your home screen whenever you like.')}
            </p>
            <DialogFooter className="mt-2 gap-2">
              <Button variant="outline" onClick={() => { onOpenChange(false); onOpenClients(); }}>{say('See in Clients')}</Button>
              <Button onClick={() => { const id = acceptedId; onOpenChange(false); onOpenWorkspace(id); }}>{say('Open workspace')}</Button>
            </DialogFooter>
          </>
        ) : (
          <>
            <DialogHeader>
              <DialogTitle>{say('Invite an example client')}</DialogTitle>
              <DialogDescription>
                {say('Try the whole process with an imaginary client before you invite a real one. Nothing is emailed, and the example does not use one of your client places.')}
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 pt-2">
              <div className="space-y-2">
                <Label htmlFor="example-client-name">{say('Client name')}</Label>
                <Input id="example-client-name" value={name} onChange={(e) => setName(e.target.value.slice(0, 80))} autoComplete="off" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="example-client-email">{say('Email address')}</Label>
                <Input id="example-client-email" type="email" value={email} onChange={(e) => setEmail(e.target.value.slice(0, 200))} autoComplete="off" />
                <p className="text-xs leading-relaxed text-muted-foreground">{say('Any address works here, because no email leaves Theralink for an example client.')}</p>
              </div>
            </div>
            <DialogFooter className="mt-2 gap-2">
              <Button variant="outline" onClick={() => onOpenChange(false)}>{say('Cancel')}</Button>
              <Button onClick={send} disabled={sending || !name.trim()}>{sending ? say('Sending…') : say('Send invitation')}</Button>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
