import { TherapistPhotoImg } from '@/components/common/TherapistPhoto';
import { useSay } from '@/i18n/plain';
import { BrandLoader } from '@/components/BrandLoader';
import { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { Button } from '@/components/ui/button';
import { Inbox } from 'lucide-react';
import { shortTime } from '@/lib/shortTime';
import { PhotoHeader } from '@/components/layout/PhotoHeader';
import heroPhoto from '@/assets/therapist-workspace-hero.webp';
import { usePageMeta } from '@/hooks/usePageMeta';
import { LoadFailed } from '@/components/common/LoadFailed';

interface Row {
  id: string;
  token: string;
  therapist_user_id: string;
  message: string | null;
  status: 'pending' | 'accepted' | 'declined' | 'expired' | 'cancelled';
  expires_at: string;
  created_at: string;
  responded_at: string | null;
  therapist?: {
    public_display_name: string | null;
    nickname: string | null;
    public_photo_url: string | null;
    public_modality: string | null;
  } | null;
}

/**
 * `/invitations`. full history of every therapist invitation the signed-in
 * user has received. Pending ones link to the accept/decline page; past ones
 * are shown as read-only history.
 */
export default function Invitations() {
  const say = useSay();
  const { t } = useTranslation('therapist');
  usePageMeta({ title: t('invitationsPage.pageTitle'), description: t('invitationsPage.pageDescription') });
  const { user } = useAuth();
  const navigate = useNavigate();
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);
  const [now] = useState(() => Date.now());

  const load = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    const { data: invites, error } = await supabase
      .from('client_invitations')
      .select('id, token, therapist_user_id, message, status, expires_at, created_at, responded_at')
      .order('created_at', { ascending: false });
    setLoadFailed(!!error);
    if (error) { setLoading(false); return; }
    const list = (invites ?? []) as Row[];
    if (list.length > 0) {
      const ids = Array.from(new Set(list.map((r) => r.therapist_user_id)));
      const { data: therapists } = await supabase
        .from('profiles')
        .select('id, public_display_name, nickname, public_photo_url, public_modality')
        .in('id', ids);
      const map = new Map((therapists ?? []).map((t: any) => [t.id, t]));
      setRows(list.map((r) => ({ ...r, therapist: map.get(r.therapist_user_id) ?? null })));
    } else {
      setRows([]);
    }
    setLoading(false);
  }, [user]);

  // eslint-disable-next-line react-hooks/set-state-in-effect -- async fetch-on-mount; setState runs after the awaited call resolves, not synchronously in the effect
  useEffect(() => { load(); }, [load]);

  const effectiveStatus = (r: Row) => (r.status === 'pending' && new Date(r.expires_at).getTime() < now ? 'expired' : r.status);
  const waiting = rows.filter((r) => effectiveStatus(r) === 'pending');
  const earlier = rows.filter((r) => effectiveStatus(r) !== 'pending');
  const nameOf = (r: Row) => r.therapist?.public_display_name || r.therapist?.nickname || t('invitationsPage.defaultName');
  const initialOf = (r: Row) => nameOf(r).replace(/^(Dr|Mr|Mrs|Ms|Mx|Prof)\.?\s+/i, '').charAt(0).toUpperCase();
  const daysLeft = (r: Row) => Math.max(1, Math.ceil((new Date(r.expires_at).getTime() - now) / 86_400_000));
  const sectionLabel = 'mx-1 mb-2.5 font-sans text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground';

  return (
    <main className="min-h-screen bg-background pb-16">
      <PhotoHeader
        image={heroPhoto}
        kicker={t('invitationsPage.kicker', 'Your therapist')}
        title={t('invitationsPage.title', 'Invitations')}
        subtitle={t('invitationsPage.sentTo', { email: user?.email, defaultValue: 'Sent to {{email}}' })}
        back={{ fallback: '/dashboard', label: t('invitationsPage.back', 'Back') }}
      />
      <div className="mx-auto max-w-2xl px-5 pt-6">
        {loading && (
          <div className="flex items-center justify-center py-16">
            <BrandLoader className="h-6 w-6 text-muted-foreground" />
          </div>
        )}

        {!loading && loadFailed && <LoadFailed onRetry={() => { void load(); }} className="mb-6" />}

        {!loading && !loadFailed && rows.length === 0 && (
          <div className="rounded-3xl border border-border bg-card px-6 py-10 text-center">
            <Inbox className="mx-auto h-9 w-9 text-muted-foreground" aria-hidden="true" />
            <p className="mt-3 text-muted-foreground">{t('invitationsPage.empty')}</p>
            <Button variant="outline" className="mt-4 rounded-full" onClick={() => navigate('/therapists')}>
              {t('invitationsPage.browseTherapists')}
            </Button>
          </div>
        )}

        {waiting.length > 0 && (
          <section aria-labelledby="inv-waiting">
            <h2 id="inv-waiting" className={sectionLabel}>{t('invitationsPage.waiting', 'Waiting for you')}</h2>
            <ul className="space-y-3">
              {waiting.map((r) => (
                <li key={r.id} className="rounded-3xl border border-border bg-card p-5">
                  <div className="flex items-center gap-3.5">
                    <TherapistPhotoImg
                      src={r.therapist?.public_photo_url}
                      alt=""
                      className="h-[52px] w-[52px] shrink-0 rounded-full object-cover"
                      fallback={<span className="flex h-[52px] w-[52px] shrink-0 items-center justify-center rounded-full bg-forest font-serif text-xl text-primary-foreground" aria-hidden="true">
                        {initialOf(r)}
                      </span>}
                    />
                    <div className="min-w-0">
                      <h3 className="truncate font-sans text-lg font-semibold text-foreground">{nameOf(r)}</h3>
                      {r.therapist?.public_modality && <p className="text-sm text-muted-foreground">{r.therapist.public_modality}</p>}
                    </div>
                  </div>
                  {r.message && (
                    <blockquote className="mt-4 border-l-[3px] border-forest/25 pl-3.5 text-[15px] leading-relaxed text-foreground/85">
                      {r.message}
                    </blockquote>
                  )}
                  <p className="mt-3 text-xs text-muted-foreground">
                    {t('invitationsPage.sentShort', { time: shortTime(r.created_at, say), defaultValue: 'Sent {{time}}' })}
                    {' · '}
                    {t('invitationsPage.openFor', { count: daysLeft(r), defaultValue: 'Open for {{count}} more days' })}
                  </p>
                  <Button className="mt-4 h-12 w-full rounded-full text-base" onClick={() => navigate(`/invite/${r.token}`)}>
                    {t('invitationsPage.reviewInvitation', 'Review invitation')}
                  </Button>
                  <p className="mt-2.5 text-center text-xs text-muted-foreground">
                    {t('invitationsPage.privacyNote', 'Nothing is shared until you accept. Earlier entries stay private.')}
                  </p>
                </li>
              ))}
            </ul>
          </section>
        )}

        {earlier.length > 0 && (
          <section aria-labelledby="inv-earlier" className={waiting.length > 0 ? 'mt-7' : ''}>
            <h2 id="inv-earlier" className={sectionLabel}>{t('invitationsPage.earlier', 'Earlier')}</h2>
            <ul className="overflow-hidden rounded-3xl border border-border bg-card divide-y divide-border/70">
              {earlier.map((r) => (
                <li key={r.id} className="flex items-center gap-3 px-4 py-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-muted font-serif text-base text-muted-foreground" aria-hidden="true">
                    {initialOf(r)}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold text-foreground">{nameOf(r)}</p>
                    <p className="truncate text-xs text-muted-foreground">
                      {[r.therapist?.public_modality, shortTime(r.responded_at ?? r.created_at, say)].filter(Boolean).join(' · ')}
                    </p>
                  </div>
                  <span className="shrink-0 rounded-full bg-muted px-2.5 py-1 text-xs font-semibold text-muted-foreground">
                    {t(`invitationsPage.status.${effectiveStatus(r)}`)}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </main>
  );
}
