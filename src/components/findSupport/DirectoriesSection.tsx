import { toCountryCode } from '@/lib/crisisDirectory';
import { useState } from 'react';
import { ExternalLink, ChevronDown, ChevronRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';

interface Directory {
  name: string;
  full: string;
  descKey: string;
  href: string;
}

interface Region {
  id: string;
  regionKey: string;
  directories: Directory[];
}

export const WORLD_DIRECTORIES: Region[] = [
  {
    id: 'uk',
    regionKey: 'uk',
    directories: [
      { name: 'BACP', full: 'British Association for Counselling and Psychotherapy', descKey: 'bacp', href: 'https://www.bacp.co.uk/search/Therapists' },
      { name: 'UKCP', full: 'UK Council for Psychotherapy', descKey: 'ukcp', href: 'https://www.psychotherapy.org.uk/find-a-therapist/' },
      { name: 'BABCP', full: 'British Association for Behavioural and Cognitive Psychotherapies', descKey: 'babcp', href: 'https://cbtregisteruk.com/' },
      { name: 'HCPC', full: 'Health and Care Professions Council', descKey: 'hcpc', href: 'https://www.hcpc-uk.org/check-the-register/' },
    ],
  },
  {
    id: 'us',
    regionKey: 'us',
    directories: [
      { name: 'Psychology Today', full: 'Psychology Today Therapist Finder', descKey: 'psychologyToday', href: 'https://www.psychologytoday.com/us/therapists' },
      { name: 'APA Locator', full: 'American Psychological Association', descKey: 'apaLocator', href: 'https://locator.apa.org/' },
      { name: 'GoodTherapy', full: 'GoodTherapy', descKey: 'goodTherapy', href: 'https://www.goodtherapy.org/' },
      { name: 'Inclusive Therapists', full: 'Inclusive Therapists', descKey: 'inclusiveTherapists', href: 'https://www.inclusivetherapists.com/' },
    ],
  },
  {
    id: 'ca',
    regionKey: 'ca',
    directories: [
      { name: 'CCPA', full: 'Canadian Counselling and Psychotherapy Association', descKey: 'ccpa', href: 'https://www.ccpa-accp.ca/find-a-canadian-certified-counsellor/' },
      { name: 'CRPO', full: 'College of Registered Psychotherapists of Ontario', descKey: 'crpo', href: 'https://www.crpo.ca/find-a-registered-psychotherapist/' },
    ],
  },
  {
    id: 'au',
    regionKey: 'au',
    directories: [
      { name: 'APS', full: 'Australian Psychological Society', descKey: 'aps', href: 'https://psychology.org.au/find-a-psychologist' },
      { name: 'PACFA', full: 'Psychotherapy and Counselling Federation of Australia', descKey: 'pacfa', href: 'https://www.pacfa.org.au/portal/Find-a-Therapist/Portal/Register/Find-a-Therapist.aspx' },
      { name: 'NZAC', full: 'New Zealand Association of Counsellors', descKey: 'nzac', href: 'https://www.nzac.org.nz/find-a-counsellor/' },
    ],
  },
  {
    id: 'ie',
    regionKey: 'ie',
    directories: [
      { name: 'IACP', full: 'Irish Association for Counselling and Psychotherapy', descKey: 'iacp', href: 'https://iacp.ie/find-a-therapist' },
      { name: 'PSI', full: 'Psychological Society of Ireland', descKey: 'psi', href: 'https://www.psychologicalsociety.ie/find-a-psychologist' },
    ],
  },
  {
    id: 'eu',
    regionKey: 'eu',
    directories: [
      { name: 'EFPA', full: 'European Federation of Psychologists Associations', descKey: 'efpa', href: 'https://www.efpa.eu/members' },
      { name: 'BPtK (Germany)', full: 'Bundespsychotherapeutenkammer', descKey: 'bptk', href: 'https://www.bptk.de/' },
      { name: 'France', full: 'Annuaire des Psychologues (FFPP)', descKey: 'ffpp', href: 'https://www.ffpp.net/annuaire' },
      { name: "It's Complicated", full: "It's Complicated", descKey: 'itsComplicated', href: 'https://complicated.life/' },
    ],
  },
  {
    id: 'global',
    regionKey: 'global',
    directories: [
      { name: 'Therapy Route', full: 'Therapy Route', descKey: 'therapyRoute', href: 'https://www.therapyroute.com/' },
      { name: 'Inclusive Therapists Global', full: 'Inclusive Therapists', descKey: 'inclusiveTherapistsGlobal', href: 'https://www.inclusivetherapists.com/' },
      { name: 'Psychology Today Worldwide', full: 'Psychology Today', descKey: 'psychologyTodayWorldwide', href: 'https://www.psychologytoday.com/' },
      { name: 'Find a Helpline', full: 'Find a Helpline', descKey: 'findAHelpline', href: 'https://findahelpline.com/' },
    ],
  },
];

interface Props {
  forestDeep: string;
  forest: string;
  sage: string;
  cream: string;
  ink: string;
  inkSoft: string;
  showHeading?: boolean;
  defaultOpenRegion?: string;
}

export function DirectoriesSection({
  forestDeep,
  forest,
  sage,
  cream,
  ink,
  inkSoft,
  showHeading = true,
  defaultOpenRegion,
}: Props) {
  const { t } = useTranslation('findSupport');
  // Guess default region from browser locale if not supplied.
  const guessed = (() => {
    if (defaultOpenRegion) return defaultOpenRegion;
    if (typeof navigator === 'undefined') return 'global';
    const loc = (navigator.language || 'en').toLowerCase();
    if (loc.includes('gb')) return 'uk';
    if (loc.includes('us')) return 'us';
    if (loc.includes('ca')) return 'ca';
    if (loc.includes('au') || loc.includes('nz')) return 'au';
    if (loc.includes('ie')) return 'ie';
    if (loc.startsWith('de') || loc.startsWith('fr') || loc.startsWith('es') || loc.startsWith('it') || loc.startsWith('nl')) return 'eu';
    return 'global';
  })();
  const [open, setOpen] = useState<Record<string, boolean>>(() => ({ [guessed]: true }));

  return (
    <section className="mb-12">
      {showHeading && (
        <h2
          className="text-center mb-2"
          style={{ fontFamily: "var(--font-display)", color: forestDeep, fontSize: 'clamp(26px, 3.5vw, 32px)' }}
        >
          {t('directoriesSection.heading')}
        </h2>
      )}
      <p className="text-center mb-8 text-[14px]" style={{ color: inkSoft }}>
        {t('directoriesSection.subtitle')}
      </p>

      <div className="space-y-3">
        {WORLD_DIRECTORIES.map((region) => {
          const isOpen = !!open[region.id];
          return (
            <div
              key={region.id}
              className="rounded-2xl overflow-hidden"
              style={{ background: cream, border: `1px solid ${sage}55` }}
            >
              <button
                type="button"
                onClick={() => setOpen((o) => ({ ...o, [region.id]: !o[region.id] }))}
                className="w-full flex items-center justify-between px-5 py-4 text-left"
                aria-expanded={isOpen}
              >
                <span
                  className="text-[20px]"
                  style={{ fontFamily: "var(--font-display)", color: forestDeep }}
                >
                  {t(`directoriesSection.regions.${region.regionKey}.label`)}
                </span>
                <ChevronDown
                  className="w-4 h-4 transition-transform"
                  style={{ color: forest, transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)' }}
                />
              </button>
              {isOpen && (
                <div className="px-5 pb-5 grid grid-cols-1 md:grid-cols-2 gap-4">
                  {region.directories.map((d) => (
                    <a
                      key={d.name + d.href}
                      href={d.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group rounded-xl p-4 transition-all hover:shadow-lift"
                      style={{ background: '#ffffff', border: `1px solid ${sage}44` }}
                    >
                      <div className="flex items-start justify-between gap-3 mb-1">
                        <div>
                          <h3
                            className="text-[20px] leading-tight"
                            style={{ fontFamily: "var(--font-display)", color: forestDeep }}
                          >
                            {d.name}
                          </h3>
                          <p className="text-[12px] mt-0.5" style={{ color: inkSoft }}>
                            {d.full}
                          </p>
                        </div>
                        <ExternalLink
                          className="w-4 h-4 mt-1 shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                          style={{ color: forest }}
                        />
                      </div>
                      <p className="text-[14px] leading-relaxed" style={{ color: ink }}>
                        {t(`directoriesSection.regions.${region.regionKey}.${d.descKey}`)}
                      </p>
                    </a>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <p
        className="text-center mt-6 italic text-[14px]"
        style={{ fontFamily: "var(--font-display)", color: inkSoft }}
      >
        {t('directoriesSection.footer')}
      </p>
    </section>
  );
}

// Back-compat re-export so existing imports keep working.
export { DirectoriesSection as UKDirectoriesSection };

/** Region the visitor is most likely in, from the browser language. */
export function guessDirectoryRegion(): string {
  if (typeof navigator === 'undefined') return 'global';
  const loc = (navigator.language || 'en').toLowerCase();
  if (loc.includes('gb')) return 'uk';
  if (loc.includes('us')) return 'us';
  if (loc.includes('ca')) return 'ca';
  if (loc.includes('au') || loc.includes('nz')) return 'au';
  if (loc.includes('ie')) return 'ie';
  if (loc.startsWith('de') || loc.startsWith('fr') || loc.startsWith('es') || loc.startsWith('it') || loc.startsWith('nl')) return 'eu';
  return 'global';
}

const REGION_FOR_COUNTRY: Record<string, string> = {
  GB: 'uk', US: 'us', CA: 'ca', AU: 'au', NZ: 'au', IE: 'ie',
  DE: 'eu', FR: 'eu', ES: 'eu', IT: 'eu', NL: 'eu', BE: 'eu', AT: 'eu', PT: 'eu', SE: 'eu', DK: 'eu', FI: 'eu', PL: 'eu', GR: 'eu',
};

/** The country someone told us beats the browser language: many people in the UK browse in US English. */
export function directoryRegionFor(country?: string | null): string {
  const code = toCountryCode(country);
  return code ? REGION_FOR_COUNTRY[code] ?? 'global' : guessDirectoryRegion();
}

/** One region's directories as a short list of rows; other regions sit behind "Other countries". */
export function CompactDirectories({ country, startOpen = false }: { country?: string | null; /** Open when there is nobody to choose on Theralink, because the page then points here. */ startOpen?: boolean }) {
  const { t } = useTranslation('findSupport');
  const [picked, setRegion] = useState<string | null>(null);
  const region = picked ?? directoryRegionFor(country);
  const [showOthers, setShowOthers] = useState(false);
  const [chosenOpen, setChosenOpen] = useState<boolean | null>(null);
  const open = chosenOpen ?? startOpen;
  const current = WORLD_DIRECTORIES.find((r) => r.id === region) ?? WORLD_DIRECTORIES[0];
  return (
    <section aria-labelledby="directories-heading" className="mt-7">
      <h2 id="directories-heading">
        <button type="button" aria-expanded={open} aria-controls="directories-list" onClick={() => setChosenOpen(!open)} className="flex min-h-[56px] w-full items-center justify-between gap-3 rounded-2xl border border-card-border bg-card px-4 text-left text-[15px] font-semibold text-foreground hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest">
          {t('directoriesSection.compactHeading', { place: t(`directoriesSection.regions.${current.regionKey}.label`), defaultValue: 'Directories: {{place}}' })}
          <ChevronDown className={`h-4 w-4 shrink-0 text-muted-foreground transition-transform ${open ? 'rotate-180' : ''}`} aria-hidden="true" />
        </button>
      </h2>
      <div id="directories-list" hidden={!open} className="mt-2.5">
      <ul className="overflow-hidden rounded-3xl border border-card-border bg-card">
        {current.directories.map((d) => (
          <li key={d.name + d.href} className="border-t border-card-border first:border-t-0">
            <a href={d.href} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 px-4 py-3.5 hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-forest">
              <span className="min-w-0 flex-1">
                <span className="block text-[15px] font-medium text-foreground">{d.name}</span>
                <span className="block truncate text-[13px] text-muted-foreground">{t(`directoriesSection.regions.${current.regionKey}.${d.descKey}`)}</span>
              </span>
              <ExternalLink className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
              <span className="sr-only">{t('directoriesSection.opensNewTab', '(opens in a new tab)')}</span>
            </a>
          </li>
        ))}
      </ul>
      <button type="button" aria-expanded={showOthers} onClick={() => setShowOthers((v) => !v)} className="mt-3 inline-flex items-center gap-1 px-1 text-[14px] font-semibold text-forest">
        {t('directoriesSection.otherCountries', 'Other countries')}
        <ChevronRight className={`h-4 w-4 transition-transform ${showOthers ? 'rotate-90' : ''}`} aria-hidden="true" />
      </button>
      {showOthers && (
        <div className="mt-2 flex flex-wrap gap-2">
          {WORLD_DIRECTORIES.filter((r) => r.id !== current.id).map((r) => (
            <button key={r.id} type="button" onClick={() => { setRegion(r.id); setShowOthers(false); }} className="rounded-full border border-card-border bg-card px-3.5 py-2 text-[13px] text-foreground hover:bg-muted">
              {t(`directoriesSection.regions.${r.regionKey}.label`)}
            </button>
          ))}
        </div>
      )}
      </div>
    </section>
  );
}
