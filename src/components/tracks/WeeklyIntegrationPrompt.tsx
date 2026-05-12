import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Calendar, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';

interface WeeklyIntegrationPromptProps {
  onSubmit: (source: 'track_action' | 'peer_circle' | 'outside_app', note?: string) => void;
  onDismiss: () => void;
}

export function WeeklyIntegrationPrompt({ onSubmit, onDismiss }: WeeklyIntegrationPromptProps) {
  const { t } = useTranslation('tracks');
  const [selected, setSelected] = useState<'track_action' | 'peer_circle' | 'outside_app' | null>(null);
  const [note, setNote] = useState('');

  const handleSubmit = () => {
    if (selected) {
      onSubmit(selected, note.trim() || undefined);
    }
  };

  return (
    <Card className="animate-scale-in border-primary/20">
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-2">
            <Calendar className="h-5 w-5 text-primary" />
            <CardTitle className="text-base font-medium">Weekly reflection</CardTitle>
          </div>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8"
            onClick={() => {
              try { localStorage.setItem('weekly_reflection_dismissed', '1'); } catch {}
              onDismiss();
            }}
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
        <p className="text-sm text-muted-foreground">
          What helped even a little this week?
        </p>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Button
            variant={selected === 'track_action' ? 'default' : 'outline'}
            className="w-full justify-start"
            onClick={() => setSelected('track_action')}
          >
            A track action
          </Button>
          <Button
            variant={selected === 'peer_circle' ? 'default' : 'outline'}
            className="w-full justify-start"
            onClick={() => setSelected('peer_circle')}
          >
            A peer circle
          </Button>
          <Button
            variant={selected === 'outside_app' ? 'default' : 'outline'}
            className="w-full justify-start"
            onClick={() => setSelected('outside_app')}
          >
            Something outside the app
          </Button>
        </div>

        {selected && (
          <div className="space-y-2 animate-fade-in">
            <Textarea
              placeholder="Want to add a note? (optional)"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="min-h-[60px] resize-none"
            />
            <Button className="w-full" onClick={handleSubmit}>
              Save reflection
            </Button>
          </div>
        )}

        <p className="text-xs text-muted-foreground text-center">
          This stays private. No sharing required.
        </p>
      </CardContent>
    </Card>
  );
}
