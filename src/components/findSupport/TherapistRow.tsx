import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ChevronRight } from 'lucide-react';
import type { DiscoverableTherapist } from './TherapistDiscoveryPanel';

function initialsOf(name: string) {
  return name.split(' ').filter(Boolean).slice(0, 2).map((n) => n[0]?.toUpperCase()).join('') || '?';
}

/**
 * One quiet row per therapist on Find a therapist: who they are, how they
 * work and what they help with. The whole row opens their profile, where a
 * session is requested, so the list never repeats a button on every card.
 */
export function TherapistRow({ t: therapist }: { t: DiscoverableTherapist }) {
  const { t } = useTranslation('therapist');
  const name = therapist.public_display_name || therapist.nickname || t('therapistRow.therapist', 'Therapist');
  const photo = therapist.public_photo_url || therapist.therapist_avatar_url;
  const years = therapist.public_years_experience;
  const format = (therapist.public_session_format || '').toString();
  const formatLabel = format === 'online'
    ? t('therapistRow.video', 'Video')
    : format === 'in_person'
      ? t('therapistRow.inPerson', 'In person')
      : format === 'both'
        ? t('therapistRow.both', 'Video or in person')
        : '';
  const meta = [
    therapist.public_modality,
    years ? t('therapistRow.years', { count: years, defaultValue: '{{count}} years' }) : '',
    formatLabel,
  ].filter(Boolean).join(' · ');
  const topics = (therapist.public_focus_areas ?? []).slice(0, 3).join(', ');
  const closed = therapist.public_accepting_clients === false;

  return (
    <Link
      to={`/therapists/${therapist.id}`}
      className="flex min-h-[88px] items-center gap-4 rounded-2xl border border-card-border bg-card p-4 transition-colors hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      {photo ? (
        <img src={photo} alt="" width={56} height={56} loading="lazy" decoding="async" referrerPolicy="no-referrer" className="h-14 w-14 shrink-0 rounded-full object-cover" />
      ) : (
        <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-sage-pale font-display text-[19px] text-forest" aria-hidden="true">
          {initialsOf(name)}
        </span>
      )}
      <span className="min-w-0 flex-1">
        <span className="block font-display text-[19px] leading-tight text-foreground">{name}</span>
        {meta && <span className="mt-0.5 block text-[13px] text-muted-foreground">{meta}</span>}
        {topics && <span className="mt-1.5 block text-[13.5px] leading-5 text-foreground/80">{topics}</span>}
        {closed && <span className="mt-1 block text-[12.5px] font-medium text-muted-foreground">{t('therapistRow.notTaking', 'Not taking new clients')}</span>}
      </span>
      <ChevronRight className="h-5 w-5 shrink-0 text-muted-foreground" aria-hidden="true" />
    </Link>
  );
}
