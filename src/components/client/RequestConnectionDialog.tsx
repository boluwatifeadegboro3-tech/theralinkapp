import { BrandLoader } from '@/components/BrandLoader';
import { WhatYourTherapistSees, saveShareHistoryChoice } from '@/components/connection/WhatYourTherapistSees';
import { useAuth } from '@/lib/auth';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Send } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { notifyTherapistOfConnectionRequest } from '@/lib/notifyConnectionRequest';

interface IntakeFormState {
  age: string;
  presenting_concerns: string;
  relevant_history: string;
  current_medications: string;
  safety_considerations: string;
  goals_for_therapy: string;
  consent_to_treat: boolean;
}

const BLANK: IntakeFormState = {
  age: '',
  presenting_concerns: '',
  relevant_history: '',
  current_medications: '',
  safety_considerations: '',
  goals_for_therapy: '',
  consent_to_treat: false,
};

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  therapistUserId: string;
  therapistName: string;
  onSubmitted: (requestId: string) => void;
}

/**
 * Every client-initiated connection request now gates on this intake form —
 * the request and the form are submitted together as one atomic RPC call
 * (submit_client_request_with_intake), so the therapist sees real context
 * the moment the request lands rather than reviewing blind. Therapist-sent
 * invites bypass this entirely (they activate therapist_clients directly,
 * never touching client_requests), so this dialog only ever appears on the
 * client-initiated "request a connection" path.
 */
