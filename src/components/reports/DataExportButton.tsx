import { useState } from 'react';
import { Download } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

export function DataExportButton() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);

  const exportCSV = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('check_ins')
        .select('created_at, mood_int, stress_int, reflection_text, feeling_tags')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      if (!data || data.length === 0) {
        toast({ title: 'No data to export', description: 'Complete some check-ins first.' });
        setLoading(false);
        return;
      }

      const header = 'Date,Mood (1-10),Stress (1-10),Reflection,Feeling Tags';
      const rows = data.map(row => {
        const date = new Date(row.created_at!).toLocaleDateString();
        const reflection = (row.reflection_text || '').replace(/"/g, '""');
        const tags = (row.feeling_tags || []).join('; ');
        return `${date},${row.mood_int},${row.stress_int},"${reflection}","${tags}"`;
      });

      const csv = [header, ...rows].join('\n');
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `theralink-checkins-${new Date().toISOString().slice(0, 10)}.csv`;
      a.click();
      URL.revokeObjectURL(url);

      toast({ title: 'Export complete', description: `${data.length} check-ins exported.` });
    } catch {
      toast({ title: 'Export failed', description: 'Please try again.', variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Button variant="outline" size="sm" onClick={exportCSV} disabled={loading} className="gap-2">
      <Download className="h-4 w-4" />
      {loading ? 'Exporting...' : 'Export CSV'}
    </Button>
  );
}
