import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { AlertTriangle, ChevronRight } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import type { Client } from './types';

interface RiskFlagClientCardProps {
  client: Client;
}

export function RiskFlagClientCard({ client }: RiskFlagClientCardProps) {
  const { t } = useTranslation('therapist');
  return (
    <Card className="border-destructive/30 bg-destructive/5">
      <CardContent className="p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-destructive/20 flex items-center justify-center">
              <AlertTriangle className="h-5 w-5 text-destructive" />
            </div>
            <div>
              <p className="font-medium">
                {client.profile.nickname || t('riskFlagClientCard.clientFallback')}
              </p>
              <p className="text-sm text-destructive">{t('riskFlagClientCard.activeRiskFlag')}</p>
            </div>
          </div>
          <Link to={`/therapist/client/${client.client_user_id}`}>
            <Button variant="destructive" size="sm">
              {t('riskFlagClientCard.viewDetails')}
              <ChevronRight className="h-4 w-4 ml-1" />
            </Button>
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}
