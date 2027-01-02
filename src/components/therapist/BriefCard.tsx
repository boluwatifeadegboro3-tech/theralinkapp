import { useTranslation } from 'react-i18next';
import { useSay } from '@/i18n/plain';
import { parseGuideBrief, type GuideBrief } from '@/lib/sessionBrief';

/** The way into the brief: how the time has been and the one thing to start with when it has been prepared, an invitation when not. */
export function BriefCard({ brief, example, name, onOpen }: { brief: string | null; /** Who it is about. */ name: string; /** Given when the brief is not text: the example client's. */ example?: GuideBrief; onOpen: () => void }) {
  const say = useSay();
  const { t } = useTranslation('therapist');
  const guide = example ?? parseGuideBrief(brief);
  const point = guide?.points[0];
  const todo = guide?.fromLast.filter((x) => x.status.toLowerCase() !== 'done').length ?? 0;
  const inside = [
    guide?.points.length ? say('Things to talk about: {{number}}', { number: guide.points.length }) : null,
    guide?.theirs?.length ? say('From {{name}}: {{number}}', { name, number: guide.theirs.length }) : null,
    todo ? say('Still to do from last time: {{number}}', { number: todo }) : null,
  ].filter((x): x is string => !!x);
  return (
    <div className={`grid gap-3 ${point ? 'md:grid-cols-[1.5fr_1fr]' : ''}`}>
      <section aria-labelledby="brief-card-title" className="on-photo flex flex-col rounded-[26px] bg-[#1f4636] px-6 py-6 text-white">
        <h2 id="brief-card-title" className="font-sans text-[15px] font-semibold text-white/90">{t('workspace.tabs.brief', 'Before the session')}</h2>
        <p className="mt-2 line-clamp-[8] break-words font-display text-[21px] leading-snug text-white">
          {guide?.short || guide?.since || (brief ? t('guideBrief.nothingSince', 'Nothing shared since you last met.') : t('sessionPrep.descriptionShort', 'A short read before you meet.'))}
        </p>
        {inside.length > 0 && <ul className="mt-4 space-y-1 text-[16px] text-white/90">{inside.map((line) => <li key={line}>{line}</li>)}</ul>}
        <div className="min-h-5 flex-1" />
        <button type="button" onClick={onOpen} className=" min-h-[52px] w-full rounded-full bg-white px-6 text-[16px] font-semibold text-[#1f4636] transition-colors hover:bg-white/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#1f4636] sm:w-auto sm:self-start">
          {brief || example ? say('Read the brief') : t('sessionPrep.generateBtnPrepare', 'Prepare the brief')}
        </button>
      </section>
      {point && (
        <section aria-labelledby="brief-start-here" className="rounded-[26px] bg-[#f1dccd] px-6 py-6 text-[#2b1a11]">
          <p className="text-[15px] font-semibold text-[#7a3a1e]">{say('Start here')}</p>
          <h2 id="brief-start-here" className="mt-2 break-words font-display text-[21px] font-normal leading-snug text-[#2b1a11]">{point.title}</h2>
          {point.why && <p className="mt-2.5 line-clamp-6 break-words text-[16px] leading-relaxed text-[#4a342a]">{point.why}</p>}
          {point.said[0] && (
            <figure className="mt-3.5">
              <blockquote className="break-words font-display text-[17px] italic leading-relaxed text-[#4a342a]">“{point.said[0].text}”</blockquote>
              {point.said[0].source && <figcaption className="mt-0.5 text-[14px] text-[#7a3a1e]">{point.said[0].source}</figcaption>}
            </figure>
          )}
          {point.ask[0] && <p className="mt-3.5 text-[16px] leading-relaxed text-[#2b1a11]"><span className="font-semibold">{t('guideBrief.youCouldAsk', 'You could ask')}:</span> “{point.ask[0]}”</p>}
        </section>
      )}
    </div>
  );
}
