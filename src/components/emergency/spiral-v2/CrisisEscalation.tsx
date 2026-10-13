import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Phone, ExternalLink, Heart } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { haptics } from '@/utils/haptics';
import { Link } from 'react-router-dom';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/integrations/supabase/client';

interface CrisisEscalationProps {
  onContinue: () => void;
}

interface CrisisResource {
  id: string;
  title: string;
  description: string | null;
  phone: string | null;
}

/** 112 works across the EU and many other countries, so it's a reasonable
 * single fallback when there's no country match and no global resource yet
 * — never a substitute for the real per-country numbers below. */
const FALLBACK_RESOURCE: CrisisResource = { id: 'fallback-112', title: '112', description: null, phone: '112' };

export function CrisisEscalation({ onContinue }: CrisisEscalationProps) {
  const { t } = useTranslation('emergency');
  const { profile } = useAuth();
  // Previously a hardcoded UK-only list (Samaritans 116123, 999) shown to
  // every person regardless of where they actually are — same `resources`
  // table and country match GetHelp.tsx already uses, so a crisis reached
  // mid-spiral shows numbers that actually work for this person instead of
  // ones that may not connect at all outside the UK.
  const [resources, setResources] = useState<CrisisResource[]>([]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const country = profile?.country ?? null;
      const { data } = await supabase
        .from('resources')
        .select('id, country, title, description, phone, is_global')
        .order('is_global', { ascending: false })
        .returns<{ id: string; country: string | null; title: string; description: string | null; phone: string | null; is_global: boolean }[]>();
      if (cancelled || !data) return;
      const withPhone = data.filter((r) => r.phone);
      const local = country ? withPhone.filter((r) => r.country === country) : [];
      const global = withPhone.filter((r) => r.is_global);
      const picked = [...local, ...global].slice(0, 3);
      setResources(picked.length ? picked : [FALLBACK_RESOURCE]);
    })();
    return () => { cancelled = true; };
  }, [profile?.country]);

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
        {resources.map((resource, i) => (
          <motion.a
            key={resource.id}
            href={`tel:${(resource.phone ?? '').replace(/\D/g, '')}`}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 + i * 0.1 }}
            className="flex items-center gap-4 p-4 rounded-lg border border-border bg-card hover:bg-accent/50 transition-colors"
            onClick={() => haptics.tap()}
          >
            <Phone className="h-5 w-5 text-primary shrink-0" />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-foreground">{resource.title}</p>
              {resource.description && <p className="text-xs text-muted-foreground">{resource.description}</p>}
            </div>
            <span className="text-sm font-medium text-primary shrink-0">{resource.phone}</span>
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
