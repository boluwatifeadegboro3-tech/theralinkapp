import type { GuideBrief } from '@/lib/sessionBrief';

/**
 * The example client's two weeks, so a therapist sees what the page does for
 * them before anyone real is on it. "Alex" stands for the name the therapist
 * typed. Alex is imaginary: this is Theralink's own
 * English, shown through read(), and is never saved, sent or counted.
 * Days are counted back from today. Sources name the kind of entry and its day.
 */
export interface ExampleEntry {
  kind: 'checkins' | 'writing' | 'practices';
  label: string;
  daysAgo: number;
  title: string;
  /** Feeling words, never ratings. */
  felt?: string[];
  lines: { ask?: string; text: string }[];
}

export const EXAMPLE_INTRO = 'Alex is imaginary. This is how a client\'s page looks after two weeks. Nothing here is sent or saved.';

/** What each part does for the therapist, in one line. */
export const EXAMPLE_HELPS = {
  brief: 'Written for you from what Alex chose to share and your own notes, so you walk in ready.',
  shared: 'What happened between sessions, in Alex\'s own words. They choose what you see.',
  topics: 'You both add to one list during the week, so the session starts with what matters.',
  clinical: 'Your notes stay private to you. What you agreed comes back in the next brief.',
  plan: 'Goals in Alex\'s words, with small steps you can both follow.',
} as const;

const from = (kind: string, daysAgo: number) => `${kind}|${daysAgo}`;

export const EXAMPLE_BRIEF: GuideBrief = {
  short: 'A hard start to the week, then steadier. Three nights went badly after a deadline moved. Then Alex said no to a Saturday shift for the first time, and felt guilty all evening.',
  since: 'A hard start to the week, then steadier. Alex\'s manager moved a deadline forward and sleep fell apart for three nights: awake at three, "writing emails in my head". Alex nearly called their sister, Priya, but did not know how to start; they have not spoken properly since spring. The next evening Alex wrote the worry down and "stopped rehearsing it". Then, asked to work Saturday, Alex said no in person for the first time, with a shaking voice. The manager just said fine, but the guilt lasted all evening. The day after, Alex walked home from work without the phone and said "it gave the day an end".',
  points: [
    {
      title: 'Saying no at work, and what it felt like after',
      why: 'This is the step you agreed last time. Alex did it, in person, and it went better than they feared: the manager just said fine. But they spent the evening feeling they had let everyone down, so they may bring you the guilt and not the win. It also links to their goal of keeping the weekend, and to being the dependable one at home as a child.',
      said: [
        { text: 'I said I could not take Saturday. My voice shook but I said it.', source: from('Check-in', 3) },
        { text: 'Then I felt guilty all evening, like I had let everyone down.', source: from('Journal', 3) },
      ],
      ask: ['What did you notice in the hour after you said it?', 'Who did the guilty voice sound like?'],
    },
    {
      title: 'Nights before a deadline',
      why: 'The bad nights came after the deadline moved, and Alex described lying awake writing emails in their head. Writing the worry down helped on the evening they tried it, so there may be something here to build on. Alex has not linked the nights and the deadlines themselves.',
      said: [{ text: 'Awake at three again, writing emails in my head.', source: from('Check-in', 6) }],
      ask: ['What is usually still open in your mind when you go to bed on those nights?'],
    },
    {
      title: 'Their sister',
      why: 'Priya came up for the first time. Alex wrote that they nearly called her but did not know how to start, and that they have not spoken properly since spring. They have since added "How to start a message to Priya" as a topic, so they may want help with the first words.',
      said: [{ text: 'I nearly called Priya but I did not know how to start.', source: from('Moment: I feel lonely', 5) }],
      ask: ['Would it help to talk about Priya today, or keep her for another time?'],
    },
  ],
  theirs: [
    { title: 'I feel guilty every time I put myself first', about: 'Alex added this the evening after they turned down the shift. The same feeling is in that day\'s check-in and in the journal, so it matters to them now.', source: from('Added to your topics', 3) },
    { title: 'How to start a message to Priya', about: 'They have not spoken properly since spring. Alex nearly called and did not know what to say first, so they may want help with the opening words.', source: from('Added to your topics', 1) },
  ],
  focus: [
    { title: 'The guilt after putting themselves first', why: 'It followed the one step that went well, so it could stop Alex doing it again. It fits the goal about keeping the weekend. You could look together at what the guilt says will happen, next to what did happen.', send: 'pleasing-small-no' },
    { title: 'An end to the working day', why: 'Two things helped this week, writing the worry down and the walk home, and both of them close the day. Choosing one to do on most working days fits the goal about sleep.', send: 'work-switch-off' },
  ],
  fromLast: [
    { status: 'Done', agreed: 'Say no to one extra shift', since: 'They did it in person. "My voice shook but I said it."' },
    { status: 'Partly', agreed: 'Write tomorrow\'s worries down by nine', since: 'Three evenings out of seven. It helped on two of them. The evenings they missed were the ones they worked late, so an earlier time might suit better.' },
    { status: 'Not yet', agreed: 'Tell one friend how work has been', since: 'Alex wrote about calling Priya but has not yet.' },
  ],
  helped: [
    { what: 'Park the worry until tomorrow', said: '"Once it was on paper I stopped rehearsing it."', source: from('Exercise', 4) },
    { what: 'A walk straight after work', said: '"It gave the day an end."', source: from('Check-in', 2) },
  ],
  changed: [
    { tag: 'Easier', text: 'Falling asleep on days without a deadline.' },
    { tag: 'Harder', text: 'Guilt after putting themselves first.' },
    { tag: 'New', text: 'Missing their sister.' },
  ],
  recordOnly: false,
};

