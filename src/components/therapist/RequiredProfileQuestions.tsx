import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { useToast } from '@/hooks/use-toast';
import { OVERLAY_PRIORITY, useOverlaySlot } from '@/lib/overlayQueue';
import { useSay } from '@/i18n/plain';

const MIN_LENGTH = 30;
const MIN_SHORT = 20;

type Missing = { how: boolean; welcome: boolean; first: boolean };

/**
 * Therapists who finished sign-up before these profile answers were required
 * ("What therapy with you feels like", the welcome message and what to
 * expect in the first session) must add whichever are missing before using
 * the console. Only the missing questions are shown. Cannot be dismissed.
 */
export function RequiredProfileQuestions({ userId }: { userId: string }) {
  const say = useSay();
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [missing, setMissing] = useState<Missing>({ how: false, welcome: false, first: false });
  const [howIWork, setHowIWork] = useState('');
  const [welcome, setWelcome] = useState('');
  const [firstSession, setFirstSession] = useState('');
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
        .select('therapist_how_i_work, therapist_how_i_work_pending, welcome_message, welcome_message_pending, first_session_expectations, sliding_scale, public_sliding_scale, sliding_scale_note')
        .eq('id', userId)
        .maybeSingle();
      if (cancelled || !data) return;
      const answered = (value: unknown) => typeof value === 'string' && value.trim().length > 0;
      const row = data as Record<string, unknown>;
      let how = !(answered(row.therapist_how_i_work) || answered(row.therapist_how_i_work_pending));
      let welcomeMissing = !(answered(row.welcome_message) || answered(row.welcome_message_pending));
      let firstMissing = !answered(row.first_session_expectations);
      if (!how && !welcomeMissing && !firstMissing) return;
      // Some deployments also keep these answers on the application itself.
      const { data: applications, error: applicationError } = await supabase
        .from('therapist_applications').select('*').eq('user_id', userId);
      if (cancelled || applicationError) return;
      for (const app of (applications ?? []) as unknown as Record<string, unknown>[]) {
        if (answered(app.therapist_how_i_work) || answered(app.therapist_how_i_work_pending)) how = false;
        if (answered(app.welcome_message)) welcomeMissing = false;
        if (answered(app.first_session_expectations)) firstMissing = false;
      }
      if (!how && !welcomeMissing && !firstMissing) return;
      setMissing({ how, welcome: welcomeMissing, first: firstMissing });
      setSliding(!!(row.sliding_scale ?? row.public_sliding_scale));
      setSlidingNote(typeof row.sliding_scale_note === 'string' ? row.sliding_scale_note : '');
      setOpen(true);
    })();
    return () => { cancelled = true; };
  }, [userId]);

  const howValid = !missing.how || howIWork.trim().length >= MIN_LENGTH;
  const welcomeValid = !missing.welcome || welcome.trim().length >= MIN_SHORT;
  const firstValid = !missing.first || firstSession.trim().length >= MIN_SHORT;
  const valid = howValid && welcomeValid && firstValid;

  const save = async () => {
    if (!valid) return;
    setSaving(true);
    const update: Record<string, unknown> = {};
    if (missing.how) {
      update.therapist_how_i_work = howIWork.trim().slice(0, 2000);
      update.sliding_scale = sliding;
      update.public_sliding_scale = sliding;
      update.sliding_scale_note = sliding ? slidingNote.trim().slice(0, 500) || null : null;
    }
    // The welcome message is approval-gated: it goes to the pending twin
    // and reaches the public profile once an admin approves it.
    if (missing.welcome) update.welcome_message_pending = welcome.trim().slice(0, 400);
    if (missing.first) update.first_session_expectations = firstSession.trim().slice(0, 600);
    const { error } = await supabase.from('profiles').update(update as never).eq('id', userId);
    setSaving(false);
    if (error) {
      toast({ title: say("Couldn't save"), description: say('Please try again.'), variant: 'destructive' });
      return;
    }
    toast({ title: say('Profile updated'), description: say('Clients can now see this on your profile.') });
    setOpen(false);
  };

  const counter = (text: string, min: number) => (
    <p className="text-xs text-muted-foreground">
      {text.trim().length >= min ? say('Looks good.') : say('At least {{min}} characters ({{number}}/{{min}}).', { min, number: text.trim().length })}
    </p>
  );

  return (
    <Dialog open={open && canShow} onOpenChange={() => { /* cannot be dismissed */ }}>
      <DialogContent
        className="max-h-[90vh] max-w-lg overflow-y-auto [&>button]:hidden"
        onEscapeKeyDown={(e) => e.preventDefault()}
        onPointerDownOutside={(e) => e.preventDefault()}
        onInteractOutside={(e) => e.preventDefault()}
      >
        <DialogHeader>
          <DialogTitle>{say('A few profile questions')}</DialogTitle>
          <DialogDescription>
            {say('Clients read these when choosing a therapist. Please answer to continue to your console.')}
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-5">
          {missing.welcome && (
            <div className="space-y-2">
              <Label htmlFor="rpq-welcome">{say('A welcome from you')}</Label>
              <Textarea
                id="rpq-welcome"
                rows={3}
                value={welcome}
                maxLength={400}
                onChange={(e) => setWelcome(e.target.value)}
                placeholder={say("For example: Hello, I'm glad you're here. You don't need the right words. We'll start where you are.")}
              />
              {counter(welcome, MIN_SHORT)}
            </div>
          )}
          {missing.how && (
            <div className="space-y-2">
              <Label htmlFor="rpq-how">{say('What therapy with you feels like')}</Label>
              <Textarea
                id="rpq-how"
                rows={5}
                value={howIWork}
                maxLength={2000}
                onChange={(e) => setHowIWork(e.target.value)}
                placeholder={say('For example: your pace, how sessions are structured, how warm or direct you are.')}
              />
              {counter(howIWork, MIN_LENGTH)}
            </div>
          )}
          {missing.first && (
            <div className="space-y-2">
              <Label htmlFor="rpq-first">{say('What to expect in the first session')}</Label>
              <Textarea
                id="rpq-first"
                rows={4}
                value={firstSession}
                maxLength={600}
                onChange={(e) => setFirstSession(e.target.value)}
                placeholder={say("For example: we'll talk about what brings you here, what you'd like to change, and whether we're a good fit.")}
              />
              {counter(firstSession, MIN_SHORT)}
            </div>
          )}
          {missing.how && (
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-3">
                <Label htmlFor="rpq-sliding">{say('Do you offer a sliding scale?')}</Label>
                <Switch id="rpq-sliding" checked={sliding} onCheckedChange={setSliding} />
              </div>
              {sliding && (
                <Textarea
                  aria-label={say('Sliding scale details')}
                  rows={2}
                  maxLength={500}
                  value={slidingNote}
                  onChange={(e) => setSlidingNote(e.target.value)}
                  placeholder={say('Optional: briefly explain how your sliding scale works.')}
                />
              )}
            </div>
          )}
          <Button className="w-full" disabled={!valid || saving} onClick={save}>
            {saving ? say('Saving…') : say('Save and continue')}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
