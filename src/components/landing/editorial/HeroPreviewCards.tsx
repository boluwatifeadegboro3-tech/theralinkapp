// Editorial hero preview cards — audience-specific dark mockups
import { useTranslation } from 'react-i18next';

interface Props {
  variant?: 'floating' | 'stacked';
  audience?: 'therapist' | 'client';
}

export function HeroPreviewCards({ variant = 'floating', audience = 'therapist' }: Props) {
  const { t } = useTranslation('landing');

  const wrapperClass =
    variant === 'floating'
      ? 'hidden md:block absolute right-12 top-1/2 -translate-y-1/2 w-[360px] ll-fade-in'
      : 'md:hidden mx-auto max-w-[340px] mt-8 mb-2';

  if (audience === 'client') {
    return (
      <div className={wrapperClass} style={variant === 'floating' ? { animationDelay: '0.6s' } : {}}>
        <div
          className="rounded-[20px] p-6 backdrop-blur-sm"
          style={{
            background:
              'radial-gradient(ellipse 80% 60% at 50% 0%, rgba(101,168,255,0.12) 0%, rgba(255,255,255,0.04) 70%)',
            border: '1px solid rgba(101,168,255,0.25)',
            boxShadow: '0 12px 40px rgba(0,0,0,0.4)',
          }}
        >
          <div className="font-display italic text-[18px] leading-snug mb-5 text-foreground/85">
            {t('heroCards.client.heading', 'How are you feeling right now?')}
          </div>

          <div className="flex gap-2 mb-4 justify-between">
            {['😔', '😕', '😐', '🙂', '😊'].map((e, i) => (
              <div
                key={i}
                className="w-11 h-11 rounded-[12px] flex items-center justify-center text-[20px] transition-all"
                style={{
                  background:
                    i === 2 ? 'rgba(101,168,255,0.18)' : 'rgba(255,255,255,0.04)',
                  border:
                    i === 2 ? '1px solid rgba(101,168,255,0.6)' : '1px solid rgba(255,255,255,0.06)',
                  boxShadow:
                    i === 2 ? '0 0 0 3px rgba(101,168,255,0.12), 0 4px 14px rgba(101,168,255,0.25)' : 'none',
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
                className="px-2.5 py-1 rounded-pill text-[11px] font-display font-medium border border-secondary/30 bg-secondary/10 text-secondary"
              >
                {tag}
              </span>
            ))}
          </div>

          <div className="font-sans italic text-[12.5px] leading-relaxed flex items-start gap-1.5 pt-3 border-t border-white/[0.08] text-muted-foreground">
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

  // Therapist view — green accents
  const rows = [
    { name: t('heroCards.therapist.row1Name', 'Amara O.'), time: t('heroCards.therapist.row1Time', '2:00pm'), dot: '#3dffa0', initials: 'AO' },
    { name: t('heroCards.therapist.row2Name', 'James K.'), time: t('heroCards.therapist.row2Time', '3:30pm'), dot: '#ffd166', initials: 'JK' },
    { name: t('heroCards.therapist.row3Name', 'Priya S.'), time: t('heroCards.therapist.row3Time', '5:00pm'), dot: '#ff8a65', initials: 'PS' },
  ];

  return (
    <div className={wrapperClass} style={variant === 'floating' ? { animationDelay: '0.6s' } : {}}>
      {/* Card A — Mini client roster */}
      <div
        className="rounded-[20px] p-5 mb-3.5 backdrop-blur-sm"
        style={{
          background: 'rgba(255,255,255,0.04)',
          border: '1px solid rgba(255,255,255,0.08)',
          boxShadow: '0 12px 40px rgba(0,0,0,0.4)',
        }}
      >
        <div className="text-[10px] font-display font-medium tracking-[0.18em] uppercase mb-3 text-primary/70">
          {t('heroCards.therapist.todayEyebrow', 'Today · 4 sessions')}
        </div>
        <div className="space-y-2.5">
          {rows.map((r) => (
            <div key={r.name} className="flex items-center gap-3">
              <div
                className="w-9 h-9 rounded-full flex items-center justify-center text-[11px] font-display font-semibold shrink-0 bg-primary/15 text-primary border border-primary/20"
              >
                {r.initials}
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-[13px] font-display font-medium leading-tight text-foreground">
                  {r.name}
                </div>
                <div className="text-[11px] text-muted-foreground">Next: {r.time}</div>
              </div>
              <div
                className="w-2.5 h-2.5 rounded-full shrink-0"
                style={{ background: r.dot, boxShadow: `0 0 0 4px ${r.dot}22` }}
              />
            </div>
          ))}
        </div>
      </div>

      {/* Card B — Session prep alert */}
      <div
        className="rounded-[20px] p-5 backdrop-blur-sm"
        style={{
          background:
            'linear-gradient(135deg, rgba(61,255,160,0.06), rgba(255,255,255,0.04))',
          border: '1px solid rgba(61,255,160,0.18)',
          boxShadow: '0 12px 40px rgba(0,0,0,0.4)',
        }}
      >
        <div className="text-[10px] font-display font-medium tracking-[0.18em] uppercase mb-2.5 text-primary/70">
          {t('heroCards.therapist.prepEyebrow', 'Session prep · Amara O.')}
        </div>
        <div className="flex items-baseline gap-2 mb-2">
          <span className="font-display text-[32px] font-semibold leading-none text-primary">
            6
          </span>
          <span className="text-[13px] text-muted-foreground">
            {t('heroCards.therapist.checkinsLabel', 'check-ins since last session')}
          </span>
        </div>
        <div className="text-[12px] leading-relaxed mb-3 text-muted-foreground">
          {t('heroCards.therapist.reflectionsLine', 'Reflections logged · 3 mood entries')}
        </div>
        <span
          className="inline-block px-2.5 py-1 rounded-pill text-[11px] font-display font-medium border"
          style={{
            background: 'rgba(255,138,101,0.12)',
            color: '#ff8a65',
            borderColor: 'rgba(255,138,101,0.3)',
          }}
        >
          ⚠ {t('heroCards.therapist.flag', 'High stress flagged Tuesday')}
        </span>
      </div>
    </div>
  );
}
