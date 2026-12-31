import { Link } from 'react-router-dom';
import { useSay } from '@/i18n/plain';

/** The one thing to do next, in the green box that ends a report. */
export function NextStep({ title, text, to }: { title: string; text?: string | null; to: string | null }) {
  const say = useSay();
  return (
    <section className="mt-10 rounded-[22px] bg-forest p-6 text-forest-foreground">
      <h2 className="font-sans text-[15px] font-normal opacity-90">{say('One thing to try next')}</h2>
      <p className="mt-1 break-words font-display text-[23px] leading-snug">{title}</p>
      {text && <p className="mt-2 text-[16px] leading-relaxed opacity-90">{text}</p>}
      {to && <Link to={to} className="mt-5 flex min-h-12 items-center justify-center rounded-full bg-white px-5 text-[16px] font-semibold text-[#1f4636] hover:bg-white/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-forest">{say('Start')}</Link>}
    </section>
  );
}
