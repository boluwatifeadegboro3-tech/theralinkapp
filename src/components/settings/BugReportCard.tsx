import { useState } from 'react';
import { Bug, Send } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

export function BugReportCard() {
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [fieldError, setFieldError] = useState<string | null>(null);

  const submit = async () => {
    const trimmed = message.trim();
    if (trimmed.length < 5) {
      setFieldError('Please describe the issue in a bit more detail.');
      return;
    }
    setFieldError(null);
    setSubmitting(true);
    const { data: userData } = await supabase.auth.getUser();
    const user = userData?.user;
    if (!user) {
      setFieldError('You must be signed in to report a bug.');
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
      toast.error('Could not send report. Please email info@theralinkapp.me instead.');
      return;
    }
    toast.success('Thanks — your report was sent to the team.');
    setMessage('');
  };

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-lg flex items-center gap-2">
          <Bug className="h-5 w-5 text-primary" /> Report a bug
        </CardTitle>
        <CardDescription>
          Tell us what went wrong. Your report goes straight to the TheraLink team.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        <Textarea
          value={message}
          onChange={(e) => {
            setMessage(e.target.value);
            if (fieldError) setFieldError(null);
          }}
          placeholder="What happened? Which screen? What did you expect?"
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
            href="mailto:info@theralinkapp.me?subject=TheraLink%20bug%20report"
            className="text-xs text-muted-foreground underline underline-offset-2"
          >
            Or email us with an attachment
          </a>
          <Button onClick={submit} disabled={submitting} size="sm">
            <Send className="h-4 w-4 mr-2" />
            {submitting ? 'Sending…' : 'Send report'}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
