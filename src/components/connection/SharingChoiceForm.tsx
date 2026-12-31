import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ChevronDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { useSay } from '@/i18n/plain';
import { saveSharingAnswer, type SharingAnswer } from '@/lib/sharingChoice';

type Kind = 'checkIns' | 'practices' | 'moments';

/**
 * Asks what a therapist may see. Nothing is ticked to begin with, and keeping
 * everything private is a normal answer, not a warning.
 */
export function SharingChoiceForm({ hasSaved, onDone, onLater }: {
  /** Offers to include what is already saved. */
  hasSaved: boolean;
  onDone: (answer: SharingAnswer) => void;
  onLater?: () => void;
}) {
  const { t } = useTranslation('dashboard');
  const say = useSay();
  const [answer, setAnswer] = useState<SharingAnswer>({ checkIns: false, practices: false, moments: false, includeSaved: false });
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState(false);
  const any = answer.checkIns || answer.practices || answer.moments;

  const save = async () => {
    setSaving(true);
    setFailed(false);
    const final = { ...answer, includeSaved: any && answer.includeSaved };
    const ok = await saveSharingAnswer(final);
    setSaving(false);
    if (ok) onDone(final); else setFailed(true);
  };

  const kinds: { id: Kind; title: string; body: string }[] = [
    { id: 'checkIns', title: t('sharingChoice.checkIns', 'Check-ins'), body: t('sharingChoice.checkInsBody', 'How you felt, what you wrote, and your check-up results') },
    { id: 'practices', title: t('sharingChoice.practices', 'Writing and practices'), body: t('sharingChoice.practicesBody', 'Your journal, exercises, Moments and the steps you finish') },
    { id: 'moments', title: t('sharingChoice.moments', 'Saved moments'), body: t('sharingChoice.momentsBody', 'Things you captured to remember') },
  ];
  const row = 'flex min-h-[60px] cursor-pointer items-start gap-3.5 px-4 py-3.5';

  return (
    <form className="space-y-5 text-left" onSubmit={(e) => { e.preventDefault(); void save(); }}>
      <fieldset>
        <legend className="sr-only">{t('sharingChoice.legend', 'My therapist can see')}</legend>
        <div className="divide-y divide-border overflow-hidden rounded-[20px] border border-border bg-card">
          {kinds.map(({ id, title, body }) => (
            <label key={id} htmlFor={`share-${id}`} className={row}>
              <Checkbox id={`share-${id}`} checked={answer[id]} onCheckedChange={(v) => setAnswer((a) => ({ ...a, [id]: v === true }))} className="mt-0.5 border-foreground/45" aria-describedby={`share-${id}-body`} />
              <span className="min-w-0 flex-1">
                <span className="block text-[15px] font-semibold text-foreground">{title}</span>
                <span id={`share-${id}-body`} className="block text-[13.5px] leading-relaxed text-muted-foreground">{body}</span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      {hasSaved && any && (
        <label htmlFor="share-saved" className={`${row} rounded-[20px] border border-border bg-card`}>
          <Checkbox id="share-saved" checked={answer.includeSaved} onCheckedChange={(v) => setAnswer((a) => ({ ...a, includeSaved: v === true }))} className="mt-0.5 border-foreground/45" aria-describedby="share-saved-body" />
          <span className="min-w-0 flex-1">
            <span className="block text-[15px] font-semibold text-foreground">{t('sharingChoice.includeSaved', "Include what I've already saved")}</span>
            <span id="share-saved-body" className="block text-[13.5px] leading-relaxed text-muted-foreground">{t('sharingChoice.includeSavedBody', 'Leave this off to share only from today.')}</span>
          </span>
        </label>
      )}

      {/* Always in view: this one happens whatever they choose. */}
      <p className="text-[14px] leading-relaxed text-muted-foreground">{t('sharingChoice.safety', 'If something you write suggests you may be in danger, your therapist may get a safety alert, even if you keep your entries private.')}</p>

      {failed && <p role="alert" className="text-sm text-destructive">{t('sharingChoice.failed', "That didn't save, so nothing is shared. Please try again.")}</p>}

      <div className="space-y-2">
        <Button type="submit" disabled={saving} className="h-12 w-full rounded-full text-base">
          {any ? t('sharingChoice.share', 'Share what I ticked') : t('sharingChoice.keepPrivate', 'Keep everything private')}
        </Button>
        {onLater && (
          <Button type="button" variant="ghost" disabled={saving} onClick={onLater} className="h-11 w-full rounded-full text-muted-foreground">
            {t('sharingChoice.later', 'Decide later')}
          </Button>
        )}
      </div>

      <details className="group border-t border-border">
        <summary className="flex min-h-[52px] cursor-pointer list-none items-center justify-between gap-3 rounded-lg text-[15px] font-semibold text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring [&::-webkit-details-marker]:hidden">
          {say('What is never shared')}
          <ChevronDown className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180" aria-hidden="true" />
        </summary>
        <p className="pb-3 text-[14px] leading-relaxed text-muted-foreground">{t('sharingChoice.never', 'Your mood, stress, sleep and energy ratings and your chats with Thera are never shown.')}</p>
      </details>
    </form>
  );
}
