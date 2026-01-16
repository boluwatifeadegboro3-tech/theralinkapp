import { format } from 'date-fns';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

interface CheckIn {
  id: string;
  mood_int: number;
  stress_int: number;
  created_at: string;
  reflection_text?: string | null;
  feeling_tags?: string[] | null;
}

const MOOD_EMOJIS: Record<number, string> = {
  1: '😢', 2: '😞', 3: '😔', 4: '😐', 5: '🙂',
  6: '😊', 7: '😄', 8: '😁', 9: '🤩', 10: '🥳',
};

interface JournalEntryProps {
  checkIn: CheckIn;
}

export function JournalEntry({ checkIn }: JournalEntryProps) {
  const moodEmoji = MOOD_EMOJIS[checkIn.mood_int] || '🙂';
  const date = new Date(checkIn.created_at);

  const getMoodColor = (mood: number) => {
    if (mood >= 7) return 'text-success';
    if (mood >= 4) return 'text-warning';
    return 'text-destructive';
  };

  const getStressColor = (stress: number) => {
    if (stress <= 3) return 'text-success';
    if (stress <= 6) return 'text-warning';
    return 'text-destructive';
  };

  return (
    <Card className="overflow-hidden">
      <CardContent className="p-4">
        <div className="flex items-start gap-4">
          {/* Date & Emoji */}
          <div className="text-center min-w-[60px]">
            <div className="text-3xl mb-1">{moodEmoji}</div>
            <div className="text-xs text-muted-foreground">
              {format(date, 'MMM d')}
            </div>
            <div className="text-xs text-muted-foreground">
              {format(date, 'h:mm a')}
            </div>
          </div>

          {/* Content */}
          <div className="flex-1 min-w-0">
            {/* Stats */}
            <div className="flex items-center gap-4 mb-2">
              <div className="text-sm">
                <span className="text-muted-foreground">Mood: </span>
                <span className={`font-medium ${getMoodColor(checkIn.mood_int)}`}>
                  {checkIn.mood_int}/10
                </span>
              </div>
              <div className="text-sm">
                <span className="text-muted-foreground">Stress: </span>
                <span className={`font-medium ${getStressColor(checkIn.stress_int)}`}>
                  {checkIn.stress_int}/10
                </span>
              </div>
            </div>

            {/* Feeling Tags */}
            {checkIn.feeling_tags && checkIn.feeling_tags.length > 0 && (
              <div className="flex flex-wrap gap-1 mb-2">
                {checkIn.feeling_tags.map((tag) => (
                  <Badge key={tag} variant="secondary" className="text-xs">
                    {tag}
                  </Badge>
                ))}
              </div>
            )}

            {/* Reflection */}
            {checkIn.reflection_text && (
              <p className="text-sm text-foreground leading-relaxed">
                {checkIn.reflection_text}
              </p>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
