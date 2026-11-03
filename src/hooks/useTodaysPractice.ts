import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';

interface Practice {
  moduleId: string;
  trackId: string;
  moduleTitle: string;
  trackName: string;
  exercise: string;
  timeAnchor?: string;
  exerciseSteps?: { instruction: string; duration: number }[];
  whyThisPractice?: string;
  matchReason?: 'stress' | 'mood' | 'time' | 'familiarity' | 'variety';
}

interface CheckIn {
  mood_int: number;
  stress_int: number;
  feeling_tags?: string[] | null;
  created_at: string;
}

interface Module {
  id: string;
  title: string;
  track_id: string;
  exercise_text: string | null;
  time_anchor: string | null;
}

// Maps moods/stress to practice types
const PRACTICE_CATEGORIES = {
  grounding: ['ground', 'sense', 'notice', 'anchor', 'present'],
  breathing: ['breath', 'inhale', 'exhale', 'deep'],
  calming: ['calm', 'relax', 'peace', 'gentle', 'sooth'],
  energizing: ['energy', 'active', 'awake', 'uplift', 'vital'],
  selfCompassion: ['compassion', 'kind', 'forgive', 'accept', 'love'],
};

function categorizePractice(exerciseText: string): string[] {
  const lower = exerciseText.toLowerCase();
  const categories: string[] = [];
  
  for (const [category, keywords] of Object.entries(PRACTICE_CATEGORIES)) {
    if (keywords.some(kw => lower.includes(kw))) {
      categories.push(category);
    }
  }
  
  return categories.length > 0 ? categories : ['general'];
}

function scorePractice(
  module: Module,
  latestCheckIn: CheckIn | null,
  recentPracticeIds: string[],
  hour: number
): { score: number; reason: 'stress' | 'mood' | 'time' | 'familiarity' | 'variety' } {
  let score = 0;
  let reason: 'stress' | 'mood' | 'time' | 'familiarity' | 'variety' = 'variety';
  
  const categories = categorizePractice(module.exercise_text || '');
  
  // Score based on current emotional state
  if (latestCheckIn) {
    // High stress - prioritize grounding and breathing
    if (latestCheckIn.stress_int >= 7) {
      if (categories.includes('grounding') || categories.includes('breathing')) {
        score += 4;
        reason = 'stress';
      }
    }
    
    // Low mood - prioritize self-compassion and calming
    if (latestCheckIn.mood_int <= 4) {
      if (categories.includes('selfCompassion') || categories.includes('calming')) {
        score += 4;
        reason = 'mood';
      }
    }
    
    // Good mood - can do energizing
    if (latestCheckIn.mood_int >= 7) {
      if (categories.includes('energizing')) {
        score += 2;
      }
    }

    // Anxious feelings - prioritize grounding
    const anxiousTags = ['anxious', 'worried', 'nervous', 'overwhelmed'];
    if (latestCheckIn.feeling_tags?.some(t => anxiousTags.includes(t.toLowerCase()))) {
      if (categories.includes('grounding')) {
        score += 3;
        reason = 'stress';
      }
    }
  }
  
  // Time of day matching
  const timeAnchor = module.time_anchor?.toLowerCase() || '';
  const isMorning = hour < 12;
  const isEvening = hour >= 18;
  
  if (isMorning && timeAnchor.includes('morning')) {
    score += 2;
    if (score < 4) reason = 'time';
  } else if (isEvening && timeAnchor.includes('evening')) {
    score += 2;
    if (score < 4) reason = 'time';
  }
  
  // Penalize recently practiced (avoid repeats)
  if (recentPracticeIds.includes(module.id)) {
    score -= 3;
  }
  
  // Add some randomness for variety (0-1 points)
  score += Math.random();
  
  return { score, reason };
}

function getWhyExplanation(reason: string, latestCheckIn: CheckIn | null): string {
  switch (reason) {
    case 'stress':
      return latestCheckIn?.stress_int && latestCheckIn.stress_int >= 7
        ? "Good for high stress days.helps activate your body's relaxation response."
        : "This can help ease anxious feelings and bring you back to the present.";
    case 'mood':
      return "Especially helpful when your mood is low.gentle and supportive.";
    case 'time': {
      const hour = new Date().getHours();
      return hour < 12
        ? "A good morning practice to set the tone for your day."
        : "Perfect for winding down in the evening.";
    }
    case 'familiarity':
      return "You've practiced this before.building on what works for you.";
    case 'variety':
    default:
      return "A helpful practice to add to your routine.";
  }
}

