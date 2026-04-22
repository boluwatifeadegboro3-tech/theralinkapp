import { useTranslation } from 'react-i18next';

interface Props {
  text?: string;
  attribution?: string;
}

export function QuoteBand({ text, attribution }: Props) {
  const { t } = useTranslation('landing');
  return (
    <section
      className="ll-sage-band px-6 md:px-12 py-20 md:py-24 text-center relative overflow-hidden"
      style={{
        background:
          'linear-gradient(135deg, rgba(61,255,160,0.08), rgba(61,255,160,0.02)), hsl(var(--surface-1))',
        borderTop: '1px solid rgba(255,255,255,0.06)',
        borderBottom: '1px solid rgba(255,255,255,0.06)',
      }}
    >
      <p
        className="font-display italic text-[28px] md:text-[44px] leading-[1.3] max-w-[820px] mx-auto mb-5 text-foreground"
        style={{ fontWeight: 400 }}
      >
        {text ??
          t(
            'quoteBand.text',
            '"Better support for the client between sessions. Less mental load for the therapist."',
          )}
      </p>
      <div className="text-[13px] font-display uppercase tracking-[0.18em] text-primary/70">
        {attribution ?? t('quoteBand.attr', 'The Theralink promise')}
      </div>
    </section>
  );
}
