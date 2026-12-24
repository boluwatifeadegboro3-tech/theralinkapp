import { Link } from 'react-router-dom';
import { useSay } from '@/i18n/plain';

const POINTS = [
  { title: 'Universities', body: 'Give students private, practical support that is there between appointments and outside office hours.' },
  { title: 'Workplaces', body: 'Offer teams therapeutic tools, guided programmes and a clear route to professional care.' },
  { title: 'Private by design', body: 'Leaders see anonymised, aggregate wellbeing trends only. Never individual entries.' },
];

export function OrganisationsBand() {
  const say = useSay();
  return (
    <section className="px-6 md:px-12 py-20 md:py-24" style={{ background: 'var(--ll-cream)' }}>
      <div className="max-w-[1080px] mx-auto">
        <p className="text-[12px] uppercase tracking-[0.14em] mb-3" style={{ color: 'var(--ll-sage)' }}>{say('For organisations')}</p>
        <h2 className="font-display text-[30px] md:text-[42px] leading-[1.15] mb-4 max-w-[680px]" style={{ color: 'var(--ll-ink)' }}>
          {say('Structured wellbeing support for your whole community.')}
        </h2>
        <p className="text-[15px] leading-relaxed mb-10 max-w-[600px]" style={{ color: 'var(--ll-ink)', opacity: 0.7 }}>
          {say('Structured, accessible mental wellbeing support for student and workplace communities, with clear routes to professional care.')}
        </p>
        <div className="grid gap-8 md:grid-cols-3 mb-10">
          {POINTS.map((p) => (
            <div key={p.title} className="border-t pt-5" style={{ borderColor: 'var(--ll-line, hsl(var(--border)))' }}>
              <h3 className="text-[16px] font-medium mb-2" style={{ color: 'var(--ll-ink)' }}>{say(p.title)}</h3>
              <p className="text-[14px] leading-relaxed" style={{ color: 'var(--ll-ink)', opacity: 0.7 }}>{say(p.body)}</p>
            </div>
          ))}
        </div>
        <Link to="/organisations" className="inline-flex items-center text-[14px] font-medium underline underline-offset-4" style={{ color: 'var(--ll-sage)' }}>
          {say('Explore Theralink for organisations →')}
        </Link>
      </div>
    </section>
  );
}
