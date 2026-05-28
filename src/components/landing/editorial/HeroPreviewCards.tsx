// Editorial hero preview cards — audience-specific mockups
import { useTranslation } from 'react-i18next';

interface Props {
  variant?: 'floating' | 'stacked';
  audience?: 'therapist' | 'client';
}

export function HeroPreviewCards({ variant = 'floating', audience = 'therapist' }: Props) {
  const { t } = useTranslation('landing');

  const wrapperClass =
    variant === 'floating'
      ? 'hidden lg:block absolute right-12 top-1/2 -translate-y-1/2 w-[360px] ll-fade-in'
      : 'lg:hidden mx-auto max-w-[340px] mt-8 mb-2';

  if (audience === 'client') {
    return (
      <div className={wrapperClass} style={variant === 'floating' ? { animationDelay: '0.6s' } : {}}>
        <div
          className="rounded-[20px] p-6"
          style={{
            background:
              'radial-gradient(ellipse 80% 60% at 50% 0%, rgba(74,124,106,0.08) 0%, var(--ll-warm-white) 70%)',
            border: '1px solid rgba(74,124,106,0.18)',
            boxShadow: '0 8px 32px rgba(0,0,0,0.06)',
          }}
        >
          <div
            className="font-display italic text-[18px] leading-snug mb-5"
            style={{ color: 'var(--ll-ink-light)' }}
          >
            {t('heroCards.client.heading', 'How are you feeling right now?')}
          </div>

          <div className="flex gap-2 mb-4 justify-between">
            {['😔', '😕', '😐', '🙂', '😊'].map((e, i) => (
              <div
                key={i}
                className="w-11 h-11 rounded-[12px] flex items-center justify-center text-[20px] transition-all"
                style={{
                  background: i === 2 ? 'var(--ll-sage)' : 'var(--ll-sage-light)',
                  boxShadow: i === 2 ? '0 0 0 3px rgba(255,255,255,0.7), 0 4px 12px rgba(74,124,106,0.25)' : 'none',
                }}
              >
                {e}
              </div>
            ))}
          </div>

          <div className="flex flex-wrap gap-1.5 mb-5">
            {[
              t('heroCards.client.tag1', 'anxious'),
              t('heroCards.client.tag2', 'tired'),
              t('heroCards.client.tag3', 'hopeful'),
            ].map((tag) => (
              <span
                key={tag}
                className="px-2.5 py-1 rounded-full text-[11px] font-medium border"
                style={{
                  background: 'rgba(74,124,106,0.12)',
                  color: 'var(--ll-sage)',
                  borderColor: 'rgba(74,124,106,0.2)',
                }}
              >
                {tag}
              </span>
            ))}
          </div>

          <div
            className="font-display italic text-[12.5px] leading-relaxed flex items-start gap-1.5 pt-3 border-t"
            style={{ color: 'var(--ll-ink-muted)', borderColor: 'rgba(74,124,106,0.12)' }}
          >
            <span aria-hidden="true">🔒</span>
            <span>
              {t(
                'heroCards.client.note',
                'Saved privately. Your therapist sees this before your next session.',
              )}
            </span>
          </div>
        </div>
      </div>
    );
  }

  // Therapist view
  const rows = [
    { name: t('heroCards.therapist.row1Name', 'Amara O.'), time: t('heroCards.therapist.row1Time', '2:00pm'), dot: 'var(--ll-sage)', initials: 'AO' },
    { name: t('heroCards.therapist.row2Name', 'James K.'), time: t('heroCards.therapist.row2Time', '3:30pm'), dot: '#c9a14a', initials: 'JK' },
    { name: t('heroCards.therapist.row3Name', 'Priya S.'), time: t('heroCards.therapist.row3Time', '5:00pm'), dot: 'var(--ll-rust)', initials: 'PS' },
  ];

  return (
    <div className={wrapperClass} style={variant === 'floating' ? { animationDelay: '0.6s' } : {}}>
      {/* Card A — Mini client roster */}
      <div
        className="rounded-[20px] p-5 mb-3.5"
        style={{
          background: 'var(--ll-warm-white)',
          border: '1px solid var(--ll-border)',
          boxShadow: '0 8px 32px rgba(0,0,0,0.06)',
        }}
      >
        <div
          className="text-[10px] font-medium tracking-[0.1em] uppercase mb-3"
          style={{ color: 'var(--ll-ink-muted)' }}
        >
          {t('heroCards.therapist.todayEyebrow', 'Today · 4 sessions')}
        </div>
        <div className="space-y-2.5">
          {rows.map((r) => (
            <div key={r.name} className="flex items-center gap-3">
              <div
                className="w-9 h-9 rounded-full flex items-center justify-center text-[11px] font-semibold shrink-0"
                style={{ background: 'var(--ll-sage-light)', color: 'var(--ll-sage)' }}
              >
                {r.initials}
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-[13px] font-medium leading-tight" style={{ color: 'var(--ll-ink)' }}>
                  {r.name}
                </div>
                <div className="text-[11px]" style={{ color: 'var(--ll-ink-muted)' }}>
                  Next: {r.time}
                </div>
              </div>
              <div
                className="w-2.5 h-2.5 rounded-full shrink-0"
                style={{ background: r.dot, boxShadow: `0 0 0 3px ${r.dot}22` }}
              />
            </div>
          ))}
        </div>
      </div>

      {/* Card B — Session prep alert */}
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
          {t('heroCards.therapist.prepEyebrow', 'Session prep · Amara O.')}
        </div>
        <div className="flex items-baseline gap-2 mb-2">
          <span
            className="font-display text-[32px] font-semibold leading-none"
            style={{ color: 'var(--ll-sage)' }}
          >
            6
          </span>
          <span className="text-[13px]" style={{ color: 'var(--ll-ink-light)' }}>
            {t('heroCards.therapist.checkinsLabel', 'check-ins since last session')}
          </span>
        </div>
        <div className="text-[12px] leading-relaxed mb-3" style={{ color: 'var(--ll-ink-light)' }}>
          {t('heroCards.therapist.reflectionsLine', 'Reflections logged · 3 mood entries')}
        </div>
        <span
          className="inline-block px-2.5 py-1 rounded-full text-[11px] font-medium border"
          style={{
            background: 'rgba(196,98,58,0.1)',
            color: 'var(--ll-rust)',
            borderColor: 'rgba(196,98,58,0.2)',
          }}
        >
          ⚠ {t('heroCards.therapist.flag', 'High stress flagged Tuesday')}
        </span>
      </div>
    </div>
  );
}
