import { keepPhoneOrder } from '@/lib/phoneDirection';
import { useSay } from '@/i18n/plain';
import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Phone, ExternalLink, Heart } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { haptics } from '@/utils/haptics';
import { Link } from 'react-router-dom';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/integrations/supabase/client';
import { useCrisisCountry } from '@/hooks/useCrisisCountry';
import { telHref, urgentLines, type CrisisRow } from '@/lib/crisisDirectory';

interface CrisisEscalationProps {
  onContinue: () => void;
}

export function CrisisEscalation({ onContinue }: CrisisEscalationProps) {
  const say = useSay();
  const { t } = useTranslation('emergency');
  const { profile } = useAuth();
  const { country: chosenCountry } = useCrisisCountry();
  const country = chosenCountry ?? profile?.country ?? null;
  // Numbers show straight away from what is built in; stored helplines for this
  // person's country join them once loaded. A failed request changes nothing.
  const [rows, setRows] = useState<CrisisRow[]>([]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const { data } = await supabase
        .from('resources')
        .select('id, country, title, description, phone, url, is_global')
        .returns<CrisisRow[]>();
      if (!cancelled && data) setRows(data);
    })();
    return () => { cancelled = true; };
  }, []);

  const resources = urgentLines(rows, country);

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
        {t('crisisEscalation.message', "What you're feeling matters. Please talk to someone who can help, right now.")}
      </motion.p>

      <div className="flex flex-col gap-3 mb-6">
        {resources.map((resource, i) => (
          <motion.a
            key={resource.id}
            href={telHref(resource.phone)}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 + i * 0.1 }}
            className="flex items-center gap-4 p-4 rounded-lg border border-border bg-card hover:bg-accent/50 transition-colors"
            onClick={() => haptics.tap()}
          >
            <Phone className="h-5 w-5 text-primary shrink-0" />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-foreground">{say(resource.title)}</p>
              {resource.description && <p className="text-xs text-muted-foreground">{say(resource.description)}</p>}
            </div>
            <span className="text-sm font-medium text-primary shrink-0">{keepPhoneOrder(resource.phone)}</span>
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
