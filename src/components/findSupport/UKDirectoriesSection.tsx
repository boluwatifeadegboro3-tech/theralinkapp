import { ExternalLink } from 'lucide-react';

export const UK_DIRECTORIES = [
  {
    name: 'BACP',
    full: 'British Association for Counselling and Psychotherapy',
    desc: "The UK's largest professional body for counsellors and psychotherapists.",
    href: 'https://www.bacp.co.uk/search/Therapists',
  },
  {
    name: 'UKCP',
    full: 'UK Council for Psychotherapy',
    desc: 'Find a registered psychotherapist or psychotherapeutic counsellor.',
    href: 'https://www.psychotherapy.org.uk/find-a-therapist/',
  },
  {
    name: 'BABCP',
    full: 'British Association for Behavioural and Cognitive Psychotherapies',
    desc: 'The professional body for CBT therapists in the UK.',
    href: 'https://cbtregisteruk.com/',
  },
  {
    name: 'HCPC',
    full: 'Health and Care Professions Council',
    desc: 'The statutory regulator for clinical and counselling psychologists.',
    href: 'https://www.hcpc-uk.org/check-the-register/',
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
}

export function UKDirectoriesSection({
  forestDeep,
  forest,
  sage,
  cream,
  ink,
  inkSoft,
  showHeading = true,
}: Props) {
  return (
    <section className="mb-12">
      {showHeading && (
        <h2
          className="text-center mb-8"
          style={{
            fontFamily: "'Cormorant Garamond', serif",
            color: forestDeep,
            fontSize: 'clamp(26px, 3.5vw, 32px)',
          }}
        >
          Other UK directories
        </h2>
      )}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {UK_DIRECTORIES.map((d) => (
          <a
            key={d.name}
            href={d.href}
            target="_blank"
            rel="noopener noreferrer"
            className="group rounded-2xl p-5 transition-all hover:shadow-md"
            style={{ background: cream, border: `1px solid ${sage}55` }}
          >
            <div className="flex items-start justify-between gap-3 mb-2">
              <div>
                <h3
                  className="text-[22px] leading-tight"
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
