import { useMemo } from 'react';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay, subMonths, addMonths } from 'date-fns';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useState } from 'react';

interface CheckIn {
  id: string;
  mood_int: number;
  stress_int: number;
  created_at: string;
  reflection_text?: string | null;
  feeling_tags?: string[] | null;
}

interface MoodCalendarProps {
  checkIns: CheckIn[];
}

const getMoodColor = (mood: number): string => {
  if (mood >= 8) return 'bg-success';
  if (mood >= 6) return 'bg-success/60';
  if (mood >= 4) return 'bg-warning';
  if (mood >= 2) return 'bg-destructive/60';
  return 'bg-destructive';
};

export function MoodCalendar({ checkIns }: MoodCalendarProps) {
  const [currentMonth, setCurrentMonth] = useState(new Date());

  const calendarDays = useMemo(() => {
    const start = startOfMonth(currentMonth);
    const end = endOfMonth(currentMonth);
    return eachDayOfInterval({ start, end });
  }, [currentMonth]);

  const checkInMap = useMemo(() => {
    const map = new Map<string, CheckIn>();
    checkIns.forEach((c) => {
      const dateKey = format(new Date(c.created_at), 'yyyy-MM-dd');
      // Keep the latest check in for each day
      if (!map.has(dateKey) || new Date(c.created_at) > new Date(map.get(dateKey)!.created_at)) {
        map.set(dateKey, c);
      }
    });
    return map;
  }, [checkIns]);

  const dayLabels = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const startDayOffset = startOfMonth(currentMonth).getDay();

  return (
    <Card>
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg">Mood Calendar</CardTitle>
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <span className="text-sm font-medium min-w-[120px] text-center">
              {format(currentMonth, 'MMMM yyyy')}
            </span>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}
              disabled={isSameDay(startOfMonth(currentMonth), startOfMonth(new Date()))}
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {/* Day labels */}
        <div className="grid grid-cols-7 gap-1 mb-2">
          {dayLabels.map((day) => (
            <div key={day} className="text-center text-xs text-muted-foreground py-1">
              {day}
            </div>
          ))}
        </div>

        {/* Calendar grid */}
        <div className="grid grid-cols-7 gap-1">
          {/* Empty cells for offset */}
          {Array.from({ length: startDayOffset }).map((_, i) => (
            <div key={`empty-${i}`} className="aspect-square" />
          ))}

          {/* Days */}
          {calendarDays.map((day) => {
            const dateKey = format(day, 'yyyy-MM-dd');
            const checkIn = checkInMap.get(dateKey);
            const isToday = isSameDay(day, new Date());

            return (
              <div
                key={dateKey}
                className={`aspect-square rounded-md flex items-center justify-center relative ${
                  isToday ? 'ring-2 ring-primary ring-offset-1' : ''
                }`}
              >
                {checkIn ? (
                  <div
                    className={`w-full h-full rounded-md ${getMoodColor(checkIn.mood_int)} flex items-center justify-center`}
                    title={`Mood: ${checkIn.mood_int}/10`}
                  >
                    <span className="text-xs font-medium text-white">{format(day, 'd')}</span>
                  </div>
                ) : (
                  <span className="text-xs text-muted-foreground">{format(day, 'd')}</span>
                )}
              </div>
            );
          })}
        </div>

        {/* Legend */}
        <div className="flex items-center justify-center gap-4 mt-4 text-xs text-muted-foreground">
          <div className="flex items-center gap-1">
            <div className="w-3 h-3 rounded bg-destructive" />
            <span>Low</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-3 h-3 rounded bg-warning" />
            <span>Neutral</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-3 h-3 rounded bg-success" />
            <span>Good</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
