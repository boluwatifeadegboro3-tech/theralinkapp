import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { AlertTriangle, Wrench, Check } from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';

interface ClientErrorRow {
  id: string;
  boundary: string;
  message: string | null;
  pathname: string | null;
  user_agent?: string | null;
  created_at: string;
}

function useClientErrors() {
  return useQuery({
    queryKey: ['admin-client-errors'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('client_errors' as never)
        .select('id, boundary, message, pathname, user_agent, created_at')
        .order('created_at', { ascending: false })
        .limit(100);
      if (error) throw error;
      return (data ?? []) as unknown as ClientErrorRow[];
    },
    staleTime: 30_000,
  });
}

function buildFixPrompt(row: ClientErrorRow) {
  return [
    'Please fix this Theralink error reported in the Admin error list:',
    `- Message: ${row.message ?? '(none)'}`,
    `- Page: ${row.pathname ?? 'unknown'}`,
    `- Where it was caught: ${row.boundary}`,
    `- When: ${new Date(row.created_at).toISOString()}`,
    row.user_agent ? `- Device/browser: ${row.user_agent}` : '',
  ].filter(Boolean).join('\n');
}

export function ClientErrorsTab() {
  const { t } = useTranslation('admin');
  const qc = useQueryClient();
  const { data: errors, isLoading } = useClientErrors();

  const removeIds = async (ids: string[]) => {
    const { error } = await supabase.from('client_errors' as never).delete().in('id', ids);
    if (error) {
      toast({ title: 'Could not remove: ' + error.message, variant: 'destructive' });
      return;
    }
    qc.setQueryData<ClientErrorRow[]>(['admin-client-errors'], (old) => (old ?? []).filter((r) => !ids.includes(r.id)));
    toast({ title: ids.length > 1 ? 'Errors removed' : 'Marked as fixed' });
  };

  const onFix = async (row: ClientErrorRow) => {
    try {
      await navigator.clipboard.writeText(buildFixPrompt(row));
      toast({
        title: 'Fix request copied',
        description: 'Paste it into the Lovable chat and it will be fixed. Then tap "Fixed" to remove it.',
      });
    } catch {
      toast({ title: 'Could not copy — please try again', variant: 'destructive' });
    }
  };

  // Same message on the same page = same bug; offer to clear all copies.
  const sameAs = (row: ClientErrorRow) =>
    (errors ?? []).filter((r) => r.message === row.message && r.pathname === row.pathname).map((r) => r.id);

  return (
    <Card>
      <CardHeader className="flex flex-row items-start justify-between gap-3 space-y-0">
        <div>
          <CardTitle>{t('clientErrorsTab.title')}</CardTitle>
          <CardDescription>{t('clientErrorsTab.description')}</CardDescription>
        </div>
        {errors && errors.length > 0 && (
          <Button size="sm" variant="outline" onClick={() => removeIds(errors.map((e) => e.id))}>
            Clear all
          </Button>
        )}
      </CardHeader>
      <CardContent>
        {isLoading && (
          <p className="text-center text-muted-foreground py-8">{t('clientErrorsTab.loading')}</p>
        )}
        {!isLoading && (!errors || errors.length === 0) && (
          <p className="text-center text-muted-foreground py-8">{t('clientErrorsTab.none')}</p>
        )}
        {!isLoading && errors && errors.length > 0 && (
          <div className="space-y-2">
            {errors.map((row) => {
              const dupes = sameAs(row);
              return (
                <div key={row.id} className="p-3 border rounded-lg border-destructive/20 bg-destructive/5">
                  <div className="flex items-start justify-between gap-2 mb-1">
                    <div className="flex items-center gap-2 min-w-0">
                      <AlertTriangle className="h-3.5 w-3.5 text-destructive shrink-0" />
                      <Badge variant="outline" className="text-xs">{row.boundary}</Badge>
                      {row.pathname && (
                        <span className="text-xs text-muted-foreground font-mono truncate">{row.pathname}</span>
                      )}
                    </div>
                    <span className="text-xs text-muted-foreground shrink-0">
                      {new Date(row.created_at).toLocaleString()}
                    </span>
                  </div>
                  <p className="text-sm text-foreground break-words">{row.message || t('clientErrorsTab.noMessage')}</p>
                  <div className="flex flex-wrap gap-2 mt-3">
                    <Button size="sm" onClick={() => onFix(row)}>
                      <Wrench className="h-3.5 w-3.5 mr-1.5" /> Fix
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => removeIds(dupes)}>
                      <Check className="h-3.5 w-3.5 mr-1.5" />
                      {dupes.length > 1 ? `Fixed (remove ${dupes.length})` : 'Fixed'}
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
