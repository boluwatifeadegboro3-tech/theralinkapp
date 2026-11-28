import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { motion, useReducedMotion } from 'framer-motion';
import { formatDistanceToNow } from 'date-fns';
import { BookmarkCheck, PenLine, Dumbbell, Route, ArrowRight, ChevronDown } from 'lucide-react';
import { useSavedWork, type SavedWorkItem } from '@/hooks/useSavedWork';
import { DashboardCardSkeleton } from './DashboardCardSkeleton';
import { riseIn } from '@/lib/motion';
import { Button } from '@/components/ui/button';

const KIND_ICON = (kind: SavedWorkItem['kind']) =>
  kind === 'track' ? Route : kind === 'journal' || kind === 'thought_challenge' ? PenLine : Dumbbell;
const KIND_KEY = (kind: SavedWorkItem['kind']) =>
  kind === 'track' ? 'guidedTracks' : kind === 'journal' || kind === 'thought_challenge' ? 'writing' : 'exercises';

/** Your saved work: the latest unfinished pieces as resume tiles, each opening the exact item. */
export function SavedWorkCard() {
  const { t } = useTranslation('dashboard');
  const { items, loading } = useSavedWork(5);
  const navigate = useNavigate();
  const reduceMotion = useReducedMotion();
  const [open, setOpen] = useState(false);

  if (loading) return <DashboardCardSkeleton lines={2} />;
  if (items.length === 0) return null;
  const [lead, ...rest] = items;

  return (
    <motion.section
      initial={reduceMotion ? false : riseIn.initial}
      animate={riseIn.animate}
      transition={riseIn.transition}
      aria-labelledby="saved-work-heading"
      className="rounded-3xl border border-border/70 bg-card p-5 md:p-6"
    >
      <div className="flex items-center justify-between gap-2">
        <h2 id="saved-work-heading" className="text-[17px] font-semibold text-foreground">
          <Button variant="ghost" type="button" aria-expanded={open} aria-controls="saved-work-list" onClick={(event) => { event.stopPropagation(); setOpen(value => !value); }}
            className="flex h-auto min-w-0 flex-wrap items-center justify-start gap-2 px-0 py-1 text-left text-[17px] font-semibold hover:bg-transparent">
            <BookmarkCheck className="h-5 w-5 text-forest" aria-hidden="true" /> {t('savedWorkCard.title')}
            {items.length > 0 && <span className="rounded-full bg-forest/10 px-2 py-0.5 text-[12px] font-medium tabular-nums text-forest">{items.length}</span>}
            <ChevronDown className={`h-4 w-4 text-muted-foreground transition-transform motion-reduce:transition-none ${open ? 'rotate-180' : ''}`} aria-hidden="true" />
          </Button>
        </h2>
        {items.length > 0 && (
          <Link to="/saved" className="text-[13px] font-medium text-forest underline-offset-4 hover:underline">
            {t('premiumHome.viewAll', { defaultValue: 'View all' })}
          </Link>
        )}
      </div>

      {!open ? null : !lead ? (
        <div className="unfold mt-4 rounded-2xl border border-dashed border-border bg-muted/30 p-5">
          <p className="text-[14px] leading-6 text-muted-foreground">
            {t('savedWorkCard.empty', { defaultValue: 'Anything you start and pause will be kept here, so you can pick it up later.' })}
          </p>
          <Link to="/toolkit" className="mt-3 inline-flex items-center gap-1 text-[13px] font-medium text-forest hover:underline underline-offset-4">
            {t('savedWorkCard.explore', { defaultValue: 'Explore the Toolkit' })} <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      ) : (
        <div id="saved-work-list" className="unfold">
          {(() => {
            const Icon = KIND_ICON(lead.kind);
            return (
              <button type="button" onClick={() => navigate(lead.route)}
                className="group mt-4 flex w-full flex-col gap-3 rounded-2xl bg-forest/[0.06] p-4 text-left tactile hover:bg-forest/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest">
                <span className="flex items-center gap-2 text-[12px] font-medium text-forest">
                  <Icon className="h-4 w-4" aria-hidden="true" />
                  {t(`savedWorkPage.groups.${KIND_KEY(lead.kind)}`)}
                  <span className="text-muted-foreground">· {formatDistanceToNow(new Date(lead.createdAt), { addSuffix: true })}</span>
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-[16px] font-semibold text-foreground">{lead.label}</span>
                  {lead.preview && <span className="mt-1 line-clamp-2 block text-[13px] leading-5 text-muted-foreground">{lead.preview}</span>}
                </span>
                <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-forest px-3.5 py-1.5 text-[13px] font-medium text-forest-foreground">
                  {t('savedWorkCard.resume', { defaultValue: 'Pick up where you left off' })}
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                </span>
              </button>
            );
          })()}
          {rest.length > 0 && (
            <ul className="mt-3 divide-y divide-border/60">
              {rest.slice(0, 3).map((item) => {
                const Icon = KIND_ICON(item.kind);
                return (
                  <li key={item.id}>
                    <button type="button" onClick={() => navigate(item.route)}
                      className="flex w-full items-center gap-3 rounded-lg px-1 py-2.5 text-left hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-muted"><Icon className="h-4 w-4 text-forest" aria-hidden="true" /></span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[14px] font-medium text-foreground">{item.label}</span>
                        <span className="block text-[12px] text-muted-foreground">{formatDistanceToNow(new Date(item.createdAt), { addSuffix: true })}</span>
                      </span>
                      <ArrowRight className="h-3.5 w-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}
    </motion.section>
  );
}
