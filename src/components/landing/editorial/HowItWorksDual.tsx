import { useTranslation } from 'react-i18next';

const THERAPIST_ITEMS = [
  'Apply and complete verification from any supported country',
  'Set where you accept clients and whether you are taking new requests',
  'Invite existing clients or let new clients request a connection',
  'Review session prep, mood changes, and engagement signals',
  'Keep everyday support separate from emergency or clinical responsibility',
];

const CLIENT_ITEMS = [
  'Use private wellbeing tools with or without a therapist',
  'Find verified therapists who match location, format, and focus area',
  'Send a connection request directly from a therapist profile',
  'Cancel requests or disconnect when needed',
  'Choose what context is shared with a connected therapist',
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
      className="px-6 md:px-12 py-28 md:py-40"
      style={{ background: 'var(--ll-warm-white)' }}
    >
      <div className="max-w-[1200px] mx-auto">
        <div
          className="text-[11px] font-medium tracking-[0.12em] uppercase mb-4"
          style={{ color: 'var(--ll-sage)' }}
        >
          {t('how.editorialEyebrow', 'How it works')}
        </div>
        <h2
          className="font-display text-[36px] md:text-[52px] leading-[1.15] mb-6"
          style={{ color: 'var(--ll-ink)' }}
        >
          {t('how.editorialHeadlineA', 'Two clear paths, one connected platform')}
        </h2>
        <p
          className="text-[15px] md:text-[17px] leading-[1.6] mb-14 max-w-[680px]"
          style={{ color: 'var(--ll-ink-light)' }}
        >
          {t(
            'how.editorialSubhead',
            'Existing client support and therapist discovery are separate by design. Clients can use Theralink privately, connect to their own therapist, or find a verified therapist when they are ready.',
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
              ◎ {t('how.therapist.badge', 'For Therapists')}
            </div>
            <h3 className="font-display text-[28px] leading-[1.2] mb-4" style={{ color: 'var(--ll-ink)' }}>
              {t('how.therapist.title', 'For therapists: run the practice and support the gap')}
            </h3>
            <p className="text-[14px] leading-[1.8] mb-6" style={{ color: 'var(--ll-ink-light)' }}>
              {t(
                'how.therapist.body',
                'Theralink helps you manage a caseload, support clients between sessions, and stay visible to new clients without losing control of who you work with or where you practise.',
              )}
            </p>
            <CheckList
              items={THERAPIST_ITEMS.map((it, i) =>
                t(`how.therapist.items.${i + 1}`, it),
              )}
              accent="hsl(var(--sage))"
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
              {t('how.client.title', 'For clients: support first, discovery when needed')}
            </h3>
            <p className="text-[14px] leading-[1.8] mb-6" style={{ color: 'var(--ll-ink-light)' }}>
              {t(
                'how.client.body',
                'People can use Theralink for private daily support without choosing a therapist. If they want care, Find a Therapist helps them request a verified professional directly.',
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
