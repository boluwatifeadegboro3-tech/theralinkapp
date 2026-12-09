import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { motion, useReducedMotion } from 'framer-motion';
import { Card, CardContent } from '@/components/ui/card';
import { Users, ChevronRight } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { riseIn } from '@/lib/motion';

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
export function ConnectionsCard({
  onVisibilityChange,
}: {
  /** Lets a parent section (e.g. "Your support") hide its own header when
   * every card inside it has nothing to show. */
  onVisibilityChange?: (visible: boolean) => void;
} = {}) {
  const { t } = useTranslation('dashboard');
  const { user } = useAuth();
  const reduceMotion = useReducedMotion();
  const [count, setCount] = useState(0);

  useEffect(() => {
    onVisibilityChange?.(count > 0);
  }, [count, onVisibilityChange]);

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
    <motion.div initial={reduceMotion ? false : riseIn.initial} animate={riseIn.animate} transition={riseIn.transition}>
      <a href="#requests" onClick={() => { const d = document.getElementById('requests') as HTMLDetailsElement | null; if (d) { d.open = true; d.scrollIntoView({ behavior: 'smooth', block: 'start' }); } }} className="block">
        <Card className="hover:border-primary transition-colors">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
              <Users className="w-5 h-5 text-primary" />
            </div>
            <div className="flex-1">
              <p className="font-medium text-sm">{t('connectionsCard.waitingOn', { count })}</p>
              <p className="text-xs text-muted-foreground">
                {t('connectionsCard.requestsSent', { count })}
              </p>
            </div>
            <ChevronRight className="w-4 h-4 text-muted-foreground" />
          </CardContent>
        </Card>
      </a>
    </motion.div>
  );
}