// Parse exercise text into structured steps
function parseExerciseSteps(text: string | null): { instruction: string; duration: number }[] | undefined {
  if (!text) return undefined;

  const lines = text.split(/\n|\\n/).filter(l => l.trim());
  
  const stepPatterns = [
    /^\d+[\.\)]\s*(.+)/,
    /^[-•]\s*(.+)/,
    /^Step\s*\d+:?\s*(.+)/i,
  ];

  const steps: { instruction: string; duration: number }[] = [];
  
  for (const line of lines) {
    for (const pattern of stepPatterns) {
      const match = line.match(pattern);
      if (match) {
        const instruction = match[1]?.trim() || line.trim();
        if (instruction.length > 10 && instruction.length < 200) {
          const hasBreathe = /breath|inhale|exhale/i.test(instruction);
          const hasHold = /hold|pause|wait/i.test(instruction);
          const duration = hasBreathe ? 10 : hasHold ? 5 : 8;
          
          steps.push({ instruction, duration });
        }
        break;
      }
    }
  }

  if (steps.length === 0 && lines.length >= 2) {
    const meaningfulLines = lines.filter(l => l.length > 20 && l.length < 200).slice(0, 4);
    meaningfulLines.forEach((line, i) => {
      steps.push({
        instruction: line.trim(),
        duration: i === 0 ? 5 : 10,
      });
    });
  }

  return steps.length >= 2 ? steps : undefined;
}

function extractExerciseSummary(text: string | null): string {
  if (!text) return 'Practice a quick mindfulness exercise';
  
  const lines = text.split('\n').filter(l => l.trim());
  const firstLine = lines[0] || '';
  
  if (firstLine.length > 100) {
    return firstLine.substring(0, 97) + '...';
  }
  
  return firstLine || 'Practice a quick mindfulness exercise';
}

export function useTodaysPractice() {
  const [practice, setPractice] = useState<Practice | null>(null);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  const fetchMoodAwarePractice = async () => {
    if (!user) return;

    try {
      // Fetch latest check in for mood/stress context
      const { data: latestCheckIn } = await supabase
        .from('check_ins')
        .select('mood_int, stress_int, feeling_tags, created_at')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle();

      // Fetch recent practice log (last 3 days) to avoid repeats
      const threeDaysAgo = new Date();
      threeDaysAgo.setDate(threeDaysAgo.getDate() - 3);
      
      const { data: recentPractices } = await supabase
        .from('skill_practice_log')
        .select('skill_id')
        .eq('user_id', user.id)
        .gte('practiced_at', threeDaysAgo.toISOString());

      const recentPracticeIds = (recentPractices || []).map(p => p.skill_id);

      // Fetch available modules with exercises
      const { data: modules } = await supabase
        .from('modules')
        .select('id, title, track_id, exercise_text, time_anchor')
        .eq('status', 'published')
        .not('exercise_text', 'is', null)
        .limit(20);

      if (!modules || modules.length === 0) {
        setLoading(false);
        return;
      }

      const hour = new Date().getHours();

      // Score each module
      const scoredModules = modules.map(module => {
        const { score, reason } = scorePractice(
          module,
          latestCheckIn as CheckIn | null,
          recentPracticeIds,
          hour
        );
        return { module, score, reason };
      });

      // Sort by score descending and pick the best
      scoredModules.sort((a, b) => b.score - a.score);
      const bestMatch = scoredModules[0];

      if (!bestMatch) {
        setLoading(false);
        return;
      }

      // Fetch track name
      const { data: track } = await supabase
        .from('tracks')
        .select('name')
        .eq('id', bestMatch.module.track_id)
        .single();

      setPractice({
        moduleId: bestMatch.module.id,
        trackId: bestMatch.module.track_id,
        moduleTitle: bestMatch.module.title,
        trackName: track?.name || '',
        exercise: extractExerciseSummary(bestMatch.module.exercise_text),
        timeAnchor: bestMatch.module.time_anchor || undefined,
        exerciseSteps: parseExerciseSteps(bestMatch.module.exercise_text),
        whyThisPractice: getWhyExplanation(bestMatch.reason, latestCheckIn as CheckIn | null),
        matchReason: bestMatch.reason,
      });
    } catch (error) {
      console.error('Error fetching today\'s practice:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- async fetch-on-mount; setState calls inside fetchMoodAwarePractice run after its awaited calls resolve, not synchronously in this effect
      fetchMoodAwarePractice();
    }
  }, [user]);

  return { practice, loading, refetch: fetchMoodAwarePractice };
}
