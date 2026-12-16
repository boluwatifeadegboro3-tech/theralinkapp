import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { ChevronDown, Trash2 } from 'lucide-react';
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
import { parseNoteSections } from '@/lib/sessionNoteSections';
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
    return map[type] || (type.charAt(0).toUpperCase() + type.slice(1)).replace(/[-_]+/g, ' ');
  };

  const toggleExpanded = (noteId: string) => {
    setExpandedNotes(prev => {
      const next = new Set(prev);
      if (next.has(noteId)) next.delete(noteId);
      else next.add(noteId);
      return next;
    });
  };

  const soapHeading: Record<string, string> = {
    S: t('sessionNotes.soap.s', 'What they said'),
    O: t('sessionNotes.soap.o', 'What you noticed'),
    A: t('sessionNotes.soap.aShort', 'Assessment'),
    P: t('sessionNotes.soap.p', 'Plan'),
  };
  const kicker = 'text-[10.5px] font-bold uppercase tracking-[0.12em] text-sage';

  const header = (
    <div className="flex items-baseline justify-between gap-3 px-1">
      <h2 id="past-notes-title" className="font-display text-[23px] leading-tight text-foreground">
        {t('sessionNotes.pastLead', 'Past')} <span className="italic font-light text-sage">{t('sessionNotes.pastTail', 'notes')}</span>
      </h2>
      {notes.length > 0 && <span className="text-[13px] text-muted-foreground">{t('sessionNotes.noteCount', { count: notes.length, defaultValue: '{{count}} notes' })}</span>}
    </div>
  );

  if (loading) {
    return (
      <section aria-labelledby="past-notes-title" className="space-y-2.5">
        {header}
        {[1, 2].map(i => <Skeleton key={i} className="h-16 w-full rounded-[18px]" />)}
      </section>
    );
  }

  if (notes.length === 0) {
    return (
      <section aria-labelledby="past-notes-title" className="space-y-2.5">
        {header}
        <p className="rounded-[18px] border border-card-border bg-card px-4 py-5 text-center text-sm text-muted-foreground">{t('sessionNotes.noNotes')}</p>
      </section>
    );
  }

  return (
    <>
      <section aria-labelledby="past-notes-title" className="space-y-2.5">
        {header}
        {notes.map((note, index) => {
          // The newest note starts open; the rest stay folded.
          const isExpanded = expandedNotes.has(note.id) !== (index === 0);
          const sections = parseNoteSections(note.note_content);
          const date = new Date(note.session_date);
          return (
            <Collapsible key={note.id} open={isExpanded} onOpenChange={() => toggleExpanded(note.id)} className="overflow-hidden rounded-[18px] border border-card-border bg-card">
              <CollapsibleTrigger asChild>
                <button type="button" className="flex w-full items-center gap-3 px-4 py-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring">
                  <span aria-hidden="true" className="w-11 shrink-0 rounded-xl bg-muted py-1 text-center text-[11px] text-muted-foreground">
                    <span className="block font-display text-[19px] leading-none text-foreground">{format(date, 'd')}</span>{format(date, 'MMM')}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[15px] font-semibold text-foreground">{getSessionTypeLabel(note.session_type)}<span className="sr-only">, {format(date, 'd MMMM yyyy')}</span></span>
                    {note.key_themes.length > 0 && <span className="block truncate text-[12.5px] text-muted-foreground">{note.key_themes.join(' · ')}</span>}
                  </span>
                  <ChevronDown className={`h-4 w-4 shrink-0 text-muted-foreground transition-transform ${isExpanded ? 'rotate-180' : ''}`} aria-hidden="true" />
                </button>
              </CollapsibleTrigger>
              <CollapsibleContent>
                <div className="space-y-3 border-t border-border px-4 py-3.5">
                  {sections.length === 0 && note.action_items.length === 0 && !note.next_session_focus && (
                    <p className="text-sm italic text-muted-foreground">{t('sessionNotes.noDetailsRecorded')}</p>
                  )}
                  {sections.map((section, i) => (
                    <div key={i}>
                      {(section.soapKey || section.heading) && <h3 className={kicker}>{section.soapKey ? soapHeading[section.soapKey] : section.heading}</h3>}
                      {section.blocks.map((block, j) => block.kind === 'list' ? (
                        <ul key={j} className="mt-1 list-disc space-y-0.5 pl-5 text-[14px] leading-relaxed text-foreground">
                          {block.lines.map((line, k) => <li key={k}>{line}</li>)}
                        </ul>
                      ) : (
                        <p key={j} className="mt-1 text-[14px] leading-relaxed text-foreground">{block.lines.join(' ')}</p>
                      ))}
                    </div>
                  ))}
                  {note.action_items.length > 0 && (
                    <div>
                      <h3 className={kicker}>{t('sessionNotes.practiceHeading', 'Practice for the client')}</h3>
                      <ul className="mt-1 list-disc space-y-0.5 pl-5 text-[14px] leading-relaxed text-foreground">
                        {note.action_items.map((item, idx) => <li key={idx}>{item}</li>)}
                      </ul>
                    </div>
                  )}
                  {note.next_session_focus && (
                    <p className="rounded-xl bg-sage-pale/60 px-3 py-2 text-[13.5px] text-foreground">
                      <span className="font-semibold">{t('sessionNotes.focusNextTime', 'Focus next time')}:</span> {note.next_session_focus}
                    </p>
                  )}
                  <div className="flex justify-end">
                    <Button variant="ghost" size="sm" className="h-8 px-2 text-xs text-muted-foreground hover:text-destructive" onClick={() => setDeleteTarget(note.id)}>
                      <Trash2 className="mr-1 h-3.5 w-3.5" aria-hidden="true" />
                      {t('sessionNotes.deleteNote')}
                    </Button>
                  </div>
                </div>
              </CollapsibleContent>
            </Collapsible>
          );
        })}
      </section>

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
