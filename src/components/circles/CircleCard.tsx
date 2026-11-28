import { memo } from 'react';
import { Users, UserPlus, UserMinus, ExternalLink, AlertTriangle, ShieldCheck, CalendarDays } from 'lucide-react';
import anxietyPhoto from '@/assets/topic-anxiety.webp';
import forestPhoto from '@/assets/topic-burnout.webp';
import everydayPhoto from '@/assets/circle-everyday.webp';
import hillsPhoto from '@/assets/circle-hills.webp';
import griefPhoto from '@/assets/topic-grief.webp';
import lakePhoto from '@/assets/auth-forest-lake.webp';

const PHOTO_BY_TOPIC: Record<string, string> = {
  anxiety: anxietyPhoto,
  burnout: forestPhoto,
  stress: forestPhoto,
  life_transitions: forestPhoto,
  relationships: hillsPhoto,
  loneliness: hillsPhoto,
  grief: griefPhoto,
  depression: lakePhoto,
  low_mood: lakePhoto,
};
const ROTATION = [anxietyPhoto, forestPhoto, everydayPhoto, hillsPhoto, griefPhoto, lakePhoto];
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
  // Each topic leads with its own photo; sibling circles (B, C…) rotate
  // through the set so a topic's list doesn't repeat one picture.
  const basePhoto = PHOTO_BY_TOPIC[circle.topic] ?? everydayPhoto;
  const labelOffset = Math.max(0, (circle.circle_label || 'A').toUpperCase().charCodeAt(0) - 65);
  const photo = labelOffset === 0 ? basePhoto : ROTATION.filter((src) => src !== basePhoto)[(labelOffset - 1) % (ROTATION.length - 1)];

  return (
    <Card
      className={`rounded-2xl border-card-border bg-card shadow-[0_1px_2px_hsl(var(--foreground)/0.04)] transition-[box-shadow,transform] duration-300 hover:-translate-y-0.5 hover:shadow-[0_12px_30px_-18px_hsl(var(--forest)/0.35)] motion-reduce:transform-none ${hasRiskFlag ? 'opacity-50' : ''}`}
      role="article"
      aria-label={`${circle.title} ${circle.circle_label} circle`}
    >
      <CardContent className="p-4 sm:p-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 items-start gap-4">
            <img
              src={photo}
              alt=""
              width={112}
              height={112}
              loading="lazy"
              className="h-20 w-20 shrink-0 rounded-2xl object-cover sm:h-24 sm:w-24"
            />
            <div className="min-w-0">
              <h3 className="font-display text-lg leading-snug text-foreground sm:text-xl">
                {circle.title} {circle.circle_label}
              </h3>
              {circle.description && (
                <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-muted-foreground">{circle.description}</p>
              )}
              <div className="mt-2.5 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                <span className="inline-flex items-center gap-1 rounded-full bg-sage-pale px-2.5 py-1 font-medium text-forest">
                  <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                  {t('circleCard.moderatorLed')}
                </span>
                {(circle.day_of_week !== null || circle.start_time) && (
                  <span className="inline-flex items-center gap-1">
                    <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" />
                    {circle.day_of_week !== null ? DAY_NAMES[circle.day_of_week] : ''} {circle.start_time ? formatTime(circle.start_time) : ''}
                  </span>
                )}
                <span className="inline-flex items-center gap-1" aria-label={`${memberCount} of ${circle.max_size} members`}>
                  <Users className="h-3.5 w-3.5" aria-hidden="true" />
                  {memberCount}/{circle.max_size}
                </span>
                {isFull ? (
                  <Badge variant="secondary" className="text-xs">{t('circleCard.full')}</Badge>
                ) : (
                  <Badge variant="outline" className="text-xs text-primary border-primary/30">
                    {t('circleCard.spotsLeft', { count: spotsLeft })}
                  </Badge>
                )}
              </div>
            </div>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-2 sm:justify-end" role="group" aria-label={t('common:aria.circleActions')}>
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
                    <Label htmlFor={`circle-issue-${circle.id}`}>{t('circleCard.issueTypeLabel')}</Label>
                        <Select value={reportType} onValueChange={onReportTypeChange}>
                          <SelectTrigger id={`circle-issue-${circle.id}`}>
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
                        <Label htmlFor={`circle-notes-${circle.id}`}>{t('circleCard.additionalNotesLabel')}</Label>
                        <Textarea
                          id={`circle-notes-${circle.id}`}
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
                disabled={loading || hasRiskFlag}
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
