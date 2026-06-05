import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronDown, ChevronUp, Info } from 'lucide-react';
import { TheralinkLogo } from '@/components/TheralinkLogo';
import { Button } from '@/components/ui/button';

export interface TrackRecommendation {
  id: string;
  name: string;
  reason: string;
  explanation?: string;
}

interface TrackRecommendationsProps {
  recommendations: TrackRecommendation[];
}

export function TrackRecommendations({ recommendations }: TrackRecommendationsProps) {
  const [expandedId, setExpandedId] = useState<string | null>(null);

  if (recommendations.length === 0) return null;

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <Sparkles className="h-4 w-4 text-primary" />
        <span className="text-sm font-medium text-foreground">Recommended for you</span>
      </div>
      <div className="space-y-2">
        {recommendations.slice(0, 2).map((rec) => (
          <div key={rec.id} className="rounded-lg bg-primary/5 border border-primary/20 overflow-hidden">
            <Link
              to="/tracks"
              className="flex items-center justify-between p-3 hover:bg-primary/10 transition-colors group"
            >
              <div className="flex-1 min-w-0">
                <p className="font-medium text-foreground text-sm truncate">{rec.name}</p>
                <p className="text-xs text-muted-foreground truncate">{rec.reason}</p>
              </div>
              <ArrowRight className="h-4 w-4 text-primary shrink-0 group-hover:translate-x-1 transition-transform" />
            </Link>
            {rec.explanation && (
              <button
                onClick={(e) => {
                  e.preventDefault();
                  setExpandedId(expandedId === rec.id ? null : rec.id);
                }}
                className="w-full px-3 py-1.5 flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground border-t border-primary/10 transition-colors"
              >
                <Info className="h-3 w-3" />
                <span>Why this recommendation?</span>
                {expandedId === rec.id ? (
                  <ChevronUp className="h-3 w-3 ml-auto" />
                ) : (
                  <ChevronDown className="h-3 w-3 ml-auto" />
                )}
              </button>
            )}
            {expandedId === rec.id && rec.explanation && (
              <div className="px-3 pb-3 text-xs text-muted-foreground bg-primary/5 border-t border-primary/10">
                {rec.explanation}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

// Types for the recommendation engine
interface CheckInData {
  mood_int: number;
  stress_int: number;
  feeling_tags?: string[] | null;
}

interface TrackData {
  id: string;
  name: string;
  description: string;
}

interface CompletedTrack {
  trackId: string;
  trackName: string;
}

// Map onboarding goals to track keywords for matching
const GOAL_TO_TRACK_KEYWORDS: Record<string, string[]> = {
  'anxiety': ['anxiety', 'worry', 'calm'],
  'stress': ['burnout', 'stress', 'balance'],
  'depression': ['mood', 'depression', 'self-worth'],
  'overthinking': ['overthinking', 'rumination', 'thoughts'],
  'relationships': ['relationship', 'conflict', 'communication', 'loneliness'],
  'self_worth': ['self-worth', 'confidence', 'loneliness'],
  'focus': ['focus', 'discipline', 'productivity'],
  'life_transitions': ['transitions', 'uncertainty', 'change'],
  'trauma': ['trauma', 'grounding', 'ptsd', 'safety'],
};

// Enhanced helper function to generate recommendations based on check-in data
export function generateRecommendations(
  avgMood: number,
  avgStress: number,
  tracks: TrackData[],
  options?: {
    recentCheckIns?: CheckInData[];
    completedTracks?: CompletedTrack[];
    moodTrend?: 'improving' | 'declining' | 'stable';
    onboardingGoals?: string[];
  }
): TrackRecommendation[] {
  const recommendations: TrackRecommendation[] = [];
  const { recentCheckIns = [], completedTracks = [], moodTrend, onboardingGoals = [] } = options || {};

  // PRIORITY 1: Recommend tracks based on onboarding goals first
  if (onboardingGoals.length > 0) {
    for (const goal of onboardingGoals) {
      if (recommendations.length >= 2) break;
      
      const keywords = GOAL_TO_TRACK_KEYWORDS[goal] || [];
      const matchingTrack = tracks.find(t => 
        keywords.some(keyword => t.name.toLowerCase().includes(keyword)) &&
        !completedTracks.some(c => c.trackId === t.id) &&
        !recommendations.some(r => r.id === t.id)
      );
      
      if (matchingTrack) {
        const goalLabel = {
          'anxiety': 'Anxiety & Worry',
          'stress': 'Stress & Burnout',
          'depression': 'Low Mood & Depression',
          'overthinking': 'Overthinking & Rumination',
          'relationships': 'Relationship Challenges',
          'self_worth': 'Self-Worth & Confidence',
          'focus': 'Focus & Productivity',
          'life_transitions': 'Life Transitions',
          'trauma': 'Trauma & Past Events',
        }[goal] || goal;
        
        recommendations.push({
          id: matchingTrack.id,
          name: matchingTrack.name,
          reason: `Matches your goal: ${goalLabel}`,
          explanation: `You told us ${goalLabel.toLowerCase()} is something you want to work on. This track is designed specifically to help with that.`,
        });
      }
    }
  }

  // Analyze feeling tags frequency
  const tagCounts: Record<string, number> = {};
  recentCheckIns.forEach(c => {
    c.feeling_tags?.forEach(tag => {
      tagCounts[tag.toLowerCase()] = (tagCounts[tag.toLowerCase()] || 0) + 1;
    });
  });

  // Check for frequent anxiety-related tags
  const anxietyTags = ['anxious', 'worried', 'nervous', 'overwhelmed', 'stressed'];
  const anxietyCount = anxietyTags.reduce((sum, tag) => sum + (tagCounts[tag] || 0), 0);
  
  if (anxietyCount >= 2) {
    const anxietyTrack = tracks.find(t => t.name.toLowerCase().includes('anxiety'));
    if (anxietyTrack && !completedTracks.some(c => c.trackId === anxietyTrack.id)) {
      recommendations.push({
        id: anxietyTrack.id,
        name: anxietyTrack.name,
        reason: 'Based on recurring anxious feelings',
        explanation: `We noticed anxiety-related feelings in ${anxietyCount} of your recent check-ins. This track teaches practical techniques to manage worry and find calm.`,
      });
    }
  }

  // Check for loneliness/isolation tags
  const lonelyTags = ['lonely', 'isolated', 'disconnected'];
  const lonelyCount = lonelyTags.reduce((sum, tag) => sum + (tagCounts[tag] || 0), 0);
  
  if (lonelyCount >= 2 && recommendations.length < 2) {
    const lonelinessTrack = tracks.find(t => t.name.toLowerCase().includes('loneliness'));
    if (lonelinessTrack && !completedTracks.some(c => c.trackId === lonelinessTrack.id)) {
      recommendations.push({
        id: lonelinessTrack.id,
        name: lonelinessTrack.name,
        reason: 'To build connection and confidence',
        explanation: 'Feelings of loneliness have come up in your check-ins. This track helps build social confidence and meaningful connections.',
      });
    }
  }

  // Check for trauma/dissociation tags
  const traumaTags = ['triggered', 'flashback', 'numb', 'dissociated', 'unsafe', 'hypervigilant'];
  const traumaCount = traumaTags.reduce((sum, tag) => sum + (tagCounts[tag] || 0), 0);
  
  if (traumaCount >= 2 && recommendations.length < 2) {
    const traumaTrack = tracks.find(t =>
      t.name.toLowerCase().includes('trauma') || t.name.toLowerCase().includes('grounding')
    );
    if (traumaTrack && !completedTracks.some(c => c.trackId === traumaTrack.id)) {
      recommendations.push({
        id: traumaTrack.id,
        name: traumaTrack.name,
        reason: 'Based on signs of overwhelm in your check-ins',
        explanation: `We noticed feelings like numbness or being triggered in your recent check-ins. This track offers gentle, body-based tools to help you feel safer.`,
      });
    }
  }

  // Declining mood trend
  if (moodTrend === 'declining' && recommendations.length < 2) {
    const moodTrack = tracks.find(t => 
      t.name.toLowerCase().includes('mood') || t.name.toLowerCase().includes('depression')
    );
    if (moodTrack && !completedTracks.some(c => c.trackId === moodTrack.id)) {
      recommendations.push({
        id: moodTrack.id,
        name: moodTrack.name,
        reason: 'Your mood has been trending down',
        explanation: 'We noticed your mood scores have been declining over the past week. This track offers evidence-based strategies to lift your mood.',
      });
    }
  }

  // High stress recommendations
  if (avgStress >= 6 && recommendations.length < 2) {
    const burnoutTrack = tracks.find(t => t.name.toLowerCase().includes('burnout'));
    if (burnoutTrack && !completedTracks.some(c => c.trackId === burnoutTrack.id)) {
      recommendations.push({
        id: burnoutTrack.id,
        name: burnoutTrack.name,
        reason: 'Based on your elevated stress levels',
        explanation: `Your average stress level is ${avgStress.toFixed(1)}/10. This track helps identify burnout patterns and build sustainable energy.`,
      });
    }
  }

  // Low mood recommendations
  if (avgMood <= 5 && recommendations.length < 2) {
    const moodTrack = tracks.find(t =>
      t.name.toLowerCase().includes('mood') || t.name.toLowerCase().includes('depression')
    );
    if (moodTrack && !recommendations.find(r => r.id === moodTrack.id)) {
      recommendations.push({
        id: moodTrack.id,
        name: moodTrack.name,
        reason: 'Based on your recent mood patterns',
        explanation: `Your average mood is ${avgMood.toFixed(1)}/10. This track offers gentle, practical steps to improve how you feel day-to-day.`,
      });
    }
  }

  // Suggest next track after completing one
  if (completedTracks.length > 0 && recommendations.length < 2) {
    const lastCompleted = completedTracks[completedTracks.length - 1];
    
    // Related track suggestions based on completed tracks
    const relatedMap: Record<string, string[]> = {
      'anxiety': ['overthinking', 'emotional regulation'],
      'overthinking': ['anxiety', 'focus'],
      'depression': ['self-worth', 'loneliness'],
      'burnout': ['focus', 'emotional regulation'],
      'loneliness': ['self-worth', 'relationship'],
      'emotional regulation': ['conflict', 'anxiety'],
    };

    for (const [pattern, related] of Object.entries(relatedMap)) {
      if (lastCompleted.trackName.toLowerCase().includes(pattern)) {
        for (const relatedPattern of related) {
          const relatedTrack = tracks.find(t => 
            t.name.toLowerCase().includes(relatedPattern) &&
            !completedTracks.some(c => c.trackId === t.id) &&
            !recommendations.some(r => r.id === t.id)
          );
          if (relatedTrack && recommendations.length < 2) {
            recommendations.push({
              id: relatedTrack.id,
              name: relatedTrack.name,
              reason: `Great next step after ${lastCompleted.trackName}`,
              explanation: `Since you completed ${lastCompleted.trackName}, this related track can help you build on that foundation.`,
            });
            break;
          }
        }
        break;
      }
    }
  }

  // If no specific recommendations, suggest general ones
  if (recommendations.length === 0) {
    const emotionalRegTrack = tracks.find(t =>
      t.name.toLowerCase().includes('emotional regulation')
    );
    const overthinkingTrack = tracks.find(t =>
      t.name.toLowerCase().includes('overthinking')
    );

    if (emotionalRegTrack && !completedTracks.some(c => c.trackId === emotionalRegTrack.id)) {
      recommendations.push({
        id: emotionalRegTrack.id,
        name: emotionalRegTrack.name,
        reason: 'Build emotional awareness',
        explanation: 'Emotional regulation is a foundational skill that helps with many aspects of mental wellness.',
      });
    }
    if (overthinkingTrack && !completedTracks.some(c => c.trackId === overthinkingTrack.id)) {
      recommendations.push({
        id: overthinkingTrack.id,
        name: overthinkingTrack.name,
        reason: 'Quiet racing thoughts',
        explanation: 'Many people struggle with overthinking. This track teaches practical techniques to calm your mind.',
      });
    }
  }

  return recommendations.slice(0, 2);
}
