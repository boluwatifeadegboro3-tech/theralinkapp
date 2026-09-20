import { motion } from 'framer-motion';
import { Phone, MessageSquare, ExternalLink, Heart } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { haptics } from '@/utils/haptics';
import { Link } from 'react-router-dom';

interface CrisisEscalationProps {
  onContinue: () => void;
}

const CRISIS_RESOURCES = [
  {
    key: 'samaritans',
    name: 'Samaritans',
    description: 'Free, 24/7, confidential',
    action: 'tel:116123',
    display: '116 123',
    icon: Phone,
  },
  {
    key: 'crisisTextLine',
    name: 'Crisis Text Line',
    description: 'Text support, 24/7',
    action: 'sms:85258?body=SHOUT',
    display: 'Text SHOUT to 85258',
    icon: MessageSquare,
  },
  {
    key: 'emergencyServices',
    name: 'Emergency Services',
    description: 'Immediate danger',
    action: 'tel:999',
    display: '999',
    icon: Phone,
  },
];

export function CrisisEscalation({ onContinue }: CrisisEscalationProps) {
  const { t } = useTranslation('emergency');

  return (
    <div className="flex flex-col px-6 py-8">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="flex items-center gap-2 mb-2"
      >
        <Heart className="h-5 w-5 text-primary fill-primary/20" />
        <h2 className="text-xl text-foreground font-light">{t('crisisEscalation.notAlone', "You're not alone")}</h2>
      </motion.div>

      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2 }}
        className="text-sm text-muted-foreground mb-6"
      >
        {t('crisisEscalation.message', "What you're feeling matters. Please talk to someone who can help. right now.")}
      </motion.p>

      <div className="flex flex-col gap-3 mb-6">
        {CRISIS_RESOURCES.map((resource, i) => (
          <motion.a
            key={resource.name}
            href={resource.action}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 + i * 0.1 }}
            className="flex items-center gap-4 p-4 rounded-lg border border-border bg-card hover:bg-accent/50 transition-colors"
            onClick={() => haptics.tap()}
          >
            <resource.icon className="h-5 w-5 text-primary shrink-0" />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-foreground">{t(`crisisEscalation.resources.${resource.key}.name`, resource.name)}</p>
              <p className="text-xs text-muted-foreground">{t(`crisisEscalation.resources.${resource.key}.description`, resource.description)}</p>
            </div>
            <span className="text-sm font-medium text-primary shrink-0">{t(`crisisEscalation.resources.${resource.key}.display`, resource.display)}</span>
          </motion.a>
        ))}
      </div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.7 }}
      >
        <Link to="/get-help" className="flex items-center gap-2 text-sm text-primary hover:underline mb-6">
          <ExternalLink className="h-3.5 w-3.5" />
          {t('crisisEscalation.viewAllResources', 'View all crisis resources')}
        </Link>
      </motion.div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1 }}
        className="mt-auto"
      >
        <Button variant="ghost" onClick={onContinue} className="w-full text-muted-foreground">
          {t('crisisEscalation.continueWithTools', 'Continue with support tools')}
        </Button>
      </motion.div>
    </div>
  );
}
