import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import {
  Brain,
  Briefcase,
  CloudRain,
  Feather,
  Flame,
  HeartCrack,
  HeartPulse,
  LifeBuoy,
  Moon,
  PenLine,
  Wallet,
  Wind,
  type LucideIcon,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { haptics } from '@/utils/haptics';
import { SITUATION_ORDER, type SituationType } from './types';

interface SituationalPhaseProps {
  onSelect: (situation: SituationType, customDescription?: string) => void;
}

/**
 * Icons instead of emoji. A face per situation read as flippant at the worst
 * moment of someone's day, and emoji render differently on every device.
 */
const SITUATION_ICONS: Record<SituationType, LucideIcon> = {
  panic: Wind,
  relationship: HeartCrack,
  work: Briefcase,
  overthinking: Brain,
  shame: CloudRain,
  anger: Flame,
  loneliness: Moon,
  grief: Feather,
  health: HeartPulse,
  financial: Wallet,
  suicidal: LifeBuoy,
  custom: PenLine,
};

export function SituationalPhase({ onSelect }: SituationalPhaseProps) {
  const { t } = useTranslation('emergency');
  const [showCustomInput, setShowCustomInput] = useState(false);
  const [customText, setCustomText] = useState('');

  // The self-harm answer is pulled out of the list and kept permanently in
  // view at the top: it must never depend on scrolling, and it goes straight
  // to human help with nothing in between.
  const SITUATIONS = SITUATION_ORDER.filter((id) => id !== 'suicidal').map((id) => ({
    id,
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
        className="text-sm text-muted-foreground mb-5"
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
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 }}
            >
              <Button
                variant="outline"
                onClick={() => handleSelect('suicidal')}
                className="w-full justify-start text-left h-auto py-3 px-4 border-destructive/40 bg-destructive/5 hover:bg-destructive/10 hover:border-destructive/60"
              >
                <LifeBuoy className="mr-3 h-4 w-4 shrink-0 text-destructive" aria-hidden="true" />
                <span className="text-sm text-destructive">
                  {t('situations.suicidal.label', 'I might hurt myself')}
                </span>
              </Button>
            </motion.div>

            {SITUATIONS.map((situation, index) => {
              const Icon = SITUATION_ICONS[situation.id];
              return (
                <motion.div
                  key={situation.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.25 + index * 0.04 }}
                >
                  <Button
                    variant="outline"
                    onClick={() => handleSelect(situation.id)}
                    className={`w-full justify-start text-left h-auto py-3 px-4 ${
                      situation.id === 'custom'
                        ? 'border-dashed border-primary/40 hover:bg-primary/5 hover:border-primary/60'
                        : ''
                    }`}
                  >
                    <Icon className="mr-3 h-4 w-4 shrink-0 text-sage" aria-hidden="true" />
                    <span className="flex flex-col items-start">
                      <span className="text-sm">{situation.label}</span>
                      {situation.id === 'custom' && (
                        <span className="text-xs text-muted-foreground">
                          {t('situational.describeOwn')}
                        </span>
                      )}
                    </span>
                  </Button>
                </motion.div>
              );
            })}
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
