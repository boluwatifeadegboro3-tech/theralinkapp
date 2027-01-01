import { many, one, when, write, type RealExercise } from './types';

const ADVICE = 'If you cannot pay for food, warmth or your home, start with a free debt or welfare advice service. This exercise can wait.';

/** Money worries, and the first weeks after losing a job. */
export const MONEY_EXERCISES: RealExercise[] = [
  {
    id: 'money-face-the-numbers',
    toolType: 'lib_money_face_the_numbers',
    why: 'As long as you do not know the number, it could be any number. Most people feel calmer after looking, even if it is a bad one. You can plan with a number. You cannot plan with a feeling.',
    scene: 'Kim has four unopened envelopes in a drawer, and no longer looks at the banking app. Tonight Kim is going to look, with Sam at the table.',
    careful: ADVICE,
    basis: 'Free debt advice, and CBT for avoidance',
    ask: [
      [write('dread', 'What are you most afraid of finding?', { eg: 'That the card is over three thousand.' })],
      [
        write('gather', 'What will you have in front of you?', { tip: 'Only what you need: one bank statement, the unopened letters.', eg: 'The banking app and the four envelopes from the drawer.' }),
        write('with', 'What would make it easier?', { hint: 'Someone beside you, tea, music.', optional: true, eg: 'Sam at the table. He does not have to say anything.' }),
      ],
      [when('when', 'When will you look?', { hint: 'Twenty minutes. Not late in the evening.' })],
    ],
    go: {
      title: 'Twenty minutes with the numbers',
      rows: [
        { label: 'In front of you', from: 'gather' },
        { label: 'To make it easier', from: 'with' },
        { label: 'Write down three things', text: 'What comes in each month. What has to go out. What you owe, and to whom.' },
        { label: 'Then', text: 'Stop. Today you only look. You do not have to solve it.' },
      ],
      askAfter: 30,
    },
    after: [[
      one('was', 'What was it like?', ['Better than I feared', 'About what I expected', 'Worse than I feared', 'I have not looked yet'], { eg: 'About what I expected' }),
      write('noticed', 'What do you know now?', { optional: true, eg: 'It is 2,640. Two of the letters were the same letter.' }),
    ]],
    found: {
      title: 'You looked',
      rows: [
        { label: 'What you were afraid of', from: 'dread' },
        { label: 'What it was like', from: 'was' },
        { label: 'What you know now', from: 'noticed' },
      ],
      next: {
        by: 'was',
        texts: [
          'Look again on the same day next week. Ten minutes is enough, and it keeps the fear from growing back.',
          'Now you have something to work with. If there are debts, put them in order next, with “Which debts come first”.',
          'That was brave. Do not carry it alone: ring a free debt advice service this week. They see numbers like yours every day.',
          'Open one envelope. Only one. Or ask someone to open it, and to tell you what is in it.',
        ],
      },
    },
  },
  {
    id: 'money-priority-debts',
    toolType: 'lib_money_priority_debts',
    why: 'Those who write the angriest letters are often not the ones you have to pay first. What counts is what can happen: losing your home, your heating or your freedom comes before a credit card.',
    scene: 'Nadine is behind with the electricity, a credit card and the payments for her sofa. The sofa shop writes the angriest letters.',
    careful: 'The rules are different in every country. Check the order with a free debt adviser before you decide to stop paying anything.',
    basis: 'How debt advisers sort priority debts',
    ask: [
      [many('first', 'Are you behind with any of these?', ['Rent or mortgage', 'Electricity, gas or water', 'Tax', 'Court fines', 'Child support', 'None of these'], { hint: 'These usually come first.', eg: 'Electricity, gas or water' })],
      [
        write('other', 'What else do you owe?', { tip: 'Cards, loans, shops, friends.', eg: 'Credit card, the sofa, two hundred to my cousin.' }),
        write('call', 'Who will you contact first?', { eg: 'The electricity company.' }),
      ],
      [when('when', 'When will you contact them?')],
    ],
    go: {
      title: 'The most important one first',
      rows: [
        { label: 'Comes first', from: 'first' },
        { label: 'Can wait a little', from: 'other' },
        { label: 'You will contact', from: 'call' },
        { label: 'What you can say', text: '“I am behind, and I want to pay. This is what I can manage each month. What can we agree?” Ask for it in writing.' },
      ],
      askAfter: 60,
    },
    after: [[
      one('was', 'How did it go?', ['We agreed on something', 'They want more details', 'They said no', 'I have not done it yet'], { eg: 'We agreed on something' }),
      write('noticed', 'What was said?', { optional: true, eg: 'Thirty a month, and they will not cut us off. She asked if I was all right.' }),
    ]],
    found: {
      title: 'The first step with your debts',
      rows: [
        { label: 'Who you contacted', from: 'call' },
        { label: 'How it went', from: 'was' },
        { label: 'What was said', from: 'noticed' },
      ],
      next: {
        by: 'was',
        texts: [
          'Write down the date and the name of the person. Then the next one on the list.',
          'Send only what they ask for, and keep a copy. If a form is too much, an adviser can fill it in with you.',
          'A no on the phone is not the end. A debt adviser can speak to them for you, and it often goes differently.',
          'Many people cannot make that call. Write an email instead, or let an adviser do it.',
        ],
      },
    },
  },
  {
    id: 'money-shame',
    toolType: 'lib_money_shame',
    why: 'Shame says “Do not tell anybody.” So you go without advice, and it gets more expensive. Debts happen to careful people. An illness, a separation or a rent increase is enough.',
    scene: 'Viktor’s hours were cut, and then his car broke down. Now he owes money, and tells his friends that he is just busy.',
    careful: 'If the debts make you think about ending your life, get help now. There is a way out of debt, even when you cannot see it.',
    basis: 'Self-compassion, and research on debt',
    ask: [
      [write('tell', 'What do you call yourself because of money?', { eg: 'Irresponsible. A child.' })],
      [
        write('happened', 'What really happened?', { tip: 'As a reporter would write it.', eg: 'My hours were cut in March. The car broke down in April.' }),
        write('friend', 'What would you say to a friend with the same story?', { eg: 'Anyone would be behind after that spring.' }),
      ],
      [write('person', 'Who could know about it?', { hint: 'A friend, or an adviser who does not know you.', eg: 'My brother. He had the bailiffs once.' })],
    ],
    go: {
      title: 'Not alone with it any more',
      rows: [
        { label: 'What really happened', from: 'happened' },
        { label: 'What is also true', from: 'friend' },
        { label: 'You could tell', from: 'person' },
        { label: 'You could say', text: '“I have got money problems, and I am ashamed of it. I do not want money from you. I just do not want to be alone with it.”' },
      ],
      askInDays: 4,
    },
    after: [[
      one('was', 'Have you told anyone?', ['Yes, and it was good', 'Yes, and it was hard', 'Not yet'], { eg: 'Yes, and it was good' }),
      write('noticed', 'What did they say?', { optional: true, eg: '“Why do you think I drive that car?”' }),
    ]],
    found: {
      title: 'What came of it',
      rows: [
        { label: 'What you called yourself', from: 'tell' },
        { label: 'Have you told anyone?', from: 'was' },
        { label: 'What they said', from: 'noticed' },
      ],
      next: {
        by: 'was',
        texts: [
          'Hold on to that. Now it is easier to ask for proper advice, too.',
          'Their reaction may have been about their own fear. An adviser will not be shocked, and it is confidential.',
          'You can begin with someone who does not know you. Most debt advice services also have a chat where you do not have to give your name.',
        ],
      },
    },
  },
  {
    id: 'money-spending-urge',
    toolType: 'lib_money_spending_urge',
    why: 'What you want is often not the thing, but how you will feel when you click. It lasts until the parcel comes. If you wait a day, you find out what it was about.',
    scene: 'Lou has had a horrible day at work. It is ten in the evening, and there is a jacket for 140 in the basket.',
    careful: 'If you spend far more than usual, hardly sleep and feel full of energy, tell a doctor soon. If it is gambling, there is a separate exercise for that.',
    basis: 'CBT for buying that gets out of hand',
    ask: [
      [write('thing', 'What do you want to buy?', { eg: 'A jacket for 140.' })],
      [
        one('feeling', 'What was going on just before?', ['I was bored', 'I was sad', 'I was stressed', 'I wanted to belong', 'I had earned it'], { own: true, eg: 'I was stressed' }),
        write('need', 'What do you really need tonight?', { eg: 'To stop thinking about work.' }),
      ],
      [write('instead', 'What could give you a bit of that, for free?', { eg: 'A bath, and ringing Noor.' })],
    ],
    go: {
      title: 'Sleep on it',
      rows: [
        { label: 'It can wait until tomorrow', from: 'thing' },
        { label: 'What you really need', from: 'need' },
        { label: 'So tonight', from: 'instead' },
        { label: 'Make it harder', text: 'Take the card details out of the shop. Leave the basket full, and close the page.' },
      ],
      askInDays: 1,
    },
    after: [[
      one('was', 'What happened?', ['I do not want it any more', 'I still want it, and can afford it', 'I still want it, and cannot afford it', 'I bought it'], { eg: 'I do not want it any more' }),
      write('noticed', 'What did you notice?', { optional: true, eg: 'I had forgotten what colour it was.' }),
    ]],
    found: {
      title: 'One night later',
      rows: [
        { label: 'What you wanted', from: 'thing' },
        { label: 'What you needed', from: 'need' },
        { label: 'What happened', from: 'was' },
      ],
      next: {
        by: 'was',
        texts: [
          'Do the same next time: one night, then decide.',
          'Then buy it, and enjoy it. That is what money is for, too.',
          'Write it on a list with the date. If it is still there in a month, plan for it.',
          'It happens. Can you still send it back? If it happens often and you hide it, talk to someone about it. There is help for that.',
        ],
      },
    },
  },
  {
    id: 'money-worry-plan',
    toolType: 'money_worry_plan',
    why: 'Money worries mix up two things: what is, and what could be. The first you can work on. The second only keeps you awake.',
    scene: 'Selma cannot sleep because of an energy bill. She has 90 left until payday, and the bill is for 186.',
    careful: ADVICE,
    basis: 'CBT for worry, and problem-solving',
    ask: [
      [write('worry', 'Which money worry is the loudest?', { eg: 'The energy bill.' })],
      [
        write('known', 'What do you know for certain?', { tip: 'Amounts and dates.', eg: '186, due on the 28th. I have 90 until payday.' }),
        write('fear', 'What are you afraid will happen?', { eg: 'That they will cut us off, and I will never catch up.' }),
      ],
      [
        write('step', 'What one thing could you do about what you know?', { eg: 'Ring them and ask if I can pay it in two parts.' }),
        when('when', 'When will you do it?'),
      ],
    ],
    go: {
      title: 'One worry, one step',
      rows: [
        { label: 'What you know', from: 'known' },
        { label: 'Your step', from: 'step' },
        { label: 'If you are awake at night', text: 'Say, “I do not know that yet. I know when I will do something about it.”' },
      ],
      askAfter: 60,
    },
    after: [[
      one('was', 'Did you do it?', ['Yes', 'I started', 'Not yet'], { eg: 'Yes' }),
      write('noticed', 'How is the worry now?', { optional: true, eg: 'Smaller. Two payments, and she sent it to me in writing.' }),
    ]],
    found: {
      title: 'One worry, one step',
      rows: [
        { label: 'What you were afraid of', from: 'fear' },
        { label: 'Did you do it?', from: 'was' },
        { label: 'The worry now', from: 'noticed' },
      ],
      next: {
        by: 'was',
        texts: [
          'Good. Take the next worry only when this one is settled.',
          'What is still missing? Write it down with a day beside it, so that you do not have to carry it in your head.',
          'What gets in the way? If it is the phone, write to them. If it is fear, do it with someone beside you.',
        ],
      },
    },
  },
  {
    id: 'after-job-loss',
    toolType: 'after_job_loss',
    why: 'Losing a job takes away more than the money: the reason to get up, the people, the answer to “What do you do?” Give each of these a small place in your week, before you throw yourself into applications.',
    scene: 'Henrik was made redundant two weeks ago. He spends every day on job sites, and has hardly spoken to anyone.',
    careful: 'Check soon what you are entitled to, and by when you have to apply for it. Some deadlines are short. If you signed nothing yet, get advice first.',
    basis: 'Research on unemployment and well-being',
    ask: [
      [many('gone', 'What do you miss, apart from the money?', ['A reason to get up', 'My colleagues', 'Being needed', 'A quiet house in the morning', 'Knowing who I am'], { eg: 'My colleagues' })],
      [
        write('morning', 'How will your weekdays start?', { tip: 'The same every day, and outside if you can.', eg: 'Up at half past seven. Walk to the bakery. Desk by nine.' }),
        write('stop', 'When will you stop looking for work each day?', { eg: 'At noon. After that, no job sites.' }),
      ],
      [
        write('person', 'Who will you see this week who has nothing to do with work?', { eg: 'Lena, Thursday, swimming.' }),
        write('paper', 'What practical thing cannot wait?', { eg: 'Register as unemployed by Friday.' }),
      ],
    ],
    go: {
      title: 'Your week without the job',
      rows: [
        { label: 'Cannot wait', from: 'paper' },
        { label: 'Your mornings', from: 'morning' },
        { label: 'You stop', from: 'stop' },
        { label: 'You will see', from: 'person' },
      ],
      askInDays: 7,
    },
    after: [[
      one('was', 'How was the week?', ['Better than the last one', 'Up and down', 'Hard'], { eg: 'Up and down' }),
      write('noticed', 'What helped?', { optional: true, eg: 'The bakery. She knows what I want now.' }),
    ]],
    found: {
      title: 'Your week',
      rows: [
        { label: 'What you miss', from: 'gone' },
        { label: 'How it was', from: 'was' },
        { label: 'What helped', from: 'noticed' },
      ],
      next: {
        by: 'was',
        texts: [
          'Keep the mornings as they are. If you would like help with applications, look for a course or a group. People find work more easily with one.',
          'That is how it goes for most people. Keep what helped, and change one thing.',
          'It is a loss, and you are allowed to grieve. If you have felt low for two weeks or more, talk to a doctor. It is common, and it passes more easily with help.',
        ],
      },
    },
  },
];
