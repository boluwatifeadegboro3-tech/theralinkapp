import { useTranslation } from 'react-i18next';
import type { TFunction } from 'i18next';
import { motion, useReducedMotion } from 'framer-motion';
import { riseIn } from '@/lib/motion';

interface HeroGreetingProps {
  nickname: string | null;
}

/** Home opens with one short line: the greeting and the person's name. */
function greetingFor(t: TFunction): string {
  const h = new Date().getHours();
  if (h < 12) return t('heroGreeting.goodMorning');
  if (h < 17) return t('heroGreeting.goodAfternoon');
  return t('heroGreeting.goodEvening');
}

export function HeroGreeting({ nickname }: HeroGreetingProps) {
  const { t } = useTranslation('dashboard');
  const reduceMotion = useReducedMotion();

  return (
    <motion.section
      initial={reduceMotion ? false : riseIn.initial}
      animate={riseIn.animate}
      transition={riseIn.transition}
      className="w-full px-1 pt-3 pb-1 md:pt-6"
    >
      <div className="flex flex-col gap-3">
        <div className="min-w-0">
          <h1 className="break-words font-display text-3xl leading-tight tracking-normal text-foreground">
            <span className="sr-only">{t('heroGreeting.srDashboard')}</span>
            {greetingFor(t)}{nickname ? <>, <span className="text-forest">{nickname}</span></> : null}
          </h1>

        </div>
      </div>

    </motion.section>
  );
}
