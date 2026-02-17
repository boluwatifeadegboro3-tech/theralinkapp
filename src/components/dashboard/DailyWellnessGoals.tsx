import { memo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useDailyGoals } from '@/hooks/useDailyGoals';
import { cn } from '@/lib/utils';
import { Target, CheckCircle2, ArrowRight } from 'lucide-react';
import { ReflectionWriter } from './ReflectionWriter';

const RING_SIZE = 96;
const STROKE_WIDTH = 8;
const RADIUS = (RING_SIZE - STROKE_WIDTH) / 2;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

function ProgressRing({ percentage }: { percentage: number }) {
  const offset = CIRCUMFERENCE - (percentage / 100) * CIRCUMFERENCE;

  return (
    <div className="relative flex items-center justify-center" style={{ width: RING_SIZE, height: RING_SIZE }}>
      <svg width={RING_SIZE} height={RING_SIZE} className="-rotate-90">
        <circle
          cx={RING_SIZE / 2}
          cy={RING_SIZE / 2}
          r={RADIUS}
          fill="none"
          stroke="hsl(var(--muted))"
          strokeWidth={STROKE_WIDTH}
        />
        <motion.circle
          cx={RING_SIZE / 2}
          cy={RING_SIZE / 2}
          r={RADIUS}
          fill="none"
          stroke={percentage >= 100 ? 'hsl(var(--success))' : 'hsl(var(--primary))'}
          strokeWidth={STROKE_WIDTH}
          strokeLinecap="round"
          strokeDasharray={CIRCUMFERENCE}
          initial={{ strokeDashoffset: CIRCUMFERENCE }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
        />
      </svg>
      <span className={cn(
        "absolute text-lg font-bold",
        percentage >= 100 ? "text-success" : "text-foreground"
      )}>
        {percentage}%
      </span>
    </div>
  );
}

export const DailyWellnessGoals = memo(function DailyWellnessGoals() {
  const { goals, percentage, completedCount, totalCount } = useDailyGoals();
  const navigate = useNavigate();
  const firstIncompleteIndex = goals.findIndex(g => !g.completed);
  const [reflectionOpen, setReflectionOpen] = useState(false);

  const handleGoalClick = (route: string) => {
    if (route === '#reflection-writer') {
      setReflectionOpen(true);
    } else if (route.startsWith('#')) {
      const el = document.getElementById(route.slice(1));
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
      }
    } else {
      navigate(route);
    }
  };

  return (
    <Card className="overflow-hidden">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <Target className="h-5 w-5 text-primary" />
          Today's Wellness Goals
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex items-center gap-5">
          <ProgressRing percentage={percentage} />
          <div className="flex-1 space-y-1.5">
            {goals.map((goal, index) => (
              <motion.div
                key={goal.id}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
              >
                {goal.completed ? (
                  <div className="flex items-center gap-2.5 py-1">
                    <CheckCircle2 className="h-4 w-4 text-success shrink-0" />
                    <span className="text-sm text-muted-foreground line-through flex-1">
                      {goal.icon} {goal.label}
                    </span>
                    <span className="text-xs text-muted-foreground">{goal.weight}%</span>
                  </div>
                ) : (
                  <button
                    onClick={() => handleGoalClick(goal.route)}
                    className={cn(
                      "flex items-center gap-2.5 py-1 w-full text-left rounded-md transition-colors hover:bg-accent/50 -mx-1 px-1 group",
                      index === firstIncompleteIndex && "animate-pulse"
                    )}
                  >
                    <span className="text-sm shrink-0">{goal.icon}</span>
                    <span className="text-sm text-foreground flex-1">{goal.label}</span>
                    <ArrowRight className="h-3.5 w-3.5 text-muted-foreground group-hover:text-primary transition-colors shrink-0" />
                  </button>
                )}
              </motion.div>
            ))}
          </div>
        </div>

        {percentage >= 100 && (
          <motion.p
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-sm text-success font-medium mt-3 text-center"
          >
            🎉 All goals completed today!
          </motion.p>
        )}
        {percentage === 0 && (
          <div className="mt-3 text-center space-y-2">
            <p className="text-xs text-muted-foreground">Tap any goal to get started</p>
            <Button size="sm" variant="outline" className="gap-1.5" onClick={() => navigate('/check-in')}>
              Start with a check-in <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </div>
        )}
        {percentage > 0 && percentage < 100 && (
          <p className="text-xs text-muted-foreground mt-3 text-center">
            {completedCount}/{totalCount} completed — tap a goal to continue
          </p>
        )}
      </CardContent>

      <ReflectionWriter open={reflectionOpen} onOpenChange={setReflectionOpen} />
    </Card>
  );
});
