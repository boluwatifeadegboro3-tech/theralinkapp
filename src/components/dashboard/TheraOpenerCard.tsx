import { useMemo, useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { X } from 'lucide-react';
import { useMemoryFacts } from '@/hooks/useMemoryFacts';
import { loadDismissedKeys, recordDismissal } from '@/lib/dismissals';

const ACCENT = '#4a7c6a';

/**
 * Thera-initiated opener. Once a day, picks a single high-importance memory
 * fact we haven't surfaced in 7+ days and asks the user a soft, specific
 * question grounded in that fact. Tapping a CTA deep-links into journal or
 * support chat with a pre-filled prompt — never forces interaction.
 */
export function TheraOpenerCard() {
  const { facts, loading } = useMemoryFacts();
  const [dismissed, setDismissed] = useState(false);
  const [consumed, setConsumed] = useState<Set<string> | null>(null);

  // Durable list of openers already asked or dismissed, on any device.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const server = await loadDismissedKeys('thera_opener');
      if (cancelled) return;
      try {
        for (let i = 0; i < localStorage.length; i++) {
          const k = localStorage.key(i);
          if (k?.startsWith('thera_opener_')) server.add(k);
        }
      } catch { /* ignore */ }
      setConsumed(server);
    })();
    return () => { cancelled = true; };
  }, []);

  const opener = useMemo(() => {
    if (loading || !facts.length || !consumed) return null;
    const week = 7 * 86400_000;
    const candidates = facts.filter((f) =>
      !f.user_forgotten
      && f.importance >= 6
      && (Date.now() - new Date(f.last_seen_at).getTime()) >= week
      && !consumed.has(`thera_opener_${f.id}`)
    );
    if (!candidates.length) return null;
    // Stable choice per day so it doesn't flip on re-render.
    const today = new Date().toISOString().slice(0, 10);
    let seed = 0;
    for (let i = 0; i < today.length; i++) seed = (seed * 31 + today.charCodeAt(i)) >>> 0;
    const fact = candidates[seed % candidates.length];

    const subj = fact.subject;
    const question = (() => {
      switch (fact.kind) {
        case 'person':       return `How are things with ${subj} lately?`;
        case 'event':        return `Last time you mentioned ${subj}. where did that land?`;
        case 'worry':        return `Is ${subj} still sitting heavy, or has it shifted?`;
        case 'win':          return `${subj} was a real moment. Has that feeling stayed with you?`;
        case 'trigger':      return `${subj} has come up before. Has it shown up again this week?`;
        case 'routine':      return `How's ${subj} going?`;
        default:             return `You once mentioned ${subj}. Anything moving there?`;
      }
    })();

    const ref = encodeURIComponent(question);
    return {
      question,
      // from=thera_opener triggers primeFromContext, which inserts the
      // question as Thera's opening message. No user typing required.
      chatHref: `/support-chat?from=thera_opener&ref=${ref}`,
      key: `thera_opener_${fact.id}`,
    };
  }, [facts, loading, consumed]);

  if (!opener || dismissed) return null;

  // "Not today" and clicking through both permanently retire this specific
  // opener (keyed to the memory fact behind it) so it never returns for the
  // same discovery — only a new fact/question can surface again.
  const retire = () => {
    try { localStorage.setItem(opener.key, 'consumed'); } catch { /* ignore */ }
    void recordDismissal('thera_opener', opener.key, 'dismissed');
    setConsumed((prev) => new Set([...(prev ?? []), opener.key]));
    setDismissed(true);
  };
  const dismiss = retire;
  const consume = retire;


  return (
    <div
      className="relative rounded-2xl px-4 py-3.5 pr-9 bg-card"
      style={{ border: '1px solid rgba(74,124,106,0.18)', borderLeft: `3px solid ${ACCENT}` }}
    >
      <p className="eyebrow mb-1" style={{ color: ACCENT }}>Thera wants to ask you something</p>
      <p className="text-[14px] leading-relaxed text-foreground mb-2.5">{opener.question}</p>
      <div className="flex flex-wrap gap-2">
        <Link
          to={opener.chatHref}
          className="inline-flex items-center text-[12px] font-medium px-3 py-1.5 rounded-full"
          style={{ background: ACCENT, color: '#fff' }}
          onClick={consume}
        >
          Talk to Thera
        </Link>
      </div>
      <button
        type="button"
        onClick={dismiss}
        aria-label="Not today"
        className="absolute top-2.5 right-2.5 p-1 rounded-md text-muted-foreground hover:text-foreground hover:bg-foreground/5 transition-colors"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
