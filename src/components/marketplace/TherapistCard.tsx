import { useTranslation } from 'react-i18next';
import { Star, Check, MapPin, Monitor, Gift, ArrowRight } from 'lucide-react';
import { humanizeValue } from '@/lib/humanLabels';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { formatRate } from '@/lib/currencyUtils';
import { LgbtqAffirmingBadge } from '@/components/therapist/LgbtqAffirmingBadge';

export interface TherapistData {
  id: string;
  nickname: string | null;
  therapist_bio: string | null;
  therapist_specialties: string[] | null;
  therapist_hourly_rate: number | null;
  therapist_available: boolean;
  therapist_verified: boolean;
  therapist_avatar_url: string | null;
  therapist_currency: string | null;
  lgbtq_affirming?: boolean | null;
  public_session_format?: string | null;
  free_consultation?: boolean | null;
  averageRating?: number;
  reviewCount?: number;
}

interface TherapistCardProps {
  therapist: TherapistData;
  onClick: () => void;
}

export function TherapistCard({ therapist, onClick }: TherapistCardProps) {
  const { t } = useTranslation('therapist');
  const displayName = therapist.nickname || t('therapistCard.defaultName');
  const specialties = therapist.therapist_specialties || [];
  const sessionFormat = humanizeValue(therapist.public_session_format);

  return (
    <Card 
      className="cursor-pointer hover:shadow-lg transition-all hover:border-primary/50"
      onClick={onClick}
    >
      <CardContent className="p-4">
        <div className="flex gap-4">
          {/* Avatar */}
          <div className="shrink-0">
            {therapist.therapist_avatar_url ? (
              <img
                src={therapist.therapist_avatar_url}
                alt={displayName}
                width={64}
                height={64}
                loading="lazy"
                decoding="async"
                referrerPolicy="no-referrer"
                className="w-16 h-16 rounded-full object-cover"
              />
            ) : (
              <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
                <span className="text-xl font-bold text-primary">
                  {displayName[0].toUpperCase()}
                </span>
              </div>
            )}
          </div>

          {/* Info */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1 flex-wrap">
              <h3 className="font-semibold text-foreground truncate">{displayName}</h3>
              {therapist.therapist_verified && (
                <Check className="w-4 h-4 text-success shrink-0" aria-label={t('therapistCard.verified')} />
              )}
              {therapist.lgbtq_affirming && <LgbtqAffirmingBadge compact />}
            </div>

            {/* Rating */}
            {therapist.averageRating && therapist.averageRating > 0 ? (
              <div className="flex items-center gap-1 mb-2">
                <Star className="w-4 h-4 text-warning fill-warning" />
                <span className="text-sm font-medium">{therapist.averageRating.toFixed(1)}</span>
                <span className="text-sm text-muted-foreground">
                  {t('therapistCard.review', { count: therapist.reviewCount })}
                </span>
              </div>
            ) : (
              <p className="text-sm text-muted-foreground mb-2">{t('therapistCard.newToPlatform')}</p>
            )}

            {/* Specialties */}
            <div className="flex flex-wrap gap-1 mb-3">
              {specialties.slice(0, 3).map((specialty) => (
                <Badge key={specialty} variant="secondary" className="text-xs">
                  {specialty}
                </Badge>
              ))}
              {specialties.length > 3 && (
                <Badge variant="outline" className="text-xs">
                  +{specialties.length - 3}
                </Badge>
              )}
            </div>

            {/* Practicalities */}
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mb-2 text-xs text-muted-foreground">
              {sessionFormat && (
                <span className="inline-flex items-center gap-1">
                  {sessionFormat === 'In person' ? (
                    <MapPin className="w-3.5 h-3.5" />
                  ) : (
                    <Monitor className="w-3.5 h-3.5" />
                  )}
                  {sessionFormat}
                </span>
              )}
              {therapist.free_consultation && (
                <span className="inline-flex items-center gap-1 text-success">
                  <Gift className="w-3.5 h-3.5" />
                  {t('therapistCard.freeFirstConsultation')}
                </span>
              )}
            </div>

            {/* Price and availability */}
            <div className="flex items-center justify-between gap-2">
              {therapist.therapist_hourly_rate ? (
                <span className="text-sm font-medium">
                  {t('therapistCard.perSession', { amount: formatRate(therapist.therapist_hourly_rate, therapist.therapist_currency) })}
                </span>
              ) : (
                <span className="text-sm text-muted-foreground">{t('therapistCard.contactForPricing')}</span>
              )}

              <Badge
                variant={therapist.therapist_available ? 'default' : 'secondary'}
                className={therapist.therapist_available ? 'bg-success text-success-foreground' : 'text-muted-foreground'}
              >
                {therapist.therapist_available ? t('therapistCard.available') : t('therapistCard.notTakingNewClients')}
              </Badge>
            </div>

            <p className="mt-2 flex items-center gap-1 text-xs text-primary font-medium">
              {t('therapistCard.tapToViewProfile')}
              <ArrowRight className="w-3.5 h-3.5" />
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
