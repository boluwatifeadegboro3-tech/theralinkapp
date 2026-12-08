import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { useToast } from '@/hooks/use-toast';
import { OVERLAY_PRIORITY, useOverlaySlot } from '@/lib/overlayQueue';

const MIN_LENGTH = 30;

/**
 * Therapists who finished sign-up before "What therapy with you feels like"
 * existed must answer it before using the console. Cannot be dismissed.
 */
export function RequiredProfileQuestions({ userId }: { userId: string }) {
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [howIWork, setHowIWork] = useState('');
  const [sliding, setSliding] = useState(false);
  const [slidingNote, setSlidingNote] = useState('');
  const [saving, setSaving] = useState(false);
  // Holds the one-pop-up slot so the tour waits until this is answered.
  const canShow = useOverlaySlot('required-profile', OVERLAY_PRIORITY.requiredProfile, open);

  useEffect(() => {
    let cancelled = false;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- closes the prompt while the saved answers are re-read from the server (an external system)
    setOpen(false);
    (async () => {
      const { data } = await supabase
        .from('profiles')
        .select('therapist_how_i_work, therapist_how_i_work_pending, sliding_scale, public_sliding_scale, sliding_scale_note')
        .eq('id', userId)
        .maybeSingle();
      if (cancelled || !data) return;
      const answered = (value: unknown) => typeof value === 'string' && value.trim().length > 0;
      if (answered(data.therapist_how_i_work) || answered(data.therapist_how_i_work_pending)) return;
      // Select existing application columns without requiring a new schema column.
      // Some deployments also retain this answer on the application itself.
      const { data: applications, error: applicationError } = await supabase
        .from('therapist_applications').select('*').eq('user_id', userId);
      if (cancelled || applicationError) return;
      if ((applications ?? []).some(row => answered((row as unknown as Record<string, unknown>).therapist_how_i_work) ||
        answered((row as unknown as Record<string, unknown>).therapist_how_i_work_pending))) return;
      {
        setSliding(!!(data.sliding_scale ?? data.public_sliding_scale));
        setSlidingNote(data.sliding_scale_note ?? '');
        setOpen(true);
      }
    })();
    return () => { cancelled = true; };
  }, [userId]);

  const valid = howIWork.trim().length >= MIN_LENGTH;

  const save = async () => {
    if (!valid) return;
    setSaving(true);
    const { error } = await supabase.from('profiles').update({
      therapist_how_i_work: howIWork.trim().slice(0, 2000),
      sliding_scale: sliding,
      public_sliding_scale: sliding,
      sliding_scale_note: sliding ? slidingNote.trim().slice(0, 500) || null : null,
    }).eq('id', userId);
    setSaving(false);
    if (error) {
      toast({ title: "Couldn't save", description: 'Please try again.', variant: 'destructive' });
      return;
    }
    toast({ title: 'Profile updated', description: 'Clients can now see this on your profile.' });
    setOpen(false);
  };

  return (
    <Dialog open={open && canShow} onOpenChange={() => { /* cannot be dismissed */ }}>
      <DialogContent
        className="max-w-lg [&>button]:hidden"
        onEscapeKeyDown={(e) => e.preventDefault()}
        onPointerDownOutside={(e) => e.preventDefault()}
        onInteractOutside={(e) => e.preventDefault()}
      >
        <DialogHeader>
          <DialogTitle>A couple of new profile questions</DialogTitle>
          <DialogDescription>
            Clients told us these help them choose a therapist. Please answer to continue to your console.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-5">
          <div className="space-y-2">
            <Label htmlFor="rpq-how">What therapy with you feels like</Label>
            <Textarea
              id="rpq-how"
              rows={5}
              value={howIWork}
              maxLength={2000}
              onChange={(e) => setHowIWork(e.target.value)}
              placeholder="For example: your pace, how sessions are structured, how warm or direct you are, what a first session looks like."
            />
            <p className="text-xs text-muted-foreground">
              {valid ? 'Looks good.' : `At least ${MIN_LENGTH} characters (${howIWork.trim().length}/${MIN_LENGTH}).`}
            </p>
          </div>
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-3">
              <Label htmlFor="rpq-sliding">Do you offer a sliding scale?</Label>
              <Switch id="rpq-sliding" checked={sliding} onCheckedChange={setSliding} />
            </div>
            {sliding && (
              <Textarea
                aria-label="Sliding scale details"
                rows={2}
                maxLength={500}
                value={slidingNote}
                onChange={(e) => setSlidingNote(e.target.value)}
                placeholder="Optional: briefly explain how your sliding scale works."
              />
            )}
          </div>
          <Button className="w-full" disabled={!valid || saving} onClick={save}>
            {saving ? 'Saving…' : 'Save and continue'}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
