import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, MessageCircle, BookOpen, Video, CheckCircle2, Clock, AlertCircle, UserCheck, ExternalLink, Calendar } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { ChatDrawer, VideoSessionCard } from '@/components/communication';
import { useVideoSessions } from '@/hooks/useVideoSessions';

interface TherapistConnection {
  connectionId: string;
  therapistUserId: string;
  therapistName: string;
  therapistAvatar: string | null;
  therapistBio: string | null;
  therapistSpecialties: string[] | null;
  connectedAt: string | null;
}

interface Assignment {
  id: string;
  title: string;
  instructions: string | null;
  assignment_type: string;
  status: string;
  due_date: string | null;
  created_at: string;
}

export default function MyTherapist() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { t } = useTranslation('common');

  const [connection, setConnection] = useState<TherapistConnection | null>(null);
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [loading, setLoading] = useState(true);
  const [chatOpen, setChatOpen] = useState(false);

  // Always called at top-level — uses connectionId once resolved
  const { sessions, loading: sessionsLoading, getJitsiUrl } = useVideoSessions({
    therapistClientId: connection?.connectionId,
  });

  useEffect(() => {
    if (!user) return;
    fetchConnection();
  }, [user]);



  const fetchConnection = async () => {
    if (!user) return;
    setLoading(true);

    const { data: connData } = await supabase
      .from('therapist_clients')
      .select('id, therapist_user_id, connected_at')
      .eq('client_user_id', user.id)
      .eq('status', 'active')
      .maybeSingle();

    if (!connData) {
      setLoading(false);
      return;
    }

    const { data: profile } = await supabase
      .from('therapist_profiles_public')
      .select('id, nickname, therapist_bio, therapist_avatar_url, therapist_specialties')
      .eq('id', connData.therapist_user_id)
      .maybeSingle();

    setConnection({
      connectionId: connData.id,
      therapistUserId: connData.therapist_user_id,
      therapistName: profile?.nickname || t('myTherapist.defaultName'),
      therapistAvatar: profile?.therapist_avatar_url || null,
      therapistBio: profile?.therapist_bio || null,
      therapistSpecialties: profile?.therapist_specialties || null,
      connectedAt: connData.connected_at,
    });

    const { data: assignmentsData } = await supabase
      .from('therapist_assignments')
      .select('id, title, instructions, assignment_type, status, due_date, created_at')
      .eq('client_id', user.id)
      .order('created_at', { ascending: false });

    if (assignmentsData) setAssignments(assignmentsData);

    setLoading(false);
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'completed':
        return <Badge className="bg-primary/15 text-primary border-primary/30"><CheckCircle2 className="h-3 w-3 mr-1" />{t('myTherapist.statusCompleted')}</Badge>;
      case 'in_progress':
        return <Badge variant="outline" className="border-amber-500/50 text-amber-600 dark:text-amber-400"><Clock className="h-3 w-3 mr-1" />{t('myTherapist.statusInProgress')}</Badge>;
      default:
        return <Badge variant="outline" className="border-border text-muted-foreground"><AlertCircle className="h-3 w-3 mr-1" />{t('myTherapist.statusPending')}</Badge>;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
      </div>
    );
  }

  if (!connection) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center gap-4 p-8 text-center">
        <UserCheck className="h-12 w-12 text-muted-foreground" />
        <h2 className="text-xl font-semibold">{t('myTherapist.noConnection')}</h2>
        <p className="text-muted-foreground max-w-sm">{t('myTherapist.noConnectionDesc')}</p>
        <Button onClick={() => navigate('/dashboard')} variant="outline">
          <ArrowLeft className="h-4 w-4 mr-2" />
          {t('myTherapist.backToDashboard')}
        </Button>
      </div>
    );
  }

  const initials = connection.therapistName.slice(0, 2).toUpperCase();

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border/30 bg-card/50 backdrop-blur-sm sticky top-0 z-40">
        <div className="container mx-auto px-4 py-3 flex items-center gap-3">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate('/dashboard')}
            className="gap-2 text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="h-4 w-4" />
            <span className="hidden sm:inline">{t('myTherapist.backToDashboard')}</span>
          </Button>
          <h1 className="font-semibold text-foreground">{t('myTherapist.title')}</h1>
        </div>
      </header>

      <main className="container mx-auto px-4 py-6 max-w-3xl space-y-6">
        {/* Therapist profile card */}
        <Card className="border-primary/20 bg-card">
          <CardContent className="p-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
              <Avatar className="h-16 w-16 shrink-0">
                {connection.therapistAvatar && <AvatarFallback className="bg-primary/10 text-primary text-xl font-bold">{initials}</AvatarFallback>}
                <AvatarImage src={connection.therapistAvatar || ''} />
                <AvatarFallback className="bg-primary/10 text-primary text-xl font-bold">{initials}</AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2 mb-1">
                  <h2 className="text-xl font-bold text-foreground">{connection.therapistName}</h2>
                  <Badge className="bg-primary/15 text-primary border-primary/30">
                    <CheckCircle2 className="h-3 w-3 mr-1" />
                    {t('myTherapist.connected')}
                  </Badge>
                </div>
                {connection.therapistBio && (
                  <p className="text-sm text-muted-foreground line-clamp-2">{connection.therapistBio}</p>
                )}
                {connection.therapistSpecialties && connection.therapistSpecialties.length > 0 && (
                  <div className="flex flex-wrap gap-1 mt-2">
                    {connection.therapistSpecialties.slice(0, 3).map(s => (
                      <Badge key={s} variant="secondary" className="text-xs">{s}</Badge>
                    ))}
                  </div>
                )}
                {connection.connectedAt && (
                  <p className="text-xs text-muted-foreground mt-2">
                    {t('myTherapist.connectedSince', {
                      date: new Date(connection.connectedAt).toLocaleDateString()
                    })}
                  </p>
                )}
              </div>
              <Button
                onClick={() => setChatOpen(true)}
                className="gap-2 shrink-0 w-full sm:w-auto"
              >
                <MessageCircle className="h-4 w-4" />
                {t('myTherapist.messageBtn')}
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Tabs: exercises + sessions */}
        <Tabs defaultValue="exercises">
          <TabsList className="w-full">
            <TabsTrigger value="exercises" className="flex-1 gap-2">
              <BookOpen className="h-4 w-4" />
              {t('myTherapist.exercises')}
            </TabsTrigger>
            <TabsTrigger value="sessions" className="flex-1 gap-2">
              <Video className="h-4 w-4" />
              {t('myTherapist.sessions')}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="exercises" className="space-y-3 mt-4">
            {assignments.length === 0 ? (
              <Card className="border-dashed">
                <CardContent className="p-8 text-center">
                  <BookOpen className="h-8 w-8 text-muted-foreground mx-auto mb-3" />
                  <p className="text-muted-foreground">{t('myTherapist.noExercises')}</p>
                </CardContent>
              </Card>
            ) : (
              assignments.map(a => (
                <Card key={a.id} className="border-border/50">
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-foreground">{a.title}</p>
                        {a.instructions && (
                          <p className="text-sm text-muted-foreground mt-1 line-clamp-2">{a.instructions}</p>
                        )}
                        {a.due_date && (
                          <p className="text-xs text-muted-foreground mt-2">
                            {t('myTherapist.dueDate', { date: new Date(a.due_date).toLocaleDateString() })}
                          </p>
                        )}
                      </div>
                      <div className="shrink-0">{getStatusBadge(a.status)}</div>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </TabsContent>

          <TabsContent value="sessions" className="mt-4 space-y-3">
            {sessionsLoading ? (
              <div className="flex items-center justify-center py-8">
                <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary" />
              </div>
            ) : sessions.length === 0 ? (
              <Card className="border-dashed">
                <CardContent className="p-8 text-center">
                  <Video className="h-8 w-8 text-muted-foreground mx-auto mb-3" />
                  <p className="text-muted-foreground">{t('myTherapist.noSessions')}</p>
                </CardContent>
              </Card>
            ) : (
              <>
                {sessions.filter(s => s.status === 'scheduled' && new Date(s.scheduled_for) > new Date()).length > 0 && (
                  <div>
                    <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">Upcoming</p>
                    <div className="space-y-2">
                      {sessions
                        .filter(s => s.status === 'scheduled' && new Date(s.scheduled_for) > new Date())
                        .map(session => (
                          <VideoSessionCard
                            key={session.id}
                            session={session}
                            onJoin={(roomName) => window.open(getJitsiUrl(roomName), '_blank')}
                            showCancelButton={false}
                          />
                        ))}
                    </div>
                  </div>
                )}
                {sessions.filter(s => s.status !== 'scheduled' || new Date(s.scheduled_for) <= new Date()).length > 0 && (
                  <div>
                    <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">Past</p>
                    <div className="space-y-2">
                      {sessions
                        .filter(s => s.status !== 'scheduled' || new Date(s.scheduled_for) <= new Date())
                        .map(session => (
                          <VideoSessionCard
                            key={session.id}
                            session={session}
                            onJoin={(roomName) => window.open(getJitsiUrl(roomName), '_blank')}
                            showCancelButton={false}
                          />
                        ))}
                    </div>
                  </div>
                )}
              </>
            )}
          </TabsContent>

        </Tabs>
      </main>

      <ChatDrawer
        open={chatOpen}
        onOpenChange={setChatOpen}
        therapistClientId={connection.connectionId}
        otherPartyName={connection.therapistName}
      />
    </div>
  );
}
