import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useDashboardData, getTodayCheckIn, getLatestCheckIn } from '@/hooks/useDashboardData';

const MOODS = [
  { emoji: '😔', label: 'Low', value: 2 },
  { emoji: '😐', label: 'Meh', value: 4 },
  { emoji: '🙂', label: 'Okay', value: 6 },
  { emoji: '😊', label: 'Good', value: 8 },
  { emoji: '😄', label: 'Great', value: 10 },
];

interface MoodQuickCardProps {
  todayCheckedIn: boolean;
}

function relTime(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const hrs = Math.floor(diff / 3_600_000);
  if (hrs < 24) return hrs <= 1 ? 'an hour ago' : `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days === 1) return 'yesterday';
  if (days < 7) return `${days} days ago`;
  return new Date(iso).toLocaleDateString();
}

export function MoodQuickCard({ todayCheckedIn }: MoodQuickCardProps) {
  const navigate = useNavigate();
  const [selected, setSelected] = useState<number | null>(null);

  const { data: dashboard } = useDashboardData();
  const checkIns = dashboard?.checkIns ?? [];
  const todayCi = getTodayCheckIn(checkIns);
  const latest = todayCi ?? getLatestCheckIn(checkIns);
  const todayMood = todayCi && typeof todayCi.mood_int === 'number' ? todayCi.mood_int : null;
  const todayStress = todayCi && typeof todayCi.stress_int === 'number' ? todayCi.stress_int : null;
  const staleMood = !todayCi && latest && typeof latest.mood_int === 'number' ? latest.mood_int : null;
  const staleStress = !todayCi && latest && typeof latest.stress_int === 'number' ? latest.stress_int : null;

  const go = (mood?: number) => {
    const m = mood ?? selected;
    if (m != null) {
      try { sessionStorage.setItem('theralink_prefill_mood', String(m)); } catch {}
    }
    navigate('/check-in');
  };

  return (
    <div
      className="rounded-[20px] p-5 flex flex-col gap-4"
      style={{ background: 'linear-gradient(155deg, hsl(var(--forest)) 0%, hsl(var(--forest)) 100%)' }}
    >
      <div className="flex items-start justify-between gap-3">
        <p className="text-[13px] font-medium text-cream/80">
          {todayCheckedIn ? 'Add another reflection?' : 'How are you right now?'}
        </p>
        {(todayMood !== null || staleMood !== null) && (
          <div className="text-right text-[11px] leading-tight text-cream/70">
            {todayMood !== null ? (
              <>
                <div>Today · mood {todayMood}/10{todayStress !== null ? ` · stress ${todayStress}/10` : ''}</div>
              </>
            ) : (
              latest && (
                <>
                  <div className="text-cream/55">Last logged {relTime(latest.created_at)}</div>
                  <div>mood {staleMood}/10{staleStress !== null ? ` · stress ${staleStress}/10` : ''}</div>
                </>
              )
            )}
          </div>
        )}
      </div>
      <div className="flex gap-1.5">
        {MOODS.map((m, i) => {
          const isSel = selected === i;
          return (
            <button
              key={m.label}
              type="button"
              onClick={() => setSelected(i)}
              className="flex-1 py-2.5 px-1 rounded-xl flex flex-col items-center gap-1 transition-all hover:scale-105"
              style={{
                background: isSel ? 'rgba(255,255,255,0.15)' : 'rgba(255,255,255,0.06)',
                border: `1px solid ${isSel ? 'rgba(255,255,255,0.3)' : 'rgba(255,255,255,0.08)'}`,
              }}
              aria-label={m.label}
            >
              <span className="text-xl leading-none">{m.emoji}</span>
              <span
                className="text-[9px] font-medium tracking-wider uppercase"
                style={{ color: isSel ? '#c5dccd' : 'rgba(255,255,255,0.4)' }}
              >
                {m.label}
              </span>
            </button>
          );
        })}
      </div>
      <button
        type="button"
        onClick={() => go()}
        disabled={selected === null}
        className="w-full py-2.5 rounded-xl text-sm font-medium flex items-center justify-center gap-1.5 transition-all disabled:cursor-not-allowed"
        style={{
          background: selected !== null ? 'rgba(255,255,255,0.14)' : 'rgba(255,255,255,0.06)',
          border: `1px solid ${selected !== null ? 'rgba(255,255,255,0.22)' : 'rgba(255,255,255,0.08)'}`,
          color: selected !== null ? '#eef4f0' : 'rgba(238,244,240,0.4)',
        }}
      >
        Add a reflection <ArrowRight className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
