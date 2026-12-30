import { useTranslation } from 'react-i18next';
import { useReading } from '@/hooks/useReading';

/** What the person said helped them earlier in this course. */
export function PastSuccessRecall({ actions }: { actions: string[] }) {
  const { t } = useTranslation('tracks');
  const { read } = useReading();
  if (actions.length === 0) return null;
  return (
    <section className="mt-6 border-s-2 border-forest/40 ps-4">
      <h2 className="font-sans text-sm font-normal text-muted-foreground">{t('pastSuccessRecall.helpedBefore')}</h2>
      <ul className="mt-1 space-y-1 text-base leading-6 text-foreground">
        {actions.slice(0, 2).map((action) => <li key={action}>{read(action)}</li>)}
      </ul>
    </section>
  );
}
