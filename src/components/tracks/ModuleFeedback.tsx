import { useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ThumbsUp, Minus, ThumbsDown } from 'lucide-react';
import { useTranslation } from 'react-i18next';

interface ModuleFeedbackProps {
  onSubmit: (response: 'yes' | 'somewhat' | 'no') => void | Promise<void>;
  onSkip: () => void;
}

export function ModuleFeedback({ onSubmit, onSkip }: ModuleFeedbackProps) {
  const { t } = useTranslation('tracks');
  const submitting = useRef(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState(false);
  const submit = async (response: 'yes' | 'somewhat' | 'no') => {
    if (submitting.current) return;
    submitting.current = true;
    setSaving(true);
    setSaveError(false);
    try {
      await onSubmit(response);
    } catch {
      setSaveError(true);
    } finally {
      submitting.current = false;
      setSaving(false);
    }
  };
  return (
    <Card className="animate-scale-in bg-accent/30 border-accent">
      <CardHeader className="text-center pb-2">
        <CardTitle className="text-base font-medium">{t('moduleFeedback.question')}</CardTitle>
        <p className="text-sm text-muted-foreground">{t('moduleFeedback.subtitle')}</p>
      </CardHeader>
      <CardContent className="space-y-3" aria-busy={saving}>
        {saveError && <p role="alert" className="text-sm text-destructive">{t('page.saveFeedbackError')}</p>}
        <div className="flex gap-2">
          <Button
            variant="outline"
            className="flex-1 h-auto py-3 flex flex-col items-center gap-1 hover:bg-success/10 hover:border-success/30"
            onClick={() => void submit('yes')}
            disabled={saving}
          >
            <ThumbsUp className="h-5 w-5 text-success" />
            <span className="text-sm">{t('moduleFeedback.yes')}</span>
          </Button>
          
          <Button
            variant="outline"
            className="flex-1 h-auto py-3 flex flex-col items-center gap-1 hover:bg-amber-500/10 hover:border-amber-500/30"
            onClick={() => void submit('somewhat')}
            disabled={saving}
          >
            <Minus className="h-5 w-5 text-amber-500" />
            <span className="text-sm">{t('moduleFeedback.somewhat')}</span>
          </Button>
          
          <Button
            variant="outline"
            className="flex-1 h-auto py-3 flex flex-col items-center gap-1 hover:bg-muted hover:border-muted-foreground/30"
            onClick={() => void submit('no')}
            disabled={saving}
          >
            <ThumbsDown className="h-5 w-5 text-muted-foreground" />
            <span className="text-sm">{t('moduleFeedback.no')}</span>
          </Button>
        </div>
        
        <Button
          variant="ghost"
          className="w-full text-sm text-muted-foreground"
          onClick={onSkip}
          disabled={saving}
        >
          {t('moduleFeedback.skip')}
        </Button>
      </CardContent>
    </Card>
  );
}
