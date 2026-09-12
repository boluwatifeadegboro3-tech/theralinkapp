import { useState } from 'react';
import { Send } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { toast } from 'sonner';

const INK = 'hsl(var(--ink))';
const INK_SOFT = 'hsl(var(--ink-soft))';
const MUTED = 'hsl(var(--ink-muted))';
const FOREST = 'hsl(var(--forest))';
const CARD = { background: 'hsl(var(--card))', border: '1px solid hsl(var(--card-border))' };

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
        content: `Progress snapshot I wanted to share:\n\n${summary}`,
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
    <div className="rounded-2xl p-5" style={CARD}>
      <p className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: MUTED }}>
        {t('progress.share.title')}
      </p>
      <p className="text-[13.5px] mt-1.5 leading-snug" style={{ color: INK }}>
        {t('progress.share.body')}
      </p>
      <p className="text-[12.5px] mt-2 leading-snug rounded-xl p-3" style={{ background: 'hsl(var(--cream))', color: INK_SOFT }}>
        {summary}
      </p>
      <button
        type="button"
        onClick={share}
        disabled={sending || sent}
        className="mt-3 inline-flex items-center gap-2 rounded-full px-4 py-2 text-[13px] font-medium disabled:opacity-60"
        style={{ background: FOREST, color: '#fff' }}
      >
        <Send className="h-3.5 w-3.5" />
        {sent ? t('progress.share.shared') : sending ? t('progress.share.sending') : t('progress.share.shareButton')}
      </button>
    </div>
  );
}
