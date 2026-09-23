import { Link } from 'react-router-dom';

const ITEMS = [
  {
    title: 'Evidence-informed by design',
    body:
      'Tools draw on CBT, ACT, DBT and mindfulness practice, alongside validated measures such as PHQ-9, GAD-7 and WHO-5.',
    to: '/clinical-evidence',
    cta: 'Read the clinical evidence',
  },
  {
    title: 'AI that assists, never decides',
    body:
      'AI summarises and prompts. It does not diagnose, treat, or make clinical decisions. Clinical responsibility stays with you.',
    to: '/ai-transparency',
    cta: 'See how AI is used',
  },
  {
    title: 'Security and confidentiality',
    body:
      'Encryption in transit and at rest, row-level access control, and clear data ownership for every client record.',
    to: '/security-privacy',
    cta: 'Review security & privacy',
  },
];

export function TrustGovernanceSection() {
  return (
    <section
      className="px-6 md:px-12 py-20 md:py-28"
      style={{ background: 'var(--ll-cream)' }}
    >
      <div className="max-w-[1000px] mx-auto">
        <div
          className="text-[11px] font-medium tracking-[0.18em] uppercase mb-4"
          style={{ color: 'var(--ll-sage)' }}
        >
          Trust & clinical governance
        </div>
        <h2
          className="font-display text-[30px] md:text-[44px] leading-[1.15] mb-10 max-w-[640px]"
          style={{ color: 'var(--ll-ink)' }}
        >
          Built to withstand <em style={{ color: 'var(--ll-sage)' }}>professional scrutiny</em>
        </h2>

        <div className="grid md:grid-cols-3 gap-8 md:gap-10">
          {ITEMS.map((it) => (
            <div key={it.title} className="pt-6" style={{ borderTop: '1px solid var(--ll-border)' }}>
              <h3 className="text-[16px] font-medium mb-3" style={{ color: 'var(--ll-ink)' }}>
                {it.title}
              </h3>
              <p className="text-[15px] leading-[1.7] mb-4" style={{ color: 'var(--ll-ink-light)' }}>
                {it.body}
              </p>
              <Link
                to={it.to}
                className="text-[14px] underline underline-offset-4"
                style={{ color: 'var(--ll-sage)' }}
              >
                {it.cta}
              </Link>
            </div>
          ))}
        </div>

        <p className="text-[13px] leading-[1.7] mt-10" style={{ color: 'var(--ll-ink-light)' }}>
          Theralink supports therapy. It does not replace clinical judgement, and it is not an
          emergency or crisis service.{' '}
          <Link to="/trust" className="underline underline-offset-4" style={{ color: 'var(--ll-sage)' }}>
            Visit the Trust Centre
          </Link>
          .
        </p>
      </div>
    </section>
  );
}
