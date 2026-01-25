import { FileText, CheckCircle2 } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { format } from 'date-fns';
import type { Assignment } from './types';

interface AssignmentsTabProps {
  assignments: Assignment[];
  onCreateClick: () => void;
}

export function AssignmentsTab({ assignments, onCreateClick }: AssignmentsTabProps) {
  if (assignments.length === 0) {
    return (
      <Card>
        <CardContent className="p-8 text-center">
          <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-semibold mb-2">No assignments yet</h3>
          <p className="text-muted-foreground mb-4">
            Create homework assignments for your clients to work on between sessions.
          </p>
          <Button onClick={onCreateClick}>
            <FileText className="h-4 w-4 mr-2" />
            Create Assignment
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-3">
      {assignments.map((assignment) => (
        <Card key={assignment.id}>
          <CardContent className="p-4">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <Badge variant={
                    assignment.status === 'completed' ? 'default' :
                    assignment.status === 'started' ? 'secondary' : 'outline'
                  }>
                    {assignment.status}
                  </Badge>
                  <Badge variant="outline" className="capitalize">
                    {assignment.assignment_type.replace('_', ' ')}
                  </Badge>
                </div>
                <h4 className="font-medium">{assignment.title}</h4>
                <p className="text-sm text-muted-foreground">
                  For: {assignment.client?.nickname || 'Unknown'}
                </p>
                {assignment.due_date && (
                  <p className="text-sm text-muted-foreground">
                    Due: {format(new Date(assignment.due_date), 'MMM d, yyyy')}
                  </p>
                )}
              </div>
              {assignment.status === 'completed' && (
                <CheckCircle2 className="h-5 w-5 text-success" />
              )}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
