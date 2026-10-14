import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { format } from '@/lib/dateFormat';
import { ClipboardList, Check } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { supabase } from '@/integrations/supabase/client';

interface IntakeFormCardProps {
  connectionId: string;
  therapistName: string;
}

/**
 * Nudges a client to fill in the structured intake form once per
 * connection, so the therapist gets real presenting-problem/history context
 * instead of only free-text profile fields.
 */
export function IntakeFormCard({ connectionId, therapistName }: IntakeFormCardProps) {
  const { t } = useTranslation('dashboard');
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [submittedAt, setSubmittedAt] = useState<string | null>(null);

  useEffect(() => {
    if (!connectionId) return;
    (async () => {
      setLoading(true);
      try {
        const { data } = await (supabase as any)
          .from('client_intake_forms')
          .select('submitted_at')
          .eq('therapist_client_id', connectionId)
          .maybeSingle();
        setSubmittedAt(data?.submitted_at ?? null);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    })();
  }, [connectionId]);

  if (loading) return <Skeleton className="h-16 w-full rounded-2xl" />;

  if (submittedAt) {
    return (
      <Card className="border-border/70">
        <CardContent className="p-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 min-w-0">
            <Check className="h-4 w-4 text-success shrink-0" />
            <p className="text-sm text-muted-foreground truncate">
              {t('intakeFormCard.submittedOn', { date: format(new Date(submittedAt), 'MMM d, yyyy') })}
            </p>
          </div>
          <Button size="sm" variant="outline" onClick={() => navigate(`/intake/${connectionId}`)}>
            {t('intakeFormCard.edit')}
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-primary/20 bg-primary/5">
      <CardContent className="p-4 flex items-center justify-between gap-3">
        <div className="flex items-start gap-2 min-w-0">
          <ClipboardList className="h-4 w-4 text-primary shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-medium text-foreground">{t('intakeFormCard.title')}</p>
            <p className="text-xs text-muted-foreground mt-0.5">
              {t('intakeFormCard.description', { name: therapistName })}
            </p>
          </div>
        </div>
        <Button size="sm" className="shrink-0" onClick={() => navigate(`/intake/${connectionId}`)}>
          {t('intakeFormCard.start')}
        </Button>
      </CardContent>
    </Card>
  );
}
