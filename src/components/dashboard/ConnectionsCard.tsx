import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Card, CardContent } from '@/components/ui/card';
import { Users, ChevronRight } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';

/**
 * Small dashboard card that appears only when the client has at least one
 * pending OUTGOING therapist request. Clicking it opens the Connections page.
 *
 * Deliberately counts only `client_requests` here, not incoming
 * `client_invitations` — those already get a full, detailed treatment via
 * PendingInvitationsCard (photo, message, accept/decline), and counting them
 * here too meant the same single invite could fire two near-identical
 * "you have a pending connection" cards on the same dashboard.
 */
export function ConnectionsCard() {
  const { user } = useAuth();
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    (async () => {
      const { count: out } = await supabase.from('client_requests').select('id', { count: 'exact', head: true })
        .eq('client_user_id', user.id).eq('status', 'pending');
      if (!cancelled) setCount(out || 0);
    })();
    return () => { cancelled = true; };
  }, [user]);

  if (count === 0) return null;

  return (
    <Link to="/connections" className="block">
      <Card className="hover:border-primary transition-colors">
        <CardContent className="p-4 flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
            <Users className="w-5 h-5 text-primary" />
          </div>
          <div className="flex-1">
            <p className="font-medium text-sm">Waiting on {count === 1 ? 'a therapist' : 'therapists'}</p>
            <p className="text-xs text-muted-foreground">
              {count === 1
                ? "You've sent 1 request that hasn't been answered yet."
                : `You've sent ${count} requests that haven't been answered yet.`}
            </p>
          </div>
          <ChevronRight className="w-4 h-4 text-muted-foreground" />
        </CardContent>
      </Card>
    </Link>
  );
}
