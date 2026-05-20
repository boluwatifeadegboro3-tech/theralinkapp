import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Globe, X } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';

/**
 * One-time awareness card shown on the therapist dashboard introducing
 * the public Find a Therapist listing. Dismissal is persisted on the
 * profile so it never reappears.
 */
export function DiscoverabilityIntroCard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [show, setShow] = useState(false);

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    (async () => {
      const { data } = await supabase
        .from('profiles')
        .select('discoverable, discoverability_intro_dismissed_at')
        .eq('id', user.id)
        .maybeSingle();
      if (cancelled || !data) return;
      const d = data as any;
      if (!d.discoverable && !d.discoverability_intro_dismissed_at) {
        setShow(true);
      }
    })();
    return () => { cancelled = true; };
  }, [user]);

  const dismiss = async (goToSetup: boolean) => {
    setShow(false);
    if (user) {
      await supabase
        .from('profiles')
        .update({ discoverability_intro_dismissed_at: new Date().toISOString() } as any)
        .eq('id', user.id);
    }
    if (goToSetup) navigate('/settings?section=discoverability');
  };

  if (!show) return null;

  return (
    <Card className="mb-4 border-primary/20 bg-primary/5">
      <CardContent className="p-4 sm:p-5">
        <div className="flex items-start gap-3">
          <div className="rounded-full bg-primary/10 p-2 shrink-0">
            <Globe className="h-5 w-5 text-primary" />
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="text-base font-semibold text-foreground">
              Want new clients to find you?
            </h3>
            <p className="text-sm text-muted-foreground mt-1">
              Theralink has a public Find a Therapist page where people looking for support can
              discover you and request a session. It's completely optional and off by default —
              you're in full control of whether you're listed and what's shown. You can switch it
              on any time from Settings.
            </p>
            <div className="flex flex-wrap gap-2 mt-3">
              <Button size="sm" onClick={() => dismiss(true)}>
                Set up my listing
              </Button>
              <Button size="sm" variant="ghost" onClick={() => dismiss(false)}>
                Maybe later
              </Button>
            </div>
          </div>
          <button
            type="button"
            aria-label="Dismiss"
            onClick={() => dismiss(false)}
            className="text-muted-foreground hover:text-foreground shrink-0"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </CardContent>
    </Card>
  );
}
