import { BrandLoader } from '@/components/BrandLoader';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { EyeOff, Eye } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { EmptyState } from '@/components/common/EmptyState';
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
  const { t } = useTranslation('admin');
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
    if (error) toast({ title: t('marketplaceTab.loadErrorTitle'), description: error.message, variant: 'destructive' });
    setRows((data as Row[]) || []);
    setLoading(false);
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- async fetch-on-mount; setState runs after the awaited call resolves, not synchronously in the effect
    void load();
  }, []);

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
      toast({ title: t('marketplaceTab.updateErrorTitle'), description: error.message, variant: 'destructive' });
      return;
    }
    toast({ title: listed ? t('marketplaceTab.backOnListing') : t('marketplaceTab.removedFromListing') });
    void load();
  };

  const q = search.trim().toLowerCase();
  const shown = rows.filter((r) =>
    !q || [r.public_display_name, r.nickname, r.email].some((v) => v?.toLowerCase().includes(q)),
  );

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t('marketplaceTab.title')}</CardTitle>
        <p className="text-sm text-muted-foreground">{t('marketplaceTab.subtitle')}</p>
      </CardHeader>
      <CardContent className="space-y-3">
        <Input placeholder={t('marketplaceTab.searchPlaceholder')} value={search} onChange={(e) => setSearch(e.target.value)} />
        {loading ? (
          <div className="flex justify-center py-8"><BrandLoader className="h-5 w-5 animate-spin" /></div>
        ) : shown.length === 0 ? (
          <EmptyState title={t('marketplaceTab.noListedTherapists')} compact />
        ) : (
          shown.map((r) => {
            const listed = r.discoverable && r.discoverable_status === 'approved';
            return (
              <div key={r.id} className="flex items-center justify-between gap-3 rounded-lg border p-3">
                <div className="min-w-0">
                  <p className="font-medium truncate">{r.public_display_name || r.nickname || t('marketplaceTab.unnamedTherapist')}</p>
                  <p className="text-xs text-muted-foreground truncate">{r.email}</p>
                  <Badge variant={listed ? 'default' : 'secondary'} className="mt-1">
                    {listed ? t('marketplaceTab.listed') : t('marketplaceTab.removed')}
                  </Badge>
                </div>
                {listed ? (
                  <Button size="sm" variant="destructive" disabled={busyId === r.id}
                    onClick={() => { setReason(''); setPending(r); }}>
                    <EyeOff className="h-4 w-4 mr-1" /> {t('marketplaceTab.removeButton')}
                  </Button>
                ) : (
                  <Button size="sm" variant="outline" disabled={busyId === r.id} onClick={() => setListed(r, true)}>
                    <Eye className="h-4 w-4 mr-1" /> {t('marketplaceTab.relistButton')}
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
            <AlertDialogTitle>{t('marketplaceTab.removeDialogTitle')}</AlertDialogTitle>
            <AlertDialogDescription>{t('marketplaceTab.removeDialogDescription')}</AlertDialogDescription>
          </AlertDialogHeader>
          <Input placeholder={t('marketplaceTab.reasonPlaceholder')} value={reason} onChange={(e) => setReason(e.target.value)} maxLength={300} />
          <AlertDialogFooter>
            <AlertDialogCancel>{t('marketplaceTab.cancel')}</AlertDialogCancel>
            <AlertDialogAction onClick={() => { if (pending) void setListed(pending, false, reason); setPending(null); }}>
              {t('marketplaceTab.removeConfirm')}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Card>
  );
}
