import { createPortal } from 'react-dom';
import { useTranslation } from 'react-i18next';
import { BarChart3, Home, MoreHorizontal, Users, type LucideIcon } from 'lucide-react';
import { useKeyboardOpen } from '@/hooks/useKeyboardOpen';

export type OrgPlace = 'home' | 'people' | 'insights' | 'more';
export const ORG_PLACES: OrgPlace[] = ['home', 'people', 'insights', 'more'];

/** The four places in an organisation, for the phone bar and the row on computers. */
export function useOrgPlaces(): { key: OrgPlace; label: string; icon: LucideIcon }[] {
  const { t } = useTranslation(['enterprise', 'common']);
  return [
    { key: 'home', label: t('common:nav.home', 'Home'), icon: Home },
    { key: 'people', label: t('tabs.people', 'People'), icon: Users },
    { key: 'insights', label: t('tabs.insights', 'Insights'), icon: BarChart3 },
    { key: 'more', label: t('common:nav.more', 'More'), icon: MoreHorizontal },
  ];
}

interface OrgNavProps { active: OrgPlace; onSelect: (p: OrgPlace) => void; label: string }

export function OrgTopNav({ active, onSelect, label }: OrgNavProps) {
  const places = useOrgPlaces();
  return (
    <nav aria-label={label} className="mb-8 hidden gap-2 md:flex">
      {places.map(({ key, label: name }) => (
        <button
          key={key}
          type="button"
          aria-current={active === key ? 'page' : undefined}
          onClick={() => onSelect(key)}
          className={`min-h-11 rounded-full px-5 text-[15px] font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${active === key ? 'bg-forest text-forest-foreground' : 'text-muted-foreground hover:bg-muted/50 hover:text-foreground'}`}
        >
          {name}
        </button>
      ))}
    </nav>
  );
}

export function OrgBottomBar({ active, onSelect, label }: OrgNavProps) {
  const places = useOrgPlaces();
  if (useKeyboardOpen()) return null;
  return createPortal(
    <nav aria-label={label} className="fixed inset-x-0 bottom-0 z-50 border-t border-card-border bg-card/95 backdrop-blur-xl md:hidden" style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}>
      <div className="mx-auto flex max-w-md items-stretch py-1.5">
        {places.map(({ key, label: name, icon: Icon }) => (
          <button
            key={key}
            type="button"
            aria-current={active === key ? 'page' : undefined}
            onClick={() => onSelect(key)}
            className={`flex min-h-[56px] min-w-0 flex-1 flex-col items-center justify-center gap-1 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${active === key ? 'font-semibold text-forest dark:text-foreground' : 'text-muted-foreground'}`}
          >
            <Icon className="h-5 w-5" strokeWidth={active === key ? 2 : 1.6} aria-hidden="true" />
            <span className="max-w-full truncate text-[12px]">{name}</span>
          </button>
        ))}
      </div>
    </nav>,
    document.body,
  );
}
