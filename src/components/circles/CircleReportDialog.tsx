import { Flag } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

export interface CircleReportProps {
  open: boolean;
  reportType: string;
  reportNotes: string;
  loading: boolean;
  onOpenChange: (open: boolean) => void;
  onTypeChange: (v: string) => void;
  onNotesChange: (v: string) => void;
  onSubmit: () => void;
}

/** "Report a problem" for a member's own circle. */
export function CircleReportDialog({ circleId, triggerClassName, ...p }: CircleReportProps & { circleId: string; triggerClassName?: string }) {
  const { t } = useTranslation('circles');
  return (
    <Dialog open={p.open} onOpenChange={p.onOpenChange}>
      <DialogTrigger asChild>
        <button type="button" className={triggerClassName}>
          <Flag className="h-4 w-4" aria-hidden="true" /> {t('circlesPage.reportProblem', 'Report a problem')}
        </button>
      </DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>{t('circleCard.reportDialogTitle')}</DialogTitle>
          <DialogDescription>{t('circleCard.reportDialogDescription')}</DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor={`circle-issue-${circleId}`}>{t('circleCard.issueTypeLabel')}</Label>
            <Select value={p.reportType} onValueChange={p.onTypeChange}>
              <SelectTrigger id={`circle-issue-${circleId}`}>
                <SelectValue placeholder={t('circleCard.selectIssueTypePlaceholder')} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="harassment">{t('circleCard.issueHarassment')}</SelectItem>
                <SelectItem value="self_harm_language">{t('circleCard.issueCrisisBehavior')}</SelectItem>
                <SelectItem value="medical_advice">{t('circleCard.issueMedicalAdvice')}</SelectItem>
                <SelectItem value="boundary_violation">{t('circleCard.issueRuleViolation')}</SelectItem>
                <SelectItem value="spam">{t('circleCard.issueSpam')}</SelectItem>
                <SelectItem value="other">{t('circleCard.issueOther')}</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor={`circle-notes-${circleId}`}>{t('circleCard.additionalNotesLabel')}</Label>
            <Textarea
              id={`circle-notes-${circleId}`}
              value={p.reportNotes}
              onChange={(e) => p.onNotesChange(e.target.value)}
              placeholder={t('circleCard.additionalNotesPlaceholder')}
              maxLength={1000}
            />
          </div>
          <Button onClick={p.onSubmit} disabled={!p.reportType || p.loading}>{t('circleCard.submitReport')}</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
