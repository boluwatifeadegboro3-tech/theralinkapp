import { useEffect, useRef, useState } from 'react';
import { endOfMonth, format, startOfMonth, subMonths } from 'date-fns';
import { CalendarHeart, Download, Loader2, Share2 } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { useToast } from '@/hooks/use-toast';

interface MonthStats {
  label: string;
  checkIns: number;
  avgMood: number | null;
  avgStress: number | null;
  bestStreak: number;
  topTags: string[];
}

/**
 * "Your month in review" — a shareable graphic summarising the last full
 * calendar month. The rendered image contains only aggregate stats, never
 * free text the user wrote.
 */
export function MonthInReview() {
  const { user } = useAuth();
  const { toast } = useToast();
  const cardRef = useRef<HTMLDivElement>(null);
  const [stats, setStats] = useState<MonthStats | null>(null);
  const [sharing, setSharing] = useState(false);

  useEffect(() => {
    if (!user) return;
    const load = async () => {
      const lastMonth = subMonths(new Date(), 1);
      const start = startOfMonth(lastMonth);
      const end = endOfMonth(lastMonth);

      const { data } = await supabase
        .from('check_ins')
        .select('mood_int, stress_int, feeling_tags, created_at')
        .eq('user_id', user.id)
        .gte('created_at', start.toISOString())
        .lte('created_at', end.toISOString())
        .order('created_at', { ascending: true });

      if (!data || data.length < 3) return; // not enough to summarise

      const moods = data.map((c) => c.mood_int).filter((m): m is number => typeof m === 'number');
      const stress = data.map((c) => c.stress_int).filter((s): s is number => typeof s === 'number');

      // Longest run of consecutive days with a check-in
      const days = new Set(data.map((c) => c.created_at.slice(0, 10)));
      let bestStreak = 0;
      let run = 0;
      let prev: number | null = null;
      [...days].sort().forEach((d) => {
        const t = new Date(d + 'T00:00:00Z').getTime();
        run = prev !== null && t - prev === 86400000 ? run + 1 : 1;
        prev = t;
        bestStreak = Math.max(bestStreak, run);
      });

      const tagCounts = new Map<string, number>();
      data.forEach((c) => (c.feeling_tags || []).forEach((t: string) => tagCounts.set(t, (tagCounts.get(t) || 0) + 1)));
      const topTags = [...tagCounts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 3).map(([t]) => t);

      setStats({
        label: format(lastMonth, 'MMMM yyyy'),
        checkIns: data.length,
        avgMood: moods.length ? moods.reduce((a, b) => a + b, 0) / moods.length : null,
        avgStress: stress.length ? stress.reduce((a, b) => a + b, 0) / stress.length : null,
        bestStreak,
        topTags,
      });
    };
    load();
  }, [user]);

  const handleShare = async () => {
    if (!cardRef.current || !stats) return;
    setSharing(true);
    try {
      const html2canvas = (await import('html2canvas')).default;
      const canvas = await html2canvas(cardRef.current, { scale: 2, backgroundColor: '#faf8f3', logging: false });
      canvas.toBlob(async (blob) => {
        if (!blob) { setSharing(false); return; }
        const file = new File([blob], `theralink-${stats.label.replace(' ', '-').toLowerCase()}.png`, { type: 'image/png' });
        if (navigator.share && navigator.canShare?.({ files: [file] })) {
          await navigator.share({ title: `My ${stats.label} on Theralink`, files: [file] });
        } else {
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = file.name;
          a.click();
          URL.revokeObjectURL(url);
          toast({ title: 'Downloaded', description: 'Your month in review was saved to your device.' });
        }
        setSharing(false);
      }, 'image/png');
    } catch {
      toast({ title: 'Could not share', description: 'Try taking a screenshot instead.', variant: 'destructive' });
      setSharing(false);
    }
  };

  if (!stats) return null;

  return (
    <div className="space-y-3">
      <p className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: '#9e9889' }}>
        Your month in review
      </p>
      <div
        ref={cardRef}
        className="rounded-2xl p-6"
        style={{ background: '#fff', border: '1px solid #ece9e0', fontFamily: "'Outfit', sans-serif" }}
      >
        <div className="flex items-center gap-2 mb-4">
          <CalendarHeart className="h-4 w-4" style={{ color: '#2d4a3e' }} />
          <p className="text-[15px] font-semibold" style={{ color: '#1a1a14' }}>{stats.label}</p>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Cell label="Check-ins" value={String(stats.checkIns)} />
          <Cell label="Longest streak" value={`${stats.bestStreak} day${stats.bestStreak === 1 ? '' : 's'}`} />
          <Cell label="Average mood" value={stats.avgMood !== null ? `${stats.avgMood.toFixed(1)}/10` : '—'} />
          <Cell label="Average stress" value={stats.avgStress !== null ? `${stats.avgStress.toFixed(1)}/10` : '—'} />
        </div>
        {stats.topTags.length > 0 && (
          <p className="text-[12.5px] mt-4" style={{ color: '#5a564e' }}>
            Most present: <strong style={{ color: '#2d4a3e' }}>{stats.topTags.join(', ')}</strong>
          </p>
        )}
        <p className="text-[10px] mt-4 text-center" style={{ color: '#9e9889' }}>theralinkapp.me</p>
      </div>
      <button
        type="button"
        onClick={handleShare}
        disabled={sharing}
        className="inline-flex items-center gap-2 text-[13px] underline-offset-4 hover:underline disabled:opacity-50"
        style={{ color: '#2d4a3e' }}
      >
        {sharing ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : navigator.share ? <Share2 className="h-3.5 w-3.5" /> : <Download className="h-3.5 w-3.5" />}
        {sharing ? 'Preparing…' : navigator.share ? 'Share this month' : 'Download as image'}
      </button>
    </div>
  );
}

function Cell({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl p-3" style={{ background: '#faf8f3', border: '1px solid #ece9e0' }}>
      <p className="text-[10.5px] uppercase tracking-wider" style={{ color: '#9e9889' }}>{label}</p>
      <p className="text-[17px] font-semibold mt-0.5" style={{ color: '#1a1a14' }}>{value}</p>
    </div>
  );
}
