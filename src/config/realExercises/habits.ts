import { many, one, when, write, type RealExercise } from './types';

const STOP = 'If you drink a lot every day, or take tranquillisers or opioids, do not stop suddenly. That can be dangerous. Talk to a doctor first.';

/** Habits, urges, alcohol, gambling, screens. */
export const HABIT_EXERCISES: RealExercise[] = [
  {
    id: 'habit-pros-cons',
    toolType: 'lib_habit_pros_cons',
    why: 'Nobody does something for years for no reason. It gives you something. If you only make a list of what is bad about it, you leave out the half that keeps pulling you back.',
    scene: 'Marlon smokes weed every evening. His friend Lou hardly comes round any more, and he is not sure if he wants to stop.',
    careful: STOP,
    basis: 'Motivational interviewing',
    ask: [
      [
        write('habit', 'Which habit is it about?', { eg: 'Smoking weed in the evening.' }),
        write('gives', 'What does it give you?', { hint: 'Honestly.', eg: 'My head goes quiet. It is the only thing that belongs to me.' }),
      ],
      [
        write('takes', 'What does it take from you?', { eg: 'The mornings. And Lou does not come round any more.' }),
        write('else', 'What else could give you a bit of the good part?', { eg: 'A bath with the door locked. Running until I am too tired to think.' }),
      ],
      [one('want', 'Where are you at the moment?', ['I want to keep it as it is', 'I am not sure', 'I want less', 'I want to stop'], { eg: 'I am not sure' })],
    ],
    found: {
      title: 'Both sides',
      rows: [
        { label: 'What it gives you', from: 'gives' },
        { label: 'What it takes', from: 'takes' },
        { label: 'What else could give it', from: 'else' },
        { label: 'Where you are', from: 'want' },
      ],
      next: {
        by: 'want',
        texts: [
          'That is your decision. Look at this page again in a month, and see if both sides are still true.',
          'Not being sure is a good place to be honest. Just watch for a week when you do it, and what came before.',
          'Go on to “My cut-down plan”. Small and definite works better than big and at some point.',
          'Tell someone today. If it is alcohol, tablets or drugs, plan it with a doctor.',
        ],
      },
    },
  },
  {
    id: 'habit-trigger-chain',
    toolType: 'lib_habit_trigger_chain',
    why: 'It feels as if it just happens. But a chain of small links leads up to it, and most of them are harmless. If you take out one at the front, you do not have to fight at the end.',
    scene: 'Doris did not want to buy anything this month. On Tuesday night she ordered things for two hundred, and she does not know how it came to that.',
    basis: 'Relapse prevention (Marlatt)',
    ask: [
      [write('last', 'What did you do the last time, although you did not want to?', { eg: 'Ordered things online for two hundred.' })],
      [
        write('before', 'What happened just before it?', { eg: 'Lay in bed with my phone.' }),
        write('earlier', 'And before that, on that day?', { tip: 'Sleep, food, a row, being alone.', eg: 'Row with my sister. No supper.' }),
      ],
      [write('cut', 'Where is it easiest to cut the chain?', { hint: 'Rather early than late.', eg: 'Phone stays in the kitchen. Eat, even if I am cross.' })],
    ],
    go: {
      title: 'Cut it here',
      rows: [
        { label: 'It starts with', from: 'earlier' },
        { label: 'Then', from: 'before' },
        { label: 'You will cut it here', from: 'cut' },
      ],
      askInDays: 5,
    },
    after: [[
      one('was', 'Did it work?', ['Yes', 'Sometimes', 'No'], { eg: 'Sometimes' }),
      write('noticed', 'Which link was strongest?', { optional: true, eg: 'Not the phone. Being lonely.' }),
    ]],
    found: {
      title: 'Your chain',
      rows: [
        { label: 'It starts with', from: 'earlier' },
        { label: 'You cut it here', from: 'cut' },
        { label: 'Did it work?', from: 'was' },
        { label: 'The strongest link', from: 'noticed' },
      ],
      next: {
        by: 'was',
        texts: [
          'Leave it cut. Do not test whether you can manage without it by now.',
          'What was different when it did not work? Often it began even earlier in the day.',
          'Then cut it further forward, or take somebody with you. If you cannot do it alone, that is not a verdict on you. Get help.',
        ],
      },
    },
  },
  {
    id: 'habit-cut-down-plan',
    toolType: 'lib_habit_cut_down_plan',
    why: '“I will do less” has never helped anyone at half past nine in the evening. A plan needs a number, a place and something for your hands.',
    scene: 'Kathy and her husband share a bottle of wine every evening. She wants to drink only at weekends, and knows that cooking is the hard moment.',
    careful: STOP,
    basis: 'Brief support for cutting down',
    ask: [
      [
        write('now', 'How much is it in a normal week?', { hint: 'Honestly. Nobody else can see it unless you share it.', eg: 'Every evening, about a bottle of wine for the two of us.' }),
        write('goal', 'How much do you want it to be next week?', { eg: 'Only Friday and Saturday.' }),
      ],
      [
        write('risk', 'When will it be hardest?', { eg: 'When I cook.' }),
        write('instead', 'What will you do then?', { eg: 'Fizzy water in the good glass. Ring Nadia while I chop.' }),
      ],
      [write('who', 'Who will you tell?', { eg: 'Nadia.' })],
    ],
    go: {
      title: 'Your week',
      rows: [
        { label: 'Next week', from: 'goal' },
        { label: 'The hardest time', from: 'risk' },
        { label: 'What you will do then', from: 'instead' },
        { label: 'Who knows', from: 'who' },
      ],
      askInDays: 7,
    },
    after: [[
      one('was', 'How was the week?', ['As planned', 'Less than before', 'The same', 'More'], { eg: 'Less than before' }),
      write('noticed', 'What helped, and what did not?', { optional: true, eg: 'Cooking was all right. Tuesday was hard, after the call from school.' }),
    ]],
    found: {
      title: 'Your week',
      rows: [
        { label: 'Your plan', from: 'goal' },
        { label: 'How it was', from: 'was' },
        { label: 'What helped', from: 'noticed' },
      ],
      next: {
        by: 'was',
        texts: [
          'The same again next week. Do not cut further yet. Let it become normal first.',
          'That is a change. Take your hardest moment, and plan only that one more exactly.',
          'Then the goal was too big, or the habit is doing a bigger job. Halve the goal, and talk to somebody about it.',
          'Do not be ashamed of it. It is information. Talk to a doctor or an addiction service this week.',
        ],
      },
    },
  },
  {
    id: 'habit-lapse-learn',
    toolType: 'lib_habit_lapse_learn',
    why: 'One slip is one slip. It becomes a relapse through the sentence that comes after it: “Now it does not matter any more.” It matters. Especially now.',
    scene: 'Uwe had not drunk for four months. Yesterday, after a football match, he had two beers.',
    careful: 'If you have used drugs again after a break, your body tolerates much less than before. There is a risk of overdose. Do not be alone, and get help now if you feel unwell.',
    basis: 'Relapse prevention (Marlatt)',
    ask: [
      [
        write('what', 'What happened?', { hint: 'As a report, and not as a judgement.', eg: 'Two beers after the match.' }),
        write('told', 'What did you tell yourself afterwards?', { eg: 'That I threw away four months.' }),
      ],
      [
        write('true', 'What is also true?', { eg: 'Four months are four months. It was one evening.' }),
        write('next', 'What will you do in the next 24 hours?', { eg: 'Ring Joe. Go to the group tomorrow. Take the rest to the bottle bank.' }),
      ],
    ],
    go: {
      title: 'The next day counts',
      rows: [
        { label: 'What is also true', from: 'true' },
        { label: 'In the next 24 hours', from: 'next' },
        { label: 'Tell someone', text: 'Do it today. A slip that somebody knows about rarely grows any further.' },
      ],
      askInDays: 1,
    },
    after: [[
      one('was', 'How has it been since?', ['I am back on track', 'It happened again', 'I do not know'], { eg: 'I am back on track' }),
      write('noticed', 'What will you do differently next time?', { optional: true, eg: 'After a match I go home with Joe, and not to the pub.' }),
    ]],
    found: {
      title: 'What you learned',
      rows: [
        { label: 'What happened', from: 'what' },
        { label: 'How it has been', from: 'was' },
        { label: 'Next time', from: 'noticed' },
      ],
      next: {
        by: 'was',
        texts: [
          'Now you know one more place where it is slippery. Add it to your plan.',
          'Then you need more support, and not more strictness. Ring your group, your doctor or an addiction service today.',
          'Tell somebody exactly that. You do not have to know before you ring.',
        ],
      },
    },
  },
  {
    id: 'urge-ten-minutes',
    toolType: 'lib_urge_ten_minutes',
    why: 'You do not have to say “never again”. Only “not for ten minutes”. An urge rises, stays at the top for a while, and gets flatter. You just have to be somewhere else in the meantime.',
    scene: 'Chris has not gambled for three weeks. This evening the urge is back, and his phone is right next to him.',
    careful: 'If the urge is to hurt yourself, do not stay alone with it. Use Get help now.',
    basis: 'Urge surfing, from relapse prevention',
    ask: [
      [one('urge', 'What is pulling at you?', ['Drinking', 'Smoking or vaping', 'Drugs', 'Gambling', 'Shopping', 'My phone', 'Food'], { own: true, eg: 'Gambling' })],
      [write('away', 'What will you do for ten minutes?', { tip: 'With your hands, and in another room.', eg: 'Walk to the postbox and back, without my phone.' })],
    ],
    go: {
      title: 'Ten minutes, from now',
      rows: [
        { label: 'You will', from: 'away' },
        { label: 'If it comes over you', text: 'Say, “This is the top of the wave.” Breathe out for a long time. You do not have to like it.' },
        { label: 'Afterwards', text: 'Decide again. Often you need another ten minutes. That is quite all right.' },
      ],
      askInDays: 1,
    },
    after: [[
      one('was', 'What happened to the urge?', ['It went away', 'It got weaker', 'I gave in'], { eg: 'It got weaker' }),
      write('noticed', 'What did you notice?', { optional: true, eg: 'It was worst at the traffic lights. After that I was mostly cold.' }),
    ]],
    found: {
      title: 'Ten minutes',
      rows: [
        { label: 'What pulled at you', from: 'urge' },
        { label: 'What happened to it', from: 'was' },
        { label: 'What you noticed', from: 'noticed' },
      ],
      next: {
        by: 'was',
        texts: [
          'Remember that. The next urge will also tell you that it will never end.',
          'Each time you let it pass, it learns that it does not always get what it wants.',
          'Then it was a strong one. How many minutes did you manage? Next time add one, and ring somebody. If you often cannot resist, get help with it.',
        ],
      },
    },
  },
  {
    id: 'drinking-check',
    toolType: 'drinking_check',
    why: 'Hardly anybody knows how much they really drink. You do not need to give yourself a name for it. Just look at it honestly once, and see if you like it.',
    scene: 'Andrea has wondered for a while if she drinks too much. She does not want a label. She only wants to know how much it is.',
    careful: 'If you shake, sweat or feel sick without alcohol, do not stop suddenly. That can be life-threatening. See a doctor today.',
    basis: 'Brief alcohol support',
    ask: [
      [write('week', 'What did you drink in the last seven days?', { hint: 'Go through it day by day.', eg: 'Mon nothing. Tue two beers. Wed wine, half a bottle...' })],
      [
        many('for', 'What was it for?', ['Taste', 'To come down', 'To sleep', 'To be brave', 'Against loneliness', 'So as not to feel something', 'Everyone did'], { eg: 'To come down' }),
        write('after', 'What came afterwards?', { eg: 'Awake at three. A row that I only half remember.' }),
      ],
      [one('want', 'What do you want now?', ['Leave it as it is', 'Drink less', 'Have a break', 'Talk to someone'], { eg: 'Have a break' })],
    ],
    found: {
      title: 'Your week, honestly',
      rows: [
        { label: 'What you drank', from: 'week' },
        { label: 'What it was for', from: 'for' },
        { label: 'What came afterwards', from: 'after' },
        { label: 'What you want', from: 'want' },
      ],
      next: {
        by: 'want',
        texts: [
          'All right. If you drink in order to sleep or not to feel something, look at this page again in a few weeks.',
          'Decide on drink-free days, and write them down. “My cut-down plan” helps you with it.',
          'A break of a few weeks shows you a lot. If you drink a lot every day, talk to a doctor before you stop.',
          'Your doctor or an alcohol service will not lecture you. You can take this page with you.',
        ],
      },
    },
  },
  {
    id: 'relapse-plan',
    toolType: 'relapse_plan',
    why: 'You make a fire plan before it burns. This is the same. Write it on a good day, for a bad one, and give it to somebody.',
    scene: 'Jürgen has not taken drugs for a year. He is well today, so he writes down what should happen if that changes.',
    careful: 'After a break your body tolerates much less. If you use again, there is a risk of overdose. Do not be alone, and get help at once.',
    basis: 'Relapse prevention (Marlatt)',
    ask: [
      [write('risk', 'When does it get dangerous for you?', { eg: 'Payday. Weddings. When I think that I am over it.' })],
      [
        write('sign', 'What do others notice before you do?', { eg: 'I no longer go to the group, and I say that I am tired.' }),
        write('do', 'What will you do then, first of all?', { eg: 'Give my bank card to Ola.' }),
      ],
      [
        write('who', 'Who will you ring, even at night?', { eg: 'Ola. Then the helpline.' }),
        write('why', 'What do you want to stay well for?', { eg: 'Saturdays with my daughter.' }),
      ],
    ],
    go: {
      title: 'Your plan',
      rows: [
        { label: 'It gets dangerous', from: 'risk' },
        { label: 'First of all', from: 'do' },
        { label: 'You will ring', from: 'who' },
        { label: 'What for', from: 'why' },
      ],
      askInDays: 7,
    },
    after: [[
      one('was', 'Does somebody else have your plan?', ['Yes', 'Not yet'], { eg: 'Yes' }),
      write('noticed', 'What would you add?', { optional: true, eg: 'New Year. I had forgotten New Year.' }),
    ]],
    found: {
      title: 'Your plan',
      rows: [
        { label: 'It gets dangerous', from: 'risk' },
        { label: 'Others notice', from: 'sign' },
        { label: 'First of all', from: 'do' },
        { label: 'You would add', from: 'noticed' },
      ],
      next: {
        by: 'was',
        texts: [
          'Good. Look at it again on the first of every month, and change what is no longer true.',
          'Send it to one person today. A plan that only you know about can easily be forgotten by you.',
        ],
      },
    },
  },
  {
    id: 'gambling-barriers',
    toolType: 'gambling_barriers',
    why: 'You cannot win against an urge and a phone at the same time, at two in the morning. So put things in the way while you are thinking clearly. Each obstacle gives you a few minutes, and that is often enough.',
    scene: 'Deniz loses money on betting sites at night. During the day he is sure that he will stop, and at two in the morning he is not.',
    careful: 'Debts and shame can lead to very dark thoughts. If you are thinking about ending your life, get help now. Debts can be solved.',
    basis: 'Support for gambling harm',
    ask: [
      [many('block', 'What will you put in the way?', ['Block gambling at my bank', 'Exclude myself from the sites', 'Blocking software on my phone', 'Delete the apps', 'Somebody else looks after my money', 'Only cash'], { eg: 'Block gambling at my bank' })],
      [
        write('first', 'Which of these will you do today?', { eg: 'The bank. It is in the app.' }),
        write('who', 'Who should know?', { eg: 'My wife. I will show her the account.' }),
      ],
      [write('time', 'What will you do with the time?', { hint: 'The evening is suddenly long.', eg: 'Five-a-side on Tuesday. On Saturday not look at the scores.' })],
    ],
    go: {
      title: 'Obstacles',
      rows: [
        { label: 'Today', from: 'first' },
        { label: 'After that', from: 'block' },
        { label: 'Who should know', from: 'who' },
        { label: 'With the time', from: 'time' },
      ],
      askInDays: 2,
    },
    after: [[
      one('was', 'What is in place?', ['Most of it', 'One thing', 'Nothing yet', 'I found a way round it'], { eg: 'One thing' }),
      write('noticed', 'How is it?', { optional: true, eg: 'I tried it once. “Declined.” I was angry, and then relieved.' }),
    ]],
    found: {
      title: 'Your obstacles',
      rows: [
        { label: 'You chose', from: 'block' },
        { label: 'What is in place', from: 'was' },
        { label: 'How it is', from: 'noticed' },
      ],
      next: {
        by: 'was',
        texts: [
          'Now ring a gambling helpline as well. Obstacles hold you back, and talking changes something.',
          'Do the next one tomorrow. They only work well together.',
          'Do it with somebody beside you, now, on the phone if necessary. It takes ten minutes.',
          'That is what the illness does. Close this way too, and tell somebody. Treatment for gambling works.',
        ],
      },
    },
  },
  {
    id: 'screen-reset',
    toolType: 'screen_reset',
    why: 'You only wanted to check the time. Whole teams work on you staying longer. So you do not need more discipline. You need a phone that is a bit more boring.',
    scene: 'Annika picks up her phone in bed to check the time. An hour later she is still watching videos.',
    basis: 'Research on limiting social media',
    ask: [
      [
        write('app', 'Which app takes most of your time?', { eg: 'Short videos.' }),
        write('for', 'What are you really looking for there?', { eg: 'I do not want to think any more after work.' }),
      ],
      [
        many('change', 'What will you change today?', ['Take it off the first screen', 'Turn off notifications', 'Set a time limit', 'Sign out every time', 'Charge my phone outside the bedroom', 'Grey screen'], { eg: 'Charge my phone outside the bedroom' }),
        write('instead', 'What will be there instead?', { eg: 'The book, on the pillow. An alarm clock.' }),
      ],
    ],
    go: {
      title: 'A bit more boring',
      rows: [
        { label: 'You will change', from: 'change' },
        { label: 'Instead', from: 'instead' },
        { label: 'What you are looking for', from: 'for' },
      ],
      askInDays: 4,
    },
    after: [[
      one('was', 'What has it been like?', ['Good', 'I kept reaching for it', 'I have changed it back'], { eg: 'I kept reaching for it' }),
      write('noticed', 'What did you do with the time?', { optional: true, eg: 'Read eleven pages. Heard the neighbour play the piano.' }),
    ]],
    found: {
      title: 'Your phone',
      rows: [
        { label: 'What you changed', from: 'change' },
        { label: 'What it was like', from: 'was' },
        { label: 'What you did with the time', from: 'noticed' },
      ],
      next: {
        by: 'was',
        texts: [
          'Leave it like this, and add one thing next week.',
          'That is just your hand. It takes a week or two until it has learned it.',
          'Take only the easiest change, and leave the rest. If you scroll so as not to feel something, tell somebody what it is.',
        ],
      },
    },
  },
  {
    id: 'loved-one-uses',
    toolType: 'loved_one_uses',
    why: 'You have begged, shouted, hidden bottles and paid the rent. You did not cause it, and you cannot cure it. But what you do does make a difference, and so does what you stop doing.',
    scene: 'Margit’s son drinks from midday. She has rung his boss so often to say that he is ill that she has stopped counting.',
    careful: 'If this person hits or threatens you, your safety comes first. If someone cannot be woken or is breathing strangely, call emergency services at once.',
    basis: 'Support for families (CRAFT)',
    ask: [
      [write('see', 'What is happening?', { eg: 'My son drinks from midday. I ring his boss and say that he has flu.' })],
      [
        write('stop', 'What will you no longer take off their hands?', { eg: 'Ringing his boss.' }),
        write('say', 'What will you say, in a sober moment?', { tip: 'Begin with “I”. Short, and without a threat.', eg: 'I love you. I am not going to lie for you any more. I will come to the doctor with you.' }),
      ],
      [write('me', 'What will you do for yourself?', { eg: 'The group for families, on Wednesday.' })],
    ],
    go: {
      title: 'What you can do',
      rows: [
        { label: 'You will say', from: 'say' },
        { label: 'No longer', from: 'stop' },
        { label: 'For yourself', from: 'me' },
        { label: 'When it goes well', text: 'Be there when they are sober. Go for a walk, eat together. Not only when there is a crisis.' },
      ],
      askInDays: 6,
    },
    after: [[
      one('was', 'How has it been?', ['We talked', 'There was a row', 'I looked after myself', 'I have not dared to yet'], { eg: 'I looked after myself' }),
      write('noticed', 'What did you notice?', { optional: true, eg: 'There were nine others in the room, with the same son.' }),
    ]],
    found: {
      title: 'What you did',
      rows: [
        { label: 'No longer', from: 'stop' },
        { label: 'How it was', from: 'was' },
        { label: 'What you noticed', from: 'noticed' },
      ],
      next: {
        by: 'was',
        texts: [
          'Good. Have the number of an addiction service ready, for the moment when they say yes. It is often short.',
          'That happens. Leave the subject alone for a few days, and stay with what you have said.',
          'Keep that up, whatever they do. You are allowed to be well even if they are not.',
          'Then go to the group first, or ring a helpline for families. Practise the sentence there.',
        ],
      },
    },
  },
];
