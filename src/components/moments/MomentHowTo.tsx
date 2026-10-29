import { ChevronDown } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export function MomentHowTo({ children }: { children: React.ReactNode }) {
  const { t } = useTranslation('tools');
  return (
    <details className="mb-5 mt-2 text-[12.5px] opacity-80 group">
      <summary className="inline-flex cursor-pointer list-none items-center gap-1.5 [&::-webkit-details-marker]:hidden">
        {t('common.howItWorks')}
        <ChevronDown className="h-3.5 w-3.5 transition-transform group-open:rotate-180 motion-reduce:transition-none" />
      </summary>
      <p className="mt-2 leading-relaxed">{children}</p>
    </details>
  );
}