import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Eye, EyeOff, Lock, Unplug } from 'lucide-react';
import { Checkbox } from '@/components/ui/checkbox';
import { Skeleton } from '@/components/ui/skeleton';
import { Switch } from '@/components/ui/switch';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { hasEarlierUnsharedEntries } from '@/lib/earlierEntries';
import { getSharingChoice, type SharingChoice } from '@/lib/sharingChoice';

/**
 * Saves the "also share what I've written before today" choice. The database
 * applies it once, when the connection becomes active (which may be later,
 * when the therapist accepts), then clears it.
 */
export async function saveShareHistoryChoice(userId: string, share: boolean): Promise<boolean> {
  // Never blocks connecting: if saving fails, the default (not shared) stands
  // and earlier entries can still be shared later from My therapist.
  try {
    const { error } = await supabase
      .from('user_preferences')
      .upsert({ user_id: userId, share_history_on_connect: share } as never, { onConflict: 'user_id' });
    return !error;
  } catch {
    return false;
  }
}

/**
 * Said the same way everywhere a client connects to a therapist (invite link,
 * code, onboarding, inviting their own therapist), so nobody connects without
 * knowing what is shared. Someone who has not chosen yet is told nothing is
 * shared until they are asked; someone who has chosen sees what that means.
 */
