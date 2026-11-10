import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { motion, useReducedMotion } from 'framer-motion';
import { X, BookOpen, Users, Wrench, MessageCircle, Target, ClipboardList, NotebookPen } from 'lucide-react';
import { TheralinkMark } from '@/components/TheralinkMark';
import { Button } from '@/components/ui/button';
import { useUndiscoveredFeatures, type DiscoverableFeatureKey } from '@/hooks/useUndiscoveredFeatures';
import { riseIn } from '@/lib/motion';

const SAGE = 'hsl(var(--sage))';
const STORAGE_KEY = 'theralink:feature_nudge';
const COOLDOWN_MS = 5 * 24 * 60 * 60 * 1000; // 5 days between nudges

const CATALOG: Record<DiscoverableFeatureKey, { icon: typeof BookOpen; route: string }> = {
  library: { icon: BookOpen, route: '/library' },
  circles: { icon: Users, route: '/circles' },
  toolkit: { icon: Wrench, route: '/tools' },
  thera: { icon: MessageCircle, route: '/thera' },
  wellbeing_goal: { icon: Target, route: '/focus/new' },
  assessments: { icon: ClipboardList, route: '/assessment' },
  journal: { icon: NotebookPen, route: '/journal/new' },
};

function readLastShown(): number {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw).lastShownAt ?? 0) : 0;
  } catch {
    return 0;
  }
}

function writeLastShown() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ lastShownAt: Date.now() }));
  } catch {
    /* private browsing or storage blocked — fine to skip */
  }
}

/**
 * "Something new to try" — the dashboard previously looked identical on
 * day 2 and day 200, with nothing resurfacing features a user hasn't tried.
 * Picks one genuinely-unused feature (checked against real usage tables,
 * not a separate "seen" flag) and rotates daily among candidates, showing
 * at most once every 5 days so it nudges without nagging.
 */
export function FeatureDiscoveryCard() {
  const { t } = useTranslation('dashboard');
  const navigate = useNavigate();
  const undiscovered = useUndiscoveredFeatures();
  const reduceMotion = useReducedMotion();
  const [dismissed, setDismissed] = useState(false);

  const pick = useMemo(() => {
    if (!undiscovered || undiscovered.length === 0) return null;
    /* eslint-disable react-hooks/purity -- reads wall-clock time for a cooldown gate and a "feature of the day" index; a millisecond of drift across a concurrent double-render never changes the cooldown outcome or the day bucket */
    if (Date.now() - readLastShown() < COOLDOWN_MS) return null;
    const dayIndex = Math.floor(Date.now() / (24 * 60 * 60 * 1000));
    /* eslint-enable react-hooks/purity */
    return undiscovered[dayIndex % undiscovered.length];
  }, [undiscovered]);

  if (!pick || dismissed) return null;

  const { icon: Icon, route } = CATALOG[pick];

  const handleDismiss = () => {
    writeLastShown();
    setDismissed(true);
  };

  const handleExplore = () => {
    writeLastShown();
    navigate(route);
  };

  return (
    <motion.section
      initial={reduceMotion ? false : riseIn.initial}
      animate={riseIn.animate}
      transition={riseIn.transition}
      className="rounded-2xl p-5 text-foreground"
      style={{
        borderLeft: `3px solid ${SAGE}`,
        border: '1px solid hsl(var(--sage) / 0.14)',
        borderLeftColor: SAGE,
        boxShadow: '0 1px 2px rgba(26,23,20,0.03), 0 6px 20px -12px hsl(var(--sage) / 0.20)',
      }}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10">
            <Icon className="h-5 w-5 text-primary" />
          </span>
          <div className="min-w-0">
            <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-primary">
              <TheralinkMark className="h-9 w-9 shrink-0" /> {t('featureDiscoveryCard.eyebrow')}
            </p>
            <p className="font-display mt-1 text-lg font-light leading-tight text-foreground">
              {t(`featureDiscoveryCard.features.${pick}.title`)}
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              {t(`featureDiscoveryCard.features.${pick}.description`)}
            </p>
          </div>
        </div>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="h-7 w-7 shrink-0 text-muted-foreground"
          onClick={handleDismiss}
          aria-label={t('featureDiscoveryCard.dismiss')}
        >
          <X className="h-4 w-4" />
        </Button>
      </div>
      <Button size="sm" className="mt-3" onClick={handleExplore}>
        {t(`featureDiscoveryCard.features.${pick}.cta`)}
      </Button>
    </motion.section>
  );
}
