import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { TheralinkLogo } from '@/components/TheralinkLogo';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/lib/auth';
import { MobileBottomNav } from '@/components/MobileBottomNav';
import { NextSessionPill } from '@/components/client';
import {
  TherapistDiscoveryPanel,
  type DiscoverableTherapist,
} from '@/components/findSupport/TherapistDiscoveryPanel';
import { UKDirectoriesSection } from '@/components/findSupport/UKDirectoriesSection';
import { LgbtqAffirmingBadge } from '@/components/therapist/LgbtqAffirmingBadge';

// Match Find Support palette so both surfaces feel like one product.
const FOREST = '#3a5a4a';
const FOREST_DEEP = '#2d4a3a';
const SAGE = '#a8c0a0';
const CREAM = 'hsl(var(--cream))';
const SAGE_PALE = '#e8efe8';
const INK = '#2d2d2d';
const INK_SOFT = '#5a5a5a';

const AVATAR_COLORS = ['#7ec8a4', '#a4b8c4', '#c4a4b8', '#c4b8a4', '#a4c4b0', '#b8a4c4'];
function avatarColorFor(id: string) {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0;
  return AVATAR_COLORS[h % AVATAR_COLORS.length];
}
function initialsOf(name: string) {
  return name.split(' ').filter(Boolean).slice(0, 2).map((n) => n[0]?.toUpperCase()).join('') || '?';
}

function Avatar({ name, src, id, size = 52 }: { name: string; src?: string | null; id: string; size?: number }) {
  if (src) {
    return (
      <img
        src={src}
        alt={name}
        className="rounded-full object-cover shrink-0"
        style={{ width: size, height: size }}
        loading="lazy"
        decoding="async"
        referrerPolicy="no-referrer"
      />
    );
  }
  return (
    <div
      className="rounded-full flex items-center justify-center shrink-0 text-cream font-semibold"
      style={{
        width: size,
        height: size,
        background: avatarColorFor(id),
        fontSize: size * 0.36,
        fontFamily: "'Cormorant Garamond', serif",
      }}
    >
      {initialsOf(name)}
    </div>
  );
}

function Tag({ label }: { label: string }) {
  return (
    <span
      className="text-[11px] font-medium rounded-full px-2.5 py-1"
      style={{ background: '#f0ece3', border: '1px solid #e4dfd6', color: '#5a564e' }}
    >
      {label}
    </span>
  );
}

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
  const name = t.public_display_name || t.nickname || 'Therapist';
  const tags = (t.public_focus_areas || []).slice(0, 3);
  const availability =
    t.public_accepting_clients === false ? 'Currently full' : 'Accepting new clients';
  return (
    <div
      className="rounded-[20px] p-5 transition-shadow hover:shadow-md"
      style={{ background: '#fff', border: '1px solid #ece9e0' }}
    >
      <button
        type="button"
        onClick={() => onOpen(t.id)}
        className="text-left w-full"
      >
        <div className="flex gap-3 mb-3">
          <Avatar name={name} src={t.therapist_avatar_url || t.public_photo_url} id={t.id} />
          <div className="min-w-0 flex-1">
            <h3
              className="text-[17px] leading-tight font-semibold truncate"
              style={{ color: '#1a1a14' }}
            >
              {name}
            </h3>
            <p className="text-[12px] mt-0.5" style={{ color: INK_SOFT }}>
              {[t.public_modality, t.public_region].filter(Boolean).join(' · ') || 'Therapist'}
            </p>
            {t.lgbtq_affirming && (
              <div className="mt-1.5">
                <LgbtqAffirmingBadge compact />
              </div>
            )}
            {tags.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mt-2">
                {tags.map((tg) => <Tag key={tg} label={tg} />)}
              </div>
            )}
          </div>
        </div>

        {t.public_bio && (
          <p className="text-[13.5px] leading-relaxed line-clamp-2 mb-3" style={{ color: INK }}>
            {t.public_bio}
          </p>
        )}

        <p className="text-[12px] mb-3" style={{ color: FOREST_DEEP }}>
          {availability}
        </p>
      </button>

      {pending ? (
        <div className="grid grid-cols-2 gap-2">
          <div
            className="text-[13px] font-semibold rounded-full py-2.5 text-center"
            style={{ background: '#eef6f1', color: '#4a7a65', border: '1px solid #c8e0d4' }}
          >
            Requested ✓
          </div>
          <button
            type="button"
            onClick={() => onCancel(t.id)}
            className="w-full text-[13px] font-semibold rounded-full py-2.5 transition-all"
            style={{ background: '#fff', color: '#8a5a5a', border: '1px solid #e4c8c8' }}
          >
            Cancel request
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
              ? { background: '#eef6f1', color: '#4a7a65', border: '1px solid #c8e0d4' }
              : { background: FOREST_DEEP, color: 'hsl(var(--cream))', border: '1px solid transparent' }
          }
        >
          {requested ? 'Connected ✓' : 'Request session'}
        </button>
      )}
    </div>
  );
}


