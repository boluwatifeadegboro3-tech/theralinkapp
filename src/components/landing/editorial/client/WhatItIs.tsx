export function WhatItIs() {
  const bullets = [
    {
      title: 'A private space to check in',
      body: 'when something rises — a thought, a wave, a heavy day.',
    },
    {
      title: 'Reflection prompts that meet you where you are',
      body: 'open, gentle, never demanding.',
    },
    {
      title: 'Six small moments',
      body: 'for the states that come up — spiralling, overwhelmed, angry, grieving, far away, or needing to ground.',
    },
    {
      title: 'Thera, a quiet AI companion',
      body: "who remembers what you've been carrying and helps you reflect.",
    },
    {
      title: 'Crisis support always one tap away',
      body: 'Samaritans, Shout, 999 — there if you ever need it.',
    },
  ];

  return (
    <section
      className="px-6 md:px-12 py-20 md:py-28"
      style={{ background: 'var(--ll-warm-white)' }}
    >
      <div className="max-w-[760px] mx-auto">
        <div
          className="text-[11px] font-medium tracking-[0.18em] uppercase mb-4"
          style={{ color: 'var(--ll-sage)' }}
        >
          For me
        </div>
        <h2
          className="font-display text-[32px] md:text-[44px] leading-[1.15] mb-6"
          style={{ color: 'var(--ll-ink)' }}
        >
          I need <em style={{ color: 'var(--ll-sage)' }}>support</em>.
        </h2>
        <p
          className="text-[17px] leading-[1.75] font-light mb-10"
          style={{ color: 'var(--ll-ink-light)' }}
        >
          You don't have to be in therapy to use Theralink. You just have to be a person carrying something —
          and want somewhere quieter than your own head to put it down.
        </p>

        <ul className="space-y-5 mb-12">
          {bullets.map((b) => (
            <li key={b.title} className="flex gap-3">
              <span
                className="mt-2 h-1.5 w-1.5 rounded-full shrink-0"
                style={{ background: 'var(--ll-sage)' }}
              />
              <p className="text-[16px] leading-[1.7]" style={{ color: 'var(--ll-ink)' }}>
                <span className="font-medium">{b.title}</span>{' '}
                <span style={{ color: 'var(--ll-ink-light)' }}>— {b.body}</span>
              </p>
            </li>
          ))}
        </ul>

        <div
          className="rounded-[20px] px-7 py-6"
          style={{
            background: 'rgba(74,124,106,0.08)',
            border: '1px solid rgba(74,124,106,0.18)',
          }}
        >
          <p
            className="font-display italic text-[18px] md:text-[20px] leading-[1.55]"
            style={{ color: 'var(--ll-ink)' }}
          >
            “If you have a therapist, you can connect them. If you don't, that's okay too.”
          </p>
        </div>
      </div>
    </section>
  );
}
