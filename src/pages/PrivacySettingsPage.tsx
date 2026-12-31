import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Lock, NotebookPen, CheckCircle2, Bookmark } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { BrandLoader } from '@/components/BrandLoader';
import { SmartBackButton } from '@/components/navigation/SmartBackButton';
import { Button } from '@/components/ui/button';
import { OrgInsightsChoice } from '@/components/settings/OrgInsightsChoice';
import { Switch } from '@/components/ui/switch';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { useToast } from '@/hooks/use-toast';
import { usePageMeta } from '@/hooks/usePageMeta';
import { getSharingChoice } from '@/lib/sharingChoice';
import { useSay } from '@/i18n/plain';

type Kind = 'check_ins' | 'practices' | 'moments';
type Shares = Record<Kind, boolean>;
const ALL_ON: Shares = { check_ins: true, practices: true, moments: true };
const ALL_OFF: Shares = { check_ins: false, practices: false, moments: false };

/**
 * One place for a client to decide what their therapist sees. Everything is
 * off until they choose; the database applies the choice to new entries
 * (share_new_entry_by_default) and, when turning one off, to what is already
 * saved (set_client_privacy).
 */
export default function PrivacySettingsPage() {
  const { t } = useTranslation('settings');
  const say = useSay();
  usePageMeta({ title: t('privacyPage.title', 'Privacy'), description: t('privacyPage.metaDescription', 'Choose what your therapist sees.') });
  const { user, profile } = useAuth();
  const { toast } = useToast();
  const [shares, setShares] = useState<Shares>(ALL_ON);
  const [loading, setLoading] = useState(true);
  /** True only when the database says so: a failed read never claims there is no therapist. */
  const [noTherapist, setNoTherapist] = useState(false);
  const [loadFailed, setLoadFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [saving, setSaving] = useState<Kind | null>(null);

  const userId = user?.id;
  useEffect(() => {
    if (!userId) return;
    let alive = true;
    void (async () => {
      const [{ data, error }, choice] = await Promise.all([
        supabase
          .from('client_privacy_settings')
          .select('share_check_ins, share_practices, share_moments')
          .eq('user_id', userId)
          .maybeSingle(),
        getSharingChoice(),
      ]);
      if (!alive) return;
      // Never show the defaults as if they were this person's own choices.
      setLoadFailed(!!error);
      if (data) setShares({ check_ins: data.share_check_ins, practices: data.share_practices, moments: data.share_moments });
      else setShares(choice.status === 'unavailable' ? ALL_ON : ALL_OFF);
      setNoTherapist(choice.status !== 'unavailable' && !choice.connected);
      setLoading(false);
    })();
    return () => { alive = false; };
  }, [userId, attempt]);

  const change = async (kind: Kind, share: boolean) => {
    const before = shares;
    setShares({ ...shares, [kind]: share });
    setSaving(kind);
    const { error } = await supabase.rpc('set_client_privacy', { p_kind: kind, p_share: share });
    setSaving(null);
    if (error) {
      setShares(before);
      toast({ title: t('privacyPage.couldNotSave', "That didn't save. Please try again."), variant: 'destructive' });
    }
  };

  const rows: { kind: Kind; icon: LucideIcon; title: string; body: string }[] = [
    { kind: 'check_ins', icon: CheckCircle2, title: t('privacyPage.checkIns', 'Check-ins'), body: t('privacyPage.checkInsBody', 'How you felt, what you wrote and your check-up results') },
    { kind: 'practices', icon: NotebookPen, title: t('privacyPage.practices', 'Writing and practices'), body: t('privacyPage.practicesBody', 'Journal, Toolkit and Moments') },
    { kind: 'moments', icon: Bookmark, title: t('privacyPage.moments', 'Saved moments'), body: t('privacyPage.momentsBody', 'Things you captured to remember') },
  ];

  return (
    <main className="container mx-auto max-w-2xl space-y-6 px-4 py-6">
      <SmartBackButton size="sm" />
      <header className="space-y-2">
        <span className="flex h-11 w-11 items-center justify-center rounded-full bg-primary/10 text-primary">
          <Lock className="h-5 w-5" aria-hidden="true" />
        </span>
        <h1 className="font-display text-3xl font-normal">{t('privacyPage.title', 'Privacy')}</h1>
        <p className="text-[15px] leading-relaxed text-muted-foreground">
          {noTherapist
            ? say('You have no therapist here yet. If you connect with one, this is what they could see. You can change it any time.')
            : t('privacyPage.subtitleChoose', 'You choose what your therapist sees. Turn on what you want to share, and turn off anything you would rather keep to yourself.')}
        </p>
      </header>

      {loading ? (
        <div className="flex justify-center py-12"><BrandLoader /></div>
      ) : loadFailed ? (
        <div role="alert" className="space-y-4 rounded-[20px] border border-border bg-card px-5 py-6 text-center">
          <p className="text-[15px] leading-relaxed text-foreground">
            {t('privacyPage.couldNotLoad', "Your privacy choices didn't load. Nothing has changed.")}
          </p>
          <Button variant="outline" onClick={() => { setLoading(true); setAttempt((n) => n + 1); }}>
            {t('privacyPage.tryAgain', 'Try again')}
          </Button>
        </div>
      ) : (
        <section aria-labelledby="privacy-shared-heading">
          <h2 id="privacy-shared-heading" className="mx-1 mb-2.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
            {t('privacyPage.heading', 'Your therapist can see')}
          </h2>
          <ul className="divide-y divide-border overflow-hidden rounded-[20px] border border-border bg-card">
            {rows.map(({ kind, icon: Icon, title, body }) => {
              const id = `privacy-${kind}`;
              return (
                <li key={kind} className="flex items-center gap-3.5 px-4 py-3.5">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-muted text-foreground/70">
                    <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
                  </span>
                  <label htmlFor={id} className="min-w-0 flex-1 cursor-pointer">
                    <span className="block text-[15px] font-semibold text-foreground">{title}</span>
                    <span className="block text-[13px] text-muted-foreground">{body}</span>
                  </label>
                  <Switch id={id} checked={shares[kind]} disabled={saving === kind} onCheckedChange={(v) => void change(kind, v)} />
                </li>
              );
            })}
          </ul>
          <p className="mx-1 mt-3 text-[13px] leading-relaxed text-muted-foreground">
            {t('privacyPage.note', 'Turning one off also hides what you have already saved of that kind. To keep a single entry private, open it in')}{' '}
            <Link to="/history" className="font-semibold text-primary hover:underline">{t('privacyPage.history', 'History')}</Link>.
          </p>
          <p className="mx-1 mt-2 text-[13px] leading-relaxed text-muted-foreground">
            {t('privacyPage.never', 'Your mood, stress, sleep and energy numbers and your conversations with Thera are never shown.')}
          </p>
        </section>
      )}
      {userId && profile?.organization_id && <OrgInsightsChoice userId={userId} />}
    </main>
  );
}
