import { HOW_IT_WENT, many, one, when, write, type RealExercise } from './types';

/** How each activity went, best first; the results group by these. */
export const LIFTED = ['It lifted me', 'It helped a little', 'Not this time', "I didn't get to it"];

export const LOW_MOOD_EXERCISES: RealExercise[] = [
  {
    id: 'mood-activity-plan',
    toolType: 'lib_mood_activity_plan',
    why: 'Low mood tells you to wait until you feel like it. Doing something small first is what starts to lift it, a little at a time.',
    scene: 'Tom has felt low for weeks and has stopped doing most things. He picks three small ones for this week instead of waiting to feel like it.',
    careful: 'If you cannot look after yourself, or you do not want to be alive, please use Get help now instead.',
    basis: 'Behavioural activation, one of the treatments NICE recommends for depression',
    ask: [
      [
        many('feels_good', 'Something that feels good', ['Music while I cook', 'Sit outside', 'A favourite film', 'A warm shower'], { hint: 'Or something that used to.', optional: true, eg: 'Music while I cook' }),
        many('glad_done', 'Something you will be glad is done', ['One load of washing', 'One email', 'Make the bed', 'Pay one bill'], { optional: true, eg: 'One load of washing' }),
        many('someone', 'Someone', ['Text a friend', 'Say hello to a neighbour', 'Call someone I like', 'Sit with someone'], { optional: true, eg: 'Text my sister' }),
      ],
      [{ id: 'days', kind: 'days', ask: 'Which day for each one?', hint: 'One a day is plenty.', from: ['feels_good', 'glad_done', 'someone'], eg: 'Monday, Wednesday and Saturday' }],
    ],
    go: {
      title: 'Your week',
      rows: [
        { label: 'What you will do', from: 'days' },
        { label: 'On a bad day', text: 'Do two minutes of it. That counts.' },
        { label: 'What to watch for', text: 'How you feel afterwards, not before.' },
      ],
      askInDays: 7,
    },
    after: [[
      { id: 'went', kind: 'each', ask: 'How did each one leave you?', options: LIFTED, from: ['feels_good', 'glad_done', 'someone'], eg: 'Texting my sister lifted me' },
      write('why', 'What made the difference?', { optional: true, eg: 'I did the washing late at night when I was already tired.' }),
    ]],
    // The results for this one are grouped by how each thing went (see activityResults).
    found: { title: 'What lifted you', rows: [{ label: 'What made the difference', from: 'why' }], next: { texts: [''] } },
  },
  {
    id: 'mood-values-steps',
    toolType: 'lib_mood_values_steps',
    why: 'Low mood makes life smaller. A step towards something you care about can matter, even before you enjoy it again.',
    scene: 'Elif has felt low and has not answered her brother for a month. He matters to her, but a long call feels like too much.',
    basis: 'Acceptance and commitment therapy',
    ask: [
      [
        one('area', 'What matters most to you right now?', ['People I love', 'My health', 'Work or study', 'Fun and play', 'Learning', 'Faith or meaning'], { own: true, eg: 'People I love' }),
        write('matters', 'Why does it matter to you?', { eg: 'My brother has always been there for me.' }),
      ],
      [
        write('my_step', 'What is one step you could take this week?', { tip: 'Something you can see yourself doing. “Be a better brother” is too big.', eg: 'Ring him on Sunday.' }),
        write('smaller', 'If that is too much, what is an even smaller one?', { eg: 'Send him a photo.' }),
      ],
      [when('when', 'When will you do it?')],
    ],
    go: {
      title: 'One step towards it',
      rows: [
        { label: 'Your step', from: 'my_step' },
        { label: 'If that is too much', from: 'smaller' },
        { label: 'Because', from: 'matters' },
      ],
      askAfter: 60,
    },
    after: [[
      one('how', 'How did it go?', HOW_IT_WENT, { eg: 'Easier than I expected' }),
      write('noticed', 'What was it like?', { optional: true, eg: 'We only talked for five minutes. I felt less far away.' }),
    ]],
    found: {
      title: 'One step closer',
      rows: [
        { label: 'What matters', from: 'area' },
        { label: 'What you chose', from: 'my_step' },
        { label: 'How it went', from: 'how' },
        { label: 'What it was like', from: 'noticed' },
      ],
      next: {
        by: 'how',
        texts: [
          'Do it again next week, at the same time if you can.',
          'It took effort and you did it. Choose the next small step while you remember that.',
          'Go to the smaller one next time. It counts just as much.',
          'Low mood does that. Do the smaller one today, even for two minutes.',
        ],
      },
    },
  },
  {
    id: 'mood-rumination-switch',
    toolType: 'lib_mood_rumination_switch',
    why: 'Asking “why am I like this?” feels like working it out, but it keeps you low. A “how” question leads to something you can do.',
    scene: 'Sam lies awake in the morning and goes over everything that is wrong with them. It can take an hour before they get up.',
    basis: 'Rumination-focused CBT (Watkins)',
    ask: [
      [write('when_it_comes', 'When and where do you go over things most?', { eg: 'In bed in the morning.' })],
      [
        write('why_question', 'What “why” question do you keep asking?', { eg: 'Why am I so useless?' }),
        write('how_question', 'Turn it into a “how” question', { tip: 'Ask about today, and about one thing.', eg: 'How could I make this morning a little easier?' }),
      ],
      [write('do', 'What will you do instead when you notice it?', { hint: 'Something with your hands or feet works well.', eg: 'Get up and make tea.' })],
    ],
    go: {
      title: 'Catch it, then switch.',
      rows: [
        { label: 'When it is likely', from: 'when_it_comes' },
        { label: 'Ask instead', from: 'how_question' },
        { label: 'Then', from: 'do' },
      ],
      askInDays: 2,
    },
    after: [[
      one('caught', 'Did you catch yourself?', ['Yes, and I switched', 'Yes, but I kept going', 'Not yet'], { eg: 'Yes, and I switched' }),
      write('noticed', 'What did you notice?', { optional: true, eg: 'It started again, but later.' }),
    ]],
    found: {
      title: 'What you noticed',
      rows: [
        { label: 'Did you catch it?', from: 'caught' },
        { label: 'What you noticed', from: 'noticed' },
        { label: 'Your question', from: 'how_question' },
      ],
      next: {
        by: 'caught',
        texts: [
          'Keep the same plan for another week. A habit this old takes many small switches.',
          'Noticing is the hard part, and you did it. Next time, stand up first, then ask your question.',
          'Put your “how” question where it usually starts, such as beside your bed.',
        ],
      },
    },
  },
  {
    id: 'mood-evidence-hope',
    toolType: 'lib_mood_evidence_hope',
    why: 'Low mood leaves out the times things changed. This puts them back in.',
    scene: 'Nadia has felt low since autumn, and it seems to her that it has never been any other way. She looks for times when it was.',
    careful: 'If you are thinking about ending your life, please stop here and use Get help now.',
    carefulFirst: true,
    basis: 'Cognitive therapy for depression (Beck)',
    ask: [
      [write('thought', 'What does low mood tell you?', { eg: 'It will always be like this.' })],
      [
        write('before', 'When did a low time ease before, even a little?', { eg: 'After my exams. It took a few weeks.' }),
        write('coped', 'What hard thing have you got through?', { eg: 'Moving here without knowing anyone.' }),
      ],
      [write('fairer', 'What is a fairer way to put it?', { tip: 'It does not have to be cheerful, only fairer.', eg: 'It is bad now, and it has eased before.' })],
    ],
    found: {
      title: 'What low mood left out',
      rows: [
        { label: 'It said', from: 'thought' },
        { label: 'It left out', from: 'before' },
        { label: 'And this', from: 'coped' },
        { label: 'A fairer way to put it', from: 'fairer' },
      ],
      next: { texts: ['Keep the last line somewhere you will see it on a bad morning. If this has lasted two weeks or more, tell a doctor or therapist.'] },
    },
  },
  {
    id: 'mood-morning-start',
    toolType: 'lib_mood_morning_start',
    why: 'Mornings are often the worst part of low mood. When the first three things are already decided, you have less to push through.',
    scene: 'Ravi feels worst when he wakes up, and often stays in bed until noon. He decides the evening before what he will do first.',
    basis: 'Activity scheduling, from behavioural activation',
    ask: [
      [
        one('first', 'What will you do first?', ['Open the curtains', 'Drink some water', 'Sit on the edge of the bed', 'Put music on'], { own: true, eg: 'Open the curtains' }),
        one('second', 'And second?', ['Wash my face', 'Get dressed', 'Make a drink', 'Step outside'], { own: true, eg: 'Make a drink' }),
        one('third', 'And third?', ['Eat something small', 'Text someone', 'Take a short walk', 'Tidy one thing'], { own: true, eg: 'Eat something small' }),
      ],
      [
        many('night', 'What can you set up the night before?', ['Put clothes out', 'Put a glass of water by the bed', 'Charge my phone away from the bed', 'Put breakfast out'], { optional: true, eg: 'Put a glass of water by the bed' }),
        when('when', 'Which morning will you try it?'),
      ],
    ],
    go: {
      title: 'Your next morning',
      rows: [
        { label: 'First', from: 'first' },
        { label: 'Second', from: 'second' },
        { label: 'Third', from: 'third' },
        { label: 'The night before', from: 'night' },
      ],
      askAfter: 120,
    },
    after: [[
      one('how', 'How did it go?', HOW_IT_WENT, { eg: 'About as hard as I expected' }),
      write('noticed', 'Which one helped most?', { optional: true, eg: 'The curtains. The light helped.' }),
    ]],
    found: {
      title: 'Your morning',
      rows: [
        { label: 'How it went', from: 'how' },
        { label: 'What helped most', from: 'noticed' },
      ],
      next: {
        by: 'how',
        texts: [
          'Keep the same three for a week. Knowing them by heart is what makes them easy.',
          'Keep the same three for a week. It takes less effort each time.',
          'Keep only the first one tomorrow. One thing is a real start.',
          'Choose only the first one, and set it up tonight.',
        ],
      },
    },
  },
  {
    id: 'mood-social-step',
    toolType: 'lib_mood_social_step',
    why: 'Low mood pulls you away from people, and being alone keeps it low. A very small message is enough to turn that round.',
    scene: 'Grace has been low and has not written to anyone for weeks. She used to get on well with Sam at her old job.',
    careful: 'Choose someone who is kind to you. If the people around you are the problem, talk to a therapist or a helpline instead.',
    basis: 'Behavioural activation',
    ask: [
      [
        write('who', 'Who feels easiest to contact?', { eg: 'Sam, from my old job.' }),
        one('how_to', 'What is the smallest way to reach them?', ['A photo or a joke', 'A short text', 'A voice note', 'A short walk together'], { own: true, eg: 'A short text' }),
      ],
      [
        write('words', 'What will you say?', { tip: 'You do not have to explain why you have been quiet.', eg: 'I saw something that made me think of you. How are you?' }),
        when('when', 'When will you send it?'),
      ],
    ],
    go: {
      title: 'Send it before it is perfect.',
      rows: [
        { label: 'To', from: 'who' },
        { label: 'Your words', from: 'words' },
        { label: 'If there is no reply', text: 'People are often busy or unsure what to say. It does not measure what you mean to them.' },
      ],
      askAfter: 180,
    },
    after: [[
      one('reached', 'What happened?', ['They replied', 'No reply yet', 'I did not send it'], { eg: 'They replied' }),
      write('noticed', 'How do you feel about it?', { optional: true, eg: 'Lighter. We are meeting next week.' }),
    ]],
    found: {
      title: 'Reaching out',
      rows: [
        { label: 'You wrote to', from: 'who' },
        { label: 'What happened', from: 'reached' },
        { label: 'How it feels', from: 'noticed' },
      ],
      next: {
        by: 'reached',
        texts: [
          'Suggest one small thing to do together, with a day.',
          'You did your part. Write to one more person while you wait.',
          'Send three words today: “Thinking of you.” That is enough.',
        ],
      },
    },
  },
];
