const FEATURES = [
  {
    icon: '📅',
    title: 'Know what happened between sessions',
    body: 'See check-ins, reflections, risk signals, and engagement patterns before the next appointment.',
  },
  {
    icon: '✍️',
    title: 'Spend less time catching up',
    body: 'Pre-session digests give you the clinical thread quickly, without asking clients to repeat everything.',
  },
  {
    icon: '📋',
    title: 'Offer everyday support safely',
    body: 'Clients get structured check-ins, journaling, grounding tools, and Thera support while clinical responsibility stays with you.',
  },
  {
    icon: '🔎',
    title: 'Be discoverable when you choose',
    body: 'Verified therapists can appear in Find a Therapist, with control over availability and accepted client locations.',
  },
  {
    icon: '🚨',
    title: 'Prioritise the clients who need attention',
    body: 'Mood decline, inactivity, and risk indicators are surfaced so outreach is easier to plan.',
  },
  {
    icon: '🌍',
    title: 'Built for international practice',
    body: 'Therapists can join from outside the UK and state exactly where they are able to accept clients.',
  },
];

export function FeaturesGrid() {
  return (
    <section
      id="features"
      className="px-6 md:px-12 py-20 md:py-28"
      style={{ background: 'var(--ll-cream)' }}
    >
      <div className="max-w-[1200px] mx-auto">
        <div
          className="text-[11px] font-medium tracking-[0.18em] uppercase mb-4"
          style={{ color: 'var(--ll-sage)' }}
        >
          Why therapists use Theralink
        </div>
        <h2
          className="font-display text-[36px] md:text-[52px] leading-[1.15] mb-6"
          style={{ color: 'var(--ll-ink)' }}
        >
          Make the work between sessions{' '}
          <em style={{ color: 'var(--ll-sage)' }}>visible, useful, and safe</em>.
        </h2>
        <p
          className="text-[17px] leading-[1.75] font-light max-w-[680px] mb-14"
          style={{ color: 'var(--ll-ink-light)' }}
        >
          Theralink is not just a directory or client app. It is a practice system that helps therapists manage clients, prepare better sessions, and offer structured everyday support.
        </p>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-14">
          {FEATURES.map((f) => (
            <div
              key={f.title}
              className="rounded-[20px] p-8 transition-all duration-200 hover:-translate-y-1"
              style={{
                background: 'var(--ll-warm-white)',
                border: '1.5px solid var(--ll-border)',
              }}
            >
              <div
                className="w-11 h-11 rounded-[12px] flex items-center justify-center text-[20px] mb-4"
                style={{ background: 'var(--ll-sage-light)' }}
              >
                {f.icon}
              </div>
              <h4 className="text-[16px] font-semibold mb-2.5 leading-snug" style={{ color: 'var(--ll-ink)' }}>
                {f.title}
              </h4>
              <p className="text-[14px] leading-[1.7]" style={{ color: 'var(--ll-ink-light)' }}>
                {f.body}
              </p>
            </div>
          ))}
        </div>

        <div
          className="rounded-[20px] px-7 py-6 max-w-[760px]"
          style={{
            background: 'rgba(74,124,106,0.08)',
            border: '1px solid rgba(74,124,106,0.18)',
          }}
        >
          <p
            className="font-display italic text-[18px] md:text-[20px] leading-[1.55]"
            style={{ color: 'var(--ll-ink)' }}
          >
            “Theralink doesn't assess, diagnose, or intervene. It supports your work. never replaces it.”
          </p>
        </div>
      </div>
    </section>
  );
}
