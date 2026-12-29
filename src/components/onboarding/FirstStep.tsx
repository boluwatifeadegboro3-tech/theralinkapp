import { Link, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { SelfHarmHelpNote } from '@/components/onboarding/SelfHarmHelpNote';
import { useSay, withEmphasis } from '@/i18n/plain';
import { firstStepFor } from '@/lib/firstStep';
import { getItemLabel, type UserLifeExperience } from '@/lib/lifeExperiences';
import { withReturnRoute } from '@/lib/returnRoute';

/** One thing to try, straight after saying what is on their mind. Danger shows human help and no exercise. */
export function FirstStep({ name, value, needsHelp }: { name: string; value: UserLifeExperience[]; needsHelp: boolean }) {
  const say = useSay();
  const { t } = useTranslation(['common', 'lifeExperiences']);
  const { search } = useLocation();
  if (needsHelp) {
    return (
      <div>
        <h2 className="mb-6 font-display text-[34px] leading-[1.1] tracking-tight text-foreground">{say("You don't have to face this alone")}</h2>
        <SelfHarmHelpNote />
      </div>
    );
  }
  const first = firstStepFor(value);
  if (!first) return null;
  const chosen = first.id.startsWith('custom:') ? first.id.slice('custom:'.length) : getItemLabel(t, first.group, first.id);
  return (
    <div>
      <h2 className="font-display text-[34px] leading-[1.1] tracking-tight text-foreground [&_em]:not-italic [&_em]:text-gold-ink [overflow-wrap:anywhere]">
        {withEmphasis(say('{{name}}, here is <em>your first step</em>', { name: name.trim() }))}
      </h2>
      <p className="mt-3 text-[17px] leading-relaxed [overflow-wrap:anywhere]">{say('You chose: {{what}}', { what: chosen })}</p>
      <div className="mt-6 rounded-3xl border border-card-border bg-card p-6">
        <h3 className="font-display text-[24px] leading-tight text-foreground">{say(first.step.title)}</h3>
        <p className="mt-2 text-[16px] leading-relaxed">{say(first.step.body)}</p>
        <Button asChild className="mt-5 h-auto min-h-[54px] w-full whitespace-normal rounded-full bg-forest py-2.5 text-base font-semibold text-forest-foreground hover:bg-forest/90">
          <Link to={withReturnRoute(first.step.to, `/onboarding${search}`)}>{say('Try it now')}</Link>
        </Button>
      </div>
    </div>
  );
}
