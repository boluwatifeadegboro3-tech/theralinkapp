import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowLeft } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { TheralinkLogo } from '@/components/TheralinkLogo';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/lib/auth';
import { useToast } from '@/hooks/use-toast';
import { usePageMeta } from '@/hooks/usePageMeta';
import { PUBLIC_SHARE_META } from '@/lib/shareMeta';
import { MobileBottomNav } from '@/components/MobileBottomNav';
import { DesktopShell } from '@/components/layout/DesktopShell';
import { NextSessionPill } from '@/components/client';
import {
  TherapistDiscoveryPanel,
  type DiscoverableTherapist,
} from '@/components/findSupport/TherapistDiscoveryPanel';
import { UKDirectoriesSection } from '@/components/findSupport/UKDirectoriesSection';
import { TherapistCardShell } from '@/components/findSupport/TherapistCard';
import { TherapistMatching } from '@/components/findSupport/TherapistMatching';

// Match Find Support palette so both surfaces feel like one product.
const FOREST = 'hsl(var(--forest-soft))';
const FOREST_DEEP = 'hsl(var(--forest))';
const SAGE = 'hsl(var(--sage-soft))';
const CREAM = 'hsl(var(--cream))';
const SAGE_PALE = 'hsl(var(--sage-pale))';
const INK = 'hsl(var(--ink))';
const INK_SOFT = 'hsl(var(--ink-soft))';

function Card({
  t,
  requested,
  pending,
  onRequest,
  onCancel,
  onOpen,
}: {
  t: DiscoverableTherapist;
  requested: boolean;
  pending: boolean;
  onRequest: (id: string) => void;
  onCancel: (id: string) => void;
  onOpen: (id: string) => void;
}) {
  const { t: translate } = useTranslation('therapist');
  return (
    <TherapistCardShell
      t={t}
      onOpen={onOpen}
      footer={
        pending ? (
          <div className="grid grid-cols-2 gap-2">
            <div
              className="text-[13px] font-semibold rounded-full py-2.5 text-center"
              style={{ background: 'var(--positive-bg)', color: 'var(--positive-fg)', border: '1px solid var(--positive-border)' }}
            >
              {translate('marketplace.requested')}
            </div>
            <button
              type="button"
              onClick={() => onCancel(t.id)}
              className="w-full text-[13px] font-semibold rounded-full py-2.5 transition-all"
              style={{ background: 'hsl(var(--card))', color: 'var(--negative-fg)', border: '1px solid var(--negative-border)' }}
            >
              {translate('marketplace.cancelRequest')}
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => !requested && onRequest(t.id)}
            disabled={requested}
            className="w-full text-[13px] font-semibold rounded-full py-2.5 transition-all"
            style={
              requested
                ? { background: 'var(--positive-bg)', color: 'var(--positive-fg)', border: '1px solid var(--positive-border)' }
                : { background: FOREST_DEEP, color: 'hsl(var(--cream))', border: '1px solid transparent' }
            }
          >
            {requested ? translate('marketplace.connected') : translate('marketplace.requestSession')}
          </button>
        )
      }
    />
  );
}


