import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ThumbsUp, Minus, ThumbsDown } from 'lucide-react';

interface ModuleFeedbackProps {
  onSubmit: (response: 'yes' | 'somewhat' | 'no') => void;
  onSkip: () => void;
}

export function ModuleFeedback({ onSubmit, onSkip }: ModuleFeedbackProps) {
  return (
    <Card className="animate-scale-in bg-accent/30 border-accent">
      <CardHeader className="text-center pb-2">
        <CardTitle className="text-base font-medium">Did this help today?</CardTitle>
        <p className="text-sm text-muted-foreground">Your honest response helps us support you better.</p>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex gap-2">
          <Button
            variant="outline"
            className="flex-1 h-auto py-3 flex flex-col items-center gap-1 hover:bg-success/10 hover:border-success/30"
            onClick={() => onSubmit('yes')}
          >
            <ThumbsUp className="h-5 w-5 text-success" />
            <span className="text-sm">Yes</span>
          </Button>
          
          <Button
            variant="outline"
            className="flex-1 h-auto py-3 flex flex-col items-center gap-1 hover:bg-amber-500/10 hover:border-amber-500/30"
            onClick={() => onSubmit('somewhat')}
          >
            <Minus className="h-5 w-5 text-amber-500" />
            <span className="text-sm">Somewhat</span>
          </Button>
          
          <Button
            variant="outline"
            className="flex-1 h-auto py-3 flex flex-col items-center gap-1 hover:bg-muted hover:border-muted-foreground/30"
            onClick={() => onSubmit('no')}
          >
            <ThumbsDown className="h-5 w-5 text-muted-foreground" />
            <span className="text-sm">No</span>
          </Button>
        </div>
        
        <Button
          variant="ghost"
          className="w-full text-sm text-muted-foreground"
          onClick={onSkip}
        >
          Skip for now
        </Button>
      </CardContent>
    </Card>
  );
}
