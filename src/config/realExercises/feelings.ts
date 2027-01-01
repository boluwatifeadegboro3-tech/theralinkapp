import { many, one, when, write, type RealExercise } from './types';

/** Strong feelings, motivation and small good things. */
export const FEELING_EXERCISES: RealExercise[] = [
  {
    id: 'opposite-action',
    toolType: 'opposite_action',
    why: 'Every feeling pushes you somewhere. Fear says run, shame says hide, low mood says stay in bed. If the push would make things worse, do the opposite, all the way, and the feeling often follows.',
    scene: 'Nia is supposed to go to a friend’s birthday. She feels ashamed of how her year has gone, and wants to cancel.',
    careful: 'If you are afraid because you really are in danger, follow the fear and get to safety.',
    basis: 'Opposite action, from dialectical behaviour therapy (DBT)',
    ask: [
      [one('feeling', 'Which feeling is pushing you?', ['Fear', 'Anger', 'Shame', 'Sadness', 'Guilt', 'Jealousy'], { own: true, eg: 'Shame' })],
      [
        write('urge', 'What does it want you to do?', { eg: 'Cancel the birthday and switch off my phone.' }),
        write('later', 'How would you feel about that tomorrow?', { eg: 'Relieved for an hour. Then more alone.' }),
      ],
      [
        write('opposite', 'What would be the opposite?', { tip: 'With your face and body as well. Head up, voice normal.', eg: 'Go, stay for an hour, and look at people.' }),
        when('when', 'When will you do it?'),
      ],
    ],
    go: {
      title: 'The opposite, all the way',
      rows: [
        { label: 'The feeling wants', from: 'urge' },
        { label: 'You will', from: 'opposite' },
        { label: 'Not halfway', text: 'If you go but look at the floor all evening, the shame has come along. Do it as if you had a right to be there.' },
      ],
      askAfter: 120,
    },
    after: [[
      one('was', 'What happened to the feeling?', ['It got smaller', 'It stayed, and I did it anyway', 'It got bigger', 'I did not do it'], { eg: 'It got smaller' }),
      write('noticed', 'What did you notice?', { optional: true, eg: 'The first ten minutes were awful. Then somebody asked me about the cake.' }),
    ]],
    found: {
      title: 'The opposite',
      rows: [
        { label: 'What you did', from: 'opposite' },
        { label: 'What happened to the feeling', from: 'was' },
        { label: 'What you noticed', from: 'noticed' },
      ],
      next: {
        by: 'was',
        texts: [
          'Remember how long it took. The next time you will know how long you have to hold out.',
          'That is the real skill. You decide, and not the feeling. Do it again soon.',
          'Perhaps the feeling was telling you something true. Ask yourself, “Does it fit the facts?” If it does, look for a solution instead.',
          'Make it smaller: ten minutes, one message, one step outside the door.',
        ],
      },
    },
  },
  {
    id: 'values-compass',
    toolType: 'values_compass',
    why: 'You can tick off a goal. A value is a direction, like north. You never arrive, but you always know which way to go, even on a bad day.',
    scene: 'Dan’s mother has had an operation. His friend Jakob meant to ask about it, and then forgot, because he was tired and looking at his phone.',
    basis: 'Acceptance and commitment therapy (ACT)',
    ask: [
      [one('area', 'Where does it feel most off at the moment?', ['Family', 'Partner', 'Friends', 'Work', 'Health', 'Fun', 'Community or faith'], { own: true, eg: 'Friends' })],
      [
        write('person', 'What kind of person would you like to be there?', { tip: 'How, and not what: patient, honest, curious.', eg: 'Someone who asks, and remembers the answer.' }),
        write('away', 'What takes you away from it?', { eg: 'I am tired, and I look at my phone instead.' }),
      ],
      [write('step', 'What would that person do this week?', { hint: 'So small that you can do it even when you are tired.', eg: 'Ask Dan how his mother’s operation went.' })],
    ],
    go: {
      title: 'One step in that direction',
      rows: [
        { label: 'Who you want to be', from: 'person' },
        { label: 'What takes you away from it', from: 'away' },
        { label: 'This week', from: 'step' },
      ],
      askInDays: 5,
    },
    after: [[
      one('was', 'Did you do it?', ['Yes', 'Something like it', 'No'], { eg: 'Yes' }),
      write('noticed', 'What was it like to be that person?', { optional: true, eg: 'He was surprised that I still knew about it. So was I.' }),
    ]],
    found: {
      title: 'Your direction',
      rows: [
        { label: 'Who you want to be', from: 'person' },
        { label: 'Did you do it?', from: 'was' },
        { label: 'What it was like', from: 'noticed' },
      ],
      next: {
        by: 'was',
        texts: [
          'Do the same again next week, or something else that the same person would do.',
          'That counts. It is about the direction, and not about the plan.',
          'Was it too big, or is it not really your value, but somebody else’s? Both are worth knowing.',
        ],
      },
    },
  },
  {
    id: 'one-small-win',
    toolType: 'one_small_win',
    why: 'When everything is too much, a plan does not help. Something finished does. It does not matter what. It only matters that it has an end.',
    scene: 'Steffi’s flat is a mess, and her list gets longer every day. She has sat on the sofa for an hour and does not know where to begin.',
    basis: 'Behavioural activation',
    ask: [
      [write('all', 'What is on your mind that needs doing?', { hint: 'Just get it out. In any order.', eg: 'Washing. Reply to Mum. Tax. The lamp. Buy bread.' })],
      [write('one', 'Which of these could be finished in five minutes?', { tip: 'Finished, and not started.', eg: 'Reply to Mum.' })],
    ],
    go: {
      title: 'Only this one thing',
      rows: [
        { label: 'Now', from: 'one' },
        { label: 'The rest', text: 'It is written down. It will not run away.' },
      ],
      askInDays: 1,
    },
    after: [[
      one('was', 'Did you do it?', ['Yes', 'Something else', 'No'], { eg: 'Yes' }),
      write('noticed', 'What came after it?', { optional: true, eg: 'I had my shoes on anyway, so I got the bread.' }),
    ]],
    found: {
      title: 'Something finished',
      rows: [
        { label: 'The one thing', from: 'one' },
        { label: 'Did you do it?', from: 'was' },
        { label: 'What came after it', from: 'noticed' },
      ],
      next: {
        by: 'was',
        texts: [
          'Stay with it for a moment before you go on. Something is done that was not done yesterday.',
          'That is fine as well. Something was finished.',
          'Then today was not the day for it. If it is like this on most days, tell somebody, and a doctor too.',
        ],
      },
    },
  },
  {
    id: 'three-good-things',
    toolType: 'three_good_things',
    why: 'Your mind keeps what goes wrong and lets go of what goes well. In the evening you can even it out a little. It is the “why” that makes the difference, because it shows you what you can do again.',
    scene: 'Emil has had a long, grey day, and his head is full of what went wrong. Before he goes to sleep, he looks for three things that were good.',
    careful: 'You do not have to talk yourself into anything. If today was terrible, write one thing that was a little less so.',
    basis: 'Positive psychology',
    ask: [
      [
        write('first', 'What was good today?', { hint: 'Small things count double.', eg: 'The bus driver waited for me.' }),
        write('second', 'What else?', { optional: true, eg: 'Soup.' }),
      ],
      [
        write('third', 'And one more thing?', { optional: true, eg: 'Ida laughed so much that she got hiccups.' }),
        write('why', 'Choose one. Why did it happen?', { tip: 'What part did you have in it?', eg: 'I put the phone away, and then we were silly.' }),
      ],
    ],
    found: {
      title: 'What was good today',
      rows: [
        { label: 'One', from: 'first' },
        { label: 'Two', from: 'second' },
        { label: 'Three', from: 'third' },
        { label: 'Why it happened', from: 'why' },
      ],
      next: { texts: ['Do it every evening for a week. After that, once or twice a week is enough, so that it stays fresh.'] },
    },
  },
  {
    id: 'joy-menu',
    toolType: 'joy_menu',
    why: 'When you are low, you cannot think of anything that does you good. So write the menu now. Later you only have to choose.',
    scene: 'Paula is feeling all right today. She knows that on bad days she cannot think of anything nice, so she writes a list now.',
    basis: 'Behavioural activation',
    ask: [
      [write('quick', 'What lifts you in five minutes?', { hint: 'Two or three things.', eg: 'That one song. Standing on the balcony. Smelling coffee.' })],
      [
        write('long', 'What does you good if you have an hour?', { eg: 'Swimming. Cooking with the radio on. Going to see my sister.' }),
        write('company', 'Who can you do it with, or for?', { optional: true, eg: 'Ben, always. The neighbour’s dog.' }),
      ],
      [write('today', 'What will you take from it today?', { eg: 'The song, twice.' })],
    ],
    found: {
      title: 'Your menu',
      rows: [
        { label: 'Five minutes', from: 'quick' },
        { label: 'An hour', from: 'long' },
        { label: 'With', from: 'company' },
        { label: 'Today', from: 'today' },
      ],
      next: { texts: ['Take a photo of it, or stick it on the fridge. On a grey day, choose from it without asking yourself if you feel like it. That often comes afterwards.'] },
    },
  },
];
