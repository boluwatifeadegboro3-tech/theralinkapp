import { TherapistAvatarImage } from '@/components/common/TherapistPhoto';
import { useState, useEffect } from 'react';
import { channelId } from '@/lib/realtime';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { UserCheck, MessageCircle, Clock, CheckCircle2, XCircle, ChevronDown } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { useToast } from '@/hooks/use-toast';
import type { TherapistBoundaries } from '@/lib/therapistBoundaries';
import { DashboardCardSkeleton } from '@/components/dashboard/DashboardCardSkeleton';
import { format } from '@/lib/dateFormat';
import { useSay } from '@/i18n/plain';

// "HH:MM" (24h, as stored) -> locale-formatted clock time for display.
function formatClockTime(hhmm: string): string {
  const [h, m] = hhmm.split(':').map(Number);
  if (Number.isNaN(h) || Number.isNaN(m)) return hhmm;
  const d = new Date();
  d.setHours(h, m, 0, 0);
  return format(d, 'h:mm a');
}


interface QuietHours {
  enabled: boolean;
  start_time: string;
  end_time: string;
  timezone: string;
}

interface TherapistInfo {
  connectionId: string;
  therapistUserId: string;
  therapistName: string;
  therapistAvatar: string | null;
  therapistBio: string | null;
  status: 'pending' | 'active';
  boundaries: TherapistBoundaries | null;
  quietHours: QuietHours | null;
}

