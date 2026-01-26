import { memo } from 'react';
import { 
  TrendChart, 
  TrendChartSkeleton 
} from '@/components/dashboard';
import { AchievementsList } from '@/components/achievements/AchievementsList';
import { DailyCheckInCard } from './DailyCheckInCard';
import { GuidedTracksCard } from './GuidedTracksCard';
import { PeerCirclesCard } from './PeerCirclesCard';
import type { TrackRecommendation } from './TrackRecommendations';

interface CheckIn {
  id: string;
  mood_int: number;
  stress_int: number;
  created_at: string | null;
  feeling_tags?: string[] | null;
}

interface Track {
  id: string;
  name: string;
}

interface DashboardMainGridProps {
  showSkeletons: boolean;
  todayCheckedIn: boolean;
  hasRiskFlag: boolean;
  checkIns: CheckIn[];
  previousWeekCheckIns: CheckIn[];
  isPremium: boolean;
  recommendations: TrackRecommendation[];
  tracks: Track[];
}

export const DashboardMainGrid = memo(function DashboardMainGrid({
  showSkeletons,
  todayCheckedIn,
  hasRiskFlag,
  checkIns,
  previousWeekCheckIns,
  isPremium,
  recommendations,
  tracks,
}: DashboardMainGridProps) {
  return (
    <div className="space-y-6">
      {/* Main Action Cards - Visual Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Daily Check-in Card */}
        <DailyCheckInCard todayCheckedIn={todayCheckedIn} hasRiskFlag={hasRiskFlag} />

        {/* Guided Tracks Card */}
        <GuidedTracksCard 
          isPremium={isPremium} 
          recommendations={recommendations} 
          tracks={tracks} 
          hasRiskFlag={hasRiskFlag} 
        />

        {/* Peer Circles Card - spans 2 on larger screens */}
        <PeerCirclesCard isPremium={isPremium} hasRiskFlag={hasRiskFlag} />
      </div>

      {/* 7-Day Trend Chart */}
      <div>
        {showSkeletons ? (
          <TrendChartSkeleton />
        ) : (
          <TrendChart 
            checkIns={checkIns} 
            previousWeekCheckIns={previousWeekCheckIns}
          />
        )}
      </div>

      {/* Achievements Section */}
      <div>
        <AchievementsList showAll={false} maxItems={6} />
      </div>
    </div>
  );
});
