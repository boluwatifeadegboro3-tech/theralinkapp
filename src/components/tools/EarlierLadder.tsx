import { useEffect, useState } from 'react';
import { ChevronRight } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { useSay } from '@/i18n/plain';

/** The older fear ladder left the Toolkit. Someone who started one can still carry on with it from here. */
export function EarlierLadder({ onOpen }: { onOpen: () => void }) {
  const say = useSay();
  const { user } = useAuth();
  const [has, setHas] = useState(false);

  useEffect(() => {
    if (!user) return;
    let alive = true;
    supabase.from('exposure_ladder_items').select('id').eq('user_id', user.id).limit(1)
      .then(({ data, error }) => {
        if (error) console.warn('earlier ladder not read', error);
        if (alive) setHas(Boolean(data?.length));
      });
    return () => { alive = false; };
  }, [user]);

  if (!has) return null;
  return (
    <button type="button" onClick={onOpen} className="flex min-h-[52px] w-full items-center justify-between gap-3 border-t border-border px-1 py-2.5 text-start text-[17px] font-medium text-foreground hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
      {say('Open the ladder you made before')}
      <ChevronRight className="h-[18px] w-[18px] shrink-0 text-muted-foreground rtl:rotate-180" aria-hidden="true" />
    </button>
  );
}
