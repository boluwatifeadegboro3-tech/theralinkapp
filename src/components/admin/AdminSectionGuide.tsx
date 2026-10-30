import { Info } from 'lucide-react';
import { useTranslation } from 'react-i18next';

/** Valid tab keys for the admin console's "About this section" guide. */
export const ADMIN_GUIDE_KEYS = new Set([
  'analytics', 'funnel', 'insights', 'users', 'flags', 'moderators', 'agendas',
  'circles', 'tracks', 'applications', 'marketplace', 'verification',
  'profilechanges', 'waitlist', 'earlyaccess', 'feedback', 'errors',
  'featureFlags', 'supportTickets',
]);

/** Valid tab keys for the founder console's "About this section" guide. */
export const FOUNDER_GUIDE_KEYS = new Set(['overview', 'people', 'engagement', 'live']);

/** Plain-English explanation of each admin/founder section: what it shows, why it matters, what to do. */
export function AdminSectionGuide({ guideKey, founder }: { guideKey?: string; founder?: boolean }) {
  const { t } = useTranslation('admin');
  const keys = founder ? FOUNDER_GUIDE_KEYS : ADMIN_GUIDE_KEYS;
  if (!guideKey || !keys.has(guideKey)) return null;
  const base = founder ? `adminSectionGuide.founderGuides.${guideKey}` : `adminSectionGuide.guides.${guideKey}`;
  return (
    <details className="border-b border-border py-3 mb-6 text-sm">
      <summary className="cursor-pointer text-muted-foreground flex items-center gap-2">
        <Info className="h-4 w-4 text-primary" aria-hidden /> {t('adminSectionGuide.aboutThisSection')}
      </summary>
      <dl className="space-y-3 pt-4 max-w-3xl">
        <div><dt className="font-medium text-foreground">{t('adminSectionGuide.whatThisShows')}</dt><dd className="text-muted-foreground">{t(`${base}.what`)}</dd></div>
        <div><dt className="font-medium text-foreground">{t('adminSectionGuide.whyItMatters')}</dt><dd className="text-muted-foreground">{t(`${base}.why`)}</dd></div>
        <div><dt className="font-medium text-foreground">{t('adminSectionGuide.whatToDo')}</dt><dd className="text-muted-foreground">{t(`${base}.todo`)}</dd></div>
      </dl>
    </details>
  );
}
