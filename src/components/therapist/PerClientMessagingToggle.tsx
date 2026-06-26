import { useEffect, useState } from 'react';
import { MessageCircle, MessageCircleOff } from 'lucide-react';
import { Switch } from '@/components/ui/switch';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

interface Props {
  therapistClientId: string;
}

export function PerClientMessagingToggle({ therapistClientId }: Props) {
  const { toast } = useToast();
  const [disabled, setDisabled] = useState(false);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (!therapistClientId) return;
    (supabase as any)
      .from('therapist_clients')
      .select('messaging_disabled')
      .eq('id', therapistClientId)
      .single()
      .then(({ data }: any) => {
        setDisabled(!!data?.messaging_disabled);
        setLoaded(true);
      });
  }, [therapistClientId]);

  const toggle = async (allow: boolean) => {
    const next = !allow; // switch shows "Allow messaging", DB stores `messaging_disabled`
    setDisabled(next);
    const { error } = await (supabase as any)
      .from('therapist_clients')
      .update({ messaging_disabled: next })
      .eq('id', therapistClientId);
    if (error) {
      setDisabled(!next);
      toast({ title: 'Could not update', description: error.message, variant: 'destructive' });
    } else {
      toast({
        title: next ? 'Messaging disabled for this client' : 'Messaging enabled for this client',
        description: next
          ? 'This client will see a notice that you communicate inside sessions only.'
          : 'This client can message you (if your global setting allows it).',
      });
    }
  };

  if (!loaded) return null;
  const allow = !disabled;

  return (
    <div className="rounded-xl border border-border bg-card p-3 flex items-center justify-between gap-3">
      <div className="flex items-start gap-2">
        {allow ? (
          <MessageCircle className="h-4 w-4 text-primary mt-0.5 shrink-0" />
        ) : (
          <MessageCircleOff className="h-4 w-4 text-muted-foreground mt-0.5 shrink-0" />
        )}
        <div>
          <p className="text-sm font-medium text-foreground">Allow between sessions messaging</p>
          <p className="text-xs text-muted-foreground">
            Overrides your global setting for this client only. Crisis alerts still come through.
          </p>
        </div>
      </div>
      <Switch checked={allow} onCheckedChange={toggle} />
    </div>
  );
}
