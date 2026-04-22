import { useTranslation } from 'react-i18next';
import { therapistQuotes } from '@/config/landing';

const AVATAR_BG = ['var(--ll-sage)', 'var(--ll-rust)', 'var(--ll-gold)'];

export function TestimonialsGrid() {
  const { t } = useTranslation('landing');

  return (
    <section
      className="px-6 md:px-12 py-20 md:py-28"
      style={{ background: 'var(--ll-warm-white)' }}
    >
      <div className="max-w-[1200px] mx-auto">
        <div
          className="text-[11px] font-medium tracking-[0.12em] uppercase mb-4"
          style={{ color: 'var(--ll-sage)' }}
        >
          {t('testimonials.editorialEyebrow', 'Early feedback')}
        </div>
        <h2
          className="font-display text-[36px] md:text-[52px] leading-[1.15] mb-14"
          style={{ color: 'var(--ll-ink)' }}
        >
          {t('testimonials.editorialHeadlineA', 'What therapists are')}
          <br />
          {t('testimonials.editorialHeadlineB', 'saying')}
        </h2>

        <div className="grid md:grid-cols-3 gap-5">
          {therapistQuotes.map((q, i) => {
            const initials = q.author
              .split(' ')
              .map((p) => p[0])
              .join('')
              .slice(0, 2)
              .toUpperCase();
            return (
              <div
                key={i}
                className="rounded-[20px] p-7"
                style={{
                  background: 'var(--ll-cream)',
                  border: '1.5px solid var(--ll-border)',
                }}
              >
                <div
                  className="text-[14px] mb-3.5 tracking-[2px]"
                  style={{ color: 'var(--ll-gold)' }}
                >
                  ★★★★★
                </div>
                <p
                  className="text-[15px] leading-[1.7] italic mb-5"
                  style={{ color: 'var(--ll-ink-light)' }}
                >
                  "{q.quote}"
                </p>
                <div className="flex items-center gap-2.5">
                  <div
                    className="w-9 h-9 rounded-full flex items-center justify-center text-[12px] font-semibold text-white shrink-0"
                    style={{ background: AVATAR_BG[i % AVATAR_BG.length] }}
                  >
                    {initials}
                  </div>
                  <div>
                    <div className="text-[13px] font-semibold" style={{ color: 'var(--ll-ink)' }}>
                      {q.author}
                    </div>
                    <div className="text-[12px]" style={{ color: 'var(--ll-ink-muted)' }}>
                      {q.credential}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
