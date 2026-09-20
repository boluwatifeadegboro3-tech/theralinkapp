import { BookOpen } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import type { AgendaTemplate } from './types';
import { useTranslation } from 'react-i18next';

interface AgendasTabProps {
  agendaTemplates: AgendaTemplate[];
}

export function AgendasTab({ agendaTemplates }: AgendasTabProps) {
  const { t } = useTranslation('admin');

  const phaseLabels: Record<string, string> = {
    phase_1: t('agendasTab.phase1'),
    phase_2: t('agendasTab.phase2'),
    phase_3: t('agendasTab.phase3'),
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <BookOpen className="h-5 w-5 text-primary" />
          {t('agendasTab.title')}
        </CardTitle>
        <CardDescription>
          {t('agendasTab.description')}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {['phase_1', 'phase_2', 'phase_3'].map((phase) => (
            <div key={phase}>
              <h3 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
                <Badge variant="outline">{phaseLabels[phase] || phase}</Badge>
              </h3>
              <div className="space-y-2">
                {agendaTemplates
                  .filter(a => a.phase === phase)
                  .map((agenda) => (
                    <div 
                      key={agenda.id}
                      className="p-3 border border-border rounded-lg"
                    >
                      <p className="font-medium text-foreground">{agenda.agenda_title}</p>
                      <p className="text-sm text-muted-foreground mt-1">{agenda.objective}</p>
                      <Badge variant="secondary" className="mt-2">
                        {agenda.topic_category}
                      </Badge>
                    </div>
                  ))}
              </div>
            </div>
          ))}
          {agendaTemplates.length === 0 && (
            <p className="text-center text-muted-foreground py-8">
              {t('agendasTab.noTemplates')}
            </p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
