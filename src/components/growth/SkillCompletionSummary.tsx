import { useMemo } from 'react';
import { Brain, Trophy, Zap, Star } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { cn } from '@/lib/utils';
import type { PracticeLog } from '@/hooks/useSkillPractice';

const MILESTONES = [
  { count: 5, label: '5 Skills', icon: '🌱', color: 'text-emerald-600' },
  { count: 10, label: '10 Skills', icon: '⚡', color: 'text-blue-600' },
  { count: 25, label: '25 Skills', icon: '🏆', color: 'text-amber-600' },
];

interface SkillCompletionSummaryProps {
  practiceLogs: PracticeLog[];
}

export function SkillCompletionSummary({ practiceLogs }: SkillCompletionSummaryProps) {
  const stats = useMemo(() => {
    const uniqueSkills = new Set(practiceLogs.map(l => l.skill_id));
    const uniqueCount = uniqueSkills.size;
    const totalSessions = practiceLogs.length;

    // Skills practiced 3+ times = "mastered"
    const skillCounts: Record<string, number> = {};
    practiceLogs.forEach(l => {
      skillCounts[l.skill_id] = (skillCounts[l.skill_id] || 0) + 1;
    });
    const masteredCount = Object.values(skillCounts).filter(c => c >= 3).length;

    // Next milestone
    const nextMilestone = MILESTONES.find(m => m.count > uniqueCount) || MILESTONES[MILESTONES.length - 1];
    const prevMilestone = MILESTONES.filter(m => m.count <= uniqueCount).pop() || { count: 0 };
    const milestoneProgress = nextMilestone.count > prevMilestone.count
      ? Math.round(((uniqueCount - prevMilestone.count) / (nextMilestone.count - prevMilestone.count)) * 100)
      : 100;

    return { uniqueCount, totalSessions, masteredCount, nextMilestone, milestoneProgress };
  }, [practiceLogs]);

  if (practiceLogs.length === 0) return null;

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-base flex items-center gap-2">
          <Brain className="h-4 w-4 text-primary" />
          Skills Progress
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Stats row */}
        <div className="grid grid-cols-3 gap-3">
          {[
            { label: 'Explored', value: stats.uniqueCount, icon: Zap, color: 'text-blue-600', bg: 'bg-blue-500/10' },
            { label: 'Mastered', value: stats.masteredCount, icon: Star, color: 'text-amber-600', bg: 'bg-amber-500/10' },
            { label: 'Sessions', value: stats.totalSessions, icon: Trophy, color: 'text-emerald-600', bg: 'bg-emerald-500/10' },
          ].map(({ label, value, icon: Icon, color, bg }) => (
            <div key={label} className="flex flex-col items-center gap-1.5 p-3 rounded-xl bg-muted/40">
              <div className={cn("w-8 h-8 rounded-lg flex items-center justify-center", bg)}>
                <Icon className={cn("w-4 h-4", color)} />
              </div>
              <span className="text-xl font-bold text-foreground">{value}</span>
              <span className="text-xs text-muted-foreground">{label}</span>
            </div>
          ))}
        </div>

        {/* Milestone progress */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="text-muted-foreground">
              Next: {stats.nextMilestone.icon} {stats.nextMilestone.label}
            </span>
            <span className="font-medium text-foreground">
              {stats.uniqueCount}/{stats.nextMilestone.count}
            </span>
          </div>
          <Progress value={stats.milestoneProgress} className="h-1.5" />
        </div>

        {/* Achieved milestones */}
        <div className="flex gap-2 flex-wrap">
          {MILESTONES.filter(m => stats.uniqueCount >= m.count).map(m => (
            <span
              key={m.count}
              className="inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-full bg-primary/10 text-primary font-medium"
            >
              {m.icon} {m.label}
            </span>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
