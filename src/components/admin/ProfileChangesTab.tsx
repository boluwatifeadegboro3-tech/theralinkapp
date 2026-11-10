import { BrandLoader } from '@/components/BrandLoader';
import { useCallback, useEffect, useState } from 'react';
import { CheckCircle2, XCircle, RefreshCw } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { EmptyState } from '@/components/common/EmptyState';
import { useTranslation } from 'react-i18next';

const FIELDS: Array<{ live: string; pending: string; labelKey: string }> = [
  { live: 'public_bio', pending: 'public_bio_pending', labelKey: 'publicBio' },
  { live: 'public_photo_url', pending: 'public_photo_url_pending', labelKey: 'publicPhotoUrl' },
  { live: 'public_focus_areas', pending: 'public_focus_areas_pending', labelKey: 'focusAreas' },
  { live: 'public_fee_amount', pending: 'public_fee_amount_pending', labelKey: 'feeAmount' },
  { live: 'intro_video_url', pending: 'intro_video_url_pending', labelKey: 'introVideoUrl' },
  { live: 'profile_banner_url', pending: 'profile_banner_url_pending', labelKey: 'bannerImageUrl' },
  { live: 'welcome_message', pending: 'welcome_message_pending', labelKey: 'welcomeMessage' },
  { live: 'treatment_philosophy', pending: 'treatment_philosophy_pending', labelKey: 'treatmentPhilosophy' },
  { live: 'cultural_expertise', pending: 'cultural_expertise_pending', labelKey: 'culturalExpertise' },
  { live: 'public_availability', pending: 'public_availability_pending', labelKey: 'publicAvailability' },
];

const SELECT_COLS = [
  'id', 'email', 'nickname',
  ...FIELDS.flatMap((f) => [f.live, f.pending]),
].join(', ');

function fmt(v: unknown): string {
  if (v === null || v === undefined) return '—';
  if (Array.isArray(v)) return v.length ? v.join(', ') : '—';
  const s = String(v);
  return s.length ? s : '—';
}

export function ProfileChangesTab() {
  const { t } = useTranslation('admin');
  const { toast } = useToast();
  const [rows, setRows] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [reasons, setReasons] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState<string | null>(null);

  const fieldLabels: Record<string, string> = Object.fromEntries(
    FIELDS.map((f) => [f.labelKey, t(`profileChangesTab.fields.${f.labelKey}`)])
  );

  const load = useCallback(async () => {
    setLoading(true);
    const orClause = FIELDS.map((f) => `${f.pending}.not.is.null`).join(',');
    const { data, error } = await supabase
      .from('profiles')
      .select(SELECT_COLS)
      .or(orClause)
      .limit(200);
    if (error) toast({ title: t('profileChangesTab.toastLoadFailed'), description: error.message, variant: 'destructive' });
    setRows(data || []);
    setLoading(false);
  }, [toast, t]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- async fetch-on-mount; setState runs after the awaited call resolves, not synchronously in the effect
    load();
  }, [load]);

  const decide = async (userId: string, decision: 'approve' | 'reject') => {
    setBusy(userId);
    const { error } = await supabase.rpc('apply_profile_changes', {
      _user_id: userId,
      _decision: decision,
      _rejection_reason: decision === 'reject' ? (reasons[userId] || null) : null,
    });
    setBusy(null);
    if (error) {
      toast({
        title: decision === 'approve' ? t('profileChangesTab.toastApproveFailed') : t('profileChangesTab.toastRejectFailed'),
        description: error.message,
        variant: 'destructive',
      });
      return;
    }
    toast({ title: decision === 'approve' ? t('profileChangesTab.toastApproved') : t('profileChangesTab.toastRejected') });
    setReasons((r) => ({ ...r, [userId]: '' }));
    load();
  };

  const hasPending = (row: any, f: typeof FIELDS[number]) => {
    const v = row[f.pending];
    if (v === null || v === undefined) return false;
    if (Array.isArray(v)) return v.length > 0;
    return String(v).length > 0;
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="flex flex-row items-start justify-between gap-4">
          <div>
            <CardTitle>{t('profileChangesTab.title')}</CardTitle>
            <CardDescription>
              {t('profileChangesTab.description')}
            </CardDescription>
          </div>
          <Button variant="outline" size="sm" onClick={load} disabled={loading}>
            <RefreshCw className={`h-4 w-4 mr-1 ${loading ? 'animate-spin' : ''}`} /> {t('profileChangesTab.refresh')}
          </Button>
        </CardHeader>
        <CardContent className="space-y-4">
          {loading && <div className="py-6 flex justify-center"><BrandLoader className="h-5 w-5 animate-spin text-muted-foreground" /></div>}
          {!loading && rows.length === 0 && (
            <EmptyState title={t('profileChangesTab.noPendingChanges')} compact />
          )}
          {rows.map((row) => {
            const pending = FIELDS.filter((f) => hasPending(row, f));
            if (pending.length === 0) return null;
            return (
              <div key={row.id} className="border border-border rounded-lg p-4 space-y-3">
                <div className="flex items-center justify-between gap-3 flex-wrap">
                  <div>
                    <div className="font-medium">{row.nickname || row.email || t('profileChangesTab.unknown')}</div>
                    <div className="text-xs text-muted-foreground">{row.email}</div>
                  </div>
                  <Badge variant="outline" className="border-amber-500/50 text-amber-700">
                    {t('profileChangesTab.changesPending', { count: pending.length })}
                  </Badge>
                </div>

                <div className="divide-y divide-border rounded-md border border-border">
                  {pending.map((f) => (
                    <div key={f.pending} className="p-3 grid gap-2 sm:grid-cols-2">
                      <div>
                        <div className="text-xs font-semibold text-muted-foreground mb-1">{t('profileChangesTab.live', { label: fieldLabels[f.labelKey] })}</div>
                        <div className="text-sm whitespace-pre-wrap break-words">{fmt(row[f.live])}</div>
                      </div>
                      <div>
                        <div className="text-xs font-semibold text-amber-700 mb-1">{t('profileChangesTab.pending', { label: fieldLabels[f.labelKey] })}</div>
                        <div className="text-sm whitespace-pre-wrap break-words">{fmt(row[f.pending])}</div>
                      </div>
                    </div>
                  ))}
                </div>

                <Textarea
                  rows={2}
                  placeholder={t('profileChangesTab.rejectionReasonPlaceholder')}
                  value={reasons[row.id] || ''}
                  onChange={(e) => setReasons((r) => ({ ...r, [row.id]: e.target.value }))}
                />

                <div className="flex gap-2">
                  <Button size="sm" onClick={() => decide(row.id, 'approve')} disabled={busy === row.id}>
                    <CheckCircle2 className="h-4 w-4 mr-1" /> {t('profileChangesTab.approve')}
                  </Button>
                  <Button size="sm" variant="destructive" onClick={() => decide(row.id, 'reject')} disabled={busy === row.id}>
                    <XCircle className="h-4 w-4 mr-1" /> {t('profileChangesTab.reject')}
                  </Button>
                </div>
              </div>
            );
          })}
        </CardContent>
      </Card>
    </div>
  );
}
