import { HOW_IT_WENT, many, one, when, write, type RealExercise } from './types';

const UNSAFE_WORK = 'If someone at work threatens, harasses or hurts you, you do not have to handle it alone. Speak to HR, a union, a legal advice service or someone you trust.';

export const STRESS_EXERCISES: RealExercise[] = [
  {
    id: 'work-workload-sort',
    toolType: 'lib_work_workload_sort',
    why: 'Everything feels urgent while it is all in your head. On paper, you can see what truly has to happen and what can move.',
    scene: 'Hanna has a report due, her mum’s forms to fill in and forty unread emails. She does not know where to start, so she writes it all down.',
    basis: 'Problem-solving therapy, and research showing that a clear plan quiets unfinished tasks',
    ask: [
      [write('all', 'What is on your plate?', { hint: 'Big and small, work and home. One on each line.', eg: 'Report, dentist, Mum’s forms, 40 emails, a birthday present.' })],
      [
        write('must', 'What really has to happen this week?', { tip: 'Ask what would happen if it waited until next week. If the answer is “not much”, it does not go here.', eg: 'The report, by Thursday. Mum’s forms.' }),
        write('move', 'What can wait, shrink, be shared or be dropped?', { eg: 'The emails can wait. My brother can buy the present.' }),
      ],
      [
        write('first', 'What is the first small step on what matters most?', { tip: 'Small enough to finish in 20 minutes.', eg: 'Write the three headings of the report.' }),
        when('when', 'When will you do it?'),
      ],
    ],
    go: {
      title: 'Only this, for now.',
      rows: [
        { label: 'First', from: 'first' },
        { label: 'What can move', from: 'move' },
        { label: 'If something new arrives', text: 'Ask what it should replace before you say yes.' },
      ],
      askAfter: 60,
    },
    after: [[
      one('how', 'How did it go?', HOW_IT_WENT, { eg: 'Easier than I expected' }),
      write('noticed', 'What did you let go of, and what happened?', { optional: true, eg: 'I left the emails until Friday. Nobody minded.' }),
    ]],
    found: {
      title: 'What you did with it',
      rows: [
        { label: 'What had to happen', from: 'must' },
        { label: 'How it went', from: 'how' },
        { label: 'What you noticed', from: 'noticed' },
      ],
      next: {
        by: 'how',
        texts: [
          'Choose the next 20 minutes the same way. One step, then look again.',
          'You moved it, and that counts. Choose the next step while you can still see where you are.',
          'If the first step was hard, it may have been two steps. Do half of it next.',
          'If there was no room for even one step, the load is the problem, not you. Show your list to someone who can take something off it.',
        ],
      },
    },
  },
  {
    id: 'work-switch-off',
    toolType: 'lib_work_switch_off',
    why: 'Unfinished work follows you home because your mind is keeping it safe for you. Give it a place and a time, and it can let go sooner.',
    scene: 'Ben comes home, but his head is still at work. A client has not replied, and he checks his phone all evening.',
    basis: 'Research on switching off from work, and on how making a plan quiets unfinished tasks',
    ask: [
      [
        write('open', 'What is still on your mind from work?', { eg: 'The client who has not replied.' }),
        write('next', 'What is the next step, and when will you do it?', { tip: 'A step and a time is enough. You do not have to solve it tonight.', eg: 'Ring her at 10 tomorrow.' }),
      ],
      [one('ritual', 'What will mark the end of your working day?', ['Put my laptop out of sight', 'Change my clothes', 'Take a short walk', 'Turn off work alerts', 'Put on some music'], { own: true, hint: 'Do the same thing every day, so your body learns it.', eg: 'Take a short walk' })],
      [
        write('evening', 'What do you want this evening to have in it?', { hint: 'Something that takes your attention works better than scrolling.', eg: 'Cook with the radio on.' }),
        when('when', 'When will you stop today?'),
      ],
    ],
    go: {
      title: 'When you stop',
      rows: [
        { label: 'The end of your day', from: 'ritual' },
        { label: 'Tomorrow’s step', from: 'next' },
        { label: 'This evening', from: 'evening' },
        { label: 'If work comes back into your head', text: 'Say “that has a time”, and go back to what you were doing.' },
      ],
      askAfter: 180,
    },
    after: [[
      one('off', 'How much did work follow you?', ['Hardly at all', 'It came and went', 'It was there all evening', 'I kept working'], { eg: 'It came and went' }),
      write('noticed', 'What helped, or got in the way?', { optional: true, eg: 'The walk helped. Checking my phone at nine did not.' }),
    ]],
    found: {
      title: 'Your evening',
      rows: [
        { label: 'How much work followed you', from: 'off' },
        { label: 'What you noticed', from: 'noticed' },
      ],
      next: {
        by: 'off',
        texts: [
          'Keep the same ending all week. It gets easier as your body learns it.',
          'That is how it goes at first. Keep the same ending for a week before you judge it.',
          'Try something tomorrow that needs your hands or another person. It is harder to work in your head at the same time.',
          'If you had no choice, that is about how much you are being given. Plan a talk about it, with one example written down.',
        ],
      },
    },
  },
  {
    id: 'work-rest-plan',
    toolType: 'lib_work_rest_plan',
    why: 'When you are worn out, rest is the first thing to go, and what is left is often scrolling. This finds the kind of rest you are short of and gives it a place.',
    scene: 'Aisha comes home from work and goes straight to the washing and the children. She is worn out, and she is never alone.',
    careful: 'If rest makes no difference after a few weeks, or you feel hopeless, see a doctor. Tiredness can have a physical cause, and it can be depression.',
    basis: 'Recovery research: switching off, relaxing, doing something absorbing and having a choice',
    ask: [
      [one('short_of', 'What are you most short of?', ['Quiet, with nobody needing me', 'Sleep or lying down', 'Fun, or something absorbing', 'Kind company', 'Being outside or moving'], { own: true, eg: 'Quiet, with nobody needing me' })],
      [
        write('rest', 'What would give you a little of that?', { tip: 'Ten minutes is enough to begin with.', eg: 'Sit in the car with the radio off before I go in.' }),
      ],
      [
        write('in_the_way', 'What usually gets in the way?', { eg: 'I feel guilty, so I start on the washing.' }),
        write('protect', 'What will you do about that?', { eg: 'Tell Dan I will be ten minutes. Leave the washing until eight.' }),
      ],
      [when('when', 'When will you have it?')],
    ],
    go: {
      title: 'Rest, with a place in the day.',
      rows: [
        { label: 'Your rest', from: 'rest' },
        { label: 'To protect it', from: 'protect' },
        { label: 'If you feel guilty', text: 'You can feel guilty and rest anyway. It does not mean you are doing something wrong.' },
      ],
      askAfter: 60,
    },
    after: [[
      one('after_rest', 'How were you afterwards?', ['A bit better', 'About the same', 'I could not settle', 'It did not happen'], { eg: 'A bit better' }),
      write('noticed', 'What did you notice?', { optional: true, eg: 'I was less sharp with the children.' }),
    ]],
    found: {
      title: 'What rest did',
      rows: [
        { label: 'What you were short of', from: 'short_of' },
        { label: 'Afterwards', from: 'after_rest' },
        { label: 'What you noticed', from: 'noticed' },
      ],
      next: {
        by: 'after_rest',
        texts: [
          'Put the same rest in the same place tomorrow. Little and often does more than one long rest.',
          'One rest will not undo months. Keep it for a week, or try a different kind.',
          'That is common when you have been rushing for a long time. Try rest that moves, such as a slow walk.',
          'Look at what took its place. That is the thing to change, or to ask for help with.',
        ],
      },
    },
  },
  {
    id: 'work-difficult-colleague',
    toolType: 'lib_work_difficult_colleague',
    why: 'You cannot change how someone behaves. You can decide what you will say, once, calmly, and what you will do if nothing changes.',
    scene: 'Lukas prepares slides for a meeting, and a colleague changes them without saying so. It has happened twice this month.',
    careful: UNSAFE_WORK,
    basis: 'Assertiveness training and problem-solving',
    ask: [
      [
        write('what', 'What do they do?', { tip: 'What a camera would have seen. “She is rude” is a judgement. “She talks over me” is something you can raise.', eg: 'He changes my work without telling me.' }),
        write('effect', 'What does it do to you or your work?', { eg: 'I find out in the meeting and look unprepared.' }),
      ],
      [
        write('say', 'What will you say?', { tip: 'What happened, what it causes, and what you would like instead.', eg: 'When the slides change without me knowing, I cannot explain them. Could you message me first?' }),
        one('if_not', 'If nothing changes, what then?', ['Say it once more, in writing', 'Keep notes with dates', 'Talk to my manager', 'Talk to HR or a union', 'Ask someone I trust for advice'], { own: true, eg: 'Keep notes with dates' }),
      ],
      [when('when', 'When will you say it?', { hint: 'Pick a calm moment, not straight after it happens.' })],
    ],
    go: {
      title: 'Say it once, calmly.',
      rows: [
        { label: 'Your words', from: 'say' },
        { label: 'If they get defensive', text: '“I am not looking to argue. I would just like us to try this.”' },
        { label: 'If nothing changes', from: 'if_not' },
      ],
      askAfter: 60,
    },
    after: [[
      one('took_it', 'How did they take it?', ['Well', 'Not sure yet', 'Badly', 'I have not said it yet'], { eg: 'Not sure yet' }),
      write('noticed', 'What happened?', { optional: true, eg: 'He went quiet, then said he had not realised.' }),
    ]],
    found: {
      title: 'What happened',
      rows: [
        { label: 'What you raised', from: 'what' },
        { label: 'How they took it', from: 'took_it' },
        { label: 'What happened', from: 'noticed' },
        { label: 'Your next option', from: 'if_not' },
      ],
      next: {
        by: 'took_it',
        texts: [
          'When you see the change, say thank you. It makes it more likely to last.',
          'Give it a week or two. Note what happens, with dates.',
          'How they reacted is not proof that you were wrong. Write down what was said, and use your next option.',
          'Say it out loud to someone you trust first. If it does not feel safe to say at all, go to someone who can help.',
        ],
      },
    },
  },
  {
    id: 'work-conversation',
    toolType: 'work_conversation',
    why: 'Hard conversations go better when you know your one request before you walk in. Facts first, then what you need.',
    scene: 'Carla keeps getting urgent work at the end of the day. She wants to talk to her manager about it without sounding as if she is complaining.',
    careful: UNSAFE_WORK,
    basis: 'Assertiveness training. NICE also advises that managers should be able to change someone’s workload',
    ask: [
      [
        one('who', 'Who is it with?', ['My manager', 'A colleague', 'Someone I manage', 'HR', 'A client', 'A teacher or tutor'], { own: true, eg: 'My manager' }),
      ],
      [
        write('facts', 'What is happening, in facts?', { tip: 'Numbers and dates are hard to argue with.', eg: 'Three times this month I was given work at 5 that was due the next morning.' }),
        write('impact', 'What does it lead to?', { eg: 'I work late, and I make more mistakes.' }),
      ],
      [
        write('ask', 'What is the one thing you are asking for?', { tip: 'Something they could say yes to.', eg: 'To get next-day work before 2.' }),
        write('settle_for', 'What would be good enough?', { optional: true, eg: 'A warning in the morning if something is coming.' }),
      ],
      [
        write('opening', 'What is your first sentence?', { eg: 'Can we talk about how urgent work reaches me? I want to keep doing it well.' }),
        when('when', 'When is the conversation?'),
      ],
    ],
    go: {
      title: 'What you will say',
      rows: [
        { label: 'First', from: 'opening' },
        { label: 'The facts', from: 'facts' },
        { label: 'What you are asking for', from: 'ask' },
        { label: 'If you get stuck', text: '“Can I think about that and come back to you tomorrow?”' },
      ],
      askAfter: 90,
    },
    after: [[
      one('answer', 'What was the answer?', ['Yes', 'Partly', 'No', 'We have not talked yet'], { eg: 'Partly' }),
      write('agreed', 'What was agreed, or what was said?', { optional: true, eg: 'She will tell me by noon. We will look at it again in a month.' }),
    ]],
    found: {
      title: 'Where it stands',
      rows: [
        { label: 'You asked for', from: 'ask' },
        { label: 'The answer', from: 'answer' },
        { label: 'What was agreed', from: 'agreed' },
      ],
      next: {
        by: 'answer',
        texts: [
          'Send a short message that says what was agreed, so you both remember it the same way.',
          'Write down what was agreed, and set a date to look at it again.',
          'Ask what would make it possible. If your health is suffering, a doctor, HR or a union can support your request.',
          'Read your first sentence out loud once today, then set a new time.',
        ],
      },
    },
  },
  {
    id: 'solve-one-problem',
    toolType: 'solve_one_problem',
    why: 'When you are stressed, problems run together and none of them moves. Taking one, on its own, is how you start to get somewhere.',
    scene: 'Yusuf does not have enough for this month’s rent. He has other worries too, but he takes this one first.',
    basis: 'Problem-solving therapy',
    ask: [
      [write('problem', 'Which one problem, in one sentence?', { tip: '“Money” is too big. “I am short for the rent this month” is something you can work on.', eg: 'I am short for the rent this month.' })],
      [
        write('options', 'What could you do?', { hint: 'Write at least three, even unlikely ones. Do not judge them yet.', eg: 'Ask the landlord for a week. Sell my bike. Ask for extra shifts. Ring a debt charity.' }),
        write('pick', 'Which one will you try first?', { tip: 'Not the perfect one. The one you could start.', eg: 'Ask the landlord for a week.' }),
      ],
      [
        write('step', 'What is the very first step?', { eg: 'Write the message, and ask my sister to read it.' }),
        when('when', 'When will you do it?'),
      ],
    ],
    go: {
      title: 'One problem, one step.',
      rows: [
        { label: 'What you will try', from: 'pick' },
        { label: 'First step', from: 'step' },
        { label: 'If it does not work', text: 'Go back to your list and try the next one. That is part of the method.' },
      ],
      askAfter: 60,
    },
    after: [[
      one('result', 'Did it help?', ['Yes', 'A little', 'Not yet', 'I have not done it'], { eg: 'A little' }),
      write('learned', 'What do you know now that you did not before?', { optional: true, eg: 'He can wait until Friday, not a full week.' }),
    ]],
    found: {
      title: 'Where the problem is now',
      rows: [
        { label: 'The problem', from: 'problem' },
        { label: 'What you tried', from: 'pick' },
        { label: 'Did it help?', from: 'result' },
        { label: 'What you know now', from: 'learned' },
      ],
      next: {
        by: 'result',
        texts: [
          'Remember how you did it: one problem, a few options, one step. It works for the next one too.',
          'Choose the next step, using what you know now.',
          'Go back to your other options, or ask one person what they would try.',
          'Make the step smaller, or do it with someone beside you.',
        ],
      },
    },
  },
  {
    id: 'work-meaning-check',
    toolType: 'lib_work_meaning_check',
    why: 'When you are worn out, work can start to feel pointless. Sometimes a small change in how you do it helps. Sometimes this shows that something bigger is wrong.',
    scene: 'Julia has written reports for three years and wonders what they are for. The best part of last month was helping a new colleague.',
    basis: 'Research on job crafting: shaping your work around what matters to you',
    ask: [
      [
        write('good', 'When did work last feel worth it, even briefly?', { eg: 'When I helped the new person find her feet.' }),
        write('drain', 'What takes the most out of you?', { eg: 'Reports that nobody reads.' }),
      ],
      [
        one('craft', 'What could you change a little?', ['Do more of what feels worth it', 'Do less of what drains me, or do it differently', 'Spend more time with people I like working with', 'Remind myself who it helps'], { own: true, eg: 'Do more of what feels worth it' }),
        write('try_it', 'What will you try this week?', { tip: 'Something you can do without asking permission.', eg: 'Have coffee with her on Wednesday.' }),
      ],
    ],
    go: {
      title: 'One small change',
      rows: [
        { label: 'This week', from: 'try_it' },
        { label: 'What to watch for', text: 'Whether the day feels any different, not whether the job is fixed.' },
      ],
      askInDays: 7,
    },
    after: [[
      one('changed', 'Did it make a difference?', ['Yes', 'A little', 'No', 'I did not get to it'], { eg: 'A little' }),
      write('noticed', 'What does that tell you?', { optional: true, eg: 'I miss teaching people. I want more of that.' }),
    ]],
    found: {
      title: 'What this tells you',
      rows: [
        { label: 'What feels worth it', from: 'good' },
        { label: 'What drains you', from: 'drain' },
        { label: 'What it tells you', from: 'noticed' },
      ],
      next: {
        by: 'changed',
        texts: [
          'Make it a regular part of your week, and tell your manager you would like more of it.',
          'Keep it for another two weeks, then add one more small change.',
          'It may be the amount of work, how you are treated or the job itself. Talk it through with someone before you decide anything big.',
          'If there is no room for even a small change, start with how much you are carrying.',
        ],
      },
    },
  },
  {
    id: 'study-exam-plan',
    toolType: 'lib_study_exam_plan',
    why: 'Reading notes again feels safe, but little of it stays. Testing yourself, a bit at a time over several days, is what makes it stick.',
    scene: 'Leo has a biology exam in two weeks. He has read his notes three times, and still cannot remember how nerves work.',
    careful: 'If pressure about exams makes you think about hurting yourself, please stop here and use Get help now. No exam is worth your life.',
    basis: 'Practice testing and spaced study, the two methods rated highest in a large review (Dunlosky, 2013)',
    ask: [
      [
        write('exam', 'What is it, and when?', { eg: 'Biology, on 14 May.' }),
        write('weakest', 'Which topic worries you most?', { eg: 'The nervous system.' }),
      ],
      [
        one('method', 'How will you test yourself?', ['A past paper', 'Flashcards', 'Write what I remember, then check', 'Explain it out loud', 'Questions with a friend'], { own: true, eg: 'Write what I remember, then check' }),
        many('days', 'Which days could you do 25 minutes?', ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'], { own: false, tip: 'Three short sessions on different days beat one long one.', eg: 'Monday, Wednesday and Saturday' }),
      ],
      [when('when', 'When is your first session?')],
    ],
    go: {
      title: 'Your first 25 minutes',
      rows: [
        { label: 'Start with', from: 'weakest' },
        { label: 'How', from: 'method' },
        { label: 'Your days', from: 'days' },
        { label: 'When you get things wrong', text: 'Good. That is the part you will remember better next time.' },
      ],
      askAfter: 45,
    },
    after: [[
      one('how', 'How did it go?', HOW_IT_WENT, { eg: 'Harder than I expected' }),
      write('gaps', 'What do you need to look at again?', { optional: true, eg: 'How a signal crosses between two cells.' }),
    ]],
    found: {
      title: 'What you know now',
      rows: [
        { label: 'How it went', from: 'how' },
        { label: 'Look at again', from: 'gaps' },
        { label: 'Your days', from: 'days' },
      ],
      next: {
        by: 'how',
        texts: [
          'Leave it for two days, then test yourself on the same topic again. It will stay longer.',
          'Look up only what you missed, then stop. Test yourself again in two days.',
          'It should feel hard. That is how it sticks. Look up what you missed, and stop there for today.',
          'Do ten minutes instead, with one question. Starting is usually the hardest part.',
        ],
      },
    },
  },
  {
    id: 'energy-audit',
    toolType: 'energy_audit',
    why: 'When you are always tired, it can feel as if everything drains you. Looking at one ordinary day shows what takes the most, and what gives a little back.',
    scene: 'Marta is tired every evening and cannot say why. She looks back at one ordinary day: three meetings, and then what to cook.',
    careful: 'If you have been exhausted for more than a few weeks, see a doctor as well. There can be a physical cause.',
    basis: 'Self-monitoring, from cognitive behavioural therapy (CBT)',
    ask: [
      [
        many('drains', 'What took the most out of you yesterday?', ['Meetings or calls', 'Being interrupted', 'Making decisions', 'A difficult person', 'Noise or crowds', 'Travelling', 'Worrying', 'Looking after everyone'], { eg: 'Meetings, and making decisions' }),
      ],
      [
        many('gives', 'What gave a little back?', ['Time outside', 'Moving my body', 'Music', 'Someone I like', 'Time alone', 'Making something', 'Food I enjoyed', 'Nothing did'], { eg: 'Ten minutes outside' }),
      ],
      [
        write('less', 'What could you have a little less of?', { tip: 'Shorter, less often, shared, or with a gap after it.', eg: 'A gap after the second meeting. Soup on Tuesdays, so there is nothing to decide.' }),
        write('more', 'What could you have a little more of?', { eg: 'Lunch outside twice this week.' }),
      ],
    ],
    go: {
      title: 'Two small changes',
      rows: [
        { label: 'A little less', from: 'less' },
        { label: 'A little more', from: 'more' },
        { label: 'If you can only do one', text: 'Do the “less” one. It is hard to fill up while something is still draining you.' },
      ],
      askInDays: 5,
    },
    after: [[
      one('changed', 'Has it made a difference?', ['Yes', 'A little', 'Not yet', 'I did not get to it'], { eg: 'A little' }),
      write('noticed', 'What did you notice?', { optional: true, eg: 'The gap mattered more than I thought.' }),
    ]],
    found: {
      title: 'Where your energy goes',
      rows: [
        { label: 'What drains you', from: 'drains' },
        { label: 'What gives a little back', from: 'gives' },
        { label: 'What you noticed', from: 'noticed' },
      ],
      next: {
        by: 'changed',
        texts: [
          'Keep both. Next week, look at the second biggest drain in the same way.',
          'Keep both for another week. Small changes add up slowly.',
          'The biggest drain may need more than a small change. Think about who could take part of it.',
          'That may be a sign of how little room there is. Choose only the “less” one, and ask someone to help you keep it.',
        ],
      },
    },
  },
];
