import { useTranslation } from 'react-i18next';

interface Props {
  text?: string;
  attribution?: string;
}

export function QuoteBand({ text, attribution }: Props) {
  const { t } = useTranslation('landing');
  return (
    <section
      className="ll-sage-band px-6 md:px-12 py-28 md:py-36 text-center"
      style={{ background: 'var(--ll-sage)' }}
    >
      <p
        className="font-display italic text-[28px] md:text-[44px] leading-[1.3] max-w-[820px] mx-auto mb-5"
        style={{ color: 'hsl(var(--cream))', fontWeight: 300 }}
      >
        {text ??
          t(
            'quoteBand.text',
            '"Better support for the client between sessions. Less mental load for the therapist."',
          )}
      </p>
      <div className="text-[13px]" style={{ color: 'rgba(255,255,255,0.6)' }}>
        {attribution ?? t('quoteBand.attr', 'The Theralink promise')}
      </div>
    </section>
  );
}
