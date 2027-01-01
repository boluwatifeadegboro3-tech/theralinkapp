import { many, one, when, write, type RealExercise } from './types';

const NOT_ALONE = 'If you are thinking about ending your life, or about being with them, please do not stay alone with that. Use Get help now.';

export const GRIEF_EXERCISES: RealExercise[] = [
  {
    id: 'grief-wave-plan',
    toolType: 'lib_grief_wave_plan',
    why: 'A song in a shop can knock you over on an ordinary Tuesday. You cannot stop these waves from coming, but you can know beforehand what you will do when one does.',
    scene: 'Owen’s wife died in the spring. He can be fine for days, and then he sees her favourite cereal in a shop and cannot breathe.',
    careful: NOT_ALONE,
    basis: 'The dual process model of grief',
    ask: [
      [write('bring', 'What tends to bring it on?', { eg: 'The cereal aisle. Her handwriting. Sunday evenings.' })],
      [
        many('feel', 'What helps you let it come?', ['Going somewhere private', 'Crying', 'Holding something of theirs', 'Saying their name', 'Sitting in the car for a while'], { eg: 'Sitting in the car for a while' }),
        write('back', 'What helps you come back afterwards?', { eg: 'Cold water on my face. Then something with my hands.' }),
      ],
      [write('who', 'Who can you tell that it is a hard day?', { tip: 'One word can be enough. Agree on it with them.', eg: 'My brother. I send him a wave.' })],
    ],
    go: {
      title: 'When a wave comes',
      rows: [
        { label: 'Let it come', from: 'feel' },
        { label: 'Coming back', from: 'back' },
        { label: 'Who you can tell', from: 'who' },
        { label: 'If you are with people', text: '“I need a minute.” You do not have to explain.' },
      ],
      askInDays: 5,
    },
    after: [[
      one('came', 'Has there been a wave?', ['Yes, and the plan helped', 'Yes, and it was too much', 'Many of them', 'Not yet'], { eg: 'Yes, and the plan helped' }),
      write('noticed', 'What was it like?', { optional: true, eg: 'It lasted ten minutes. I thought it would never stop.' }),
    ]],
    found: {
      title: 'What the wave was like',
      rows: [
        { label: 'Has there been one?', from: 'came' },
        { label: 'What it was like', from: 'noticed' },
        { label: 'What helps you come back', from: 'back' },
      ],
      next: {
        by: 'came',
        texts: [
          'Keep the plan. The next one may be about something quite different.',
          'Then you should not be alone with it. Ask someone to be there on the days you know will be hard.',
          'That is often how it is at first. Plan only the next few hours, and let people bring you food.',
          'That is fine too. Not feeling much for a while does not mean you loved them less.',
        ],
      },
    },
  },
  {
    id: 'grief-and-life',
    toolType: 'grief_and_life',
    why: 'Grieving takes strength, and so does living. Most people go back and forth between the two, and it helps to make room for both in the same week.',
    scene: 'Beth’s husband died last year. She keeps herself so busy that she has not looked at a photo of him for months.',
    careful: NOT_ALONE,
    basis: 'The dual process model of grief',
    ask: [
      [one('side', 'Where have you been more lately?', ['Mostly with the grief', 'Mostly keeping busy', 'A bit of both'], { eg: 'Mostly keeping busy' })],
      [
        write('with', 'How would you like to spend some time with them this week?', { tip: 'Half an hour is enough.', eg: 'Look through the photos from the lake with my sister.' }),
        write('life', 'What small thing could you do for your own life?', { eg: 'Go back to the Thursday quiz, just for the first round.' }),
      ],
      [when('when', 'When will you do the first one?')],
    ],
    go: {
      title: 'Room for both',
      rows: [
        { label: 'Time with them', from: 'with' },
        { label: 'Something for your life', from: 'life' },
        { label: 'If you laugh', text: 'You are not leaving them behind. Both can be true on the same day.' },
      ],
      askAfter: 180,
    },
    after: [[
      one('did', 'What did you do?', ['Both', 'Time with them', 'Something for my life', 'Neither'], { eg: 'Both' }),
      write('noticed', 'What was it like?', { optional: true, eg: 'I cried over the photos, and then I got two answers right.' }),
    ]],
    found: {
      title: 'Your week',
      rows: [
        { label: 'What you did', from: 'did' },
        { label: 'What it was like', from: 'noticed' },
      ],
      next: {
        by: 'did',
        texts: [
          'Choose two new ones for next week. They can be just as small.',
          'Add one thing from ordinary life next week, even if it is only a walk with someone.',
          'Grief can wait a while. Give it half an hour when you feel strong enough, with someone near you.',
          'It was a hard week. Take only one of them, and halve it.',
        ],
      },
    },
  },
  {
    id: 'grief-continuing-bond',
    toolType: 'lib_grief_continuing_bond',
    why: 'You do not have to say goodbye for good in order to go on living. Many people find a way to keep the person in their life, only in a different place.',
    scene: 'Sara’s mother was a baker. She died two years ago, and Sara would like her to stay part of ordinary life.',
    basis: 'Continuing bonds, from grief research',
    ask: [
      [write('gave', 'What do you have from them that you still use?', { hint: 'A saying, a recipe, a way of doing things.', eg: 'I tap the bread to hear if it is done.' })],
      [
        one('way', 'How would you like to keep them close?', ['Cook something of theirs', 'Tell a story about them', 'Go to a place they loved', 'Do something they cared about', 'Wear or use something of theirs'], { own: true, eg: 'Cook something of theirs' }),
        write('how', 'What will you do, exactly?', { eg: 'Bake her bread on the first Saturday of the month, with my daughter.' }),
      ],
      [write('tell', 'What would you like to tell them about your life now?', { optional: true, eg: 'I got the job, Mum. You would have hated the building.' })],
    ],
    go: {
      title: 'Keeping them close',
      rows: [
        { label: 'What you have from them', from: 'gave' },
        { label: 'What you will do', from: 'how' },
        { label: 'What you would tell them', from: 'tell' },
      ],
      askInDays: 14,
    },
    after: [[
      one('did', 'How was it?', ['It brought them closer', 'It hurt, and I am glad I did it', 'It hurt too much', "I haven't done it yet"], { eg: 'It hurt, and I am glad I did it' }),
      write('noticed', 'What came back to you?', { optional: true, eg: 'How she always burnt the first one, and said it was for the birds.' }),
    ]],
    found: {
      title: 'What stays',
      rows: [
        { label: 'What you did', from: 'how' },
        { label: 'How it was', from: 'did' },
        { label: 'What came back', from: 'noticed' },
      ],
      next: {
        by: 'did',
        texts: [
          'Let it become a habit. You can change it whenever you like.',
          'Those two often come together. Ask someone who knew them to do it with you next time.',
          'Then it is too early for this one. Choose something lighter, or leave it for a few months.',
          'There is no hurry at all. It will still be there.',
        ],
      },
    },
  },
  {
    id: 'grief-guilt-regret',
    toolType: 'lib_grief_guilt_regret',
    why: 'After a death, most people find something they should have done. Looking at what you really knew at the time can make the “if only” quieter.',
    scene: 'Ivan sat with his father in hospital for two days, and then went home to sleep. His father died that night.',
    careful: NOT_ALONE,
    basis: 'Cognitive therapy for grief',
    ask: [
      [write('regret', 'What do you keep going back to?', { eg: 'I went home that evening. He died at four in the morning.' })],
      [
        write('knew', 'What did you know at that moment?', { tip: 'Only what you knew then, and not what you know now.', eg: 'The nurse said he was stable. I had been there for two days.' }),
        write('why', 'What were you trying to do?', { eg: 'Sleep, so that I could be there the next day.' }),
      ],
      [write('friend', 'What would you say to a friend who told you this?', { eg: 'You were there. He knew it. You did not leave him, you went to sleep.' })],
    ],
    go: {
      title: 'What was true then',
      rows: [
        { label: 'What you knew', from: 'knew' },
        { label: 'What you were trying to do', from: 'why' },
        { label: 'What you would tell a friend', from: 'friend' },
        { label: 'If there is something you do regret', text: 'You can say sorry to them, aloud or in a letter. People who love each other also let each other down sometimes.' },
      ],
      askInDays: 4,
    },
    after: [[
      one('now', 'How is the “if only” now?', ['A bit quieter', 'The same', 'Louder'], { eg: 'A bit quieter' }),
      write('noticed', 'What do you say to yourself now?', { optional: true, eg: 'I was tired, not careless.' }),
    ]],
    found: {
      title: 'What you carry',
      rows: [
        { label: 'What you would tell a friend', from: 'friend' },
        { label: 'How it is now', from: 'now' },
        { label: 'What you say to yourself', from: 'noticed' },
      ],
      next: {
        by: 'now',
        texts: [
          'Read your own words again when it comes back at night. It probably will, and they will still be true.',
          'Tell it to someone who was there. Other people often remember things that you have forgotten.',
          'Please do not go on alone with this. A bereavement counsellor or therapist can help with guilt like this.',
        ],
      },
    },
  },
  {
    id: 'grief-hard-dates',
    toolType: 'lib_grief_hard_dates',
    why: 'The days before a birthday or an anniversary are often worse than the day. A loose plan gives you something to hold on to, and you can still change your mind.',
    scene: 'Lucy’s partner died in winter, and his birthday is next week. She is already dreading it.',
    careful: NOT_ALONE,
    basis: 'Advice from bereavement services',
    ask: [
      [write('date', 'Which day is coming up?', { eg: 'His birthday, on the twelfth.' })],
      [
        one('want', 'What do you want the day to be like?', ['With people', 'Quiet', 'Busy', 'With something just for them', 'As ordinary as possible'], { own: true, eg: 'With something just for them' }),
        write('do', 'What will you do?', { eg: 'Take his mum to the sea, and eat chips in the car like he did.' }),
      ],
      [
        write('tell', 'Who should know, and what do you need from them?', { eg: 'My manager: that I am off that day. My friend: a message in the morning.' }),
        write('out', 'What is your way out, if it is too much?', { optional: true, eg: 'We drive home. Nobody has to be cheerful.' }),
      ],
    ],
    go: {
      title: 'For that day',
      rows: [
        { label: 'The day', from: 'date' },
        { label: 'What you will do', from: 'do' },
        { label: 'Who should know', from: 'tell' },
        { label: 'Your way out', from: 'out' },
        { label: 'The days before', text: 'Do not plan anything big for them. You may already be tired and short with people.' },
      ],
      askInDays: 14,
    },
    after: [[
      one('was', 'How was the day?', ['Easier than I feared', 'Hard, but all right', 'Very hard', "It hasn't come yet"], { eg: 'Hard, but all right' }),
      write('noticed', 'What would you like to remember for next year?', { optional: true, eg: 'The sea was right. Do not answer the phone.' }),
    ]],
    found: {
      title: 'That day',
      rows: [
        { label: 'What you did', from: 'do' },
        { label: 'How it was', from: 'was' },
        { label: 'For next year', from: 'noticed' },
      ],
      next: {
        by: 'was',
        texts: [
          'Some people feel flat a few days later. Leave yourself a bit of space this week.',
          'You got through it. Keep what helped for next time, and drop the rest.',
          'Rest now, and tell someone how it was. If the days since then have stayed just as dark, talk to your doctor or a therapist.',
          'Your plan is here when you need it. You are allowed to change it on the morning itself.',
        ],
      },
    },
  },
  {
    id: 'letter-someone-you-miss',
    toolType: 'letter_someone_you_miss',
    why: 'There is always something you did not get to say. Writing it down gives the words a place, even if nobody ever reads them.',
    scene: 'Max’s grandfather died, and only afterwards did the family learn how ill he had been. There are things Max still wants to say to him.',
    careful: 'If it was a sudden or frightening death, or if you feel worse after writing, stop and do this with a therapist.',
    basis: 'Expressive writing, used in grief therapy',
    ask: [
      [write('dear', 'Who is it to, and what do you miss most?', { eg: 'Dear Grandad. I miss you asking me the same question three times.' })],
      [
        write('say', 'What did you not get to say?', { eg: 'I was angry that you did not tell us how ill you were.' }),
        write('thanks', 'What would you like to thank them for?', { optional: true, eg: 'For teaching me to drive in a field.' }),
      ],
      [one('keep', 'What will you do with it?', ['Keep it here', 'Read it to someone', 'Read it out at a place that was theirs', 'Write it by hand and burn or bury it'], { own: true, eg: 'Read it out at a place that was theirs' })],
    ],
    go: {
      title: 'Your letter',
      rows: [
        { label: 'To them', from: 'dear' },
        { label: 'What you wanted to say', from: 'say' },
        { label: 'Thank you', from: 'thanks' },
        { label: 'What you will do with it', from: 'keep' },
        { label: 'Afterwards', text: 'Do something ordinary. Put the kettle on, or ring someone.' },
      ],
      askInDays: 2,
    },
    after: [[
      one('feel', 'How do you feel about it now?', ['Lighter', 'Sad, but it was good', 'Upset by it', 'There is more to say'], { eg: 'Sad, but it was good' }),
      write('noticed', 'What would they have answered?', { optional: true, eg: 'He would have said “Well, you did not ask.”' }),
    ]],
    found: {
      title: 'What you said',
      rows: [
        { label: 'What you wanted to say', from: 'say' },
        { label: 'How it feels now', from: 'feel' },
        { label: 'What they would have answered', from: 'noticed' },
      ],
      next: {
        by: 'feel',
        texts: [
          'Write again whenever you have news for them.',
          'Sadness like this often means that you said something true.',
          'Then leave it alone for now, and be with someone today. A therapist can help you with the hard part.',
          'Write another one. It does not have to be polite.',
        ],
      },
    },
  },
  {
    id: 'grief-non-death-loss',
    toolType: 'lib_grief_non_death_loss',
    why: 'Nobody sends a card when a friendship ends, or a dream does not come true. If you give the loss a name, you no longer have to pretend that it is nothing.',
    scene: 'Emma and her best friend have slowly stopped talking. Nobody died, and there was no argument, so she feels silly for being so sad.',
    basis: 'Research on grief that other people do not recognise',
    ask: [
      [write('loss', 'What have you lost?', { hint: 'A friendship, your health, a home, the life you had planned.', eg: 'My best friend. We just stopped.' })],
      [
        write('meant', 'What went with it?', { tip: 'Often it is more than one thing.', eg: 'Someone who knew me at sixteen. And Friday nights.' }),
        write('heard', 'Who would understand that this is a real loss?', { eg: 'My colleague Jo. She has told me something like it.' }),
      ],
      [write('mark', 'How could you mark it, in a small way?', { eg: 'Put our photo in the box with the good things, and not in the bin.' })],
    ],
    go: {
      title: 'It was real',
      rows: [
        { label: 'What you lost', from: 'loss' },
        { label: 'What went with it', from: 'meant' },
        { label: 'Who might understand', from: 'heard' },
        { label: 'How you will mark it', from: 'mark' },
        { label: 'If someone says “At least…”', text: '“I know. It still hurts.”' },
      ],
      askInDays: 7,
    },
    after: [[
      one('did', 'What has happened since?', ['I marked it', 'I told someone', 'Both', 'Neither yet'], { eg: 'I told someone' }),
      write('noticed', 'What was it like?', { optional: true, eg: 'She said “That is like a divorce.” I nearly cried.' }),
    ]],
    found: {
      title: 'A loss with a name',
      rows: [
        { label: 'What you lost', from: 'loss' },
        { label: 'What has happened since', from: 'did' },
        { label: 'What it was like', from: 'noticed' },
      ],
      next: {
        by: 'did',
        texts: [
          'Tell one person as well, if you can. It is lighter when somebody else knows.',
          'Stay in touch with that person. It is rare to be understood like that.',
          'You have taken it seriously, and that is what it needed. Now look at which part of it you could find again somewhere else.',
          'You have written it down, and that is a beginning. Telling one person can come later.',
        ],
      },
    },
  },
  {
    id: 'grief-pet-loss',
    toolType: 'lib_grief_pet_loss',
    why: 'They were there every single day, and nobody else loved you quite like that. The grief can be as strong as for a person, and you do not have to apologise for it.',
    scene: 'Rob’s dog Biscuit died three weeks ago. He still puts his shoes on at six o’clock, when they used to go out.',
    careful: 'If you had to decide to end their life, guilt is very common. Talk to your vet about it. They can tell you what they saw.',
    basis: 'Research on grief after losing a pet',
    ask: [
      [write('name', 'What was their name, and what were they like?', { eg: 'Biscuit. She was afraid of the hoover, and of nothing else.' })],
      [
        write('gap', 'When in the day do you miss them most?', { eg: 'Six o’clock, when we used to go out.' }),
        write('fill', 'What could you do at that time this week?', { hint: 'You are not replacing them.', eg: 'Walk the same way, and ring my mum while I do.' }),
      ],
      [one('mark', 'How would you like to remember them?', ['A photo where I see it', 'Plant something', 'Keep their collar', 'Write down their story', 'Give something to an animal shelter'], { own: true, eg: 'A photo where I see it' })],
    ],
    go: {
      title: 'For them',
      rows: [
        { label: 'Who they were', from: 'name' },
        { label: 'At the hardest time of day', from: 'fill' },
        { label: 'How you will remember them', from: 'mark' },
        { label: 'If someone says “It was only a pet”', text: '“Not to me.”' },
      ],
      askInDays: 7,
    },
    after: [[
      one('now', 'How is that time of day now?', ['A bit easier', 'Still very empty', 'It changes'], { eg: 'It changes' }),
      write('noticed', 'What do you find yourself remembering?', { optional: true, eg: 'How she sighed before lying down.' }),
    ]],
    found: {
      title: 'What they left',
      rows: [
        { label: 'Who they were', from: 'name' },
        { label: 'How it is now', from: 'now' },
        { label: 'What you remember', from: 'noticed' },
      ],
      next: {
        by: 'now',
        texts: [
          'It is all right that it gets easier. It does not make them less important.',
          'Be with someone at that hour if you can. There are also helplines and groups for people who have lost a pet.',
          'That is how grief often goes. Keep the walk, or whatever you chose, for another week.',
        ],
      },
    },
  },
  {
    id: 'before-goodbye',
    toolType: 'before_goodbye',
    why: 'When someone is very ill, you can spend all the time on appointments and pills. Deciding what matters to you helps you use some of it for the two of you.',
    scene: 'Simon’s father is in a hospice. The days are full of nurses and medicine, and Simon wants to use some of the time for the two of them.',
    careful: 'Go by what they want and can manage. If you do not know what to expect, ask their nurse or doctor. They can tell you.',
    basis: 'Palliative care, and research on feeling prepared for a death',
    ask: [
      [
        many('say', 'What would you like them to know?', ['Thank you', 'I love you', 'I am sorry', 'I forgive you', 'I will be all right'], { eg: 'Thank you, and I love you' }),
        write('words', 'How would you say it?', { hint: 'You can also write it, or say it while they sleep.', eg: 'You always came to get me, wherever I was. Thank you, Dad.' }),
      ],
      [write('together', 'What could you still do together?', { tip: 'Small, and possible today.', eg: 'Listen to his Nina Simone record. Ask how he met Mum.' })],
      [
        write('ask', 'What do you need to ask the doctor or nurse?', { optional: true, eg: 'What will the last days look like? Who do we ring at night?' }),
        write('me', 'Who is looking after you?', { eg: 'Lena brings food on Mondays. I will let her.' }),
      ],
    ],
    go: {
      title: 'While there is time',
      rows: [
        { label: 'What you want to say', from: 'words' },
        { label: 'What you can still do', from: 'together' },
        { label: 'What to ask', from: 'ask' },
        { label: 'Who looks after you', from: 'me' },
        { label: 'If you cannot be there at the end', text: 'Some people die in the few minutes when nobody is in the room. It does not mean that you failed them.' },
      ],
      askInDays: 3,
    },
    after: [[
      one('did', 'Was there a moment for it?', ['Yes', 'A little', 'Not yet', 'They have died'], { eg: 'A little' }),
      write('noticed', 'What would you like to keep from it?', { optional: true, eg: 'He moved one finger to the music.' }),
    ]],
    found: {
      title: 'What you had',
      rows: [
        { label: 'What you wanted to say', from: 'words' },
        { label: 'Was there a moment?', from: 'did' },
        { label: 'What you want to keep', from: 'noticed' },
      ],
      next: {
        by: 'did',
        texts: [
          'Write down what was said, while you still remember the exact words.',
          'A little is a lot in these days. You do not have to say everything.',
          'Say the most important sentence first, the next time you go in. The rest can wait.',
          'We are so sorry. If something was left unsaid, you can still write it to them. For today, let someone be with you.',
        ],
      },
    },
  },
  {
    id: 'caring-slow-goodbye',
    toolType: 'lib_caring_slow_goodbye',
    why: 'You can miss someone who is sitting right next to you. That is grief, and it does not mean that you have given up on them.',
    scene: 'Ann’s wife has dementia and no longer follows a conversation. Ann misses her, although she is sitting on the same sofa.',
    careful: 'If you can no longer keep them or yourself safe, call their doctor or social services today.',
    basis: 'Research on grief during a long illness',
    ask: [
      [write('miss', 'What do you already miss?', { eg: 'Asking her what she thinks. She always had an opinion.' })],
      [
        write('still', 'What is still there?', { eg: 'She hums when I brush her hair.' }),
        write('meet', 'How could you have a bit of that this week?', { tip: 'Do not ask them to remember. Do something together.', eg: 'Brush her hair, with the old songs on.' }),
      ],
      [write('who', 'Who can hear how sad this is?', { eg: 'The man from the carers’ group. His wife is a year ahead.' })],
    ],
    go: {
      title: 'What is still here',
      rows: [
        { label: 'What you miss', from: 'miss' },
        { label: 'What is still there', from: 'still' },
        { label: 'For this week', from: 'meet' },
        { label: 'Who can listen', from: 'who' },
      ],
      askInDays: 6,
    },
    after: [[
      one('had', 'Was there a good moment?', ['Yes', 'A short one', 'Not this week'], { eg: 'A short one' }),
      write('noticed', 'What was it?', { optional: true, eg: 'She said “That is nice.” She meant it.' }),
    ]],
    found: {
      title: 'This week',
      rows: [
        { label: 'Was there a good moment?', from: 'had' },
        { label: 'What it was', from: 'noticed' },
        { label: 'What is still there', from: 'still' },
      ],
      next: {
        by: 'had',
        texts: [
          'Write it down with the date. Later you may be glad to have it.',
          'Short ones count. Try the same thing at the time of day when they are at their best.',
          'Some weeks have none, and it is not your fault. Spend an hour with someone who can look after you.',
        ],
      },
    },
  },
  {
    id: 'baby-loss-remember',
    toolType: 'lib_baby_loss_remember',
    why: 'You had already begun to love them, and to imagine a life with them. Whatever the week, you are allowed to grieve for your baby, and to remember them in your own way.',
    scene: 'Hannah lost her pregnancy at eleven weeks. People tell her that it was early, but she had already made room for a cot.',
    careful: `For heavy bleeding, fever or severe pain, call your maternity service or doctor straight away. ${NOT_ALONE}`,
    basis: 'Bereavement care after pregnancy and baby loss',
    ask: [
      [write('hope', 'What had you imagined?', { hint: 'You can leave this whenever you want to.', optional: true, eg: 'A December baby. We had already moved the desk.' })],
      [
        write('tell', 'What would you like to say to your baby?', { optional: true, eg: 'We were so happy when we knew about you.' }),
        one('way', 'Is there a way you would like to remember them?', ['A name', 'A candle', 'A plant or a tree', 'A letter', 'Something to wear', 'Not now'], { own: true, eg: 'A plant or a tree' }),
      ],
      [write('who', 'Who can you talk to about them?', { hint: 'Your partner may grieve in another way. It does not mean they feel less.', eg: 'My sister. She asked if we had a name.' })],
    ],
    go: {
      title: 'Your baby',
      rows: [
        { label: 'What you wanted to say', from: 'tell' },
        { label: 'How you will remember them', from: 'way' },
        { label: 'Who you can talk to', from: 'who' },
        { label: 'If people do not know what to say', text: '“You do not have to say anything. It helps when you ask about them.”' },
      ],
      askInDays: 7,
    },
    after: [[
      one('now', 'How are you now?', ['A little steadier', 'Up and down', 'Very low'], { eg: 'Up and down' }),
      write('noticed', 'What has helped, or hurt?', { optional: true, eg: 'It hurt when people said “at least it was early”.' }),
    ]],
    found: {
      title: 'How you are',
      rows: [
        { label: 'How you will remember them', from: 'way' },
        { label: 'How you are now', from: 'now' },
        { label: 'What helped, or hurt', from: 'noticed' },
      ],
      next: {
        by: 'now',
        texts: [
          'The due date may bring it back. “Getting through a hard date” can help you plan for it.',
          'That is to be expected. Your maternity service or a baby loss charity can put you in touch with other parents.',
          'Please speak to your doctor or midwife this week. You do not need to be further along, or to feel worse, to get help.',
        ],
      },
    },
  },
  {
    id: 'baby-news-plan',
    toolType: 'lib_baby_news_plan',
    why: 'You can be glad for a friend and go home and cry. Knowing how you will answer, and when you can leave, makes these days easier to get through.',
    scene: 'Rachel and Tom have been trying for a baby for two years. Now her cousin has invited her to a baby shower.',
    basis: 'Coping ahead, a skill from dialectical behaviour therapy (DBT)',
    ask: [
      [write('hard', 'What is coming up?', { eg: 'My cousin’s baby shower on Saturday.' })],
      [
        one('do', 'What would you like to do?', ['Go for a short time', 'Send a card or a present', 'Say no this time', 'See them alone, later'], { own: true, eg: 'Send a card or a present' }),
        write('say', 'What will you tell them?', { eg: 'I am so happy for you. Saturday is too hard for me, but I would love to see you afterwards.' }),
      ],
      [
        write('answer', 'What will you say if someone asks about you?', { eg: '“That is a sore subject. How is your new kitchen?”' }),
        write('after', 'What will you do for yourself that day?', { eg: 'Go swimming with Tom. No talking about it.' }),
      ],
    ],
    go: {
      title: 'Your plan',
      rows: [
        { label: 'What you will do', from: 'do' },
        { label: 'What you will tell them', from: 'say' },
        { label: 'If someone asks', from: 'answer' },
        { label: 'For yourself', from: 'after' },
      ],
      askInDays: 7,
    },
    after: [[
      one('was', 'How did it go?', ['Better than I feared', 'It hurt', "It hasn't happened yet"], { eg: 'It hurt' }),
      write('noticed', 'What helped?', { optional: true, eg: 'She wrote back “Of course. I love you.”' }),
    ]],
    found: {
      title: 'How it went',
      rows: [
        { label: 'What you did', from: 'do' },
        { label: 'How it was', from: 'was' },
        { label: 'What helped', from: 'noticed' },
      ],
      next: {
        by: 'was',
        texts: [
          'Keep your sentence for the next time someone asks.',
          'Of course it did. Tell someone who knows the whole story, and mute the photos for a few weeks.',
          'You can change your mind on the day, in either direction.',
        ],
      },
    },
  },
  {
    id: 'fertility-waiting',
    toolType: 'lib_fertility_waiting',
    why: 'Waiting can fill every corner of your life. If the subject has its own time, there is a bit of room for the rest of you.',
    scene: 'Megan and Sam are waiting for a fertility treatment. They have stopped making plans, in case the clinic rings.',
    basis: 'Worry time, from CBT, and values work',
    ask: [
      [write('taken', 'What has the waiting taken over?', { eg: 'Weekends. We do not book anything, just in case.' })],
      [
        one('limit', 'When will you talk about it, or look things up?', ['Half an hour in the evening', 'Only on certain days', 'Only with my partner', 'Not after eight in the evening'], { own: true, eg: 'Not after eight in the evening' }),
        write('keep', 'What will you do just because you enjoy it?', { eg: 'Book the cabin in May. We can always cancel it.' }),
      ],
      [write('us', 'What do you need from the people close to you this week?', { optional: true, eg: 'That Sam asks how I am, and not only what the clinic said.' })],
    ],
    go: {
      title: 'Room for the rest of you',
      rows: [
        { label: 'When you will talk about it', from: 'limit' },
        { label: 'Something you enjoy', from: 'keep' },
        { label: 'What you need', from: 'us' },
        { label: 'If it comes up at another time', text: 'Write it down for later. You are not forgetting it, only putting it somewhere.' },
      ],
      askInDays: 7,
    },
    after: [[
      one('room', 'Was there more room this week?', ['Yes, a bit', 'Not really', 'It was a very hard week'], { eg: 'Yes, a bit' }),
      write('noticed', 'What did you do with it?', { optional: true, eg: 'We argued about cabins. It was lovely.' }),
    ]],
    found: {
      title: 'Your week',
      rows: [
        { label: 'When you talked about it', from: 'limit' },
        { label: 'Was there more room?', from: 'room' },
        { label: 'What you did with it', from: 'noticed' },
      ],
      next: {
        by: 'room',
        texts: [
          'Keep the same limit, and plan one more thing that has nothing to do with it.',
          'Choose an easier limit, such as one evening a week without it.',
          'Then do only what is needed. Many clinics have a counsellor, and you can ask for one at any point.',
        ],
      },
    },
  },
  {
    id: 'fertility-care-plan',
    toolType: 'fertility_care_plan',
    why: 'There are always the same few moments that hurt the most. You can prepare for those, and then you do not have to be on guard all the time.',
    scene: 'Noor does a pregnancy test every month before she goes to work. When it is negative, she has to go into a meeting.',
    careful: 'If you feel hopeless, or cannot see a life without a baby, please talk to your doctor, clinic or therapist now, and not after the next result.',
    basis: 'Coping ahead, and support used in fertility care',
    ask: [
      [one('hardest', 'What hurts the most at the moment?', ['The wait each month', 'Treatment', 'Other people’s news', 'Questions', 'Money', 'Tension between us'], { own: true, eg: 'The wait each month' })],
      [
        write('moment', 'What is the worst moment of it?', { eg: 'Doing the test alone, before work.' }),
        write('plan', 'What will you do differently next time?', { eg: 'Test on Saturday, with Ali at home. No plans before noon.' }),
      ],
      [
        write('answer', 'What will you say when people ask?', { eg: 'We are not talking about that at the moment, but thank you.' }),
        write('who', 'Who can know what is really going on?', { eg: 'My friend Dee. She does not give advice.' }),
      ],
    ],
    go: {
      title: 'For the hardest moment',
      rows: [
        { label: 'The hardest moment', from: 'moment' },
        { label: 'What you will do', from: 'plan' },
        { label: 'If people ask', from: 'answer' },
        { label: 'Who knows', from: 'who' },
      ],
      askInDays: 14,
    },
    after: [[
      one('was', 'Has that moment come?', ['Yes, and it was a bit easier', 'Yes, and it was awful', 'Not yet'], { eg: 'Yes, and it was a bit easier' }),
      write('noticed', 'What helped, or was missing?', { optional: true, eg: 'Having the morning free. We went back to bed.' }),
    ]],
    found: {
      title: 'That moment',
      rows: [
        { label: 'What you planned', from: 'plan' },
        { label: 'How it was', from: 'was' },
        { label: 'What helped, or was missing', from: 'noticed' },
      ],
      next: {
        by: 'was',
        texts: [
          'Keep the plan as it is. You can use it as often as you need to.',
          'That is so hard. Be kind to yourself today, and tell the person who knows. You do not have to decide about the next step this week.',
          'Then you do not have to think about it until it does. The plan is ready.',
        ],
      },
    },
  },
];
