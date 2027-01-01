import { many, one, when, write, type RealExercise } from './types';

const URGENT = 'If you hardly sleep for several nights, feel you are in danger, or a voice tells you to hurt yourself or somebody else, get help today.';
const DANGER = 'If they are in danger right now, call emergency services, and stay with them if it is safe for you.';

/** Moods that go up and down, unusual experiences, staying well and worrying about someone. */
export const STEADY_EXERCISES: RealExercise[] = [
  {
    id: 'mood-my-signs',
    toolType: 'lib_mood_my_signs',
    why: 'A high rarely comes overnight. First you sleep an hour less, then you have three ideas, then you ring people at midnight. If you know the first sign, you can act while it is still small.',
    scene: 'Oliver has bipolar disorder, and is well at the moment. He wants to recognise the next high or low before it gets big.',
    careful: URGENT,
    basis: 'Relapse prevention for bipolar disorder',
    ask: [
      [write('well', 'What are you like when you are well?', { hint: 'That is what you will measure by.', eg: 'I sleep for seven hours, and I answer messages the next day.' })],
      [many('up', 'What changes first when you are going up?', ['I sleep less', 'I talk faster', 'I spend more', 'Lots of ideas', 'Everyone is too slow', 'I feel that I can do anything'], { eg: 'I sleep less' })],
      [many('down', 'And when you are going down?', ['I sleep more', 'I cancel things', 'I stop answering', 'Everything is slow', 'I stop washing', 'I see no point'], { eg: 'I stop answering' })],
      [
        write('who', 'Who may tell you if they notice it?', { eg: 'My brother. He sees it three days before I do.' }),
        write('words', 'What words should they use?', { eg: '“You are texting in capitals again.”' }),
      ],
    ],
    found: {
      title: 'My early signs',
      rows: [
        { label: 'When you are well', from: 'well' },
        { label: 'Going up', from: 'up' },
        { label: 'Going down', from: 'down' },
        { label: 'May tell you', from: 'who' },
      ],
      next: { texts: ['Show it to this person and to your care team. Agree what you will do when two of the signs appear, and not only at the tenth.'] },
    },
  },
  {
    id: 'mood-steady-rhythm',
    toolType: 'lib_mood_steady_rhythm',
    why: 'Your mood likes rails. Getting up, eating, people and going to bed at about the same times keeps your inner clock steady. It does not have to be strict. An hour either way is fine.',
    scene: 'Ella has bipolar disorder. When she goes to bed at a different time each night, her mood begins to swing.',
    basis: 'Interpersonal and social rhythm therapy',
    ask: [
      [
        write('up', 'When do you want to get up, on Sundays too?', { eg: '7.30' }),
        write('bed', 'And when will the day end?', { eg: 'Screen off at 10. Bed at 11.' }),
      ],
      [
        write('people', 'When will you see or speak to someone for the first time?', { eg: 'At the kiosk, at about 8.' }),
        write('knock', 'What will throw you off this week, and what will you do then?', { eg: 'The birthday on Saturday. I will go home at midnight, and get up at 8.30.' }),
      ],
    ],
    go: {
      title: 'Your rails for this week',
      rows: [
        { label: 'Get up', from: 'up' },
        { label: 'First person', from: 'people' },
        { label: 'End of the day', from: 'bed' },
        { label: 'If something gets in the way', from: 'knock' },
      ],
      askInDays: 7,
    },
    after: [[
      one('was', 'How often did it work?', ['Most days', 'Some days', 'Hardly at all'], { eg: 'Some days' }),
      write('noticed', 'What did you notice?', { optional: true, eg: 'On Sunday I got up at 11, and was wide awake at night.' }),
    ]],
    found: {
      title: 'Your rhythm',
      rows: [
        { label: 'Get up', from: 'up' },
        { label: 'How often it worked', from: 'was' },
        { label: 'What you noticed', from: 'noticed' },
      ],
      next: {
        by: 'was',
        texts: [
          'Keep it like this. It is dull, and it is one of the best things that you can do for yourself.',
          'Only keep the time for getting up, the rest will follow more easily.',
          'That can be real life, or it can be an early sign. If you are sleeping much less or much more, tell your care team.',
        ],
      },
    },
  },
  {
    id: 'mood-high-brakes',
    toolType: 'lib_mood_high_brakes',
    why: 'When you are high, you do not think that you need brakes. You think that the others need more petrol. So you decide now, while you are calm, what will protect you then.',
    scene: 'During her last high, Christa bought two bicycles and wrote her boss an angry message. Now she is well, and plans ahead.',
    careful: URGENT,
    basis: 'Advance planning for bipolar disorder',
    ask: [
      [write('cost', 'What did your last high cost you?', { hint: 'Money, messages, sex, driving, a job.', eg: 'Two bicycles, and a message to my boss.' })],
      [
        many('money', 'What will protect your money?', ['Wait for two nights', 'Give someone my card', 'A limit with the bank', 'Delete saved cards'], { eg: 'Give someone my card' }),
        write('nights', 'After how many short nights will you ring, and whom?', { eg: 'After two. Dr Sall’s surgery.' }),
      ],
      [write('note', 'What does the calm you want to say to the fast you?', { eg: 'You are not a genius, you are tired. Give Jo the card. I love you.' })],
    ],
    found: {
      title: 'Your brakes',
      rows: [
        { label: 'Money', from: 'money' },
        { label: 'You will ring', from: 'nights' },
        { label: 'From me to me', from: 'note' },
      ],
      next: { texts: ['Give it to the person who is to hold on to you, and show it to your care team. Do not change or stop medicines by yourself, neither when you are high nor when you feel well.'] },
    },
  },
  {
    id: 'mood-after-episode',
    toolType: 'lib_mood_after_episode',
    why: 'It is quiet, and there are bills, unread messages and faces. You were ill. That explains it, and you may still want to put some of it right. Not all of it, and not this week.',
    scene: 'Fabian is well again after an episode, and sees what has been left behind. He is ashamed of the message that he sent to his boss.',
    careful: 'The time after an episode can be dangerous. If you are so ashamed that you do not want to live, get help now.',
    basis: 'Recovery after a mood episode',
    ask: [
      [
        write('hard', 'What is the hardest thing to look at?', { eg: 'The message to my boss.' }),
        one('first', 'What comes first?', ['My health', 'Money', 'One person', 'Work or study', 'Sleep, and nothing else'], { eg: 'One person' }),
      ],
      [
        write('say', 'What could you say, in two sentences?', { eg: 'I was ill, and what I wrote was part of it. I am sorry, and I am having treatment.' }),
        write('step', 'What is a first step that you can manage?', { eg: 'Ring HR with Jo sitting next to me.' }),
      ],
    ],
    go: {
      title: 'One thing',
      rows: [
        { label: 'First', from: 'first' },
        { label: 'You could say', from: 'say' },
        { label: 'First step', from: 'step' },
        { label: 'The rest', text: 'It can wait. You do not owe anybody your whole medical history.' },
      ],
      askInDays: 7,
    },
    after: [[
      one('was', 'How was it?', ['Better than I feared', 'Hard, but done', 'Not yet', 'It is getting too much for me'], { eg: 'Better than I feared' }),
      write('noticed', 'What do you want to remember for next time?', { optional: true, eg: 'That it began with the bicycles.' }),
    ]],
    found: {
      title: 'Afterwards',
      rows: [
        { label: 'What came first', from: 'first' },
        { label: 'How it was', from: 'was' },
        { label: 'For next time', from: 'noticed' },
      ],
      next: {
        by: 'was',
        texts: [
          'Good. Take the next one in a week, and not tomorrow.',
          'That was the brave part. Now rest. What will do you good this evening?',
          'Make it half the size, or let someone do it with you.',
          'Then stop with the repairs. Ring your care team today, and say it exactly like that.',
        ],
      },
    },
  },
  {
    id: 'voices-what-helps',
    toolType: 'lib_voices_what_helps',
    why: 'Many people hear voices at some time in their lives. You do not have to fight them all day long. You can find out when they are loud, what makes them quieter, and that they may say things that you do not do.',
    scene: 'Nico hears voices, mostly in the evening. His team knows about it, and he would like to have his evenings back.',
    careful: URGENT,
    basis: 'Coping strategies from CBT for psychosis',
    ask: [
      [many('loud', 'When are they louder?', ['When I am tired', 'When I am alone', 'With stress', 'When it is noisy', 'At night', 'After drinking or drugs'], { eg: 'At night' })],
      [many('help', 'What do you want to try out?', ['Headphones, one ear', 'Humming', 'Reading aloud', 'Talking to someone', 'Moving', 'Something with my hands', 'Answering them at a fixed time'], { eg: 'Humming' })],
      [
        write('say', 'What will you say to them?', { eg: 'I can hear you. I am going to do the washing-up now.' }),
        write('call', 'Whom will you ring if they order you to do something?', { eg: 'The team. The number is on the fridge.' }),
      ],
    ],
    go: {
      title: 'Try one thing',
      rows: [
        { label: 'Louder', from: 'loud' },
        { label: 'You will try', from: 'help' },
        { label: 'You will say', from: 'say' },
        { label: 'If they order you to do something', from: 'call' },
      ],
      askInDays: 4,
    },
    after: [[
      one('was', 'What happened?', ['They got quieter', 'They were there, but I minded less', 'It did not help', 'They got worse'], { eg: 'They were there, but I minded less' }),
      write('noticed', 'What did you find out?', { optional: true, eg: 'With one ear free I still hear the door.' }),
    ]],
    found: {
      title: 'What helps',
      rows: [
        { label: 'You tried', from: 'help' },
        { label: 'What happened', from: 'was' },
        { label: 'What you found out', from: 'noticed' },
      ],
      next: {
        by: 'was',
        texts: [
          'Write it down for bad days, and tell your team.',
          'That is a real success. It is not about silence, but about having your day back.',
          'Try the next one. If you have not talked to a professional about the voices yet, do that this week.',
          'Ring your team or your doctor today. If you do not feel safe, call emergency services.',
        ],
      },
    },
  },
  {
    id: 'unusual-check-it-out',
    toolType: 'lib_unusual_check_it_out',
    why: 'You are frightened, and the fear is real. What is behind it, you can look at calmly with somebody. You do not have to decide today who is right.',
    scene: 'Aaron has seen the same white van in his street twice. He believes that he is being watched, and he is frightened.',
    careful: 'Do not follow or confront anybody. If you feel in danger, go to where there are people, and ring for help.',
    basis: 'CBT for psychosis',
    ask: [
      [write('saw', 'What happened? Only what a camera would have seen.', { eg: 'The same white van was there on Monday and on Wednesday.' })],
      [
        write('mean', 'What do you think it means?', { eg: 'That they are watching me.' }),
        one('sure', 'How sure does it feel?', ['Completely', 'Quite', 'I am not certain'], { eg: 'Quite' }),
      ],
      [
        write('safe', 'What would make you feel safer today?', { eg: 'Curtains closed, and sleeping at Mum’s.' }),
        write('who', 'Who will you show this to?', { hint: 'Someone who does not laugh and does not argue.', eg: 'Mum, and on Thursday Nurse Adeyemi.' }),
      ],
    ],
    go: {
      title: 'Not alone with it',
      rows: [
        { label: 'What happened', from: 'saw' },
        { label: 'What you think', from: 'mean' },
        { label: 'Safer today', from: 'safe' },
        { label: 'You will show it to', from: 'who' },
      ],
      askInDays: 2,
    },
    after: [[
      one('was', 'How is the fear now?', ['Smaller', 'The same', 'Bigger', 'I have not told anybody'], { eg: 'Smaller' }),
      write('noticed', 'What did they say?', { optional: true, eg: 'She did not know either. We had tea with the curtains closed.' }),
    ]],
    found: {
      title: 'You looked at it with someone',
      rows: [
        { label: 'What happened', from: 'saw' },
        { label: 'How the fear is', from: 'was' },
        { label: 'What they said', from: 'noticed' },
      ],
      next: {
        by: 'was',
        texts: [
          'Good. Do it the same way with the next one. Sleep and food help more than you would think.',
          'Tell a doctor or your team about it this week. They have seen it often, and early help works better.',
          'Do not wait. Ring your team, a doctor or emergency services today, and ask someone to stay with you.',
          'Is there a doctor or a helpline that you could tell first? You can read this page out to them.',
        ],
      },
    },
  },
  {
    id: 'relapse-prevention',
    toolType: 'relapse_prevention',
    why: 'The best time to think about a bad day is a good one. Planning for it does not mean that it will come. It is like putting an umbrella by the door.',
    scene: 'Mona has been doing well since summer. She knows that November is hard for her, so she plans for it in September.',
    basis: 'Relapse prevention',
    ask: [
      [
        write('risk', 'What makes things harder for you?', { eg: 'Payday. My sister’s visits. November.' }),
        write('sign', 'How do you notice that you are slipping?', { hint: 'The small sign, not the big one.', eg: 'I do not open the post.' }),
      ],
      [
        write('do', 'What will you do on the same day?', { eg: 'Walk to the river. Give my bank card to Bashir.' }),
        write('who', 'Who will you tell, and how?', { eg: 'Bashir. One word is enough: “Umbrella.”' }),
      ],
      [write('keep', 'What is it worth staying on track for?', { eg: 'Saturday mornings with a clear head.' })],
    ],
    found: {
      title: 'Your umbrella',
      rows: [
        { label: 'Gets harder with', from: 'risk' },
        { label: 'First sign', from: 'sign' },
        { label: 'The same day', from: 'do' },
        { label: 'You will tell', from: 'who' },
        { label: 'Worth it for', from: 'keep' },
      ],
      next: { texts: ['Tell this person about it today, so that they know what the word means. If it does happen, go back to this page, and not to the beginning.'] },
    },
  },
  {
    id: 'early-warning-signs',
    toolType: 'early_warning_signs',
    why: 'Every person has their own first signs, like a car that makes a certain noise. If you and somebody else know the noise, you go to the garage, and not into the ditch.',
    scene: 'Before Gregor became ill last time, he did not trust anyone for days. He wants somebody to notice sooner next time.',
    careful: URGENT,
    basis: 'Early intervention and relapse signatures',
    ask: [
      [many('signs', 'What are your first signs?', ['Sleeping much less', 'Sleeping much more', 'Racing thoughts', 'Being suspicious', 'Hearing or seeing things', 'Withdrawing', 'Not eating', 'Forgetting medicine'], { eg: 'Being suspicious' })],
      [
        write('before', 'What usually comes before it?', { eg: 'Night shifts, two in a row.' }),
        write('do', 'What will you do at two signs?', { eg: 'Swap my shift. No drinking. Ring the team.' }),
      ],
      [write('who', 'Who else will look out, and which number do they ring?', { eg: 'Anouk. She has the team’s number.' })],
    ],
    found: {
      title: 'My early signs',
      rows: [
        { label: 'First signs', from: 'signs' },
        { label: 'Usually comes before', from: 'before' },
        { label: 'At two signs', from: 'do' },
        { label: 'Looks out with you', from: 'who' },
      ],
      next: { texts: ['Give a copy to this person and to your team. You may ring because of a small sign. That is what the page is there for.'] },
    },
  },
  {
    id: 'urge-plan',
    toolType: 'urge_plan',
    why: 'The urge comes like a wave. It rises, and it falls, even if you do nothing. This page is for the minutes at the top. Write it now, so that you do not have to think then.',
    scene: 'Sometimes, late at night, Romy has the urge to hurt herself. This afternoon she feels calm, and writes down what she will do then.',
    careful: 'If you have hurt yourself badly or do not want to live, call emergency services or a crisis line now.',
    basis: 'Self-harm care and DBT distress tolerance',
    ask: [
      [many('before', 'What usually comes before it?', ['Everything is too much', 'I feel nothing', 'Anger', 'Shame', 'Being rejected', 'Being alone at night'], { eg: 'Being alone at night' })],
      [
        many('first', 'What will you do for the first ten minutes?', ['Go to where there are people', 'Put things out of reach', 'Cold water on my face', 'Move until I am out of breath', 'Music, loud', 'Write or draw', 'Hold my pet'], { eg: 'Put things out of reach' }),
      ],
      [
        write('who', 'Whom will you write to or ring?', { hint: 'With the number. A helpline counts.', eg: 'Sam. “Can you talk about something else with me?”' }),
        write('say', 'What do you want to hear at that moment?', { eg: 'It will be lower in ten minutes. You are not bad.' }),
      ],
    ],
    found: {
      title: 'For the top of the wave',
      rows: [
        { label: 'For ten minutes', from: 'first' },
        { label: 'You will reach', from: 'who' },
        { label: 'Hear this', from: 'say' },
      ],
      next: { texts: ['Tell one person that this page exists. If it does happen after all, look after the wound, tell somebody, and begin again. You deserve care, and not punishment.'] },
    },
  },
  {
    id: 'someone-start-talk',
    toolType: 'lib_someone_start_talk',
    why: 'You are afraid of saying the wrong thing. Mostly nobody says anything, and that is worse. You do not need a solution. You need one sentence, and the patience for the silence after it.',
    scene: 'Basti’s friend has not come to football for weeks. Basti is worried, and does not know how to begin.',
    careful: DANGER,
    basis: 'Mental health first aid',
    ask: [
      [write('noticed', 'What have you noticed?', { hint: 'What you saw, not what you think it is.', eg: 'He has not come to football since September.' })],
      [
        write('say', 'How will you begin?', { eg: 'I have been thinking about you. You are missing on Tuesdays. How are you really?' }),
        write('not', 'What do you want to leave out?', { eg: '“Pull yourself together.” And my story about my aunt.' }),
      ],
      [when('when', 'When could you do it?', { hint: 'Side by side is easiest: in the car, on a walk.' })],
    ],
    go: {
      title: 'Your conversation',
      rows: [
        { label: 'What you saw', from: 'noticed' },
        { label: 'You will say', from: 'say' },
        { label: 'You will leave out', from: 'not' },
        { label: 'If they say, “I am fine”', text: '“All right. I will ask again on Friday, because it matters to me.”' },
      ],
      askAfter: 120,
    },
    after: [[
      one('was', 'What happened?', ['They talked', 'Only a little', 'They did not want to', 'I am very worried', 'It did not happen'], { eg: 'Only a little' }),
      write('noticed2', 'What do you want to do next?', { optional: true, eg: 'Pick him up on Tuesday. Just like that.' }),
    ]],
    found: {
      title: 'You asked',
      rows: [
        { label: 'What you said', from: 'say' },
        { label: 'What happened', from: 'was' },
        { label: 'What next', from: 'noticed2' },
      ],
      next: {
        by: 'was',
        texts: [
          'Good. Ask what would help, and whether you can go with them to a doctor. And keep it to yourself.',
          'A little is a door. Send a message tomorrow, without a question.',
          'They know now that you have seen it. Ask again in a few days, and in the meantime just do something nice.',
          'Then ask directly whether they are thinking about killing themselves. “If you fear for their life” helps you with that. If they are in danger, call emergency services.',
          'What was missing: the time, the place or the words? You can also write it.',
        ],
      },
    },
  },
  {
    id: 'someone-ask-suicide',
    toolType: 'lib_someone_ask_suicide',
    why: 'You will not put the idea into their head by asking. Often it is a relief that somebody finally says the word. Say it clearly, so that they can answer clearly.',
    scene: 'Ulrike’s friend has given her cat away and talks as if she were saying goodbye. Ulrike is afraid for her life.',
    careful: DANGER,
    basis: 'Suicide first aid: ask, listen, stay, connect',
    ask: [
      [write('worry', 'What worries you?', { eg: 'She gave her cat away.' })],
      [
        write('ask', 'How will you ask?', { hint: 'With the word itself.', eg: 'Are you thinking about killing yourself?' }),
        many('help', 'Who will you get help from?', ['Emergency services', 'A crisis line', 'Their doctor', 'Their family', 'Their therapist'], { eg: 'A crisis line' }),
      ],
      [write('me', 'Who will look after you?', { eg: 'My wife. She knows that I am here.' })],
    ],
    go: {
      title: 'Ask today',
      rows: [
        { label: 'You will ask', from: 'ask' },
        { label: 'If they say yes', text: 'Stay calm. “Thank you for telling me. I am staying with you, and we will get help.” Ask about a plan. Keep dangerous things away from them.' },
        { label: 'Help from', from: 'help' },
        { label: 'Do not promise', text: 'Not to tell anyone. Say, “I will not keep that to myself, because you matter to me.”' },
      ],
      askInDays: 1,
    },
    after: [[
      one('was', 'What did they say?', ['Yes, and help is there', 'Yes, and nobody knows yet', 'No', 'I have not asked'], { eg: 'Yes, and help is there' }),
      write('noticed', 'How are you yourself?', { optional: true, eg: 'Shaky. I am going to bed now.' }),
    ]],
    found: {
      title: 'You asked',
      rows: [
        { label: 'What they said', from: 'was' },
        { label: 'How you are', from: 'noticed' },
        { label: 'Looks after you', from: 'me' },
      ],
      next: {
        by: 'was',
        texts: [
          'You have done something very big. Get in touch tomorrow as well, and next week. And tell someone how it was for you.',
          'Please do not carry this alone. Ring a crisis line, their doctor or emergency services now, together with them if possible. Do not leave them alone if they have a plan.',
          'Good that you asked. If your gut says something else, say so, and ask again soon.',
          'What is holding you back? You can ring a crisis line yourself. They will help you with the words. If it is urgent, call emergency services now.',
        ],
      },
    },
  },
  {
    id: 'ask-someone',
    toolType: 'ask_someone',
    why: 'You have a feeling that something is wrong. You could be mistaken. Asking and being mistaken costs you an awkward minute. Not asking can cost more.',
    scene: 'Over dinner, Cem’s brother said that everybody would be better off without him. Nobody answered, and Cem cannot forget it.',
    careful: DANGER,
    basis: 'Suicide first aid guidance',
    ask: [
      [many('noticed', 'What have you noticed?', ['Talks about dying', 'Says they are a burden', 'Withdraws', 'Gives things away', 'Drinks more', 'Seems without hope', 'Is suddenly very calm'], { eg: 'Says they are a burden' })],
      [
        write('say', 'What will you say?', { eg: 'You said that we would be better off without you. I got a fright. Are you thinking about suicide?' }),
        many('help', 'Where will you go together?', ['Ring a crisis line', 'To the doctor', 'To their mental health team', 'Emergency services', 'To someone they trust'], { eg: 'Ring a crisis line' }),
      ],
      [write('me', 'Who will you talk to afterwards?', { eg: 'My neighbour. Without names.' })],
    ],
    go: {
      title: 'Your words',
      rows: [
        { label: 'What you noticed', from: 'noticed' },
        { label: 'You will say', from: 'say' },
        { label: 'Then together', from: 'help' },
        { label: 'For you', from: 'me' },
      ],
      askInDays: 1,
    },
    after: [[
      one('was', 'How did it go?', ['We have help', 'We talked', 'They did not want to talk', 'I have not asked yet'], { eg: 'We talked' }),
      write('noticed2', 'What is still open?', { optional: true, eg: 'The doctor on Monday. I will drive.' }),
    ]],
    found: {
      title: 'You did not look away',
      rows: [
        { label: 'What you said', from: 'say' },
        { label: 'How it went', from: 'was' },
        { label: 'Still open', from: 'noticed2' },
      ],
      next: {
        by: 'was',
        texts: [
          'Stay in touch, also when it seems better. The weeks afterwards count.',
          'Good. Agree on the next step, with a day and a time. If they were thinking about suicide, a professional has to know about it.',
          'Tell them that you are not going away. If you are afraid for their life, get help even if they are angry with you.',
          'Ring a crisis line yourself. They will practise it with you. If it is urgent, do not wait.',
        ],
      },
    },
  },
  {
    id: 'someone-my-part',
    toolType: 'lib_someone_my_part',
    why: 'You can love somebody, and still not be able to live their life for them. If you carry everything, you will both fall over. It helps to look at whose bag is whose.',
    scene: 'Lara’s brother is ill, and she does almost everything for him. She wakes him, pays his phone bill and tells their mother that all is well.',
    careful: 'If it is a child, or somebody who cannot keep themselves safe, get professional help. Then it is not only about boundaries.',
    basis: 'Family support and boundaries',
    ask: [
      [write('do', 'What do you do for them at the moment?', { eg: 'I ring him awake, I pay his phone bill, I lie to Mum.' })],
      [
        write('mine', 'Which of these is really yours?', { eg: 'To be there on Sundays. To answer in an emergency.' }),
        write('theirs', 'Which is theirs, or belongs to a professional?', { eg: 'Getting up. The tablets.' }),
      ],
      [
        write('less', 'What will you stop this week?', { eg: 'Lying to Mum.' }),
        write('me', 'And what will you do for yourself?', { eg: 'Choir. With my phone off.' }),
      ],
    ],
    go: {
      title: 'Your bag',
      rows: [
        { label: 'Yours', from: 'mine' },
        { label: 'Theirs', from: 'theirs' },
        { label: 'You will stop', from: 'less' },
        { label: 'For you', from: 'me' },
      ],
      askInDays: 7,
    },
    after: [[
      one('was', 'How was it to put it down?', ['A relief', 'I felt guilty', 'I did it anyway', 'It got worse for them'], { eg: 'I felt guilty' }),
      write('noticed', 'What happened?', { optional: true, eg: 'Mum already knew. She has known for a year.' }),
    ]],
    found: {
      title: 'Whose bag is whose',
      rows: [
        { label: 'What you stopped', from: 'less' },
        { label: 'How it was', from: 'was' },
        { label: 'What happened', from: 'noticed' },
      ],
      next: {
        by: 'was',
        texts: [
          'Good. Tell them kindly, too: “I love you, and I am not doing that any more.”',
          'Guilt is the muscle ache of a new boundary. It gets less. Leave it down for one more week.',
          'That shows how strong the habit is. Take one that is smaller.',
          'That does not have to be because of you. Ring their team or doctor, and tell them what you see. And there are groups for relatives.',
        ],
      },
    },
  },
  {
    id: 'session-prep',
    toolType: 'session_prep',
    why: 'You know this: for fifty minutes you talk about the traffic, and with your hand on the door it occurs to you. This page puts the sentence with your hand on the door at the beginning.',
    scene: 'Rita sees her therapist tomorrow. Last time she only talked about her week, and the important thing came to her at the door.',
    basis: 'Setting an agenda, from CBT',
    ask: [
      [
        write('week', 'What stuck from this week?', { eg: 'The phone call with Dad.' }),
        write('felt', 'How was that for you?', { eg: 'Like being ten.' }),
      ],
      [
        write('door', 'What would you say with your hand on the door?', { hint: 'The thing that you would rather not mention.', eg: 'That I am drinking again, and more than I said.' }),
        write('want', 'What do you want to go home with?', { optional: true, eg: 'A plan for Sundays.' }),
      ],
    ],
    found: {
      title: 'For your session',
      rows: [
        { label: 'Begin with', from: 'door' },
        { label: 'What stuck', from: 'week' },
        { label: 'How it was', from: 'felt' },
        { label: 'To take home', from: 'want' },
      ],
      next: { texts: ['Open this page right at the start, and read out the first line. If you cannot say it, hand over your phone.'] },
    },
  },
  {
    id: 'trigger-tracker',
    toolType: 'trigger_tracker',
    why: 'You think that it came from nowhere. But mostly there was something, just before: a tone of voice, a smell, an empty stomach. If you write down three of these, you begin to see the thread.',
    scene: 'Fiona slammed the door after one sentence from her husband. It seemed to come from nowhere, so she looks at what came just before.',
    basis: 'Self-monitoring, from CBT',
    ask: [
      [
        write('what', 'What happened just before?', { hint: 'Place, person, words.', eg: 'He said “calm down”.' }),
        write('body', 'What did your body do first?', { eg: 'Jaw. Then hot ears.' }),
      ],
      [
        write('felt', 'What did you feel?', { eg: 'Angry. Underneath it, small.' }),
        write('did', 'And what did you do?', { eg: 'I went out, and slammed the door.' }),
      ],
      [write('like', 'What does it remind you of?', { optional: true, eg: 'My maths teacher.' })],
    ],
    found: {
      title: 'The thread',
      rows: [
        { label: 'Just before', from: 'what' },
        { label: 'Your body', from: 'body' },
        { label: 'What you felt', from: 'felt' },
        { label: 'What you did', from: 'did' },
      ],
      next: { texts: ['Write down the next two as well. Then lay them side by side, and look for what is the same. Next time your body will tell you a moment earlier.'] },
    },
  },
  {
    id: 'weekly-reflection',
    toolType: 'weekly_reflection',
    why: 'Weeks run into one another if nobody looks. Five minutes on a Sunday help you to see what was in it, and what you want to do differently.',
    scene: 'It is Sunday evening, and Tobias cannot say where the week has gone. He has a small daughter, Leila, and very little time.',
    basis: 'Reflective practice',
    ask: [
      [
        write('good', 'What do you want to keep from this week?', { eg: 'Leila, with soup on her nose.' }),
        write('hard', 'What was hard?', { eg: 'Wednesday. The whole of it.' }),
      ],
      [
        write('learned', 'What did you find out about yourself?', { eg: 'That I shout when I am hungry.' }),
        write('next', 'What one thing will you do differently?', { eg: 'A banana in my bag.' }),
      ],
    ],
    go: {
      title: 'Your week',
      rows: [
        { label: 'To keep', from: 'good' },
        { label: 'What was hard', from: 'hard' },
        { label: 'What you found out', from: 'learned' },
        { label: 'Next week', from: 'next' },
      ],
      askInDays: 7,
    },
    after: [[
      one('was', 'Did you do it differently?', ['Yes', 'Now and then', 'I forgot about it'], { eg: 'Now and then' }),
      write('noticed', 'What came of it?', { optional: true, eg: 'I shouted less. I have got a very old banana in my bag.' }),
    ]],
    found: {
      title: 'One week later',
      rows: [
        { label: 'What you kept', from: 'good' },
        { label: 'What you did differently', from: 'next' },
        { label: 'What came of it', from: 'noticed' },
      ],
      next: {
        by: 'was',
        texts: [
          'Good. Leave it like that, and do not add a second one yet.',
          'Now and then is how all habits begin. The same again this week.',
          'Then it was not important enough, or not near enough. Tie it to something: when I put on my shoes, then...',
        ],
      },
    },
  },
];
