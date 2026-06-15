import { useState } from 'react';
import { format } from 'date-fns';
import { Lock, Unlock, Trash2 } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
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
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { formatFeelingTag } from '@/lib/checkin/tagLabels';

export interface JournalEntryRow {
  id: string;
  mood_int: number;
  stress_int?: number | null;
  created_at: string;
  reflection_text?: string | null;
  feeling_tags?: string[] | null;
  is_shared_with_therapist?: boolean | null;
}

interface Props {
  entry: JournalEntryRow | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onToggleShare?: (entry: JournalEntryRow) => void;
  onDeleted?: (id: string) => void;
}

const MOOD_EMOJIS: Record<number, string> = {
  1: '😢', 2: '😞', 3: '😔', 4: '😐', 5: '🙂',
  6: '😊', 7: '😄', 8: '😁', 9: '🤩', 10: '🥳',
};

export function EntryDetailDialog({ entry, open, onOpenChange, onToggleShare, onDeleted }: Props) {
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const { toast } = useToast();

  if (!entry) return null;
  const date = new Date(entry.created_at);

  const handleDelete = async () => {
    setDeleting(true);
    try {
      const { error } = await supabase.from('check_ins').delete().eq('id', entry.id);
      if (error) throw error;
      toast({ title: 'Entry deleted', description: 'This check-in has been removed.' });
      onDeleted?.(entry.id);
      setConfirmOpen(false);
      onOpenChange(false);
    } catch (err: any) {
      toast({ title: 'Could not delete', description: err.message || 'Try again.', variant: 'destructive' });
    } finally {
      setDeleting(false);
    }
  };

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-base font-medium">
              <span className="text-2xl leading-none">{MOOD_EMOJIS[entry.mood_int] ?? '🙂'}</span>
              <span>{format(date, 'EEEE, MMMM d, yyyy')}</span>
            </DialogTitle>
            <DialogDescription>{format(date, 'h:mm a')}</DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="flex items-center gap-4 text-sm">
              <span className="text-muted-foreground">
                Mood <span className="text-foreground font-medium">{entry.mood_int}/10</span>
              </span>
              {typeof entry.stress_int === 'number' && (
                <span className="text-muted-foreground">
                  Stress <span className="text-foreground font-medium">{entry.stress_int}/10</span>
                </span>
              )}
            </div>

            {entry.feeling_tags && entry.feeling_tags.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {entry.feeling_tags.map((tag) => (
                  <Badge key={tag} variant="secondary" className="text-xs">{formatFeelingTag(tag)}</Badge>
                ))}
              </div>
            )}

            {entry.reflection_text ? (
              <p className="text-sm text-foreground/90 whitespace-pre-wrap leading-relaxed">
                {entry.reflection_text}
              </p>
            ) : (
              <p className="text-sm text-muted-foreground italic">No written reflection on this entry.</p>
            )}

            {onToggleShare && (
              <div className="pt-2 border-t border-border">
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-8 px-2 gap-1.5"
                  onClick={() => onToggleShare(entry)}
                >
                  {entry.is_shared_with_therapist ? (
                    <>
                      <Unlock className="h-3.5 w-3.5 text-primary" />
                      <span className="text-xs text-primary">Shared with therapist — tap to make private</span>
                    </>
                  ) : (
                    <>
                      <Lock className="h-3.5 w-3.5 text-muted-foreground" />
                      <span className="text-xs text-muted-foreground">Private — tap to share with therapist</span>
                    </>
                  )}
                </Button>
              </div>
            )}

            <div className="pt-2 border-t border-border flex justify-end">
              <Button
                variant="ghost"
                size="sm"
                className="h-8 px-2 gap-1.5 text-destructive hover:text-destructive hover:bg-destructive/10"
                onClick={() => setConfirmOpen(true)}
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span className="text-xs">Delete entry</span>
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this entry?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently remove the check-in and any reflection text. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleting}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={(e) => { e.preventDefault(); handleDelete(); }}
              disabled={deleting}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {deleting ? 'Deleting…' : 'Delete'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
