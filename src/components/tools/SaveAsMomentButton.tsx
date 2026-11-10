import { useState } from 'react';
import { Bookmark, BookmarkCheck } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '@/lib/auth';
import { saveMomentCheckIn } from '@/lib/momentCheckIn';

/**
 * "Turn this into a Moment reflection" (THERALINK_MASTER_ROADMAP.md Phase 3,
 * Priority 5 — "Toolkit completion -> optional Moments reflection"). An
 * explicit, opt-in way to carry one specific Toolkit entry into the same
 * check_ins history Moments write to, reusing Phase 2's shape rather than
 * inventing a second one. momentType is omitted (not one of the 13 flow
 * ids), so it reads back in History as a Moment that came from a Toolkit
 * exercise rather than being misattributed to a flow it didn't come from.
 *
 * Deliberately not automatic: writing one of these for every Toolkit save
 * would flood History with entries nobody asked to see there.
 */
export function SaveAsMomentButton({
  text,
  className,
  iconOnly = false,
}: {
  text: string;
  className?: string;
  /** Icon + tooltip only, no visible label — for a compact row (e.g.
   * alongside a delete icon in a saved-entries list) where the full label
   * would crowd out the entry's own content. */
  iconOnly?: boolean;
}) {
  const { t } = useTranslation('tools');
  const { user } = useAuth();
  const [state, setState] = useState<'idle' | 'saving' | 'saved'>('idle');

  if (!user || !text.trim()) return null;

  const handleClick = async () => {
    if (state !== 'idle') return;
    setState('saving');
    const { error } = await saveMomentCheckIn({ userId: user.id, freeText: text });
    setState(error ? 'idle' : 'saved');
  };

  const label = state === 'saved' ? t('saveAsMoment.saved', 'Saved as a Moment') : t('saveAsMoment.button', 'Turn into a Moment reflection');

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={state !== 'idle'}
      title={label}
      className={
        className ??
        'inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-primary transition-colors disabled:opacity-60 shrink-0'
      }
    >
      {state === 'saved' ? <BookmarkCheck className="h-3.5 w-3.5" /> : <Bookmark className="h-3.5 w-3.5" />}
      {!iconOnly && label}
    </button>
  );
}
