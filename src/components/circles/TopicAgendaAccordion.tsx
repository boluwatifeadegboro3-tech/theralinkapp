import { BookOpen, Target } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import type { AgendaTemplate } from './types';

interface TopicAgendaAccordionProps {
  agenda: AgendaTemplate;
}

export function TopicAgendaAccordion({ agenda }: TopicAgendaAccordionProps) {
  const { t } = useTranslation('circles');

  return (
    <Accordion type="single" collapsible className="w-full">
      <AccordionItem value="agenda" className="border rounded-lg bg-card">
        <AccordionTrigger className="px-4 text-sm hover:no-underline">
          <div className="flex items-center gap-2">
            <BookOpen className="h-4 w-4 text-primary" />
            <span>{t('topicAgendaAccordion.sessionAgenda', 'Session Agenda: {{title}}', { title: agenda.agenda_title })}</span>
          </div>
        </AccordionTrigger>
        <AccordionContent className="px-4 pb-4">
          <div className="space-y-4 pt-2">
            <div className="flex items-start gap-2">
              <Target className="h-4 w-4 text-primary shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-medium text-muted-foreground uppercase">{t('topicAgendaAccordion.objective', 'Objective')}</p>
                <p className="text-sm text-foreground">{agenda.objective}</p>
              </div>
            </div>

            <div>
              <p className="text-xs font-medium text-muted-foreground uppercase mb-2">{t('topicAgendaAccordion.sessionSteps', 'Session Steps')}</p>
              <ul className="space-y-1">
                {(agenda.agenda_steps as string[]).map((step, i) => (
                  <li key={i} className="text-sm text-muted-foreground flex items-start gap-2">
                    <span className="w-5 h-5 rounded-full bg-primary/10 flex items-center justify-center text-xs font-medium text-primary shrink-0">
                      {i + 1}
                    </span>
                    {step}
                  </li>
                ))}
              </ul>
            </div>

            {agenda.guided_exercise && (
              <div className="p-3 bg-accent/50 rounded-lg">
                <p className="text-xs font-medium text-muted-foreground uppercase mb-1">{t('topicAgendaAccordion.guidedExercise', 'Guided Exercise')}</p>
                <p className="text-sm text-foreground">{agenda.guided_exercise}</p>
              </div>
            )}
          </div>
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}
