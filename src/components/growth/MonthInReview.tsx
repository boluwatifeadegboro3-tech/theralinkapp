import { useEffect, useRef, useState } from 'react';
import { endOfMonth, startOfMonth, subMonths } from 'date-fns';
import { format } from '@/lib/dateFormat';
import { CalendarHeart, Download, Loader2, Share2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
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
  steadierDays: number;
  harderDays: number;
  direction: string;
}

/**
 * "Your month in review" — a shareable graphic summarising the last full
 * calendar month. The rendered image contains only aggregate stats, never
 * free text the user wrote.
 */
export function MonthInReview() {
  const { t } = useTranslation('dashboard');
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
        steadierDays: moods.filter((m) => m >= 7).length,
        harderDays: moods.filter((m) => m < 5).length,
        direction: moods.length >= 4 && moods.slice(-Math.ceil(moods.length / 2)).reduce((a, b) => a + b, 0) / Math.ceil(moods.length / 2) > moods.slice(0, Math.floor(moods.length / 2)).reduce((a, b) => a + b, 0) / Math.floor(moods.length / 2) + .4
          ? 'The later part of the month felt a little steadier.'
          : 'The month held a mix of lighter and harder moments.',
      });
    };
    load();
  }, [user]);

  const handleShare = async () => {
    if (!cardRef.current || !stats) return;
    setSharing(true);
    try {
      const html2canvas = (await import('html2canvas')).default;
      const canvas = await html2canvas(cardRef.current, { scale: 2, backgroundColor: 'var(--neutral-paper)', logging: false });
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
          toast({ title: t('progress.monthInReview.downloaded'), description: t('progress.monthInReview.downloadedDesc') });
        }
        setSharing(false);
      }, 'image/png');
    } catch {
      toast({ title: t('progress.monthInReview.couldNotShare'), description: t('progress.monthInReview.tryScreenshot'), variant: 'destructive' });
      setSharing(false);
    }
  };

  if (!stats) return null;

  return (
    <div className="space-y-3">
      <p className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: 'var(--neutral-caption)' }}>
        {t('progress.monthInReview.title')}
      </p>
      <div
        ref={cardRef}
        className="rounded-lg border border-border bg-card p-6"
      >
        <div className="flex items-center gap-2 mb-4">
          <CalendarHeart className="h-4 w-4 text-primary" />
          <p className="text-[15px] font-semibold text-foreground">{stats.label}</p>
        </div>
        <p className="mb-4 text-sm leading-6 text-muted-foreground">{stats.direction}</p>
        <div className="grid grid-cols-2 gap-3">
          <Cell label={t('progress.monthInReview.checkIns')} value={String(stats.checkIns)} />
          <Cell label={t('progress.monthInReview.longestStreak')} value={stats.bestStreak === 1 ? t('progress.monthInReview.day', { count: stats.bestStreak }) : t('progress.monthInReview.days', { count: stats.bestStreak })} />
          <Cell label={t('progress.monthInReview.avgMood')} value={stats.avgMood !== null ? `${stats.avgMood.toFixed(1)}/10` : '—'} />
          <Cell label={t('progress.monthInReview.avgStress')} value={stats.avgStress !== null ? `${stats.avgStress.toFixed(1)}/10` : '—'} />
          <Cell label="Steadier check-ins" value={String(stats.steadierDays)} />
          <Cell label="Harder check-ins" value={String(stats.harderDays)} />
        </div>
        {stats.topTags.length > 0 && (
          <p className="text-[12.5px] mt-4" style={{ color: '#5a564e' }}>
            {t('progress.monthInReview.mostPresent')} <strong className="text-foreground">{stats.topTags.join(', ')}</strong>
          </p>
        )}
        <p className="text-[10px] mt-4 text-center" style={{ color: 'var(--neutral-caption)' }}>theralinkapp.me</p>
      </div>
      <button
        type="button"
        onClick={handleShare}
        disabled={sharing}
        className="inline-flex items-center gap-2 text-[13px] underline-offset-4 hover:underline disabled:opacity-50"
        className="inline-flex items-center gap-2 text-[13px] text-primary underline-offset-4 hover:underline disabled:opacity-50"
      >
        {sharing ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : navigator.share ? <Share2 className="h-3.5 w-3.5" /> : <Download className="h-3.5 w-3.5" />}
        {sharing ? t('progress.monthInReview.preparing') : navigator.share ? t('progress.monthInReview.shareMonth') : t('progress.monthInReview.downloadImage')}
      </button>
    </div>
  );
}

function Cell({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-border bg-muted/40 p-3">
      <p className="text-[10.5px] uppercase tracking-wider" style={{ color: 'var(--neutral-caption)' }}>{label}</p>
      <p className="mt-0.5 text-[17px] font-semibold text-foreground">{value}</p>
    </div>
  );
}
