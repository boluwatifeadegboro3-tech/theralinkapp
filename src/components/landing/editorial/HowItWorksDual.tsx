import { useTranslation } from 'react-i18next';

const THERAPIST_ITEMS = [
  'Client progress dashboard across your full caseload',
  'Session prep digest generated automatically',
  'Structured notes and session history in one place',
  'Alerts when a client flags high stress or low mood',
  'Exportable progress records for reviews and referrals',
];

const CLIENT_ITEMS = [
  'Quick mood and stress check-ins between sessions',
  'Private reflection space — safe and confidential',
  'Feeling tags to track patterns over time',
  'Continuity so nothing important gets forgotten',
  'Feeling heard even outside the therapy room',
];

function CheckList({
  items,
  accent,
  bg,
}: {
  items: string[];
  accent: string;
  bg: string;
}) {
  return (
    <ul className="flex flex-col gap-3">
      {items.map((it) => (
        <li
          key={it}
          className="flex items-start gap-3 text-[14px] leading-[1.5]"
          style={{ color: 'var(--ll-ink-light)' }}
        >
          <span
            className="flex-shrink-0 w-[18px] h-[18px] rounded-full flex items-center justify-center mt-0.5"
            style={{ background: bg }}
          >
            <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
              <path
                d="M2 5l2.5 2.5L8 3"
                stroke={accent}
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>
          <span>{it}</span>
        </li>
      ))}
    </ul>
  );
}

export function HowItWorksDual() {
  const { t } = useTranslation('landing');

  return (
    <section
      id="how-it-works"
      className="px-6 md:px-12 py-20 md:py-28"
      style={{ background: 'var(--ll-warm-white)' }}
    >
      <div className="max-w-[1200px] mx-auto">
        <div
          className="text-[11px] font-medium tracking-[0.12em] uppercase mb-4"
          style={{ color: 'var(--ll-sage)' }}
        >
          {t('how.editorialEyebrow', 'How Theralink Works')}
        </div>
        <h2
          className="font-display text-[36px] md:text-[52px] leading-[1.15] mb-6"
          style={{ color: 'var(--ll-ink)' }}
        >
          {t('how.editorialHeadlineA', 'How Theralink Works')}
        </h2>
        <p
          className="text-[15px] md:text-[17px] leading-[1.6] mb-14 max-w-[680px]"
          style={{ color: 'var(--ll-ink-light)' }}
        >
          {t(
            'how.editorialSubhead',
            'One platform, two clear paths — a private refuge for individuals and a high-performance practice system for therapists.',
          )}
        </p>

        <div className="grid md:grid-cols-2 gap-5">
          {/* Therapist card */}
          <div
            className="rounded-[24px] p-9 relative overflow-hidden"
            style={{
              background: 'var(--ll-cream)',
              border: '1.5px solid var(--ll-border)',
            }}
          >
            <div
              className="absolute -top-10 -right-10 w-[120px] h-[120px] rounded-full"
              style={{ background: 'var(--ll-sage)', opacity: 0.06 }}
            />
            <div
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-[12px] font-medium mb-6"
              style={{ background: 'var(--ll-sage-light)', color: 'var(--ll-sage)' }}
            >
              ◎ {t('how.therapist.badge', 'For therapists')}
            </div>
            <h3 className="font-display text-[28px] leading-[1.2] mb-4" style={{ color: 'var(--ll-ink)' }}>
              {t('how.therapist.title', 'Walk into every session already knowing')}
            </h3>
            <p className="text-[14px] leading-[1.8] mb-6" style={{ color: 'var(--ll-ink-light)' }}>
              {t(
                'how.therapist.body',
                'Before each appointment, Theralink surfaces a plain-English digest of how your client has been doing — mood trends, recurring feelings, and anything worth exploring. No prep needed.',
              )}
            </p>
            <CheckList
              items={THERAPIST_ITEMS.map((it, i) =>
                t(`how.therapist.items.${i + 1}`, it),
              )}
              accent="#4a7c6a"
              bg="var(--ll-sage-light)"
            />
          </div>

          {/* Client card */}
          <div
            className="rounded-[24px] p-9 relative overflow-hidden"
            style={{
              background: 'var(--ll-cream)',
              border: '1.5px solid var(--ll-border)',
            }}
          >
            <div
              className="absolute -top-10 -right-10 w-[120px] h-[120px] rounded-full"
              style={{ background: 'var(--ll-rust)', opacity: 0.06 }}
            />
            <div
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-[12px] font-medium mb-6"
              style={{ background: 'var(--ll-rust-light)', color: 'var(--ll-rust)' }}
            >
              ◇ {t('how.client.badge', 'For Individuals')}
            </div>
            <h3 className="font-display text-[28px] leading-[1.2] mb-4" style={{ color: 'var(--ll-ink)' }}>
              {t('how.client.title', "Support that doesn't stop between sessions")}
            </h3>
            <p className="text-[14px] leading-[1.8] mb-6" style={{ color: 'var(--ll-ink-light)' }}>
              {t(
                'how.client.body',
                'Clients get a private, simple space to check in whenever they need it — logging how they feel, what\'s been hard, what\'s helped. It takes two minutes and makes every session more useful.',
              )}
            </p>
            <CheckList
              items={CLIENT_ITEMS.map((it, i) => t(`how.client.items.${i + 1}`, it))}
              accent="#c4623a"
              bg="var(--ll-rust-light)"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
