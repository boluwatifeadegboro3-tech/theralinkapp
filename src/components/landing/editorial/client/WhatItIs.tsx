export function WhatItIs() {
  const bullets = [
    {
      title: 'Days stop blurring into each other',
      body: "a private check-in the moment something rises, so you can see what's actually going on.",
    },
    {
      title: 'You start to notice your own patterns',
      body: 'what makes the hard days harder, and what actually, quietly helps.',
    },
    {
      title: 'Hard moments have somewhere to go',
      body: 'small guided resets for spiralling, overwhelm, anger, grief, numbness, or needing to ground.',
    },
    {
      title: "You're not doing this alone",
      body: "Thera remembers what you've told it, so you're never re-explaining or starting from zero.",
    },
    {
      title: 'You start to feel better',
      body: 'not instantly, not every day, but steadier, and a little more like yourself over time.',
    },
    {
      title: 'Support is never more than a tap away',
      body: 'Crisis resources for your country, there if you ever need them.',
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
          You don't have to be in therapy to use Theralink. You just have to be a person carrying something. and want somewhere quieter than your own head to put it down.
        </p>

        <ul className="grid gap-x-10 md:grid-cols-2 mb-10 border-t" style={{ borderColor: 'var(--ll-border)' }}>
          {bullets.map((b) => (
            <li key={b.title} className="flex gap-3 border-b py-5" style={{ borderColor: 'var(--ll-border)' }}>
              <span
                className="mt-2 h-1.5 w-1.5 rounded-full shrink-0"
                style={{ background: 'var(--ll-sage)' }}
              />
              <p className="text-[16px] leading-[1.7]" style={{ color: 'var(--ll-ink)' }}>
                <span className="font-medium">{b.title}</span>{' '}
                <span style={{ color: 'var(--ll-ink-light)' }}>. {b.body}</span>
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
