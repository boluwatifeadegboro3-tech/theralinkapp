import { useTranslation } from 'react-i18next';
import { useSay } from '@/i18n/plain';
import { parseGuideBrief } from '@/lib/sessionBrief';

/** The way into the brief: its first point when it has been prepared, an invitation when not. */
export function BriefCard({ brief, firstPoint, onOpen, onJoin }: { brief: string | null; /** Given when the brief is not text: the example client's. */ firstPoint?: string; onOpen: () => void; /** Given only while the call can be joined. */ onJoin?: () => void }) {
  const say = useSay();
  const { t } = useTranslation('therapist');
  const point = firstPoint ?? parseGuideBrief(brief)?.points[0]?.title;
  return (
    <section aria-labelledby="brief-card-title" className="on-photo rounded-[26px] bg-forest px-6 py-6 text-white">
      <p className="text-[14px] text-white/85">{t('workspace.tabs.brief', 'Before the session')}</p>
      <h2 id="brief-card-title" className="mt-2 font-display text-[25px] font-normal leading-tight text-white">
        {point || t('sessionPrep.descriptionShort', 'A short read before you meet.')}
      </h2>
      <div className="mt-4 flex flex-wrap gap-2.5">
      <button type="button" onClick={onOpen} className="min-h-[52px] min-w-fit flex-1 rounded-full bg-white px-5 text-[16px] font-semibold text-[#1f4636] transition-colors hover:bg-white/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-forest">
        {brief || firstPoint ? say('Read the brief') : t('sessionPrep.generateBtnPrepare', 'Prepare the brief')}
      </button>
      {onJoin && (
        <button type="button" onClick={onJoin} className="min-h-[52px] min-w-fit flex-1 rounded-full border border-white/55 px-5 text-[16px] font-semibold text-white transition-colors hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white">
          {t('workspace.joinNow', 'Join video')}
        </button>
      )}
      </div>
    </section>
  );
}
