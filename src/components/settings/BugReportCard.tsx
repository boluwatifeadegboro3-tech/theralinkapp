import { useState } from 'react';
import { Bug, Send } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';

export function BugReportCard() {
  const { t } = useTranslation('settings');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [fieldError, setFieldError] = useState<string | null>(null);

  const submit = async () => {
    const trimmed = message.trim();
    if (trimmed.length < 5) {
      setFieldError(t('bugReportCard.errors.tooShort'));
      return;
    }
    setFieldError(null);
    setSubmitting(true);
    const { data: userData } = await supabase.auth.getUser();
    const user = userData?.user;
    if (!user) {
      setFieldError(t('bugReportCard.errors.notSignedIn'));
      setSubmitting(false);
      return;
    }
    const { error } = await supabase.from('user_feedback').insert({
      user_id: user.id,
      feedback_type: 'bug',
      message: trimmed,
      page_url: typeof window !== 'undefined' ? window.location.href : null,
    });
    setSubmitting(false);
    if (error) {
      toast({ title: t('bugReportCard.toasts.sendFailed'), variant: 'destructive' });
      return;
    }
    toast({ title: t('bugReportCard.toasts.sent') });
    setMessage('');
  };

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-lg flex items-center gap-2">
          <Bug className="h-5 w-5 text-primary" /> {t('bugReportCard.title')}
        </CardTitle>
        <CardDescription>
          {t('bugReportCard.description')}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        <Textarea
          value={message}
          onChange={(e) => {
            setMessage(e.target.value);
            if (fieldError) setFieldError(null);
          }}
          placeholder={t('bugReportCard.placeholder')}
          aria-label={t('bugReportCard.title')}
          rows={4}
          maxLength={2000}
          aria-invalid={!!fieldError}
          aria-describedby={fieldError ? 'bug-report-error' : undefined}
        />
        {fieldError && (
          <p id="bug-report-error" className="text-xs text-destructive" role="alert">
            {fieldError}
          </p>
        )}
        <div className="flex items-center justify-between">
          <a
            href="mailto:info@theralinkapp.me?subject=Theralink%20bug%20report"
            className="text-xs text-muted-foreground underline underline-offset-2"
          >
            {t('bugReportCard.emailLink')}
          </a>
          <Button onClick={submit} disabled={submitting} size="sm">
            <Send className="h-4 w-4 mr-2" />
            {submitting ? t('bugReportCard.sending') : t('bugReportCard.submit')}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
