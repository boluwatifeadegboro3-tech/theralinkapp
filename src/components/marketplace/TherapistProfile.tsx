import { useState, useEffect } from 'react';
import { Check, Clock, Send, MessageCircle } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { useToast } from '@/hooks/use-toast';
import { TherapistReviews } from './TherapistReviews';
import { formatRate } from '@/lib/currencyUtils';
import { useTranslation } from 'react-i18next';

interface TherapistProfileProps {
  therapistId: string;
  onClose: () => void;
  onRefresh: () => void;
}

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

export function TherapistProfile({ therapistId, onClose, onRefresh }: TherapistProfileProps) {
  const { t } = useTranslation('therapist');
  const { user } = useAuth();
  const { toast } = useToast();
  const [therapist, setTherapist] = useState<TherapistDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [connectionStatus, setConnectionStatus] = useState<string | null>(null);
  const [connecting, setConnecting] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetchTherapist();
    checkConnection();
  }, [therapistId]);

  const fetchTherapist = async () => {
    setLoading(true);
    // Use secure view that excludes email
    const { data, error } = await supabase
      .from('therapist_profiles_public')
      .select('id, nickname, therapist_bio, therapist_specialties, therapist_hourly_rate, therapist_available, therapist_verified, therapist_avatar_url, therapist_currency')
      .eq('id', therapistId)
      .single();

    if (data) {
      setTherapist(data);
    }
    setLoading(false);
  };

  const checkConnection = async () => {
    if (!user) return;

    const { data } = await supabase
      .from('therapist_clients')
      .select('status')
      .eq('therapist_user_id', therapistId)
      .eq('client_user_id', user.id)
      .single();

    if (data) {
      setConnectionStatus(data.status);
    }
  };

  const handleRequestConnection = async () => {
    if (!user) return;

    setConnecting(true);
    try {
      // Create connection request
      const { error: connectionError } = await supabase
        .from('therapist_clients')
        .insert({
          therapist_user_id: therapistId,
          client_user_id: user.id,
          status: 'pending',
        });

      if (connectionError) throw connectionError;

      // If there's an intro message, we could send it here
      // For now, just update status
      setConnectionStatus('pending');
      
      toast({
        title: 'Request sent!',
        description: 'The therapist will review your connection request.',
      });

      onRefresh();
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to send request.',
        variant: 'destructive',
      });
    } finally {
      setConnecting(false);
    }
  };

  if (loading || !therapist) {
    return (
      <Dialog open onOpenChange={onClose}>
        <DialogContent className="max-w-2xl">
          <div className="animate-pulse space-y-4">
            <div className="h-20 w-20 rounded-full bg-muted mx-auto" />
            <div className="h-6 bg-muted rounded w-1/2 mx-auto" />
            <div className="h-4 bg-muted rounded w-3/4 mx-auto" />
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  const displayName = therapist.nickname || 'Therapist';
  const specialties = therapist.therapist_specialties || [];

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="sr-only">Therapist Profile</DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Header */}
          <div className="flex items-start gap-4">
            {therapist.therapist_avatar_url ? (
              <img
                src={therapist.therapist_avatar_url}
                alt={displayName}
                width={80}
                height={80}
                loading="lazy"
                decoding="async"
                referrerPolicy="no-referrer"
                className="w-20 h-20 rounded-full object-cover"
              />
            ) : (
              <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center">
                <span className="text-2xl font-bold text-primary">
                  {displayName[0].toUpperCase()}
                </span>
              </div>
            )}

            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <h2 className="text-xl font-bold">{displayName}</h2>
                {therapist.therapist_verified && (
                  <Badge className="bg-success text-success-foreground">
                    <Check className="w-3 h-3 mr-1" />
                    Verified
                  </Badge>
                )}
              </div>

              {therapist.therapist_hourly_rate && (
                <p className="text-lg font-semibold text-primary">
                  {formatRate(therapist.therapist_hourly_rate, therapist.therapist_currency)}/session
                </p>
              )}

              <Badge 
                variant={therapist.therapist_available ? 'default' : 'secondary'}
                className={`mt-2 ${therapist.therapist_available ? 'bg-success text-success-foreground' : ''}`}
              >
                {therapist.therapist_available ? 'Accepting New Clients' : 'Not Currently Available'}
              </Badge>
            </div>
          </div>

          {/* Specialties */}
          {specialties.length > 0 && (
            <div>
              <h3 className="font-semibold mb-2">Specialties</h3>
              <div className="flex flex-wrap gap-2">
                {specialties.map((specialty) => (
                  <Badge key={specialty} variant="secondary">
                    {specialty}
                  </Badge>
                ))}
              </div>
            </div>
          )}

          {/* Bio */}
          {therapist.therapist_bio && (
            <div>
              <h3 className="font-semibold mb-2">About</h3>
              <p className="text-muted-foreground whitespace-pre-line">
                {therapist.therapist_bio}
              </p>
            </div>
          )}

          {/* Reviews */}
          <TherapistReviews therapistId={therapistId} />

          {/* Connection Action */}
          <div className="pt-4 border-t">
            {connectionStatus === 'active' ? (
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-success">
                  <Check className="w-5 h-5" />
                  <span>You're connected with this therapist</span>
                </div>
                <Button variant="outline" onClick={onClose}>
                  <MessageCircle className="w-4 h-4 mr-2" />
                  Go to Chat
                </Button>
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
                  <Send className="w-4 h-4" />
                </Button>
              </div>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
