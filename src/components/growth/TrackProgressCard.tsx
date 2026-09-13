import { useNavigate } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { TrackProgressItem } from '@/hooks/useJourneyData';

const INK = 'hsl(var(--ink))';
const INK_SOFT = 'hsl(var(--ink-soft))';
const MUTED = 'hsl(var(--ink-muted))';
const FOREST = 'hsl(var(--forest))';
const CARD = { background: 'hsl(var(--card))', border: '1px solid hsl(var(--card-border))' };

/** Guided-track progress, with a direct way back into the track. */
export function TrackProgressCard({ tracks }: { tracks: TrackProgressItem[] }) {
  const { t } = useTranslation('dashboard');
  const navigate = useNavigate();
  if (tracks.length === 0) return null;

  return (
    <div className="rounded-2xl p-5" style={CARD}>
      <p className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: MUTED }}>
        {t('progress.tracks.title')}
      </p>
      <div className="mt-3 space-y-3">
        {tracks.slice(0, 4).map((track) => {
          const pct = track.total ? Math.round((Math.min(track.completed, track.total) / track.total) * 100) : 0;
          return (
            <button
              key={track.trackId}
              type="button"
              onClick={() => navigate(`/tracks?trackId=${track.trackId}`)}
              className="w-full text-left rounded-xl p-3.5 transition-colors hover:opacity-90"
              style={{ background: 'hsl(var(--cream))' }}
            >
              <div className="flex items-center gap-2">
                <span className="text-[13.5px] font-semibold flex-1 min-w-0 truncate" style={{ color: INK }}>
                  {track.name}
                </span>
                {track.active && (
                  <span
                    className="rounded-full px-2 py-0.5 text-[10.5px] font-medium"
                    style={{ background: '#e2f0e8', color: 'var(--positive-fg)' }}
                  >
                    {t('progress.tracks.active')}
                  </span>
                )}
                <ChevronRight className="h-4 w-4 shrink-0" style={{ color: MUTED }} />
              </div>
              <div className="mt-2 h-1.5 w-full rounded-full" style={{ background: '#e8e3d8' }}>
                <div className="h-1.5 rounded-full" style={{ width: `${pct}%`, background: FOREST }} />
              </div>
              <p className="text-[12px] mt-1.5" style={{ color: INK_SOFT }}>
                {t('progress.tracks.lessonsDone', { completed: Math.min(track.completed, track.total), total: track.total })}
              </p>
            </button>
          );
        })}
      </div>
    </div>
  );
}
