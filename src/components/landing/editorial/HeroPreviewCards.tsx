// Editorial hero preview cards — static product mockups
// Two stacked cards: client check-in + therapist session prep digest

interface Props {
  variant?: 'floating' | 'stacked';
}

export function HeroPreviewCards({ variant = 'floating' }: Props) {
  const wrapperClass =
    variant === 'floating'
      ? 'hidden md:block absolute right-12 top-1/2 -translate-y-1/2 w-[360px] ll-fade-in'
      : 'md:hidden mx-auto max-w-[340px] mt-8 mb-2';

  return (
    <div className={wrapperClass} style={variant === 'floating' ? { animationDelay: '0.6s' } : {}}>
      {/* Card 1 — Client check-in */}
      <div
        className="rounded-[20px] p-5 mb-3.5"
        style={{
          background: 'var(--ll-warm-white)',
          border: '1px solid var(--ll-border)',
          boxShadow: '0 8px 32px rgba(0,0,0,0.06)',
        }}
      >
        <div
          className="text-[10px] font-medium tracking-[0.1em] uppercase mb-2.5"
          style={{ color: 'var(--ll-ink-muted)' }}
        >
          Client check-in · Today 9:14pm
        </div>
        <div className="flex gap-2 mb-3">
          {['😔', '😕', '😐', '🙂', '😊'].map((e, i) => (
            <div
              key={i}
              className="w-9 h-9 rounded-[10px] flex items-center justify-center text-[18px]"
              style={{
                background: i === 1 ? 'var(--ll-sage)' : 'var(--ll-sage-light)',
              }}
            >
              {e}
            </div>
          ))}
        </div>
        <div className="flex flex-wrap gap-1.5">
          {['anxious', 'overwhelmed', 'tired'].map((tag, i) => (
            <span
              key={tag}
              className="px-2.5 py-1 rounded-full text-[11px] font-medium border"
              style={
                i === 2
                  ? {
                      background: 'rgba(196,98,58,0.1)',
                      color: 'var(--ll-rust)',
                      borderColor: 'rgba(196,98,58,0.2)',
                    }
                  : {
                      background: 'rgba(74,124,106,0.12)',
                      color: 'var(--ll-sage)',
                      borderColor: 'rgba(74,124,106,0.2)',
                    }
              }
            >
              {tag}
            </span>
          ))}
        </div>
      </div>

      {/* Card 2 — Session prep digest */}
      <div
        className="rounded-[20px] p-5"
        style={{
          background: 'linear-gradient(135deg, #f0ece0, #e8f0ec)',
          border: '1px solid #ddd8cc',
          boxShadow: '0 8px 32px rgba(0,0,0,0.06)',
        }}
      >
        <div
          className="text-[10px] font-medium tracking-[0.1em] uppercase mb-2.5"
          style={{ color: 'var(--ll-ink-muted)' }}
        >
          Session prep · Amara Osei
        </div>
        <div className="flex items-baseline gap-2 mb-2">
          <span
            className="font-display text-[32px] font-semibold leading-none"
            style={{ color: 'var(--ll-sage)' }}
          >
            6
          </span>
          <span className="text-[13px]" style={{ color: 'var(--ll-ink-light)' }}>
            check-ins since last session
          </span>
        </div>
        <div className="text-[12px] leading-relaxed" style={{ color: 'var(--ll-ink-light)' }}>
          Avg mood 3.8 · Avg stress 7.2
          <br />
          <span style={{ color: 'var(--ll-rust)' }}>⚠ High stress flagged Tuesday</span>
        </div>
      </div>
    </div>
  );
}