export default function TherapistMarketplace() {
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
      if (!error && data) setTherapists(data as DiscoverableTherapist[]);
      setLoading(false);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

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

  const handleRequest = async (id: string) => {
    if (!user) return;
    setRequestedIds((prev) => [...prev, id]);
    setPendingIds((prev) => [...prev, id]);
    // Insert into client_requests. Trigger will notify the therapist in-app + audit history.
    const { error } = await supabase.from('client_requests').insert({
      therapist_user_id: id,
      client_user_id: user.id,
      status: 'pending',
    });
    if (error) {
      setRequestedIds((prev) => prev.filter((x) => x !== id));
      setPendingIds((prev) => prev.filter((x) => x !== id));
      return;
    }
    // Best-effort email notification to the therapist.
    try {
      const [{ data: therapistProfile }, { data: clientProfile }] = await Promise.all([
        supabase.from('profiles').select('email, nickname').eq('id', id).single(),
        supabase.from('profiles').select('nickname, email').eq('id', user.id).single(),
      ]);
      if (therapistProfile?.email) {
        await supabase.functions.invoke('send-transactional-email', {
          body: {
            templateName: 'therapist-new-connection-request',
            recipientEmail: therapistProfile.email,
            idempotencyKey: `connection-request-${user.id}-${id}`,
            templateData: {
              therapistName: therapistProfile.nickname || 'there',
              clientName: clientProfile?.nickname || 'A new client',
              clientEmail: clientProfile?.email || '',
              openUrl: 'https://theralinkapp.me/therapist?tab=requests',
            },
          },
        });
      }
    } catch (_) { /* non-blocking */ }
  };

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
    }
  };


  return (
    <div
      className="min-h-screen flex flex-col pb-28 md:pb-0"
      style={{ background: SAGE_PALE, color: INK, fontFamily: "'Outfit', sans-serif" }}
    >
      <header
        className="border-b sticky top-0 z-40"
        style={{ borderColor: `${SAGE}66`, background: CREAM }}
      >
        <div className="container mx-auto px-4 py-3 flex items-center justify-between gap-3">
          <Link to="/dashboard" className="flex items-center gap-2 min-w-0">
            <TheralinkLogo size="lg" />
            <span
              className="text-lg sm:text-xl font-semibold truncate"
              style={{ color: FOREST_DEEP, letterSpacing: '0.02em' }}
            >
              Theralink
            </span>
          </Link>
          <Link to="/dashboard" className="shrink-0">
            <Button variant="ghost" size="sm">
              <ArrowLeft className="h-4 w-4 mr-1.5" />
              Back
            </Button>
          </Link>
        </div>
        <div className="container mx-auto px-4 pb-3">
          <Badge
            variant="secondary"
            style={{ background: `${FOREST}1a`, color: FOREST_DEEP }}
          >
            Find a Therapist
          </Badge>
        </div>
      </header>

      <main className="flex-1 w-full max-w-screen-2xl mx-auto px-4 lg:px-8 py-8">
        <NextSessionPill className="mb-5" />

        <div className="mb-6">
          <h1
            className="leading-tight mb-2"
            style={{
              fontFamily: "'Cormorant Garamond', serif",
              color: FOREST_DEEP,
              fontSize: 'clamp(28px, 4vw, 36px)',
            }}
          >
            Find Support
          </h1>
          <p className="text-[15px]" style={{ color: INK_SOFT }}>
            Browse vetted therapists and request a session.
          </p>
        </div>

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
              onRequest={handleRequest}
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
            View pending requests
          </Link>
        </div>
      )}

      <MobileBottomNav />
    </div>
  );
}

