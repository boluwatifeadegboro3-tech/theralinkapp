import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Card, CardContent } from '@/components/ui/card';
import { Users, ChevronRight } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';

/**
 * Small dashboard card that appears only when the client has at least one
 * pending outgoing request or incoming invitation. Clicking it opens the
 * Connections page.
 */
export function ConnectionsCard() {
  const { user } = useAuth();
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    (async () => {
      const [{ count: out }, { count: inc }] = await Promise.all([
        supabase.from('client_requests').select('id', { count: 'exact', head: true })
          .eq('client_user_id', user.id).eq('status', 'pending'),
        (supabase as any).from('client_invitations').select('id', { count: 'exact', head: true })
          .eq('invited_user_id', user.id).eq('status', 'pending'),
      ]);
      if (!cancelled) setCount((out || 0) + (inc || 0));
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
            <p className="font-medium text-sm">Pending connection {count === 1 ? 'request' : 'requests'}</p>
            <p className="text-xs text-muted-foreground">
              You have {count} pending {count === 1 ? 'item' : 'items'} in your Connections.
            </p>
          </div>
          <ChevronRight className="w-4 h-4 text-muted-foreground" />
        </CardContent>
      </Card>
    </Link>
  );
}
