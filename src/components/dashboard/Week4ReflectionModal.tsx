import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/integrations/supabase/client';
import { OVERLAY_PRIORITY, useOverlaySlot } from '@/lib/overlayQueue';

type Answer = 'helping' | 'figuring_out' | 'instead_of_reaching_out';

/**
 * Week-4 soft check in. Shows once for users whose account is between 25 and 35
 * days old and who haven't answered yet. If they say "using it instead of
 * reaching out", we surface Find Support / invite-therapist as soft CTAs.
 */
export function Week4ReflectionModal() {
  const { user, profile } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [answer, setAnswer] = useState<Answer | null>(null);
  const [submitting, setSubmitting] = useState(false);
  // Never stack on top of another prompt.
  const canShow = useOverlaySlot('week4-reflection', OVERLAY_PRIORITY.week4, open);

  useEffect(() => {
    if (!user || !profile) return;
    if ((profile as any).week4_reflection_answered_at) return;
    const created = profile.created_at ? new Date(profile.created_at).getTime() : 0;
    if (!created) return;
    const days = (Date.now() - created) / (1000 * 60 * 60 * 24);
    if (days >= 25 && days <= 35) {
      const dismissedKey = `theralink_week4_dismissed_${user.id}`;
      if (sessionStorage.getItem(dismissedKey)) return;
      const t = setTimeout(() => setOpen(true), 1200);
      return () => clearTimeout(t);
    }
  }, [user, profile]);

  const submit = async (choice: Answer) => {
    if (!user) return;
    setSubmitting(true);
    setAnswer(choice);
    try {
      await (supabase as any).from('week4_reflections').insert({ user_id: user.id, answer: choice });
      await (supabase as any)
        .from('profiles')
        .update({ week4_reflection_answered_at: new Date().toISOString() })
        .eq('id', user.id);
    } catch {
      // Non-blocking. UX continues regardless.
    }
    setSubmitting(false);
  };

  const close = () => {
    if (user) sessionStorage.setItem(`theralink_week4_dismissed_${user.id}`, '1');
    setOpen(false);
    setAnswer(null);
  };

  return (
    <Dialog open={canShow} onOpenChange={(o) => { if (!o) close(); }}>
      <DialogContent className="max-w-md">
        {answer !== 'instead_of_reaching_out' ? (
          <>
            <DialogHeader>
              <DialogTitle className="font-display text-2xl leading-tight">
                How's Theralink fitting into your life?
              </DialogTitle>
              <DialogDescription className="text-sm text-muted-foreground pt-2">
                Is it helping? Are there moments where you're using it instead of reaching out to someone real?
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-2 pt-2">
              <Button
                variant="outline"
                className="w-full justify-start text-left h-auto py-3 whitespace-normal"
                disabled={submitting}
                onClick={() => submit('helping')}
              >
                It's helping alongside the people in my life
              </Button>
              <Button
                variant="outline"
                className="w-full justify-start text-left h-auto py-3 whitespace-normal"
                disabled={submitting}
                onClick={() => submit('figuring_out')}
              >
                I'm still figuring it out
              </Button>
              <Button
                variant="outline"
                className="w-full justify-start text-left h-auto py-3 whitespace-normal"
                disabled={submitting}
                onClick={() => submit('instead_of_reaching_out')}
              >
                I'm using it instead of reaching out
              </Button>
            </div>
            {answer === 'helping' || answer === 'figuring_out' ? (
              <p className="text-sm text-muted-foreground text-center pt-2">Thank you for sharing.</p>
            ) : null}
          </>
        ) : (
          <>
            <DialogHeader>
              <DialogTitle className="font-display text-2xl leading-tight">
                Reaching out matters.
              </DialogTitle>
              <DialogDescription className="text-sm text-muted-foreground pt-2">
                Theralink works best alongside real human support. not as a replacement.
                Here are two gentle next steps, whenever you're ready.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-2 pt-2">
              <Button className="w-full" onClick={() => { close(); navigate('/therapists'); }}>
                Find a therapist
              </Button>
              <Button variant="outline" className="w-full" onClick={() => { close(); navigate('/find-support'); }}>
                Other support options
              </Button>
              <button
                onClick={close}
                className="w-full text-sm text-muted-foreground hover:text-foreground pt-1"
              >
                Maybe later
              </button>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
