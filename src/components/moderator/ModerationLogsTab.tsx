import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import type { ModerationLog } from './types';
import { useTranslation } from 'react-i18next';
import { dateLanguage } from '@/lib/dateFormat';

interface ModerationLogsTabProps {
  logs: ModerationLog[];
}

export function ModerationLogsTab({ logs }: ModerationLogsTabProps) {
  const { t } = useTranslation('moderator');

  if (logs.length === 0) {
    return (
      <Card>
        <CardContent className="py-8 text-center text-muted-foreground">
          {t('moderationLogsTab.noLogs')}
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {logs.map((log) => (
        <Card key={log.id}>
          <CardContent className="pt-4">
            <div className="flex items-start justify-between">
              <div>
                <Badge variant="outline" className="mb-2">
                  {log.incident_type.replace('_', ' ')}
                </Badge>
                {log.notes && (
                  <p className="text-sm text-muted-foreground">{log.notes}</p>
                )}
                <p className="text-xs text-muted-foreground mt-2">
                  {new Date(log.created_at).toLocaleString(dateLanguage())}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
