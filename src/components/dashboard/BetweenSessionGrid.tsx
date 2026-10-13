import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Wind, MessageCircle, Wrench, Search, Users, Layers, ClipboardCheck, History, Moon, Snowflake, NotebookPen, Target } from 'lucide-react';
import { useActiveGoal, goalAreaLabel, daysBetween } from '@/hooks/useWellbeingGoal';

const TILES = [
  {
    id: 'check-in',
    icon: ClipboardCheck,
    to: '/check-in',
  },
  {
    id: 'check-in-history',
    icon: History,
    to: '/journal',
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
  /** A single horizontally-scrolling row of icon+label chips instead of a
   * grid of description tiles — same destinations, far less vertical
   * space. Used on the Dashboard. */
  compact?: boolean;
}

export function BetweenSessionGrid({ limit, hideHeader = false, compact = false }: BetweenSessionGridProps = {}) {
  const { t } = useTranslation('dashboard');
  const { data: goal } = useActiveGoal();
  const day = goal ? Math.max(1, daysBetween(goal.started_on, new Date().toISOString().slice(0, 10)) + 1) : 0;
  const visible = typeof limit === 'number' ? TILES.slice(0, limit) : TILES;

  if (compact) {
    return (
      <section id="everyday-support" data-tour="between-session-grid" style={{ scrollMarginTop: '80px' }}>
        {!hideHeader && <p className="eyebrow mb-3">{t('betweenSessionGrid.eyebrow')}</p>}
        <div className="flex gap-2 overflow-x-auto pb-1 -mx-1 px-1" style={{ scrollbarWidth: 'none' }}>
          <Link
            to={goal ? '/focus/goal' : '/focus/new'}
            className="shrink-0 whitespace-nowrap flex items-center gap-2 rounded-full border-[1.5px] border-card-border bg-card px-4 py-2.5 text-sm font-semibold text-foreground hover:border-primary/40"
          >
            <Target className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
            {goal ? `My focus: ${goalAreaLabel(t, goal.area_key)}` : 'Set a focus'}
          </Link>
          {visible.map((t2) => {
            const Icon = t2.icon;
            return (
              <Link
                key={t2.id}
                to={t2.to}
                data-tour={t2.id === 'toolkit' ? 'toolkit' : undefined}
                className="shrink-0 whitespace-nowrap flex items-center gap-2 rounded-full border-[1.5px] border-card-border bg-card px-4 py-2.5 text-sm font-semibold text-foreground hover:border-primary/40"
              >
                <Icon className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                {t(`betweenSessionGrid.tiles.${t2.id}.label`)}
              </Link>
            );
          })}
        </div>
      </section>
    );
  }

  return (
    <section id="everyday-support" data-tour="between-session-grid" style={{ scrollMarginTop: '80px' }}>
      {!hideHeader && <p className="eyebrow mb-4">{t('betweenSessionGrid.eyebrow')}</p>}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
        <Link
          to={goal ? '/focus/goal' : '/focus/new'}
          className="group relative rounded-[18px] bg-card border-[1.5px] border-card-border p-4 transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md overflow-hidden"
        >
          <div className="w-9 h-9 rounded-xl bg-primary/10 text-primary flex items-center justify-center mb-3">
            <Target className="h-4 w-4" />
          </div>
          <p className="font-display text-base font-normal text-foreground leading-tight">
            {goal ? `My focus: ${goalAreaLabel(t, goal.area_key)}` : 'Set a focus'}
          </p>
          <p className="text-xs text-muted-foreground mt-1 leading-snug">
            {goal ? `Day ${Math.min(day, goal.timeframe_days)} of ${goal.timeframe_days} · today's steps` : 'Pick one area and get a plan with a schedule.'}
          </p>
        </Link>
        {visible.map((t2) => {
          const Icon = t2.icon;
          return (
            <Link
              key={t2.id}
              to={t2.to}
              data-tour={t2.id === 'toolkit' ? 'toolkit' : undefined}
              className="group relative rounded-[18px] bg-card border-[1.5px] border-card-border p-4 transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md overflow-hidden"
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
    </section>
  );
}

BetweenSessionGrid.total = TILES.length;
