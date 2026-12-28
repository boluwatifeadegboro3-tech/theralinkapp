import { useTherapistPhoto } from '@/components/common/TherapistPhoto';
import { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { ChevronRight } from 'lucide-react';
import { LgbtqAffirmingBadge } from '@/components/therapist/LgbtqAffirmingBadge';
import type { DiscoverableTherapist } from './TherapistDiscoveryPanel';

const AVATAR_COLORS = ['#7ec8a4', '#a4b8c4', '#c4a4b8', '#c4b8a4', '#a4c4b0', '#b8a4c4'];
function avatarColorFor(id: string) {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0;
  return AVATAR_COLORS[h % AVATAR_COLORS.length];
}
function initialsOf(name: string) {
  return name.split(' ').filter(Boolean).slice(0, 2).map((n) => n[0]?.toUpperCase()).join('') || '?';
}

/** A therapist's photo is private, so it is shown through a short-lived link; initials until then. */
export function TherapistAvatar(props: { name: string; src?: string | null; id: string; size?: number }) {
  const link = useTherapistPhoto(props.src);
  return <TherapistAvatarView {...props} src={link} />;
}

function TherapistAvatarView({
  name, src, id, size = 52,
}: { name: string; src?: string | null; id: string; size?: number }) {
  if (src) {
    return (
      <img
        src={src}
        alt={name}
        className="rounded-full object-cover shrink-0"
        style={{ width: size, height: size }}
        loading="lazy"
        decoding="async"
        referrerPolicy="no-referrer"
      />
    );
  }
  return (
    <div
      className="rounded-full flex items-center justify-center shrink-0 text-cream font-semibold"
      style={{
        width: size,
        height: size,
        background: avatarColorFor(id),
        fontSize: size * 0.36,
        fontFamily: "var(--font-display)",
      }}
    >
      {initialsOf(name)}
    </div>
  );
}

export function TherapistTag({ label }: { label: string }) {
  return (
    <span
      className="text-[11px] font-medium rounded-full px-2.5 py-1 text-[#5a564e] dark:text-[#c7c2b6]"
      style={{ background: 'var(--neutral-skeleton)', border: '1px solid var(--neutral-divider)' }}
    >
      {label}
    </span>
  );
}

// Shared card body for every "Find a Therapist" surface (the authenticated
// marketplace and the logged-out public page) so the same therapist data
// always reads the same way, with a fixed 2-line bio clamp keeping grid rows
// even. Only the action row below differs per surface, so it's passed in as
// `footer` rather than duplicated.
export function TherapistCardShell({
  t,
  onOpen,
  footer,
}: {
  t: DiscoverableTherapist;
  onOpen: (id: string) => void;
  footer: ReactNode;
}) {
  const { t: translate } = useTranslation('therapist');
  const name = t.public_display_name || t.nickname || translate('marketplace.therapistFallback');
  const tags = (t.public_focus_areas || []).slice(0, 3);
  const availability =
    t.public_accepting_clients === false ? translate('marketplace.currentlyFull') : translate('marketplace.acceptingClients');
  return (
    <div
      className="rounded-[20px] p-5 flex flex-col h-full"
      style={{ background: 'hsl(var(--card))', border: '1px solid var(--neutral-divider)' }}
    >
      <button
        type="button"
        onClick={() => onOpen(t.id)}
        className="group relative text-left w-full flex-1 rounded-xl -m-1 p-1 transition-colors hover:bg-foreground/[0.03] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sage"
      >
        <ChevronRight
          className="absolute right-1 top-1 h-4 w-4 opacity-40 transition-all group-hover:opacity-80 group-hover:translate-x-0.5"
          style={{ color: 'hsl(var(--forest))' }}
          aria-hidden="true"
        />
        <div className="flex gap-3 mb-3 pr-5">
          <TherapistAvatar name={name} src={t.therapist_avatar_url || t.public_photo_url} id={t.id} />
          <div className="min-w-0 flex-1">
            <h3
              className="text-[17px] leading-tight font-semibold truncate group-hover:underline"
              style={{ color: 'hsl(var(--foreground))' }}
            >
              {name}
            </h3>
            <p className="text-[12px] mt-0.5" style={{ color: 'hsl(var(--ink-soft))' }}>
              {[t.public_modality, t.public_region].filter(Boolean).join(' · ') || translate('marketplace.therapistFallbackLabel')}
            </p>
            {t.public_years_experience ? (
              <p className="text-[12px] mt-0.5 font-medium" style={{ color: 'hsl(var(--forest))' }}>
                {translate('findSupportPage.yearsOfPractice', { count: t.public_years_experience })}
              </p>
            ) : null}
            {t.sliding_scale && (
              <p className="text-[12px] mt-0.5" style={{ color: 'hsl(var(--forest))' }}>
                {translate('profilePage.slidingScale')}
              </p>
            )}
            {t.lgbtq_affirming && (
              <div className="mt-1.5">
                <LgbtqAffirmingBadge compact />
              </div>
            )}
            {tags.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mt-2">
                {tags.map((tg) => <TherapistTag key={tg} label={tg} />)}
              </div>
            )}
          </div>
        </div>

        {t.public_bio && (
          <p className="text-[13.5px] leading-relaxed line-clamp-2 mb-3" style={{ color: 'hsl(var(--ink))' }}>
            {t.public_bio}
          </p>
        )}

        <div className="flex items-center justify-between gap-2 mb-3">
          <p className="text-[12px]" style={{ color: 'hsl(var(--forest))' }}>
            {availability}
          </p>
          <span
            className="text-[11.5px] font-medium inline-flex items-center gap-0.5 opacity-70 group-hover:opacity-100"
            style={{ color: 'hsl(var(--forest))' }}
          >
            {translate('marketplace.viewProfile')}
            <ChevronRight className="h-3 w-3" aria-hidden="true" />
          </span>
        </div>
      </button>

      {footer}
    </div>
  );
}
