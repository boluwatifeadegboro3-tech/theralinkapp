import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { format, formatDistanceToNow } from 'date-fns';
import { useNavigate } from 'react-router-dom';
import {
  Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription,
} from '@/components/ui/sheet';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { ScrollArea } from '@/components/ui/scroll-area';
import { TrendingUp, TrendingDown, Minus, AlertTriangle, Activity, ClipboardList, FileText, Calendar, MessageCircle, Brain, ClipboardEdit } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { ProposeSessionDialog } from './ProposeSessionDialog';
import type { Client } from './types';

interface CheckIn {
  id: string;
  mood_int: number;
  stress_int: number;
  feeling_tags: string[] | null;
  created_at: string;
}

interface Assignment {
  id: string;
  title: string;
  status: string;
  due_date: string | null;
  assignment_type: string;
}

interface SessionNote {
  id: string;
  session_date: string;
  session_type: string;
  note_content: string;
  key_themes: string[];
}

interface VideoSession {
  id: string;
  scheduled_at: string;
  status: string;
}

interface ClientDetailSheetProps {
  client: Client;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ClientDetailSheet({ client, open, onOpenChange }: ClientDetailSheetProps) {
  const { user } = useAuth();
  const { t } = useTranslation('therapist');
  const navigate = useNavigate();
  const [checkIns, setCheckIns] = useState<CheckIn[]>([]);
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [notes, setNotes] = useState<SessionNote[]>([]);
  const [nextSession, setNextSession] = useState<VideoSession | null>(null);
  const [loading, setLoading] = useState(true);
  const [proposeOpen, setProposeOpen] = useState(false);

  const clientName = client.profile.nickname || 'Client';

  useEffect(() => {
    if (!open || !user) return;
    setLoading(true);

    const fetchAll = async () => {
      const [checkInsRes, assignmentsRes, notesRes, sessionsRes] = await Promise.all([
        supabase.rpc('get_client_checkins_for_therapist', {
          p_therapist_id: user.id,
          p_client_id: client.client_user_id,
          p_limit: 7,
        }),
        supabase
          .from('therapist_assignments' as any)
          .select('id, title, status, due_date, assignment_type')
          .eq('therapist_id', user.id)
          .eq('client_id', client.client_user_id)
          .neq('status', 'completed')
          .order('created_at', { ascending: false })
          .limit(5),
        supabase
          .from('therapist_session_notes' as any)
          .select('id, session_date, session_type, note_content, key_themes')
          .eq('therapist_id', user.id)
          .eq('client_id', client.client_user_id)
          .order('session_date', { ascending: false })
          .limit(3),
        (supabase as any)
          .from('therapist_client_video_sessions')
          .select('id, scheduled_at, status')
          .eq('therapist_client_id', client.therapistClientId)
          .eq('status', 'scheduled')
          .gte('scheduled_at', new Date().toISOString())
          .order('scheduled_at', { ascending: true })
          .limit(1),
      ]);

      setCheckIns((checkInsRes.data as CheckIn[]) || []);
      setAssignments((assignmentsRes.data as any[]) || []);
      setNotes(((notesRes.data as any[]) || []).map(n => ({
        ...n,
        key_themes: Array.isArray(n.key_themes) ? n.key_themes : [],
      })));
      setNextSession(sessionsRes.data?.[0] || null);
      setLoading(false);
    };

    fetchAll();
  }, [open, user, client]);

  const moodIcon = client.moodTrend === 'up'
    ? <TrendingUp className="h-4 w-4 text-[hsl(var(--success,142_70%_45%))]" />
    : client.moodTrend === 'down'
    ? <TrendingDown className="h-4 w-4 text-destructive" />
    : <Minus className="h-4 w-4 text-muted-foreground" />;

  return (
    <>
      <Sheet open={open} onOpenChange={onOpenChange}>
        <SheetContent className="w-full sm:max-w-lg p-0 flex flex-col" side="right">
          <SheetHeader className="px-6 pt-6 pb-4 border-b">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                <span className="text-xl font-bold text-primary">{clientName[0].toUpperCase()}</span>
              </div>
              <div>
                <SheetTitle className="text-left">{clientName}</SheetTitle>
                <SheetDescription className="text-left flex items-center gap-2 mt-0.5">
                  {moodIcon}
                  {client.lastCheckIn
                    ? `${t('insights.mood')} ${client.lastCheckIn.mood_int}/10 · ${formatDistanceToNow(new Date(client.lastCheckIn.created_at), { addSuffix: true })}`
                    : t('insights.noCheckInData')}
                </SheetDescription>
              </div>
            </div>
            {client.hasRiskFlag && (
              <Badge variant="destructive" className="w-fit gap-1 mt-2">
                <AlertTriangle className="h-3 w-3" />
                {t('clients.riskFlag')}
              </Badge>
            )}
            {/* Quick action bar */}
            <div className="flex items-center gap-2 mt-3 pt-3 border-t border-border flex-wrap">
              <Button
                size="sm"
                variant="outline"
                className="flex-1 gap-1.5 text-xs h-8 min-w-[70px]"
                onClick={() => {
                  onOpenChange(false);
                  navigate(`/therapist?tab=clients&chat=${client.therapistClientId}`);
                }}
              >
                <MessageCircle className="h-3.5 w-3.5" />
                {t('clients.chat')}
              </Button>
              <Button
                size="sm"
                variant="outline"
                className="flex-1 gap-1.5 text-xs h-8 min-w-[70px]"
                onClick={() => {
                  onOpenChange(false);
                  navigate(`/therapist?tab=sessionPrep&client=${client.client_user_id}`);
                }}
              >
                <Brain className="h-3.5 w-3.5" />
                {t('clients.prep')}
              </Button>
              <Button
                size="sm"
                variant="outline"
                className="flex-1 gap-1.5 text-xs h-8 min-w-[70px]"
                onClick={() => setProposeOpen(true)}
              >
                <Calendar className="h-3.5 w-3.5" />
                {t('scheduling.scheduleBtn')}
              </Button>
              <Button
                size="sm"
                variant="outline"
                className="flex-1 gap-1.5 text-xs h-8 min-w-[70px]"
                onClick={() => {
                  onOpenChange(false);
                  navigate(`/therapist?tab=workspace&client=${client.client_user_id}`);
                }}
              >
                <ClipboardEdit className="h-3.5 w-3.5" />
                {t('clientDetail.openWorkspace')}
              </Button>
            </div>
          </SheetHeader>

          <ScrollArea className="flex-1 px-6 py-4">
            <div className="space-y-5">
              {/* Next session */}
              {nextSession && (
                <Card className="border-primary/20 bg-primary/5">
                  <CardContent className="p-3 flex items-center gap-3">
                    <Calendar className="h-4 w-4 text-primary shrink-0" />
                    <div>
                      <p className="text-xs font-medium text-foreground">{t('workspace.sessions.upcoming')}</p>
                      <p className="text-sm text-muted-foreground">
                        {format(new Date(nextSession.scheduled_at), 'MMM d, yyyy · h:mm a')}
                      </p>
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Last 7 Check-ins */}
              <Card>
                <CardHeader className="pb-2 pt-4 px-4">
                  <CardTitle className="text-sm flex items-center gap-2">
                    <Activity className="h-4 w-4 text-primary" />
                    {t('insights.recentCheckIns')}
                  </CardTitle>
                </CardHeader>
                <CardContent className="px-4 pb-4">
                  {loading ? (
                    <div className="space-y-2">{[1,2,3].map(i => <Skeleton key={i} className="h-8 w-full" />)}</div>
                  ) : checkIns.length === 0 ? (
                    <p className="text-sm text-muted-foreground">{t('insights.noCheckInData')}</p>
                  ) : (
                    <div className="space-y-2">
                      {checkIns.map(ci => (
                        <div key={ci.id} className="flex items-center gap-3 py-1.5 border-b border-border last:border-0">
                          <span className="text-xs text-muted-foreground w-16 shrink-0">
                            {format(new Date(ci.created_at), 'MMM d')}
                          </span>
                          <div className="flex gap-3 text-xs flex-1">
                            <span className={`font-medium ${ci.mood_int >= 7 ? 'text-[hsl(var(--success,142_70%_45%))]' : ci.mood_int <= 3 ? 'text-destructive' : 'text-foreground'}`}>
                              {t('insights.mood')} {ci.mood_int}/10
                            </span>
                            <span className={`font-medium ${ci.stress_int >= 8 ? 'text-destructive' : ci.stress_int >= 5 ? 'text-[hsl(38_92%_50%)]' : 'text-[hsl(var(--success,142_70%_45%))]'}`}>
                              {t('insights.stress')} {ci.stress_int}/10
                            </span>
                          </div>
                          {ci.feeling_tags && ci.feeling_tags.length > 0 && (
                            <Badge variant="secondary" className="text-[10px] px-1.5 py-0 shrink-0">
                              {ci.feeling_tags[0]}
                            </Badge>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Active Assignments */}
              <Card>
                <CardHeader className="pb-2 pt-4 px-4">
                  <CardTitle className="text-sm flex items-center gap-2">
                    <ClipboardList className="h-4 w-4 text-primary" />
                    {t('assignments.filterActive')} ({loading ? '…' : assignments.length})
                  </CardTitle>
                </CardHeader>
                <CardContent className="px-4 pb-4">
                  {loading ? (
                    <div className="space-y-2">{[1,2].map(i => <Skeleton key={i} className="h-10 w-full" />)}</div>
                  ) : assignments.length === 0 ? (
                    <p className="text-sm text-muted-foreground">{t('assignments.noAssignments')}</p>
                  ) : (
                    <div className="space-y-2">
                      {assignments.map(a => (
                        <div key={a.id} className="flex items-start justify-between gap-2 py-1.5 border-b border-border last:border-0">
                          <div className="min-w-0">
                            <p className="text-sm font-medium truncate">{a.title}</p>
                            {a.due_date && (
                              <p className="text-xs text-muted-foreground">
                                {t('assignments.dueDate')}: {format(new Date(a.due_date), 'MMM d')}
                              </p>
                            )}
                          </div>
                          <Badge variant="outline" className="text-[10px] shrink-0">
                            {a.status === 'pending' ? t('assignments.pending') : a.status}
                          </Badge>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Recent Session Notes */}
              <Card>
                <CardHeader className="pb-2 pt-4 px-4">
                  <CardTitle className="text-sm flex items-center gap-2">
                    <FileText className="h-4 w-4 text-primary" />
                    {t('sessionNotes.history')}
                  </CardTitle>
                </CardHeader>
                <CardContent className="px-4 pb-4">
                  {loading ? (
                    <div className="space-y-2">{[1,2].map(i => <Skeleton key={i} className="h-14 w-full" />)}</div>
                  ) : notes.length === 0 ? (
                    <p className="text-sm text-muted-foreground">{t('workspace.observations.placeholder')}</p>
                  ) : (
                    <div className="space-y-3">
                      {notes.map(note => (
                        <div key={note.id} className="border-b border-border last:border-0 pb-3 last:pb-0">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="text-xs font-medium">
                              {format(new Date(note.session_date), 'MMM d, yyyy')}
                            </span>
                            <Badge variant="outline" className="text-[10px] px-1.5 py-0">
                              {note.session_type}
                            </Badge>
                          </div>
                          <p className="text-xs text-muted-foreground line-clamp-2">
                            {note.note_content}
                          </p>
                          {note.key_themes.length > 0 && (
                            <div className="flex gap-1 mt-1.5 flex-wrap">
                              {note.key_themes.slice(0, 3).map(theme => (
                                <Badge key={theme} variant="secondary" className="text-[10px] px-1.5 py-0">
                                  {theme}
                                </Badge>
                              ))}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </ScrollArea>
        </SheetContent>
      </Sheet>

      <ProposeSessionDialog
        open={proposeOpen}
        onOpenChange={setProposeOpen}
        therapistClientId={client.therapistClientId}
        clientName={clientName}
      />
    </>
  );
}
