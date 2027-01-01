import { many, one, write, type RealExercise } from './types';

/** The first exercises Theralink had: understanding what your body and head do, and small starts. */
export const FOUNDATION_EXERCISES: RealExercise[] = [
  {
    id: 'anxiety-cycle',
    toolType: 'anxiety_cycle',
    why: 'When you avoid something frightening, you feel better at once. That is exactly why the fear stays. If you see your own circle in front of you, you can find the place where you can step out.',
    scene: 'Greta does not pick up when a number is unknown. Her stomach turns even when it only rings.',
    careful: 'If what you avoid is truly dangerous, do not practise it. Get to safety.',
    basis: 'The anxiety cycle, from cognitive behavioural therapy (CBT)',
    ask: [
      [write('trigger', 'What sets it off?', { tip: 'One thing that happened lately.', eg: 'The phone rings, and I do not know the number.' })],
      [
        write('thought', 'What goes through your head?', { eg: 'It is something bad, and I will not know what to say.' }),
        many('body', 'What does your body do?', ['My heart races', 'I feel hot', 'My stomach turns', 'I feel dizzy', 'I hold my breath'], { eg: 'My stomach turns' }),
      ],
      [write('avoid', 'What do you do so that it stops?', { eg: 'I let it ring and look the number up afterwards.' })],
      [write('step', 'What would be a slightly smaller way out?', { tip: 'Do not leave out everything, only a little of it.', eg: 'Pick up one unknown number this week and say, “Can I ring you back?”' })],
    ],
    go: {
      title: 'Where you step out',
      rows: [
        { label: 'It begins with', from: 'trigger' },
        { label: 'So far you', from: 'avoid' },
        { label: 'This time', from: 'step' },
      ],
      askInDays: 4,
    },
    after: [[
      one('went', 'What happened to the fear?', ['It got smaller by itself', 'It stayed, and I managed', 'It got too much', 'I did not get to it'], { eg: 'It stayed, and I managed' }),
      write('learned', 'What was different from what you had expected?', { optional: true, eg: 'It was the dentist. They only wanted to move a date.' }),
    ]],
    found: {
      title: 'Your circle',
      rows: [
        { label: 'It begins with', from: 'trigger' },
        { label: 'Your head says', from: 'thought' },
        { label: 'What you tried', from: 'step' },
        { label: 'What was different', from: 'learned' },
      ],
      next: {
        by: 'went',
        texts: [
          'You have seen it happen. Do the same thing again a few times, until it gets boring.',
          'That is the most important thing you can learn. You do not have to be without fear in order to do it.',
          'Then the step was too big, and not you too weak. Halve it. If it is always too much, a therapist can do it with you.',
          'That may have been the circle as well. Choose something so small that it is almost funny.',
        ],
      },
    },
  },
  {
    id: 'cognitive-distortions',
    toolType: 'cognitive_distortions',
    why: 'Everybody’s head takes shortcuts. When you are low or anxious, it always takes the same ones, and they end up in the same ditch. If you know the name of your trap, you will step into it less often.',
    scene: 'Nils forgot his friend’s birthday. Since then he has had one sentence in his head, and it is not a kind one.',
    careful: 'If the thought is about ending your life, please use Get help now instead.',
    basis: 'Thinking traps, from cognitive behavioural therapy (CBT)',
    ask: [
      [write('thought', 'Which thought keeps coming back?', { tip: 'Word for word, as it sounds in your head.', eg: 'I forgot her birthday. I am a terrible friend.' })],
      [one('trap', 'Which trap is it most like?', ['All or nothing', 'It is always like this', 'Only the bad counts', 'The good does not count', 'I know what they think', 'It will go wrong', 'Making it huge', 'I feel it, so it is true', 'I should', 'It is my fault'], { eg: 'All or nothing' })],
      [write('fair', 'How would a fair friend say it?', { eg: 'You forgot a birthday. You have remembered the other eleven.' })],
    ],
    found: {
      title: 'Your trap',
      rows: [
        { label: 'The thought', from: 'thought' },
        { label: 'The trap', from: 'trap' },
        { label: 'Said fairly', from: 'fair' },
      ],
      next: {
        by: 'trap',
        texts: [
          'There is a lot between perfect and terrible. Ask, “What would be good enough here?”',
          'Look for one time when it was different. One is enough, and “always” is no longer true.',
          'Today, write down three things that were all right. Not in order to forget the bad one. So that it has company.',
          'When you hear “Yes, but”, stop at the yes. Say it out loud once: “I did that.”',
          'You cannot read thoughts, and neither can they. If it matters, ask.',
          'What is most likely, if you leave out the worst? And what would you do if it did go wrong?',
          'Will it still matter in a year? If so, make a plan. If not, make some tea.',
          'A feeling tells you that something matters. It does not tell you what is true. Wait until tomorrow and look again.',
          'Swap “I should” for “I would like to”. If the sentence then falls apart, perhaps it was not yours.',
          'Draw a cake. Who and what else had a part in it? Your slice is mostly smaller than you think.',
        ],
      },
    },
  },
  {
    id: 'stress-response',
    toolType: 'stress_response',
    why: 'If somebody shouts at you, your body decides in less than a second: fight, run, freeze or please. That is not your character. It is an alarm. If you know what yours does, you can help it to finish.',
    scene: 'Yara’s manager asked if she had a minute. She said yes to everything, smiled, and only breathed out in the corridor.',
    careful: 'If you are often in danger, your alarm is right. Talk to somebody who can help you to be safe.',
    basis: 'The body’s response to threat',
    ask: [
      [write('when', 'When did your body last sound the alarm?', { eg: 'When my manager said, “Have you got a minute?”' })],
      [one('kind', 'What did you do first?', ['I got loud or sharp', 'I wanted to get away', 'I went blank', 'I was especially nice'], { eg: 'I was especially nice' })],
      [many('body', 'What did you notice in your body?', ['A hot face', 'Tight jaw or fists', 'Restless legs', 'Cold hands', 'Hardly any breath', 'Nothing at all'], { eg: 'Hardly any breath' })],
    ],
    found: {
      title: 'Your alarm',
      rows: [
        { label: 'It goes off', from: 'when' },
        { label: 'Then you', from: 'kind' },
        { label: 'You notice it by', from: 'body' },
      ],
      next: {
        by: 'kind',
        texts: [
          'Your body wants to fight. Give it something to push: press your hands hard against a wall for ten seconds, three times. Only answer after that.',
          'Your body wants to run. Let it. Go round the block or up the stairs, and then come back.',
          'Your body has gone still. Do not force it. Move one toe, then your hands, and say out loud what you can see.',
          'Your body wants to keep the peace. Buy yourself some time: “I will let you know tomorrow.” Then ask yourself what you want.',
        ],
      },
    },
  },
  {
    id: 'attachment-styles',
    toolType: 'attachment_styles',
    why: 'As a child you learned what happens when you need somebody. You still half expect it today, above all with those whom you love most. It is not a label for life. What was learned can be learned again.',
    scene: 'Judith’s boyfriend did not write all evening. She wrote to him five times, and was ashamed of it afterwards.',
    careful: 'If you are afraid of the other person, it is not about your style. Look for help to be safe.',
    basis: 'Attachment theory',
    ask: [
      [write('when', 'When did you last feel unsure of somebody close to you?', { eg: 'He did not write all evening.' })],
      [one('pull', 'What did you want to do?', ['Get closer, straight away', 'Take some distance', 'Both at once', 'Ask about it calmly'], { eg: 'Get closer, straight away' })],
      [
        write('old', 'What does that remind you of?', { optional: true, eg: 'Of waiting at the window for Mum’s car.' }),
        write('need', 'What did you really need?', { eg: 'To know that he is not cross with me.' }),
      ],
      [write('say', 'How could you say that in one sentence?', { eg: 'When I hear nothing, I get worried. A short “home late” is enough for me.' })],
    ],
    go: {
      title: 'Next time',
      rows: [
        { label: 'When', from: 'when' },
        { label: 'What you need', from: 'need' },
        { label: 'You say', from: 'say' },
      ],
      askInDays: 7,
    },
    after: [[
      one('went', 'Did you say it?', ['Yes, and it went well', 'Yes, and it was hard', 'Not yet'], { eg: 'Yes, and it went well' }),
      write('noticed', 'What did you notice?', { optional: true, eg: 'He had no idea that I was waiting.' }),
    ]],
    found: {
      title: 'What closeness does to you',
      rows: [
        { label: 'You wanted to', from: 'pull' },
        { label: 'What you needed', from: 'need' },
        { label: 'What you noticed', from: 'noticed' },
      ],
      next: {
        by: 'went',
        texts: [
          'Remember this. Your head has kept the old times for years. It may keep this one too.',
          'It may be hard and still right. Look at what the other person does in the next few weeks, more than at the first answer.',
          'Begin with somebody with whom less is at stake. A friend, a sister. It is the same sentence.',
        ],
      },
    },
  },
  {
    id: 'window-of-tolerance',
    toolType: 'window_of_tolerance',
    why: 'On some days a dropped spoon is too much. On others you can bear a great deal. The window between “too much” and “nothing at all” is not always the same size. You can find out what makes yours larger.',
    scene: 'On some days Philipp can cope with anything. On others, a glass falls over, and he could cry.',
    basis: 'The window of tolerance',
    ask: [
      [many('small', 'What makes your window smaller?', ['Too little sleep', 'Hunger', 'Noise', 'A row', 'Too many appointments', 'Pain', 'Alcohol the day before', 'Being alone too long'], { eg: 'Too little sleep' })],
      [many('large', 'What makes it larger?', ['A quiet morning', 'Moving', 'Eating regularly', 'Somebody who is calm', 'Time outside', 'An evening without plans'], { eg: 'An evening without plans' })],
      [write('one', 'Which one of these will you protect this week?', { tip: 'Say when, and from whom.', eg: 'Wednesday evening. I will not say yes to anything then.' })],
    ],
    go: {
      title: 'A bit more room',
      rows: [
        { label: 'Makes it smaller', from: 'small' },
        { label: 'Makes it larger', from: 'large' },
        { label: 'You protect', from: 'one' },
      ],
      askInDays: 7,
    },
    after: [[
      one('went', 'Did you have more room?', ['Yes', 'A little', 'No', 'I could not protect it'], { eg: 'A little' }),
      write('noticed', 'How did you notice?', { optional: true, eg: 'The milk fell over on Thursday, and I only said “Oh”.' }),
    ]],
    found: {
      title: 'Your window',
      rows: [
        { label: 'Makes it larger', from: 'large' },
        { label: 'You protected', from: 'one' },
        { label: 'How you noticed', from: 'noticed' },
      ],
      next: {
        by: 'went',
        texts: [
          'Then it is not a luxury. Put it in the calendar like the dentist.',
          'A window rarely opens all at once. Keep it for another two weeks.',
          'Perhaps something larger is pressing on it. If it has been small for weeks, talk to a doctor or therapist.',
          'Who or what took it? That is what the next step should be about, and not about you trying harder.',
        ],
      },
    },
  },
  {
    id: 'safe-place',
    toolType: 'safe_place',
    why: 'Your body does not only react to what is there. It also reacts to what you picture. If you build a calm place while you are well, it is easier to find when you are not.',
    scene: 'Agnes often lies awake with her heart pounding. By day, when she is calm, she builds a place in her head that she can go to.',
    careful: 'If closing your eyes is not good for you, leave them open. If something frightening turns up, stop, look round the room and say what you see.',
    basis: 'Safe place imagery, used in trauma therapy',
    ask: [
      [write('place', 'Where is it calm?', { hint: 'It may be real or made up. It is best if nobody is there with whom it is difficult.', eg: 'My grandfather’s shed, with the door open, and rain.' })],
      [
        write('see', 'What do you see and hear there?', { eg: 'Jam jars full of screws. The rain on the tin roof.' }),
        write('feel', 'What do you feel and smell?', { eg: 'The warm wood of the bench. Oil and apples.' }),
      ],
      [write('word', 'What do you call it?', { tip: 'One word that takes you there.', eg: 'Shed' })],
    ],
    found: {
      title: 'Your place',
      rows: [
        { label: 'It is called', from: 'word' },
        { label: 'Where', from: 'place' },
        { label: 'You see and hear', from: 'see' },
        { label: 'You feel and smell', from: 'feel' },
      ],
      next: { texts: ['Say the word, and go there for a minute this evening. Do it on good days, so that your body knows the way on a bad one.'] },
    },
  },
  {
    id: 'self-soothing',
    toolType: 'self_soothing',
    why: 'When you are upset, you cannot think of anything that would help. A real box or bag can think for you. It should have something for your hands, your nose, your ears and your mouth.',
    scene: 'When Mara is upset, she runs round the flat and finds nothing that helps. So she puts a box together on a good day.',
    careful: 'Leave out anything that you would regret tomorrow, and anything with which you could hurt yourself.',
    basis: 'Self-soothing with the senses, from dialectical behaviour therapy (DBT)',
    ask: [
      [
        many('touch', 'What feels good in your hands or on your skin?', ['A soft blanket', 'A warm mug', 'A smooth stone', 'A cold flannel', 'An animal’s fur'], { eg: 'A smooth stone' }),
        many('smell', 'Which smell calms you?', ['Coffee', 'Lavender', 'Soap', 'Somebody’s jumper', 'Fresh air'], { eg: 'Somebody’s jumper' }),
      ],
      [
        many('hear', 'What do you like to hear?', ['One particular song', 'Rain', 'A familiar voice', 'Quiet', 'An old series'], { eg: 'One particular song' }),
        many('taste', 'And to taste?', ['Mint', 'Tea', 'Chocolate', 'Something sour', 'Toast'], { eg: 'Mint' }),
      ],
      [
        write('see', 'What do you like to look at?', { eg: 'The photo of the dog in the paddling pool.' }),
        write('where', 'Where will you put it all?', { eg: 'In the shoebox next to the bed.' }),
      ],
    ],
    go: {
      title: 'What goes in the box',
      rows: [
        { label: 'To touch', from: 'touch' },
        { label: 'To smell', from: 'smell' },
        { label: 'To hear', from: 'hear' },
        { label: 'It is kept', from: 'where' },
      ],
      askInDays: 7,
    },
    after: [[
      one('used', 'Have you used it?', ['Yes, and it helped', 'Yes, but it did not help much', 'It is ready', 'It does not exist yet'], { eg: 'Yes, and it helped' }),
      write('best', 'What was the best thing in it?', { optional: true, eg: 'The stone. I still have it in my pocket.' }),
    ]],
    found: {
      title: 'Your box',
      rows: [
        { label: 'To taste', from: 'taste' },
        { label: 'To look at', from: 'see' },
        { label: 'The best thing in it', from: 'best' },
      ],
      next: {
        by: 'used',
        texts: [
          'Put the best thing in your bag as well. It does not only have to work at home.',
          'Swap one thing for something stronger: colder, more sour, louder. Some feelings need more than lavender.',
          'Good. Try it out once on an ordinary evening, so that it is not a stranger.',
          'Begin with one single thing in a drawer. That counts as a box.',
        ],
      },
    },
  },
  {
    id: 'micro-goals',
    toolType: 'micro_goals',
    why: '“Get my life in order” is not something that anybody can do on a Tuesday. “Open the envelope” is. A big goal gets lighter when you know what the first five minutes look like.',
    scene: 'Volker should have done his tax return in spring. Each time he thinks about it, it gets bigger.',
    basis: 'Goal setting and if-then plans, from psychology research',
    ask: [
      [write('goal', 'What would you like to have done?', { eg: 'The tax return.' })],
      [
        write('first', 'What would be the first five minutes?', { tip: 'Something you could film. “Think about it” does not count.', eg: 'Put all the envelopes on the table. Do not open any.' }),
        write('second', 'And what comes after that?', { eg: 'Open the ones from the bank.' }),
      ],
      [
        write('after', 'After what will you do it?', { tip: 'Hang it on to something you do anyway.', eg: 'After the first coffee on Saturday.' }),
        write('stuck', 'What could get in the way, and what will you do then?', { optional: true, eg: 'If I sit down with my phone, it goes into the bread bin.' }),
      ],
    ],
    go: {
      title: 'The first five minutes',
      rows: [
        { label: 'When', from: 'after' },
        { label: 'First', from: 'first' },
        { label: 'Then', from: 'second' },
        { label: 'If something gets in the way', from: 'stuck' },
      ],
      askInDays: 3,
    },
    after: [[
      one('went', 'How far did you get?', ['Further than planned', 'The first step', 'I began and stopped', 'Not begun'], { eg: 'The first step' }),
      write('next', 'What is the next step?', { optional: true, eg: 'Ring about the missing form.' }),
    ]],
    found: {
      title: 'One step further',
      rows: [
        { label: 'What you want', from: 'goal' },
        { label: 'How far you got', from: 'went' },
        { label: 'Next', from: 'next' },
      ],
      next: {
        by: 'went',
        texts: [
          'Very good. Stop while you still feel like it, and decide now when you will go on.',
          'That was the hardest one. Give the next step a day as well.',
          'Begun is begun. Next time, take only half, and stop on purpose.',
          'Then the first step was still too big. What would you do if you only had one minute?',
        ],
      },
    },
  },
  {
    id: 'change-readiness',
    toolType: 'change_readiness',
    why: 'Part of you wants it, and part of you does not. That is not weakness. Both parts have reasons. If you listen to both, you do not have to push so hard.',
    scene: 'Denise smokes, mostly on her own on the balcony. Her son wants to race her to the bus, and she runs out of breath.',
    careful: 'If you want to cut down on alcohol or sedatives and need them every day, ask a doctor first. Stopping suddenly can be dangerous.',
    basis: 'Motivational interviewing',
    ask: [
      [write('change', 'What are you thinking of changing?', { eg: 'Going out for a cigarette twelve times a day.' })],
      [
        write('stay', 'What is good about how it is now?', { tip: 'Be honest. Nobody is reading over your shoulder.', eg: 'It is the only time nobody wants anything from me.' }),
        write('go', 'What would be better if you changed it?', { eg: 'I could run after the bus with my son.' }),
      ],
      [one('ready', 'Where are you at the moment?', ['I do not really want to', 'I am in two minds', 'I am getting ready', 'I have already begun'], { eg: 'I am in two minds' })],
    ],
    found: {
      title: 'Both sides',
      rows: [
        { label: 'It is about', from: 'change' },
        { label: 'What holds you', from: 'stay' },
        { label: 'What draws you', from: 'go' },
        { label: 'Where you are', from: 'ready' },
      ],
      next: {
        by: 'ready',
        texts: [
          'Then you do not have to. Only find out one thing about it this week, and leave it at that.',
          'What holds you is a real need. Look for a second way to get it. After that, the change is mostly easier.',
          'Choose a day, tell one person, and decide what you will do when it gets hard.',
          'Look at what has worked so far, and do more of that. A slip is a day, not the end.',
        ],
      },
    },
  },
  {
    id: 'burnout-check',
    toolType: 'burnout_check',
    why: 'Burnout does not only mean tired. It has three sides: being empty, being cold towards the work, and the feeling that nothing you do is of any use. It helps to know which one is loudest.',
    scene: 'Matthias has worked in the same team for eight years. He used to like it there, and now even a free day does not help.',
    careful: 'This is not a diagnosis. If you have been exhausted for weeks, see a doctor. It may also be a depression or something physical.',
    basis: 'The three sides of burnout described by the World Health Organization',
    ask: [
      [one('empty', 'How is it after a free day?', ['I feel rested', 'A bit better', 'Just as empty', 'I no longer have any'], { eg: 'Just as empty' })],
      [
        one('cold', 'And when you think of the people at work?', ['I like most of them', 'I am getting short with them', 'I no longer care'], { eg: 'I am getting short with them' }),
        one('use', 'Is what you do of any use?', ['Mostly yes', 'I am no longer sure', 'It makes no difference'], { eg: 'I am no longer sure' }),
      ],
      [one('cause', 'What weighs most?', ['Too much of it', 'No say in anything', 'No thanks', 'Bad mood in the team', 'Unfairness', 'It goes against what I believe in'], { eg: 'No say in anything' })],
    ],
    found: {
      title: 'Where you stand',
      rows: [
        { label: 'After a free day', from: 'empty' },
        { label: 'The people', from: 'cold' },
        { label: 'Is it of any use?', from: 'use' },
        { label: 'What weighs most', from: 'cause' },
      ],
      next: {
        by: 'cause',
        texts: [
          'Write down everything you do in a week, and take the list to your manager. Ask, “Which of these should I leave?”',
          'Look for one single thing that you can decide yourself: the order, the place, the time. Then ask for a second one.',
          'Ask one person whose opinion you value what they see in your work. And tell somebody else what you see in theirs.',
          'Find one ally. Two people can say things that one person cannot.',
          'Write down what happened, with dates. Then talk to somebody outside the team: a union, the staff council, an advice centre.',
          'That is the hardest one, because rest does not help with it. Talk to somebody about whether something can change there, or whether you should go.',
        ],
      },
    },
  },
];
