import { useEffect, useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Trophy, Star, Shield, Rocket } from 'lucide-react';
import confetti from 'canvas-confetti';

interface MilestoneCelebrationProps {
  currentStreak: number;
  totalJournalEntries: number;
  longestCalmStreak: number;
  sprintCompleted: boolean;
}

interface Milestone {
  id: string;
  label: string;
  icon: typeof Trophy;
  unlocked: boolean;
}

const STORAGE_KEY = 'growth-milestones-seen';

function getSeenMilestones(): string[] {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
  } catch {
    return [];
  }
}

function markMilestoneSeen(id: string) {
  const seen = getSeenMilestones();
  if (!seen.includes(id)) {
    seen.push(id);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(seen));
  }
}

export function MilestoneCelebration({ currentStreak, totalJournalEntries, longestCalmStreak, sprintCompleted }: MilestoneCelebrationProps) {
  const [celebrated, setCelebrated] = useState(false);

  const milestones: Milestone[] = [
    { id: 'streak-7', label: '7-Day Streak', icon: Trophy, unlocked: currentStreak >= 7 },
    { id: 'checkins-30', label: '30 Check ins', icon: Star, unlocked: totalJournalEntries >= 30 },
    { id: 'calm-week', label: 'Calm Week', icon: Shield, unlocked: longestCalmStreak >= 7 },
    { id: 'sprint-done', label: 'Sprint Complete', icon: Rocket, unlocked: sprintCompleted },
  ];

  const unlockedMilestones = milestones.filter(m => m.unlocked);

  useEffect(() => {
    if (celebrated) return;
    const seen = getSeenMilestones();
    const newMilestones = unlockedMilestones.filter(m => !seen.includes(m.id));

    if (newMilestones.length > 0) {
      setCelebrated(true);
      newMilestones.forEach(m => markMilestoneSeen(m.id));

      confetti({
        particleCount: 80,
        spread: 60,
        origin: { y: 0.7 },
        colors: ['hsl(45, 93%, 47%)', 'hsl(262, 83%, 58%)', 'hsl(142, 71%, 45%)'],
      });
    }
  }, [unlockedMilestones, celebrated]);

  if (unlockedMilestones.length === 0) return null;

  return (
    <div className="space-y-3">
      <h2 className="text-lg font-bold text-foreground flex items-center gap-2">
        <Trophy className="h-5 w-5 text-warning" />
        Milestones
      </h2>
      <div className="grid grid-cols-2 gap-3">
        {milestones.map(({ id, label, icon: Icon, unlocked }) => (
          <Card key={id} className={unlocked ? '' : 'opacity-40'}>
            <CardContent className="p-3 flex items-center gap-2">
              <Icon className={`h-4 w-4 shrink-0 ${unlocked ? 'text-warning' : 'text-muted-foreground'}`} />
              <span className={`text-xs font-medium ${unlocked ? 'text-foreground' : 'text-muted-foreground'}`}>{label}</span>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