/** The same week, a line for each day something was shared. */
export const EXAMPLE_DAYS = [
  { daysAgo: 6, text: 'Awake at three again after the deadline moved, "writing emails in my head".', felt: ['worried', 'drained'] },
  { daysAgo: 5, text: 'Nearly called Priya, but did not know how to start. They have not spoken properly since spring.', felt: [] },
  { daysAgo: 4, text: 'Worried the report would be late and it would be their fault. Wrote it down, and planned to ask Dana for the numbers at ten the next day. "Once it was on paper I stopped rehearsing it."', felt: [] },
  { daysAgo: 3, text: 'Said no to working Saturday: "My voice shook but I said it." Had expected a fight, but the manager just said fine. Then felt guilty all evening, "like I had let everyone down".', felt: ['proud', 'guilty'] },
  { daysAgo: 2, text: 'Walked home from work, twenty minutes with no phone. Said it gave the day an end, and that they were not "carrying the whole office home".', felt: ['calmer', 'tired'] },
];

export const EXAMPLE_ENTRIES: ExampleEntry[] = [
  {
    kind: 'checkins', label: 'Check-in', daysAgo: 2, title: 'It gave the day an end.', felt: ['calmer', 'tired'],
    lines: [
      { ask: 'You were going to walk home from work today. How did it go?', text: 'I did it. Twenty minutes, no phone. It gave the day an end.' },
      { ask: 'What was different about tonight, compared with last week?', text: 'I was not carrying the whole office home with me.' },
    ],
  },
  {
    kind: 'checkins', label: 'Check-in', daysAgo: 3, title: 'I said I could not take Saturday.', felt: ['proud', 'guilty'],
    lines: [
      { ask: 'You had been dreading the conversation about the weekend. Did it happen?', text: 'Yes. I said I could not take Saturday. My voice shook but I said it.' },
      { ask: 'What happened right after?', text: 'He just said fine. I had expected a fight.' },
    ],
  },
  {
    kind: 'writing', label: 'Journal', daysAgo: 3, title: 'Guilty all evening',
    lines: [{ text: 'Then I felt guilty all evening, like I had let everyone down. I know it is one shift. It does not feel like one shift.' }],
  },
  {
    kind: 'practices', label: 'Exercise', daysAgo: 4, title: 'Park the worry until tomorrow',
    lines: [
      { ask: 'What is the worry?', text: 'That the report is late and it will be my fault.' },
      { ask: 'What can you do about it, and when?', text: 'Ask Dana for the numbers at ten tomorrow.' },
      { ask: 'How did it go?', text: 'Once it was on paper I stopped rehearsing it.' },
    ],
  },
  {
    kind: 'practices', label: 'Moment: I feel lonely', daysAgo: 5, title: 'I nearly called Priya',
    lines: [{ text: 'I nearly called Priya but I did not know how to start. We have not spoken properly since spring.' }],
  },
  {
    kind: 'checkins', label: 'Check-in', daysAgo: 6, title: 'Awake at three again', felt: ['worried', 'drained'],
    lines: [{ ask: 'How have the nights been since the deadline moved?', text: 'Awake at three again, writing emails in my head.' }],
  },
];

