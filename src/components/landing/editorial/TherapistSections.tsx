const EXISTING_BENEFITS = [
  'Secure client reflections and journaling',
  'AI-supported between-session care',
  'Better session preparation',
  'Less administrative work',
  'More informed therapy sessions',
];

const CONTROL_ITEMS = [
  'Which countries you accept clients from',
  'Whether you offer online, in-person, or hybrid therapy',
  'Your availability',
  'Your fees',
];

const STEPS = [
  'Create your therapist profile.',
  'Invite your existing clients to connect.',
  'Receive secure updates and reflections between sessions.',
  'Be discovered by people seeking therapy.',
  'Deliver more informed, continuous care.',
];

function Tick() {
  return (
    <span
      className="flex-shrink-0 w-[18px] h-[18px] rounded-full flex items-center justify-center mt-[3px]"
      style={{ background: 'var(--ll-sage-light)' }}
      aria-hidden="true"
    >
      <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
        <path
          d="M2 5l2.5 2.5L8 3"
          stroke="hsl(var(--sage))"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
}

export function ExistingClientsSection() {
  return (
    <section
      className="px-6 md:px-12 py-24 md:py-36"
      style={{ background: 'var(--ll-warm-white)' }}
    >
      <div className="max-w-[860px] mx-auto">
        <h2
          className="font-display text-[30px] md:text-[44px] leading-[1.15] mb-5"
          style={{ color: 'var(--ll-ink)' }}
        >
          Continue supporting your <em style={{ color: 'var(--ll-sage)' }}>existing clients</em>
        </h2>
        <p className="text-[16px] leading-[1.75] mb-4" style={{ color: 'var(--ll-ink-light)' }}>
          Therapy doesn't stop when the session ends, yet much of what happens between appointments often goes unseen.
        </p>
        <p className="text-[16px] leading-[1.75] mb-8" style={{ color: 'var(--ll-ink-light)' }}>
          Theralink helps therapy continue between sessions, allowing clients to stay engaged, supported, and accountable throughout their journey. As a therapist, you receive meaningful insight into your clients' progress before each session, helping you deliver more informed, personalised care while reducing time spent catching up.
        </p>
        <ul className="grid sm:grid-cols-2 gap-x-8 gap-y-3">
          {EXISTING_BENEFITS.map((b) => (
            <li
              key={b}
              className="flex items-start gap-3 text-[15px] leading-[1.6]"
              style={{ color: 'var(--ll-ink)' }}
            >
              <Tick />
              <span>{b}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function DiscoverabilitySection() {
  return (
    <section
      className="px-6 md:px-12 py-24 md:py-36"
      style={{ background: 'var(--ll-cream)' }}
    >
      <div className="max-w-[860px] mx-auto">
        <h2
          className="font-display text-[30px] md:text-[44px] leading-[1.15] mb-5"
          style={{ color: 'var(--ll-ink)' }}
        >
          Be discovered by <em style={{ color: 'var(--ll-sage)' }}>people seeking therapy</em>
        </h2>
        <p className="text-[16px] leading-[1.75] mb-7" style={{ color: 'var(--ll-ink-light)' }}>
          Create a professional therapist profile that allows people seeking therapy to discover you, learn about your approach, and connect with you directly through Theralink.
        </p>
        <p className="text-[14px] font-medium mb-4" style={{ color: 'var(--ll-ink)' }}>
          You remain in complete control by choosing:
        </p>
        <ul className="grid sm:grid-cols-2 gap-x-8 gap-y-3 mb-7">
          {CONTROL_ITEMS.map((c) => (
            <li
              key={c}
              className="flex items-start gap-3 text-[15px] leading-[1.6]"
              style={{ color: 'var(--ll-ink)' }}
            >
              <Tick />
              <span>{c}</span>
            </li>
          ))}
        </ul>
        <p className="text-[16px] leading-[1.75]" style={{ color: 'var(--ll-ink-light)' }}>
          Theralink helps bridge the gap between people looking for support and therapists who are ready to help.
        </p>
      </div>
    </section>
  );
}

export function TherapistHowItWorks() {
  return (
    <section
      id="how-it-works"
      className="px-6 md:px-12 py-24 md:py-36"
      style={{ background: 'var(--ll-warm-white)' }}
    >
      <div className="max-w-[860px] mx-auto">
        <div
          className="text-[11px] font-medium tracking-[0.18em] uppercase mb-4"
          style={{ color: 'var(--ll-sage)' }}
        >
          How it works
        </div>
        <h2
          className="font-display text-[30px] md:text-[44px] leading-[1.15] mb-10"
          style={{ color: 'var(--ll-ink)' }}
        >
          Five steps to <em style={{ color: 'var(--ll-sage)' }}>connected care</em>
        </h2>
        <ol className="flex flex-col">
          {STEPS.map((s, i) => (
            <li
              key={s}
              className="flex items-start gap-4 py-4"
              style={{ borderTop: i === 0 ? 'none' : '1px solid var(--ll-border)' }}
            >
              <span
                className="font-display text-[20px] leading-none pt-0.5 w-6 flex-shrink-0"
                style={{ color: 'var(--ll-sage)' }}
              >
                {i + 1}
              </span>
              <span className="text-[16px] leading-[1.6]" style={{ color: 'var(--ll-ink)' }}>
                {s}
              </span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export function InternationalBand() {
  return (
    <section
      className="px-6 md:px-12 py-24 md:py-32 text-center"
      style={{ background: 'var(--ll-sage)' }}
    >
      <div className="max-w-[720px] mx-auto">
        <h2
          className="font-display text-[26px] md:text-[38px] leading-[1.2] mb-4"
          style={{ color: '#fff' }}
        >
          Available internationally
        </h2>
        <p className="text-[16px] leading-[1.7]" style={{ color: 'rgba(255,255,255,0.85)' }}>
          Theralink is available to therapists and clients worldwide. You decide which countries you're available to work with, whether you offer online or in-person therapy, and who you choose to accept as clients.
        </p>
      </div>
    </section>
  );
}
