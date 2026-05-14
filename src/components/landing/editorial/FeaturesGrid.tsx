const FEATURES = [
  {
    icon: '📅',
    title: 'Bookings, appointments, and client management',
    body: 'All in one place — your calendar, your caseload, the whole picture.',
  },
  {
    icon: '✍️',
    title: 'Quiet notes and tracking',
    body: 'They handle themselves in the background, organised and findable when you need them.',
  },
  {
    icon: '📋',
    title: 'A short summary before each session',
    body: 'So the first ten minutes go into the work, not the catching up.',
  },
  {
    icon: '🌙',
    title: 'Quiet Mode protects your boundaries',
    body: 'Nothing reaches you outside the window you set.',
  },
  {
    icon: '🚨',
    title: 'Safeguarding flags break through when they need to',
    body: 'Clinical risk never gets missed.',
  },
  {
    icon: '🩺',
    title: 'Clinical responsibility stays with you',
    body: 'Always. Theralink supports your work — never replaces it.',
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
          For practitioners
        </div>
        <h2
          className="font-display text-[36px] md:text-[52px] leading-[1.15] mb-6"
          style={{ color: 'var(--ll-ink)' }}
        >
          A modern practice runs on more than{' '}
          <em style={{ color: 'var(--ll-sage)' }}>calendars and notes</em>.
        </h2>
        <p
          className="text-[17px] leading-[1.75] font-light max-w-[680px] mb-14"
          style={{ color: 'var(--ll-ink-light)' }}
        >
          Theralink brings the whole thing together — and gives you the layer between sessions
          you've never had.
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
            “Theralink doesn't assess, diagnose, or intervene. It supports your work — never replaces it.”
          </p>
        </div>
      </div>
    </section>
  );
}