export function WhatYourTherapistSees({ compact = false, variant = 'card', shareHistory, onShareHistoryChange }: {
  compact?: boolean;
  /** 'rows': titled rows with icon tiles and an on/off switch (the accept-invitation page). */
  variant?: 'card' | 'rows';
  /** When given, offers the optional "also share what I've written before today" choice (off by default), but only to people who have earlier entries. */
  shareHistory?: boolean;
  onShareHistoryChange?: (share: boolean) => void;
}) {
  const { t } = useTranslation('dashboard');
  const { user } = useAuth();
  // Someone new has nothing from before today, so the choice would mean nothing to them.
  const [earlierFound, setHasEarlier] = useState(false);
  const [choice, setChoice] = useState<SharingChoice['status'] | null>(null);
  useEffect(() => {
    if (!user?.id) return;
    let alive = true;
    void getSharingChoice().then((c) => { if (alive) setChoice(c.status); });
    return () => { alive = false; };
  }, [user?.id]);
  const askFirst = choice === 'undecided';
  // The question after connecting covers what is already saved, so it is not asked twice.
  const offered = !!onShareHistoryChange && !!choice && !askFirst;
  const hasEarlier = offered && !!user?.id && earlierFound;
  useEffect(() => {
    if (!offered || !user?.id) return;
    let cancelled = false;
    hasEarlierUnsharedEntries(user.id, new Date().toISOString())
      .then((has) => { if (!cancelled) setHasEarlier(has); })
      .catch(() => { if (!cancelled) setHasEarlier(false); });
    return () => { cancelled = true; };
  }, [offered, user?.id]);
  // Holds the space, so the buttons below do not move under someone's finger.
  if (user?.id && !choice) return <Skeleton className={variant === 'rows' ? 'h-[248px] rounded-3xl' : 'h-[168px] rounded-2xl'} aria-hidden="true" />;
  const rows = askFirst ? [
    { icon: Eye, text: t('connectSharing.askSees', 'Nothing at first. Once you are connected, we ask what you want to share.') },
    { icon: EyeOff, text: t('connectSharing.askNever', 'Your mood ratings and your conversations with Thera are never shown. If something you write suggests you may be in danger, your therapist may get a safety alert.') },
    { icon: Unplug, text: t('connectSharing.stop', 'You can disconnect at any time, and sharing stops straight away.') },
  ] : [
    { icon: Eye, text: t('connectSharing.sees', 'The check-ins, writing and practices you share in Privacy, including any you shared before connecting.') },
    { icon: EyeOff, text: t('connectSharing.neverSees', 'Anything you turn off in Privacy or make private, your mood numbers, and your conversations with Thera.') },
    { icon: Unplug, text: t('connectSharing.stop', 'You can disconnect at any time, and sharing stops straight away.') },
  ];
  if (variant === 'rows') {
    const label = 'mx-1 mb-2.5 font-sans text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground';
    const items = askFirst ? [
      { icon: Lock, title: t('connectSharing.rows.askTitle', 'Nothing is shared yet'), body: t('connectSharing.rows.askBody', 'After you accept, we ask what you want to share') },
      { icon: Eye, title: t('connectSharing.rows.safetyTitle', 'Safety alerts'), body: t('connectSharing.rows.safetyBody', 'If something you write suggests you may be in danger, your therapist may be told') },
      { icon: Unplug, title: t('connectSharing.rows.stopTitle', 'Stop any time'), body: t('connectSharing.rows.stopBody', 'Disconnect and sharing ends at once') },
    ] : [
      { icon: Eye, title: t('connectSharing.rows.seesTitle', 'They see your activity'), body: t('connectSharing.rows.seesBody', 'Check-ins, writing and practices') },
      { icon: Lock, title: t('connectSharing.rows.privateTitle', "You choose what's private"), body: t('connectSharing.rows.privateBody', 'Turn things off in Privacy. Thera chats stay private.') },
      { icon: Unplug, title: t('connectSharing.rows.stopTitle', 'Stop any time'), body: t('connectSharing.rows.stopBody', 'Disconnect and sharing ends at once') },
    ];
    return (
      <div className="text-left">
        <section aria-labelledby="what-therapist-sees">
          <h2 id="what-therapist-sees" className={label}>{t('connectSharing.rows.heading', 'If you accept')}</h2>
          <ul className="overflow-hidden rounded-3xl border border-border bg-card divide-y divide-border/70">
            {items.map(({ icon: Icon, title, body }) => (
              <li key={title} className="flex items-center gap-3.5 p-4">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-forest/10" aria-hidden="true">
                  <Icon className="h-5 w-5 text-forest" />
                </span>
                <span className="min-w-0">
                  <span className="block font-semibold text-foreground">{title}</span>
                  <span className="block text-sm text-muted-foreground">{body}</span>
                </span>
              </li>
            ))}
          </ul>
        </section>
        {offered && hasEarlier && (
          <section aria-labelledby="share-history-heading" className="mt-6">
            <h2 id="share-history-heading" className={label}>{t('connectSharing.rows.optional', 'Optional')}</h2>
            <div className="flex items-center gap-4 rounded-3xl border border-border bg-card p-4">
              <label htmlFor="share-history-on-connect" className="min-w-0 flex-1 cursor-pointer">
                <span className="block font-semibold text-foreground">{t('connectSharing.rows.historyTitle', 'Also share my older entries')}</span>
                <span className="block text-sm text-muted-foreground">{t('connectSharing.rows.historyBody', 'Entries from before December 2026. Change it later in My therapist.')}</span>
              </label>
              <Switch
                id="share-history-on-connect"
                checked={!!shareHistory}
                onCheckedChange={(v) => onShareHistoryChange?.(v === true)}
              />
            </div>
          </section>
        )}
      </div>
    );
  }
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
      {offered && hasEarlier && (
        <div className="mt-3 flex items-start gap-2.5 border-t border-border pt-3">
          <Checkbox
            id="share-history-on-connect"
            checked={!!shareHistory}
            onCheckedChange={(v) => onShareHistoryChange?.(v === true)}
            className="mt-0.5"
          />
          <label htmlFor="share-history-on-connect" className="cursor-pointer text-[13px] leading-5 text-foreground">
            {t('connectSharing.alsoShareHistory', 'Also share my older entries')}
            <span className="block text-muted-foreground">
              {t('connectSharing.alsoShareHistoryHint', 'Entries from before December 2026 stay private unless you share them. Thera chats always stay private.')}
            </span>
          </label>
        </div>
      )}
    </section>
  );
}
