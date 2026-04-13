import { useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { FileText, Save } from 'lucide-react';
import { useTranslation } from 'react-i18next';

interface SessionNotesProps {
  circleId: string;
  userId: string;
  isOpen: boolean;
  onClose: () => void;
  onSaved?: () => void;
}

export function SessionNotes({ circleId, userId, isOpen, onClose, onSaved }: SessionNotesProps) {
  const { t } = useTranslation('circles');
  const [notes, setNotes] = useState('');
  const [keyTakeaways, setKeyTakeaways] = useState('');
  const [actionItems, setActionItems] = useState('');
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const handleSave = async () => {
    if (!notes && !keyTakeaways && !actionItems) {
      toast({
        title: 'Nothing to save',
        description: 'Please add at least one note before saving.',
        variant: 'destructive',
      });
      return;
    }

    setLoading(true);
    try {
      const { error } = await supabase
        .from('circle_session_notes')
        .insert({
          user_id: userId,
          circle_id: circleId,
          notes: notes || null,
          key_takeaways: keyTakeaways || null,
          action_items: actionItems || null,
        });

      if (error) throw error;

      toast({
        title: 'Notes saved',
        description: 'Your session notes have been saved.',
      });

      // Reset form
      setNotes('');
      setKeyTakeaways('');
      setActionItems('');
      onClose();
      onSaved?.();
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to save notes.',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5 text-primary" />
            Session Notes
          </DialogTitle>
          <DialogDescription>
            Capture what stood out from today's session.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="notes">What stood out to you?</Label>
            <Textarea
              id="notes"
              placeholder="Thoughts, insights, or moments that resonated..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={3}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="takeaways">Key takeaways</Label>
            <Textarea
              id="takeaways"
              placeholder="Main things you learned or want to remember..."
              value={keyTakeaways}
              onChange={(e) => setKeyTakeaways(e.target.value)}
              rows={2}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="actions">Action items</Label>
            <Textarea
              id="actions"
              placeholder="Things you want to try or do differently..."
              value={actionItems}
              onChange={(e) => setActionItems(e.target.value)}
              rows={2}
            />
          </div>

          <div className="flex gap-3 pt-2">
            <Button variant="outline" onClick={onClose} className="flex-1">
              Cancel
            </Button>
            <Button variant="hero" onClick={handleSave} disabled={loading} className="flex-1">
              <Save className="h-4 w-4" />
              {loading ? 'Saving...' : 'Save Notes'}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
