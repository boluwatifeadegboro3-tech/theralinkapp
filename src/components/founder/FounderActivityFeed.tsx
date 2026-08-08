import { useCallback, useEffect, useMemo, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { relativeLastActive } from './FounderLiveUsers';

const cream = '#FAF7F2';
const forest = '#2F4F3E';
const taupe = '#8A7F72';
const taupeBorder = '#E3DDD3';

interface FeedItem {
  kind: string;
  who: string;
  label: string;
  at: string;
}

const FILTERS: { key: string; label: string }[] = [
  { key: 'all', label: 'Everything' },
  { key: 'signup', label: 'Signups' },
  { key: 'check_in', label: 'Check-ins' },
  { key: 'journal', label: 'Journals' },
  { key: 'ai', label: 'AI' },
  { key: 'connection', label: 'Connections' },
  { key: 'tool', label: 'Exercises' },
];

/** Live stream of what is happening across the platform right now. */
export function FounderActivityFeed() {
  const [items, setItems] = useState<FeedItem[]>([]);
  const [filter, setFilter] = useState('all');
  const [error, setError] = useState<string | null>(null);
  const [, tick] = useState(0);

  const load = useCallback(async () => {
    const { data, error: rpcError } = await supabase.rpc('founder_activity_feed' as any, { _limit: 120 });
    if (rpcError) {
      setError(rpcError.message);
      return;
    }
    setError(null);
    setItems((data ?? []) as FeedItem[]);
  }, []);

  useEffect(() => {
    void load();
    const poll = setInterval(() => void load(), 20_000);
    const t = setInterval(() => tick((n) => n + 1), 1000);
    return () => {
      clearInterval(poll);
      clearInterval(t);
    };
  }, [load]);

  const shown = useMemo(
    () => (filter === 'all' ? items : items.filter((i) => i.kind === filter)).slice(0, 60),
    [items, filter],
  );

  return (
    <div className="mb-10">
      <h2 className="text-[11px] uppercase tracking-[0.2em] font-medium mb-3" style={{ color: taupe }}>
        Live activity
      </h2>

      <div className="flex gap-2 overflow-x-auto pb-2 mb-3">
        {FILTERS.map((f) => (
          <button
            key={f.key}
            onClick={() => setFilter(f.key)}
            className="px-3 py-1 rounded-full text-xs whitespace-nowrap"
            style={{
              border: `1px solid ${taupeBorder}`,
              background: filter === f.key ? forest : 'transparent',
              color: filter === f.key ? cream : forest,
            }}
          >
            {f.label}
          </button>
        ))}
      </div>

      {error && <p className="text-sm" style={{ color: '#B85A3E' }}>{error}</p>}

      <div className="rounded-md divide-y" style={{ border: `1px solid ${taupeBorder}` }}>
        {shown.map((item, i) => (
          <div key={`${item.kind}-${item.at}-${i}`} className="flex items-center justify-between gap-3 px-4 py-2.5">
            <div className="min-w-0">
              <p className="text-sm truncate" style={{ color: forest }}>
                <span className="font-medium">{item.who}</span> — {item.label}
              </p>
            </div>
            <span className="text-xs whitespace-nowrap" style={{ color: taupe }}>
              {relativeLastActive(item.at)}
            </span>
          </div>
        ))}
        {shown.length === 0 && (
          <p className="px-4 py-6 text-center text-sm" style={{ color: taupe }}>
            Nothing in the last 7 days for this filter.
          </p>
        )}
      </div>
    </div>
  );
}
