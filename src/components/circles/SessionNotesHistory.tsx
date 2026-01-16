import { useState, useEffect } from 'react';
import { format } from 'date-fns';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { FileText, ChevronDown, ChevronUp } from 'lucide-react';

interface SessionNote {
  id: string;
  session_date: string;
  notes: string | null;
  key_takeaways: string | null;
  action_items: string | null;
  created_at: string;
}

interface SessionNotesHistoryProps {
  circleId: string;
  userId: string;
}

export function SessionNotesHistory({ circleId, userId }: SessionNotesHistoryProps) {
  const [notes, setNotes] = useState<SessionNote[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  useEffect(() => {
    fetchNotes();
  }, [circleId, userId]);

  const fetchNotes = async () => {
    const { data } = await supabase
      .from('circle_session_notes')
      .select('*')
      .eq('user_id', userId)
      .eq('circle_id', circleId)
      .order('session_date', { ascending: false })
      .limit(10);

    if (data) setNotes(data);
    setLoading(false);
  };

  if (loading) {
    return <div className="animate-pulse text-muted-foreground text-sm">Loading notes...</div>;
  }

  if (notes.length === 0) {
    return null;
  }

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-sm flex items-center gap-2">
          <FileText className="h-4 w-4 text-primary" />
          Your Session Notes
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-2">
        {notes.map((note) => (
          <div
            key={note.id}
            className="border border-border rounded-lg overflow-hidden"
          >
            <button
              onClick={() => setExpandedId(expandedId === note.id ? null : note.id)}
              className="w-full flex items-center justify-between p-3 hover:bg-muted/50 transition-colors"
            >
              <span className="text-sm font-medium">
                {format(new Date(note.session_date), 'MMM d, yyyy')}
              </span>
              {expandedId === note.id ? (
                <ChevronUp className="h-4 w-4 text-muted-foreground" />
              ) : (
                <ChevronDown className="h-4 w-4 text-muted-foreground" />
              )}
            </button>

            {expandedId === note.id && (
              <div className="px-3 pb-3 space-y-3 text-sm">
                {note.notes && (
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">What stood out</p>
                    <p className="text-foreground">{note.notes}</p>
                  </div>
                )}
                {note.key_takeaways && (
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">Key takeaways</p>
                    <p className="text-foreground">{note.key_takeaways}</p>
                  </div>
                )}
                {note.action_items && (
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">Action items</p>
                    <p className="text-foreground">{note.action_items}</p>
                  </div>
                )}
              </div>
            )}
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
