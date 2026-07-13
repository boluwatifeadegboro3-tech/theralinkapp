import { useTranslation } from 'react-i18next';

const ITEMS = [
  {
    num: '01',
    titleKey: 'problem.editorialItems.1.title',
    titleFallback: 'The between sessions silence',
    descKey: 'problem.editorialItems.1.desc',
    descFallback:
      "A client can have their hardest moment on a Thursday night with no session until Tuesday. They have nowhere to put it. and by the time they're back in the room, the moment has passed.",
  },
  {
    num: '02',
    titleKey: 'problem.editorialItems.2.title',
    titleFallback: 'The first ten minutes are wasted',
    descKey: 'problem.editorialItems.2.desc',
    descFallback:
      "Therapists spend the opening of every session catching up on how the week went. That's valuable clinical time spent on admin, not therapy.",
  },
  {
    num: '03',
    titleKey: 'problem.editorialItems.3.title',
    titleFallback: 'Progress gets lost in translation',
    descKey: 'problem.editorialItems.3.desc',
    descFallback:
      'Without structure, clients forget what to bring up. Patterns go unnoticed. The therapist only sees a snapshot, never the full picture.',
  },
  {
    num: '04',
    titleKey: 'problem.editorialItems.4.title',
    titleFallback: 'Admin quietly takes over',
    descKey: 'problem.editorialItems.4.desc',
    descFallback:
      'Notes, progress tracking, pre-session digest. it all piles up. Most therapists are managing their caseload across three different tools, or just their memory.',
  },
];

export function ProblemSection() {
  const { t } = useTranslation('landing');

  return (
    <section
      className="ll-dark px-6 md:px-12 py-20 md:py-28"
      style={{ background: 'var(--ll-ink)', color: 'var(--ll-cream)' }}
    >
      <div className="max-w-[1100px] mx-auto">
        <div
          className="text-[11px] font-medium tracking-[0.12em] uppercase mb-4"
          style={{ color: 'var(--ll-gold)' }}
        >
          {t('problem.editorialEyebrow', 'The gap no one talks about')}
        </div>
        <h2
          className="font-display text-[36px] md:text-[52px] leading-[1.1] mb-12 max-w-[700px]"
          style={{ color: 'var(--ll-cream)' }}
        >
          {t('problem.editorialHeadlineA', 'A lot happens between')}
          <br />
          <em>{t('problem.editorialHeadlineB', 'Tuesday and next week')}</em>
        </h2>

        <div className="grid md:grid-cols-2 gap-10 md:gap-12 max-w-[900px]">
          {ITEMS.map((it) => (
            <div
              key={it.num}
              className="pt-7"
              style={{ borderTop: '1px solid rgba(255,255,255,0.1)' }}
            >
              <div
                className="font-display text-[48px] font-light leading-none mb-3"
                style={{ color: 'rgba(255,255,255,0.15)' }}
              >
                {it.num}
              </div>
              <div
                className="text-[17px] font-medium mb-2.5"
                style={{ color: 'var(--ll-cream)' }}
              >
                {t(it.titleKey, it.titleFallback)}
              </div>
              <p
                className="text-[14px] leading-[1.7]"
                style={{ color: 'rgba(247,244,239,0.55)' }}
              >
                {t(it.descKey, it.descFallback)}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
