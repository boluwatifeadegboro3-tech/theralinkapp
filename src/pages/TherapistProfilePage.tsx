import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, Check, Clock, Send, Shield, Globe, MapPin } from 'lucide-react';
import { TheralinkLogo } from '@/components/TheralinkLogo';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { MobileBottomNav } from '@/components/MobileBottomNav';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { PageLoader } from '@/components/ui/page-loader';
import { WorkingWithTherapistPanel } from '@/components/client/WorkingWithTherapistPanel';
import type { TherapistBoundaries } from '@/lib/therapistBoundaries';
import type { DiscoverableTherapist } from '@/components/findSupport/TherapistDiscoveryPanel';

export default function TherapistProfilePage() {
  const { id } = useParams<{ id: string }>();
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  const [therapist, setTherapist] = useState<DiscoverableTherapist | null>(null);
  const [boundaries, setBoundaries] = useState<TherapistBoundaries | null>(null);
  const [connectionStatus, setConnectionStatus] = useState<string | null>(null);
  const [connecting, setConnecting] = useState(false);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && !user) navigate('/auth');
  }, [user, authLoading, navigate]);

  useEffect(() => {
    if (!id) return;
    (async () => {
      setLoading(true);
      const { data } = await supabase.rpc('get_discoverable_therapists');
      const match = (data as DiscoverableTherapist[] | null)?.find((t) => t.id === id) || null;
      setTherapist(match);

      // Fetch this therapist's boundaries (readable via existing profiles RLS for authenticated users).
      const { data: b } = await supabase
        .from('profiles')
        .select('between_session_model, review_cadence, boundaries_public_note, boundaries_configured_at')
        .eq('id', id)
        .maybeSingle();
      setBoundaries((b as any) ?? null);

      setLoading(false);
    })();
  }, [id]);

  useEffect(() => {
    if (!user || !id) return;
    (async () => {
      const [{ data: tc }, { data: req }] = await Promise.all([
        supabase.from('therapist_clients').select('status').eq('therapist_user_id', id)
          .eq('client_user_id', user.id).maybeSingle(),
        supabase.from('client_requests').select('status').eq('therapist_user_id', id)
          .eq('client_user_id', user.id).eq('status', 'pending').maybeSingle(),
      ]);
      if (tc?.status === 'active') setConnectionStatus('active');
      else if (req) setConnectionStatus('pending');
    })();
  }, [id, user]);

  const handleRequestConnection = async () => {
    if (!user || !id) return;
    setConnecting(true);
    try {
      const { error } = await supabase
        .from('client_requests')
        .insert({ therapist_user_id: id, client_user_id: user.id, status: 'pending' });
      if (error) throw error;
      setConnectionStatus('pending');
      toast({ title: 'Request sent', description: 'The therapist will review your request. You can track it under Connections.' });
    } catch (error: any) {
      toast({ title: 'Error', description: error.message || 'Failed to send request.', variant: 'destructive' });
    } finally {
      setConnecting(false);
    }
  };

  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-background p-4">
        <PageLoader variant="cards" />
      </div>
    );
  }

  if (!therapist) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card>
          <CardContent className="p-8 text-center">
            <p className="text-muted-foreground mb-4">Therapist not found.</p>
            <Button variant="outline" onClick={() => navigate('/therapists')}>Back to Search</Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const displayName = therapist.public_display_name || therapist.nickname || 'Therapist';
  const photo = therapist.public_photo_url || therapist.therapist_avatar_url;
  const focusAreas = therapist.public_focus_areas || [];
  const languages = therapist.public_languages || [];
  const accepting = therapist.public_accepting_clients !== false;
  const formatLabel =
    therapist.public_session_format === 'in_person' ? 'In person'
    : therapist.public_session_format === 'online' ? 'Online'
    : therapist.public_session_format === 'both' ? 'In person & online'
    : null;

  return (
    <div className="min-h-screen flex flex-col bg-background pb-28 md:pb-0">
      <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-40">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <Link to="/dashboard" className="flex items-center gap-2">
            <TheralinkLogo size="lg" />
            <span className="text-base font-bold text-foreground">Theralink</span>
          </Link>
          <Button variant="ghost" size="sm" onClick={() => navigate('/therapists')}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Search
          </Button>
        </div>
      </header>

      <main className="flex-1 container mx-auto px-4 py-8 max-w-3xl">
        <Card className="mb-6">
          <CardContent className="p-6">
            <div className="flex items-start gap-5">
              {photo ? (
                <img
                  src={photo}
                  alt={displayName}
                  width={96}
                  height={96}
                  loading="lazy"
                  decoding="async"
                  referrerPolicy="no-referrer"
                  className="w-24 h-24 rounded-full object-cover shrink-0"
                />
              ) : (
                <div className="w-24 h-24 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                  <span className="text-3xl font-bold text-primary">{displayName[0].toUpperCase()}</span>
                </div>
              )}
              <div className="flex-1 min-w-0">
                <h1 className="text-2xl font-bold text-foreground mb-1">{displayName}</h1>
                <p className="text-sm text-muted-foreground mb-2">
                  {[therapist.public_modality, therapist.public_region].filter(Boolean).join(' · ') || 'Therapist'}
                </p>
                <div className="flex flex-wrap gap-2">
                  <Badge
                    variant={accepting ? 'default' : 'secondary'}
                    className={accepting ? 'bg-success text-success-foreground' : ''}
                  >
                    {accepting ? 'Accepting new clients' : 'Not currently accepting'}
                  </Badge>
                  {formatLabel && (
                    <Badge variant="outline" className="gap-1">
                      {therapist.public_session_format === 'online' ? <Globe className="h-3 w-3" /> : <MapPin className="h-3 w-3" />}
                      {formatLabel}
                    </Badge>
                  )}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {therapist.public_bio && (
          <Card className="mb-6">
            <CardContent className="p-6">
              <h2 className="font-semibold text-foreground mb-3">About</h2>
              <p className="text-muted-foreground whitespace-pre-line">{therapist.public_bio}</p>
            </CardContent>
          </Card>
        )}

        {focusAreas.length > 0 && (
          <Card className="mb-6">
            <CardContent className="p-6">
              <h2 className="font-semibold text-foreground mb-3">What they help with</h2>
              <div className="flex flex-wrap gap-2">
                {focusAreas.map((f) => <Badge key={f} variant="secondary">{f}</Badge>)}
              </div>
            </CardContent>
          </Card>
        )}

        {languages.length > 0 && (
          <Card className="mb-6">
            <CardContent className="p-6">
              <h2 className="font-semibold text-foreground mb-3">Languages</h2>
              <div className="flex flex-wrap gap-2">
                {languages.map((l) => <Badge key={l} variant="outline">{l}</Badge>)}
              </div>
            </CardContent>
          </Card>
        )}

        {therapist.accreditation_body && (
          <Card className="mb-6">
            <CardContent className="p-6">
              <h2 className="font-semibold text-foreground mb-3 flex items-center gap-2">
                <Shield className="h-5 w-5 text-primary" /> Accreditation
              </h2>
              <p className="text-sm text-muted-foreground">
                {therapist.accreditation_body}
                {therapist.accreditation_number ? ` · ${therapist.accreditation_number}` : ''}
              </p>
            </CardContent>
          </Card>
        )}

        <div className="mb-6">
          <WorkingWithTherapistPanel therapistName={displayName} boundaries={boundaries} />
        </div>



        <Card>
          <CardContent className="p-6">
            {connectionStatus === 'active' ? (
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-success">
                  <Check className="w-5 h-5" />
                  <span>You're connected with this therapist</span>
                </div>
                <Button variant="outline" onClick={() => navigate('/therapist')}>Go to Chat</Button>
              </div>
            ) : connectionStatus === 'pending' ? (
              <div className="flex items-center gap-2 text-warning">
                <Clock className="w-5 h-5" />
                <span>Connection request pending</span>
              </div>
            ) : (
              <div className="space-y-4">
                <Textarea
                  placeholder="Introduce yourself (optional)..."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  rows={3}
                />
                <Button
                  variant="hero"
                  className="w-full"
                  onClick={handleRequestConnection}
                  disabled={connecting || !accepting}
                >
                  {connecting ? 'Sending...' : 'Request Connection'}
                  <Send className="w-4 h-4 ml-2" />
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </main>

      <MobileBottomNav />
    </div>
  );
}
