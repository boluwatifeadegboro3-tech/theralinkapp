import { useNavigate } from 'react-router-dom';
import { ArrowLeft, TrendingUp } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { GrowthStats } from '@/components/growth/GrowthStats';
import { EmotionalTimeline } from '@/components/growth/EmotionalTimeline';
import { useGrowthData } from '@/hooks/useGrowthData';
import { usePageMeta } from '@/hooks/usePageMeta';
import { MobileBottomNav } from '@/components/MobileBottomNav';

export default function Growth() {
  usePageMeta({ title: 'Growth', description: 'Track your mental health progress' });
  const navigate = useNavigate();
  const { data, isLoading } = useGrowthData();

  return (
    <div className="min-h-screen bg-background pb-28 md:pb-0">
      <header className="sticky top-0 z-10 bg-background/95 backdrop-blur-sm border-b border-border px-4 py-3 flex items-center gap-3">
        <Button variant="ghost" size="sm" onClick={() => navigate('/dashboard')} className="gap-1">
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div className="flex items-center gap-2">
          <TrendingUp className="h-5 w-5 text-primary" />
          <h1 className="font-bold text-lg text-foreground">Growth</h1>
        </div>
      </header>

      <main className="container mx-auto px-4 py-6 max-w-lg space-y-8">
        {isLoading ? (
          <div className="space-y-4">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-24 bg-muted animate-pulse rounded-xl" />
            ))}
          </div>
        ) : data ? (
          <>
            <GrowthStats
              totalCalmingSessions={data.totalCalmingSessions}
              totalJournalEntries={data.totalJournalEntries}
              longestStreak={data.longestStreak}
              moodTrend={data.moodTrend}
            />
            <EmotionalTimeline
              moodChartData={data.moodChartData}
              totalSpiralsInterrupted={data.totalSpiralsInterrupted}
              longestCalmStreak={data.longestCalmStreak}
              topTrigger={data.topTrigger}
            />
          </>
        ) : (
          <p className="text-center text-muted-foreground py-12">
            Start checking in and using calming sessions to see your growth here.
          </p>
        )}
      </main>
      <MobileBottomNav />
    </div>
  );
}
