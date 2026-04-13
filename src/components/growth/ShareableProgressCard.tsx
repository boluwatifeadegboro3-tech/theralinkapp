import { useRef, useState } from 'react';
import { Share2, Download, Loader2, TrendingUp, Flame, BookOpen, Heart } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { useTranslation } from 'react-i18next';

interface ShareableProgressCardProps {
  averageMood: number | null;
  totalCheckIns: number;
  streak: number;
  topTag?: string | null;
  days: number;
}

export function ShareableProgressCard({
  averageMood,
  totalCheckIns,
  streak,
  topTag,
  days,
}: ShareableProgressCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [sharing, setSharing] = useState(false);
  const { toast } = useToast();

  const moodEmoji = !averageMood ? '🌱'
    : averageMood >= 8 ? '😊'
    : averageMood >= 6 ? '🙂'
    : averageMood >= 4 ? '😐'
    : '💙';

  const handleShare = async () => {
    setSharing(true);
    try {
      const html2canvas = (await import('html2canvas')).default;
      const canvas = await html2canvas(cardRef.current!, {
        scale: 2,
        backgroundColor: null,
        logging: false,
      });

      canvas.toBlob(async (blob) => {
        if (!blob) return;

        // Try Web Share API first (mobile)
        if (navigator.share && navigator.canShare?.({ files: [new File([blob], 'progress.png', { type: 'image/png' })] })) {
          await navigator.share({
            title: 'My Theralink Progress',
            text: `I've been tracking my mental wellness on Theralink! ${streak} day streak 🔥`,
            files: [new File([blob], 'progress.png', { type: 'image/png' })],
          });
          toast({ title: 'Shared!', description: 'Progress card shared successfully.' });
        } else {
          // Fallback: download
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = 'theralink-progress.png';
          a.click();
          URL.revokeObjectURL(url);
          toast({ title: 'Downloaded!', description: 'Progress card saved to your device.' });
        }
        setSharing(false);
      }, 'image/png');
    } catch (err) {
      console.error(err);
      toast({ title: 'Could not share', description: 'Try screenshotting instead.', variant: 'destructive' });
      setSharing(false);
    }
  };

  const { t } = useTranslation('dashboard');

  return (
    <div className="space-y-3">
      {/* Shareable card preview */}
      <div
        ref={cardRef}
        className="rounded-2xl overflow-hidden p-5 bg-gradient-to-br from-primary/20 via-background to-secondary/20 border border-primary/20"
        style={{ fontFamily: 'system-ui, sans-serif' }}
      >
        <div className="flex items-center justify-between mb-4">
          <div>
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Theralink</p>
            <p className="text-sm text-foreground font-semibold">My {days}-Day Wellness</p>
          </div>
          <span className="text-3xl">{moodEmoji}</span>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <Stat
            icon={<Heart className="w-4 h-4 text-primary" />}
            label="Avg Mood"
            value={averageMood ? `${averageMood.toFixed(1)}/10` : 'N/A'}
            bg="bg-primary/10"
          />
          <Stat
            icon={<BookOpen className="w-4 h-4 text-secondary-foreground" />}
            label="Check-ins"
            value={String(totalCheckIns)}
            bg="bg-secondary/50"
          />
          <Stat
            icon={<Flame className="w-4 h-4 text-destructive" />}
            label="Day Streak"
            value={`${streak}🔥`}
            bg="bg-destructive/10"
          />
          <Stat
            icon={<TrendingUp className="w-4 h-4 text-accent-foreground" />}
            label="Top Feeling"
            value={topTag ? `#${topTag}` : 'Growing 🌱'}
            bg="bg-accent/50"
          />
        </div>

        <p className="text-[10px] text-muted-foreground mt-4 text-center">theralinkapp.lovable.app</p>
      </div>

      {/* Share/download button */}
      <Button
        variant="outline"
        size="sm"
        onClick={handleShare}
        disabled={sharing}
        className="w-full gap-2"
      >
        {sharing ? (
          <Loader2 className="w-4 h-4 animate-spin" />
        ) : (
          <Share2 className="w-4 h-4" />
        )}
        {sharing ? 'Preparing...' : 'Share Progress'}
      </Button>
    </div>
  );
}

function Stat({ icon, label, value, bg }: { icon: React.ReactNode; label: string; value: string; bg: string }) {
  return (
    <div className={cn("flex items-center gap-2 p-2.5 rounded-xl", bg)}>
      {icon}
      <div>
        <p className="text-[10px] text-muted-foreground leading-none mb-0.5">{label}</p>
        <p className="text-sm font-bold text-foreground leading-none">{value}</p>
      </div>
    </div>
  );
}
