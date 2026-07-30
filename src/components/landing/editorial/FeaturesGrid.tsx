import { PenLine, LineChart, ClipboardList, Sprout, Search } from 'lucide-react';

const FEATURES = [
  {
    Icon: PenLine,
    title: 'Support between sessions',
    body: 'Secure reflections, journaling, and AI-guided support keep care going after the session ends.',
  },
  {
    Icon: LineChart,
    title: 'Insight before every session',
    body: "Gain meaningful insight into your clients' progress before you meet.",
  },
  {
    Icon: ClipboardList,
    title: 'Less admin',
    body: 'Reduce administrative workload by keeping everything in one secure platform.',
  },
  {
    Icon: Sprout,
    title: 'Stronger engagement',
    body: 'Help clients stay engaged throughout their therapeutic journey.',
  },
  {
    Icon: Search,
    title: 'Be discovered',
    body: 'Be discovered by people seeking therapy, making it easier for potential clients to find and connect with you.',
  },
];


export function FeaturesGrid() {
  return (
    <section
      id="features"
      className="px-6 md:px-12 py-16 md:py-24"
      style={{ background: 'var(--ll-cream)' }}
    >
      <div className="max-w-[1200px] mx-auto">
        <h2
          className="font-display text-[30px] md:text-[44px] leading-[1.15] mb-5"
          style={{ color: 'var(--ll-ink)' }}
        >
          Why therapists choose <em style={{ color: 'var(--ll-sage)' }}>Theralink</em>
        </h2>
        <p
          className="text-[16px] leading-[1.75] font-light max-w-[680px] mb-12"
          style={{ color: 'var(--ll-ink-light)' }}
        >
          Theralink is built to help therapists deliver better care while making practice management simpler.
        </p>


        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {FEATURES.map((f) => (
            <div
              key={f.title}
              className="rounded-[20px] p-8 transition-all duration-200 hover:-translate-y-1"
              style={{
                background: 'var(--ll-warm-white)',
                border: '1.5px solid var(--ll-border)',
              }}
            >
              <div
                className="w-11 h-11 rounded-[12px] flex items-center justify-center mb-4"
                style={{ background: 'var(--ll-sage-light)' }}
              >
                <f.Icon className="h-5 w-5" strokeWidth={1.6} style={{ color: 'var(--ll-sage)' }} />
              </div>

              <h4 className="text-[16px] font-semibold mb-2.5 leading-snug" style={{ color: 'var(--ll-ink)' }}>
                {f.title}
              </h4>
              <p className="text-[14px] leading-[1.7]" style={{ color: 'var(--ll-ink-light)' }}>
                {f.body}
              </p>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
}
