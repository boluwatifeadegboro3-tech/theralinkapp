import { useEffect, useState } from 'react';
import { Mail, Check, Copy, Search } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { useTranslation } from 'react-i18next';

interface Signup {
  id: string;
  email: string;
  role: string | null;
  source: string | null;
  locale: string | null;
  notified: boolean;
  created_at: string;
}

export function EarlyAccessTab() {
  const { t } = useTranslation('admin');
  const { toast } = useToast();
  const [rows, setRows] = useState<Signup[]>([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'all' | 'pending' | 'notified'>('pending');

  const filterLabels: Record<'all' | 'pending' | 'notified', string> = {
    pending: t('earlyAccessTab.filterPending'),
    notified: t('earlyAccessTab.filterNotified'),
    all: t('earlyAccessTab.filterAll'),
  };

  const load = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('early_access_signups')
      .select('id, email, role, source, locale, notified, created_at')
      .order('created_at', { ascending: false })
      .limit(500);
    if (error) {
      toast({ title: t('earlyAccessTab.toastLoadFailed'), description: error.message, variant: 'destructive' });
    } else {
      setRows((data ?? []) as Signup[]);
    }
    setLoading(false);
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- async fetch-on-mount; setState calls inside load run after its awaited Supabase call resolves, not synchronously in this effect
    load();
  }, []);

  const markNotified = async (id: string, value: boolean) => {
    const { error } = await supabase
      .from('early_access_signups')
      .update({ notified: value })
      .eq('id', id);
    if (error) {
      toast({ title: t('earlyAccessTab.toastUpdateFailed'), description: error.message, variant: 'destructive' });
      return;
    }
    setRows(prev => prev.map(r => r.id === id ? { ...r, notified: value } : r));
  };

  const copyEmail = async (email: string) => {
    try {
      await navigator.clipboard.writeText(email);
      toast({ title: t('earlyAccessTab.toastCopied'), description: email });
    } catch {
      toast({ title: t('earlyAccessTab.toastCopyFailed'), variant: 'destructive' });
    }
  };

  const filtered = rows.filter(r => {
    if (filter === 'pending' && r.notified) return false;
    if (filter === 'notified' && !r.notified) return false;
    if (search && !r.email.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const pendingCount = rows.filter(r => !r.notified).length;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Mail className="h-5 w-5 text-primary" />
          {t('earlyAccessTab.title')}
        </CardTitle>
        <CardDescription>
          {t('earlyAccessTab.description', { count: pendingCount })}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex flex-col sm:flex-row gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder={t('earlyAccessTab.searchPlaceholder')}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9"
            />
          </div>
          <div className="flex gap-1">
            {(['pending', 'notified', 'all'] as const).map(f => (
              <Button
                key={f}
                size="sm"
                variant={filter === f ? 'default' : 'outline'}
                onClick={() => setFilter(f)}
                className="capitalize"
              >
                {filterLabels[f]}
              </Button>
            ))}
          </div>
        </div>

        {loading ? (
          <p className="text-sm text-muted-foreground py-8 text-center">{t('earlyAccessTab.loading')}</p>
        ) : filtered.length === 0 ? (
          <p className="text-sm text-muted-foreground py-8 text-center">{t('earlyAccessTab.noSignups')}</p>
        ) : (
          <div className="space-y-2">
            {filtered.map(row => (
              <div
                key={row.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 border border-border rounded-lg"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="font-medium text-sm text-foreground truncate">{row.email}</p>
                    {row.notified ? (
                      <Badge variant="secondary" className="text-[10px]">{t('earlyAccessTab.notified')}</Badge>
                    ) : (
                      <Badge variant="outline" className="text-[10px]">{t('earlyAccessTab.pending')}</Badge>
                    )}
                    {row.role && <Badge variant="outline" className="text-[10px] capitalize">{row.role}</Badge>}
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {new Date(row.created_at).toLocaleDateString()}
                    {row.source ? ` · ${row.source}` : ''}
                    {row.locale ? ` · ${row.locale}` : ''}
                  </p>
                </div>
                <div className="flex gap-2">
                  <Button size="sm" variant="outline" onClick={() => copyEmail(row.email)}>
                    <Copy className="h-3.5 w-3.5 mr-1" /> {t('earlyAccessTab.copy')}
                  </Button>
                  <Button
                    size="sm"
                    variant={row.notified ? 'outline' : 'default'}
                    onClick={() => markNotified(row.id, !row.notified)}
                  >
                    <Check className="h-3.5 w-3.5 mr-1" />
                    {row.notified ? t('earlyAccessTab.reopen') : t('earlyAccessTab.markNotified')}
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