export function RequestConnectionDialog({ open, onOpenChange, therapistUserId, therapistName, onSubmitted }: Props) {
  const { t } = useTranslation(['therapist', 'dashboard']);
  const { toast } = useToast();
  const [message, setMessage] = useState('');
  const [form, setForm] = useState<IntakeFormState>(BLANK);
  const [submitting, setSubmitting] = useState(false);
  const [shareHistory, setShareHistory] = useState(false);
  const { user: me } = useAuth();

  const update = (field: keyof IntakeFormState, value: string | boolean) =>
    setForm((prev) => ({ ...prev, [field]: value }));

  const handleSubmit = async () => {
    if (!form.presenting_concerns.trim()) {
      toast({ title: t('dashboard:intakeForm.presentingRequired', 'Please describe what brings you to therapy first.'), variant: 'destructive' });
      return;
    }
    if (!form.consent_to_treat) {
      toast({ title: t('dashboard:intakeForm.consentRequired'), variant: 'destructive' });
      return;
    }
    const ageNum = form.age.trim() ? Number(form.age) : null;
    if (ageNum !== null && (!Number.isInteger(ageNum) || ageNum < 0 || ageNum > 120)) {
      toast({ title: t('dashboard:intakeForm.ageInvalid', 'Please enter your age as a number.'), variant: 'destructive' });
      return;
    }
    setSubmitting(true);
    try {
      if (me) await saveShareHistoryChoice(me.id, shareHistory);
      const { data, error } = await supabase.rpc('submit_client_request_with_intake' as never, {
        _therapist_user_id: therapistUserId,
        _message: message.trim() || null,
        _presenting_concerns: form.presenting_concerns.trim() || null,
        _relevant_history: form.relevant_history.trim() || null,
        _current_medications: form.current_medications.trim() || null,
        _safety_considerations: form.safety_considerations.trim() || null,
        _goals_for_therapy: form.goals_for_therapy.trim() || null,
        _consent_to_treat: true,
        _client_age: ageNum,
      } as never);
      if (error) throw error;
      const requestId = data as unknown as string;
      void notifyTherapistOfConnectionRequest(requestId);
      toast({ title: t('profilePage.toasts.requestSentTitle'), description: t('profilePage.toasts.requestSentDesc') });
      onSubmitted(requestId);
      onOpenChange(false);
      setMessage('');
      setForm(BLANK);
    } catch (error: unknown) {
      const errMessage = error instanceof Error ? error.message : '';
      if (errMessage.includes('therapist_not_available')) {
        toast({ title: `${therapistName} isn't taking new requests right now`, description: 'Their directory listing is switched off. Try again later or choose another therapist.', variant: 'destructive' });
        return;
      }
      const knownError = errMessage.includes('already_connected') || errMessage.includes('already_pending') || errMessage.includes('consent_required');
      const title =
        errMessage.includes('already_connected') ? t('profilePage.toasts.alreadyConnected')
        : errMessage.includes('already_pending') ? t('profilePage.toasts.alreadyPending')
        : errMessage.includes('consent_required') ? t('dashboard:intakeForm.consentRequired')
        : t('profilePage.toasts.errorTitle');
      toast({ title, description: knownError ? undefined : t('profilePage.toasts.sendFailed'), variant: 'destructive' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(next) => !submitting && onOpenChange(next)}>
      <DialogContent className="max-w-lg max-h-[calc(100dvh-10rem)] overflow-y-auto pb-6">
        <DialogHeader>
          <DialogTitle>{t('profilePage.request.title')}</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <p className="text-sm text-muted-foreground">{t('profilePage.request.description')}</p>
          <p className="text-xs text-muted-foreground bg-muted/50 rounded-lg p-3">
            {t('profilePage.request.gateNotice', { name: therapistName })}
          </p>
          <WhatYourTherapistSees compact shareHistory={shareHistory} onShareHistoryChange={setShareHistory} />

          <div className="space-y-1.5">
            <Label htmlFor="intake-age" className="text-sm font-medium">{t('dashboard:intakeForm.age.label', 'Your age')}</Label>
            <Input
              id="intake-age"
              type="number"
              inputMode="numeric"
              min={0}
              max={120}
              className="w-28"
              value={form.age}
              onChange={(e) => update('age', e.target.value.replace(/[^0-9]/g, '').slice(0, 3))}
            />
          </div>

          <div className="space-y-1.5">
            <Label className="text-sm font-medium">{t('dashboard:intakeForm.presentingConcerns.label')}</Label>
            <p className="text-xs text-muted-foreground">{t('dashboard:intakeForm.presentingConcerns.hint')}</p>
            <Textarea
              rows={3}
              value={form.presenting_concerns}
              onChange={(e) => update('presenting_concerns', e.target.value)}
              placeholder={t('dashboard:intakeForm.presentingConcerns.placeholder')}
            />
          </div>

          <div className="space-y-1.5">
            <Label className="text-sm font-medium">{t('dashboard:intakeForm.relevantHistory.label')}</Label>
            <p className="text-xs text-muted-foreground">{t('dashboard:intakeForm.relevantHistory.hint')}</p>
            <Textarea
              rows={3}
              value={form.relevant_history}
              onChange={(e) => update('relevant_history', e.target.value)}
              placeholder={t('dashboard:intakeForm.relevantHistory.placeholder')}
            />
          </div>

          <div className="space-y-1.5">
            <Label className="text-sm font-medium">{t('dashboard:intakeForm.medications.label')}</Label>
            <p className="text-xs text-muted-foreground">{t('dashboard:intakeForm.medications.hint')}</p>
            <Textarea
              rows={2}
              value={form.current_medications}
              onChange={(e) => update('current_medications', e.target.value)}
              placeholder={t('dashboard:intakeForm.medications.placeholder')}
            />
          </div>

          <div className="space-y-1.5">
            <Label className="text-sm font-medium">{t('dashboard:intakeForm.safety.label')}</Label>
            <p className="text-xs text-muted-foreground">{t('dashboard:intakeForm.safety.hint')}</p>
            <Textarea
              rows={2}
              value={form.safety_considerations}
              onChange={(e) => update('safety_considerations', e.target.value)}
              placeholder={t('dashboard:intakeForm.safety.placeholder')}
            />
          </div>

          <div className="space-y-1.5">
            <Label className="text-sm font-medium">{t('dashboard:intakeForm.goals.label')}</Label>
            <p className="text-xs text-muted-foreground">{t('dashboard:intakeForm.goals.hint')}</p>
            <Textarea
              rows={2}
              value={form.goals_for_therapy}
              onChange={(e) => update('goals_for_therapy', e.target.value)}
              placeholder={t('dashboard:intakeForm.goals.placeholder')}
            />
          </div>

          <div className="space-y-1.5">
            <Label className="text-sm font-medium">{t('profilePage.request.title')}</Label>
            <Textarea
              rows={2}
              placeholder={t('profilePage.request.placeholder')}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
            />
          </div>

          <div className="flex items-start gap-3 rounded-lg border border-primary/20 p-3">
            <Checkbox
              id="request-consent-to-treat"
              checked={form.consent_to_treat}
              onCheckedChange={(checked) => update('consent_to_treat', checked === true)}
              className="mt-0.5"
            />
            <Label htmlFor="request-consent-to-treat" className="text-sm leading-snug cursor-pointer">
              {t('dashboard:intakeForm.consentLabel', { name: therapistName })}
            </Label>
          </div>

          <Button variant="hero" className="w-full" onClick={handleSubmit} disabled={submitting || !form.presenting_concerns.trim() || !form.consent_to_treat}>
            {submitting ? (
              <BrandLoader className="w-4 h-4 mr-2 animate-spin" />
            ) : (
              <Send className="w-4 h-4 mr-2" />
            )}
            {submitting ? t('profilePage.request.sending') : t('profilePage.request.requestConnection')}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
