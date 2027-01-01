import { useTranslation } from 'react-i18next';
import { useSay } from '@/i18n/plain';
import { parseGuideBrief, type GuideBrief } from '@/lib/sessionBrief';

/** The way into the brief: how the time has been and the one thing to start with when it has been prepared, an invitation when not. */
export function BriefCard({ brief, example, onOpen }: { brief: string | null; /** Given when the brief is not text: the example client's. */ example?: GuideBrief; onOpen: () => void }) {
  const say = useSay();
  const { t } = useTranslation('therapist');
  const guide = example ?? parseGuideBrief(brief);
  const point = guide?.points[0];
  return (
    <div className={`grid gap-3 ${point ? 'md:grid-cols-[1.5fr_1fr]' : ''}`}>
      <section aria-labelledby="brief-card-title" className="on-photo flex flex-col rounded-[26px] bg-[#1f4636] px-6 py-6 text-white">
        <h2 id="brief-card-title" className="font-sans text-[15px] font-semibold text-white/90">{t('workspace.tabs.brief', 'Before the session')}</h2>
        <p className="mb-5 mt-2 line-clamp-6 break-words font-display text-[21px] leading-snug text-white">
          {guide?.since || (brief ? t('guideBrief.nothingSince', 'Nothing shared since you last met.') : t('sessionPrep.descriptionShort', 'A short read before you meet.'))}
        </p>
        <button type="button" onClick={onOpen} className="mt-auto min-h-[52px] w-full rounded-full bg-white px-6 text-[16px] font-semibold text-[#1f4636] transition-colors hover:bg-white/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#1f4636] sm:w-auto sm:self-start">
          {brief || example ? say('Read the brief') : t('sessionPrep.generateBtnPrepare', 'Prepare the brief')}
        </button>
      </section>
      {point && (
        <section aria-labelledby="brief-start-here" className="rounded-[26px] bg-[#f1dccd] px-6 py-6 text-[#2b1a11]">
          <p className="text-[15px] font-semibold text-[#7a3a1e]">{say('Start here')}</p>
          <h2 id="brief-start-here" className="mt-2 break-words font-display text-[21px] font-normal leading-snug text-[#2b1a11]">{point.title}</h2>
          {point.ask[0] && <p className="mt-3 text-[15px] leading-relaxed text-[#4a342a]">{t('guideBrief.youCouldAsk', 'You could ask')}: “{point.ask[0]}”</p>}
        </section>
      )}
    </div>
  );
}
