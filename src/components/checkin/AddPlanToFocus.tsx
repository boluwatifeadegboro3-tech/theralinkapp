import { Button } from '@/components/ui/button';
import { ArrowRight } from 'lucide-react';
import { useSay } from '@/i18n/plain';

export function AddPlanToFocus({ busy, added, onAdd, onSkip }: { busy: boolean; added: boolean; onAdd: () => void; onSkip: () => void }) {
  const say = useSay();
  return (
    <section aria-labelledby="add-plan-heading" className="space-y-3 border-t border-border pt-5 text-left">
      <h2 id="add-plan-heading" className="text-base font-medium text-foreground">{say("Add these steps to Today's Focus?")}</h2>
      <p className="text-sm leading-relaxed text-muted-foreground">{say('Your existing steps stay as they are. This check-in is already saved in History.')}</p>
      {added ? <p role="status" className="text-sm text-primary">{say("Added to Today's Focus.")}</p> : (
        <div className="flex flex-col gap-2 sm:flex-row">
          <Button disabled={busy} onClick={onAdd} className="h-auto min-h-11 whitespace-normal">{busy ? say('Adding…') : say("Add to Today's Focus")}<ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" /></Button>
          <Button variant="ghost" disabled={busy} onClick={onSkip}>{say('Skip for now')}</Button>
        </div>
      )}
    </section>
  );
}