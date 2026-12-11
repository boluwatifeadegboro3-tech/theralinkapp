import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { haptics } from '@/utils/haptics';
import { SITUATION_ORDER, SITUATION_ICON, type SituationType } from './types';
import { useTranslation } from 'react-i18next';

interface SituationalPhaseProps {
  onSelect: (situation: SituationType, customDescription?: string) => void;
}

export function SituationalPhase({ onSelect }: SituationalPhaseProps) {
  const { t } = useTranslation('emergency');
  const [showCustomInput, setShowCustomInput] = useState(false);
  const [customText, setCustomText] = useState('');

  const SITUATIONS = SITUATION_ORDER.map((id) => ({
    id,
    Icon: SITUATION_ICON[id],
    label: t(`situations.${id}.label`),
  }));

  const handleSelect = (situation: SituationType) => {
    haptics.tap();
    if (situation === 'custom') {
      setShowCustomInput(true);
    } else {
      onSelect(situation);
    }
  };

  const handleCustomSubmit = () => {
    haptics.tap();
    onSelect('custom', customText.trim() || undefined);
  };

  return (
    <div className="flex flex-col px-6 py-8">
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="text-xl text-foreground font-light mb-2"
      >
        {t('situational.whatsHappening')}
      </motion.p>

      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2 }}
        className="text-sm text-muted-foreground mb-6"
      >
        {t('situational.helpsGuide')}
      </motion.p>

      <AnimatePresence mode="wait">
        {showCustomInput ? (
          <motion.div
            key="custom-input"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="flex flex-col gap-4 flex-1"
          >
            <Textarea
              value={customText}
              onChange={(e) => setCustomText(e.target.value)}
              placeholder={t('situational.describePlaceholder')}
              className="flex-1 min-h-[120px] resize-none text-sm"
              autoFocus
            />
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => setShowCustomInput(false)} className="flex-1">
                {t('situational.back')}
              </Button>
              <Button onClick={handleCustomSubmit} className="flex-1">
                {t('situational.continue')}
              </Button>
            </div>
          </motion.div>
        ) : (
          <div className="flex flex-col gap-2 overflow-y-auto flex-1">
            {SITUATIONS.map((situation, index) => (
              <motion.div
                key={situation.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.3 + index * 0.05 }}
              >
                <Button
                  variant="outline"
                  onClick={() => handleSelect(situation.id)}
                  className={`w-full justify-start text-left h-auto py-3 px-4 ${
                    situation.id === 'suicidal'
                      ? 'border-destructive/40 hover:bg-destructive/10 hover:border-destructive/60'
                      : situation.id === 'custom'
                      ? 'border-dashed border-primary/40 hover:bg-primary/5 hover:border-primary/60'
                      : ''
                  }`}
                >
                  <situation.Icon className="mr-3 h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
                  <div className="flex flex-col items-start">
                    <span className="text-sm">{situation.label}</span>
                    {situation.id === 'custom' && (
                      <span className="text-xs text-muted-foreground">{t('situational.describeOwn')}</span>
                    )}
                  </div>
                </Button>
              </motion.div>
            ))}
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
