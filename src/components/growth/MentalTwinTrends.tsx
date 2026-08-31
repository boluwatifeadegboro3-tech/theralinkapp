import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';

const ACCENT = 'hsl(var(--sage))';
const INK = '#1a1a14';
const INK_SOFT = '#5a564e';
const MUTED = '#9e9889';

interface Period {
  count: number;
  mood: number | null;
  stress: number | null;
}

function avg(rows: { mood_int: number | null; stress_int: number | null }[], k: 'mood_int' | 'stress_int') {
  const vals = rows.map((r) => r[k]).filter((v): v is number => v != null);
  if (!vals.length) return null;
  return Math.round((vals.reduce((s, v) => s + v, 0) / vals.length) * 10) / 10;
}

/**
 * "How you've changed" — a small AI Mental Twin surface. Compares the most
 * recent 30-day window against the prior 30-day window for mood, stress,
 * and engagement. Honest about small samples ("not enough yet"); no fake
 * trend arrows. Stored data only — no projections.
 */
export function MentalTwinTrends() {
  const { user } = useAuth();

  const { data, isLoading } = useQuery({
    queryKey: ['mental-twin-trends', user?.id],
    queryFn: async () => {
      if (!user) return null;
      const sixty = new Date(Date.now() - 60 * 86400_000).toISOString();
      const cutoff = new Date(Date.now() - 30 * 86400_000);
      const { data: rows = [] } = await supabase
        .from('check_ins')
        .select('mood_int, stress_int, created_at')
        .eq('user_id', user.id)
        .gte('created_at', sixty)
        .order('created_at', { ascending: true });

      const recent = (rows ?? []).filter((r) => new Date(r.created_at) >= cutoff);
      const prior = (rows ?? []).filter((r) => new Date(r.created_at) < cutoff);

      const periodOf = (rs: typeof rows): Period => ({
        count: rs.length,
        mood: avg(rs, 'mood_int'),
        stress: avg(rs, 'stress_int'),
      });

      return { recent: periodOf(recent), prior: periodOf(prior) };
    },
    enabled: !!user,
    staleTime: 5 * 60_000,
  });

  const rendered = useMemo(() => {
    if (!data) return null;
    const { recent, prior } = data;
    if (recent.count < 4 || prior.count < 4) {
      return { thin: true, recent, prior };
    }
    const moodDelta = recent.mood != null && prior.mood != null ? Math.round((recent.mood - prior.mood) * 10) / 10 : null;
    const stressDelta = recent.stress != null && prior.stress != null ? Math.round((recent.stress - prior.stress) * 10) / 10 : null;
    return { thin: false, recent, prior, moodDelta, stressDelta };
  }, [data]);

  if (isLoading || !rendered) return null;

  return (
    <section className="rounded-2xl p-5" style={{ background: '#fff', border: '1px solid #ece9e0' }}>
      <p className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: ACCENT }}>
        How you've changed
      </p>
      <p className="text-[12px] mt-0.5 mb-4" style={{ color: INK_SOFT }}>
        Last 30 days vs the 30 days before. Real data only.
      </p>

      {rendered.thin ? (
        <p className="text-[13px] italic" style={{ color: INK_SOFT }}>
          Not enough check-ins in either window yet to compare honestly. Keep going. patterns appear around 4+ check-ins per month.
        </p>
      ) : (
        <div className="grid grid-cols-2 gap-3">
          <TrendCell
            label="Mood"
            recent={rendered.recent.mood}
            prior={rendered.prior.mood}
            delta={rendered.moodDelta}
            betterDirection="up"
          />
          <TrendCell
            label="Stress"
            recent={rendered.recent.stress}
            prior={rendered.prior.stress}
            delta={rendered.stressDelta}
            betterDirection="down"
          />
          <SimpleCell label="Check-ins now" value={String(rendered.recent.count)} sub="last 30 days" />
          <SimpleCell label="Check-ins before" value={String(rendered.prior.count)} sub="prior 30 days" />
        </div>
      )}
    </section>
  );
}

function TrendCell({
  label, recent, prior, delta, betterDirection,
}: {
  label: string;
  recent: number | null;
  prior: number | null;
  delta: number | null;
  betterDirection: 'up' | 'down';
}) {
  const meaningful = delta != null && Math.abs(delta) >= 0.3;
  const isBetter = delta != null && (betterDirection === 'up' ? delta > 0 : delta < 0);
  const color = !meaningful ? MUTED : isBetter ? '#2d6a4e' : '#a85540';
  const arrow = !meaningful ? '·' : delta! > 0 ? '↑' : '↓';
  return (
    <div className="rounded-xl p-3" style={{ background: '#faf8f3', border: '1px solid #ece9e0' }}>
      <p className="text-[11px] uppercase tracking-wider" style={{ color: MUTED }}>{label}</p>
      <p className="text-[22px] font-semibold leading-none mt-1" style={{ color: INK }}>
        {recent ?? '.'}<span className="text-[12px] font-normal" style={{ color: MUTED }}> / 10</span>
      </p>
      <p className="text-[11px] mt-1.5 flex items-center gap-1" style={{ color }}>
        <span>{arrow}</span>
        <span>{!meaningful ? 'about the same' : `${delta! > 0 ? '+' : ''}${delta} vs prior 30d`}</span>
      </p>
      <p className="text-[10px] mt-0.5" style={{ color: MUTED }}>was {prior ?? '.'}</p>
    </div>
  );
}

function SimpleCell({ label, value, sub }: { label: string; value: string; sub: string }) {
  return (
    <div className="rounded-xl p-3" style={{ background: '#faf8f3', border: '1px solid #ece9e0' }}>
      <p className="text-[11px] uppercase tracking-wider" style={{ color: MUTED }}>{label}</p>
      <p className="text-[22px] font-semibold leading-none mt-1" style={{ color: ACCENT }}>{value}</p>
      <p className="text-[11px] mt-1.5" style={{ color: MUTED }}>{sub}</p>
    </div>
  );
}
