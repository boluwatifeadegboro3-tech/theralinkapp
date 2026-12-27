import { GuidedWorksheet } from './GuidedWorksheet';

/*
 * Exercises that go with the full-length Library reads for presentations
 * beyond anxiety and low mood (libraryGuidesClinical.ts). One question at a
 * time on the shared GuidedWorksheet, so they save to Saved work like every
 * other exercise, and each ends with something practical to do.
 */

/** Panic: record each attack to collect evidence (Clark's cognitive model). */
export function PanicRecord() {
  return (
    <GuidedWorksheet
      config={{
        toolType: 'panic_record',
        title: 'Panic record',
        summary: 'Write down what happened in a panic attack, what you feared, and what actually happened. Over time, it builds evidence that panic passes.',
        howTo: [
          'Note where you were and what was going on.',
          'Write the sensations you noticed.',
          'Write what you feared would happen.',
          'Write what actually happened, and what helped.',
        ],
        fields: [
          { id: 'where', label: 'Where was I, and what was happening?', hint: 'For example: in the supermarket queue, tired after work.' },
          { id: 'sensations', label: 'What I felt in my body', options: ['Racing heart', 'Breathless', 'Dizzy', 'Chest tight', 'Tingling', 'Shaking', 'Hot or sweaty', 'Unreal or detached'] },
          { id: 'feared', label: 'What I feared would happen', options: ['Heart attack', 'Fainting', 'Losing control', 'Going mad', 'Being sick', 'Embarrassing myself'] },
          { id: 'actual', label: 'What actually happened?', hint: 'For example: it peaked after a few minutes and eased. I did not faint.' },
          { id: 'helped', label: 'What helped, and did I escape or stay?', hint: 'Staying, even a little longer, teaches your brain panic passes on its own.' },
        ],
        saveLabel: 'Save my record',
      }}
    />
  );
}

/** Social anxiety: replace the post-mortem with a fair review (Clark and Wells). */
export function AfterSocialEvent() {
  return (
    <GuidedWorksheet
      config={{
        toolType: 'after_social_event',
        title: 'After a social event',
        summary: 'Instead of replaying everything that might have gone wrong, take a fair look at what happened, then let it go.',
        howTo: [
          'Name the event.',
          'Write what you feared beforehand.',
          'Write what actually happened, including what went well.',
          'Notice any safety behaviours, and one to try dropping next time.',
        ],
        fields: [
          { id: 'event', label: 'What was the event?', hint: 'For example: team meeting, a friend\'s birthday, a phone call.' },
          { id: 'feared', label: 'What did I fear would happen?', hint: 'For example: I would say something stupid and everyone would notice.' },
          { id: 'happened', label: 'What actually happened?', hint: 'Stick to what you saw and heard, not what you guess people thought.' },
          { id: 'well', label: 'Something that went well', hint: 'Even a small thing counts.' },
          { id: 'safety', label: 'Safety behaviours I used', options: ['Rehearsing what to say', 'Avoiding eye contact', 'Staying quiet', 'Holding a drink or phone', 'Leaving early', 'Drinking to cope'] },
          { id: 'next', label: 'One I will try dropping next time', hint: 'For example: say what I think without rehearsing it first.' },
        ],
        saveLabel: 'Save and let it go',
      }}
    />
  );
}

/** Health anxiety: work through one worry without checking or searching. */
export function HealthWorryCheck() {
  return (
    <GuidedWorksheet
      config={{
        toolType: 'health_worry_check',
        title: 'Health worry check',
        summary: 'Work through a health worry step by step, consider other explanations, and decide what to do instead of checking or searching.',
        howTo: [
          'Name the sensation and the worry.',
          'Notice the urge to check, search or ask.',
          'Think of other explanations.',
          'Decide what you will do, using the plan agreed with your doctor.',
        ],
        fields: [
          { id: 'sensation', label: 'What sensation did I notice?', hint: 'For example: a headache, a lump, my heart skipping.' },
          { id: 'worry', label: 'What am I afraid it means?' },
          { id: 'urge', label: 'The urge I notice', options: ['Check my body', 'Search online', 'Ask someone for reassurance', 'Book an appointment', 'Avoid thinking about it'] },
          { id: 'other', label: 'Other explanations', options: ['Stress or anxiety', 'Tiredness', 'Posture or strain', 'Something I ate', 'An ordinary body change', 'Something already checked'] },
          { id: 'plan', label: 'What I will do instead', hint: 'For example: wait 30 minutes, then decide. Save it for worry time. Follow my GP plan if it gets worse.' },
        ],
        saveLabel: 'Save',
      }}
    />
  );
}

