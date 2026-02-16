import { Trophy, Clock, CheckCircle2 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { useWeeklyChallenge } from '@/hooks/useWeeklyChallenge';
import { motion } from 'framer-motion';

export function WeeklyChallengeCard() {
  const { challenge, daysRemaining, currentCount, goalCount, isCompleted, isLoading } = useWeeklyChallenge();

  if (isLoading || !challenge) return null;

  const progressPercent = goalCount > 0 ? Math.round((currentCount / goalCount) * 100) : 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: 'easeOut' }}
    >
      <Card className={isCompleted ? 'border-primary/40 bg-primary/5' : ''}>
        <CardHeader className="pb-2">
          <CardTitle className="flex items-center gap-2 text-base">
            <Trophy className="h-5 w-5 text-primary" />
            Weekly Challenge
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div>
            <h3 className="font-semibold text-foreground">{challenge.title}</h3>
            <p className="text-sm text-muted-foreground">{challenge.description}</p>
          </div>

          <div className="space-y-1">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">
                {currentCount} / {goalCount}
              </span>
              {isCompleted ? (
                <span className="flex items-center gap-1 text-primary font-medium">
                  <CheckCircle2 className="h-4 w-4" /> Completed!
                </span>
              ) : (
                <span className="flex items-center gap-1 text-muted-foreground">
                  <Clock className="h-3.5 w-3.5" />
                  {daysRemaining}d left
                </span>
              )}
            </div>
            <Progress value={progressPercent} className="h-2" />
          </div>

          {isCompleted && challenge.badge_name && (
            <p className="text-xs text-primary/80">
              🏅 You earned the <strong>{challenge.badge_name}</strong> badge!
            </p>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
}
