import { useState } from 'react';
import { useActivePulsePrompt } from '@/hooks/useActivePulsePrompt';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Sparkles, X } from 'lucide-react';
import { toast } from '@/hooks/use-toast';

// Ambient "Thera Pulse" micro check-in card. Renders only when there's an
// active un-answered prompt. Answering saves a scale rating; dismissing hides
// it without penalty.
export default function TheraPulseCard() {
  const { prompt, refresh } = useActivePulsePrompt();
  const [saving, setSaving] = useState(false);
  if (!prompt) return null;

  const scale = Array.from({ length: prompt.scale_max - prompt.scale_min + 1 }, (_, i) => prompt.scale_min + i);

  const answer = async (value: number) => {
    setSaving(true);
    const { error } = await supabase
      .from('pulse_prompts')
      .update({ answer_scale: value, answered_at: new Date().toISOString() })
      .eq('id', prompt.id);
    setSaving(false);
    if (error) {
      toast({ title: 'Could not save', description: error.message, variant: 'destructive' });
      return;
    }
    toast({ title: 'Thanks — noted.', description: 'Your reflection is added to today\'s picture.' });
    refresh();
  };

  const dismiss = async () => {
    await supabase.from('pulse_prompts').update({ dismissed_at: new Date().toISOString() }).eq('id', prompt.id);
    refresh();
  };

  return (
    <Card className="border-primary/30 bg-primary/[0.03]">
      <CardContent className="p-4 sm:p-5 space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2 text-xs font-medium text-primary">
            <Sparkles className="h-3.5 w-3.5" />
            Thera Pulse
          </div>
          <button
            type="button"
            aria-label="Dismiss pulse"
            onClick={dismiss}
            className="text-muted-foreground hover:text-foreground"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <p className="text-sm sm:text-base text-foreground leading-snug">{prompt.prompt_text}</p>
        <div className="flex flex-wrap items-center gap-2">
          {scale.map((n) => (
            <Button
              key={n}
              size="sm"
              variant="outline"
              disabled={saving}
              onClick={() => answer(n)}
              className="h-9 w-9 rounded-full p-0"
            >
              {n}
            </Button>
          ))}
        </div>
        {(prompt.scale_low_label || prompt.scale_high_label) && (
          <div className="flex justify-between text-[11px] text-muted-foreground">
            <span>{prompt.scale_low_label}</span>
            <span>{prompt.scale_high_label}</span>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
