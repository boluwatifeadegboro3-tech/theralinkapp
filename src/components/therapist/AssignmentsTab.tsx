import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { FileText, CheckCircle2, Circle, Plus, Trash2, ChevronDown, ChevronUp, MessageSquare } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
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
import { format } from 'date-fns';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import type { Assignment } from './types';

// Sub-component so hooks aren't called inside map()
function AssignmentRow({
  assignment,
  selected,
  onToggle,
  markingComplete,
  onMarkComplete,
  t,
}: {
  assignment: Assignment;
  selected: boolean;
  onToggle: () => void;
  markingComplete: string | null;
  onMarkComplete: (a: Assignment) => void;
  t: (key: string) => string;
}) {
  const [notesExpanded, setNotesExpanded] = useState(false);
  const hasClientNotes = assignment.status === 'completed' && (assignment as any).client_notes;

  return (
    <Card className={selected ? 'ring-1 ring-primary/40' : ''}>
      <CardContent className="p-4">
        <div className="flex items-start gap-3">
          <div className="pt-0.5">
            <Checkbox checked={selected} onCheckedChange={onToggle} />
          </div>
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
            {hasClientNotes && (
              <div className="mt-2">
                <button
                  onClick={() => setNotesExpanded(v => !v)}
                  className="flex items-center gap-1 text-xs text-primary hover:text-primary/80 transition-colors"
                >
                  <MessageSquare className="h-3 w-3" />
                  Client notes
                  {notesExpanded ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
                </button>
                {notesExpanded && (
                  <p className="mt-1.5 text-sm text-muted-foreground bg-muted/50 rounded-md px-3 py-2 border border-border/50">
                    {(assignment as any).client_notes}
                  </p>
                )}
              </div>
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
                onClick={() => onMarkComplete(assignment)}
              >
                <Circle className="h-4 w-4 mr-1" />
                {markingComplete === assignment.id ? '…' : t('assignments.markComplete')}
              </Button>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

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
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [bulkLoading, setBulkLoading] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);

  const filtered = assignments.filter(a => {
    if (filter === 'active') return a.status !== 'completed';
    if (filter === 'completed') return a.status === 'completed';
    return true;
  });

  const filteredActive = filtered.filter(a => a.status !== 'completed');
  const allFilteredSelected = filtered.length > 0 && filtered.every(a => selectedIds.has(a.id));

  const toggleSelect = (id: string) => {
    setSelectedIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleSelectAll = () => {
    if (allFilteredSelected) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(filtered.map(a => a.id)));
    }
  };

  const clearSelection = () => setSelectedIds(new Set());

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

  const handleBulkComplete = async () => {
    if (selectedIds.size === 0) return;
    setBulkLoading(true);
    try {
      const ids = Array.from(selectedIds);
      const { error } = await supabase
        .from('therapist_assignments' as any)
        .update({ status: 'completed' })
        .in('id', ids);
      if (error) throw error;
      toast.success(t('assignments.bulkCompleteSuccess', { count: ids.length }));
      clearSelection();
      onRefresh?.();
    } catch {
      toast.error(t('assignments.bulkCompleteError'));
    } finally {
      setBulkLoading(false);
    }
  };

  const handleBulkDelete = async () => {
    if (selectedIds.size === 0) return;
    setBulkLoading(true);
    try {
      const ids = Array.from(selectedIds);
      const { error } = await supabase
        .from('therapist_assignments' as any)
        .delete()
        .in('id', ids);
      if (error) throw error;
      toast.success(t('assignments.bulkDeleteSuccess', { count: ids.length }));
      clearSelection();
      onRefresh?.();
    } catch {
      toast.error(t('assignments.bulkDeleteError'));
    } finally {
      setBulkLoading(false);
      setDeleteDialogOpen(false);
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
    <>
      <div className="space-y-3">
        {/* Header with filter + create button */}
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex gap-1 p-1 rounded-lg bg-muted">
            {(['all', 'active', 'completed'] as FilterType[]).map(f => (
              <button
                key={f}
                onClick={() => { setFilter(f); clearSelection(); }}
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

        {/* Bulk action bar */}
        {selectedIds.size > 0 && (
          <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-primary/10 border border-primary/20 flex-wrap">
            <span className="text-sm font-medium text-primary flex-1">
              {t('assignments.selected', { count: selectedIds.size })}
            </span>
            <Button
              size="sm"
              variant="outline"
              className="h-7 text-xs gap-1.5"
              disabled={bulkLoading}
              onClick={handleBulkComplete}
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              {t('assignments.bulkComplete')}
            </Button>
            <Button
              size="sm"
              variant="outline"
              className="h-7 text-xs gap-1.5 text-destructive hover:text-destructive border-destructive/30 hover:border-destructive/60"
              disabled={bulkLoading}
              onClick={() => setDeleteDialogOpen(true)}
            >
              <Trash2 className="h-3.5 w-3.5" />
              {t('assignments.bulkDelete')}
            </Button>
            <Button
              size="sm"
              variant="ghost"
              className="h-7 text-xs"
              onClick={clearSelection}
            >
              ✕
            </Button>
          </div>
        )}

        {/* Select-all row */}
        {filtered.length > 0 && (
          <div className="flex items-center gap-2 px-1">
            <Checkbox
              id="select-all"
              checked={allFilteredSelected}
              onCheckedChange={toggleSelectAll}
            />
            <label htmlFor="select-all" className="text-xs text-muted-foreground cursor-pointer select-none">
              {t('assignments.selectAll')} ({filtered.length})
            </label>
          </div>
        )}

        {filtered.length === 0 && (
          <Card>
            <CardContent className="p-6 text-center text-muted-foreground text-sm">
              {t('assignments.noFilterResults', { filter: filter === 'active' ? t('assignments.filterActive') : t('assignments.completed') })}
            </CardContent>
          </Card>
        )}

      {filtered.map((assignment) => (
        <AssignmentRow
          key={assignment.id}
          assignment={assignment}
          selected={selectedIds.has(assignment.id)}
          onToggle={() => toggleSelect(assignment.id)}
          markingComplete={markingComplete}
          onMarkComplete={handleMarkComplete}
          t={t}
        />
      ))}
      </div>

      {/* Bulk delete confirmation dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t('assignments.bulkDeleteConfirm')}</AlertDialogTitle>
            <AlertDialogDescription>
              {t('assignments.bulkDeleteConfirmDesc', { count: selectedIds.size })}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={bulkLoading}>{t('clients.cancel')}</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleBulkDelete}
              disabled={bulkLoading}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {bulkLoading ? '…' : t('sessionNotes.deleteConfirmBtn')}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
            <CardContent className="p-4">
              <div className="flex items-start gap-3">
                <div className="pt-0.5">
                  <Checkbox
                    checked={selectedIds.has(assignment.id)}
                    onCheckedChange={() => toggleSelect(assignment.id)}
                  />
                </div>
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
                  {hasClientNotes && (
                    <div className="mt-2">
                      <button
                        onClick={() => setNotesExpanded(v => !v)}
                        className="flex items-center gap-1 text-xs text-primary hover:text-primary/80 transition-colors"
                      >
                        <MessageSquare className="h-3 w-3" />
                        Client notes
                        {notesExpanded ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
                      </button>
                      {notesExpanded && (
                        <p className="mt-1.5 text-sm text-muted-foreground bg-muted/50 rounded-md px-3 py-2 border border-border/50">
                          {(assignment as any).client_notes}
                        </p>
                      )}
                    </div>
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
          );
        })}
      </div>

      {/* Bulk delete confirmation dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t('assignments.bulkDeleteConfirm')}</AlertDialogTitle>
            <AlertDialogDescription>
              {t('assignments.bulkDeleteConfirmDesc', { count: selectedIds.size })}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={bulkLoading}>{t('clients.cancel')}</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleBulkDelete}
              disabled={bulkLoading}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {bulkLoading ? '…' : t('sessionNotes.deleteConfirmBtn')}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
