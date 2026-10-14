import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';

interface Nudge {
  id: string;
  content: string;
  created_at: string;
  therapist_name: string | null;
}

const CREAM = 'hsl(var(--card))';
const CREAM_BORDER = 'hsl(var(--card-border))';
const FOREST = 'hsl(var(--forest))';
const MUTED = 'hsl(var(--ink-muted))';

/**
 * A calm inline note from the client's therapist. Never styled as an alert.
 */
export function TherapistNudgeCard({
  onVisibilityChange,
}: {
  /** Lets a parent section (e.g. "Your support") hide its own header when
   * every card inside it has nothing to show. */
  onVisibilityChange?: (visible: boolean) => void;
} = {}) {
  const { t } = useTranslation('dashboard');
  const { user } = useAuth();
  const [nudge, setNudge] = useState<Nudge | null>(null);

  useEffect(() => {
    onVisibilityChange?.(nudge !== null);
  }, [nudge, onVisibilityChange]);

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    (async () => {
      const { data: conns } = await supabase
        .from('therapist_clients')
        .select('id, therapist_user_id')
        .eq('client_user_id', user.id)
        .eq('status', 'active');

      if (!conns || conns.length === 0) return;

      const { data: rows } = await supabase
        .from('therapist_client_messages')
        .select('id, content, created_at, sender_id, therapist_client_id')
        .in('therapist_client_id', conns.map((c) => c.id))
        .eq('kind', 'nudge')
        .is('read_at', null)
        .neq('sender_id', user.id)
        .order('created_at', { ascending: false })
        .limit(1);

      if (!rows || rows.length === 0) return;
      const row = rows[0] as any;
      const conn = conns.find((c) => c.id === row.therapist_client_id);
      let name: string | null = null;
      if (conn?.therapist_user_id) {
        const { data: prof } = await supabase
          .from('therapist_profiles_public')
          .select('nickname')
          .eq('id', conn.therapist_user_id)
          .maybeSingle();
        name = prof?.nickname ?? null;
      }
      if (!cancelled) {
        setNudge({ id: row.id, content: row.content, created_at: row.created_at, therapist_name: name });
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [user]);

  if (!nudge) return null;

  const dismiss = async () => {
    const id = nudge.id;
    setNudge(null);
    await supabase
      .from('therapist_client_messages')
      .update({ read_at: new Date().toISOString() })
      .eq('id', id);
  };

  return (
    <div
      style={{
        background: CREAM,
        border: `1px solid ${CREAM_BORDER}`,
        borderRadius: 20,
        padding: 18,
      }}
    >
      <p
        style={{
          fontSize: 11,
          letterSpacing: '0.08em',
          textTransform: 'uppercase',
          color: MUTED,
          fontWeight: 600,
          margin: 0,
        }}
      >
        {t('therapistNudgeCard.noteFrom', { name: nudge.therapist_name || t('therapistNudgeCard.defaultTherapistName') })}
      </p>
      <p style={{ fontSize: 15, color: 'hsl(var(--foreground))', lineHeight: 1.55, margin: '10px 0 0' }}>{nudge.content}</p>
      <button
        type="button"
        onClick={dismiss}
        style={{
          marginTop: 14,
          background: 'rgba(45,74,62,0.12)',
          color: FOREST,
          border: 'none',
          padding: '8px 16px',
          borderRadius: 999,
          fontSize: 13,
          fontWeight: 500,
          cursor: 'pointer',
        }}
      >
        {t('therapistNudgeCard.gotIt')}
      </button>
    </div>
  );
}