/** Performance anxiety: plan before, review fairly after. */
export function PerformancePrep() {
  return (
    <GuidedWorksheet
      config={{
        toolType: 'performance_prep',
        title: 'Performance prep',
        summary: 'Get ready for a presentation, interview, exam or performance, and review it fairly afterwards.',
        howTo: [
          'Name the event and what worries you most.',
          'Choose how you will practise.',
          'Pick a short routine for just before.',
          'Decide where your attention will go during it.',
        ],
        fields: [
          { id: 'event', label: 'What is coming up?', hint: 'For example: Thursday\'s presentation to the board.' },
          { id: 'worry', label: 'What worries me most', options: ['My mind going blank', 'Shaking or blushing', 'My voice wobbling', 'Being judged', 'Making a mistake', 'Questions I cannot answer'] },
          { id: 'practise', label: 'How I will practise', options: ['Out loud at home', 'In front of a friend', 'On video', 'Standing up, as on the day', 'Opening lines by heart'] },
          { id: 'routine', label: 'My routine just before', options: ['Slow breaths, long out-breath', 'Loosen shoulders', 'Tell myself: this is energy, not danger', 'Sip of water', 'Find a friendly face'] },
          { id: 'focus', label: 'Where my attention will go', hint: 'For example: the one thing I want them to understand.' },
        ],
        saveLabel: 'Save my plan',
      }}
    />
  );
}

/** Bipolar disorder and psychosis: a relapse signature and action plan. */
export function EarlyWarningSigns() {
  return (
    <GuidedWorksheet
      config={{
        toolType: 'early_warning_signs',
        title: 'My early warning signs',
        summary: 'Map the early signs that you may be becoming unwell, and agree what you and people you trust will do. Share it with your care team.',
        howTo: [
          'Choose your early signs.',
          'Note what tends to trigger them.',
          'Plan what you will do.',
          'Name who to contact.',
        ],
        fields: [
          { id: 'signs', label: 'My early signs', options: ['Sleeping much less', 'Sleeping much more', 'Racing thoughts', 'Talking fast', 'Spending more', 'Feeling suspicious', 'Withdrawing from people', 'Hearing or seeing things', 'Feeling hopeless'] },
          { id: 'triggers', label: 'What tends to set them off', options: ['Lost sleep', 'Stress', 'Alcohol or drugs', 'Missing medication', 'Big life changes', 'Conflict'] },
          { id: 'do', label: 'What I will do', options: ['Protect my sleep', 'Contact my care team', 'Reduce plans', 'Avoid alcohol and drugs', 'Take medication as agreed', 'Tell someone I trust'] },
          { id: 'contact', label: 'Who to contact, and their number', hint: 'For example: my care coordinator, my sister, the crisis line.' },
        ],
        saveLabel: 'Save my plan',
      }}
    />
  );
}

/** Self-harm: a plan for when the urge comes, always with human contact. */
export function UrgePlan() {
  return (
    <GuidedWorksheet
      config={{
        toolType: 'urge_plan',
        title: 'When the urge comes',
        summary: 'Plan what you will try and who you will contact when the urge to hurt yourself comes. If you are in danger now, use Get help now.',
        howTo: [
          'Name what usually comes before the urge.',
          'Choose things to try instead.',
          'Choose who you will contact.',
          'Write a reminder to yourself.',
        ],
        fields: [
          { id: 'before', label: 'What usually comes before the urge', options: ['Feeling overwhelmed', 'Feeling numb', 'Anger', 'Shame', 'Feeling rejected', 'Being alone at night', 'Arguments'] },
          { id: 'try', label: 'Things I will try instead', options: ['Wait 15 minutes', 'Hold ice or take a cold shower', 'Intense exercise', 'Write or draw', 'Go somewhere with people', 'Soothing music', 'Put things out of reach'] },
          { id: 'contact', label: 'Who I will contact', hint: 'For example: my friend Sam, my mum, a helpline. Add their numbers.' },
          { id: 'reminder', label: 'A reminder to myself', hint: 'For example: this feeling will pass. I deserve care, not pain.' },
        ],
        saveLabel: 'Save my plan',
      }}
    />
  );
}

/** Worried about someone: prepare to ask directly about suicide and connect them to help. */
export function AskSomeone() {
  return (
    <GuidedWorksheet
      config={{
        toolType: 'ask_someone',
        title: 'Asking someone if they are okay',
        summary: 'Prepare to ask someone you are worried about whether they are thinking about suicide, and plan how to help them reach support. If they are in danger now, call emergency services.',
        howTo: [
          'Name what you have noticed.',
          'Choose the words you will use.',
          'Plan who you will help them contact.',
          'Plan support for yourself.',
        ],
        fields: [
          { id: 'noticed', label: 'What I have noticed', options: ['Talking about wanting to die', 'Saying they are a burden', 'Withdrawing', 'Giving things away', 'Drinking more', 'Seeming hopeless', 'Sudden calm'] },
          { id: 'words', label: 'What I will say', hint: 'For example: I have noticed you seem really low. Are you thinking about suicide?' },
          { id: 'help', label: 'Who I will help them contact', options: ['A crisis line, together', 'Their GP', 'A mental health team', 'Emergency services if in danger', 'Someone else they trust'] },
          { id: 'me', label: 'Who I will talk to afterwards', hint: 'For example: my partner, a crisis line, a friend.' },
        ],
        saveLabel: 'Save my plan',
      }}
    />
  );
}
