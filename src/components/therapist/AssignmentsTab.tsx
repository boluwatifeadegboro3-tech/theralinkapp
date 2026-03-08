import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { FileText, CheckCircle2, Circle, Plus } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { format } from 'date-fns';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import type { Assignment } from './types';

interface AssignmentsTabProps {
  assignments: Assignment[];
  onCreateClick: () => void;
  onRefresh?: () => void;
}

type FilterType = 'all' | 'active' | 'completed';

export function AssignmentsTab({ assignments, onCreateClick, onRefresh }: AssignmentsTabProps) {
  const { t } = useTranslation('therapist');
  const [filter, setFilter] = useState<FilterType>('all');
  const [markingComplete, setMarkingComplete] = useState<string | null>(null);

  const filtered = assignments.filter(a => {
    if (filter === 'active') return a.status !== 'completed';
    if (filter === 'completed') return a.status === 'completed';
    return true;
  });

  const handleMarkComplete = async (assignment: Assignment) => {
    setMarkingComplete(assignment.id);
    try {
      const { error } = await supabase
        .from('therapist_assignments' as any)
        .update({ status: 'completed' })
        .eq('id', assignment.id);
      if (error) throw error;
      toast.success(t('assignments.completed'));
      onRefresh?.();
    } catch {
      toast.error(t('assignments.status'));
    } finally {
      setMarkingComplete(null);
    }
  };

  if (assignments.length === 0) {
    return (
      <Card>
        <CardContent className="p-8 text-center">
          <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-semibold mb-2">{t('assignments.noAssignments')}</h3>
          <p className="text-muted-foreground mb-4">{t('assignments.createHint')}</p>
          <Button onClick={onCreateClick}>
            <FileText className="h-4 w-4 mr-2" />
            {t('assignments.create')}
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-3">
      {/* Header with filter + create button */}
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="flex gap-1 p-1 rounded-lg bg-muted">
          {(['all', 'active', 'completed'] as FilterType[]).map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3 py-1 rounded-md text-sm font-medium transition-colors ${
                filter === f
                  ? 'bg-background text-foreground shadow-sm'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              {f === 'all' ? t('assignments.filterAll') : f === 'active' ? t('assignments.filterActive') : t('assignments.completed')}
              <span className="ml-1.5 text-xs opacity-70">
                {f === 'all' ? assignments.length
                  : f === 'active' ? assignments.filter(a => a.status !== 'completed').length
                  : assignments.filter(a => a.status === 'completed').length}
              </span>
            </button>
          ))}
        </div>
        <Button size="sm" onClick={onCreateClick} variant="outline">
          <Plus className="h-4 w-4 mr-1" />
          {t('assignments.create')}
        </Button>
      </div>

      {filtered.length === 0 && (
        <Card>
          <CardContent className="p-6 text-center text-muted-foreground text-sm">
            {t('assignments.noFilterResults', { filter: filter === 'active' ? t('assignments.filterActive') : t('assignments.completed') })}
          </CardContent>
        </Card>
      )}

      {filtered.map((assignment) => (
        <Card key={assignment.id}>
          <CardContent className="p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1 flex-wrap">
                  <Badge variant={
                    assignment.status === 'completed' ? 'default' :
                    assignment.status === 'started' ? 'secondary' : 'outline'
                  }>
                    {assignment.status === 'completed' ? t('assignments.completed')
                      : assignment.status === 'started' ? t('assignments.started')
                      : t('assignments.pending')}
                  </Badge>
                  <Badge variant="outline" className="capitalize">
                    {assignment.assignment_type.replace('_', ' ')}
                  </Badge>
                </div>
                <h4 className="font-medium truncate">{assignment.title}</h4>
                <p className="text-sm text-muted-foreground">
                  {t('assignments.for')}: {assignment.client?.nickname || 'Unknown'}
                </p>
                {assignment.due_date && (
                  <p className="text-sm text-muted-foreground">
                    {t('assignments.dueDate')}: {format(new Date(assignment.due_date), 'MMM d, yyyy')}
                  </p>
                )}
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {assignment.status === 'completed' ? (
                  <CheckCircle2 className="h-5 w-5 text-[hsl(var(--success,142_70%_45%))]" />
                ) : (
                  <Button
                    size="sm"
                    variant="ghost"
                    className="h-7 px-2 text-xs text-muted-foreground hover:text-foreground"
                    disabled={markingComplete === assignment.id}
                    onClick={() => handleMarkComplete(assignment)}
                  >
                    <Circle className="h-4 w-4 mr-1" />
                    {markingComplete === assignment.id ? '…' : t('assignments.markComplete')}
                  </Button>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
