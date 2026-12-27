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

/** Late diagnosis: revisit past experiences with understanding. */
export function LookingBack() {
  return (
    <GuidedWorksheet
      config={{
        toolType: 'looking_back',
        title: 'Looking back with new eyes',
        summary: 'Revisit a past experience you blamed yourself for, and see it again with what you now know about how your brain works.',
        howTo: [
          'Choose a memory that you used to blame yourself for.',
          'Write what you believed about yourself then.',
          'Write what you understand now.',
          'Say something kind to your younger self.',
        ],
        fields: [
          { id: 'memory', label: 'A memory I used to blame myself for', hint: 'For example: always getting in trouble for daydreaming at school.' },
          { id: 'then', label: 'What I believed about myself then', options: ['Lazy', 'Stupid', 'Too sensitive', 'Difficult', 'Weird', 'A failure'] },
          { id: 'now', label: 'What I understand now', hint: 'For example: my brain needed more stimulation, and nobody knew.' },
          { id: 'kind', label: 'Something kind to my younger self', hint: 'For example: you were doing your best without the help you needed.' },
        ],
        saveLabel: 'Save',
      }}
    />
  );
}

/** Identity: reflect on who you are, at your own pace. */
export function IdentityReflection() {
  return (
    <GuidedWorksheet
      config={{
        toolType: 'identity_reflection',
        title: 'Who I am, at my pace',
        summary: 'Reflect on who you are and who you are becoming, with no pressure to reach an answer.',
        howTo: [
          'Name what you are exploring.',
          'Notice moments that feel right, and ones that do not.',
          'Choose what matters to you.',
          'Pick one small, safe step.',
        ],
        fields: [
          { id: 'exploring', label: 'What I am exploring', options: ['My gender', 'My sexuality', 'My faith or beliefs', 'My culture or heritage', 'Who I am after a big change', 'What I want from life'] },
          { id: 'right', label: 'Moments that feel right', hint: 'For example: when friends use my new name.' },
          { id: 'wrong', label: 'Moments that feel wrong or uncomfortable', hint: 'For example: when I have to play a role at work.' },
          { id: 'values', label: 'What matters to me', options: ['Honesty', 'Freedom', 'Family', 'Belonging', 'Safety', 'Creativity', 'Faith', 'Kindness'] },
          { id: 'step', label: 'One small, safe step', hint: 'For example: read one book by someone with a similar experience.' },
        ],
        saveLabel: 'Save',
      }}
    />
  );
}

/** Coming out: plan who to tell, safely and on your terms. */
export function ComingOutPlan() {
  return (
    <GuidedWorksheet
      config={{
        toolType: 'coming_out_plan',
        title: 'Telling someone who I am',
        summary: 'Plan whether, who and how to tell someone about your sexuality or gender, with your safety first. You never have to tell anyone.',
        howTo: [
          'Choose who you are thinking of telling.',
          'Check your safety.',
          'Choose how, and write what you might say.',
          'Plan your support for afterwards.',
        ],
        fields: [
          { id: 'who', label: 'Who I am thinking of telling', options: ['A friend', 'A sibling', 'A parent', 'A partner', 'Someone at work', 'Not sure yet'] },
          { id: 'safe', label: 'Is it safe?', options: ['Yes, I think so', 'I am not sure', 'I depend on them for housing or money', 'They might react badly', 'I need a back-up plan'] },
          { id: 'how', label: 'How I might tell them', options: ['Face to face', 'In a letter or message', 'With a friend there', 'Casually, in conversation'] },
          { id: 'say', label: 'What I might say', hint: 'For example: I trust you, and I want you to know I am bisexual. I would love your support.' },
          { id: 'support', label: 'Who I will talk to afterwards', hint: 'For example: my best friend, or an LGBTQ+ helpline.' },
        ],
        saveLabel: 'Save my plan',
      }}
    />
  );
}

/** Faith: reflect on beliefs, doubts and what you want to keep. */
export function FaithValues() {
  return (
    <GuidedWorksheet
      config={{
        toolType: 'faith_values',
        title: 'Faith and values',
        summary: 'Reflect on your faith or beliefs, the questions you are carrying, and what you want to keep whatever your path.',
        howTo: [
          'Name what you are struggling with.',
          'Write the question you keep returning to.',
          'Notice what still brings meaning.',
          'Choose who you could talk to.',
        ],
        fields: [
          { id: 'struggle', label: 'What I am struggling with', options: ['Doubt', 'Feeling far from God', 'Guilt or fear', 'Conflict with my community', 'Faith and my identity', 'Leaving my faith', 'Harm I experienced'] },
          { id: 'question', label: 'The question I keep returning to', hint: 'For example: how could a loving God let this happen?' },
          { id: 'meaning', label: 'What still brings meaning', options: ['Prayer or meditation', 'Community', 'Music', 'Nature', 'Helping others', 'Family traditions'] },
          { id: 'talk', label: 'Who I could talk to', options: ['A faith leader', 'A chaplain', 'A friend', 'A therapist', 'Someone outside my community'] },
        ],
        saveLabel: 'Save',
      }}
    />
  );
}

/** Bicultural identity: name the tension and what you want to keep. */
export function BetweenCultures() {
  return (
    <GuidedWorksheet
      config={{
        toolType: 'between_cultures',
        title: 'Between two cultures',
        summary: 'Name the expectations pulling you in different directions, and what you want to keep from each part of who you are.',
        howTo: [
          'Name the expectations you feel.',
          'Notice where they pull against each other.',
          'Choose what you want to keep.',
          'Decide one conversation or step.',
        ],
        fields: [
          { id: 'expect', label: 'Expectations I feel', options: ['Career', 'Marriage or relationships', 'Religion', 'Living at home', 'Language', 'How I dress or behave', 'Success and achievement'] },
          { id: 'pull', label: 'Where they pull against each other', hint: 'For example: my parents expect me to study medicine; I want to do design.' },
          { id: 'keep', label: 'What I want to keep from each culture', hint: 'For example: family meals and our language; independence in my career.' },
          { id: 'step', label: 'One conversation or step', hint: 'For example: talk to my mum about why this matters to me.' },
        ],
        saveLabel: 'Save',
      }}
    />
  );
}

/** Racism: process an experience and decide what you need. */
export function AfterRacism() {
  return (
    <GuidedWorksheet
      config={{
        toolType: 'after_racism',
        title: 'After a racist experience',
        summary: 'Write down what happened, how it affected you and what you need, so you can decide how to respond and look after yourself.',
        howTo: [
          'Write what happened, in your words.',
          'Name how it affected you.',
          'Choose how you want to respond.',
          'Choose something to restore you.',
        ],
        fields: [
          { id: 'what', label: 'What happened', hint: 'Write it as you remember it. Your experience is valid.' },
          { id: 'felt', label: 'How it affected me', options: ['Angry', 'Hurt', 'Shocked', 'Afraid', 'Exhausted', 'Doubting myself', 'Numb'] },
          { id: 'respond', label: 'How I want to respond', options: ['Talk to someone who understands', 'Report it', 'Raise it at work', 'Keep a record', 'Get legal advice', 'Not engage, and protect my energy'] },
          { id: 'restore', label: 'Something to restore me', hint: 'For example: time with friends, music, rest, being with my community.' },
        ],
        saveLabel: 'Save',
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
