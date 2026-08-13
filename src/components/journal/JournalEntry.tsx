import { useState } from 'react';
import { format } from 'date-fns';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { EntryDetailDialog, type JournalEntryRow } from './EntryDetailDialog';
import { cleanAiText } from '@/lib/text/cleanAiText';

const MOOD_EMOJIS: Record<number, string> = {
  1: '😢', 2: '😞', 3: '😔', 4: '😐', 5: '🙂',
  6: '😊', 7: '😄', 8: '😁', 9: '🤩', 10: '🥳',
};

interface JournalEntryProps {
  checkIn: JournalEntryRow;
}

export function JournalEntry({ checkIn }: JournalEntryProps) {
  const [open, setOpen] = useState(false);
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
    <>
      <Card
        role="button"
        tabIndex={0}
        onClick={() => setOpen(true)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            setOpen(true);
          }
        }}
        className="overflow-hidden cursor-pointer transition-colors hover:border-primary/40 focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
      >
        <CardContent className="p-4">
          <div className="flex items-start gap-4">
            <div className="text-center min-w-[60px]">
              <div className="text-3xl mb-1">{moodEmoji}</div>
              <div className="text-xs text-muted-foreground">{format(date, 'MMM d')}</div>
              <div className="text-xs text-muted-foreground">{format(date, 'h:mm a')}</div>
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-4 mb-2">
                <div className="text-sm">
                  <span className="text-muted-foreground">Mood: </span>
                  <span className={`font-medium ${getMoodColor(checkIn.mood_int)}`}>
                    {checkIn.mood_int}/10
                  </span>
                </div>
                {typeof checkIn.stress_int === 'number' && (
                  <div className="text-sm">
                    <span className="text-muted-foreground">Stress: </span>
                    <span className={`font-medium ${getStressColor(checkIn.stress_int)}`}>
                      {checkIn.stress_int}/10
                    </span>
                  </div>
                )}
              </div>

              {checkIn.feeling_tags && checkIn.feeling_tags.length > 0 && (
                <div className="flex flex-wrap gap-1 mb-2">
                  {checkIn.feeling_tags.map((tag) => (
                    <Badge key={tag} variant="secondary" className="text-xs">{tag}</Badge>
                  ))}
                </div>
              )}

              {checkIn.reflection_text && (
                <p className="text-sm text-foreground leading-relaxed line-clamp-3">
                  {cleanAiText(checkIn.reflection_text)}
                </p>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      <EntryDetailDialog entry={checkIn} open={open} onOpenChange={setOpen} />
    </>
  );
}
