import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { UserCheck, MessageCircle, Clock, CheckCircle2, XCircle, ChevronDown } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { useToast } from '@/hooks/use-toast';
import { WorkingWithTherapistPanel } from './WorkingWithTherapistPanel';
import type { TherapistBoundaries } from '@/lib/therapistBoundaries';


interface TherapistInfo {
  connectionId: string;
  therapistUserId: string;
  therapistName: string;
  therapistAvatar: string | null;
  therapistBio: string | null;
  status: 'pending' | 'active';
  boundaries: TherapistBoundaries | null;
}

export function MyTherapistCard() {
  const { user } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const { t } = useTranslation('common');
  const [therapist, setTherapist] = useState<TherapistInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [acting, setActing] = useState(false);

  const fetchTherapist = async () => {
    if (!user) return;
    const { data } = await supabase
      .from('therapist_clients')
      .select('id, therapist_user_id, status')
      .eq('client_user_id', user.id)
      .in('status', ['pending', 'active'])
      .order('status', { ascending: false })
      .limit(1)
      .maybeSingle();

    if (data) {
      const { data: display } = await (supabase.rpc as any)('get_connected_therapist_display', {
        p_therapist_user_id: data.therapist_user_id,
      }).maybeSingle();

      const { data: boundariesRow } = await supabase
        .from('profiles')
        .select('between_session_model, review_cadence, boundaries_public_note, boundaries_configured_at')
        .eq('id', data.therapist_user_id)
        .maybeSingle();

      setTherapist({
        connectionId: data.id,
        therapistUserId: data.therapist_user_id,
        therapistName: display?.display_name || t('myTherapist.defaultName'),
        therapistAvatar: display?.avatar_url || null,
        therapistBio: display?.bio || display?.modality || null,
        status: data.status as 'pending' | 'active',
        boundaries: (boundariesRow as any) ?? null,
      });
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchTherapist();
    if (!user) return;
    const channel = supabase
      .channel(`my-therapist-card-${user.id}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'therapist_clients',
          filter: `client_user_id=eq.${user.id}`,
        },
        () => fetchTherapist()
      )
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, [user]);

  const handleAccept = async () => {
    if (!therapist) return;
    setActing(true);
    const { error } = await supabase.rpc('respond_to_therapist_invite', {
      _connection_id: therapist.connectionId,
      _accept: true,
    });

    if (error) {
      toast({ title: t('errors.generic'), description: 'Failed to accept invitation.', variant: 'destructive' });
    } else {
      await supabase.functions.invoke('send-connection-notification', {
        body: { therapistId: therapist.therapistUserId, type: 'accepted' },
      }).catch(() => {});

      navigate('/my-therapist');
    }
    setActing(false);
  };

  const handleDecline = async () => {
    if (!therapist) return;
    setActing(true);
    const { error } = await supabase.rpc('respond_to_therapist_invite', {
      _connection_id: therapist.connectionId,
      _accept: false,
    });

    if (error) {
      toast({ title: t('errors.generic'), description: 'Failed to decline invitation.', variant: 'destructive' });
    } else {
      toast({ title: t('myTherapist.inviteDeclined') });
      await supabase.functions.invoke('send-connection-notification', {
        body: { therapistId: therapist.therapistUserId, type: 'declined' },
      }).catch(() => {});

      setTherapist(null);
    }
    setActing(false);
  };

  if (loading || !therapist) return null;

  const initials = therapist.therapistName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase() || 'T';

  return (
    <Card className="border-primary/20">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <UserCheck className="h-5 w-5 text-primary" />
          {t('myTherapist.title')}
          {therapist.status === 'pending' && (
            <Badge variant="outline" className="ml-auto border-border text-muted-foreground">
              <Clock className="h-3 w-3 mr-1" />
              {t('myTherapist.invitePending')}
            </Badge>
          )}
          {therapist.status === 'active' && (
            <Badge variant="outline" className="ml-auto border-primary text-primary">
              <CheckCircle2 className="h-3 w-3 mr-1" />
              {t('myTherapist.connected')}
            </Badge>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center gap-3">
          <Avatar className="h-12 w-12">
            {therapist.therapistAvatar && <AvatarImage src={therapist.therapistAvatar} />}
            <AvatarFallback className="bg-primary/10 text-primary font-semibold">{initials}</AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <p className="font-semibold truncate">{therapist.therapistName}</p>
            <p className="text-sm text-muted-foreground line-clamp-2">
              {therapist.therapistBio || 'Licensed Therapist'}
            </p>
          </div>
        </div>

        {therapist.status === 'pending' && (
          <div className="rounded-lg bg-muted border border-border p-3">
            <p className="text-sm text-foreground font-medium mb-1">
              {t('myTherapist.inviteReceived')}
            </p>
            <p className="text-xs text-muted-foreground">
              {t('myTherapist.inviteDesc', { name: therapist.therapistName })}
            </p>
          </div>
        )}

        <WorkingWithTherapistPanel
          therapistName={therapist.therapistName}
          boundaries={therapist.boundaries}
          compact
        />



        <div className="flex gap-2">
          {therapist.status === 'pending' && (
            <>
              <Button onClick={handleAccept} disabled={acting} className="flex-1 gap-2" size="sm">
                <CheckCircle2 className="h-4 w-4" />
                {t('myTherapist.acceptInvite')}
              </Button>
              <Button
                onClick={handleDecline}
                disabled={acting}
                variant="outline"
                className="flex-1 gap-2 border-destructive/50 text-destructive hover:bg-destructive/10"
                size="sm"
              >
                <XCircle className="h-4 w-4" />
                {t('myTherapist.decline')}
              </Button>
            </>
          )}
          {therapist.status === 'active' && (
            <Button onClick={() => navigate('/my-therapist')} className="flex-1 gap-2" size="sm">
              <MessageCircle className="h-4 w-4" />
              {t('myTherapist.viewDashboard')}
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
