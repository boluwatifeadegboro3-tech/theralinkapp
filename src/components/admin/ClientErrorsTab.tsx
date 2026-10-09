import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { AlertTriangle } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { supabase } from '@/integrations/supabase/client';

interface ClientErrorRow {
  id: string;
  boundary: string;
  message: string | null;
  pathname: string | null;
  created_at: string;
}

/**
 * client_errors has existed since 20261002215356_... (every ErrorBoundary
 * catch, plus window.onerror/unhandledrejection as of this batch, writes a
 * row here) but nothing ever rendered it — production crashes were
 * captured and then invisible. This is the minimal "make it visible" step;
 * a real alerting pipeline (Sentry or similar) is a further upgrade on
 * top, not a replacement for this.
 */
function useClientErrors() {
  return useQuery({
    queryKey: ['admin-client-errors'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('client_errors' as never)
        .select('id, boundary, message, pathname, created_at')
        .order('created_at', { ascending: false })
        .limit(100);
      if (error) throw error;
      return (data ?? []) as unknown as ClientErrorRow[];
    },
    staleTime: 30_000,
  });
}

export function ClientErrorsTab() {
  const { t } = useTranslation('admin');
  const { data: errors, isLoading } = useClientErrors();

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t('clientErrorsTab.title')}</CardTitle>
        <CardDescription>{t('clientErrorsTab.description')}</CardDescription>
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
            {errors.map((row) => (
              <div key={row.id} className="p-3 border rounded-lg border-destructive/20 bg-destructive/5">
                <div className="flex items-start justify-between gap-2 mb-1">
                  <div className="flex items-center gap-2">
                    <AlertTriangle className="h-3.5 w-3.5 text-destructive shrink-0" />
                    <Badge variant="outline" className="text-xs">{row.boundary}</Badge>
                    {row.pathname && (
                      <span className="text-xs text-muted-foreground font-mono">{row.pathname}</span>
                    )}
                  </div>
                  <span className="text-xs text-muted-foreground shrink-0">
                    {new Date(row.created_at).toLocaleString()}
                  </span>
                </div>
                <p className="text-sm text-foreground break-words">{row.message || t('clientErrorsTab.noMessage')}</p>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
