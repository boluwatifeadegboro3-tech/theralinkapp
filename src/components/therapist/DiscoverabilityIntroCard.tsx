import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Globe, X } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { toast } from 'sonner';

/**
 * Nudge banner shown on the therapist dashboard when their public listing
 * is off. Offers one-tap activation (flips discoverable=true and routes to
 * Settings so they can complete bio/photo/focus areas). Dismissal hides
 * the banner for 14 days.
 */
export function DiscoverabilityIntroCard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);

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
      if (d.discoverable) return;
      const dismissedAt = d.discoverability_intro_dismissed_at
        ? new Date(d.discoverability_intro_dismissed_at).getTime()
        : 0;
      const fourteenDaysMs = 14 * 24 * 60 * 60 * 1000;
      if (Date.now() - dismissedAt > fourteenDaysMs) setShow(true);
    })();
    return () => { cancelled = true; };
  }, [user]);

  const turnOn = async () => {
    if (!user || busy) return;
    setBusy(true);
    // Must go through the protected write path: a profile trigger rejects
    // direct writes to the listing columns, which silently un-listed people.
    const { error } = await supabase.rpc('set_own_discoverability' as any, { _discoverable: true });

    setBusy(false);
    if (error) {
      toast.error("Couldn't turn on discoverability. Please try from Settings.");
      navigate('/settings?section=discoverability');
      return;
    }
    toast.success('Discoverability turned on. Finish your public profile to appear in search.');
    setShow(false);
    navigate('/settings?section=discoverability');
  };

  const dismiss = async () => {
    setShow(false);
    if (user) {
      await supabase
        .from('profiles')
        .update({ discoverability_intro_dismissed_at: new Date().toISOString() } as any)
        .eq('id', user.id);
    }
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
              Clients can't see you yet
            </h3>
            <p className="text-sm text-muted-foreground mt-1">
              Your public listing is off, so you won't appear when people search the
              Find a Therapist directory. Turn it on to be discoverable. you stay in
              full control of what's shown.
            </p>
            <div className="flex flex-wrap gap-2 mt-3">
              <Button size="sm" onClick={turnOn} disabled={busy}>
                {busy ? 'Turning on…' : 'Turn on discoverability'}
              </Button>
              <Button size="sm" variant="ghost" onClick={dismiss}>
                Not now
              </Button>
            </div>
          </div>
          <button
            type="button"
            aria-label="Dismiss"
            onClick={dismiss}
            className="text-muted-foreground hover:text-foreground shrink-0"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </CardContent>
    </Card>
  );
}
