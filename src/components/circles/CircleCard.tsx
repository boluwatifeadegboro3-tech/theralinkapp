import { memo } from 'react';
import { Users, UserPlus, UserMinus, ExternalLink, AlertTriangle, Shield } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import type { Circle } from './types';
import { DAY_NAMES } from './types';
import { useTranslation } from 'react-i18next';

interface CircleCardProps {
  circle: Circle;
  memberStatus: string | null;
  memberCount: number;
  meetingLink: string | null;
  hasRiskFlag: boolean;
  hasActiveCircle: boolean;
  isTopicFull: boolean;
  loading: boolean;
  reportDialogOpen: boolean;
  reportingCircle: string | null;
  reportType: string;
  reportNotes: string;
  onJoin: () => void;
  onLeave: () => void;
  onReportDialogChange: (open: boolean) => void;
  onReportTypeChange: (type: string) => void;
  onReportNotesChange: (notes: string) => void;
  onSubmitReport: () => void;
}

const formatTime = (timeStr: string): string => {
  const [hours, minutes] = timeStr.split(':');
  const hour = parseInt(hours);
  const ampm = hour >= 12 ? 'PM' : 'AM';
  const displayHour = hour > 12 ? hour - 12 : hour === 0 ? 12 : hour;
  return `${displayHour}:${minutes} ${ampm}`;
};

export const CircleCard = memo(function CircleCard({
  circle,
  memberStatus,
  memberCount,
  meetingLink,
  hasRiskFlag,
  hasActiveCircle,
  isTopicFull,
  loading,
  reportDialogOpen,
  reportingCircle,
  reportType,
  reportNotes,
  onJoin,
  onLeave,
  onReportDialogChange,
  onReportTypeChange,
  onReportNotesChange,
  onSubmitReport,
}: CircleCardProps) {
  const { t } = useTranslation(['circles', 'common']);
  const isFull = memberCount >= circle.max_size;
  const spotsLeft = circle.max_size - memberCount;

  return (
    <Card 
      className={`${hasRiskFlag ? 'opacity-50' : ''}`}
      role="article"
      aria-label={`${circle.title} ${circle.circle_label} circle`}
    >
      <CardContent className="py-4">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-3">
            <div>
              <h3 className="font-medium text-foreground">
                {circle.title} {circle.circle_label}. {circle.day_of_week !== null ? DAY_NAMES[circle.day_of_week] : ''} {circle.start_time ? formatTime(circle.start_time) : ''}
              </h3>
              <div className="flex items-center gap-3 mt-1 text-sm text-muted-foreground">
                <span className="flex items-center gap-1" aria-label={`${memberCount} of ${circle.max_size} members`}>
                  <Users className="h-3 w-3" aria-hidden="true" />
                  {memberCount}/{circle.max_size}
                </span>
                {isFull ? (
                  <Badge variant="secondary" className="text-xs">{t('circleCard.full')}</Badge>
                ) : (
                  <Badge variant="outline" className="text-xs text-primary border-primary/30">
                    {t('circleCard.spotsLeft', { count: spotsLeft })}
                  </Badge>
                )}
                <span className="flex items-center gap-1 text-xs">
                  <Shield className="h-3 w-3 text-primary" aria-hidden="true" />
                  {t('circleCard.moderatorLed')}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2" role="group" aria-label={t('common:aria.circleActions')}>
            {memberStatus === 'active' ? (
              <>
                <Badge variant="default" className="mr-2">{t('circleCard.member')}</Badge>
                {meetingLink && (
                  <a
                    href={meetingLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Join ${circle.title} meeting in new tab`}
                  >
                    <Button variant="hero" size="sm">
                      <ExternalLink className="h-4 w-4" aria-hidden="true" />
                      {t('circleCard.joinMeeting')}
                    </Button>
                  </a>
                )}
                <Button
                  variant="outline"
                  size="sm"
                  onClick={onLeave}
                  disabled={loading}
                  aria-label={`Leave ${circle.title} circle`}
                >
                  <UserMinus className="h-4 w-4" aria-hidden="true" />
                  {t('circleCard.leave')}
                </Button>
                <Dialog 
                  open={reportDialogOpen && reportingCircle === circle.id} 
                  onOpenChange={onReportDialogChange}
                >
                  <DialogTrigger asChild>
                    <Button variant="ghost" size="sm" aria-label={t('common:aria.reportCircle')}>
                      <AlertTriangle className="h-4 w-4" aria-hidden="true" />
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-md">
                    <DialogHeader>
                      <DialogTitle>{t('circleCard.reportDialogTitle')}</DialogTitle>
                      <DialogDescription>
                        {t('circleCard.reportDialogDescription')}
                      </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <Label>{t('circleCard.issueTypeLabel')}</Label>
                        <Select value={reportType} onValueChange={onReportTypeChange}>
                          <SelectTrigger>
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
                        <Label>{t('circleCard.additionalNotesLabel')}</Label>
                        <Textarea
                          value={reportNotes}
                          onChange={(e) => onReportNotesChange(e.target.value)}
                          placeholder={t('circleCard.additionalNotesPlaceholder')}
                          maxLength={1000}
                        />
                      </div>
                      <Button onClick={onSubmitReport} disabled={!reportType || loading}>
                        {t('circleCard.submitReport')}
                      </Button>
                    </div>
                  </DialogContent>
                </Dialog>
              </>
            ) : memberStatus === 'waitlist' ? (
              <Badge variant="secondary">{t('circleCard.onWaitlist')}</Badge>
            ) : isFull && !isTopicFull ? (
              <Badge variant="secondary" className="text-xs">{t('circleCard.fullTryAnother')}</Badge>
            ) : (
              <Button
                size="sm"
                onClick={onJoin}
                disabled={loading || hasRiskFlag || (hasActiveCircle && !isFull)}
                variant={isFull ? 'outline' : 'default'}
                aria-label={isFull && isTopicFull ? `Join waitlist for ${circle.title}` : `Join ${circle.title} circle`}
              >
                <UserPlus className="h-4 w-4" aria-hidden="true" />
                {isFull && isTopicFull ? t('circleCard.joinWaitlist') : t('circleCard.join')}
              </Button>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
});
