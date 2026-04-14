import { useState } from 'react';
import { MessageSquarePlus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { useTranslation } from 'react-i18next';

function useFeedback() {
  const { user } = useAuth();
  const { toast } = useToast();
  const { t } = useTranslation('dashboard');
  const [open, setOpen] = useState(false);
  const [type, setType] = useState<string>('suggestion');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (!message.trim() || !user) return;
    setSubmitting(true);
    try {
      const { error } = await supabase.from('user_feedback').insert({
        user_id: user.id,
        feedback_type: type,
        message: message.trim(),
        page_url: window.location.pathname,
      });
      if (error) throw error;
      toast({ title: t('feedback.thankYou'), description: t('feedback.submitted') });
      setMessage('');
      setOpen(false);
    } catch {
      toast({ title: t('feedback.error'), description: t('feedback.errorDescription'), variant: 'destructive' });
    } finally {
      setSubmitting(false);
    }
  };

  return { user, open, setOpen, type, setType, message, setMessage, submitting, handleSubmit, t };
}

function FeedbackDialog({ open, onOpenChange, type, setType, message, setMessage, submitting, onSubmit }: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  type: string;
  setType: (type: string) => void;
  message: string;
  setMessage: (message: string) => void;
  submitting: boolean;
  onSubmit: () => void;
}) {
  const { t } = useTranslation('dashboard');

  const TYPES = [
    { value: 'bug', label: t('feedback.bugReport') },
    { value: 'suggestion', label: t('feedback.featureSuggestion') },
    { value: 'other', label: t('feedback.other') },
  ];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{t('feedback.sendFeedback')}</DialogTitle>
          <DialogDescription>{t('feedback.helpImprove')}</DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div className="flex gap-2">
            {TYPES.map(t => (
              <button
                key={t.value}
                onClick={() => setType(t.value)}
                className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${
                  type === t.value
                    ? 'bg-primary text-primary-foreground border-primary'
                    : 'bg-background text-foreground border-border hover:bg-muted'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
          <div>
            <Label htmlFor="feedback-message">{t('feedback.yourMessage')}</Label>
            <Textarea
              id="feedback-message"
              value={message}
              onChange={e => setMessage(e.target.value)}
              placeholder={t('feedback.placeholder')}
              rows={4}
              maxLength={1000}
            />
            <p className="text-xs text-muted-foreground mt-1">{message.length}/1000</p>
          </div>
          <Button onClick={onSubmit} disabled={!message.trim() || submitting} className="w-full">
            {submitting ? t('feedback.submitting') : t('feedback.submitFeedback')}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export function FeedbackButton() {
  const { t } = useTranslation('common');
  const { user, open, setOpen, type, setType, message, setMessage, submitting, handleSubmit } = useFeedback();
  if (!user) return null;

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="fixed bottom-20 right-4 md:bottom-6 md:right-6 z-40 h-10 w-10 rounded-full bg-primary text-primary-foreground shadow-lg flex items-center justify-center hover:opacity-90 transition-opacity"
        aria-label={t('aria.sendFeedback')}
      >
        <MessageSquarePlus className="h-5 w-5" />
      </button>
      <FeedbackDialog open={open} onOpenChange={setOpen} type={type} setType={setType} message={message} setMessage={setMessage} submitting={submitting} onSubmit={handleSubmit} />
    </>
  );
}

export function FeedbackCard() {
  const { t } = useTranslation('dashboard');
  const { user, open, setOpen, type, setType, message, setMessage, submitting, handleSubmit } = useFeedback();
  if (!user) return null;

  return (
    <>
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-lg flex items-center gap-2">
            <MessageSquarePlus className="h-5 w-5 text-primary" />
            {t('feedback.sendFeedback')}
          </CardTitle>
          <CardDescription>{t('feedback.helpImprove')}</CardDescription>
        </CardHeader>
        <CardContent>
          <Button variant="outline" className="w-full justify-start" onClick={() => setOpen(true)}>
            <MessageSquarePlus className="h-4 w-4 mr-2" />
            {t('feedback.shareFeedback')}
          </Button>
        </CardContent>
      </Card>
      <FeedbackDialog open={open} onOpenChange={setOpen} type={type} setType={setType} message={message} setMessage={setMessage} submitting={submitting} onSubmit={handleSubmit} />
    </>
  );
}
