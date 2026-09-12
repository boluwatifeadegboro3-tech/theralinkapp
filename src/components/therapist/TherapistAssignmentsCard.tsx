import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ClipboardList, CheckCircle2, Clock, BookOpen, Sparkles, Target, ExternalLink } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { FeatureInfo } from '@/components/ui/feature-info';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { format, isPast, isToday } from 'date-fns';
import { useTranslation } from 'react-i18next';

interface Assignment {
  id: string;
  title: string;
  instructions: string | null;
  assignment_type: string;
  due_date: string | null;
  status: string;
  created_at: string;
}

interface TherapistAssignmentsCardProps {
  userId: string;
}

export const TherapistAssignmentsCard = ({ userId }: TherapistAssignmentsCardProps) => {
  const { t } = useTranslation('therapist');
  const navigate = useNavigate();
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [loading, setLoading] = useState(true);
  const [completingId, setCompletingId] = useState<string | null>(null);
  const [completionNotes, setCompletionNotes] = useState('');
  const [showCompletionDialog, setShowCompletionDialog] = useState(false);
  const [selectedAssignment, setSelectedAssignment] = useState<Assignment | null>(null);

  useEffect(() => {
    fetchAssignments();
  }, [userId]);

  const fetchAssignments = async () => {
    try {
      const { data, error } = await supabase
        .from('therapist_assignments')
        .select('*')
        .eq('client_id', userId)
        .in('status', ['pending', 'in_progress'])
        .order('due_date', { ascending: true, nullsFirst: false });

      if (error) throw error;
      setAssignments(data || []);
    } catch (error) {
      console.error('Error fetching assignments:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenCompletion = (assignment: Assignment) => {
    setSelectedAssignment(assignment);
    setCompletionNotes('');
    setShowCompletionDialog(true);
  };

  const handleMarkComplete = async () => {
    if (!selectedAssignment) return;
    
    setCompletingId(selectedAssignment.id);
    try {
      const { error } = await supabase
        .from('therapist_assignments')
        .update({
          status: 'completed',
          completed_at: new Date().toISOString(),
          client_notes: completionNotes || null,
        })
        .eq('id', selectedAssignment.id);

      if (error) throw error;

      toast.success('Assignment marked as complete!');
      setAssignments(prev => prev.filter(a => a.id !== selectedAssignment.id));
      setShowCompletionDialog(false);
    } catch (error) {
      console.error('Error completing assignment:', error);
      toast.error('Failed to complete assignment');
    } finally {
      setCompletingId(null);
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'track': return <BookOpen className="h-4 w-4" />;
      case 'skill': return <Sparkles className="h-4 w-4" />;
      case 'module': return <Target className="h-4 w-4" />;
      default: return <ClipboardList className="h-4 w-4" />;
    }
  };

  const getStartPath = (assignment: { assignment_type: string; instructions: string | null }): string | null => {
    switch (assignment.assignment_type) {
      case 'track': return '/tracks';
      case 'module': return '/tracks';
      case 'skill': return '/skill-library';
      case 'journal_prompt':
        return assignment.instructions
          ? `/journal/new?prompt=${encodeURIComponent(assignment.instructions)}`
          : '/journal/new';
      default: return null;
    }
  };

  const getDueDateBadge = (dueDate: string | null) => {
    if (!dueDate) return null;
    
    const date = new Date(dueDate);
    const overdue = isPast(date) && !isToday(date);
    const dueToday = isToday(date);

    if (overdue) {
      return <Badge variant="destructive" className="text-xs">Overdue</Badge>;
    }
    if (dueToday) {
      return <Badge variant="secondary" className="text-xs bg-warning/20 text-warning-foreground">Due Today</Badge>;
    }
    return (
      <Badge variant="outline" className="text-xs">
        Due {format(date, 'MMM d')}
      </Badge>
    );
  };

  if (loading) return null;
  if (assignments.length === 0) return null;

  return (
    <>
      <Card className="border-primary/20">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-lg">
            <ClipboardList className="h-5 w-5 text-primary" />
            Therapist Assignments
            <FeatureInfo info="Tasks and exercises assigned by your therapist for between sessions practice." />
            <Badge variant="secondary" className="ml-auto">
              {assignments.length} pending
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {assignments.slice(0, 3).map(assignment => (
            <div
              key={assignment.id}
              className="flex items-start justify-between gap-3 p-3 rounded-lg bg-muted/50 hover:bg-muted/80 transition-colors"
            >
              <div className="flex items-start gap-3 flex-1 min-w-0">
                <div className="p-2 rounded-full bg-primary/10 text-primary mt-0.5">
                  {getTypeIcon(assignment.assignment_type)}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium truncate">{assignment.title}</p>
                  {assignment.instructions && (
                    <p className="text-sm text-muted-foreground line-clamp-2 mt-1">
                      {assignment.instructions}
                    </p>
                  )}
                  <div className="flex items-center gap-2 mt-2">
                    {getDueDateBadge(assignment.due_date)}
                    <Badge variant="outline" className="text-xs capitalize">
                      {assignment.assignment_type}
                    </Badge>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {getStartPath(assignment) && (
                  <Button
                    size="sm"
                    variant="soft"
                    className="h-8 px-3 text-xs gap-1"
                    onClick={() => navigate(getStartPath(assignment)!)}
                  >
                    <ExternalLink className="h-3 w-3" />
                    Start
                  </Button>
                )}
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => handleOpenCompletion(assignment)}
                >
                  <CheckCircle2 className="h-4 w-4 mr-1" />
                  Complete
                </Button>
              </div>
            </div>
          ))}
          
          {assignments.length > 3 && (
            <p className="text-sm text-muted-foreground text-center pt-2">
              +{assignments.length - 3} more assignments
            </p>
          )}
        </CardContent>
      </Card>

      <Dialog open={showCompletionDialog} onOpenChange={setShowCompletionDialog}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5 text-primary" />
              Complete Assignment
            </DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            <div>
              <p className="font-medium">{selectedAssignment?.title}</p>
              {selectedAssignment?.instructions && (
                <p className="text-sm text-muted-foreground mt-1">
                  {selectedAssignment.instructions}
                </p>
              )}
            </div>
            
            <div className="space-y-2">
              <label className="text-sm font-medium">
                Completion Notes (optional)
              </label>
              <Textarea
                placeholder="Share any thoughts or reflections on this assignment..."
                value={completionNotes}
                onChange={(e) => setCompletionNotes(e.target.value)}
                rows={4}
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowCompletionDialog(false)}>
              Cancel
            </Button>
            <Button 
              onClick={handleMarkComplete}
              disabled={completingId === selectedAssignment?.id}
            >
              <CheckCircle2 className="h-4 w-4 mr-2" />
              Mark Complete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
};
