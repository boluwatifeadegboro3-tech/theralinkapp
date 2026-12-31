import { PausableLink as Link } from '@/components/layout/PausableLink';
import { useTranslation } from 'react-i18next';
import { motion, useReducedMotion } from 'framer-motion';
import { Stethoscope, Wind, Wrench, Layers, Users, ClipboardCheck, History, Moon, Snowflake, NotebookPen } from 'lucide-react';
import { riseIn } from '@/lib/motion';

// Dashboard-specific shortcuts, plus a couple of destinations that have no
// other one-tap path on mobile today. `thera` and `find-therapist` tiles were
// removed from here: they duplicated ClientSidebar's "Quick access" exactly
// (same destinations — `/thera` and `/support-chat` render the same
// SupportChat page, and `/therapists` and the sidebar's `/find-support` both
// render the same therapist-discovery experience), and both remain reachable
// elsewhere on mobile (Thera via the mobile bottom nav; find-therapist via
// Profile's own link). `toolkit` and `library` duplicate the sidebar too, but
// unlike thera/find-therapist, ClientSidebar is desktop-only (lg and up) and
// neither has any other mobile-reachable entry point today, so they stay
// here rather than becoming unreachable on phones. `journal` and `circles`
// stay for different reasons: journal starts a dashboard-native quick entry,
// and circles has no one-tap sidebar equivalent at all.
const TILES = [
  {
    id: 'find-therapist',
    icon: Stethoscope,
    to: '/find-support',
  },
  {
    id: 'check-in',
    icon: ClipboardCheck,
    to: '/check-in',
  },
  {
    id: 'check-in-history',
    icon: History,
    to: '/history?tab=checkins',
  },
  {
    id: 'journal',
    icon: NotebookPen,
    to: '/journal/new',
  },
  {
    id: 'evening-ritual',
    icon: Moon,
    to: '/moments/cant-sleep',
  },
  {
    id: 'regulate',
    icon: Wind,
    to: '/emergency-calm',
  },
  {
    id: 'cold-reset',
    icon: Snowflake,
    to: '/tools/cold-reset',
  },
  {
    id: 'toolkit',
    icon: Wrench,
    to: '/toolkit',
  },
  {
    id: 'circles',
    icon: Users,
    to: '/circles',
  },
  {
    id: 'library',
    icon: Layers,
    to: '/library',
  },
];

interface BetweenSessionGridProps {
  limit?: number;
  hideHeader?: boolean;
}

export function BetweenSessionGrid({ limit, hideHeader = false }: BetweenSessionGridProps = {}) {
  const { t } = useTranslation('dashboard');
  const reduceMotion = useReducedMotion();
  const visible = typeof limit === 'number' ? TILES.slice(0, limit) : TILES;
  return (
    <motion.section
      initial={reduceMotion ? false : riseIn.initial}
      animate={riseIn.animate}
      transition={riseIn.transition}
      id="everyday-support" data-tour="between-session-grid" style={{ scrollMarginTop: '80px' }}>
      {!hideHeader && <p className="eyebrow mb-4">{t('betweenSessionGrid.eyebrow')}</p>}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
        {visible.map((t2) => {
          const Icon = t2.icon;
          return (
            <Link
              key={t2.id}
              to={t2.to}
              data-tour={
                t2.id === 'toolkit'
                  ? 'toolkit'
                  : t2.id === 'journal'
                  ? 'nav-journal'
                  : undefined
              }
              className="group relative rounded-[18px] bg-card border border-card-border p-4 transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-lift overflow-hidden"
            >
              {/* Top edge accent on hover */}
              <span className="absolute inset-x-0 top-0 h-px bg-primary opacity-0 group-hover:opacity-100 transition-opacity" />
              <div className="w-9 h-9 rounded-xl bg-primary/10 text-primary flex items-center justify-center mb-3 group-hover:bg-primary/20 transition-colors">
                <Icon className="h-4 w-4" />
              </div>
              <p className="font-display text-base font-normal text-foreground leading-tight">
                {t(`betweenSessionGrid.tiles.${t2.id}.label`)}
              </p>
              <p className="text-xs text-muted-foreground mt-1 leading-snug">
                {t(`betweenSessionGrid.tiles.${t2.id}.description`)}
              </p>
            </Link>
          );
        })}
      </div>
    </motion.section>
  );
}

BetweenSessionGrid.total = TILES.length;
