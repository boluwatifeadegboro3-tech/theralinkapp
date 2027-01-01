import { many, one, when, write, type RealExercise } from './types';

const OCD = 'If rituals take more than an hour of your day, do this with a therapist who treats OCD. Treatment works well.';

/** Perfectionism and putting things off, decisions, and intrusive thoughts. */
export const OVERTHINKING_EXERCISES: RealExercise[] = [
  {
    id: 'perfect-good-enough',
    toolType: 'lib_perfect_good_enough',
    why: 'If everything has to be perfect, everything costs the same. Then the shopping list gets as much of you as the job interview. Choose what deserves your best, and let one other thing be good enough.',
    scene: 'Sven reads every email four times before he sends it. This week he has a talk to prepare, and no time left for his son Leo.',
    careful: 'Keep your full care for medicines, machines, money and safety.',
    basis: 'CBT for perfectionism',
    ask: [
      [write('best', 'What really deserves your best this week?', { hint: 'One or two things.', eg: 'My talk on Thursday. Reading to Leo.' })],
      [
        write('enough', 'What could be good enough instead?', { eg: 'The email to the team.' }),
        write('looks', 'What would good enough look like?', { tip: 'So clear that somebody else could check it.', eg: 'Three sentences. I read it through once.' }),
      ],
      [write('fear', 'What do you fear will happen?', { eg: 'They will think that I am careless.' })],
    ],
    go: {
      title: 'Good enough, on purpose',
      rows: [
        { label: 'Your best goes to', from: 'best' },
        { label: 'Good enough is for', from: 'enough' },
        { label: 'It is finished when', from: 'looks' },
        { label: 'When it itches', text: 'You will want to go back and fix it. Let it itch. It gets less.' },
      ],
      askInDays: 2,
    },
    after: [[
      one('was', 'What happened?', ['Nobody noticed', 'Someone noticed, and it was fine', 'It caused a problem', 'I made it perfect after all'], { eg: 'Nobody noticed' }),
      write('got', 'What did you get in return?', { optional: true, eg: 'Forty minutes. I went home while it was still light.' }),
    ]],
    found: {
      title: 'Good enough, on purpose',
      rows: [
        { label: 'What you feared', from: 'fear' },
        { label: 'What happened', from: 'was' },
        { label: 'What you got in return', from: 'got' },
      ],
      next: {
        by: 'was',
        texts: [
          'Choose a second thing for next week, one that matters a tiny bit more.',
          'So you can be seen being ordinary, and it is all right. Remember this one.',
          'How big was it, compared with what you feared? Put it right once, and try again with something smaller.',
          'You know the pull now. Choose something that nobody will ever see, and stop there.',
        ],
      },
    },
  },
  {
    id: 'perfect-done-list',
    toolType: 'lib_perfect_done_list',
    why: 'While you are in the middle of it, there is always one more thing to improve. So decide where the end is before you begin.',
    scene: 'Ingrid has to write a short report about buying a van. Her last one took a week longer than it should have, because she kept changing it.',
    basis: 'CBT for perfectionism',
    ask: [
      [write('task', 'What are you about to start?', { eg: 'The report for Mrs Lindqvist.' })],
      [
        write('needs', 'What does it have to do for the person who gets it?', { eg: 'Tell her if we can afford the van.' }),
        write('done', 'How will you know that it is done?', { tip: 'A length, a time or a number.', eg: 'Two pages, spelling checked once, sent by four.' }),
      ],
      [write('then', 'What will you do straight after?', { hint: 'Something that takes you away from it.', eg: 'Close the laptop. Walk to the post office.' })],
    ],
    go: {
      title: 'Where the end is',
      rows: [
        { label: 'What it is for', from: 'needs' },
        { label: 'Done is', from: 'done' },
        { label: 'Then', from: 'then' },
      ],
      askInDays: 1,
    },
    after: [[
      one('was', 'Did you stop there?', ['Yes', 'A bit later', 'I kept going', 'I did not start'], { eg: 'A bit later' }),
      write('noticed', 'What was it like to stop?', { optional: true, eg: 'I wanted to change the title again. By the post office I had forgotten about it.' }),
    ]],
    found: {
      title: 'Where the end was',
      rows: [
        { label: 'Done was', from: 'done' },
        { label: 'Did you stop?', from: 'was' },
        { label: 'What it was like', from: 'noticed' },
      ],
      next: {
        by: 'was',
        texts: [
          'Do it the same way with the next one. Write down the end first.',
          'That still counts. What made you go on? Write it into your next finish line.',
          'Next time, ask someone to collect it from you at the time you set.',
          'Perhaps it was too big. Try “Why you are putting it off”, or write only the first line today.',
        ],
      },
    },
  },
  {
    id: 'perfect-mistake-test',
    toolType: 'lib_perfect_mistake_test',
    why: 'You try hard never to make a mistake, and so you never find out how little would happen. Make a tiny one on purpose, and watch.',
    scene: 'Clara checks even her messages to her sister for mistakes. She wants to find out what happens if one slips through.',
    careful: 'Only something harmless. Nothing to do with medicines, driving, machines, money or other people’s safety.',
    basis: 'Behavioural experiments, from CBT',
    ask: [
      [write('test', 'Which small mistake will you make?', { tip: 'A typo to a friend, odd socks, a crooked picture.', eg: 'Send my sister a message with a spelling mistake, and not correct it.' })],
      [
        write('predict', 'What do you think will happen?', { eg: 'She will point it out, and I will feel stupid all day.' }),
        one('sure', 'How sure are you?', ['Very sure', 'Quite sure', 'Not so sure'], { eg: 'Quite sure' }),
      ],
      [when('when', 'When will you do it?')],
    ],
    go: {
      title: 'One small mistake',
      rows: [
        { label: 'What you will do', from: 'test' },
        { label: 'What you think will happen', from: 'predict' },
        { label: 'The hard part', text: 'Do not explain it, apologise for it or put it right.' },
      ],
      askAfter: 1440,
    },
    after: [[
      write('happened', 'What really happened?', { eg: 'She sent back a photo of her cat.' }),
      one('was', 'Were you right?', ['No, not at all', 'Partly', 'Yes', 'I have not done it yet'], { eg: 'No, not at all' }),
    ]],
    found: {
      title: 'What really happened',
      rows: [
        { label: 'What you expected', from: 'predict' },
        { label: 'What happened', from: 'happened' },
        { label: 'Were you right?', from: 'was' },
      ],
      next: {
        by: 'was',
        texts: [
          'Try one more, where someone can see it. One test can be luck. Five are not.',
          'Which part was right, and could you live with it? Usually that is the answer you need.',
          'That was unpleasant, and it is over. How long did it last? Try something smaller next.',
          'Make it tiny. Nobody has to see it but you.',
        ],
      },
    },
  },
  {
    id: 'procrastination-why',
    toolType: 'lib_procrastination_why',
    why: 'You are not lazy. Most of the time we do not put off the task, but the feeling that comes with it. If you know which feeling it is, you can do something about it.',
    scene: 'Tim has had a letter from the tax office for three weeks. He walks past it every day, and has not rung the number on it.',
    basis: 'Research on procrastination and feelings',
    ask: [
      [write('task', 'What are you putting off?', { eg: 'Ringing the tax office.' })],
      [one('feeling', 'What comes up when you think about it?', ['I might get it wrong', 'I do not know how to start', 'It is boring', 'It is too much', 'I do not want to do it for them'], { own: true, eg: 'I might get it wrong' })],
      [
        write('ease', 'What would make that feeling a little smaller?', { tip: 'Someone beside you, music, a first draft that nobody sees.', eg: 'Have the letter in front of me, and Jo next to me.' }),
        write('step', 'What are the first two minutes?', { eg: 'Find the letter and circle the number.' }),
      ],
    ],
    go: {
      title: 'Two minutes',
      rows: [
        { label: 'What gets in the way', from: 'feeling' },
        { label: 'What helps', from: 'ease' },
        { label: 'Your first two minutes', from: 'step' },
        { label: 'After that', text: 'You are allowed to stop. Most people go on.' },
      ],
      askInDays: 1,
    },
    after: [[
      one('was', 'How far did you get?', ['I finished it', 'I made a start', 'Not yet'], { eg: 'I made a start' }),
      write('noticed', 'Was it as bad as you had thought?', { optional: true, eg: 'I was on hold for ten minutes. The woman was nice.' }),
    ]],
    found: {
      title: 'Your start',
      rows: [
        { label: 'What got in the way', from: 'feeling' },
        { label: 'How far you got', from: 'was' },
        { label: 'What it was like', from: 'noticed' },
      ],
      next: {
        by: 'was',
        texts: [
          'Tell somebody. Things like this deserve to be noticed.',
          'Leave it lying open, with a note about what comes next. It is easier to go back to.',
          'Do not be hard on yourself, because that makes it heavier. Make the step so small that it is nearly funny, or ask someone to sit with you.',
        ],
      },
    },
  },
  {
    id: 'procrastination-restart',
    toolType: 'lib_procrastination_restart',
    why: 'It is not the lost day that does the damage. It is the guilt, because it makes you want to look away tomorrow as well. In one study, students who forgave themselves for putting off their revision put it off less the next time.',
    scene: 'It is late afternoon, and Bea has not written a line of her essay. She is so cross with herself that she wants to give up on the day.',
    basis: 'Research on self-forgiveness and putting things off',
    ask: [
      [write('got', 'What got in the way?', { hint: 'Say it as you would about a friend.', eg: 'I slept badly, and I did not know where to begin.' })],
      [
        one('left', 'How much time is left today?', ['A few minutes', 'Half an hour', 'An hour or two', 'None, it is bedtime'], { eg: 'Half an hour' }),
        write('one', 'What one thing would help most?', { eg: 'Write down the three headings.' }),
      ],
    ],
    go: {
      title: 'Not the whole day, only this',
      rows: [
        { label: 'What got in the way', from: 'got' },
        { label: 'The one thing', from: 'one' },
        { label: 'What you do not have to do', text: 'You do not have to catch up. Tomorrow is an ordinary day, and not a double one. If it is bedtime, go to bed.' },
      ],
      askInDays: 1,
    },
    after: [[
      one('was', 'Did you do the one thing?', ['Yes', 'Something else', 'No'], { eg: 'Yes' }),
      write('noticed', 'How did you talk to yourself?', { optional: true, eg: 'Kinder than usual. I said “right, headings”, and that was it.' }),
    ]],
    found: {
      title: 'Starting again',
      rows: [
        { label: 'The one thing', from: 'one' },
        { label: 'Did you do it?', from: 'was' },
        { label: 'How you talked to yourself', from: 'noticed' },
      ],
      next: {
        by: 'was',
        texts: [
          'That is how you get back in. Decide on tomorrow’s one thing now, before you go to bed.',
          'Also fine, if it helped. If it was a way round it, make the one thing smaller.',
          'Then rest, properly and without the phone. If most days are like this, you may be worn out or low, and it is worth telling a doctor.',
        ],
      },
    },
  },
  {
    id: 'decide-options',
    toolType: 'lib_decide_options',
    why: 'In your head, the options go round and round, and each one looks bad for a moment. On paper they have to stand still.',
    scene: 'Andreas’s father can no longer manage alone. Andreas has been thinking for weeks about whether to move in with him.',
    careful: 'For legal, medical or big money decisions, ask someone who knows about them as well.',
    basis: 'Problem-solving therapy',
    ask: [
      [write('decision', 'What do you have to decide?', { eg: 'Whether to move in with my father.' })],
      [
        write('options', 'What could you do?', { tip: 'At least three things. “Not now” is one of them.', eg: 'Move in. Stay here and go there twice a week. Find him a carer, and go on Sundays.' }),
        write('matters', 'What matters most to you in this?', { hint: 'One or two things.', eg: 'That he is safe. That I do not lose my job.' }),
      ],
      [
        write('lean', 'Which option fits that best?', { eg: 'A carer, and Sundays.' }),
        when('by', 'When will you decide, at the latest?'),
      ],
    ],
    go: {
      title: 'Where you stand',
      rows: [
        { label: 'What matters', from: 'matters' },
        { label: 'What fits best', from: 'lean' },
        { label: 'Until then', text: 'Live for a day as if you had chosen it. Watch if you feel relieved, or if your stomach tightens.' },
      ],
      askAfter: 60,
    },
    after: [[
      one('was', 'Have you decided?', ['Yes', 'Almost', 'No'], { eg: 'Yes' }),
      write('noticed', 'What decided it?', { optional: true, eg: 'I told him, and he said “Thank God, I like my peace.”' }),
    ]],
    found: {
      title: 'Your decision',
      rows: [
        { label: 'What mattered', from: 'matters' },
        { label: 'Have you decided?', from: 'was' },
        { label: 'What decided it', from: 'noticed' },
      ],
      next: {
        by: 'was',
        texts: [
          'Tell someone, and take the first step today. Then stop comparing. The other options always look better from far away.',
          'What is still missing? If there is something to find out, find it out. If not, it is only nerves.',
          'Perhaps both are good enough, or the time is not right. Ask someone who knows you, “Which one do I sound happier about?”',
        ],
      },
    },
  },
  {
    id: 'decision-two-week-try',
    toolType: 'lib_decision_two_week_try',
    why: 'You cannot think your way to an answer about something that you have never tried. Make a small version of it, and find out.',
    scene: 'Jana works in a shop, and has dreamed for years of becoming a nurse. She does not know if she would really like it.',
    basis: 'Behavioural experiments, from CBT',
    ask: [
      [write('choice', 'What are you trying to decide?', { eg: 'Whether to train as a nurse.' })],
      [
        write('test', 'What small version of it could you try?', { tip: 'A day, a visit, a conversation, a borrowed one.', eg: 'Spend a Saturday helping at the care home.' }),
        write('learn', 'What do you want to know afterwards?', { eg: 'If I can bear the smells, and if I come home tired in a good way.' }),
      ],
      [when('when', 'When will you begin?')],
    ],
    go: {
      title: 'A small version first',
      rows: [
        { label: 'What you will try', from: 'test' },
        { label: 'What you want to know', from: 'learn' },
        { label: 'Only a test', text: 'You are not deciding anything yet. You are only looking.' },
      ],
      askAfter: 10080,
    },
    after: [[
      write('found', 'What did you find out?', { eg: 'The smells are fine. An old man sang to me.' }),
      one('was', 'Which way does it point?', ['Towards it', 'Away from it', 'I need another try', 'I have not tried it yet'], { eg: 'Towards it' }),
    ]],
    found: {
      title: 'What you found out',
      rows: [
        { label: 'What you wanted to know', from: 'learn' },
        { label: 'What you found out', from: 'found' },
        { label: 'Which way it points', from: 'was' },
      ],
      next: {
        by: 'was',
        texts: [
          'What would be the next bigger step? Take that one, and not the whole staircase.',
          'Good to know now, and not in three years. What was missing? It tells you what to look for.',
          'Change one thing: another place, another person, a little longer.',
          'Make it smaller. Can you talk to somebody who does it, for ten minutes?',
        ],
      },
    },
  },
  {
    id: 'decision-regret',
    toolType: 'lib_decision_regret',
    why: 'Today the right answer seems obvious. On that day it was not. Be fair to the person who had to choose, and see what is left to do.',
    scene: 'Ten years ago Sonia was offered a job in Lisbon and said no. On bad days she still thinks that it was the mistake of her life.',
    careful: 'If the regret tells you that you do not deserve to live, use Get help now.',
    basis: 'CBT, and self-compassion',
    ask: [
      [write('what', 'What do you wish you had done?', { eg: 'Taken the job in Lisbon.' })],
      [
        write('then', 'What did you know, need or fear at that time?', { eg: 'My mum was ill. I did not have any savings. I was scared.' }),
        write('sure', 'What do you not know about the other road?', { tip: 'In our heads, the road we did not take is always sunny.', eg: 'If I would have been lonely. The company closed two years later.' }),
      ],
      [write('left', 'What part of it can you still have?', { eg: 'Learn Portuguese. Go there in May.' })],
    ],
    go: {
      title: 'From here',
      rows: [
        { label: 'Why you chose it', from: 'then' },
        { label: 'What you cannot know', from: 'sure' },
        { label: 'What you can still have', from: 'left' },
      ],
      askInDays: 7,
    },
    after: [[
      one('was', 'How loud is the regret now?', ['Quieter', 'The same', 'Louder'], { eg: 'Quieter' }),
      write('noticed', 'What have you done towards it?', { optional: true, eg: 'First lesson. I can order a coffee and say sorry.' }),
    ]],
    found: {
      title: 'From here',
      rows: [
        { label: 'What you can still have', from: 'left' },
        { label: 'What you have done', from: 'noticed' },
        { label: 'The regret now', from: 'was' },
      ],
      next: {
        by: 'was',
        texts: [
          'Go on with it. Regret gets quieter when life gets fuller.',
          'If it hurt someone, an honest apology may help more than thinking. If it is about you, be patient.',
          'Tell someone about it, out loud. If it is with you all day, a therapist can help.',
        ],
      },
    },
  },
  {
    id: 'decide-future-self',
    toolType: 'lib_decide_future_self',
    why: 'When you are in the middle of a decision, you mostly see tonight. Someone who is five years ahead sees further. Ask them.',
    scene: 'Patrick works nearly every weekend. He has been asked to come in this Saturday as well, and he does not know what to say.',
    basis: 'Research on our future selves',
    ask: [
      [write('scene', 'Five years from now, on an ordinary good morning: where are you?', { tip: 'Small things. What is on the table?', eg: 'A small kitchen with a green door. The dog wants to go out.' })],
      [
        write('glad', 'What is that person glad you did?', { eg: 'That I stopped working every weekend.' }),
        write('light', 'What does that person no longer worry about?', { eg: 'What my old boss thinks of me.' }),
      ],
      [write('step', 'What could you do for them this week?', { eg: 'Say no to this Saturday.' })],
    ],
    go: {
      title: 'For the person you will be',
      rows: [
        { label: 'They are glad that', from: 'glad' },
        { label: 'They no longer worry about', from: 'light' },
        { label: 'This week', from: 'step' },
      ],
      askInDays: 7,
    },
    after: [[
      one('was', 'Did you do it?', ['Yes', 'Partly', 'No'], { eg: 'Yes' }),
      write('noticed', 'What was it like?', { optional: true, eg: 'I felt guilty until ten. Then I bought a plant.' }),
    ]],
    found: {
      title: 'For the person you will be',
      rows: [
        { label: 'What you did it for', from: 'glad' },
        { label: 'Did you do it?', from: 'was' },
        { label: 'What it was like', from: 'noticed' },
      ],
      next: {
        by: 'was',
        texts: [
          'Do it again next week. In five years it will not have been one big step, but many of these.',
          'Partly is how nearly everything begins. What would make the rest easier?',
          'Is it still what you want? If it is, halve it. If it is not, picture that morning again.',
        ],
      },
    },
  },
  {
    id: 'decide-stuck',
    toolType: 'lib_decide_stuck',
    why: 'When you are stuck, it feels as if everything has to change at once. It does not. When one thing moves, others often come along.',
    scene: 'Alma feels stuck in every part of her life. When she looks more closely, it pinches most at home, where boxes have stood in the hall for a year.',
    careful: 'If nothing has given you pleasure for two weeks or more, you may be depressed, and not stuck. Talk to a doctor.',
    basis: 'Problem-solving therapy',
    ask: [
      [one('area', 'Where does it pinch the most?', ['Work', 'Relationship', 'Home', 'Health', 'Friends', 'What I live for'], { own: true, eg: 'Home' })],
      [
        write('want', 'What would be a little better there?', { hint: 'Not perfect. A little better.', eg: 'That I can invite someone without being ashamed.' }),
        write('block', 'What is really stopping you?', { eg: 'The boxes in the hall. I do not know where to put them.' }),
      ],
      [write('step', 'What could you move this week?', { eg: 'Two boxes. Ask Karim for his car.' })],
    ],
    go: {
      title: 'One thing that moves',
      rows: [
        { label: 'What would be better', from: 'want' },
        { label: 'What stops you', from: 'block' },
        { label: 'This week', from: 'step' },
      ],
      askInDays: 7,
    },
    after: [[
      one('was', 'Did something move?', ['Yes', 'A little', 'No'], { eg: 'Yes' }),
      write('noticed', 'What changed?', { optional: true, eg: 'There is floor. I had forgotten that it is wood.' }),
    ]],
    found: {
      title: 'One thing that moves',
      rows: [
        { label: 'What you wanted', from: 'want' },
        { label: 'Did something move?', from: 'was' },
        { label: 'What changed', from: 'noticed' },
      ],
      next: {
        by: 'was',
        texts: [
          'What is the next box? Stay in the same place for one more week.',
          'A little is a direction. Do the same amount again.',
          'Then look at what stops you once more. Is it something you need help with? Ask one person for exactly that.',
        ],
      },
    },
  },
  {
    id: 'intrusive-name-it',
    toolType: 'lib_intrusive_name_it',
    why: 'Nearly everyone gets thoughts that shock them. They stick to the people who would never want them to be true. You do not have to work out what they mean. You can let them be thoughts.',
    scene: 'Julie is folding baby clothes when a terrible thought shoots through her head. She would never hurt her baby, and the thought frightens her.',
    careful: 'If it feels like something you want to do or plan to do, or if a voice tells you to, use Get help now.',
    basis: 'CBT for OCD',
    ask: [
      [one('kind', 'What is it about?', ['Hurting someone', 'Sex', 'Religion', 'Dirt or illness', 'Having done something wrong'], { own: true, hint: 'You do not have to write the thought itself.', eg: 'Hurting someone' })],
      [
        write('means', 'What do you fear it says about you?', { eg: 'That I am dangerous to my baby.' }),
        write('care', 'What does your fright show that you care about?', { eg: 'I love her more than anything.' }),
      ],
      [write('name', 'What will you say when it comes back?', { tip: 'Short, and without arguing.', eg: 'There is the scary thought. I am going to carry on folding.' })],
    ],
    go: {
      title: 'When it comes back',
      rows: [
        { label: 'Say', from: 'name' },
        { label: 'What you care about', from: 'care' },
        { label: 'And then', text: 'Go on with what you were doing. Do not check, do not argue, and do not push it away.' },
      ],
      askInDays: 4,
    },
    after: [[
      one('was', 'What did you do when it came?', ['I let it be there', 'I argued or checked', 'Both', 'It did not come'], { eg: 'Both' }),
      write('noticed', 'What happened to the thought?', { optional: true, eg: 'When I just folded, it got bored first.' }),
    ]],
    found: {
      title: 'What you noticed',
      rows: [
        { label: 'What you said', from: 'name' },
        { label: 'What you did', from: 'was' },
        { label: 'What happened to it', from: 'noticed' },
      ],
      next: {
        by: 'was',
        texts: [
          'That is the whole skill. It may still come. It matters less and less if it does.',
          'Everyone does at first. You can stop in the middle of an argument, too.',
          'Compare the two. After which one did it leave sooner?',
          'Good. You do not have to look for it.',
        ],
      },
    },
  },
  {
    id: 'ritual-delay',
    toolType: 'lib_ritual_delay',
    why: 'When you check or wash, the fear goes down, but only for a short time. Your brain learns, “It was good that I checked.” If you wait, it can learn something new: the fear also goes down by itself.',
    scene: 'Artur walks back two or three times to check that he has locked the front door. He often misses his bus because of it.',
    careful: OCD,
    basis: 'Exposure and response prevention (ERP)',
    ask: [
      [write('ritual', 'Which ritual will you practise with?', { tip: 'An easier one. Not your hardest.', eg: 'Going back to check the front door.' })],
      [
        write('fear', 'What are you afraid will happen if you wait?', { eg: 'That somebody will get in, and it will be my fault.' }),
        one('wait', 'How long will you wait?', ['2 minutes', '5 minutes', '10 minutes', 'Half an hour'], { eg: '5 minutes' }),
      ],
      [write('do', 'What will you do in the meantime?', { hint: 'Something ordinary. Not to get rid of the fear, only to get on with your day.', eg: 'Walk on to the bus stop.' })],
    ],
    go: {
      title: 'Wait first',
      rows: [
        { label: 'The ritual', from: 'ritual' },
        { label: 'Wait', from: 'wait' },
        { label: 'Meanwhile', from: 'do' },
        { label: 'When it is hard', text: 'The urge is like a wave. You do not have to like it. You only have to not act on it yet.' },
      ],
      askInDays: 2,
    },
    after: [[
      one('was', 'What happened to the urge?', ['It went down', 'It stayed, and I waited', 'I did the ritual sooner', 'I have not tried it'], { eg: 'It went down' }),
      write('noticed', 'What did you find out?', { optional: true, eg: 'At the bus stop I was already thinking about lunch.' }),
    ]],
    found: {
      title: 'What the urge did',
      rows: [
        { label: 'The ritual', from: 'ritual' },
        { label: 'The urge', from: 'was' },
        { label: 'What you found out', from: 'noticed' },
      ],
      next: {
        by: 'was',
        texts: [
          'Wait twice as long next time, or leave the ritual out once.',
          'That was the hardest version, and you did it. The same again tomorrow.',
          'You waited a bit, and that counts. Halve the time, and try it again today.',
          'Choose an easier ritual, or do it together with someone. A therapist who treats OCD can plan it with you.',
        ],
      },
    },
  },
  {
    id: 'reassurance-swap',
    toolType: 'lib_reassurance_swap',
    why: '“Are you sure?” helps for about as long as it takes to say it. Then the doubt is back, and it wants to hear it again. Together you can find an answer that helps you, and not the doubt.',
    scene: 'After every visit, Nele asks her husband if she has upset anyone. He says no, and ten minutes later she asks again.',
    careful: OCD,
    basis: 'Working with families in OCD treatment',
    ask: [
      [write('ask', 'What do you ask or look up again and again?', { eg: 'If I have upset anyone.' })],
      [
        one('last', 'How long does it help?', ['A few seconds', 'A few minutes', 'An hour or so', 'Until the next day'], { eg: 'A few minutes' }),
        write('person', 'Who do you ask most often?', { eg: 'My husband.' }),
      ],
      [write('reply', 'What would you like to hear instead?', { tip: 'Warm, but without an answer to the question.', eg: 'That sounds like the worry. I am here. Shall we go and water the plants?' })],
    ],
    go: {
      title: 'A new answer',
      rows: [
        { label: 'Talk to', from: 'person' },
        { label: 'What you would like to hear', from: 'reply' },
        { label: 'How to ask for it', text: '“When I ask that again, please do not answer it. Say this instead. It helps me more, even if I get cross.”' },
      ],
      askInDays: 5,
    },
    after: [[
      one('was', 'How did it go?', ['We used it', 'I got cross, but it helped', 'It did not work', 'We have not talked yet'], { eg: 'I got cross, but it helped' }),
      write('noticed', 'What did you do with the doubt?', { optional: true, eg: 'I took it with me to the plants. After a while it was not there.' }),
    ]],
    found: {
      title: 'A new answer',
      rows: [
        { label: 'What you asked', from: 'ask' },
        { label: 'How it went', from: 'was' },
        { label: 'What you did with the doubt', from: 'noticed' },
      ],
      next: {
        by: 'was',
        texts: [
          'Keep it for two more weeks. Then do the same with your searches.',
          'Tell them so. It is hard for them as well, and they did it for you.',
          'Change the sentence, so that it sounds like the two of you. Start with one question a day.',
          'Pick a calm moment, and simply show them this page.',
        ],
      },
    },
  },
  {
    id: 'living-with-maybe',
    toolType: 'lib_living_with_maybe',
    why: 'You already live with a lot of maybes. You cross the road, you eat what others have cooked. This is about giving one more question the same treatment.',
    scene: 'Robin had dinner with friends, and now lies awake. Did they say something wrong? They would like to text someone and ask.',
    careful: 'Not for real warning signs. New chest pain, a smell of gas or a threat needs action, and not a maybe.',
    basis: 'CBT for not being able to stand uncertainty',
    ask: [
      [write('doubt', 'Which question will not leave you alone?', { eg: 'Did I say something wrong at dinner?' })],
      [
        many('cost', 'What does looking for the answer cost you?', ['Sleep', 'Time', 'Patience with others', 'Good moments', 'Work'], { eg: 'Sleep' }),
        write('leave', 'What will you leave open today?', { hint: 'What you will not ask, check or look up.', eg: 'I will not text her about it.' }),
      ],
      [write('back', 'What will you go back to?', { eg: 'My book, and the last of the cake.' })],
    ],
    go: {
      title: 'Maybe, and maybe not',
      rows: [
        { label: 'The question', from: 'doubt' },
        { label: 'What you will leave open', from: 'leave' },
        { label: 'Go back to', from: 'back' },
        { label: 'Say', text: '“Maybe. Maybe not. I will find out, or I will not.”' },
      ],
      askInDays: 1,
    },
    after: [[
      one('was', 'Did you leave it open?', ['Yes', 'For a while', 'No'], { eg: 'For a while' }),
      write('noticed', 'How important is the question now?', { optional: true, eg: 'I had to think about what it was.' }),
    ]],
    found: {
      title: 'Maybe, and maybe not',
      rows: [
        { label: 'The question', from: 'doubt' },
        { label: 'Did you leave it open?', from: 'was' },
        { label: 'How important it is now', from: 'noticed' },
      ],
      next: {
        by: 'was',
        texts: [
          'Leave another one open tomorrow. It gets easier, like carrying something heavy.',
          'How long was a while? Add a little to it next time.',
          'Take a smaller question: what is for dinner, how the film ends. Practise there first.',
        ],
      },
    },
  },
  {
    id: 'ride-out-a-compulsion',
    toolType: 'ride_out_a_compulsion',
    why: 'In the moment itself you can hardly think. So make yourself a card now, for when the urge comes.',
    scene: 'Lars washes his hands so often that they hurt. It takes up the time that he would like to spend with his children.',
    careful: OCD,
    basis: 'Exposure and response prevention (ERP)',
    ask: [
      [write('urge', 'Which urge is the card for?', { eg: 'Washing my hands again.' })],
      [write('say', 'What will you tell yourself?', { tip: 'Not “nothing will happen”. That is reassurance as well.', eg: 'This is OCD talking. I can feel this, and still not do it.' })],
      [
        many('do', 'What will you do with your body?', ['Leave the room', 'Go outside', 'Keep on with what I am doing', 'Stand still and feel my feet', 'Ring someone, and talk about something else'], { eg: 'Leave the room' }),
        write('why', 'What do you want your time back for?', { eg: 'To be on the floor with the kids before they go to bed.' }),
      ],
    ],
    found: {
      title: 'Your card for the urge',
      rows: [
        { label: 'When it comes', from: 'urge' },
        { label: 'Say', from: 'say' },
        { label: 'Do', from: 'do' },
        { label: 'What it is for', from: 'why' },
      ],
      next: { texts: ['Take a photo of it, so that you have it with you. If you give in, that is all right. The next wave is another chance.'] },
    },
  },
];
