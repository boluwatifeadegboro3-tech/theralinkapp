import { useTranslation } from 'react-i18next';

export function FeelingsPreview() {
  const { t } = useTranslation('landing');
  return (
    <section
      className="px-6 md:px-12 py-20 md:py-28"
      style={{ background: 'var(--ll-warm-white)' }}
    >
      <div className="max-w-[760px] mx-auto text-center">
        <div
          className="text-[11px] font-medium tracking-[0.12em] uppercase mb-4"
          style={{ color: 'var(--ll-sage)' }}
        >
          {t('feelingsPreview.eyebrow', 'A look inside')}
        </div>
        <h2
          className="font-display text-[34px] md:text-[48px] leading-[1.15] mb-12"
          style={{ color: 'var(--ll-ink)' }}
        >
          {t('feelingsPreview.headline', 'How a check-in feels.')}
        </h2>

        <div
          className="mx-auto max-w-[520px] rounded-[20px] p-6 md:p-7 text-left"
          style={{
            background: 'var(--ll-warm-white)',
            border: '1px solid var(--ll-border)',
            boxShadow: '0 12px 40px rgba(0,0,0,0.06)',
          }}
        >
          <div
            className="text-[10px] font-medium tracking-[0.1em] uppercase mb-3"
            style={{ color: 'var(--ll-ink-muted)' }}
          >
            {t('feelingsPreview.time', 'Tonight · 9:42pm')}
          </div>
          <div className="flex gap-2 mb-4">
            {['😔', '😕', '😐', '🙂', '😊'].map((e, i) => (
              <div
                key={i}
                className="w-10 h-10 rounded-[12px] flex items-center justify-center text-[20px]"
                style={{
                  background: i === 1 ? 'var(--ll-sage)' : 'var(--ll-sage-light)',
                }}
              >
                {e}
              </div>
            ))}
          </div>
          <div className="flex flex-wrap gap-1.5 mb-5">
            {['anxious', 'tired', 'overwhelmed'].map((tag) => (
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
          <p
            className="font-display italic text-[18px] leading-[1.6]"
            style={{ color: 'var(--ll-ink-light)' }}
          >
            “{t(
              'feelingsPreview.reflection',
              "Today felt like too much. I just need somewhere to put it down before I sleep.",
            )}”
          </p>
        </div>
      </div>
    </section>
  );
}
