import { useState } from 'react';
import { Send } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { toast } from 'sonner';
import { CardHeader } from '@/components/growth/CardHeader';

interface Props {
  therapistLinkId: string | null;
  summary: string;
}

/**
 * Sends a short, plain-English snapshot of the person's progress to their
 * therapist as a message. Nothing is shared unless they press the button.
 */
export function ShareWithTherapistCard({ therapistLinkId, summary }: Props) {
  const { t } = useTranslation('dashboard');
  const { user } = useAuth();
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  if (!therapistLinkId) return null;

  const share = async () => {
    if (!user) return;
    setSending(true);
    try {
      const { error } = await supabase.from('therapist_client_messages').insert({
        therapist_client_id: therapistLinkId,
        sender_id: user.id,
        content: t('progress.share.messageContent', { summary }),
      });
      if (error) throw error;
      setSent(true);
      toast.success(t('progress.share.sentToast'));
    } catch {
      toast.error(t('progress.share.errorToast'));
    } finally {
      setSending(false);
    }
  };

  return (
    <section className="rounded-2xl border border-border bg-card p-5 sm:p-6 shadow-sm">
      <CardHeader title={t('progress.share.title')} subtitle={t('progress.share.body')} icon={Send} />
      <p className="mt-3 rounded-xl bg-muted/50 p-3 text-[13px] leading-6 text-foreground/85">
        {summary}
      </p>
      <button
        type="button"
        onClick={share}
        disabled={sending || sent}
        className="mt-3 inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2 text-[13px] font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-60"
      >
        <Send className="h-3.5 w-3.5" aria-hidden="true" />
        {sent ? t('progress.share.shared') : sending ? t('progress.share.sending') : t('progress.share.shareButton')}
      </button>
    </section>
  );
}
