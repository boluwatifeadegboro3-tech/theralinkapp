import { Link } from 'react-router-dom';
import { Sparkles, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface TrackRecommendation {
  id: string;
  name: string;
  reason: string;
}

interface TrackRecommendationsProps {
  recommendations: TrackRecommendation[];
}

export function TrackRecommendations({ recommendations }: TrackRecommendationsProps) {
  if (recommendations.length === 0) return null;

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <Sparkles className="h-4 w-4 text-primary" />
        <span className="text-sm font-medium text-foreground">Recommended for you</span>
      </div>
      <div className="space-y-2">
        {recommendations.slice(0, 2).map((rec) => (
          <Link
            key={rec.id}
            to="/tracks"
            className="flex items-center justify-between p-3 rounded-lg bg-primary/5 border border-primary/20 hover:bg-primary/10 transition-colors group"
          >
            <div className="flex-1 min-w-0">
              <p className="font-medium text-foreground text-sm truncate">{rec.name}</p>
              <p className="text-xs text-muted-foreground truncate">{rec.reason}</p>
            </div>
            <ArrowRight className="h-4 w-4 text-primary shrink-0 group-hover:translate-x-1 transition-transform" />
          </Link>
        ))}
      </div>
    </div>
  );
}

// Helper function to generate recommendations based on check-in data
export function generateRecommendations(
  avgMood: number,
  avgStress: number,
  tracks: Array<{ id: string; name: string; description: string }>
): TrackRecommendation[] {
  const recommendations: TrackRecommendation[] = [];

  // High stress recommendations
  if (avgStress >= 6) {
    const anxietyTrack = tracks.find((t) =>
      t.name.toLowerCase().includes('anxiety')
    );
    const burnoutTrack = tracks.find((t) =>
      t.name.toLowerCase().includes('burnout')
    );

    if (anxietyTrack) {
      recommendations.push({
        id: anxietyTrack.id,
        name: anxietyTrack.name,
        reason: 'Based on your elevated stress levels',
      });
    }
    if (burnoutTrack) {
      recommendations.push({
        id: burnoutTrack.id,
        name: burnoutTrack.name,
        reason: 'May help with ongoing stress',
      });
    }
  }

  // Low mood recommendations
  if (avgMood <= 5) {
    const moodTrack = tracks.find(
      (t) =>
        t.name.toLowerCase().includes('mood') ||
        t.name.toLowerCase().includes('depression')
    );
    const selfWorthTrack = tracks.find((t) =>
      t.name.toLowerCase().includes('self-worth')
    );

    if (moodTrack && !recommendations.find((r) => r.id === moodTrack.id)) {
      recommendations.push({
        id: moodTrack.id,
        name: moodTrack.name,
        reason: 'Based on your recent mood patterns',
      });
    }
    if (selfWorthTrack && !recommendations.find((r) => r.id === selfWorthTrack.id)) {
      recommendations.push({
        id: selfWorthTrack.id,
        name: selfWorthTrack.name,
        reason: 'May support your wellbeing',
      });
    }
  }

  // If no specific recommendations, suggest general ones
  if (recommendations.length === 0) {
    const emotionalRegTrack = tracks.find((t) =>
      t.name.toLowerCase().includes('emotional regulation')
    );
    const overthinkingTrack = tracks.find((t) =>
      t.name.toLowerCase().includes('overthinking')
    );

    if (emotionalRegTrack) {
      recommendations.push({
        id: emotionalRegTrack.id,
        name: emotionalRegTrack.name,
        reason: 'Build emotional awareness',
      });
    }
    if (overthinkingTrack) {
      recommendations.push({
        id: overthinkingTrack.id,
        name: overthinkingTrack.name,
        reason: 'Quiet racing thoughts',
      });
    }
  }

  return recommendations.slice(0, 2);
}