export function MyTherapistCard({
  onVisibilityChange,
}: {
  /** Lets a parent section (e.g. "Your support") hide its own header when
   * every card inside it has nothing to show. */
  onVisibilityChange?: (visible: boolean) => void;
} = {}) {
  const say = useSay();
  const { user } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const { t } = useTranslation('common');
  const [therapist, setTherapist] = useState<TherapistInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [acting, setActing] = useState(false);

  useEffect(() => {
    if (!loading) onVisibilityChange?.(therapist !== null);
  }, [loading, therapist, onVisibilityChange]);

  const fetchTherapist = async () => {
    if (!user) {
      setLoading(false);
      return;
    }
    // try/finally so a thrown network error (not just a normal {error}
    // result) can never strand `loading` true forever — that would
    // permanently withhold this card's visibility report to the "Your
    // support" section, leaving its header stuck showing with nothing
    // underneath.
    try {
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

        // Clients cannot read their therapist's profile row, so boundaries
        // come through a connection-checked function.
        const { data: boundariesRow } = await (supabase.rpc as any)('get_connected_therapist_boundaries', {
          p_therapist_user_id: data.therapist_user_id,
        });

        const quietHoursRaw = (boundariesRow as any)?.messaging_quiet_hours;
        const quietHours: QuietHours | null =
          quietHoursRaw && typeof quietHoursRaw === 'object' && quietHoursRaw.enabled
            ? {
                enabled: true,
                start_time: quietHoursRaw.start_time,
                end_time: quietHoursRaw.end_time,
                timezone: quietHoursRaw.timezone,
              }
            : null;

        setTherapist({
          connectionId: data.id,
          therapistUserId: data.therapist_user_id,
          therapistName: display?.display_name || t('myTherapist.defaultName'),
          therapistAvatar: display?.avatar_url || null,
          therapistBio: display?.bio || display?.modality || null,
          status: data.status as 'pending' | 'active',
          boundaries: (boundariesRow as any) ?? null,
          quietHours,
        });
      }
    } catch (e) {
      console.warn('MyTherapistCard fetch failed', e);
      setTherapist(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- async fetch-on-mount; setState runs after the awaited call resolves, not synchronously in the effect
    fetchTherapist();
    if (!user) return;
    const channel = supabase
      .channel(`my-therapist-card-${user.id}-${channelId()}`)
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
    try {
      // A full client list stops the connection and tells the therapist (at most once a day).
      const { data: full } = await supabase.rpc('report_client_limit_attempt' as never, { _connection_id: therapist.connectionId } as never);
      if (full) {
        toast({ title: say("You can't connect yet"), description: say("This therapist's client list is full right now, so you can't connect yet. They have been told that someone tried; please try again once they have made room."), variant: 'destructive' });
        return;
      }
      const { error } = await supabase.rpc('respond_to_therapist_invite', {
        _connection_id: therapist.connectionId,
        _accept: true,
      });

      if (error) {
        toast({ title: t('errors.generic'), description: t('myTherapist.acceptFailedDescription'), variant: 'destructive' });
      } else {
        await supabase.functions.invoke('send-connection-notification', {
          body: { therapistId: therapist.therapistUserId, type: 'accepted' },
        }).catch(() => {});

        navigate('/my-therapist');
      }
    } catch (e) {
      toast({ title: t('errors.generic'), description: t('myTherapist.acceptFailedDescription'), variant: 'destructive' });
    } finally {
      setActing(false);
    }
  };

  const handleDecline = async () => {
    if (!therapist) return;
    setActing(true);
    try {
      const { error } = await supabase.rpc('respond_to_therapist_invite', {
        _connection_id: therapist.connectionId,
        _accept: false,
      });

      if (error) {
        toast({ title: t('errors.generic'), description: t('myTherapist.declineFailedDescription'), variant: 'destructive' });
      } else {
        toast({ title: t('myTherapist.inviteDeclined') });
        await supabase.functions.invoke('send-connection-notification', {
          body: { therapistId: therapist.therapistUserId, type: 'declined' },
        }).catch(() => {});

        setTherapist(null);
      }
    } catch (e) {
      toast({ title: t('errors.generic'), description: t('myTherapist.declineFailedDescription'), variant: 'destructive' });
    } finally {
      setActing(false);
    }
  };

  if (loading) return <DashboardCardSkeleton lines={2} />;
  if (!therapist) return null;

  const initials = therapist.therapistName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase() || 'T';

  const OPEN_KEY = 'theralink_my_therapist_card_open';
  const initialOpen = therapist.status === 'pending'
    ? true
    : (() => { try { return localStorage.getItem(OPEN_KEY) === '1'; } catch { return false; } })();

  return (
    <Card className="border-primary/20">
      <Collapsible
        defaultOpen={initialOpen}
        onOpenChange={(v) => { try { localStorage.setItem(OPEN_KEY, v ? '1' : '0'); } catch {} }}
      >
        <CollapsibleTrigger asChild>
          <button type="button" className="w-full text-left" aria-label={t('myTherapist.toggleDetailsAriaLabel')}>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-3 text-base">
                <Avatar className="h-9 w-9 shrink-0">
                  <TherapistAvatarImage src={therapist.therapistAvatar} />
                  <AvatarFallback className="bg-primary/10 text-primary text-sm font-semibold">{initials}</AvatarFallback>
                </Avatar>
                <span className="flex-1 min-w-0">
                  <span className="block truncate font-semibold">{therapist.therapistName}</span>
                  <span className="block text-xs font-normal text-muted-foreground">
                    <UserCheck className="inline h-3 w-3 mr-1" />
                    {t('myTherapist.title')}
                  </span>
                </span>
                {therapist.status === 'pending' && (
                  <Badge variant="outline" className="border-border text-muted-foreground shrink-0">
                    <Clock className="h-3 w-3 mr-1" />
                    {t('myTherapist.invitePending')}
                  </Badge>
                )}
                {therapist.status === 'active' && (
                  <Badge variant="outline" className="border-primary text-primary shrink-0">
                    <CheckCircle2 className="h-3 w-3 mr-1" />
                    {t('myTherapist.connected')}
                  </Badge>
                )}
                <ChevronDown className="h-4 w-4 text-muted-foreground shrink-0 transition-transform ui-open:rotate-180 data-[state=open]:rotate-180" />
              </CardTitle>
            </CardHeader>
          </button>
        </CollapsibleTrigger>
        <CollapsibleContent>
          <CardContent className="space-y-4">
            {therapist.therapistBio && (
              <p className="text-sm text-muted-foreground line-clamp-3">{therapist.therapistBio}</p>
            )}

            {therapist.status === 'active' && therapist.quietHours && (
              <p className="text-xs text-muted-foreground flex items-center gap-1.5">
                <Clock className="h-3 w-3 shrink-0" />
                {t('communication:chatWindow.quietHoursNotice', {
                  start: formatClockTime(therapist.quietHours.start_time),
                  end: formatClockTime(therapist.quietHours.end_time),
                })}
              </p>
            )}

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
                  {t('myTherapist.messageTherapist', 'Message your therapist')}
                </Button>
              )}
            </div>
          </CardContent>
        </CollapsibleContent>
      </Collapsible>
    </Card>
  );
}

