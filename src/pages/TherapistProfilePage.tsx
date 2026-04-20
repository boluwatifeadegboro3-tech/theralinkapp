import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, Check, Clock, Send, Star, GraduationCap, Shield } from 'lucide-react';
import { TheralinkLogo } from '@/components/TheralinkLogo';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { MobileBottomNav } from '@/components/MobileBottomNav';
import { TherapistReviews } from '@/components/marketplace/TherapistReviews';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { PageLoader } from '@/components/ui/page-loader';
import { formatRate } from '@/lib/currencyUtils';

interface TherapistDetails {
  id: string;
  nickname: string | null;
  therapist_bio: string | null;
  therapist_specialties: string[] | null;
  therapist_hourly_rate: number | null;
  therapist_available: boolean;
  therapist_verified: boolean;
  therapist_avatar_url: string | null;
  therapist_currency: string | null;
}

interface Credentials {
  license_type: string | null;
  license_state: string | null;
  degree: string | null;
  institution: string | null;
  additional_certifications: string[] | null;
}

export default function TherapistProfilePage() {
  const { id } = useParams<{ id: string }>();
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  const [therapist, setTherapist] = useState<TherapistDetails | null>(null);
  const [credentials, setCredentials] = useState<Credentials | null>(null);
  const [connectionStatus, setConnectionStatus] = useState<string | null>(null);
  const [connecting, setConnecting] = useState(false);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/auth');
    }
  }, [user, authLoading, navigate]);

  useEffect(() => {
    if (id) {
      fetchTherapist();
      fetchCredentials();
      checkConnection();
    }
  }, [id, user]);

  const fetchTherapist = async () => {
    setLoading(true);
  const { data } = await supabase
      .from('therapist_profiles_public')
      .select('id, nickname, therapist_bio, therapist_specialties, therapist_hourly_rate, therapist_available, therapist_verified, therapist_avatar_url, therapist_currency')
      .eq('id', id!)
      .single();
    if (data) setTherapist(data);
    setLoading(false);
  };

  const fetchCredentials = async () => {
    const { data } = await supabase
      .from('therapist_credentials_public' as any)
      .select('license_type, license_state, degree, institution, additional_certifications')
      .eq('therapist_user_id', id!)
      .maybeSingle();
    if (data) setCredentials(data as any);
  };

  const checkConnection = async () => {
    if (!user) return;
    const { data } = await supabase
      .from('therapist_clients')
      .select('status')
      .eq('therapist_user_id', id!)
      .eq('client_user_id', user.id)
      .maybeSingle();
    if (data) setConnectionStatus(data.status);
  };

  const handleRequestConnection = async () => {
    if (!user) return;
    setConnecting(true);
    try {
      const { error } = await supabase
        .from('therapist_clients')
        .insert({
          therapist_user_id: id!,
          client_user_id: user.id,
          status: 'pending',
        });
      if (error) throw error;
      setConnectionStatus('pending');
      toast({ title: 'Request sent!', description: 'The therapist will review your connection request.' });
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

  const displayName = therapist.nickname || 'Therapist';
  const specialties = therapist.therapist_specialties || [];

  return (
    <div className="min-h-screen flex flex-col bg-background pb-28 md:pb-0">
      {/* Header */}
      <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-40">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link to="/dashboard" className="flex items-center gap-2">
              <TheralinkLogo size="lg" />
              <span className="text-base font-bold text-foreground">Theralink</span>
            </Link>
          </div>
          <Button variant="ghost" size="sm" onClick={() => navigate('/therapists')}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Search
          </Button>
        </div>
      </header>

      <main className="flex-1 container mx-auto px-4 py-8 max-w-3xl">
        {/* Profile Header */}
        <Card className="mb-6">
          <CardContent className="p-6">
            <div className="flex items-start gap-5">
              {therapist.therapist_avatar_url ? (
                <img
                  src={therapist.therapist_avatar_url}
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
                <div className="flex items-center gap-2 mb-1">
                  <h1 className="text-2xl font-bold text-foreground">{displayName}</h1>
                  {therapist.therapist_verified && (
                    <Badge className="bg-success text-success-foreground">
                      <Check className="w-3 h-3 mr-1" />
                      Verified
                    </Badge>
                  )}
                </div>
                {therapist.therapist_hourly_rate && (
                  <p className="text-lg font-semibold text-primary mb-2">{formatRate(therapist.therapist_hourly_rate, therapist.therapist_currency)}/session</p>
                )}
                <Badge variant={therapist.therapist_available ? 'default' : 'secondary'}
                  className={therapist.therapist_available ? 'bg-success text-success-foreground' : ''}>
                  {therapist.therapist_available ? 'Accepting New Clients' : 'Not Currently Available'}
                </Badge>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Specialties */}
        {specialties.length > 0 && (
          <Card className="mb-6">
            <CardContent className="p-6">
              <h2 className="font-semibold text-foreground mb-3">Specialties</h2>
              <div className="flex flex-wrap gap-2">
                {specialties.map((s) => (
                  <Badge key={s} variant="secondary">{s}</Badge>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Bio */}
        {therapist.therapist_bio && (
          <Card className="mb-6">
            <CardContent className="p-6">
              <h2 className="font-semibold text-foreground mb-3">About</h2>
              <p className="text-muted-foreground whitespace-pre-line">{therapist.therapist_bio}</p>
            </CardContent>
          </Card>
        )}

        {/* Qualifications */}
        {credentials && (
          <Card className="mb-6">
            <CardContent className="p-6">
              <h2 className="font-semibold text-foreground mb-4 flex items-center gap-2">
                <GraduationCap className="h-5 w-5 text-primary" />
                Qualifications
              </h2>
              <div className="grid sm:grid-cols-2 gap-4">
                {credentials.license_type && (
                  <div>
                    <p className="text-sm text-muted-foreground">License Type</p>
                    <p className="font-medium text-foreground">{credentials.license_type}</p>
                  </div>
                )}
                {credentials.license_state && (
                  <div>
                    <p className="text-sm text-muted-foreground">License State</p>
                    <p className="font-medium text-foreground">{credentials.license_state}</p>
                  </div>
                )}
                {credentials.degree && (
                  <div>
                    <p className="text-sm text-muted-foreground">Degree</p>
                    <p className="font-medium text-foreground">{credentials.degree}</p>
                  </div>
                )}
                {credentials.institution && (
                  <div>
                    <p className="text-sm text-muted-foreground">Institution</p>
                    <p className="font-medium text-foreground">{credentials.institution}</p>
                  </div>
                )}
              </div>
              {credentials.additional_certifications && credentials.additional_certifications.length > 0 && (
                <div className="mt-4">
                  <p className="text-sm text-muted-foreground mb-2">Additional Certifications</p>
                  <div className="flex flex-wrap gap-2">
                    {credentials.additional_certifications.map((cert, i) => (
                      <Badge key={i} variant="outline" className="gap-1">
                        <Shield className="h-3 w-3" />
                        {cert}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Reviews */}
        <Card className="mb-6">
          <CardContent className="p-6">
            <TherapistReviews therapistId={id!} />
          </CardContent>
        </Card>

        {/* Connection Action */}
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
                  disabled={connecting || !therapist.therapist_available}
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
