import { usePageMeta } from '@/hooks/usePageMeta';
import { LegalPage } from '@/components/legal/LegalPage';
import { useSay } from '@/i18n/plain';

const APPROACHES = [
  {
    title: 'Cognitive Behavioural Therapy (CBT)',
    body: 'Structured work on the links between thoughts, feelings and behaviour. Theralink includes thought records and behavioural experiments that mirror standard CBT practice.',
  },
  {
    title: 'Acceptance and Commitment Therapy (ACT)',
    body: 'Building psychological flexibility through acceptance, defusion and values-led action, rather than trying to eliminate difficult thoughts.',
  },
  {
    title: 'Dialectical Behaviour Therapy (DBT)',
    body: 'Distress tolerance and emotion regulation skills, including TIPP and grounding exercises, for moments of high intensity.',
  },
  {
    title: 'Mindfulness',
    body: 'Brief attention and breathing practices used to reduce physiological arousal and support present-moment awareness.',
  },
  {
    title: 'Behavioural Activation',
    body: 'Small, achievable actions that re-establish routine and contact with rewarding activity, widely used in the treatment of low mood.',
  },
  {
    title: 'Psychoeducation',
    body: 'Plain-English explanations of common patterns so people understand what they are experiencing and why a technique helps.',
  },
];

const ASSESSMENTS = [
  {
    title: 'PHQ-9',
    measures: 'Severity of depressive symptoms over the past two weeks.',
    why: 'Widely used in primary and secondary care to track change over time.',
  },
  {
    title: 'GAD-7',
    measures: 'Severity of generalised anxiety symptoms over the past two weeks.',
    why: 'A short, well-established screening and monitoring measure for anxiety.',
  },
  {
    title: 'DASS-21',
    measures: 'Depression, anxiety and stress over the past week.',
    why: 'Covers depression, anxiety and stress together.',
  },
];

const REFERENCES = [
  {
    text: 'National Institute for Health and Care Excellence (NICE). Depression in adults: treatment and management (NG222).',
    href: 'https://www.nice.org.uk/guidance/ng222',
  },
  {
    text: 'National Institute for Health and Care Excellence (NICE). Generalised anxiety disorder and panic disorder in adults: management (CG113).',
    href: 'https://www.nice.org.uk/guidance/cg113',
  },
  {
    text: 'Kroenke K, Spitzer RL, Williams JBW. The PHQ-9: validity of a brief depression severity measure. Journal of General Internal Medicine, 2001;16(9):606-613.',
    href: 'https://pubmed.ncbi.nlm.nih.gov/11556941/',
  },
  {
    text: 'Spitzer RL, Kroenke K, Williams JBW, Löwe B. A brief measure for assessing generalized anxiety disorder: the GAD-7. Archives of Internal Medicine, 2006;166(10):1092-1097.',
    href: 'https://pubmed.ncbi.nlm.nih.gov/16717171/',
  },
  {
    text: 'Lovibond SH, Lovibond PF. Manual for the Depression Anxiety Stress Scales. 2nd ed. Psychology Foundation of Australia, 1995.',
    href: 'https://www2.psy.unsw.edu.au/dass/',
  },
  {
    text: 'Beck AT. Cognitive Therapy and the Emotional Disorders. International Universities Press, 1976.',
  },
  {
    text: 'Hayes SC, Strosahl KD, Wilson KG. Acceptance and Commitment Therapy: The Process and Practice of Mindful Change. 2nd ed. Guilford Press, 2011.',
  },
  {
    text: 'Linehan MM. DBT Skills Training Manual. 2nd ed. Guilford Press, 2014.',
  },
];

export default function ClinicalEvidence() {
  const say = useSay();
  usePageMeta({
    title: 'Clinical Evidence',
    description:
      'The established psychological approaches and validated assessment tools that inform Theralink, with genuine research references.',
  });

  return (
    <LegalPage back="/trust" title={say('Clinical Evidence')} intro={(
      <div className="space-y-3">
        <p>{say('Theralink incorporates established psychological approaches and validated assessment tools to support mental wellbeing. The platform is designed to support, not replace, qualified mental health professionals.')}</p>
        <p>{say('The research below is about these methods and questionnaires. Theralink itself has not yet been tested in a clinical study.')}</p>
      </div>
    )}>
        <section className="space-y-4">
          <h2>{say('Therapeutic approaches')}</h2>
          <div className="divide-y divide-border/60 rounded-[22px] border border-card-border bg-card px-5">
            {APPROACHES.map((a) => (
              <div key={a.title} className="space-y-1.5 py-4">
                  <h3>{say(a.title)}</h3>
                  <p>{say(a.body)}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="space-y-4">
          <h2>{say('Validated assessments')}</h2>
          <div className="divide-y divide-border/60 rounded-[22px] border border-card-border bg-card px-5">
            {ASSESSMENTS.map((a) => (
              <div key={a.title} className="space-y-1.5 py-4">
                  <h3>{say(a.title)}</h3>
                  <p>
                    <span className="text-foreground">{say('Measures:')}</span> {say(a.measures)}
                  </p>
                  <p>
                    <span className="text-foreground">{say('Why we use it:')}</span> {say(a.why)}
                  </p>
                  <p>
                    {say('Independently validated in peer-reviewed research (see references).')}
                  </p>
              </div>
            ))}
          </div>
        </section>

        <section className="space-y-4">
          <h2>{say('Research references')}</h2>
          <ol className="space-y-3 list-decimal pl-5">
            {REFERENCES.map((r) => (
              <li key={r.text}>
                {r.href ? (
                  <a
                    href={r.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline decoration-border underline-offset-4 hover:text-primary"
                  >
                    {say(r.text)}
                  </a>
                ) : (
                  r.text
                )}
              </li>
            ))}
          </ol>
          <p>
            {say('Theralink is not a medical device and does not diagnose or treat any condition. Assessment scores are indicative and should be interpreted by a qualified professional.')}
          </p>
        </section>
    </LegalPage>
  );
}
