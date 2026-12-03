import { useTranslation } from 'react-i18next';
import { Eye, EyeOff, Unplug } from 'lucide-react';

/**
 * Said the same way everywhere a client connects to a therapist (invite link,
 * code, onboarding, inviting their own therapist), so nobody connects without
 * knowing what is shared. Matches the sharing rule: from connection onwards.
 */
export function WhatYourTherapistSees({ compact = false }: { compact?: boolean }) {
  const { t } = useTranslation('dashboard');
  const rows = [
    { icon: Eye, text: t('connectSharing.sees', 'Your check-ins, writing and practices from today onwards. Anything you mark private stays private.') },
    { icon: EyeOff, text: t('connectSharing.neverSees', 'Nothing from before today unless you choose to share it, and never your conversations with Thera.') },
    { icon: Unplug, text: t('connectSharing.stop', 'You can disconnect at any time, and sharing stops straight away.') },
  ];
  return (
    <section aria-labelledby="what-therapist-sees" className={`rounded-2xl border border-border bg-card text-left ${compact ? 'p-3' : 'p-4'}`}>
      <h2 id="what-therapist-sees" className="text-sm font-semibold text-foreground">
        {t('connectSharing.title', 'What your therapist will see')}
      </h2>
      <ul className="mt-2 space-y-2">
        {rows.map(({ icon: Icon, text }) => (
          <li key={text} className="flex gap-2.5 text-[13px] leading-5 text-muted-foreground">
            <Icon className="mt-0.5 h-4 w-4 shrink-0 text-forest" aria-hidden="true" />
            <span>{text}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
