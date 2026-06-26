import { useState } from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, TrendingDown, Minus, Calendar } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { WeeklyOutcomeCheckin } from './WeeklyOutcomeCheckin';
import { useOutcomeTracking } from '@/hooks/useOutcomeTracking';
import { format, parseISO } from 'date-fns';

export function WeeklyCheckinPrompt() {
  const { hasCurrentWeekCheckin, checkins, getCurrentWeek } = useOutcomeTracking();
  const [isModalOpen, setIsModalOpen] = useState(false);

  const shouldShowPrompt = !hasCurrentWeekCheckin();
  const lastCheckin = checkins[0];

  if (!shouldShowPrompt) {
    return (
      <Card className="bg-green-500/5 border-green-500/20">
        <CardContent className="p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-green-500/10 flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-green-600" />
            </div>
            <div>
              <p className="font-medium text-sm text-green-700">Weekly check in complete!</p>
              <p className="text-xs text-muted-foreground">
                Keep tracking to see your progress over time.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <>
      <Card className="bg-gradient-to-br from-amber-500/5 to-orange-500/10 border-amber-500/20">
        <CardContent className="p-4">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-full bg-amber-500/10 flex items-center justify-center">
                <Calendar className="w-5 h-5 text-amber-600" />
              </div>
              <div>
                <p className="font-medium text-sm mb-1">Weekly Progress Check-in</p>
                <p className="text-xs text-muted-foreground mb-3">
                  Track real-world changes to see what's working.
                  {lastCheckin && (
                    <span className="block mt-1">
                      Last check in: {format(parseISO(lastCheckin.week_of), 'MMM d')}
                    </span>
                  )}
                </p>
                <Button size="sm" onClick={() => setIsModalOpen(true)}>
                  Complete Check-in
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <WeeklyOutcomeCheckin
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />
    </>
  );
}
