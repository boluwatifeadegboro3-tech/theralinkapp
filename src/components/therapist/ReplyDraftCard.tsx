import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ShieldAlert } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { BrandLoader } from '@/components/BrandLoader';

type State =
  | { kind: 'loading' }
  | { kind: 'draft'; text: string; shortening?: boolean }
  | { kind: 'crisis' }
  | { kind: 'none' };

/**
 * A suggested reply for a conversation waiting on the therapist. It is made
 * only when the conversation is opened, never sent by itself: "Use this" puts
 * it into the message box to edit. Crisis words mean no draft, only a pointer
 * to the therapist's own safety steps.
 */
export function ReplyDraftCard({ therapistClientId, waitingSince, clientName, onUse }: {
  therapistClientId: string;
  /** Changes when a new unanswered message arrives, so the draft is remade. */
  waitingSince: string;
  clientName: string;
  onUse: (text: string) => void;
}) {
  const { t, i18n } = useTranslation('therapist');
  const key = `${therapistClientId}:${waitingSince}`;
  const [result, setResult] = useState<{ key: string; state: State } | null>(null);
  const state: State = result?.key === key ? result.state : { kind: 'loading' };
  const setState = (next: State) => setResult({ key, state: next });
  const [dismissed, setDismissed] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const settle = (next: State) => { if (active) setResult({ key: `${therapistClientId}:${waitingSince}`, state: next }); };
    supabase.functions
      .invoke('therapist-reply-draft', { body: { therapist_client_id: therapistClientId, language: i18n.language } })
      .then(({ data }) => {
        const d = data as { draft?: unknown; crisis?: boolean } | null;
        if (d?.crisis) settle({ kind: 'crisis' });
        else if (typeof d?.draft === 'string' && d.draft.trim()) settle({ kind: 'draft', text: d.draft.trim() });
        else settle({ kind: 'none' });
      })
      .catch(() => settle({ kind: 'none' }));
    return () => { active = false; };
  }, [therapistClientId, waitingSince, i18n.language]);

  if (dismissed === key || state.kind === 'none') return null;

  const shorter = async () => {
    if (state.kind !== 'draft') return;
    setState({ ...state, shortening: true });
    const { data } = await supabase.functions
      .invoke('therapist-reply-draft', { body: { therapist_client_id: therapistClientId, style: 'shorter', previous: state.text, language: i18n.language } })
      .catch(() => ({ data: null }));
    const next = (data as { draft?: unknown } | null)?.draft;
    setState({ kind: 'draft', text: typeof next === 'string' && next.trim() ? next.trim() : state.text });
  };

  if (state.kind === 'crisis') {
    return (
      <div role="note" className="mb-2 flex items-start gap-2.5 rounded-2xl border border-safety/30 bg-safety/5 px-3.5 py-3 text-sm text-foreground">
        <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-safety" aria-hidden="true" />
        <p>{t('replyDraft.crisis', "{{name}}'s message may need your safety steps. No suggested reply for this one.", { name: clientName })}</p>
      </div>
    );
  }

  const btn = 'min-h-9 rounded-full border border-forest px-3.5 text-[13px] font-semibold text-forest hover:bg-forest/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50';
  return (
    <section aria-label={t('replyDraft.title', 'Suggested reply')} className="mb-2 rounded-2xl border border-card-border bg-background px-3.5 py-3">
      <p className="font-sans text-[11px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
        {t('replyDraft.kicker', 'Suggested reply · edit before sending')}
      </p>
      {state.kind === 'loading' ? (
        <div className="flex items-center gap-2 py-2 text-sm text-muted-foreground">
          <BrandLoader size="sm" /> {t('replyDraft.loading', 'Drafting a reply…')}
        </div>
      ) : (
        <>
          <p className="mt-1.5 text-[14px] leading-relaxed text-foreground">{state.text}</p>
          <div className="mt-2.5 flex flex-wrap gap-2">
            <button type="button" className={`${btn} bg-forest text-forest-foreground hover:bg-forest/90`} onClick={() => { onUse(state.text); setDismissed(key); }}>
              {t('replyDraft.use', 'Use this')}
            </button>
            <button type="button" className={btn} disabled={state.shortening} onClick={() => void shorter()}>
              {state.shortening ? t('replyDraft.shortening', 'Shortening…') : t('replyDraft.shorter', 'Shorter')}
            </button>
            <button type="button" className={btn} onClick={() => setDismissed(key)}>
              {t('replyDraft.dismiss', 'Dismiss')}
            </button>
          </div>
        </>
      )}
    </section>
  );
}
