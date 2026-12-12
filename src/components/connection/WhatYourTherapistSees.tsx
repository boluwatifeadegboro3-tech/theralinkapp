import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Eye, EyeOff, Unplug } from 'lucide-react';
import { Checkbox } from '@/components/ui/checkbox';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { hasEarlierUnsharedEntries } from '@/lib/earlierEntries';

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
 * knowing what is shared. Matches the sharing rule: from connection onwards.
 */
export function WhatYourTherapistSees({ compact = false, shareHistory, onShareHistoryChange }: {
  compact?: boolean;
  /** When given, offers the optional "also share what I've written before today" choice (off by default), but only to people who have earlier entries. */
  shareHistory?: boolean;
  onShareHistoryChange?: (share: boolean) => void;
}) {
  const { t } = useTranslation('dashboard');
  const { user } = useAuth();
  // Someone new has nothing from before today, so the choice would mean nothing to them.
  const [hasEarlier, setHasEarlier] = useState(false);
  const offered = !!onShareHistoryChange;
  useEffect(() => {
    if (!offered || !user?.id) { setHasEarlier(false); return; }
    let cancelled = false;
    hasEarlierUnsharedEntries(user.id, new Date().toISOString())
      .then((has) => { if (!cancelled) setHasEarlier(has); })
      .catch(() => { if (!cancelled) setHasEarlier(false); });
    return () => { cancelled = true; };
  }, [offered, user?.id]);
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
      {onShareHistoryChange && hasEarlier && (
        <div className="mt-3 flex items-start gap-2.5 border-t border-border pt-3">
          <Checkbox
            id="share-history-on-connect"
            checked={!!shareHistory}
            onCheckedChange={(v) => onShareHistoryChange(v === true)}
            className="mt-0.5"
          />
          <label htmlFor="share-history-on-connect" className="cursor-pointer text-[13px] leading-5 text-foreground">
            {t('connectSharing.alsoShareHistory', "Also share what I've written before today")}
            <span className="block text-muted-foreground">
              {t('connectSharing.alsoShareHistoryHint', 'Helps your therapist understand you faster. Private entries and Thera chats stay private. You can change this later from My therapist.')}
            </span>
          </label>
        </div>
      )}
    </section>
  );
}
