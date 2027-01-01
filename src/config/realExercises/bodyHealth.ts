import { many, one, when, write, type RealExercise } from './types';

const EATING = 'If food or weight takes up most of your day, or if you make yourself sick, go without food or feel faint, please see a doctor soon. Do this together with them.';
const PAIN = 'New, sudden or much stronger symptoms need a doctor, and not an exercise.';

/** Body image and food, long-term illness and pain. */
export const BODY_HEALTH_EXERCISES: RealExercise[] = [
  {
    id: 'body-neutral',
    toolType: 'lib_body_neutral',
    why: 'You do not have to love your body. It is enough if you stop looking at it only from outside. In a trial, women who wrote about what their bodies could do felt better in them afterwards.',
    scene: 'Karin has been unhappy with her body for as long as she can remember. Tonight she does not write about how it looks, but about what it did today.',
    careful: EATING,
    basis: 'Research on what the body can do (Expand Your Horizon)',
    ask: [
      [write('did', 'What did your body make possible today?', { tip: 'Not how well. Only what.', eg: 'It carried the shopping up. It smelled the rain.' })],
      [
        write('people', 'How does your body connect you with others?', { eg: 'Lina falls asleep on my arm.' }),
        write('hard', 'What does it manage although it is hard?', { optional: true, eg: 'Getting up with that knee.' }),
      ],
      [write('give', 'What does it need from you tonight?', { eg: 'Warm socks and going to bed at ten.' })],
    ],
    found: {
      title: 'Your body, from inside',
      rows: [
        { label: 'What it made possible', from: 'did' },
        { label: 'With others', from: 'people' },
        { label: 'What it manages', from: 'hard' },
        { label: 'What it needs', from: 'give' },
      ],
      next: { texts: ['Do it three times this week, each time with something new. If a mean thought about your looks comes in between, let it pass, and write the next sentence.'] },
    },
  },
  {
    id: 'food-hunger-check',
    toolType: 'lib_food_hunger_check',
    why: 'If you have dieted a lot, or eaten a lot against feelings, hunger can get very quiet. You can learn to hear it again. This is not about eating less. It is about noticing.',
    scene: 'Milena often eats standing up after work, and so fast that she does not taste anything. Today she stops for a moment before dinner.',
    careful: EATING,
    basis: 'Mindful and intuitive eating',
    ask: [
      [
        one('before', 'Before the meal, how hungry are you?', ['Hardly at all', 'A little', 'Properly hungry', 'So hungry that I am shaky'], { eg: 'So hungry that I am shaky' }),
        one('else', 'Is there something else as well?', ['No, only hunger', 'Tired', 'Stressed', 'Lonely', 'Bored'], { own: true, eg: 'Stressed' }),
      ],
      [write('meal', 'How could you make this meal a little calmer?', { hint: 'Sitting down, without a screen, the first three bites slowly.', eg: 'Phone in the hall. Sit at the table, not at the counter.' })],
    ],
    go: {
      title: 'Eat, and notice',
      rows: [
        { label: 'Your hunger', from: 'before' },
        { label: 'What makes it calmer', from: 'meal' },
        { label: 'You may always eat', text: 'If you are hungry, eat enough. If you are sad as well, you may still eat, and then look after the sadness.' },
      ],
      askInDays: 1,
    },
    after: [[
      one('was', 'How did you feel afterwards?', ['Comfortable', 'Still hungry', 'Too full', 'I could not tell'], { eg: 'Comfortable' }),
      write('noticed', 'What did you notice?', { optional: true, eg: 'I only taste things once I sit down.' }),
    ]],
    found: {
      title: 'What you noticed',
      rows: [
        { label: 'Before', from: 'before' },
        { label: 'Afterwards', from: 'was' },
        { label: 'What you noticed', from: 'noticed' },
      ],
      next: {
        by: 'was',
        texts: [
          'Remember how that feels. Do the same with one meal a day.',
          'Then eat some more. Still being hungry is a good reason to.',
          'That happens to everyone. Often the gap before it was too long. Do not leave out the next meal.',
          'That is quite normal at the start. Regular mealtimes help the signals to come back.',
        ],
      },
    },
  },
  {
    id: 'food-rules',
    toolType: 'lib_food_rules',
    why: 'Strict rules about food sound like safety. But whatever is forbidden gets louder, and in the end the rule decides whether you go to the party. Pick one, and loosen it a little.',
    scene: 'Jess has not eaten in front of colleagues for two years. She leaves before lunch, although she would like to sit with them.',
    careful: 'If you have or had an eating disorder, do this with your treatment team. If you have an allergy or a medical diet, keep to it.',
    basis: 'CBT for eating disorders (CBT-E)',
    ask: [
      [write('rule', 'What rule do you have about food?', { hint: 'One of the easier ones.', eg: 'Never eat in front of others.' })],
      [
        write('cost', 'What does the rule cost you?', { eg: 'I have been leaving before lunch for two years.' }),
        write('fear', 'What are you afraid of if you break it?', { eg: 'That everyone will stare at my plate.' }),
      ],
      [
        write('test', 'How could you loosen it a little?', { eg: 'Eat a sandwich next to Mai on Thursday.' }),
        when('when', 'When will you try it?'),
      ],
    ],
    go: {
      title: 'A little looser',
      rows: [
        { label: 'You will', from: 'test' },
        { label: 'What you are afraid of', from: 'fear' },
        { label: 'Afterwards', text: 'Do not make up for it. No skipping, no extra exercise. Otherwise the rule has won after all.' },
      ],
      askAfter: 120,
    },
    after: [[
      one('was', 'Did what you feared happen?', ['No', 'A little', 'Yes', 'I did not do it'], { eg: 'No' }),
      write('noticed', 'What happened?', { optional: true, eg: 'She talked about her landlord the whole time.' }),
    ]],
    found: {
      title: 'What happened to the rule',
      rows: [
        { label: 'The rule', from: 'rule' },
        { label: 'Did it happen?', from: 'was' },
        { label: 'What happened', from: 'noticed' },
      ],
      next: {
        by: 'was',
        texts: [
          'Do the same thing again this week. Once can be luck.',
          'And you got through it. Do it again, so that your body can believe it, too.',
          'That was hard. Tell someone about it today. Next time choose a smaller step, or have someone beside you.',
          'Then the rule is stronger than an exercise. That is a good reason to talk to a doctor or an eating disorder service.',
        ],
      },
    },
  },
  {
    id: 'body-comparison-pause',
    toolType: 'lib_body_comparison_pause',
    why: 'You compare your body from the inside, on a Tuesday, with somebody else’s best photo. You cannot win that. You can only stop playing.',
    scene: 'Moritz scrolls through photos of other people in bed every night. Afterwards he likes himself a little less.',
    careful: EATING,
    basis: 'CBT for body image',
    ask: [
      [one('where', 'Where do you compare yourself most?', ['On my phone', 'At the gym or pool', 'In changing rooms', 'With friends', 'In old photos'], { own: true, eg: 'On my phone' })],
      [
        write('after', 'How are you afterwards?', { eg: 'I pull my jumper down, and do not want to go out.' }),
        write('less', 'What could you see less of?', { eg: 'Two accounts. I know exactly which ones.' }),
      ],
      [write('instead', 'What will you look at when you catch yourself?', { tip: 'The colour of something, the face and not the figure.', eg: 'What she is laughing about.' })],
    ],
    go: {
      title: 'Look somewhere else',
      rows: [
        { label: 'Where it happens', from: 'where' },
        { label: 'You will see less of', from: 'less' },
        { label: 'When you catch yourself', from: 'instead' },
      ],
      askInDays: 4,
    },
    after: [[
      one('was', 'What has changed?', ['I compare less', 'I notice it sooner', 'Nothing yet'], { eg: 'I notice it sooner' }),
      write('noticed', 'What did you see instead?', { optional: true, eg: 'That she has the same laugh as my aunt.' }),
    ]],
    found: {
      title: 'Looking somewhere else',
      rows: [
        { label: 'What you see less of', from: 'less' },
        { label: 'What has changed', from: 'was' },
        { label: 'What you saw instead', from: 'noticed' },
      ],
      next: {
        by: 'was',
        texts: [
          'Go through your phone once a month, and throw out whatever makes you small.',
          'That is the beginning. If you notice it, you can already turn your head.',
          'Did you really mute them? Do it now, it takes ten seconds. If you think about your body all day, talk to someone about it.',
        ],
      },
    },
  },
  {
    id: 'body-checking',
    toolType: 'body_checking',
    why: 'You look in the mirror to calm down. But the more closely you look, the more you find. In an experiment, women who studied their bodies critically in the mirror were less happy with them straight afterwards.',
    scene: 'On her way to work, Lotte looks at herself in every shop window. Each time she finds something else that she does not like.',
    careful: EATING,
    basis: 'CBT for eating disorders and body image',
    ask: [
      [many('ways', 'What do you do?', ['Look in the mirror again and again', 'Weigh myself often', 'Pinch or measure', 'Ask others', 'Hide under clothes', 'Avoid mirrors and photos'], { eg: 'Look in the mirror again and again' })],
      [
        write('which', 'Which one will you do less often?', { eg: 'Every shop window on the way to work.' }),
        write('how', 'How exactly?', { tip: 'For example once in the morning instead of ten times.', eg: 'Walk on the other side, where there are only hedges.' }),
      ],
      [write('instead', 'What will you do when it pulls at you?', { eg: 'Count dogs.' })],
    ],
    go: {
      title: 'Check a little less',
      rows: [
        { label: 'You will do less of', from: 'which' },
        { label: 'How', from: 'how' },
        { label: 'When it pulls at you', from: 'instead' },
        { label: 'At first', text: 'You may feel more uneasy for a few days. That is part of it, and it passes.' },
      ],
      askInDays: 3,
    },
    after: [[
      one('was', 'How did it go?', ['I checked less', 'Some days', 'Not yet'], { eg: 'Some days' }),
      write('noticed', 'What did you do with the time?', { optional: true, eg: 'Four dogs. One had a jumper on.' }),
    ]],
    found: {
      title: 'Checking less',
      rows: [
        { label: 'What you did less of', from: 'which' },
        { label: 'How it went', from: 'was' },
        { label: 'What you did with the time', from: 'noticed' },
      ],
      next: {
        by: 'was',
        texts: [
          'Now take the next one from your list.',
          'What was different on the good days? Do more of that.',
          'Make it smaller: one mirror, one morning. If you cannot stop at all, that is a sign that you deserve help with it.',
        ],
      },
    },
  },
  {
    id: 'ed-support-plan',
    toolType: 'ed_support_plan',
    why: 'An eating disorder likes to be secret. The first sentence to another person is often the hardest part of getting better, and also the most important. You do not have to be “ill enough” for it.',
    scene: 'Carina thinks about food all day, and hides how little or how much she eats. So far she has not told anyone.',
    careful: 'Fainting, chest pain, a very slow or uneven heartbeat, being sick again and again, or not being able to drink: that is an emergency. Get medical help today.',
    basis: 'NICE guideline on eating disorders',
    ask: [
      [write('see', 'What worries you?', { hint: 'About yourself, or about somebody else. You do not need any numbers.', eg: 'I think about food from morning till night, and I lie about it.' })],
      [
        write('who', 'Who could be the first to know?', { eg: 'My older cousin.' }),
        write('say', 'What will your first sentence be?', { eg: 'I have a problem with eating, and I do not want to do it on my own.' }),
      ],
      [write('help', 'Which professional will you go to?', { tip: 'A doctor, or a helpline for eating disorders.', eg: 'Our doctor. My cousin will come with me.' })],
    ],
    go: {
      title: 'Not a secret any more',
      rows: [
        { label: 'You will tell', from: 'who' },
        { label: 'You will say', from: 'say' },
        { label: 'Then', from: 'help' },
        { label: 'If a doctor does not take it seriously', text: 'Say, “I would like a referral to an eating disorder service.” Or go to a different doctor. Your weight does not decide whether you may have help.' },
      ],
      askInDays: 3,
    },
    after: [[
      one('was', 'What have you done?', ['I told someone', 'I made an appointment', 'Both', 'Not yet'], { eg: 'I told someone' }),
      write('noticed', 'What was the reaction?', { optional: true, eg: 'She was quiet, and then she said, “I am glad.”' }),
    ]],
    found: {
      title: 'Your first step',
      rows: [
        { label: 'Who you told', from: 'who' },
        { label: 'What you did', from: 'was' },
        { label: 'What the reaction was', from: 'noticed' },
      ],
      next: {
        by: 'was',
        texts: [
          'That took courage. Now make the appointment, best of all together, and this week.',
          'Good. Write down three things you want to say, and take someone with you.',
          'You have done the hardest part. The part of you that wants to cancel will get loud. Go anyway.',
          'It is all right to be afraid. Would it be easier in writing? You can also send this page.',
        ],
      },
    },
  },
  {
    id: 'regular-eating',
    toolType: 'regular_eating',
    why: 'If you go for too long without eating, your body fetches it back later, and all at once. Eating regularly is one of the first steps in treating binges. It is about times, and not about amounts.',
    scene: 'Jan skips lunch, and comes home so hungry that he cannot stop eating. Afterwards he plans to eat less tomorrow, and it starts again.',
    careful: 'Do this with a doctor or your team if you are being treated for an eating disorder, are losing weight or have diabetes.',
    basis: 'CBT for eating disorders (CBT-E)',
    ask: [
      [write('times', 'When will you eat tomorrow?', { tip: 'Three meals and two or three snacks, never much more than four hours apart.', eg: '8, 11, 1, 4, 7. Something small at 9.' })],
      [
        write('risk', 'When is it hardest to keep to it?', { eg: 'At four, when I come home, and nobody is there.' }),
        write('help', 'What helps at that time?', { eg: 'Eat before I leave work. Ring Jo on the way.' }),
      ],
    ],
    go: {
      title: 'Your times for tomorrow',
      rows: [
        { label: 'You will eat at', from: 'times' },
        { label: 'The hardest time', from: 'risk' },
        { label: 'What helps then', from: 'help' },
        { label: 'If it goes wrong', text: 'Eat again at the next time, as planned. Do not make up for anything. That is the most important rule.' },
      ],
      askInDays: 1,
    },
    after: [[
      one('was', 'How did the times go?', ['Mostly as planned', 'Some of them', 'Hardly at all'], { eg: 'Some of them' }),
      write('noticed', 'What did you notice?', { optional: true, eg: 'The evening was calmer than usual.' }),
    ]],
    found: {
      title: 'A day with times',
      rows: [
        { label: 'Your times', from: 'times' },
        { label: 'How it went', from: 'was' },
        { label: 'What you noticed', from: 'noticed' },
      ],
      next: {
        by: 'was',
        texts: [
          'The same again tomorrow. It takes a few weeks until your body believes that there will always be something.',
          'Keep the ones that worked, and add one more tomorrow.',
          'Start with one single time that is always the same, such as breakfast. If you cannot do it, that is not a weakness. Get help with it.',
        ],
      },
    },
  },
  {
    id: 'new-food-steps',
    toolType: 'new_food_steps',
    why: 'Some people are not fussy. Certain smells, textures or colours are really unbearable for them, or they once choked. Pressure makes it worse. Tiny steps from something safe to something similar can help.',
    scene: 'Finn eats about six things, and plain pasta is one of them. New foods make him feel sick before he has even tasted them.',
    careful: 'If you are losing weight, eat only very few things or are short of nutrients, see a doctor. It may be ARFID, and there is help for it.',
    basis: 'Gradual steps, from treatment for restricted eating',
    ask: [
      [
        write('safe', 'What can you eat without any trouble?', { eg: 'Plain pasta. One particular brand of crisps.' }),
        write('near', 'What is very similar to it?', { tip: 'Another shape, another brand, a tiny bit of something on it.', eg: 'The same pasta, but in spirals.' }),
      ],
      [one('step', 'What will your step be?', ['Have it on the table', 'Touch or smell it', 'Lick it', 'Take one small bite', 'Eat a little of it'], { hint: 'All of these count.', eg: 'Take one small bite' })],
      [when('when', 'When will you try it?', { hint: 'Not when you are starving, and not with people who comment on it.' })],
    ],
    go: {
      title: 'A tiny step',
      rows: [
        { label: 'Your new food', from: 'near' },
        { label: 'Your step', from: 'step' },
        { label: 'Have beside it', from: 'safe' },
        { label: 'You may stop', text: 'You may spit it out. That is not failing. It is information.' },
      ],
      askAfter: 60,
    },
    after: [[
      one('was', 'How was it?', ['It was all right', 'Unpleasant, but I did it', 'Not possible today'], { eg: 'Unpleasant, but I did it' }),
      write('noticed', 'What bothered you, or did not?', { optional: true, eg: 'It was the grooves. The taste was fine.' }),
    ]],
    found: {
      title: 'Your step',
      rows: [
        { label: 'What you tried', from: 'near' },
        { label: 'How it was', from: 'was' },
        { label: 'What you noticed', from: 'noticed' },
      ],
      next: {
        by: 'was',
        texts: [
          'Do the same again a few times before you go further. Many people need ten tries or more until something is familiar.',
          'Stay on this step until it gets boring. Boring is the goal.',
          'Then go back a step. Just having it on the table is a real step.',
        ],
      },
    },
  },
  {
    id: 'health-pain-diary',
    toolType: 'lib_health_pain_diary',
    why: 'When you are in pain, one bad day looks like all the others. If you write things down for a week, you often see that something makes a difference. It is not to prove that the pain is real. It is.',
    scene: 'Birgit has had back pain for years, and every day feels the same to her. For one week she writes down what came before it got worse.',
    careful: PAIN,
    basis: 'Pain management programmes',
    ask: [
      [
        one('today', 'How was the pain today?', ['There, but I could forget it', 'It got in the way', 'It decided the day'], { eg: 'It got in the way' }),
        write('worse', 'What did you do before it got worse?', { eg: 'Sat for two hours without getting up.' }),
      ],
      [
        write('better', 'When was it a little easier?', { eg: 'While I was on the phone to my brother.' }),
        write('try', 'What do you want to try out tomorrow because of that?', { eg: 'Get up every half hour. Ring him while I walk.' }),
      ],
    ],
    go: {
      title: 'Tomorrow, a little different',
      rows: [
        { label: 'What makes it worse', from: 'worse' },
        { label: 'What makes it easier', from: 'better' },
        { label: 'You will try', from: 'try' },
      ],
      askInDays: 1,
    },
    after: [[
      one('was', 'Did it make a difference?', ['Yes', 'Perhaps', 'No'], { eg: 'Perhaps' }),
      write('noticed', 'What did you notice?', { optional: true, eg: 'I was less stiff in the evening.' }),
    ]],
    found: {
      title: 'What makes a difference',
      rows: [
        { label: 'You tried', from: 'try' },
        { label: 'Did it make a difference?', from: 'was' },
        { label: 'What you noticed', from: 'noticed' },
      ],
      next: {
        by: 'was',
        texts: [
          'Keep it for a week, and show your doctor or physiotherapist.',
          'One day is not enough to know. Do the same for three more days.',
          'That is also worth knowing. Try one other thing tomorrow. After a week, stop writing, so that you are not watching the pain all the time.',
        ],
      },
    },
  },
  {
    id: 'health-boom-bust',
    toolType: 'lib_health_boom_bust',
    why: 'On a good day you do everything that has been left lying. Then you lie down for three days. It is so understandable, and it makes your good days rarer. Find an amount that also works on a bad day.',
    scene: 'Gerd loves his garden. On good days he works in it for three hours, and then he has to lie down for two days.',
    careful: 'With ME/CFS or long Covid, stay below your limit, and do not raise it step by step on your own. Plan it with a professional.',
    basis: 'Pacing, from pain and fatigue care',
    ask: [
      [write('activity', 'Which activity do you often overdo?', { eg: 'The garden.' })],
      [
        write('good', 'How long do you do it on a good day?', { eg: 'Three hours, and then I cannot walk.' }),
        write('base', 'How long would be all right, even on a bad day?', { tip: 'Rather too little.', eg: 'Fifteen minutes.' }),
      ],
      [write('stop', 'How will you manage to stop?', { hint: 'That is the hard part.', eg: 'Timer in my pocket. The chair is already out there.' })],
    ],
    go: {
      title: 'The same amount every day',
      rows: [
        { label: 'You will do', from: 'activity' },
        { label: 'For', from: 'base' },
        { label: 'You will stop by', from: 'stop' },
        { label: 'On a good day', text: 'Stop as well. That is exactly the day when it counts.' },
      ],
      askInDays: 5,
    },
    after: [[
      one('was', 'Were you able to stop in time?', ['Mostly', 'Not on good days', 'It was still too much'], { eg: 'Not on good days' }),
      write('noticed', 'How were the days afterwards?', { optional: true, eg: 'No day in bed this week. The hedge is only half done.' }),
    ]],
    found: {
      title: 'Your steady amount',
      rows: [
        { label: 'Your amount', from: 'base' },
        { label: 'Did you stop?', from: 'was' },
        { label: 'The days afterwards', from: 'noticed' },
      ],
      next: {
        by: 'was',
        texts: [
          'Keep it like this for two weeks. After that, talk to your physiotherapist or doctor about whether a little more is right for you.',
          'It is like that for nearly everybody. Ask someone to fetch you when the time is up.',
          'Halve it. That is not a step backwards. It is where you can start.',
        ],
      },
    },
  },
  {
    id: 'pacing-plan',
    toolType: 'pacing_plan',
    why: 'Most people rest when they cannot go on. Then it is too late. If you rest before, you get through the day with the same strength, and have some left in the evening.',
    scene: 'Lea has a long illness that takes away her strength. By the evening there is nothing left for her son Milo.',
    careful: 'With ME/CFS or long Covid, plan your limits with a professional, and do not push past them.',
    basis: 'Pacing, from pain and fatigue care',
    ask: [
      [write('must', 'What has to be done tomorrow?', { hint: 'Honestly: no more than three things.', eg: 'Pharmacy. Cook. Fetch Milo.' })],
      [
        write('split', 'Which of these can you cut into pieces, or give to someone?', { eg: 'Cut the vegetables in the morning, sitting down. Milo can come home with Tess.' }),
        write('rest', 'When will you rest, before you need it?', { eg: 'At eleven and at three, lying down for twenty minutes, curtains closed.' }),
      ],
      [write('nice', 'What do you want to have strength left for?', { eg: 'Reading to Milo in the evening.' })],
    ],
    go: {
      title: 'Tomorrow, in pieces',
      rows: [
        { label: 'What has to be done', from: 'must' },
        { label: 'In pieces', from: 'split' },
        { label: 'You will rest', from: 'rest' },
        { label: 'What for', from: 'nice' },
      ],
      askInDays: 1,
    },
    after: [[
      one('was', 'Did you rest before it was too late?', ['Yes', 'Once', 'No'], { eg: 'Once' }),
      write('noticed', 'How was your evening?', { optional: true, eg: 'I read two chapters, and he fell asleep first.' }),
    ]],
    found: {
      title: 'A day in pieces',
      rows: [
        { label: 'What for', from: 'nice' },
        { label: 'Did you rest in time?', from: 'was' },
        { label: 'Your evening', from: 'noticed' },
      ],
      next: {
        by: 'was',
        texts: [
          'Put these breaks into your week like appointments.',
          'Set an alarm for the second one. The body only reports when it is too late.',
          'What came in between? Cross out one thing from the list tomorrow before you begin.',
        ],
      },
    },
  },
  {
    id: 'health-diagnosis-feelings',
    toolType: 'lib_health_diagnosis_feelings',
    why: 'A diagnosis takes a minute. After that, you are supposed to go home and carry on. Everything that you feel has a place here, relief as well. You do not have to be brave.',
    scene: 'Miriam has known the name of her illness since yesterday. She has been tired for years, and to her surprise she is also relieved.',
    careful: 'If you do not want to live with this diagnosis, tell someone today, and use Get help now. The first weeks are the darkest.',
    basis: 'Support after a serious diagnosis',
    ask: [
      [many('feel', 'What is there?', ['Shock', 'Fear', 'Anger', 'Sadness', 'Relief', 'Nothing at all'], { eg: 'Relief' })],
      [
        write('lost', 'What has it already changed?', { eg: 'I do not know if I can plan anything for the summer.' }),
        write('know', 'What do you need to know first?', { tip: 'Only one question.', eg: 'Can I go on working?' }),
      ],
      [
        write('tell', 'Who do you want to know, and what should they do?', { eg: 'Kim. She should not google. She should come round.' }),
        write('stop', 'What will you leave for later?', { optional: true, eg: 'The forums. And telling my mother.' }),
      ],
    ],
    go: {
      title: 'For the next few days',
      rows: [
        { label: 'Your first question', from: 'know' },
        { label: 'Who should know', from: 'tell' },
        { label: 'For later', from: 'stop' },
      ],
      askInDays: 4,
    },
    after: [[
      one('was', 'How are you now?', ['A little steadier', 'It comes in waves', 'Worse'], { eg: 'It comes in waves' }),
      write('noticed', 'What helped?', { optional: true, eg: 'Kim brought soup, and talked about her awful date.' }),
    ]],
    found: {
      title: 'After the diagnosis',
      rows: [
        { label: 'What was there', from: 'feel' },
        { label: 'How you are now', from: 'was' },
        { label: 'What helped', from: 'noticed' },
      ],
      next: {
        by: 'was',
        texts: [
          'Now is a good time to take your question to your care team, in writing.',
          'That is how it goes for most people. A wave does not mean that you are going backwards.',
          'Do not carry this alone. Ask your care team if somebody there supports people after a diagnosis, or see your doctor.',
        ],
      },
    },
  },
  {
    id: 'health-appointment-notes',
    toolType: 'lib_health_appointment_notes',
    why: 'You wait for weeks, then you have ten minutes, and in the corridor you remember what you wanted to ask. People who prepare their questions ask more of them.',
    scene: 'Ralf has been exhausted since August. At his last appointment he forgot half of what he wanted to ask.',
    basis: 'Research on preparing for appointments (Cochrane review)',
    ask: [
      [write('main', 'What should be different after this appointment?', { eg: 'I want to know why I am so tired.' })],
      [
        write('story', 'What do you want to say first?', { tip: 'Since when, how often, what you can no longer do.', eg: 'Since August. Every day. I can no longer walk up to the third floor.' }),
        write('ask', 'What two questions will you ask?', { eg: 'What could it be? What happens if we wait?' }),
      ],
      [when('when', 'When is the appointment?')],
    ],
    go: {
      title: 'To take with you',
      rows: [
        { label: 'What it is about', from: 'main' },
        { label: 'Say first', from: 'story' },
        { label: 'Ask', from: 'ask' },
        { label: 'Before you leave', text: '“Let me say it in my own words, to see if I have understood it.” And, “What is the next step, and when?”' },
      ],
      askAfter: 120,
    },
    after: [[
      one('was', 'Did you get an answer?', ['Yes', 'Partly', 'No'], { eg: 'Partly' }),
      write('noticed', 'What was agreed?', { optional: true, eg: 'Blood test on Monday. She will ring on Thursday.' }),
    ]],
    found: {
      title: 'After the appointment',
      rows: [
        { label: 'What it was about', from: 'main' },
        { label: 'Did you get an answer?', from: 'was' },
        { label: 'What was agreed', from: 'noticed' },
      ],
      next: {
        by: 'was',
        texts: [
          'Write down what was said while it is fresh, and put the next date in your diary.',
          'Write down what is still open, and ask about it by phone or in writing. You are allowed to do that.',
          'You may ask again, bring someone along, or ask for a second opinion. You know your body best.',
        ],
      },
    },
  },
  {
    id: 'prepare-for-appointment',
    toolType: 'prepare_for_appointment',
    why: 'Being afraid of an examination or a treatment is not childish. Somebody touches you, and you are not in control. You can take some of it back, by saying beforehand what you need.',
    scene: 'Silke has to have a scan, and has to lie in a narrow tube for it. She has already put it off once because she was afraid.',
    careful: 'Do not cancel an important appointment because of fear. Ring them, and tell them that you are afraid.',
    basis: 'Preparation for medical procedures, and trauma-informed care',
    ask: [
      [write('what', 'What is going to be done?', { eg: 'A scan, in the tube.' })],
      [
        write('worst', 'What is the worst part of it for you?', { eg: 'That I cannot get out.' }),
        many('need', 'What would help?', ['Someone with me', 'Explain before you touch me', 'A sign for stop', 'Music', 'A longer appointment', 'A particular person or gender'], { eg: 'A sign for stop' }),
      ],
      [write('after', 'What will you do afterwards for yourself?', { eg: 'Cake with Nina. Nobody asks me anything before the cake.' })],
    ],
    go: {
      title: 'Tell them this',
      rows: [
        { label: 'You can say', text: '“I am very nervous about this. It helps me if we agree on a few things first.”' },
        { label: 'The worst part', from: 'worst' },
        { label: 'What helps', from: 'need' },
        { label: 'Afterwards', from: 'after' },
      ],
      askInDays: 7,
    },
    after: [[
      one('was', 'How was it?', ['Better than I feared', 'Hard, but I did it', 'I did not go', 'It is still to come'], { eg: 'Hard, but I did it' }),
      write('noticed', 'What helped most?', { optional: true, eg: 'She counted out loud for me.' }),
    ]],
    found: {
      title: 'What helps you',
      rows: [
        { label: 'What helps', from: 'need' },
        { label: 'How it was', from: 'was' },
        { label: 'What helped most', from: 'noticed' },
      ],
      next: {
        by: 'was',
        texts: [
          'Remember that for the next time. Your fear is not a good fortune teller.',
          'That is courage. Ask them to write in your notes what helped.',
          'Ring them today, and make a new appointment. Say that you were afraid. They know that. Take someone with you.',
          'Then tell them beforehand what you need. Mostly a phone call is enough.',
        ],
      },
    },
  },
  {
    id: 'health-identity-illness',
    toolType: 'lib_health_identity_illness',
    why: 'At some point everybody asks only about the illness. You do too. But there is still someone there who has nothing to do with it, who has opinions about cheese and knows all the lyrics.',
    scene: 'Ayla has been ill for two years and can no longer stand for long. People ask about her tablets, and nobody asks about her dancing.',
    basis: 'Acceptance and commitment therapy (ACT)',
    ask: [
      [write('still', 'What about you is just as it was?', { eg: 'I still laugh at the wrong moment.' })],
      [
        write('miss', 'What do you miss most?', { eg: 'Dancing.' }),
        write('heart', 'What was the heart of it?', { tip: 'Being with people? Forgetting yourself? Being good at something?', eg: 'Music in my body, and not thinking.' }),
      ],
      [write('way', 'How could you have a little of it, the way things are now?', { eg: 'Sitting down. Loud. With Omar, in the kitchen on Friday.' })],
    ],
    go: {
      title: 'A piece of you',
      rows: [
        { label: 'What is as it was', from: 'still' },
        { label: 'The heart of it', from: 'heart' },
        { label: 'The way things are now', from: 'way' },
      ],
      askInDays: 5,
    },
    after: [[
      one('was', 'Did you do it?', ['Yes', 'In a different way', 'No'], { eg: 'Yes' }),
      write('noticed', 'What was it like?', { optional: true, eg: 'I cried a bit, and then it was good.' }),
    ]],
    found: {
      title: 'A piece of you',
      rows: [
        { label: 'What you missed', from: 'miss' },
        { label: 'Did you do it?', from: 'was' },
        { label: 'What it was like', from: 'noticed' },
      ],
      next: {
        by: 'was',
        texts: [
          'Put it in your diary, every week, like a treatment. It is one.',
          'Being able to do that is a skill in itself. What else could work in a different way?',
          'Perhaps it was too much, or it still hurts too much. Then begin with listening, watching, or telling someone about it.',
        ],
      },
    },
  },
  {
    id: 'living-with-illness',
    toolType: 'living_with_illness',
    why: 'Some of it you cannot change, and some of it you can. When you are ill, you often fight in the wrong place, and have no strength left for the right one.',
    scene: 'Bernd’s illness comes in flare-ups, and he never knows when. He has stopped saying yes to his friends, because he might have to cancel.',
    careful: 'Do not change medicines or treatment without your care team.',
    basis: 'Coping with long-term illness, and ACT',
    ask: [
      [write('hard', 'What is the hardest thing at the moment?', { eg: 'That I never know in the morning how the day will be.' })],
      [
        write('cannot', 'What about it can you not change?', { eg: 'The flare-ups.' }),
        write('can', 'What can you influence?', { eg: 'That I have a plan B, and that people know about it.' }),
      ],
      [write('step', 'What will you do about that this week?', { eg: 'Tell Anna: “I say yes, and I may cancel on the day.”' })],
    ],
    go: {
      title: 'Your strength goes here',
      rows: [
        { label: 'You may stop fighting', from: 'cannot' },
        { label: 'You can influence', from: 'can' },
        { label: 'This week', from: 'step' },
      ],
      askInDays: 6,
    },
    after: [[
      one('was', 'Did it make something easier?', ['Yes', 'A little', 'No'], { eg: 'Yes' }),
      write('noticed', 'What?', { optional: true, eg: 'I cancelled, and she just said “All right, Sunday then.”' }),
    ]],
    found: {
      title: 'Where your strength went',
      rows: [
        { label: 'What you did', from: 'step' },
        { label: 'Did it make it easier?', from: 'was' },
        { label: 'What changed', from: 'noticed' },
      ],
      next: {
        by: 'was',
        texts: [
          'What is the next thing you can influence? Take your time with it.',
          'A little less is a lot when you carry it every day. Do the same again.',
          'Then you may need more than an exercise. Ask your care team about help for the mind as well. That belongs to the treatment.',
        ],
      },
    },
  },
];