export default function TherapistMarketplace() {
  usePageMeta(PUBLIC_SHARE_META['/therapists']);
  const { t } = useTranslation('therapist');
  const { toast } = useToast();
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [therapists, setTherapists] = useState<DiscoverableTherapist[]>([]);
  const [loading, setLoading] = useState(true);
  const [requestedIds, setRequestedIds] = useState<string[]>([]);
  const [pendingIds, setPendingIds] = useState<string[]>([]);

  // Always open at the top of the directory, never mid-page on the directories list.
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  useEffect(() => {
    if (!authLoading && !user) navigate('/auth');
  }, [user, authLoading, navigate]);


  useEffect(() => {
    let cancelled = false;
    (async () => {
      const { data, error } = await supabase.rpc('get_discoverable_therapists');
      if (cancelled) return;
      if (!error && data) {
        setTherapists(data as DiscoverableTherapist[]);
      } else if (error) {
        console.error('TherapistMarketplace fetch failed', error);
        toast({ title: t('marketplace.loadErrorTitle'), description: t('marketplace.loadErrorDesc'), variant: 'destructive' });
      }
      setLoading(false);
    })();
    return () => {
      cancelled = true;
    };
  }, [t, toast]);

  // Load existing connections + pending client_requests to seed state
  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    (async () => {
      const [{ data: tcs }, { data: reqs }] = await Promise.all([
        supabase.from('therapist_clients').select('therapist_user_id, status')
          .eq('client_user_id', user.id).in('status', ['pending', 'active']),
        supabase.from('client_requests').select('therapist_user_id, status')
          .eq('client_user_id', user.id).eq('status', 'pending'),
      ]);
      if (cancelled) return;
      const active = (tcs || []).map((d: any) => d.therapist_user_id);
      const pendingReqs = (reqs || []).map((d: any) => d.therapist_user_id);
      setRequestedIds([...active, ...pendingReqs]);
      setPendingIds(pendingReqs);
    })();
    return () => { cancelled = true; };
  }, [user]);

  const handleCancel = async (id: string) => {
    if (!user) return;
    const prevPending = pendingIds;
    const prevRequested = requestedIds;
    setPendingIds((p) => p.filter((x) => x !== id));
    setRequestedIds((p) => p.filter((x) => x !== id));
    const { error } = await supabase
      .from('client_requests')
      .update({ status: 'cancelled', responded_at: new Date().toISOString() })
      .eq('client_user_id', user.id)
      .eq('therapist_user_id', id)
      .eq('status', 'pending');
    if (error) {
      setPendingIds(prevPending);
      setRequestedIds(prevRequested);
      toast({ title: t('marketplace.cancelErrorTitle'), description: error.message || t('marketplace.cancelErrorDesc'), variant: 'destructive' });
    }
  };


  return (
    <div className="min-h-screen flex flex-col pb-28 md:pb-0 bg-sage-pale text-ink">
      <DesktopShell className="flex flex-col flex-1">
      <header className="border-b border-sage-soft/40 bg-cream sticky top-0 z-40">
        <div className="container mx-auto px-4 py-3 flex items-center justify-between gap-3">
          <Link to="/dashboard" className="flex items-center gap-2 min-w-0">
            <TheralinkLogo size="lg" />
            <span
              className="font-display font-light text-lg sm:text-xl truncate tracking-tight"
              style={{ color: FOREST_DEEP }}
            >
              Theralink
            </span>
          </Link>
          <Link to="/dashboard" className="shrink-0">
            <Button variant="ghost" size="sm">
              <ArrowLeft className="h-4 w-4 mr-1.5" />
              {t('marketplace.back')}
            </Button>
          </Link>
        </div>
        <div className="container mx-auto px-4 pb-3">
          <Badge variant="secondary" className="bg-forest-soft/10 text-forest">
            {t('marketplace.badge')}
          </Badge>
        </div>
      </header>

      <main className="flex-1 w-full max-w-screen-2xl mx-auto px-4 lg:px-8 py-8">
        <NextSessionPill className="mb-5" />

        <div className="mb-6">
          <h1
            className="leading-tight mb-2"
            style={{
              fontFamily: "var(--font-display)",
              color: FOREST_DEEP,
              fontSize: 'clamp(28px, 4vw, 36px)',
            }}
          >
            {t('marketplace.heading')}
          </h1>
          <p className="text-[15px]" style={{ color: INK_SOFT }}>
            {t('marketplace.subtitle')}
          </p>
        </div>

        <h2 className="sr-only">{t('marketplace.therapistsHeading')}</h2>
        {!loading && <TherapistMatching therapists={therapists} onOpen={id => navigate(`/therapists/${id}`)} />}
        <TherapistDiscoveryPanel
          therapists={therapists}
          loading={loading}
          ink={INK}
          inkSoft={INK_SOFT}
          forestDeep={FOREST_DEEP}
          sage={SAGE}
          cream={CREAM}
          renderCard={(t) => (
            <Card
              key={t.id}
              t={t}
              requested={requestedIds.includes(t.id)}
              pending={pendingIds.includes(t.id)}
              onRequest={(id) => navigate(`/therapists/${id}?request=1`)}
              onCancel={handleCancel}
              onOpen={(id) => navigate(`/therapists/${id}`)}
            />
          )}
        />

        <div className="mt-16">
          <UKDirectoriesSection
            forestDeep={FOREST_DEEP}
            forest={FOREST}
            sage={SAGE}
            cream={CREAM}
            ink={INK}
            inkSoft={INK_SOFT}
          />
        </div>
      </main>

      {pendingIds.length > 0 && (
        <div className="fixed bottom-24 md:bottom-8 left-1/2 -translate-x-1/2 z-40">
          <Link
            to="/my-therapist"
            className="inline-flex items-center gap-2 rounded-full px-5 py-3 text-sm font-semibold shadow-large"
            style={{ background: FOREST_DEEP, color: 'hsl(var(--cream))' }}
          >
            <span
              className="inline-flex items-center justify-center rounded-full text-xs"
              style={{ background: 'rgba(255,255,255,0.2)', width: 22, height: 22 }}
            >
              {pendingIds.length}
            </span>
            {t('marketplace.viewPendingRequests')}
          </Link>
        </div>
      )}
      </DesktopShell>

      <MobileBottomNav />
    </div>
  );
}

