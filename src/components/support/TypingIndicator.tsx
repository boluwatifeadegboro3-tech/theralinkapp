import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import theralinkLogo from '@/assets/theralink-logo.webp';

export function TypingIndicator() {
  const { t } = useTranslation('communication');
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="py-4 px-4"
    >
      <div className="flex gap-3 max-w-2xl mx-auto">
        {/* Avatar. matches ChatMessage */}
        <div className="flex-shrink-0 w-7 h-7 rounded-full bg-gradient-to-br from-primary/20 to-accent/20 border border-primary/20 flex items-center justify-center mt-0.5">
          <img src={theralinkLogo} alt={t('typingIndicator.avatarAlt')} width={16} height={16} decoding="async" loading="lazy" className="w-4 h-4 object-contain" />
        </div>

        {/* Thinking indicator */}
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-sm font-semibold text-foreground">Theralink</span>
          </div>
          <div className="flex items-center gap-1.5">
            {[0, 0.2, 0.4].map((delay, i) => (
              <motion.span
                key={i}
                animate={{ opacity: [0.4, 1, 0.4] }}
                transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut", delay }}
                className="w-2 h-2 rounded-full bg-muted-foreground"
              />
            ))}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
