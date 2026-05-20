import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { TheralinkLogo } from '@/components/TheralinkLogo';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/lib/auth';
import { MobileBottomNav } from '@/components/MobileBottomNav';
import {
  TherapistDiscoveryPanel,
  type DiscoverableTherapist,
} from '@/components/findSupport/TherapistDiscoveryPanel';
import { UKDirectoriesSection } from '@/components/findSupport/UKDirectoriesSection';

// Match Find Support palette so both surfaces feel like one product.
const FOREST = '#3a5a4a';
const FOREST_DEEP = '#2d4a3a';
const SAGE = '#a8c0a0';
const CREAM = '#f7f4ef';
const SAGE_PALE = '#e8efe8';
const INK = '#2d2d2d';
const INK_SOFT = '#5a5a5a';

function Initials({ name }: { name: string }) {
  const initial = (name || '?').trim().charAt(0).toUpperCase();
  return (
    <div
      className="w-14 h-14 rounded-full flex items-center justify-center shrink-0"
      style={{
        background: `linear-gradient(135deg, ${SAGE} 0%, ${FOREST} 100%)`,
        color: CREAM,
        fontFamily: "'Cormorant Garamond', serif",
        fontSize: 24,
      }}
    >
      {initial}
    </div>
  );
}

function Card({
  t,
  onOpen,
}: {
  t: DiscoverableTherapist;
  onOpen: (id: string) => void;
}) {
  const name = t.public_display_name || t.nickname || 'Therapist';
  return (
    <button
      type="button"
      onClick={() => onOpen(t.id)}
      className="text-left rounded-2xl p-5 transition-shadow hover:shadow-md"
      style={{
        background: CREAM,
        border: `1px solid ${SAGE}55`,
        fontFamily: "'Outfit', sans-serif",
        color: INK,
      }}
    >
      <div className="flex gap-4 mb-3">
        {t.therapist_avatar_url || t.public_photo_url ? (
          <img
            src={t.therapist_avatar_url || t.public_photo_url || ''}
            alt={name}
            className="w-14 h-14 rounded-full object-cover shrink-0"
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
          />
        ) : (
          <Initials name={name} />
        )}
        <div className="min-w-0 flex-1">
          <h3
            className="text-[20px] leading-tight truncate"
            style={{ fontFamily: "'Cormorant Garamond', serif", color: FOREST_DEEP }}
          >
            {name}
          </h3>
          <p className="text-[13px] mt-0.5" style={{ color: INK_SOFT }}>
            {[t.public_modality, t.public_region].filter(Boolean).join(' · ') || 'Therapist'}
          </p>
        </div>
      </div>

      {t.public_bio && (
        <p className="text-[14px] leading-relaxed line-clamp-3" style={{ color: INK }}>
          {t.public_bio}
        </p>
      )}
    </button>
  );
}

export default function TherapistMarketplace() {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [therapists, setTherapists] = useState<DiscoverableTherapist[]>([]);
  const [loading, setLoading] = useState(true);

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
              THERALINK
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

      <main className="flex-1 container mx-auto px-4 py-8 max-w-5xl">
        <div className="mb-6">
          <h1
            className="leading-tight mb-2"
            style={{
              fontFamily: "'Cormorant Garamond', serif",
              color: FOREST_DEEP,
              fontSize: 'clamp(28px, 4vw, 36px)',
            }}
          >
            Find Your Therapist
          </h1>
          <p className="text-[15px]" style={{ color: INK_SOFT }}>
            Search the therapists on Theralink who are open to new clients.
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
            <Card key={t.id} t={t} onOpen={(id) => navigate(`/therapists/${id}`)} />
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


      <MobileBottomNav />
    </div>
  );
}
