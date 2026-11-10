import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { FileText, ChevronDown, ChevronRight, Tag, ListTodo, Target, Calendar, Trash2 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { Skeleton } from '@/components/ui/skeleton';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';
import { format } from '@/lib/dateFormat';
interface SessionNote {
  id: string;
  session_date: string;
  session_type: string;
  note_content: string;
  key_themes: string[];
  action_items: string[];
  next_session_focus: string | null;
  created_at: string;
}

interface SessionNotesHistoryProps {
  therapistId: string;
  clientId: string;
  refreshTrigger?: number;
}

export const SessionNotesHistory = ({ therapistId, clientId, refreshTrigger }: SessionNotesHistoryProps) => {
  const { t } = useTranslation('therapist');
  const [notes, setNotes] = useState<SessionNote[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedNotes, setExpandedNotes] = useState<Set<string>>(new Set());
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fetchNotes = async () => {
    try {
      const { data, error } = await supabase
        .from('therapist_session_notes')
        .select('*')
        .eq('therapist_id', therapistId)
        .eq('client_id', clientId)
        .order('session_date', { ascending: false })
        .limit(20);

      if (error) throw error;

      const parsedNotes = ((data as any[]) || []).map(note => ({
        id: note.id,
        session_date: note.session_date,
        session_type: note.session_type,
        note_content: note.note_content,
        key_themes: Array.isArray(note.key_themes) ? note.key_themes : [],
        action_items: Array.isArray(note.action_items) ? note.action_items : [],
        next_session_focus: note.next_session_focus,
        created_at: note.created_at,
      })) as SessionNote[];

      setNotes(parsedNotes);
    } catch (error) {
      console.error('Error fetching session notes:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- async fetch-on-mount; setState runs after the awaited call resolves, not synchronously in the effect
    fetchNotes();
  }, [therapistId, clientId, refreshTrigger]);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const { error } = await supabase
        .from('therapist_session_notes')
        .delete()
        .eq('id', deleteTarget);
      if (error) throw error;
      toast({ title: t('sessionNotes.noteDeleted') });
      setNotes(prev => prev.filter(n => n.id !== deleteTarget));
    } catch {
      toast({ title: t('sessionNotes.deleteNoteFailed'), variant: 'destructive' });
    } finally {
      setDeleting(false);
      setDeleteTarget(null);
    }
  };

  const getSessionTypeLabel = (type: string) => {
    const map: Record<string, string> = {
      'initial': t('sessionNotes.initial'),
      'follow-up': t('sessionNotes.followUp'),
      'crisis': t('sessionNotes.crisis'),
      'check-in': t('sessionNotes.checkIn'),
      'review': t('sessionNotes.review'),
    };
    return map[type] || type;
  };

  const toggleExpanded = (noteId: string) => {
    setExpandedNotes(prev => {
      const next = new Set(prev);
      if (next.has(noteId)) next.delete(noteId);
      else next.add(noteId);
      return next;
    });
  };

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <FileText className="h-5 w-5 text-primary" />
            {t('sessionNotes.historyTitle')}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {[1, 2, 3].map(i => (
            <Skeleton key={i} className="h-20 w-full" />
          ))}
        </CardContent>
      </Card>
    );
  }

  if (notes.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <FileText className="h-5 w-5 text-primary" />
            {t('sessionNotes.historyTitle')}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground text-center py-8">
            {t('sessionNotes.noNotes')}
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <FileText className="h-5 w-5 text-primary" />
            {t('sessionNotes.historyTitle')}
            <Badge variant="secondary" className="ml-auto">{notes.length} {t('sessionNotes.notesCount')}</Badge>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {notes.map(note => {
            const isExpanded = expandedNotes.has(note.id);

            return (
              <Collapsible key={note.id} open={isExpanded} onOpenChange={() => toggleExpanded(note.id)}>
                <CollapsibleTrigger asChild>
                  <div className="group flex items-center gap-2 p-3 rounded-lg bg-muted/50 hover:bg-muted/80 transition-colors cursor-pointer">
                    {isExpanded ? (
                      <ChevronDown className="h-4 w-4 text-muted-foreground shrink-0" />
                    ) : (
                      <ChevronRight className="h-4 w-4 text-muted-foreground shrink-0" />
                    )}
                    <div className="flex-1 min-w-0 text-left">
                      <div className="flex items-center gap-2">
                        <Calendar className="h-3.5 w-3.5 text-muted-foreground" />
                        <span className="font-medium text-sm">
                          {format(new Date(note.session_date), 'MMM d, yyyy')}
                        </span>
                        <Badge variant="outline" className="text-xs">
                          {getSessionTypeLabel(note.session_type)}
                        </Badge>
                      </div>
                      {note.key_themes.length > 0 && (
                        <div className="flex items-center gap-1 mt-1 flex-wrap">
                          {note.key_themes.slice(0, 3).map(theme => (
                            <Badge key={theme} variant="secondary" className="text-xs">
                              {theme}
                            </Badge>
                          ))}
                          {note.key_themes.length > 3 && (
                            <span className="text-xs text-muted-foreground">
                              +{note.key_themes.length - 3} {t('sessionNotes.more')}
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-7 w-7 p-0 shrink-0 text-muted-foreground hover:text-destructive opacity-0 group-hover:opacity-100"
                      onClick={(e) => {
                        e.stopPropagation();
                        setDeleteTarget(note.id);
                      }}
                      title={t('sessionNotes.deleteNote')}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </CollapsibleTrigger>

                <CollapsibleContent>
                  <div className="mt-2 p-4 rounded-lg border bg-card space-y-4">
                    <div className="flex justify-end">
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-7 px-2 text-xs text-muted-foreground hover:text-destructive"
                        onClick={() => setDeleteTarget(note.id)}
                      >
                        <Trash2 className="h-3.5 w-3.5 mr-1" />
                        {t('sessionNotes.deleteNote')}
                      </Button>
                    </div>

                    {note.note_content && note.note_content.trim().length > 0 ? (
                      <div>
                        <h4 className="text-sm font-medium mb-2">{t('sessionNotes.content')}</h4>
                        <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                          {note.note_content}
                        </p>
                      </div>
                    ) : (
                      note.key_themes.length === 0 &&
                      note.action_items.length === 0 &&
                      !note.next_session_focus && (
                        <p className="text-sm text-muted-foreground italic">
                          {t('sessionNotes.noDetailsRecorded')}
                        </p>
                      )
                    )}


                    {note.key_themes.length > 0 && (
                      <div>
                        <h4 className="text-sm font-medium mb-2 flex items-center gap-2">
                          <Tag className="h-3.5 w-3.5" />
                          {t('sessionNotes.keyThemes')}
                        </h4>
                        <div className="flex flex-wrap gap-1">
                          {note.key_themes.map(theme => (
                            <Badge key={theme} variant="secondary" className="text-xs">
                              {theme}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    )}

                    {note.action_items.length > 0 && (
                      <div>
                        <h4 className="text-sm font-medium mb-2 flex items-center gap-2">
                          <ListTodo className="h-3.5 w-3.5" />
                          {t('sessionNotes.actionItems')}
                        </h4>
                        <ul className="space-y-1">
                          {note.action_items.map((item, idx) => (
                            <li key={idx} className="text-sm text-muted-foreground flex items-start gap-2">
                              <span className="text-primary">•</span>
                              {item}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {note.next_session_focus && (
                      <div>
                        <h4 className="text-sm font-medium mb-2 flex items-center gap-2">
                          <Target className="h-3.5 w-3.5" />
                          {t('sessionNotes.nextFocus')}
                        </h4>
                        <p className="text-sm text-muted-foreground">
                          {note.next_session_focus}
                        </p>
                      </div>
                    )}
                  </div>
                </CollapsibleContent>
              </Collapsible>
            );
          })}
        </CardContent>
      </Card>

      <AlertDialog open={!!deleteTarget} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t('sessionNotes.deleteConfirmTitle')}</AlertDialogTitle>
            <AlertDialogDescription>
              {t('sessionNotes.deleteConfirmDesc')}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleting}>{t('clients.cancel')}</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              disabled={deleting}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {deleting ? t('sessionNotes.deleting') : t('sessionNotes.deleteConfirmBtn')}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
};
