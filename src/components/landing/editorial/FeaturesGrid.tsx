import { PenLine, LineChart, ClipboardList, Sprout, Search } from 'lucide-react';

const FEATURES = [
  {
    Icon: PenLine,
    title: 'Clients keep working between sessions',
    body: 'Reflections, journaling and guided tools mean progress continues in the six days you do not see them.',
  },
  {
    Icon: LineChart,
    title: 'You walk in already knowing',
    body: 'A short, readable picture of how the fortnight actually went, no guessing, no ten-minute catch-up.',
  },
  {
    Icon: ClipboardList,
    title: 'Fewer hours on admin',
    body: 'Notes, assignments, scheduling and client records in one place, so evenings stay yours.',
  },
  {
    Icon: Sprout,
    title: 'Fewer clients drift away',
    body: 'Gentle contact between appointments keeps people engaged, which shows up as steadier attendance.',
  },
  {
    Icon: Search,
    title: 'New clients find you',
    body: 'A professional profile puts you in front of people actively looking for a therapist, on your terms.',
  },
];



export function FeaturesGrid() {
  return (
    <section
      id="features"
      className="px-6 md:px-12 py-20 md:py-28"
      style={{ background: 'var(--ll-cream)' }}
    >
      <div className="max-w-[1200px] mx-auto">
        <h2
          className="font-display text-[30px] md:text-[44px] leading-[1.15] mb-5"
          style={{ color: 'var(--ll-ink)' }}
        >
          What changes when you use <em style={{ color: 'var(--ll-sage)' }}>Theralink</em>
        </h2>
        <p
          className="text-[16px] leading-[1.75] font-light max-w-[680px] mb-12"
          style={{ color: 'var(--ll-ink-light)' }}
        >
          Better outcomes for your clients, without increasing your administrative workload.
        </p>


        <div className="grid md:grid-cols-2 gap-x-12 gap-y-0 border-t" style={{ borderColor: 'var(--ll-border)' }}>
          {FEATURES.map((f) => (
            <div
              key={f.title}
              className="flex items-start gap-4 border-b py-7"
              style={{ borderColor: 'var(--ll-border)' }}
            >
              <div
                className="w-10 h-10 shrink-0 rounded-[10px] flex items-center justify-center"
                style={{ background: 'var(--ll-sage-light)' }}
              >
                <f.Icon className="h-5 w-5" strokeWidth={1.6} style={{ color: 'var(--ll-sage)' }} />
              </div>
              <div>
                <h3 className="text-[16px] font-semibold mb-2 leading-snug" style={{ color: 'var(--ll-ink)' }}>{f.title}</h3>
                <p className="text-[14px] leading-[1.7]" style={{ color: 'var(--ll-ink-light)' }}>{f.body}</p>
              </div>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
}
