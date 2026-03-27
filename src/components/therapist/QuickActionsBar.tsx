import { UserPlus, ClipboardList, BarChart3, FileText } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface QuickActionsBarProps {
  onInviteClient: () => void;
  onAssignTool: () => void;
  onViewReports: () => void;
  onCreateReflection?: () => void;
}

export function QuickActionsBar({ onInviteClient, onAssignTool, onViewReports, onCreateReflection }: QuickActionsBarProps) {
  return (
    <section>
      <h2 className="text-sm font-semibold text-foreground mb-3">Quick Actions</h2>
      <div className="flex flex-wrap gap-2">
        <Button variant="outline" size="sm" onClick={onInviteClient} className="gap-2 rounded-lg">
          <UserPlus className="h-3.5 w-3.5" />
          Invite Client
        </Button>
        <Button variant="outline" size="sm" onClick={onAssignTool} className="gap-2 rounded-lg">
          <ClipboardList className="h-3.5 w-3.5" />
          Assign Exercise
        </Button>
        <Button variant="outline" size="sm" onClick={onViewReports} className="gap-2 rounded-lg">
          <BarChart3 className="h-3.5 w-3.5" />
          View Reports
        </Button>
        {onCreateReflection && (
          <Button variant="outline" size="sm" onClick={onCreateReflection} className="gap-2 rounded-lg">
            <FileText className="h-3.5 w-3.5" />
            Create Reflection Task
          </Button>
        )}
      </div>
    </section>
  );
}
