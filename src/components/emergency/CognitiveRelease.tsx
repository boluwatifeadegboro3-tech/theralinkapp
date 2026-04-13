import { useState } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { haptics } from '@/utils/haptics';
import { useTranslation } from 'react-i18next';

interface CognitiveReleaseProps {
  onSubmit: (text: string) => void;
  onSkip: () => void;
}

const MAX_CHARS = 100;

export function CognitiveRelease({ onSubmit, onSkip }: CognitiveReleaseProps) {
  const { t } = useTranslation('emergency');
  const [text, setText] = useState('');

  const handleSubmit = () => {
    if (text.trim()) {
      haptics.tap();
      onSubmit(text.trim());
    }
  };

  const handleSkip = () => {
    haptics.tap();
    onSkip();
  };

  const charsRemaining = MAX_CHARS - text.length;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col items-center justify-center min-h-[400px] px-6"
    >
      <div className="text-center mb-8">
        <h2 className="text-xl font-medium text-foreground mb-2">
          {t('cognitive.stuckOn')}
        </h2>
        <p className="text-sm text-muted-foreground">
          {t('cognitive.oneSentence')}
        </p>
      </div>

      <div className="w-full max-w-md mb-6">
        <Textarea
          value={text}
          onChange={(e) => setText(e.target.value.slice(0, MAX_CHARS))}
          placeholder={t('cognitive.placeholder')}
          className="min-h-[100px] resize-none text-base"
          autoFocus
        />
        <div className="flex justify-end mt-2">
          <span className={`text-xs ${charsRemaining < 20 ? 'text-destructive' : 'text-muted-foreground'}`}>
            {t('cognitive.charsLeft', { count: charsRemaining })}
          </span>
        </div>
      </div>

      <div className="flex flex-col gap-3 w-full max-w-md">
        <Button onClick={handleSubmit} disabled={!text.trim()} className="w-full min-h-[56px]" size="lg">
          {t('cognitive.shareWithAI')}
        </Button>
        <Button variant="ghost" onClick={handleSkip} className="w-full text-muted-foreground hover:text-foreground">
          {t('cognitive.skipStep')}
        </Button>
      </div>

      <p className="text-xs text-muted-foreground text-center mt-6 max-w-xs">
        {t('cognitive.justForYou')}
      </p>
    </motion.div>
  );
}