/** Check-up results a client shared, as the therapist reads them. */
export const EXAMPLE_CHECKUPS = [
  { type: 'phq9', score: 9, before: 14, max: 27, daysAgo: 3, beforeDaysAgo: 31 },
  { type: 'gad7', score: 11, before: 15, max: 21, daysAgo: 3, beforeDaysAgo: 31 },
] as const;

export const EXAMPLE_SENT = [
  { title: 'Park the worry until tomorrow', detail: 'Alex said it helped.', done: true },
  { title: 'Saying no without a long explanation', detail: 'Alex used it at work.', done: true },
  { title: 'Reaching out after a long silence', detail: 'Due before you meet.', done: false },
];

export const EXAMPLE_TOPICS = [
  { text: 'I feel guilty every time I put myself first', byClient: true, daysAgo: 3, about: 'From their journal the same evening: "I know it is one shift. It does not feel like one shift."' },
  { text: 'How to start a message to Priya', byClient: true, daysAgo: 1, about: 'They have not spoken properly since spring.' },
  { text: 'What the nights before a deadline have in common', byClient: false, daysAgo: 1, about: 'From their check-in: "Awake at three again, writing emails in my head."' },
];

export const EXAMPLE_NOTES = [
  {
    daysAgo: 7, title: 'Session 4', themes: 'Limits at work, sleep',
    parts: [
      { heading: 'What we talked about', lines: ['Alex takes extra shifts before anyone asks. Links this to being the dependable one at home as a child.', 'Sleep is worst before deadlines. No thoughts of harming themselves; asked directly.'] },
      { heading: 'What we agreed', lines: ['Say no to one extra shift.', 'Write tomorrow\'s worries down by nine.', 'Tell one friend how work has been.'] },
    ],
    next: 'How saying no went, and what came up afterwards.',
  },
  {
    daysAgo: 14, title: 'Session 3', themes: 'Worry, being the dependable one',
    parts: [{ heading: 'What we talked about', lines: ['Mapped a worry evening from leaving work to lying awake. The phone in bed keeps it going.'] }],
    next: 'Try an end to the working day.',
  },
];

export const EXAMPLE_PLAN = {
  working: 'Worry about work that carries on into the night, and finding it hard to say no.',
  approach: 'Cognitive behavioural therapy, with practice between sessions. Review after session 8.',
  goals: [
    { text: 'Get through a working week without giving up my weekend', steps: [{ text: 'Say no to one extra shift', done: true, since: 'Done this week, in person.' }, { text: 'Leave on time twice a week', done: false, since: 'Once so far.' }] },
    { text: 'Sleep through the night before a deadline', steps: [{ text: 'Write worries down by nine', done: true, since: 'Some evenings. Alex said it helped.' }, { text: 'Phone outside the bedroom', done: false, since: 'Not mentioned yet.' }] },
  ],
};

/** Where a line in the brief came from: the kind of entry, and how long ago. */
export const splitSource = (source: string) => {
  const [kind, days] = source.split('|');
  return { kind, daysAgo: Number(days) };
};

/** What Alex came for, and the small steps they finished. */
export const EXAMPLE_ABOUT = {
  helpWith: ['Work is stressing me', 'Sleep has stopped working', 'I find it hard to say no'],
  steps: [
    { text: 'Walk home from work without the phone', daysAgo: 2 },
    { text: 'Write tomorrow\'s worries down before nine', daysAgo: 4 },
  ],
};
