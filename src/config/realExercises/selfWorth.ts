import { many, one, when, write, type RealExercise } from './types';

const DARK = 'If the voice says that you should not be here, or that others would be better off without you, please use Get help now.';

export const SELF_WORTH_EXERCISES: RealExercise[] = [
  {
    id: 'worth-core-belief',
    toolType: 'lib_worth_core_belief',
    why: 'If you believe “I am not good enough”, you notice everything that fits and forget what does not. For one week you will look for the things you normally leave out.',
    scene: 'Stefan was only praised at home when he got top marks. He is thirty-five now, and still feels that he is never good enough.',
    careful: DARK,
    basis: 'Cognitive behavioural therapy (CBT) for low self-esteem',
    ask: [
      [write('belief', 'What do you believe about yourself on a bad day?', { hint: 'One short sentence, the way you hear it.', eg: 'I am not good enough.' })],
      [
        write('from', 'Where might you have learned it?', { optional: true, eg: 'At home, only top marks were mentioned.' }),
        write('against', 'What has happened that does not fit?', { tip: 'Small things count. Perhaps you have an excuse ready for each of them. Write them down anyway.', eg: 'My niece asked for me when she was ill. I have kept this job for six years.' }),
      ],
      [write('fair', 'What would be a fairer sentence?', { tip: 'It does not have to be a compliment. It only has to be true.', eg: 'I am good at some things, still learning others, and people like having me around.' })],
    ],
    go: {
      title: 'Your week of looking',
      rows: [
        { label: 'The old sentence', from: 'belief' },
        { label: 'The fairer one', from: 'fair' },
        { label: 'Each evening', text: 'Write down one thing from today that does not fit the old sentence. A thank you counts. So does something you finished.' },
      ],
      askInDays: 7,
    },
    after: [[
      write('found', 'What did you collect?', { eg: 'Four things. A customer asked for me by name. I said no to my brother and he was fine.' }),
      one('feel', 'How true does the old sentence feel now?', ['Less true', 'The same', 'More true'], { eg: 'Less true' }),
    ]],
    found: {
      title: 'What you left out',
      rows: [
        { label: 'What you collected', from: 'found' },
        { label: 'The old sentence', from: 'feel' },
        { label: 'The fairer one', from: 'fair' },
      ],
      next: {
        by: 'feel',
        texts: [
          'Keep the list going for another week. An old belief changes slowly, one ordinary day after another.',
          'That is to be expected. You may have believed it for years. Ask someone who likes you what they would put on the list.',
          'It must have been a hard week. Do not go on alone with this one. A therapist can work on it with you.',
        ],
      },
    },
  },
  {
    id: 'belief-examination',
    toolType: 'belief_examination',
    why: 'You would never speak to a friend the way you sometimes speak to yourself. Catch one of those sentences, and say the same thing fairly.',
    scene: 'Alice called someone by the wrong name in a meeting. She corrected it straight away, and has been calling herself stupid ever since.',
    careful: DARK,
    basis: 'Compassion-focused therapy and CBT',
    ask: [
      [write('line', 'What did the harsh voice say?', { hint: 'Word for word.', eg: 'You are so stupid. Everyone noticed.' })],
      [
        write('fact', 'What actually happened?', { tip: 'Only what a camera would have seen.', eg: 'I said the wrong name in a meeting, and corrected it.' }),
        write('fair', 'How would you say it to a friend?', { eg: 'You mixed up two names. It was awkward for three seconds.' }),
      ],
      [one('moment', 'When does the voice tend to come?', ['After a mistake', 'In front of the mirror', 'When I am tired', 'When someone else does well', 'At night'], { own: true, eg: 'After a mistake' })],
    ],
    go: {
      title: 'Next time you hear it',
      rows: [
        { label: 'When it tends to come', from: 'moment' },
        { label: 'Say what happened', from: 'fact' },
        { label: 'Then say it fairly', from: 'fair' },
        { label: 'If there is something to put right', text: 'Put it right, once. You do not need to be punished as well.' },
      ],
      askInDays: 3,
    },
    after: [[
      one('caught', 'Did you catch the voice?', ['Yes, and I answered it', 'Only afterwards', 'It was too loud', 'It was quiet'], { eg: 'Only afterwards' }),
      write('noticed', 'What did it say this time?', { optional: true, eg: 'That I talk too much. I thought so for an hour.' }),
    ]],
    found: {
      title: 'The harsh voice',
      rows: [
        { label: 'Did you catch it?', from: 'caught' },
        { label: 'What it said', from: 'noticed' },
        { label: 'The fair version', from: 'fair' },
      ],
      next: {
        by: 'caught',
        texts: [
          'That is the whole skill. Do it again with the next sentence.',
          'Afterwards is where everyone starts. With practice you will notice it sooner.',
          'Do not argue with it then. Say “There it is again”, and do something with your hands. If it is loud on most days, talk to a therapist.',
          'Enjoy that. Notice what was different about these days.',
        ],
      },
    },
  },
  {
    id: 'worth-inner-critic-name',
    toolType: 'lib_worth_inner_critic_name',
    why: 'The critical voice sounds like the truth because it sounds like you. With a name of its own, it becomes something you hear, and not something you are.',
    scene: 'Bruno wants to ask a question at a parents’ evening. The voice in his head tells him to sit down and not make a fuss.',
    careful: `${DARK} If you hear a voice that other people cannot hear, talk to your doctor instead.`,
    basis: 'Acceptance and commitment therapy (ACT)',
    ask: [
      [write('lines', 'What are its favourite sentences?', { eg: 'Who do you think you are? Do not make a fuss.' })],
      [
        write('name', 'What will you call it?', { hint: 'Something a little silly works well.', eg: 'The Headmaster' }),
        write('afraid', 'What is it afraid might happen?', { tip: 'Often it is trying to spare you something, in a clumsy way.', eg: 'That people will laugh at me, like in school.' }),
      ],
      [write('reply', 'What will you say when it starts?', { eg: 'Morning, Headmaster. I heard you. I am going anyway.' })],
    ],
    go: {
      title: 'When it starts again',
      rows: [
        { label: 'Its name', from: 'name' },
        { label: 'What it is afraid of', from: 'afraid' },
        { label: 'Your answer', from: 'reply' },
        { label: 'Then', text: 'Go on with what you were doing. It is allowed to talk, but it does not decide.' },
      ],
      askInDays: 5,
    },
    after: [[
      one('was', 'What was it like to give it a name?', ['It lost some of its power', 'It felt odd', 'It talked just as much'], { eg: 'It lost some of its power' }),
      write('noticed', 'What did you do although it was talking?', { optional: true, eg: 'I asked my question at the parents’ evening.' }),
    ]],
    found: {
      title: 'You and the voice',
      rows: [
        { label: 'Its name', from: 'name' },
        { label: 'What it was like', from: 'was' },
        { label: 'What you did anyway', from: 'noticed' },
      ],
      next: {
        by: 'was',
        texts: [
          'Now choose something it always talks you out of, and do a small part of it.',
          'It does feel odd at first. Try it for another week, and say the name in a bored voice.',
          'The aim is not to make it quiet. If you did one thing while it was talking, it worked.',
        ],
      },
    },
  },
  {
    id: 'worth-compassionate-letter',
    toolType: 'lib_worth_compassionate_letter',
    why: 'You know how to comfort other people. A letter lets you turn that towards yourself for ten minutes, and read it again when you need it.',
    scene: 'Petra had hardly slept, and shouted at her daughter before school. All day she has been telling herself that she is a bad mother.',
    careful: 'For some people kindness feels wrong, or even frightening, at first. Then write only one sentence, or do this with a therapist.',
    basis: 'Compassion-focused therapy',
    ask: [
      [write('about', 'What are you being hard on yourself about?', { eg: 'I shouted at my daughter this morning, and she went to school crying.' })],
      [
        write('understand', 'What would a kind friend understand about it?', { eg: 'You had slept for four hours. You were scared of being late again.' }),
        write('true', 'What would they say that is honest as well as kind?', { eg: 'It was not all right, and you are not a bad mother. Tell her you are sorry.' }),
      ],
      [write('do', 'What would they hope that you do next?', { eg: 'Pick her up myself today. Go to bed at ten.' })],
    ],
    go: {
      title: 'Dear you',
      rows: [
        { label: 'I understand', from: 'understand' },
        { label: 'What is true', from: 'true' },
        { label: 'What I hope you do', from: 'do' },
        { label: 'How to read it', text: 'Slowly, and in the voice of someone who likes you. Read it again tomorrow.' },
      ],
      askInDays: 1,
    },
    after: [[
      one('was', 'What was it like to read it again?', ['Comforting', 'Hard to believe', 'Uncomfortable'], { eg: 'Hard to believe' }),
      write('did', 'Did you do what you hoped?', { optional: true, eg: 'I said sorry in the car. She said “I know.”' }),
    ]],
    found: {
      title: 'Your letter',
      rows: [
        { label: 'What is true', from: 'true' },
        { label: 'What it was like', from: 'was' },
        { label: 'What you did', from: 'did' },
      ],
      next: {
        by: 'was',
        texts: [
          'Keep it somewhere you will find it on a bad day.',
          'You do not have to believe it yet. Reading it is enough. Belief comes later than words.',
          'That is common for people who did not hear kind things often. Take it slowly, and tell a therapist about it if you can.',
        ],
      },
    },
  },
  {
    id: 'worth-shame-spotlight',
    toolType: 'lib_worth_shame_spotlight',
    why: 'Shame tells you to hide. It is heaviest when nobody else knows, and it often gets lighter when one safe person does.',
    scene: 'After his divorce, Martin took out two loans and could not pay them back. Nobody knows, and he makes up excuses when friends ask him out.',
    careful: `If it is about something that was done to you, it was not your fault, and you do not have to go through it here. ${DARK}`,
    basis: 'Compassion-focused therapy, and research on shame',
    ask: [
      [write('what', 'What are you ashamed of?', { hint: 'As much or as little as you like.', eg: 'That I am in debt, and have been lying about it.' })],
      [
        write('did', 'What did you do, or what happened to you?', { tip: 'Just the event, without a word about what kind of person you are.', eg: 'I took out two loans after my divorce, and could not pay them back.' }),
        write('say', 'What would you think of someone else in your place?', { eg: 'That they were drowning, and too proud to say so.' }),
      ],
      [
        one('who', 'Who could safely know a little of it?', ['A friend', 'Someone in my family', 'A therapist', 'A helpline', 'Nobody yet'], { own: true, eg: 'A friend' }),
        write('first', 'What would your first sentence be?', { optional: true, eg: 'Can I tell you something that I am embarrassed about?' }),
      ],
    ],
    go: {
      title: 'A little light on it',
      rows: [
        { label: 'What happened', from: 'did' },
        { label: 'What you would think of someone else', from: 'say' },
        { label: 'Who could know', from: 'who' },
        { label: 'Your first sentence', from: 'first' },
        { label: 'How to choose the person', text: 'Someone who has kept a secret before, and who does not make fun of people.' },
      ],
      askInDays: 7,
    },
    after: [[
      one('told', 'Does anyone know now?', ['Yes, and it went well', 'Yes, and it hurt', 'Not yet'], { eg: 'Yes, and it went well' }),
      write('noticed', 'How do you feel about it now?', { optional: true, eg: 'Tired, and as if I had put down something heavy.' }),
    ]],
    found: {
      title: 'Out of hiding',
      rows: [
        { label: 'Does anyone know?', from: 'told' },
        { label: 'How you feel now', from: 'noticed' },
        { label: 'What you would think of someone else', from: 'say' },
      ],
      next: {
        by: 'told',
        texts: [
          'You were brave. If there is something practical to sort out, ask the same person to sit with you while you do it.',
          'That must have hurt. It says something about their answer, and not about you. A therapist or a helpline will not judge you.',
          'You have put it into words, and that was a first step. You can decide about the second one later.',
        ],
      },
    },
  },
  {
    id: 'worth-strengths-diary',
    toolType: 'lib_worth_strengths_diary',
    why: 'What you are good at feels so normal that you do not count it. Pick one strength, and use it on purpose this week.',
    scene: 'Femi looked after his dad for a year and worked nights. When someone asks what he is good at, he says, “Nothing special.”',
    basis: 'CBT for low self-esteem, and research on using strengths',
    ask: [
      [write('hard', 'What have you got through that was hard?', { eg: 'A year of looking after my dad while working nights.' })],
      [
        many('is', 'What did that take?', ['Patience', 'Courage', 'Humour', 'Reliability', 'Honesty', 'Curiosity', 'Kindness', 'Stubbornness'], { eg: 'Reliability, and humour' }),
        write('others', 'What do people come to you for?', { eg: 'When something is broken, or when they need to laugh.' }),
      ],
      [
        write('use', 'Where could you use one of these this week?', { eg: 'Help my neighbour with his bike, and stay for a chat.' }),
        when('when', 'When?'),
      ],
    ],
    go: {
      title: 'One strength, on purpose',
      rows: [
        { label: 'What you have', from: 'is' },
        { label: 'Where you will use it', from: 'use' },
        { label: 'If you think “Anyone could do that”', text: 'Anyone could. You are the one who does.' },
      ],
      askAfter: 180,
    },
    after: [[
      one('did', 'Did you use it?', ['Yes', 'In another way', 'Not this time'], { eg: 'Yes' }),
      write('noticed', 'What did it do, for you or for them?', { optional: true, eg: 'He told me about his wife. We were outside for an hour.' }),
    ]],
    found: {
      title: 'What you are good at',
      rows: [
        { label: 'What you have', from: 'is' },
        { label: 'Did you use it?', from: 'did' },
        { label: 'What it did', from: 'noticed' },
      ],
      next: {
        by: 'did',
        texts: [
          'Use the same one somewhere else next week, perhaps for yourself.',
          'That counts just as much. It shows that it comes naturally to you.',
          'Choose something smaller, on a day when you have more energy.',
        ],
      },
    },
  },
  {
    id: 'kind-to-yourself',
    toolType: 'kind_to_yourself',
    why: 'Being hard on yourself after a mistake feels like the responsible thing to do. In studies, people who were kind to themselves were the ones who tried harder to put things right.',
    scene: 'Isabel forgot her mother’s birthday. She feels so bad about it that she would rather hide than ring her.',
    basis: 'Research on self-compassion',
    ask: [
      [write('hard', 'What went wrong, or hurts?', { eg: 'I forgot my mum’s birthday.' })],
      [
        write('friend', 'A friend tells you this about themselves. What do you say?', { eg: 'Oh no. You have had so much on. Ring her now, she will be glad.' }),
        one('kind', 'What kind thing will you do for yourself today?', ['Take a proper break', 'Eat something warm', 'Go to bed earlier', 'Tell someone how I feel', 'Go outside'], { own: true, eg: 'Go to bed earlier' }),
      ],
      [write('right', 'Is there something to put right?', { optional: true, eg: 'Ring her, and take her to lunch on Sunday.' })],
    ],
    go: {
      title: 'Kind, and honest',
      rows: [
        { label: 'What you would say to a friend', from: 'friend' },
        { label: 'For yourself today', from: 'kind' },
        { label: 'To put right', from: 'right' },
      ],
      askInDays: 1,
    },
    after: [[
      one('did', 'Were you kind to yourself?', ['Yes', 'A bit', 'I could not'], { eg: 'A bit' }),
      write('noticed', 'What changed?', { optional: true, eg: 'I rang her. I would normally have hidden for a week.' }),
    ]],
    found: {
      title: 'The day after',
      rows: [
        { label: 'Were you kind to yourself?', from: 'did' },
        { label: 'What changed', from: 'noticed' },
        { label: 'What you would say to a friend', from: 'friend' },
      ],
      next: {
        by: 'did',
        texts: [
          'Remember the sentence you used. It will fit the next mistake as well.',
          'A bit is how it starts. Say the friend’s sentence aloud next time, even if it feels strange.',
          'It is very hard if nobody ever showed you how. Do the kind thing first, and leave the kind words for later.',
        ],
      },
    },
  },
  {
    id: 'comparison-check',
    toolType: 'comparison_check',
    why: 'You compare your ordinary day with the best bit of someone else’s. When you know what you are really longing for, you can do something about it.',
    scene: 'Dora saw photos of her friend Sara’s new house. Now her own flat seems small, and she has not invited anyone round for months.',
    basis: 'Research on social comparison',
    ask: [
      [write('who', 'Who are you comparing yourself with, and about what?', { eg: 'Sara. The house, the children, the garden.' })],
      [
        many('unseen', 'What can you not see from here?', ['What it cost them', 'Help or money they had', 'How long it took', 'Their bad days', 'What they gave up'], { eg: 'Help or money they had' }),
        write('want', 'What do you want that this reminds you of?', { tip: 'Look behind the thing itself.', eg: 'Not the house. A table with people round it.' }),
      ],
      [write('step', 'What small step towards that could you take this week?', { eg: 'Ask two friends for soup on Thursday, in my small kitchen.' })],
    ],
    go: {
      title: 'Back to your own life',
      rows: [
        { label: 'What you want', from: 'want' },
        { label: 'Your step', from: 'step' },
        { label: 'If it started on your phone', text: 'Mute that account for a week. You do not have to tell anyone.' },
      ],
      askInDays: 6,
    },
    after: [[
      one('did', 'Did you take the step?', ['Yes', 'Partly', 'No, I kept comparing'], { eg: 'Yes' }),
      write('noticed', 'What was it like?', { optional: true, eg: 'We were five at a table for three. Nobody looked at the curtains.' }),
    ]],
    found: {
      title: 'Your own way',
      rows: [
        { label: 'What you want', from: 'want' },
        { label: 'Did you take the step?', from: 'did' },
        { label: 'What it was like', from: 'noticed' },
      ],
      next: {
        by: 'did',
        texts: [
          'What would the next step be? Take it before you look at anyone else’s.',
          'That is still in your own direction. Finish the other part when you can.',
          'It happens to everyone. Notice when it is worst, such as late in the evening, and put your phone in another room then.',
        ],
      },
    },
  },
  {
    id: 'imposter-check',
    toolType: 'imposter_check',
    why: 'If you feel like a fraud, you put your successes down to luck and your mistakes down to yourself. Here you put both in the same list.',
    scene: 'Kofi has had his job for a year. Each Monday he is afraid that someone will notice he does not belong there.',
    careful: 'If people at work or college treat you as if you do not belong, the problem may be there and not in you. Talk to someone you trust about it.',
    basis: 'CBT, and research on imposter feelings',
    ask: [
      [write('moment', 'When do you feel like a fraud?', { eg: 'Before the Monday meeting, when they ask what I think.' })],
      [
        write('facts', 'How did you really get here?', { tip: 'Luck may be on the list. Then write down what you did with it.', eg: 'I applied twice. I passed the trial month. My manager asked me to stay.' }),
        write('learn', 'What are you still learning?', { tip: 'Learning is not the same as pretending.', eg: 'Budgets. I nod, and look it up afterwards.' }),
      ],
      [write('open', 'What could you ask or admit this week?', { eg: 'Ask Ravi: “Can you go through the budget with me once?”' })],
    ],
    go: {
      title: 'For that moment',
      rows: [
        { label: 'How you got here', from: 'facts' },
        { label: 'What you are learning', from: 'learn' },
        { label: 'What you will ask', from: 'open' },
        { label: 'If someone praises you', text: '“Thank you.” And then nothing else.' },
      ],
      askInDays: 7,
    },
    after: [[
      one('did', 'Did you ask, or admit it?', ['Yes, and it was fine', 'Yes, and it was awkward', 'Not yet'], { eg: 'Yes, and it was fine' }),
      write('noticed', 'What did you find out?', { optional: true, eg: 'He did not understand half of it either in his first year.' }),
    ]],
    found: {
      title: 'What you found out',
      rows: [
        { label: 'Did you ask?', from: 'did' },
        { label: 'What you found out', from: 'noticed' },
        { label: 'How you got here', from: 'facts' },
      ],
      next: {
        by: 'did',
        texts: [
          'Ask one more thing next week. People who ask questions usually look interested, not stupid.',
          'Awkward is not the same as found out. You are still there, and now you know more.',
          'Begin with the person you are least afraid of, and by message if that is easier.',
        ],
      },
    },
  },
  {
    id: 'social-confidence',
    toolType: 'social_confidence',
    why: 'Confidence with people comes after you do it, and not before. Take one small step, and find out what really happens.',
    scene: 'Freya eats lunch on her own at work. She would like to talk to the woman at the next desk, but is afraid of going red.',
    careful: 'If fear of other people keeps you from work, school or seeing friends, a therapist can help you with it step by step.',
    basis: 'Behavioural experiments, from CBT',
    ask: [
      [one('step', 'What small step would you like to try?', ['Say hello to a neighbour', 'Ask a question in a group', 'Start a chat with someone at work', 'Say yes to an invitation', 'Give my opinion once'], { own: true, eg: 'Start a chat with someone at work' })],
      [
        write('fear', 'What do you think will happen?', { eg: 'I will go red, and she will look at her phone.' }),
        write('outside', 'What will you look at, instead of at yourself?', { tip: 'When you watch yourself, you feel more nervous.', eg: 'What she is drinking. What she says about her weekend.' }),
      ],
      [when('when', 'When will you try it?')],
    ],
    go: {
      title: 'One small step',
      rows: [
        { label: 'What you will do', from: 'step' },
        { label: 'What to look at', from: 'outside' },
        { label: 'If you go red or your voice shakes', text: 'Carry on. Most people do not notice, and the others usually feel for you.' },
      ],
      askAfter: 60,
    },
    after: [[
      write('happened', 'What really happened?', { eg: 'I did go red. She told me about her dog for five minutes.' }),
      one('did', 'How was it, compared with what you feared?', ['Better', 'About the same', 'Worse', 'I did not try it'], { eg: 'Better' }),
    ]],
    found: {
      title: 'What really happened',
      rows: [
        { label: 'What you expected', from: 'fear' },
        { label: 'What happened', from: 'happened' },
        { label: 'How it was', from: 'did' },
      ],
      next: {
        by: 'did',
        texts: [
          'Do it again with someone else, before your mind decides that it was luck.',
          'And you got through it. Do the same step twice more. It usually gets easier.',
          'That took courage. Go one step smaller next time, with someone you already like.',
          'Then the step was too big for that day. Halve it, and choose a new time.',
        ],
      },
    },
  },
];
