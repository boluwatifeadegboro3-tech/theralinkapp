import { useMemo, useState } from 'react';
import { formatDistanceToNowStrict } from 'date-fns';
import { Pin, PinOff, Trash2, AlertCircle } from 'lucide-react';
import { useMemoryFacts, type MemoryFact } from '@/hooks/useMemoryFacts';

const ACCENT = 'hsl(var(--sage))';
const INK = 'hsl(var(--ink))';
const INK_SOFT = 'hsl(var(--ink-soft))';
const MUTED = 'hsl(var(--ink-muted))';

const KIND_LABEL: Record<string, string> = {
  person: 'People',
  event: 'Events',
  trigger: 'Triggers',
  win: 'Wins',
  worry: 'Worries',
  routine: 'Routines',
  preference: 'Preferences',
  coping: 'Coping',
  identity: 'Identity',
  value: 'Values',
};

const KIND_ORDER = ['person', 'event', 'worry', 'win', 'trigger', 'coping', 'routine', 'identity', 'value', 'preference'];

/**
 * Transparency panel: every memory fact Thera holds about the user, with
 * pin and forget controls. Lives inside the Memory page so the user can
 * always see, audit, and delete what's remembered about them.
 */
export function MemoryFactsPanel() {
  const { facts, loading, forget, pin } = useMemoryFacts();
  const [filter, setFilter] = useState<string>('all');

  const grouped = useMemo(() => {
    const groups: Record<string, MemoryFact[]> = {};
    for (const f of facts) {
      const k = f.kind ?? 'other';
      (groups[k] ??= []).push(f);
    }
    for (const k of Object.keys(groups)) {
      groups[k].sort((a, b) => {
        if (a.user_pinned !== b.user_pinned) return a.user_pinned ? -1 : 1;
        return (b.importance ?? 0) - (a.importance ?? 0);
      });
    }
    return groups;
  }, [facts]);

  const kinds = KIND_ORDER.filter((k) => grouped[k]?.length);

  if (loading) {
    return (
      <section className="rounded-2xl p-5 animate-pulse" style={{ background: 'hsl(var(--card))', border: '1px solid var(--neutral-divider)', height: 180 }} />
    );
  }

  if (facts.length === 0) {
    return (
      <section className="rounded-2xl p-5" style={{ background: 'hsl(var(--card))', border: '1px solid var(--neutral-divider)' }}>
        <p className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: ACCENT }}>What Thera remembers</p>
        <p className="text-[13px] mt-2" style={{ color: INK_SOFT }}>
          Nothing yet. As you journal and reflect, Thera will quietly note the people, events and patterns that matter. and show them here so you can edit or forget anything.
        </p>
      </section>
    );
  }

  const visibleKinds = filter === 'all' ? kinds : kinds.filter((k) => k === filter);

  return (
    <section className="rounded-2xl p-5" style={{ background: 'hsl(var(--card))', border: '1px solid var(--neutral-divider)' }}>
      <div className="flex items-baseline justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: ACCENT }}>What Thera remembers</p>
          <p className="text-[12px] mt-0.5" style={{ color: INK_SOFT }}>
            Pin what matters. Forget anything that isn't right.
          </p>
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5 mt-3">
        <FilterPill active={filter === 'all'} onClick={() => setFilter('all')}>All ({facts.length})</FilterPill>
        {kinds.map((k) => (
          <FilterPill key={k} active={filter === k} onClick={() => setFilter(k)}>
            {KIND_LABEL[k] ?? k} ({grouped[k].length})
          </FilterPill>
        ))}
      </div>

      <div className="space-y-4 mt-4">
        {visibleKinds.map((k) => (
          <div key={k}>
            <p className="text-[10px] font-semibold uppercase tracking-wider mb-1.5" style={{ color: MUTED }}>{KIND_LABEL[k] ?? k}</p>
            <ul className="space-y-1.5">
              {grouped[k].map((f) => (
                <li
                  key={f.id}
                  className="flex items-start gap-2 rounded-lg px-3 py-2"
                  style={{ background: f.user_pinned ? '#f0f6f3' : 'var(--neutral-paper)', border: '1px solid var(--neutral-divider)' }}
                >
                  <div className="min-w-0 flex-1">
                    <p className="text-[13px] font-medium leading-snug" style={{ color: INK }}>{f.subject}</p>
                    {f.detail && <p className="text-[12px] leading-snug mt-0.5" style={{ color: INK_SOFT }}>{f.detail}</p>}
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-[10px] uppercase tracking-wider" style={{ color: MUTED }}>
                        {f.certainty === 'observed' ? 'Observed' : f.certainty === 'likely' ? 'Likely' : 'Maybe'}
                      </span>
                      <span className="text-[10px]" style={{ color: MUTED }}>·</span>
                      <span className="text-[10px]" style={{ color: MUTED }}>
                        seen {formatDistanceToNowStrict(new Date(f.last_seen_at), { addSuffix: true })}
                      </span>
                      {f.mention_count > 1 && (
                        <>
                          <span className="text-[10px]" style={{ color: MUTED }}>·</span>
                          <span className="text-[10px]" style={{ color: MUTED }}>{f.mention_count}× mentioned</span>
                        </>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => pin(f.id, !f.user_pinned)}
                      aria-label={f.user_pinned ? 'Unpin' : 'Pin'}
                      className="p-1.5 rounded-md hover:bg-foreground/5 transition-colors"
                      style={{ color: f.user_pinned ? ACCENT : MUTED }}
                    >
                      {f.user_pinned ? <Pin className="h-3.5 w-3.5" /> : <PinOff className="h-3.5 w-3.5" />}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (confirm(`Forget "${f.subject}"? Thera won't use this again.`)) forget(f.id);
                      }}
                      aria-label="Forget"
                      className="p-1.5 rounded-md hover:bg-foreground/5 transition-colors"
                      style={{ color: MUTED }}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="mt-4 flex items-start gap-2 rounded-lg px-3 py-2" style={{ background: 'var(--neutral-paper)', border: '1px solid var(--neutral-divider)' }}>
        <AlertCircle className="h-3.5 w-3.5 mt-0.5 shrink-0" style={{ color: MUTED }} />
        <p className="text-[11px] leading-relaxed" style={{ color: INK_SOFT }}>
          Memory is built only from your own words. Nothing here is shared with your therapist unless you choose to.
        </p>
      </div>
    </section>
  );
}

function FilterPill({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="px-2.5 py-1 rounded-full text-[11px] font-medium transition-colors"
      style={{
        background: active ? ACCENT : 'hsl(var(--card))',
        color: active ? 'hsl(var(--card))' : INK_SOFT,
        border: `1px solid ${active ? ACCENT : 'var(--neutral-divider)'}`,
      }}
    >
      {children}
    </button>
  );
}
