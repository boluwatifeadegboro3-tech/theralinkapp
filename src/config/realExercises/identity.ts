import { many, one, when, write, type RealExercise } from './types';

const SAFE = 'If you could be hurt, thrown out or sent away because of it, your safety comes first. Get advice from a specialist service before you tell anyone.';

/** Who you are, culture, faith and moving country. */
export const IDENTITY_EXERCISES: RealExercise[] = [
  {
    id: 'identity-parts',
    toolType: 'lib_identity_parts',
    why: 'You are never only one thing. Daughter, engineer, Muslim, left-handed, the one with the bad jokes. In some rooms you are only allowed to bring one part along. It helps to know which ones are waiting outside.',
    scene: 'Efua is a nurse, a big sister and a member of her church. She is also bi, and only very few people know that.',
    basis: 'Identity work in therapy',
    ask: [
      [write('parts', 'Which parts belong to you?', { hint: 'Origin, family, faith, body, love, work, quirks. As they come.', eg: 'Ghanaian, nurse, big sister, bi, terrible singer.' })],
      [
        write('proud', 'Which one do you like showing?', { eg: 'Big sister.' }),
        write('hidden', 'Which one do you leave outside, and where?', { eg: 'Bi. At home and at church.' }),
      ],
      [write('room', 'Where could this part come in for once?', { hint: 'Only where it is safe.', eg: 'With Abena. On Sunday, on our walk.' })],
    ],
    go: {
      title: 'Let this part in',
      rows: [
        { label: 'What belongs to you', from: 'parts' },
        { label: 'What is waiting outside', from: 'hidden' },
        { label: 'Where it could come in', from: 'room' },
      ],
      askInDays: 7,
    },
    after: [[
      one('was', 'Did it have some room?', ['Yes', 'A little', 'It was not the time', 'It did not go well'], { eg: 'A little' }),
      write('noticed', 'What was it like?', { optional: true, eg: 'I said “she” and not “the person”. Abena just carried on walking.' }),
    ]],
    found: {
      title: 'All of you',
      rows: [
        { label: 'What belongs to you', from: 'parts' },
        { label: 'Did it have some room?', from: 'was' },
        { label: 'What it was like', from: 'noticed' },
      ],
      next: {
        by: 'was',
        texts: [
          'Remember who was there. You will need these people.',
          'A little is how it begins. Do the same again before you go any further.',
          'You decide when. A part does not disappear because it waits.',
          'I am sorry. That says something about the room, and nothing about this part. Tell someone who is on your side.',
        ],
      },
    },
  },
  {
    id: 'identity-reflection',
    toolType: 'identity_reflection',
    why: 'You do not have to have finished finding out who you are. You may try on words and names, and also put them back. This page is only for you.',
    scene: 'At school everyone uses the name Jules was given at birth. Only their friend Kit knows that another name might fit better.',
    careful: 'If you do not want to live because of who you are, or how others treat you, get help now. You are not the problem.',
    basis: 'Affirming support around identity',
    ask: [
      [write('wonder', 'What are you wondering about?', { eg: 'Whether “she” is right for me.' })],
      [
        write('right', 'When does something feel right?', { eg: 'When Kit calls me by the other name.' }),
        write('wrong', 'And when does it not?', { eg: 'At school, in the line for the changing room.' }),
      ],
      [write('try', 'What could you try out, just for yourself?', { tip: 'A name in a game, a haircut, a book, a forum.', eg: 'Ask Kit to use the name for a week.' })],
    ],
    go: {
      title: 'Try it out',
      rows: [
        { label: 'What you wonder about', from: 'wonder' },
        { label: 'It feels right', from: 'right' },
        { label: 'You will try', from: 'try' },
        { label: 'No hurry', text: 'You do not have to decide anything, and you owe nobody an answer.' },
      ],
      askInDays: 7,
    },
    after: [[
      one('was', 'How did it feel?', ['Right', 'I am not sure', 'Not right', 'I have not tried yet'], { eg: 'Right' }),
      write('noticed', 'What did you notice?', { optional: true, eg: 'I turned round straight away when Kit called.' }),
    ]],
    found: {
      title: 'What you found out',
      rows: [
        { label: 'What you tried', from: 'try' },
        { label: 'How it felt', from: 'was' },
        { label: 'What you noticed', from: 'noticed' },
      ],
      next: {
        by: 'was',
        texts: [
          'Then a bit more of it. There are groups for people with the same questions, also online.',
          'Not being sure is an honest answer. Try it for longer, or try something else.',
          'That is also something you know now. You may put a word back.',
          'It is waiting for you. Begin with something nobody notices.',
        ],
      },
    },
  },
  {
    id: 'identity-not-fitting',
    toolType: 'lib_identity_not_fitting',
    why: 'Always being the odd one out makes you tired. But often it is not you. You are standing in the wrong room. There are others who are looking for exactly the kind of oddness you have.',
    scene: 'Timo plays football, and his team talks about cars. He writes poems, and has never told them.',
    basis: 'Research on belonging',
    ask: [
      [
        write('where', 'Where do you feel out of place?', { eg: 'In my football team. They only talk about cars.' }),
        write('hide', 'What do you hide there?', { eg: 'That I write poems.' }),
      ],
      [
        write('free', 'Where, or with whom, did you once not have to think about yourself?', { eg: 'The summer camp with the theatre people.' }),
        write('find', 'Where could such people be?', { tip: 'Look for the thing, and not for friends.', eg: 'The open stage in the café, every first Thursday.' }),
      ],
    ],
    go: {
      title: 'A different room',
      rows: [
        { label: 'What you hide', from: 'hide' },
        { label: 'Where it was easy', from: 'free' },
        { label: 'You could go to', from: 'find' },
      ],
      askInDays: 10,
    },
    after: [[
      one('was', 'What came of it?', ['I went there', 'I have looked', 'Not yet'], { eg: 'I went there' }),
      write('noticed', 'What was it like?', { optional: true, eg: 'I sat at the back. Someone read a poem about a gearbox.' }),
    ]],
    found: {
      title: 'A different room',
      rows: [
        { label: 'What you hide', from: 'hide' },
        { label: 'What came of it', from: 'was' },
        { label: 'What it was like', from: 'noticed' },
      ],
      next: {
        by: 'was',
        texts: [
          'Go three times before you decide. The first time everybody feels out of place.',
          'Choose one, and write the date in your diary.',
          'Would it be easier online first, or with somebody? Both count.',
        ],
      },
    },
  },
  {
    id: 'identity-family-acceptance',
    toolType: 'lib_identity_family_acceptance',
    why: 'You can love them, and they can hurt you, both on the same Sunday. You cannot make them understand. But you can decide how long you stay, and who catches you afterwards.',
    scene: 'Felix has been married to his husband for three years. At Sunday coffee, his parents still call him “your friend”.',
    careful: SAFE,
    basis: 'Family acceptance and affirming support',
    ask: [
      [write('hurt', 'What do they do or say that hurts?', { eg: 'They say “your friend” about my husband.' })],
      [
        write('want', 'What do you need from them at the least?', { eg: 'That they say his name.' }),
        write('limit', 'What will you do if it does not happen?', { eg: 'We go home after the coffee.' }),
      ],
      [write('own', 'Who will be there for you afterwards?', { eg: 'Rafa and Jules. Pizza, eight o’clock.' })],
    ],
    go: {
      title: 'Your plan for the next time',
      rows: [
        { label: 'You can say', text: '“I love you. This hurts me. I need you to...”' },
        { label: 'The least you need', from: 'want' },
        { label: 'Otherwise', from: 'limit' },
        { label: 'Afterwards', from: 'own' },
      ],
      askInDays: 10,
    },
    after: [[
      one('was', 'How was it?', ['Better than I thought', 'The same as ever', 'Bad', 'I have not seen them'], { eg: 'The same as ever' }),
      write('noticed', 'What did you do?', { optional: true, eg: 'We left. My mother stood at the window for a long time.' }),
    ]],
    found: {
      title: 'With your family',
      rows: [
        { label: 'What you needed', from: 'want' },
        { label: 'How it was', from: 'was' },
        { label: 'What you did', from: 'noticed' },
      ],
      next: {
        by: 'was',
        texts: [
          'Tell them so. “It meant a lot to me that you...” People learn from that as well.',
          'You kept to what you need. That is the part that belongs to you. For some families it takes years, and others never get there.',
          'You do not have to go again soon. Talk to somebody who knows about this. There are helplines for exactly it.',
          'That is all right. Distance can be a decision.',
        ],
      },
    },
  },
  {
    id: 'identity-values-map',
    toolType: 'lib_identity_values_map',
    why: 'Some of what you call “your opinion” belongs to your father, your school or a stranger on the internet. That is not bad. But it is good to know which of it is yours.',
    scene: 'Katharina never talks about money, not even with her husband. She asks herself where that rule comes from.',
    basis: 'Values clarification, from ACT',
    ask: [
      [write('rule', 'Name a rule that you live by.', { eg: 'You do not talk about money.' })],
      [
        write('from', 'Who did you get it from?', { eg: 'Grandpa. He had lost everything once.' }),
        one('fits', 'Does it still fit you?', ['Yes, it is mine', 'Partly', 'No, it is theirs'], { eg: 'Partly' }),
      ],
      [write('own', 'How would you say it in your own words?', { eg: 'I talk about money with people I trust, before it gets difficult.' })],
    ],
    found: {
      title: 'What you stand for',
      rows: [
        { label: 'The old rule', from: 'rule' },
        { label: 'It came from', from: 'from' },
        { label: 'Does it fit?', from: 'fits' },
        { label: 'In your words', from: 'own' },
      ],
      next: {
        by: 'fits',
        texts: [
          'Good. Now you have chosen it, and not only inherited it. Look at the next one.',
          'Live by your own wording for a week, and see how it sits.',
          'You may give it back, in your head and with respect. What will you do differently this week?',
        ],
      },
    },
  },
  {
    id: 'coming-out-plan',
    toolType: 'coming_out_plan',
    why: 'You do not owe it to anybody. And if you want to, you may decide who, when and how much. Begin with the person who is most likely to put the kettle on.',
    scene: 'Noah knows that he is gay, and would like to tell somebody. He begins with the person he trusts most, his aunt Dee.',
    careful: SAFE,
    basis: 'Affirming support for LGBTQ+ people',
    ask: [
      [one('safe', 'What could happen if it goes badly?', ['An awkward silence', 'A row', 'I could lose money or my home', 'I could be in danger'], { eg: 'An awkward silence' })],
      [
        write('who', 'Who will be the first to know?', { eg: 'My aunt Dee.' }),
        write('say', 'What will you say?', { tip: 'Two sentences are enough.', eg: 'I want to tell you something. I am gay, and I am fine.' }),
      ],
      [
        write('need', 'What would you like from them?', { eg: 'A hug. And that you do not tell Dad yet.' }),
        write('after', 'Who will you be with afterwards?', { eg: 'Marlon, on the phone.' }),
      ],
    ],
    go: {
      title: 'In your own time',
      rows: [
        { label: 'You will tell', from: 'who' },
        { label: 'You will say', from: 'say' },
        { label: 'What you would like', from: 'need' },
        { label: 'If it could be dangerous', text: 'Wait, and first talk to an LGBTQ+ helpline. Waiting is not cowardly.' },
      ],
      askInDays: 7,
    },
    after: [[
      one('was', 'What happened?', ['It went well', 'They need time', 'It went badly', 'I am waiting'], { eg: 'It went well' }),
      write('noticed', 'What did they say?', { optional: true, eg: '“I know, love. Do you want some soup?”' }),
    ]],
    found: {
      title: 'What happened',
      rows: [
        { label: 'You told', from: 'who' },
        { label: 'What happened', from: 'was' },
        { label: 'What they said', from: 'noticed' },
      ],
      next: {
        by: 'was',
        texts: [
          'Celebrate it a little. You do not have to tell anyone else until you want to.',
          'You have had years to think about it, and they have had a day. Give it some weeks, and be with people who already know.',
          'I am sorry. It was brave all the same. Do not be alone today. If you are not safe there, contact an LGBTQ+ helpline now.',
          'Good. You know best when it is the right time.',
        ],
      },
    },
  },
  {
    id: 'between-cultures',
    toolType: 'between_cultures',
    why: 'Too foreign for here, and too much from here for there. You are not half of two things. You can do something that others cannot: see both from outside.',
    scene: 'Leyla grew up with two cultures. In one the door is always open, and in the other you ring first, and she likes both.',
    basis: 'Research on bicultural identity',
    ask: [
      [
        write('one', 'What do you love about one side?', { eg: 'That nobody ever eats alone.' }),
        write('two', 'And about the other?', { eg: 'That I may shut my door.' }),
      ],
      [
        write('rub', 'Where do they rub against each other?', { eg: 'When my mother drops in without ringing.' }),
        write('own', 'How do you want to do it, in your own way?', { eg: 'Sunday is open house. During the week, ring first.' }),
      ],
    ],
    go: {
      title: 'Your own way',
      rows: [
        { label: 'From one side', from: 'one' },
        { label: 'From the other', from: 'two' },
        { label: 'Your way', from: 'own' },
      ],
      askInDays: 8,
    },
    after: [[
      one('was', 'How did it go?', ['It worked', 'There was friction', 'I have not tried yet'], { eg: 'There was friction' }),
      write('noticed', 'What happened?', { optional: true, eg: 'She rang. From outside my door. It is a start.' }),
    ]],
    found: {
      title: 'Your own way',
      rows: [
        { label: 'Your way', from: 'own' },
        { label: 'How it went', from: 'was' },
        { label: 'What happened', from: 'noticed' },
      ],
      next: {
        by: 'was',
        texts: [
          'Wonderful. You have just invented a tradition. What is next?',
          'Friction is what it feels like when something new comes about. Stay friendly, and do it again.',
          'Talk about it with somebody who also has two of them. You will laugh a lot.',
        ],
      },
    },
  },
  {
    id: 'culture-expectations',
    toolType: 'lib_culture_expectations',
    why: 'Behind what they expect there is often fear, or something they had to give up themselves. If you know what is behind it, you can answer that, and not only the sentence.',
    scene: 'Arjun’s father cleaned a hospital so that his son could become a doctor. Arjun wants to study engineering.',
    careful: 'If you are being forced to marry, to travel or to have something done to your body, that is not culture. It is illegal in many countries. Get help before you travel.',
    basis: 'Culturally sensitive counselling',
    ask: [
      [write('want', 'What do they expect of you?', { eg: 'That I become a doctor.' })],
      [
        write('why', 'What might be behind it?', { eg: 'Dad cleaned a hospital for twenty years. He wants me to come in by the front door.' }),
        write('me', 'What do you want?', { eg: 'To build bridges. Real ones.' }),
      ],
      [write('both', 'What could you say that honours both?', { eg: 'I know what you did for me. I want to use it. For something that I am good at.' })],
    ],
    go: {
      title: 'What you could say',
      rows: [
        { label: 'What might be behind it', from: 'why' },
        { label: 'What you want', from: 'me' },
        { label: 'You could say', from: 'both' },
      ],
      askInDays: 10,
    },
    after: [[
      one('was', 'How was it?', ['We understood each other', 'It is still hard', 'I have not said it yet'], { eg: 'It is still hard' }),
      write('noticed', 'What did you hear?', { optional: true, eg: 'He asked what one earns. It was a real question.' }),
    ]],
    found: {
      title: 'Between them and you',
      rows: [
        { label: 'What you said', from: 'both' },
        { label: 'How it was', from: 'was' },
        { label: 'What you heard', from: 'noticed' },
      ],
      next: {
        by: 'was',
        texts: [
          'Say thank you, and come back to it from time to time, so that they can go along with you.',
          'It will not be only one conversation. Is there an uncle, a cousin or an imam who can translate between you?',
          'Try it out on somebody first. You can also write it.',
        ],
      },
    },
  },
  {
    id: 'faith-doubt',
    toolType: 'lib_faith_doubt',
    why: 'Doubt is not the opposite of faith. In many traditions it sits at the table. You do not have to know today what will become of it.',
    scene: 'Gloria sang in church for twenty years. Since her friend Ama died, she has not been able to.',
    careful: 'If frightening, unwanted thoughts about your faith torment you again and again, it may be OCD, and not a sin. That can be treated.',
    basis: 'Research on spiritual struggles',
    ask: [
      [write('shook', 'What has changed?', { eg: 'Since Ama died, I cannot sing any more.' })],
      [
        write('miss', 'What do you miss?', { eg: 'The singing. And the women with the thermos flasks.' }),
        write('cannot', 'What does not work any more?', { eg: '“Everything happens for a reason.”' }),
      ],
      [write('who', 'Who could you be honest with about it?', { eg: 'The old priest, the one with the bad hip. He does not give answers.' })],
    ],
    go: {
      title: 'Room for doubt',
      rows: [
        { label: 'What you miss', from: 'miss' },
        { label: 'What does not work any more', from: 'cannot' },
        { label: 'Honest with', from: 'who' },
        { label: 'You may', text: 'Go there without joining in. Join in without believing. Or stay at home, and light a candle.' },
      ],
      askInDays: 10,
    },
    after: [[
      one('was', 'Where are you now?', ['A little calmer', 'Still in the middle of it', 'More alone than before'], { eg: 'Still in the middle of it' }),
      write('noticed', 'What helped?', { optional: true, eg: 'He said, “I am angry with Him too, on Thursdays.”' }),
    ]],
    found: {
      title: 'Your doubt',
      rows: [
        { label: 'What you miss', from: 'miss' },
        { label: 'Where you are', from: 'was' },
        { label: 'What helped', from: 'noticed' },
      ],
      next: {
        by: 'was',
        texts: [
          'Keep the bit that does you good, whatever name it has.',
          'You may stay there for a long time. Take from it what you miss, even without the rest.',
          'Look for others with the same question. There are groups for this, inside communities and outside them. A therapist can be there as well.',
        ],
      },
    },
  },
  {
    id: 'faith-values',
    toolType: 'faith_values',
    why: 'For many people faith is not an opinion, but the ground they stand on. When things are hard, you may lean on it, and at the same time go to the doctor. One does not take anything from the other.',
    scene: 'Ibrahim’s son has not spoken to him since the spring. He does not know what to do, and he still prays every morning.',
    basis: 'Spiritual care in therapy',
    ask: [
      [
        write('hard', 'What are you carrying at the moment?', { eg: 'My son does not talk to me.' }),
        write('hold', 'What in your faith holds you?', { hint: 'A line, a prayer, a person, a feast day.', eg: 'The morning prayer, because the birds are already awake.' }),
      ],
      [
        write('ask', 'What does it ask of you now?', { eg: 'To be patient, and to leave the door open.' }),
        write('step', 'What small thing will you do this week?', { eg: 'Pray on time. Send him a photo of the dog, without a question.' }),
      ],
    ],
    go: {
      title: 'What holds you',
      rows: [
        { label: 'What holds you', from: 'hold' },
        { label: 'What it asks of you', from: 'ask' },
        { label: 'This week', from: 'step' },
      ],
      askInDays: 6,
    },
    after: [[
      one('was', 'Did it give you strength?', ['Yes', 'A little', 'No'], { eg: 'Yes' }),
      write('noticed', 'What did you notice?', { optional: true, eg: 'He sent back a paw print.' }),
    ]],
    found: {
      title: 'What holds you',
      rows: [
        { label: 'What holds you', from: 'hold' },
        { label: 'Did it give you strength?', from: 'was' },
        { label: 'What you noticed', from: 'noticed' },
      ],
      next: {
        by: 'was',
        texts: [
          'Keep it up. And tell somebody in your community what you are carrying.',
          'Add a person to it. Few things are meant to be carried only between you and heaven.',
          'That is no failure of your faith. If it has been dark for some time, talk to a doctor as well. “When your faith feels different” may also suit you.',
        ],
      },
    },
  },
  {
    id: 'migration-carry',
    toolType: 'lib_migration_carry',
    why: 'You carry papers, money for home, a language in which you are less funny, and worries at two in the morning in another time zone. Nobody can see it. Put it on the table.',
    scene: 'Blessing sends money home every month. Her family thinks that she is doing well, and she shares a room with a stranger.',
    careful: 'If you have fled violence, and pictures of it come back, there are services that can help, with interpreters and usually free of charge.',
    basis: 'Support after migration',
    ask: [
      [many('carry', 'What are you carrying?', ['Papers and offices', 'Money for home', 'Worry about family', 'The language', 'Work below my skills', 'Being treated as a stranger', 'Homesickness'], { eg: 'Money for home' })],
      [
        write('heavy', 'What is the heaviest at the moment?', { eg: 'They think that I am rich. I share a room.' }),
        write('share', 'Who could take a piece of it, or know about it?', { eg: 'My cousin in Leeds. She sends money too.' }),
      ],
      [write('here', 'What do you already have here?', { hint: 'Even if it is small.', eg: 'The man at the kebab shop says “brother”.' })],
    ],
    go: {
      title: 'Not all of it alone',
      rows: [
        { label: 'The heaviest', from: 'heavy' },
        { label: 'You will share it with', from: 'share' },
        { label: 'What you have here', from: 'here' },
        { label: 'Advice is free', text: 'For papers, work and housing there are advice centres for migrants. Do not pay anyone who promises you a miracle.' },
      ],
      askInDays: 6,
    },
    after: [[
      one('was', 'Is it a little lighter?', ['Yes', 'A little', 'No'], { eg: 'A little' }),
      write('noticed', 'What came of it?', { optional: true, eg: 'She said that she lies about it as well. We laughed for an hour.' }),
    ]],
    found: {
      title: 'What you carry',
      rows: [
        { label: 'The heaviest', from: 'heavy' },
        { label: 'Is it lighter?', from: 'was' },
        { label: 'What came of it', from: 'noticed' },
      ],
      next: {
        by: 'was',
        texts: [
          'Good. Make it a regular thing, every week with the same person.',
          'What is the next piece that somebody could take?',
          'Then you need more hands. Go to an advice centre this week, and take the letters with you, unopened if need be. If you are sleeping badly or are always low, go to a doctor as well. You may ask for an interpreter.',
        ],
      },
    },
  },
  {
    id: 'looking-back',
    toolType: 'looking_back',
    why: 'You found out late that your brain works differently, and all of a sudden your whole life looks different. The child who was “lazy” was drowning. You may go back, and tell them.',
    scene: 'Jo found out at forty-two that they are autistic. Now they think of a school play from long ago, and see it differently.',
    careful: 'If very dark memories come up, stop, and do it with somebody.',
    basis: 'Self-compassion after a late diagnosis',
    ask: [
      [
        write('memory', 'What did you blame yourself for?', { eg: 'I forgot my part in the school play, and ran away.' }),
        write('then', 'What did you think of yourself then?', { eg: 'That I ruin everything.' }),
      ],
      [
        write('now', 'What do you know today?', { eg: 'Spotlights, noise, three nights without sleep. It was too much, and not too little effort.' }),
        write('kind', 'What will you say to this child?', { eg: 'You did not ruin it. You got yourself out. Come, let us have some chips.' }),
      ],
    ],
    found: {
      title: 'Seen again',
      rows: [
        { label: 'What happened', from: 'memory' },
        { label: 'What you thought then', from: 'then' },
        { label: 'What you know today', from: 'now' },
        { label: 'What you say to this child', from: 'kind' },
      ],
      next: { texts: ['Only one memory a day. You may also be angry that nobody noticed it. If the grief gets big, talk to someone who knows about late diagnoses.'] },
    },
  },
];
