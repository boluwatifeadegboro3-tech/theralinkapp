import { useState } from 'react';
import { Shield, Download, Trash2 } from 'lucide-react';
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
  const [exporting, setExporting] = useState(false);
  const [clearDialogOpen, setClearDialogOpen] = useState(false);
  const [clearing, setClearing] = useState(false);
  const { toast } = useToast();

  const handleExportData = async () => {
    setExporting(true);
    try {
      // Fetch all user data
      const [profile, checkIns, moduleCompletions, feedback, circleMemberships, bookmarks] = await Promise.all([
        supabase.from('profiles').select('*').eq('id', userId).single(),
        supabase.from('check_ins').select('*').eq('user_id', userId),
        supabase.from('module_completions').select('*').eq('user_id', userId),
        supabase.from('module_feedback').select('*').eq('user_id', userId),
        supabase.from('circle_members').select('*, circles(title, topic)').eq('user_id', userId),
        supabase.from('user_module_bookmarks').select('*, modules(title)').eq('user_id', userId),
      ]);

      const exportData = {
        exportedAt: new Date().toISOString(),
        profile: profile.data,
        checkIns: checkIns.data,
        moduleCompletions: moduleCompletions.data,
        feedback: feedback.data,
        circleMemberships: circleMemberships.data,
        bookmarks: bookmarks.data,
      };

      // Create and download file
      const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `theralink-data-${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      toast({
        title: 'Data exported',
        description: 'Your data has been downloaded.',
      });
    } catch (error) {
      toast({
        title: 'Export failed',
        description: 'Could not export your data. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setExporting(false);
    }
  };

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
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Shield className="h-5 w-5 text-primary" />
          Privacy & Data
        </CardTitle>
        <CardDescription>
          Manage your personal data and privacy settings.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center justify-between p-3 rounded-lg bg-muted/30">
          <div>
            <p className="font-medium text-foreground">Export My Data</p>
            <p className="text-sm text-muted-foreground">
              Download all your data in JSON format
            </p>
          </div>
          <Button 
            variant="outline" 
            size="sm"
            onClick={handleExportData}
            disabled={exporting}
          >
            <Download className="h-4 w-4" />
            {exporting ? 'Exporting...' : 'Export'}
          </Button>
        </div>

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
      </CardContent>
    </Card>
  );
}
