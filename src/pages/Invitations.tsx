import { BrandLoader } from '@/components/BrandLoader';
import { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { UserPlus, Clock, Inbox, CheckCircle2, XCircle, Ban } from 'lucide-react';
import { formatDistanceToNow } from '@/lib/dateFormat';
import { usePageMeta } from '@/hooks/usePageMeta';
import { useSmartBack } from '@/hooks/useSmartBack';
import { ArrowLeft } from 'lucide-react';

interface Row {
  id: string;
  token: string;
  therapist_user_id: string;
  message: string | null;
  status: 'pending' | 'accepted' | 'declined' | 'expired' | 'cancelled';
  expires_at: string;
  created_at: string;
  responded_at: string | null;
  therapist?: {
    public_display_name: string | null;
    nickname: string | null;
    public_photo_url: string | null;
    public_modality: string | null;
  } | null;
}

/**
 * `/invitations`. full history of every therapist invitation the signed-in
 * user has received. Pending ones link to the accept/decline page; past ones
 * are shown as read-only history.
 */
export default function Invitations() {
  const { t } = useTranslation('therapist');
  usePageMeta({ title: t('invitationsPage.pageTitle'), description: t('invitationsPage.pageDescription') });
  const { user } = useAuth();
  const navigate = useNavigate();
  const { goBack } = useSmartBack("/dashboard");
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    const { data: invites } = await supabase
      .from('client_invitations')
      .select('id, token, therapist_user_id, message, status, expires_at, created_at, responded_at')
      .order('created_at', { ascending: false });
    const list = (invites ?? []) as Row[];
    if (list.length > 0) {
      const ids = Array.from(new Set(list.map((r) => r.therapist_user_id)));
      const { data: therapists } = await supabase
        .from('profiles')
        .select('id, public_display_name, nickname, public_photo_url, public_modality')
        .in('id', ids);
      const map = new Map((therapists ?? []).map((t: any) => [t.id, t]));
      setRows(list.map((r) => ({ ...r, therapist: map.get(r.therapist_user_id) ?? null })));
    } else {
      setRows([]);
    }
    setLoading(false);
  }, [user]);

  // eslint-disable-next-line react-hooks/set-state-in-effect -- async fetch-on-mount; setState runs after the awaited call resolves, not synchronously in the effect
  useEffect(() => { load(); }, [load]);

  return (
    <main className="container mx-auto px-4 py-8 max-w-2xl space-y-6">
      <button type="button" onClick={() => goBack()} className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="h-4 w-4" /> {t('invitationsPage.back', 'Back')}
      </button>
      <header className="space-y-1">
        <h1 className="text-2xl font-semibold" style={{ fontFamily: 'var(--font-display)' }}>
          {t('invitationsPage.heading')}
        </h1>
        <p className="text-sm text-muted-foreground">
          {t('invitationsPage.subheading', { email: user?.email })}
        </p>
      </header>

      {loading && (
        <div className="flex items-center justify-center py-16">
          <BrandLoader className="h-6 w-6 animate-spin text-muted-foreground" />
        </div>
      )}

      {!loading && rows.length === 0 && (
        <Card>
          <CardContent className="py-12 text-center space-y-3">
            <Inbox className="h-10 w-10 text-muted-foreground mx-auto" />
            <p className="text-sm text-muted-foreground">{t('invitationsPage.empty')}</p>
            <Button variant="outline" size="sm" onClick={() => navigate('/therapists')}>
              {t('invitationsPage.browseTherapists')}
            </Button>
          </CardContent>
        </Card>
      )}

      {rows.map((r) => {
        const name = r.therapist?.public_display_name || r.therapist?.nickname || t('invitationsPage.defaultName');
        const isExpired = r.status === 'pending' && new Date(r.expires_at) < new Date();
        const effective = isExpired ? 'expired' : r.status;
        return (
          <Card key={r.id}>
            <CardHeader className="pb-3">
              <div className="flex items-start gap-3">
                {r.therapist?.public_photo_url
                  ? <img src={r.therapist.public_photo_url} alt="" className="w-12 h-12 rounded-full object-cover shrink-0" />
                  : <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                      <UserPlus className="h-6 w-6 text-primary" />
                    </div>}
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <CardTitle className="text-base truncate">{name}</CardTitle>
                      {r.therapist?.public_modality && (
                        <CardDescription>{r.therapist.public_modality}</CardDescription>
                      )}
                    </div>
                    <StatusBadge status={effective} />
                  </div>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              {r.message && (
                <div className="rounded-lg bg-muted/40 border border-border p-3">
                  <p className="text-sm text-foreground italic">"{r.message}"</p>
                </div>
              )}
              <p className="text-xs text-muted-foreground">
                {t('invitationsPage.sent', { time: formatDistanceToNow(new Date(r.created_at), { addSuffix: true }) })}
                {r.responded_at && ` · ${t('invitationsPage.responded', { time: formatDistanceToNow(new Date(r.responded_at), { addSuffix: true }) })}`}
              </p>
              {effective === 'pending' && (
                <div className="flex items-center gap-2 pt-1">
                  <Button className="flex-1" onClick={() => navigate(`/invite/${r.token}`)}>
                    {t('invitationsPage.reviewAndRespond')}
                  </Button>
                  <p className="text-[11px] text-muted-foreground flex items-center gap-1 shrink-0">
                    <Clock className="h-3 w-3" />
                    {formatDistanceToNow(new Date(r.expires_at), { addSuffix: true })}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        );
      })}
    </main>
  );
}

function StatusBadge({ status }: { status: string }) {
  const { t } = useTranslation('therapist');
  const map: Record<string, { label: string; className: string; icon: any }> = {
    pending: { label: t('invitationsPage.status.pending'), className: 'bg-primary/10 text-primary border-primary/30', icon: Clock },
    accepted: { label: t('invitationsPage.status.accepted'), className: 'bg-primary/10 text-primary border-primary/30', icon: CheckCircle2 },
    declined: { label: t('invitationsPage.status.declined'), className: 'bg-muted text-muted-foreground border-border', icon: XCircle },
    expired: { label: t('invitationsPage.status.expired'), className: 'bg-muted text-muted-foreground border-border', icon: Clock },
    cancelled: { label: t('invitationsPage.status.cancelled'), className: 'bg-muted text-muted-foreground border-border', icon: Ban },
  };
  const s = map[status] ?? map.pending;
  const Icon = s.icon;
  return (
    <Badge variant="outline" className={`${s.className} shrink-0`}>
      <Icon className="h-3 w-3 mr-1" />
      {s.label}
    </Badge>
  );
}
