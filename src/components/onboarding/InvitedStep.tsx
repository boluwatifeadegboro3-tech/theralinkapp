import { Eye, Unlink } from 'lucide-react';
import { useSay, withEmphasis } from '@/i18n/plain';

/** Step 2 for someone their therapist invited: who they will be connected with, and that they stay in control. */
export function InvitedStep({ therapistName }: { therapistName: string }) {
  const say = useSay();
  const points = [
    { icon: Eye, text: say('You choose what they see.') },
    { icon: Unlink, text: say('You can disconnect at any time.') },
  ];
  return (
    <div>
      <h2 className="font-display text-[34px] leading-[1.1] tracking-tight text-foreground [&_em]:not-italic [&_em]:text-gold-ink [overflow-wrap:anywhere]">
        {withEmphasis(say("You'll be connected with <em>{{name}}</em>", { name: therapistName }))}
      </h2>
      <p className="mt-3 text-base leading-relaxed text-muted-foreground">{say('This happens when you create your account.')}</p>
      <ul className="mt-6 divide-y divide-card-border rounded-3xl border border-card-border bg-card px-5">
        {points.map(({ icon: Icon, text }) => (
          <li key={text} className="flex items-center gap-3.5 py-4 text-base leading-snug text-foreground">
            <Icon className="h-5 w-5 shrink-0 text-forest" aria-hidden="true" />
            {text}
          </li>
        ))}
      </ul>
    </div>
  );
}
