import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { motion, useReducedMotion } from 'framer-motion';
import { Wind, MessageCircle, Wrench, Search, Users, Layers, ClipboardCheck, History, Moon, Snowflake, NotebookPen } from 'lucide-react';
import { riseIn } from '@/lib/motion';

const TILES = [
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
    to: '/ritual/evening',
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
    id: 'thera',
    icon: MessageCircle,
    to: '/support-chat',
  },
  {
    id: 'toolkit',
    icon: Wrench,
    to: '/toolkit',
  },
  {
    id: 'find-therapist',
    icon: Search,
    to: '/therapists',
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
                  : t2.id === 'thera'
                  ? 'nav-thera'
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
