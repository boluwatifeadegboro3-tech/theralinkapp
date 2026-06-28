import { useState } from 'react';
import { ExternalLink, ChevronDown } from 'lucide-react';

interface Directory {
  name: string;
  full: string;
  desc: string;
  href: string;
}

interface Region {
  id: string;
  label: string;
  directories: Directory[];
}

export const WORLD_DIRECTORIES: Region[] = [
  {
    id: 'uk',
    label: 'United Kingdom',
    directories: [
      { name: 'BACP', full: 'British Association for Counselling and Psychotherapy', desc: "The UK's largest professional body for counsellors and psychotherapists.", href: 'https://www.bacp.co.uk/search/Therapists' },
      { name: 'UKCP', full: 'UK Council for Psychotherapy', desc: 'Find a registered psychotherapist or psychotherapeutic counsellor.', href: 'https://www.psychotherapy.org.uk/find-a-therapist/' },
      { name: 'BABCP', full: 'British Association for Behavioural and Cognitive Psychotherapies', desc: 'The professional body for CBT therapists in the UK.', href: 'https://cbtregisteruk.com/' },
      { name: 'HCPC', full: 'Health and Care Professions Council', desc: 'Statutory regulator for clinical and counselling psychologists.', href: 'https://www.hcpc-uk.org/check-the-register/' },
    ],
  },
  {
    id: 'us',
    label: 'United States',
    directories: [
      { name: 'Psychology Today', full: 'Psychology Today Therapist Finder', desc: 'The most-used US directory. Filter by insurance, specialty, and identity.', href: 'https://www.psychologytoday.com/us/therapists' },
      { name: 'APA Locator', full: 'American Psychological Association', desc: 'Find a licensed psychologist near you in the US.', href: 'https://locator.apa.org/' },
      { name: 'GoodTherapy', full: 'GoodTherapy', desc: 'Vetted US therapists committed to ethical, collaborative care.', href: 'https://www.goodtherapy.org/' },
      { name: 'Inclusive Therapists', full: 'Inclusive Therapists', desc: 'Culturally responsive, social justice-oriented care.', href: 'https://www.inclusivetherapists.com/' },
    ],
  },
  {
    id: 'ca',
    label: 'Canada',
    directories: [
      { name: 'CCPA', full: 'Canadian Counselling and Psychotherapy Association', desc: 'Find a Canadian Certified Counsellor (CCC) near you.', href: 'https://www.ccpa-accp.ca/find-a-canadian-certified-counsellor/' },
      { name: 'CRPO', full: 'College of Registered Psychotherapists of Ontario', desc: 'Public register of regulated psychotherapists in Ontario.', href: 'https://www.crpo.ca/find-a-registered-psychotherapist/' },
    ],
  },
  {
    id: 'au',
    label: 'Australia & New Zealand',
    directories: [
      { name: 'APS', full: 'Australian Psychological Society', desc: 'Find a registered psychologist anywhere in Australia.', href: 'https://psychology.org.au/find-a-psychologist' },
      { name: 'PACFA', full: 'Psychotherapy and Counselling Federation of Australia', desc: 'Registered counsellors and psychotherapists in Australia.', href: 'https://www.pacfa.org.au/portal/Find-a-Therapist/Portal/Register/Find-a-Therapist.aspx' },
      { name: 'NZAC', full: 'New Zealand Association of Counsellors', desc: 'Find a registered counsellor in Aotearoa New Zealand.', href: 'https://www.nzac.org.nz/find-a-counsellor/' },
    ],
  },
  {
    id: 'ie',
    label: 'Ireland',
    directories: [
      { name: 'IACP', full: 'Irish Association for Counselling and Psychotherapy', desc: "Ireland's largest professional body for counsellors and psychotherapists.", href: 'https://iacp.ie/find-a-therapist' },
      { name: 'PSI', full: 'Psychological Society of Ireland', desc: 'Find a chartered psychologist registered with PSI.', href: 'https://www.psychologicalsociety.ie/find-a-psychologist' },
    ],
  },
  {
    id: 'eu',
    label: 'Europe',
    directories: [
      { name: 'EFPA', full: 'European Federation of Psychologists Associations', desc: 'National psychology associations across Europe.', href: 'https://www.efpa.eu/members' },
      { name: 'BPtK (Germany)', full: 'Bundespsychotherapeutenkammer', desc: 'German federal chamber of psychotherapists — registered practitioners.', href: 'https://www.bptk.de/' },
      { name: 'France', full: 'Annuaire des Psychologues (FFPP)', desc: 'French federation directory of registered psychologists.', href: 'https://www.ffpp.net/annuaire' },
      { name: "It's Complicated", full: "It's Complicated", desc: 'Vetted European therapists offering online sessions in many languages.', href: 'https://complicated.life/' },
    ],
  },
  {
    id: 'global',
    label: 'Worldwide & online',
    directories: [
      { name: 'Therapy Route', full: 'Therapy Route', desc: 'Search therapists in over 150 countries — in person and online.', href: 'https://www.therapyroute.com/' },
      { name: 'Inclusive Therapists Global', full: 'Inclusive Therapists', desc: 'Culturally responsive care available across multiple regions.', href: 'https://www.inclusivetherapists.com/' },
      { name: 'Psychology Today Worldwide', full: 'Psychology Today', desc: 'Region pickers for UK, US, Canada, Australia, Ireland, and more.', href: 'https://www.psychologytoday.com/' },
      { name: 'Find a Helpline', full: 'Find a Helpline', desc: 'Free, confidential support hotlines in 130+ countries.', href: 'https://findahelpline.com/' },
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
          style={{ fontFamily: "'Cormorant Garamond', serif", color: forestDeep, fontSize: 'clamp(26px, 3.5vw, 32px)' }}
        >
          Therapist directories worldwide
        </h2>
      )}
      <p className="text-center mb-8 text-[14px]" style={{ color: inkSoft }}>
        Trusted public registers and directories, by region.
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
                  style={{ fontFamily: "'Cormorant Garamond', serif", color: forestDeep }}
                >
                  {region.label}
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
                      className="group rounded-xl p-4 transition-all hover:shadow-md"
                      style={{ background: '#ffffff', border: `1px solid ${sage}44` }}
                    >
                      <div className="flex items-start justify-between gap-3 mb-1">
                        <div>
                          <h3
                            className="text-[20px] leading-tight"
                            style={{ fontFamily: "'Cormorant Garamond', serif", color: forestDeep }}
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
                        {d.desc}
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
        style={{ fontFamily: "'Cormorant Garamond', serif", color: inkSoft }}
      >
        If you find a therapist through one of these directories, you can invite them to
        Theralink so they can support you between sessions here too.
      </p>
    </section>
  );
}

// Back-compat re-export so existing imports keep working.
export { DirectoriesSection as UKDirectoriesSection };
