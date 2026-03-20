import { useState } from 'react';
import { Shield, Trash2 } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

interface PrivacySettingsProps {
  userId: string;
  userEmail: string;
}

export function PrivacySettings({ userId, userEmail }: PrivacySettingsProps) {
  const [clearDialogOpen, setClearDialogOpen] = useState(false);
  const [clearing, setClearing] = useState(false);
  const { toast } = useToast();

  const handleClearCheckIns = async () => {
    setClearing(true);
    try {
      const { error } = await supabase
        .from('check_ins')
        .delete()
        .eq('user_id', userId);

      if (error) throw error;

      toast({
        title: 'Check-ins cleared',
        description: 'Your check-in history has been deleted.',
      });
      setClearDialogOpen(false);
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Could not clear check-ins. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setClearing(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between p-3 rounded-lg bg-muted/30">
        <div>
          <p className="font-medium text-foreground">Clear Check-in History</p>
          <p className="text-sm text-muted-foreground">
            Permanently delete all your mood check-ins
          </p>
        </div>
        <Button 
          variant="outline" 
          size="sm"
          className="text-destructive hover:text-destructive"
          onClick={() => setClearDialogOpen(true)}
        >
          <Trash2 className="h-4 w-4" />
          Clear
        </Button>
      </div>

      <p className="text-xs text-muted-foreground pt-2">
        Some safety-related data may be retained in compliance with platform policies.
      </p>

      <Dialog open={clearDialogOpen} onOpenChange={setClearDialogOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Clear Check-in History?</DialogTitle>
            <DialogDescription>
              This will permanently delete all your mood check-ins. 
              This action cannot be undone. Your trend data and insights will be reset.
            </DialogDescription>
          </DialogHeader>
          <div className="flex gap-3 justify-end">
            <Button variant="outline" onClick={() => setClearDialogOpen(false)}>
              Cancel
            </Button>
            <Button 
              variant="destructive" 
              onClick={handleClearCheckIns}
              disabled={clearing}
            >
              {clearing ? 'Clearing...' : 'Yes, Clear History'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
