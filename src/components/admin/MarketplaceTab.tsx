import { BrandLoader } from '@/components/BrandLoader';
import { useEffect, useState } from 'react';
import { EyeOff, Eye } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

interface Row {
  id: string;
  nickname: string | null;
  public_display_name: string | null;
  email: string | null;
  discoverable: boolean;
  discoverable_status: string;
  therapist_specialties: string[] | null;
}

/** Admin list of therapist profiles with a way to take them off (or put them back on) Find a Therapist. */
export function MarketplaceTab() {
  const { toast } = useToast();
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [pending, setPending] = useState<Row | null>(null);
  const [reason, setReason] = useState('');
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('profiles')
      .select('id, nickname, public_display_name, email, discoverable, discoverable_status, therapist_specialties')
      .or('discoverable.eq.true,discoverable_status.in.(approved,rejected)')
      .order('discoverable', { ascending: false });
    if (error) toast({ title: 'Could not load therapists', description: error.message, variant: 'destructive' });
    setRows((data as Row[]) || []);
    setLoading(false);
  };

  useEffect(() => { void load(); }, []);

  const setListed = async (row: Row, listed: boolean, why?: string) => {
    setBusyId(row.id);
    const { error } = await supabase
      .from('profiles')
      .update({
        discoverable: listed,
        discoverable_status: listed ? 'approved' : 'rejected',
        discoverable_rejection_reason: listed ? null : (why?.trim() || 'Removed by Theralink admin'),
      } as any)
      .eq('id', row.id);
    setBusyId(null);
    if (error) {
      toast({ title: 'Could not update listing', description: error.message, variant: 'destructive' });
      return;
    }
    toast({ title: listed ? 'Back on Find a Therapist' : 'Removed from Find a Therapist' });
    void load();
  };

  const q = search.trim().toLowerCase();
  const shown = rows.filter((r) =>
    !q || [r.public_display_name, r.nickname, r.email].some((v) => v?.toLowerCase().includes(q)),
  );

  return (
    <Card>
      <CardHeader>
        <CardTitle>Find a Therapist listings</CardTitle>
        <p className="text-sm text-muted-foreground">
          Remove a therapist from the public directory. Their account, clients and data are untouched; they just stop appearing to new clients.
        </p>
      </CardHeader>
      <CardContent className="space-y-3">
        <Input placeholder="Search by name or email" value={search} onChange={(e) => setSearch(e.target.value)} />
        {loading ? (
          <div className="flex justify-center py-8"><BrandLoader className="h-5 w-5 animate-spin" /></div>
        ) : shown.length === 0 ? (
          <p className="text-sm text-muted-foreground py-6 text-center">No listed therapists.</p>
        ) : (
          shown.map((r) => {
            const listed = r.discoverable && r.discoverable_status === 'approved';
            return (
              <div key={r.id} className="flex items-center justify-between gap-3 rounded-lg border p-3">
                <div className="min-w-0">
                  <p className="font-medium truncate">{r.public_display_name || r.nickname || 'Unnamed therapist'}</p>
                  <p className="text-xs text-muted-foreground truncate">{r.email}</p>
                  <Badge variant={listed ? 'default' : 'secondary'} className="mt-1">
                    {listed ? 'Listed' : 'Removed'}
                  </Badge>
                </div>
                {listed ? (
                  <Button size="sm" variant="destructive" disabled={busyId === r.id}
                    onClick={() => { setReason(''); setPending(r); }}>
                    <EyeOff className="h-4 w-4 mr-1" /> Remove
                  </Button>
                ) : (
                  <Button size="sm" variant="outline" disabled={busyId === r.id} onClick={() => setListed(r, true)}>
                    <Eye className="h-4 w-4 mr-1" /> Relist
                  </Button>
                )}
              </div>
            );
          })
        )}
      </CardContent>

      <AlertDialog open={!!pending} onOpenChange={(o) => !o && setPending(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remove from Find a Therapist?</AlertDialogTitle>
            <AlertDialogDescription>
              They will no longer appear to new clients. Existing connections keep working. The reason is shown to the therapist in their settings.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <Input placeholder="Reason (optional)" value={reason} onChange={(e) => setReason(e.target.value)} maxLength={300} />
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={() => { if (pending) void setListed(pending, false, reason); setPending(null); }}>
              Remove
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Card>
  );
}
