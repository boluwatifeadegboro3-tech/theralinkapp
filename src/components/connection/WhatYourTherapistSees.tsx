import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Eye, EyeOff, Unplug } from 'lucide-react';
import { Checkbox } from '@/components/ui/checkbox';
import { Skeleton } from '@/components/ui/skeleton';
import { Switch } from '@/components/ui/switch';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { hasEarlierUnsharedEntries } from '@/lib/earlierEntries';
import { useSay } from '@/i18n/plain';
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

/** Whether the person has chosen what to share, and whether they have older entries to offer. */
export function useConnectSharing(offer: boolean) {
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
  // The question after connecting covers what is already saved, so it is not asked twice.
  const offered = offer && !!choice && choice !== 'undecided';
  useEffect(() => {
    if (!offered || !user?.id) return;
    let cancelled = false;
    hasEarlierUnsharedEntries(user.id, new Date().toISOString())
      .then((has) => { if (!cancelled) setHasEarlier(has); })
      .catch(() => { if (!cancelled) setHasEarlier(false); });
    return () => { cancelled = true; };
  }, [offered, user?.id]);
  return { choice, waiting: !!user?.id && !choice, hasEarlier: offered && !!user?.id && earlierFound };
}

/** "Also share my older entries": off unless the person turns it on. */
export function ShareOlderEntries({ checked, onChange }: { checked: boolean; onChange: (share: boolean) => void }) {
  const { t } = useTranslation('dashboard');
  return (
    <div className="flex items-center gap-4 rounded-3xl border border-border bg-card p-4 text-left">
      <label htmlFor="share-history-on-connect" className="min-w-0 flex-1 cursor-pointer">
        <span className="block font-semibold text-foreground">{t('connectSharing.rows.historyTitle', 'Also share my older entries')}</span>
        <span className="block text-sm text-muted-foreground">{t('connectSharing.rows.historyBody', 'Entries from before December 2026. Change it later in My therapist.')}</span>
      </label>
      <Switch id="share-history-on-connect" checked={checked} onCheckedChange={(v) => onChange(v === true)} />
    </div>
  );
}

/**
 * Said the same way everywhere a client connects to a therapist (invite link,
 * code, onboarding, inviting their own therapist), so nobody connects without
 * knowing what is shared. Someone who has not chosen yet is told nothing is
 * shared until they are asked; someone who has chosen sees what that means.
 */
export function WhatYourTherapistSees({ compact = false, variant = 'card', shareHistory, onShareHistoryChange }: {
  compact?: boolean;
  /** 'rows': titled rows and an on/off switch (the accept-invitation page). */
  variant?: 'card' | 'rows';
  /** When given, offers the optional "also share what I've written before today" choice (off by default), but only to people who have earlier entries. */
  shareHistory?: boolean;
  onShareHistoryChange?: (share: boolean) => void;
}) {
  const { t } = useTranslation('dashboard');
  const say = useSay();
  const { choice, waiting, hasEarlier } = useConnectSharing(!!onShareHistoryChange);
  const askFirst = choice === 'undecided';
  // Holds the space, so the buttons below do not move under someone's finger.
  if (waiting) return <Skeleton className={variant === 'rows' ? 'h-[300px] rounded-3xl' : 'h-[168px] rounded-2xl'} aria-hidden="true" />;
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
    const items = [
      askFirst
        ? { title: t('connectSharing.rows.askTitle', 'Nothing is shared yet'), body: t('connectSharing.rows.askBody', 'After you accept, we ask what you want to share') }
        : { title: say('They see what you share'), body: say('The entries you chose in Privacy. You can change this there.') },
      { title: say('Thera chats stay private'), body: say("Your therapist can't read them.") },
      { title: t('connectSharing.rows.safetyTitle', 'Safety alerts'), body: t('connectSharing.rows.safetyBody', 'If something you write suggests you may be in danger, your therapist may be told') },
      { title: t('connectSharing.rows.stopTitle', 'Stop any time'), body: t('connectSharing.rows.stopBody', 'Disconnect and sharing ends at once') },
    ];
    return (
      <div className="space-y-4 text-left">
        <section aria-labelledby="what-therapist-sees">
          <h2 id="what-therapist-sees" className="mx-1 mb-2.5 font-sans text-[15px] font-normal text-muted-foreground">{t('connectSharing.rows.heading', 'If you accept')}</h2>
          <ul className="divide-y divide-border/70 overflow-hidden rounded-3xl border border-border bg-card">
            {items.map(({ title, body }) => (
              <li key={title} className="px-[18px] py-3.5">
                <span className="block font-semibold text-foreground">{title}</span>
                <span className="block text-[15px] leading-snug text-muted-foreground">{body}</span>
              </li>
            ))}
          </ul>
        </section>
        {hasEarlier && <ShareOlderEntries checked={!!shareHistory} onChange={(v) => onShareHistoryChange?.(v)} />}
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
      {hasEarlier && (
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
