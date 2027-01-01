import { many, one, when, write, type RealExercise } from './types';

/** Life changes and later life. */
export const CHANGE_EXERCISES: RealExercise[] = [
  {
    id: 'change-loss-and-gain',
    toolType: 'lib_change_loss_and_gain',
    why: 'Even a change that you wanted takes something away. If you only talk about the good side, the sad one sits in a corner and waits. Give both a chair.',
    scene: 'Birte’s youngest child has moved out. She is proud of him, and the flat is so quiet in the afternoon that she turns on the radio.',
    basis: 'Work on life transitions',
    ask: [
      [write('change', 'What is changing?', { eg: 'My youngest has moved out.' })],
      [
        write('lost', 'What are you losing?', { hint: 'The small things too.', eg: 'The noise at half past three. Being needed without being asked.' }),
        write('gain', 'What is there now that was not there before?', { optional: true, eg: 'The bathroom. Tuesday evenings.' }),
      ],
      [
        write('keep', 'What will you take with you?', { eg: 'Pancakes on Sunday. By video, if need be.' }),
        write('mark', 'How will you mark the ending?', { eg: 'Paint the height marks on the door frame with clear varnish.' }),
      ],
    ],
    go: {
      title: 'Both may be there',
      rows: [
        { label: 'What is going', from: 'lost' },
        { label: 'What is coming', from: 'gain' },
        { label: 'What stays', from: 'keep' },
        { label: 'So that it has an ending', from: 'mark' },
      ],
      askInDays: 7,
    },
    after: [[
      one('was', 'How is it now?', ['A little lighter', 'Mixed', 'Harder than before'], { eg: 'Mixed' }),
      write('noticed', 'What surprised you?', { optional: true, eg: 'I danced in the kitchen on Tuesday. Then I cried a bit.' }),
    ]],
    found: {
      title: 'What goes and what comes',
      rows: [
        { label: 'What stays', from: 'keep' },
        { label: 'How it is now', from: 'was' },
        { label: 'What surprised you', from: 'noticed' },
      ],
      next: {
        by: 'was',
        texts: [
          'Good. Look at this page again in three months. What is coming usually grows.',
          'Mixed is the normal weather in a change. You do not have to decide on one of them.',
          'Tell someone about it this week. If you have been low for more than two weeks, talk to a doctor as well.',
        ],
      },
    },
  },
  {
    id: 'change-new-place',
    toolType: 'lib_change_new_place',
    why: 'Home comes about through repetition. The same bench, the same woman at the till. You cannot hurry it, but you can lay it out.',
    scene: 'Ahmed moved to a new city a month ago. Nobody there knows his name yet.',
    basis: 'Work on life transitions',
    ask: [
      [
        write('miss', 'What do you miss most?', { eg: 'That somebody knows my name at the baker’s.' }),
        write('place', 'Which place could become yours?', { eg: 'The café with the wobbly tables.' }),
      ],
      [
        write('again', 'When will you go there each week?', { tip: 'The same time and the same seat.', eg: 'Saturday at ten, by the window.' }),
        write('hello', 'Who will you say one sentence to?', { eg: 'The man with the newspaper.' }),
      ],
    ],
    go: {
      title: 'A place that knows you',
      rows: [
        { label: 'Your place', from: 'place' },
        { label: 'Every week', from: 'again' },
        { label: 'One sentence to', from: 'hello' },
        { label: 'Be patient', text: 'The first times you will feel like a guest. That is what they are for.' },
      ],
      askInDays: 8,
    },
    after: [[
      one('was', 'Were you there?', ['Yes, and I talked to someone', 'Yes', 'Not yet'], { eg: 'Yes' }),
      write('noticed', 'What do you know now that you did not know before?', { optional: true, eg: 'The table on the left does not wobble.' }),
    ]],
    found: {
      title: 'Your place',
      rows: [
        { label: 'Your place', from: 'place' },
        { label: 'Were you there?', from: 'was' },
        { label: 'What you know now', from: 'noticed' },
      ],
      next: {
        by: 'was',
        texts: [
          'Go again next week, and ask their name.',
          'Again next week. After the fourth time somebody usually nods.',
          'Is it too far or too much? Choose something nearer, such as a bench. If you hardly go out at all, tell someone about it.',
        ],
      },
    },
  },
  {
    id: 'change-retire-redundant',
    toolType: 'lib_change_retire_redundant',
    why: 'A job was not only money. It got you out of bed, gave you people, and an answer to “And what do you do?” When it ends, you have to find these things one by one.',
    scene: 'Klaus repaired machines for forty years, and retired in March. What he misses most is being asked for advice.',
    basis: 'Work on life transitions',
    ask: [
      [
        many('gave', 'What did work give you, apart from money?', ['A rhythm', 'People', 'Being needed', 'Being good at something', 'Going out of the house', 'A title'], { eg: 'Being needed' }),
        write('most', 'What do you miss most?', { eg: 'Somebody asking me how it is done.' }),
      ],
      [
        write('else', 'Where could you find a bit of that?', { eg: 'The repair café. They need someone for lamps.' }),
        write('week', 'Which two fixed points will your week have?', { eg: 'Wednesday repair café. Friday market with Lutz.' }),
      ],
    ],
    go: {
      title: 'Your new week',
      rows: [
        { label: 'What you miss', from: 'most' },
        { label: 'Where to find it', from: 'else' },
        { label: 'Your fixed points', from: 'week' },
      ],
      askInDays: 7,
    },
    after: [[
      one('was', 'How was the week?', ['It had a shape', 'Partly', 'It blurred'], { eg: 'Partly' }),
      write('noticed', 'What did you enjoy?', { optional: true, eg: 'A woman cried because her mother’s radio worked again.' }),
    ]],
    found: {
      title: 'Your new week',
      rows: [
        { label: 'Your fixed points', from: 'week' },
        { label: 'How it was', from: 'was' },
        { label: 'What you enjoyed', from: 'noticed' },
      ],
      next: {
        by: 'was',
        texts: [
          'Leave the rest empty for now. You do not have to fill everything.',
          'Keep the fixed point that worked, and look for one other for next week.',
          'Begin with getting up: the same time every day, and out once before noon. If you do not feel like anything any more, talk to a doctor.',
        ],
      },
    },
  },
  {
    id: 'change-uncertainty',
    toolType: 'lib_change_uncertainty',
    why: 'You do not know how it will turn out, and you cannot find out by thinking. But you can decide what you will do in any case, and what you will do if it goes one way or the other.',
    scene: 'Lina’s contract ends in June, and nobody can tell her if it will be renewed. She goes over it in her head every night.',
    basis: 'CBT for worry and uncertainty',
    ask: [
      [write('open', 'What do you not know yet?', { eg: 'Whether they will renew my contract.' })],
      [
        write('good', 'If it turns out well, what will you do first?', { eg: 'Book the dentist. Buy the shelf.' }),
        write('bad', 'And if it does not?', { hint: 'Just the first two steps.', eg: 'Ring the job centre. Ask Aunt Fay about the room.' }),
      ],
      [write('any', 'What will you do this week in any case?', { eg: 'Swim on Thursday. Update my CV, one hour.' })],
    ],
    go: {
      title: 'Until you know',
      rows: [
        { label: 'In any case', from: 'any' },
        { label: 'If it turns out well', from: 'good' },
        { label: 'If not', from: 'bad' },
        { label: 'When it starts turning in your head', text: 'Say, “There is a plan for that.” Then go back to what you were doing.' },
      ],
      askInDays: 6,
    },
    after: [[
      one('was', 'How was the waiting?', ['Easier', 'The same', 'I know now'], { eg: 'Easier' }),
      write('noticed', 'What helped?', { optional: true, eg: 'That the bad version had two steps, and not only a black hole.' }),
    ]],
    found: {
      title: 'Until you know',
      rows: [
        { label: 'What was open', from: 'open' },
        { label: 'How the waiting was', from: 'was' },
        { label: 'What helped', from: 'noticed' },
      ],
      next: {
        by: 'was',
        texts: [
          'Leave the plan lying there, and live around it.',
          'Give the worry a fixed quarter of an hour a day, and write in it. “Park the worry” helps with that.',
          'Then take your first step from this page. And notice that you got through not knowing.',
        ],
      },
    },
  },
  {
    id: 'later-purpose',
    toolType: 'lib_later_purpose',
    why: 'At some point nobody asks you for anything any more. But you know things that somebody else needs: how to bake a cake without a recipe, how to get over a divorce, how to be quiet with someone.',
    scene: 'Erika is seventy-three, and was a dressmaker. She has time, and the feeling that nobody needs what she can do.',
    basis: 'Work on meaning in later life',
    ask: [
      [
        write('know', 'What do people come to you for, or used to?', { eg: 'Sewing. And because I do not gossip.' }),
        write('care', 'What do you still get worked up about?', { hint: 'That often shows what matters.', eg: 'That children cannot swim any more.' }),
      ],
      [
        write('who', 'Who could use that?', { eg: 'The school down the road. The girl upstairs.' }),
        write('step', 'What is the first small step?', { eg: 'Ring the school on Monday, and ask if they need help with swimming.' }),
      ],
    ],
    go: {
      title: 'You are needed',
      rows: [
        { label: 'What you bring', from: 'know' },
        { label: 'What you care about', from: 'care' },
        { label: 'Who could use it', from: 'who' },
        { label: 'Your first step', from: 'step' },
      ],
      askInDays: 6,
    },
    after: [[
      one('was', 'What came of it?', ['Something is starting', 'I have asked', 'Nothing yet'], { eg: 'I have asked' }),
      write('noticed', 'How did it feel?', { optional: true, eg: 'She said, “You have no idea how much we need you.”' }),
    ]],
    found: {
      title: 'What you bring',
      rows: [
        { label: 'What you bring', from: 'know' },
        { label: 'What came of it', from: 'was' },
        { label: 'How it felt', from: 'noticed' },
      ],
      next: {
        by: 'was',
        texts: [
          'Begin with one fixed time a week. More is always possible.',
          'If you have not heard anything in a week, ask again. People forget, and they do not mean it.',
          'Was the step too big? Begin with one person: “I could show you that.” If nothing makes sense to you any more, talk to a doctor. Low mood is not a normal part of getting older.',
        ],
      },
    },
  },
  {
    id: 'later-ageing-feelings',
    toolType: 'lib_later_ageing_feelings',
    why: 'You are told that you are only as old as you feel. Some mornings that is no comfort. You may be furious about your knees, and also be glad that you no longer have to impress anybody.',
    scene: 'Günter is eighty, and plans his walks around the benches. He is angry about that, and glad that he no longer worries what people think.',
    careful: 'Being low for weeks is not part of getting older. Tell your doctor. It can be treated at any age.',
    basis: 'Acceptance and commitment therapy (ACT)',
    ask: [
      [
        write('hard', 'What is hard about getting older?', { eg: 'That I plan my route by the benches.' }),
        write('free', 'What are you glad to be rid of?', { eg: 'What the neighbours think.' }),
      ],
      [
        write('fear', 'What are you afraid of?', { optional: true, eg: 'Having to be washed by a stranger.' }),
        write('say', 'Who could you say that to?', { eg: 'Irma. She thinks the same, I am sure of it.' }),
      ],
      [write('still', 'What do you still want to do?', { hint: 'Not someday. This month.', eg: 'See the sea once more, with a chair.' })],
    ],
    go: {
      title: 'This month',
      rows: [
        { label: 'You want to', from: 'still' },
        { label: 'You will say it to', from: 'say' },
        { label: 'You are rid of', from: 'free' },
      ],
      askInDays: 10,
    },
    after: [[
      one('was', 'What came of it?', ['I did it', 'It is planned', 'I talked about it', 'Nothing yet'], { eg: 'It is planned' }),
      write('noticed', 'What was good?', { optional: true, eg: 'Irma is coming too. She is bringing two chairs.' }),
    ]],
    found: {
      title: 'What you still want',
      rows: [
        { label: 'You wanted to', from: 'still' },
        { label: 'What came of it', from: 'was' },
        { label: 'What was good', from: 'noticed' },
      ],
      next: {
        by: 'was',
        texts: [
          'Lovely. What comes next on the list?',
          'Good. Write down the date, and tell someone, so that it happens.',
          'That was perhaps the hardest part. Fears are smaller for two.',
          'Make it smaller, or ask somebody to drive you. People like being asked for things like that.',
        ],
      },
    },
  },
  {
    id: 'later-memory-worry',
    toolType: 'lib_later_memory_worry',
    why: 'You could not think of the name, and all at once you were cold. Not everything that you forget is dementia. Sleep, hearing, low mood, medicines or a lack of vitamins can also be behind it. You will only know if you have it looked at.',
    scene: 'On Tuesday Edith did not know the way home for a minute. Since then she has been frightened, and has not told anyone.',
    careful: 'If someone is suddenly confused, within hours or days, that is an emergency. The cause is often an infection, and it can be treated.',
    basis: 'NICE guideline on dementia',
    ask: [
      [
        write('what', 'What have you noticed?', { hint: 'Two or three examples, with the day.', eg: 'On Tuesday I forgot the way home from the dentist, for a minute.' }),
        many('also', 'Is there something else?', ['Bad sleep', 'New medicine', 'Poor hearing', 'Low mood', 'A lot of worry', 'Alcohol', 'Somebody close to me has noticed it'], { eg: 'Bad sleep' }),
      ],
      [
        write('who', 'Who will come to the doctor with you?', { eg: 'My son. He has noticed other things than I have.' }),
        when('when', 'When will you ring the surgery?'),
      ],
    ],
    go: {
      title: 'Have it looked at',
      rows: [
        { label: 'Your examples', from: 'what' },
        { label: 'Also there', from: 'also' },
        { label: 'Comes with you', from: 'who' },
        { label: 'You can say', text: '“I am worried about my memory. Could you test it, and check my medicines and my blood?”' },
      ],
      askAfter: 180,
    },
    after: [[
      one('was', 'Have you rung?', ['Yes, I have an appointment', 'I have been there', 'No'], { eg: 'Yes, I have an appointment' }),
      write('noticed', 'What did they say?', { optional: true, eg: 'The 14th. I am to bring all my tablets.' }),
    ]],
    found: {
      title: 'About your memory',
      rows: [
        { label: 'What you noticed', from: 'what' },
        { label: 'Have you rung?', from: 'was' },
        { label: 'What they said', from: 'noticed' },
      ],
      next: {
        by: 'was',
        texts: [
          'Good. Until then, write down briefly what you notice, and take your list of medicines and your glasses with you.',
          'If something is still unclear, ask. Whatever it is, now you are not alone with it any more.',
          'Being afraid of the answer is quite understandable. Ask somebody to ring for you today, sitting next to you.',
        ],
      },
    },
  },
  {
    id: 'later-life-stories',
    toolType: 'lib_later_life_stories',
    why: 'Nobody else knows what your grandmother’s kitchen smelled like. If you do not tell it, it will be gone. And while you are telling it, you often see how much of it you have managed.',
    scene: 'Irene has told her granddaughter Tilda many stories, but never the one about the wedding cake. Today she writes it down.',
    careful: 'If hard memories come that you cannot shake off, stop, and talk to someone about them.',
    basis: 'Life review',
    ask: [
      [one('which', 'Which one will you tell today?', ['A smell from childhood', 'How I met someone', 'The worst job', 'A decision', 'Something that went wrong and was funny', 'What I got through'], { own: true, eg: 'Something that went wrong and was funny' })],
      [
        write('story', 'What was it like?', { tip: 'Begin in the middle. Who was there, and what could you smell?', eg: 'The wedding cake was on the back seat, and so was the dog.' }),
        write('who', 'Who should have it?', { eg: 'Tilda, for when she gets married.' }),
      ],
    ],
    found: {
      title: 'Your story',
      rows: [
        { label: 'About', from: 'which' },
        { label: 'What it was like', from: 'story' },
        { label: 'For', from: 'who' },
      ],
      next: { texts: ['Read it to this person, or record it with your voice. Next week the next one. Ten of them are a book.'] },
    },
  },
  {
    id: 'later-life-stay-steady',
    toolType: 'lib_later_life_stay_steady',
    why: 'After a fall, or even without one, many people move less because they are afraid. That makes your legs weaker, and a fall more likely. You get out of this by small, safe movements.',
    scene: 'Since Hans slipped on the stairs, he hardly goes out. He would like to sit on the park bench with Greta again.',
    careful: 'If you have fallen, feel dizzy or black out, talk to a doctor first.',
    basis: 'NICE guidance on preventing falls',
    ask: [
      [write('fear', 'What have you stopped doing because you are afraid?', { eg: 'Going down to the cellar. Walking to the park.' })],
      [
        many('safe', 'What will you make safer at home?', ['Get rid of loose rugs', 'More light at night', 'A handrail', 'Proper shoes instead of slippers', 'Have my eyes tested', 'Have my tablets checked'], { eg: 'More light at night' }),
        write('move', 'What will you practise every day, holding on to something?', { eg: 'Stand up from the chair five times. By the kitchen worktop.' }),
      ],
      [write('back', 'What do you want to be able to do again?', { eg: 'To the park bench, with Greta.' })],
    ],
    go: {
      title: 'Steady on your feet',
      rows: [
        { label: 'Safer', from: 'safe' },
        { label: 'Every day', from: 'move' },
        { label: 'What for', from: 'back' },
        { label: 'Ask about it', text: 'In many places there are balance and strength groups. Your doctor or a physiotherapist knows about them.' },
      ],
      askInDays: 7,
    },
    after: [[
      one('was', 'How did it go?', ['Nearly every day', 'Sometimes', 'Not yet', 'I fell'], { eg: 'Sometimes' }),
      write('noticed', 'What is different?', { optional: true, eg: 'I get up without pushing myself off.' }),
    ]],
    found: {
      title: 'Steady on your feet',
      rows: [
        { label: 'What for', from: 'back' },
        { label: 'How it went', from: 'was' },
        { label: 'What is different', from: 'noticed' },
      ],
      next: {
        by: 'was',
        texts: [
          'Now go half of the way to where you want to go, with somebody.',
          'Tie it to something, such as waiting for the kettle.',
          'Start with one time today, holding on to the worktop. Or do it with somebody.',
          'Please tell your doctor, even if nothing hurts. If you hit your head or cannot get up properly, get help today.',
        ],
      },
    },
  },
];
