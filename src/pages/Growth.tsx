import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, TrendingUp } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { GrowthStats } from '@/components/growth/GrowthStats';
import { MoodSummaryCard } from '@/components/growth/MoodSummaryCard';
import { EmotionalTimeline } from '@/components/growth/EmotionalTimeline';
import { PatternInsights } from '@/components/growth/PatternInsights';
import { FeelingTagBreakdown } from '@/components/growth/FeelingTagBreakdown';
import { SprintImpact } from '@/components/growth/SprintImpact';
import { MilestoneCelebration } from '@/components/growth/MilestoneCelebration';
import { ProgressReportGenerator } from '@/components/reports/ProgressReportGenerator';
import { ShareableProgressCard } from '@/components/growth/ShareableProgressCard';
import { SkillCompletionSummary } from '@/components/growth/SkillCompletionSummary';
import { useGrowthData } from '@/hooks/useGrowthData';
import { useSkillPractice } from '@/hooks/useSkillPractice';
import { usePageMeta } from '@/hooks/usePageMeta';
import { MobileBottomNav } from '@/components/MobileBottomNav';

export default function Growth() {
  usePageMeta({ title: 'My Progress', description: 'Track your mental health progress' });
  const { t } = useTranslation('common');
  const navigate = useNavigate();
  const [dateRange, setDateRange] = useState('30');
  const days = parseInt(dateRange);
  const { data, isLoading } = useGrowthData(days);
  const { practiceLogs } = useSkillPractice();

  return (
    <div className="min-h-screen bg-background pb-28 md:pb-0">
      <header className="sticky top-0 z-10 bg-background/95 backdrop-blur-sm border-b border-border px-4 py-3 flex items-center gap-3">
        <Button variant="ghost" size="sm" onClick={() => (window.history.length>1?navigate(-1):navigate('/dashboard'))} className="gap-1">
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div className="flex items-center gap-2 flex-1">
          <TrendingUp className="h-5 w-5 text-primary" />
          <h1 className="font-bold text-lg text-foreground">{t('nav.growth')}</h1>
        </div>
        <ToggleGroup type="single" value={dateRange} onValueChange={(v) => v && setDateRange(v)} size="sm">
          <ToggleGroupItem value="7" className="text-xs px-2">7d</ToggleGroupItem>
          <ToggleGroupItem value="30" className="text-xs px-2">30d</ToggleGroupItem>
          <ToggleGroupItem value="90" className="text-xs px-2">90d</ToggleGroupItem>
        </ToggleGroup>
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
            <MoodSummaryCard
              averageMood={data.recentAvgMood}
              totalCheckIns={data.totalJournalEntries}
              moodTrend={data.moodTrend}
              days={days}
            />
            <ShareableProgressCard
              averageMood={data.recentAvgMood}
              totalCheckIns={data.totalJournalEntries}
              streak={data.currentStreak}
              topTag={data.topTrigger}
              days={days}
            />
            <GrowthStats
              totalCalmingSessions={data.totalCalmingSessions}
              totalJournalEntries={data.totalJournalEntries}
              longestStreak={data.longestStreak}
              moodTrend={data.moodTrend}
            />
            <SkillCompletionSummary practiceLogs={practiceLogs} />
            <MilestoneCelebration
              currentStreak={data.currentStreak}
              totalJournalEntries={data.totalJournalEntries}
              longestCalmStreak={data.longestCalmStreak}
              sprintCompleted={data.sprintCompleted}
            />
            <EmotionalTimeline
              moodChartData={data.moodChartData}
              totalSpiralsInterrupted={data.totalSpiralsInterrupted}
              longestCalmStreak={data.longestCalmStreak}
              topTrigger={data.topTrigger}
              days={days}
            />
            <PatternInsights patterns={data.patterns} insights={data.insights} />
            <FeelingTagBreakdown tagBreakdown={data.tagBreakdown} />
            <SprintImpact
              sprintStartedAt={data.sprintStartedAt}
              sprintCompleted={data.sprintCompleted}
              sprintMoodDelta={data.sprintMoodDelta}
            />
            <ProgressReportGenerator />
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
