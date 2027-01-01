import { many, one, when, write, type RealExercise } from './types';

const AFRAID = 'If you are afraid of how this person might react, do not use this with them. Talk to a domestic abuse service or someone safe first.';
const CHILD_SAFE = 'If you are afraid you might hurt your child, put them somewhere safe, step out of the room and call someone now. Asking for help protects both of you.';
const EMERGENCY = 'Feeling confused, seeing or hearing things others do not, hardly needing sleep, or thinking of harming yourself or your baby needs urgent medical help today. Use Get help now.';

export const FAMILY_EXERCISES: RealExercise[] = [
  {
    id: 'family-old-roles',
    toolType: 'lib_family_old_roles',
    why: 'You can run your own life, and still feel twelve at your parents’ table. Seeing the part you were given is what lets you choose how much of it to play.',
    scene: 'In Theo’s family, he is the one who stops every argument. He is forty now, and he still does it at every Sunday lunch.',
    basis: 'Family systems therapy',
    ask: [
      [one('role', 'Which part did you have in your family?', ['The responsible one', 'The peacemaker', 'The funny one', 'The difficult one', 'The quiet one', 'The one who looked after others'], { own: true, eg: 'The peacemaker' })],
      [
        write('now', 'When did you last play it?', { hint: 'One real moment.', eg: 'On Sunday I changed the subject when Dad started on my brother.' }),
        write('cost', 'What did it cost you?', { eg: 'I had a headache by four, and nobody asked how I was.' }),
      ],
      [write('change', 'What will you do a little differently next time?', { tip: 'Small enough that nobody else has to agree.', eg: 'Let them sort it out, and go and make tea.' })],
    ],
    go: {
      title: 'Your part, played your way',
      rows: [
        { label: 'The part you had', from: 'role' },
        { label: 'What it costs', from: 'cost' },
        { label: 'What you will try', from: 'change' },
        { label: 'What to expect', text: 'They may pull you back into the old part at first. That is habit, not proof that you are wrong.' },
      ],
      askInDays: 7,
    },
    after: [[
      one('tried', 'Did you get to try it?', ['Yes, and it was all right', 'Yes, and they did not like it', 'I slipped into the old part', 'I have not seen them yet'], { eg: 'Yes, and it was all right' }),
      write('noticed', 'What did you notice?', { optional: true, eg: 'They stopped arguing on their own after five minutes.' }),
    ]],
    found: {
      title: 'What happened',
      rows: [
        { label: 'What you wanted to try', from: 'change' },
        { label: 'How it went', from: 'tried' },
        { label: 'What you noticed', from: 'noticed' },
      ],
      next: {
        by: 'tried',
        texts: [
          'Do it again next time. Families get used to a new you by seeing it more than once.',
          'That often happens when someone changes first. Stay warm, and do the same thing again.',
          'It is a very old habit. Notice the moment just before it begins, and plan something for that moment.',
          'Keep it ready. A phone call counts too.',
        ],
      },
    },
  },
  {
    id: 'family-limits',
    toolType: 'lib_family_limits',
    why: 'With family, a limit can feel like a betrayal. It helps to decide in peace what you can manage, and to have the words ready.',
    scene: 'Salma’s mum comes round without ringing, often when the children are going to bed. Salma loves her, and she is running out of patience.',
    careful: AFRAID,
    basis: 'Assertiveness training',
    ask: [
      [
        write('what', 'What keeps happening, and with whom?', { eg: 'My mum turns up without ringing first.' }),
        write('want', 'What do you want to keep?', { hint: 'The good part of it.', optional: true, eg: 'Seeing her. She is lovely with the children.' }),
      ],
      [
        write('words', 'What will you say?', { tip: 'Something warm, then the limit.', eg: 'I love it when you come. Please ring first. If you do not, I may not be able to open the door.' }),
        write('hold', 'What will you do if it goes on?', { hint: 'Something you can really do.', eg: 'Say “Not today. Come on Saturday.”' }),
      ],
      [when('when', 'When will you say it?')],
    ],
    go: {
      title: 'Your limit',
      rows: [
        { label: 'What you want to keep', from: 'want' },
        { label: 'What you will say', from: 'words' },
        { label: 'If it goes on', from: 'hold' },
        { label: 'If you feel guilty', text: 'Wait a week before you change anything. Guilt is loudest when a limit is new.' },
      ],
      askAfter: 120,
    },
    after: [[
      one('took', 'How did they take it?', ['Better than I feared', 'They were hurt', 'They argued or ignored it', "I didn't say it yet"], { eg: 'They were hurt' }),
      write('noticed', 'How was it for you?', { optional: true, eg: 'I shook a bit. Then I slept well.' }),
    ]],
    found: {
      title: 'You said it',
      rows: [
        { label: 'What you said', from: 'words' },
        { label: 'How they took it', from: 'took' },
        { label: 'How it was for you', from: 'noticed' },
      ],
      next: {
        by: 'took',
        texts: [
          'Thank them the first time they keep to it.',
          'You can care that they are hurt, and still keep the limit. Offer the part you want to keep, such as a day to meet.',
          'Do what you said you would do, calmly. A limit becomes real when you keep it.',
          'Try it on a smaller thing first, or write it in a message.',
        ],
      },
    },
  },
  {
    id: 'contact-decision',
    toolType: 'contact_decision',
    why: 'Contact with a parent or relative is not only yes or no. There are many steps in between, and you can choose one for now and change it later.',
    scene: 'Karl has not spoken to his father for a year. His family wants him to make up, and he is not sure how much contact he can manage.',
    careful: 'If this person has hurt or threatened you, talk to a specialist service before you get in touch, or before you tell them you are stopping.',
    basis: 'Research on family estrangement, and values work',
    ask: [
      [
        write('who', 'Who is this about, and how are things now?', { eg: 'My dad. We have not spoken for a year.' }),
        many('feel', 'What do you feel about it?', ['Grief', 'Relief', 'Anger', 'Guilt', 'Love', 'Fear'], { eg: 'Relief, and guilt' }),
      ],
      [one('contact', 'What would feel right for the next three months?', ['No contact', 'A card or a message', 'Short calls', 'Meeting somewhere public', 'Family events only'], { own: true, eg: 'A card or a message' })],
      [
        write('need', 'What would you need for that to be all right?', { eg: 'He does not get my address. I do not have to answer straight away.' }),
        write('support', 'Who is on your side with this?', { eg: 'My cousin. She knows him.' }),
      ],
    ],
    go: {
      title: 'For the next three months',
      rows: [
        { label: 'What you chose', from: 'contact' },
        { label: 'What you need', from: 'need' },
        { label: 'Who is with you', from: 'support' },
        { label: 'If people have opinions', text: '“I have thought about it carefully, and this is right for now.”' },
      ],
      askInDays: 30,
    },
    after: [[
      one('fits', 'Does it still fit?', ['Yes, I am calmer', 'It is too much contact', 'I would like a little more', 'I still do not know'], { eg: 'Yes, I am calmer' }),
      write('noticed', 'What have you noticed?', { optional: true, eg: 'I stopped jumping when the phone rings.' }),
    ]],
    found: {
      title: 'One month on',
      rows: [
        { label: 'What you chose', from: 'contact' },
        { label: 'Does it fit?', from: 'fits' },
        { label: 'What you noticed', from: 'noticed' },
      ],
      next: {
        by: 'fits',
        texts: [
          'Keep it as it is. You do not have to decide for ever.',
          'Take one step back. You can do that without explaining it.',
          'Add one small step, and see how you feel the next day before you add another.',
          'That is all right. A therapist can help you think it through without pushing you either way.',
        ],
      },
    },
  },
  {
    id: 'needs-you-missed',
    toolType: 'needs_you_missed',
    why: 'Sometimes a small thing hurts far more than it should. Often it touches something you needed as a child and did not get, and you can give some of it to yourself now.',
    scene: 'Ruth was telling her partner about her day when they picked up their phone. She was hurt for the whole evening, and wonders why it hurt so much.',
    careful: 'If this brings back something frightening, stop. Look around you, and do it another time with a therapist.',
    basis: 'Schema therapy',
    ask: [
      [
        write('moment', 'What hurt more than you expected lately?', { eg: 'My partner looked at their phone while I was talking.' }),
        many('felt', 'How did you feel?', ['Invisible', 'Alone', 'Not important', 'Ashamed of needing anything', 'Angry', 'Numb'], { eg: 'Invisible' }),
      ],
      [write('then', 'As a child, what did you need in moments like that?', { eg: 'Someone to put things down and listen to me.' })],
      [
        write('act', 'How could you get a little of that this week?', { tip: 'Ask someone, or do it for yourself.', eg: 'Ask for ten minutes after dinner, without phones.' }),
        when('when', 'When?'),
      ],
    ],
    go: {
      title: 'What you need now',
      rows: [
        { label: 'What you needed then', from: 'then' },
        { label: 'What you will do now', from: 'act' },
        { label: 'If it feels childish', text: 'Everyone needs this. You are only asking a bit later.' },
      ],
      askAfter: 120,
    },
    after: [[
      one('got', 'Did you get some of it?', ['Yes', 'A little', 'No, and it hurt', "I didn't try yet"], { eg: 'A little' }),
      write('noticed', 'What was it like?', { optional: true, eg: 'Strange. I did not know what to do with so much attention.' }),
    ]],
    found: {
      title: 'What you gave yourself',
      rows: [
        { label: 'What you needed', from: 'then' },
        { label: 'Did you get some of it?', from: 'got' },
        { label: 'What it was like', from: 'noticed' },
      ],
      next: {
        by: 'got',
        texts: [
          'Make it a regular thing. What we missed for years is not filled in one evening.',
          'A little is how it starts. Tell the person which part helped, so they know.',
          'That can open the old hurt again. Be with someone who does listen, and think about talking to a therapist.',
          'Try the easiest version first, one that needs nobody else.',
        ],
      },
    },
  },
  {
    id: 'parent-calm-plan',
    toolType: 'lib_parent_calm_plan',
    why: 'You are most likely to snap at the same time of day, about the same thing. Plan that one moment, and you do not have to be patient all day.',
    scene: 'Dina is a patient mother until eight in the evening. Then bedtime starts, and on most nights she ends up shouting.',
    careful: CHILD_SAFE,
    basis: 'Parenting programmes, and anger management',
    ask: [
      [one('flash', 'When do you most often snap?', ['Mornings', 'Bedtime', 'Homework', 'Screens', 'When they fight', 'When I am tired'], { own: true, eg: 'Bedtime' })],
      [
        write('sign', 'How do you know it is coming?', { eg: 'My jaw goes tight, and I say everything three times.' }),
        write('pause', 'What will you do right then?', { tip: 'Make sure they are safe, then take one minute away.', eg: 'Say “I need a minute”, and stand on the landing.' }),
      ],
      [write('easier', 'What could make that time easier beforehand?', { eg: 'Start twenty minutes earlier. Pyjamas before the story.' })],
    ],
    go: {
      title: 'For the hard moment',
      rows: [
        { label: 'When it happens', from: 'flash' },
        { label: 'Your warning sign', from: 'sign' },
        { label: 'What you will do', from: 'pause' },
        { label: 'What makes it easier', from: 'easier' },
        { label: 'If you shout anyway', text: 'Go back and say sorry. That teaches them something too.' },
      ],
      askInDays: 3,
    },
    after: [[
      one('went', 'How has it been?', ['I paused at least once', 'I shouted, then said sorry', 'It was as hard as before', 'I am scared of my anger'], { eg: 'I shouted, then said sorry' }),
      write('noticed', 'What helped, or got in the way?', { optional: true, eg: 'Starting earlier helped more than the pause.' }),
    ]],
    found: {
      title: 'Your last few days',
      rows: [
        { label: 'What you planned', from: 'pause' },
        { label: 'How it has been', from: 'went' },
        { label: 'What you noticed', from: 'noticed' },
      ],
      next: {
        by: 'went',
        texts: [
          'That one pause counts. Do the same tomorrow, at the same time of day.',
          'Coming back is the part they remember. Look at what happened just before, and move the pause earlier.',
          'Change the time of day rather than yourself: fewer steps, an earlier start, someone else’s turn.',
          'Thank you for being honest. Talk to a doctor or a parenting helpline today. If your child is not safe right now, use Get help now.',
        ],
      },
    },
  },
  {
    id: 'repair-with-child',
    toolType: 'repair_with_child',
    why: 'All parents get it wrong sometimes. Going back afterwards shows your child that love is still there after a bad moment, and how to say sorry.',
    scene: 'Last night Joel shouted at his son because he would not get into bed. This morning they have hardly looked at each other.',
    careful: `${CHILD_SAFE} If someone has been hurt, get medical help first.`,
    basis: 'Research on repair and apology between parents and children',
    ask: [
      [
        write('what', 'What happened?', { hint: 'Only what you did.', eg: 'I shouted at Leo because he would not get into bed.' }),
        many('me', 'What was going on for you?', ['Tired', 'Worried about something else', 'Running late', 'Already overwhelmed', 'It reminded me of my own childhood'], { eg: 'Tired, and running late' }),
      ],
      [write('say', 'What will you say?', { tip: 'Three short sentences. Leave out “but you”.', eg: 'I shouted last night. That was not your fault, and I am sorry. Next time I will take a minute.' })],
      [when('when', 'When will you say it?', { hint: 'When you are both calm. The next day is not too late.' })],
    ],
    go: {
      title: 'Going back',
      rows: [
        { label: 'What you will say', from: 'say' },
        { label: 'Get down to their height', text: 'With a teenager, side by side often works better.' },
        { label: 'Then let it be', text: 'They do not have to forgive you, or make you feel better.' },
      ],
      askAfter: 60,
    },
    after: [[
      one('took', 'What did they do?', ['They came closer', 'They shrugged and carried on', 'They were still upset', "I haven't said it yet"], { eg: 'They shrugged and carried on' }),
      write('next', 'What would help you at that moment next time?', { optional: true, eg: 'Eating something before bedtime starts.' }),
    ]],
    found: {
      title: 'You went back',
      rows: [
        { label: 'What you said', from: 'say' },
        { label: 'What they did', from: 'took' },
        { label: 'What would help next time', from: 'next' },
      ],
      next: {
        by: 'took',
        texts: [
          'Enjoy it. Then plan the hard moment with “Stay calm when your child pushes you”.',
          'They heard you, even if they did not show it. You do not have to say it twice.',
          'Let them be upset, and stay nearby. “You can still be cross with me” is a good thing to hear.',
          'It is not too late, even after a few days. One sentence is enough.',
        ],
      },
    },
  },
  {
    id: 'parent-connection-time',
    toolType: 'lib_parent_connection_time',
    why: 'Children often ask for attention in the most annoying way there is. A few minutes that they can count on gives them another way to get it.',
    scene: 'Aisha is five, and keeps interrupting her dad while he cooks. He wants to give her some time that is really hers.',
    basis: 'Child-led play, used in parenting programmes',
    ask: [
      [
        write('child', 'Which child is it for, and what do they love doing?', { eg: 'Aisha. Building dens with every cushion we own.' }),
        one('slot', 'When could you find ten minutes, most days?', ['After school', 'Before dinner', 'After dinner', 'At bedtime', 'Weekend mornings'], { own: true, eg: 'After dinner' }),
      ],
      [write('way', 'What usually gets in the way?', { tip: 'Decide now what you will do about it.', eg: 'My phone. It can stay in the kitchen drawer.' })],
    ],
    go: {
      title: 'Ten minutes for them',
      rows: [
        { label: 'What you will do together', from: 'child' },
        { label: 'When', from: 'slot' },
        { label: 'What gets in the way', from: 'way' },
        { label: 'How to do it', text: 'They lead. Do not teach, correct or ask many questions. Say what you see: “You made it really high.”' },
        { label: 'After a bad day', text: 'Do it anyway. It is not a reward.' },
      ],
      askInDays: 5,
    },
    after: [[
      one('often', 'How often did it happen?', ['Most days', 'Once or twice', 'Not yet', 'They did not want to'], { eg: 'Once or twice' }),
      write('noticed', 'What did you see in them?', { optional: true, eg: 'She talks much more when I shut up.' }),
    ]],
    found: {
      title: 'Your time together',
      rows: [
        { label: 'How often', from: 'often' },
        { label: 'What you saw', from: 'noticed' },
      ],
      next: {
        by: 'often',
        texts: [
          'Keep it at the same time of day, so that they know it is coming.',
          'That is a good start. Choose the two days that worked, and make those the fixed ones.',
          'Make it five minutes. Five that happen are better than ten that do not.',
          'Do not take it personally. Sit nearby and do something with your hands. With older children, offer a lift or food.',
        ],
      },
    },
  },
  {
    id: 'family-teen-talk',
    toolType: 'lib_family_teen_talk',
    why: 'Teenagers are more likely to tell you things when they feel listened to first. One good question, and then quiet, does more than a very good speech.',
    scene: 'Vera’s son is fifteen, and has stopped seeing his friends. When she asks him about it, he says “fine” and closes his door.',
    careful: 'If your teenager talks about ending their life, hurting themselves or being hurt by someone, stay with them, believe them and get help today.',
    basis: 'Research on how parents listen to teenagers',
    ask: [
      [
        write('topic', 'What do you need to talk about?', { eg: 'He has stopped seeing his friends.' }),
        write('worry', 'What are you really worried about?', { hint: 'This is for you, not for them.', eg: 'That he is unhappy, and I did not notice.' }),
      ],
      [
        one('place', 'Where do they talk most easily?', ['In the car', 'On a walk', 'While cooking', 'Late in the evening', 'By message'], { own: true, eg: 'In the car' }),
        write('open', 'How will you begin?', { tip: 'Say what you have seen, and ask one open question.', eg: 'I have noticed you are home a lot. How are things with everyone?' }),
      ],
      [when('when', 'When will you try?')],
    ],
    go: {
      title: 'Ask, then listen',
      rows: [
        { label: 'Where', from: 'place' },
        { label: 'How you will begin', from: 'open' },
        { label: 'Then', text: 'Count to ten before you say anything. Say back what you heard before you give advice.' },
        { label: 'If they say “fine”', text: '“All right. I am around if you want to talk.” Then leave it for a day or two.' },
      ],
      askAfter: 120,
    },
    after: [[
      one('talked', 'How did it go?', ['They told me something', 'Only a few words', 'It turned into an argument', "I haven't tried yet"], { eg: 'Only a few words' }),
      write('noticed', 'What did you hear?', { optional: true, eg: 'He said that “everyone is weird now”.' }),
    ]],
    found: {
      title: 'What you heard',
      rows: [
        { label: 'What you wanted to talk about', from: 'topic' },
        { label: 'How it went', from: 'talked' },
        { label: 'What you heard', from: 'noticed' },
      ],
      next: {
        by: 'talked',
        texts: [
          'Thank them for telling you. Ask whether they want help or just someone to know.',
          'A few words is a beginning. Do not push. Go for another drive in a few days.',
          'Go back later: “I started giving a lecture. I am sorry. I would like to hear your side.”',
          'Do something together first, and leave the topic out of it. Talking comes more easily after that.',
        ],
      },
    },
  },
  {
    id: 'co-parenting-message',
    toolType: 'co_parenting_message',
    why: 'You may be finished as a couple, and still have a dentist appointment to arrange. Short messages about the children leave much less to fight about.',
    scene: 'Nils and his ex argue whenever they write to each other. Now their daughter Mia has a dentist appointment, and someone has to take her.',
    careful: 'If your ex frightens or controls you, do not try to manage it with better messages. A domestic abuse service or a lawyer can help you arrange safer contact.',
    basis: 'Advice used in high-conflict separation: brief, factual, civil and clear',
    ask: [
      [
        write('facts', 'What does it need to say about the children?', { eg: 'Mia has the dentist on Tuesday at four.' }),
        write('ask', 'What do you need from them?', { tip: 'One question they can answer with yes or no.', eg: 'Can you take her?' }),
      ],
      [many('out', 'What are you tempted to put in?', ['Something from the past', 'Sarcasm', 'What I think of them', 'That it is their fault', 'My new life'], { hint: 'Leave it out of the message. Tell it to a friend.', eg: 'Something from the past' })],
      [write('final', 'Now write the message.', { tip: 'Would you mind if your child read it one day?', eg: 'Hi. Mia has the dentist on Tuesday at four. Can you take her? If not, I will. Please let me know by Sunday.' })],
    ],
    go: {
      title: 'Your message',
      rows: [
        { label: 'What to send', from: 'final' },
        { label: 'What you left out', from: 'out' },
        { label: 'Before you send it', text: 'If you are angry, wait an hour and read it again.' },
        { label: 'If the answer is rude', text: 'Reply only to the part about the children. You can leave the rest unanswered.' },
      ],
      askInDays: 2,
    },
    after: [[
      one('answer', 'What came back?', ['A clear answer', 'An argument', 'Nothing', "I haven't sent it"], { eg: 'An argument' }),
      write('noticed', 'How did you handle it?', { optional: true, eg: 'I answered the bit about Tuesday, and put the phone down.' }),
    ]],
    found: {
      title: 'What came back',
      rows: [
        { label: 'What you sent', from: 'final' },
        { label: 'What came back', from: 'answer' },
        { label: 'How you handled it', from: 'noticed' },
      ],
      next: {
        by: 'answer',
        texts: [
          'Say thank you, and stop there. Keep the next one just as short.',
          'Answer the practical part once. If it is always like this, a mediator or a co-parenting app can help.',
          'Send it once more, and say what you will do if you do not hear: “If I do not hear by Sunday, I will take her.”',
          'Read it again tomorrow. If it is still fair, send it.',
        ],
      },
    },
  },
  {
    id: 'new-parent-check',
    toolType: 'new_parent_check',
    why: 'Everyone asks about the baby. This is about you, because a lot of new parents struggle, and it gets better sooner with help.',
    scene: 'Katie’s daughter is five weeks old. People ask how the baby is sleeping, and nobody has asked about Katie.',
    careful: EMERGENCY,
    basis: 'Health advice on postnatal depression and anxiety',
    ask: [
      [many('feel', 'How have you felt most days?', ['Happy and tired', 'Tearful', 'Flat or numb', 'Worried all the time', 'Angry', 'Far away from the baby'], { eg: 'Tearful, and worried all the time' })],
      [
        write('scary', 'Is anything frightening you?', { optional: true, hint: 'Unwanted thoughts of something happening to the baby are very common. Having one does not mean you will act on it.', eg: 'I keep picturing dropping her on the stairs.' }),
        one('long', 'How long has it been like this?', ['A few days', 'About two weeks', 'Longer than that'], { eg: 'Longer than that' }),
      ],
      [
        write('ask', 'What would help most this week?', { eg: 'One night when someone else gets up at three.' }),
        write('who', 'Who will you ask?', { eg: 'My brother. And I will ring the health visitor.' }),
      ],
    ],
    go: {
      title: 'Looking after you too',
      rows: [
        { label: 'What would help', from: 'ask' },
        { label: 'Who you will ask', from: 'who' },
        { label: 'If it has lasted about two weeks', text: 'Tell your doctor, midwife or health visitor. You do not have to wait until it is worse.' },
        { label: 'If you have frightening thoughts', text: 'You can tell a professional about them. They hear this often, and there is good help for it.' },
      ],
      askInDays: 3,
    },
    after: [[
      one('now', 'How are you now?', ['A bit better', 'The same', 'Worse'], { eg: 'The same' }),
      write('noticed', 'What helped, even a little?', { optional: true, eg: 'Sleeping four hours in a row.' }),
    ]],
    found: {
      title: 'How you are',
      rows: [
        { label: 'What you asked for', from: 'ask' },
        { label: 'How you are now', from: 'now' },
        { label: 'What helped', from: 'noticed' },
      ],
      next: {
        by: 'now',
        texts: [
          'Ask for the same thing again next week. You do not have to be desperate to have help.',
          'Speak to your doctor, midwife or health visitor this week. “Tell a professional how you are” helps you find the words.',
          'Please contact your doctor, midwife or health visitor today. If you feel unsafe, confused or are not sleeping at all, use Get help now.',
        ],
      },
    },
  },
  {
    id: 'parent-ask-help',
    toolType: 'lib_parent_ask_help',
    why: 'Appointments are short, and “fine” comes out by itself. If the first sentence is written down, the rest is much easier.',
    scene: 'Jo had a baby three months ago and says “fine” at every check-up. This time she writes down the truth before she goes.',
    careful: EMERGENCY,
    basis: 'Health advice on postnatal depression and anxiety',
    ask: [
      [
        many('feel', 'How have you really been?', ['Low', 'Anxious', 'Angry', 'Numb', 'Not close to my baby', 'Scared of my thoughts'], { eg: 'Low, and scared of my thoughts' }),
        write('worst', 'What is the hardest part of the day?', { eg: 'Four in the afternoon, until someone comes home.' }),
      ],
      [write('first', 'What will your first sentence be?', { tip: 'You can read it out, or hand it over.', eg: 'I am not coping as well as it looks.' })],
      [
        write('who', 'Who will you tell?', { eg: 'The health visitor, on Thursday.' }),
        when('when', 'When?'),
      ],
    ],
    go: {
      title: 'What to say',
      rows: [
        { label: 'Your first sentence', from: 'first' },
        { label: 'How it has been', from: 'feel' },
        { label: 'The hardest part', from: 'worst' },
        { label: 'Who you will tell', from: 'who' },
        { label: 'If they say it is normal', text: '“It is more than being tired. I would like some help with it.”' },
      ],
      askAfter: 60,
    },
    after: [[
      one('told', 'Did you tell them?', ['Yes, and they helped', 'Yes, but it did not help', 'Not yet'], { eg: 'Yes, and they helped' }),
      write('noticed', 'What happens next?', { optional: true, eg: 'She is ringing me on Monday, and I see the doctor on Friday.' }),
    ]],
    found: {
      title: 'You spoke up',
      rows: [
        { label: 'What you said', from: 'first' },
        { label: 'How it went', from: 'told' },
        { label: 'What happens next', from: 'noticed' },
      ],
      next: {
        by: 'told',
        texts: [
          'That took courage. Write down the next appointment, and tell one person at home about it.',
          'That should not happen. Ask for another doctor or midwife, and take someone with you.',
          'Send it as a message, or ask someone to ring for you. If you are feeling worse, do it today.',
        ],
      },
    },
  },
  {
    id: 'new-parent-identity',
    toolType: 'lib_new_parent_identity',
    why: 'You can love your child and miss your old life. Keeping one small thing that is only yours helps you feel like yourself again.',
    scene: 'Chloe has a six-month-old daughter and loves her. She also misses being a person who read books and drank her coffee hot.',
    basis: 'Research on becoming a parent, and values work',
    ask: [
      [
        write('miss', 'What do you miss from before?', { eg: 'Reading in a café, and nobody needing me.' }),
        write('new', 'What is there now that was not there before?', { optional: true, eg: 'I can do anything with one hand.' }),
      ],
      [
        write('keep', 'What is the smallest version of what you miss?', { tip: 'It can be fifteen minutes.', eg: 'One chapter in the bath, with the door shut.' }),
        write('cover', 'What would have to happen first?', { eg: 'Tom has her from eight until half past.' }),
      ],
      [when('when', 'When will it be?')],
    ],
    go: {
      title: 'Something of yours',
      rows: [
        { label: 'What you will do', from: 'keep' },
        { label: 'What has to happen first', from: 'cover' },
        { label: 'If you feel guilty', text: 'You are not taking this from your child. They get you back afterwards.' },
      ],
      askAfter: 120,
    },
    after: [[
      one('got', 'Did you get it?', ['Yes', 'Half of it', 'No'], { eg: 'Half of it' }),
      write('noticed', 'How did it feel?', { optional: true, eg: 'I listened for crying the whole time. It was still nice.' }),
    ]],
    found: {
      title: 'A bit of you',
      rows: [
        { label: 'What you wanted', from: 'keep' },
        { label: 'Did you get it?', from: 'got' },
        { label: 'How it felt', from: 'noticed' },
      ],
      next: {
        by: 'got',
        texts: [
          'Put it in the week, at the same time, so that you do not have to ask again.',
          'Half counts. Leave the house next time if you can, so that nobody calls you.',
          'These weeks are like that. Ask one person now for one fixed time.',
        ],
      },
    },
  },
  {
    id: 'carer-own-needs',
    toolType: 'lib_carer_own_needs',
    why: 'Carers often notice how everybody is except themselves. Finding out early that you are running low gives you more ways to deal with it.',
    scene: 'Maria has looked after her mother for two years. She used to sing in a choir, and she cannot remember when she last saw a dentist.',
    careful: 'If you can no longer look after someone safely, or you are afraid you might hurt them, call their doctor or social services today.',
    basis: 'Health guidance on supporting carers',
    ask: [
      [many('signs', 'What have you noticed in yourself?', ['Exhausted', 'Irritable', 'Not sleeping', 'Resentful', 'Often ill', 'Tearful'], { eg: 'Exhausted, and irritable' })],
      [
        write('given', 'What have you stopped doing since you began caring?', { eg: 'My choir. And going to the dentist.' }),
        write('back', 'Which one could you get back, in a small way?', { eg: 'The dentist first. Then choir once a month.' }),
      ],
      [
        write('cover', 'Who could take over for that time?', { hint: 'A person or a service.', eg: 'My sister, on the second Tuesday.' }),
        when('when', 'When?'),
      ],
    ],
    go: {
      title: 'You count too',
      rows: [
        { label: 'What you have noticed', from: 'signs' },
        { label: 'What you are getting back', from: 'back' },
        { label: 'Who takes over', from: 'cover' },
        { label: 'If nobody can', text: 'Ask your doctor or local council about breaks for carers. Many people do not know that they exist.' },
      ],
      askAfter: 180,
    },
    after: [[
      one('got', 'Did you get your time?', ['Yes', 'It was cut short', 'No, nobody could cover', 'No, I felt too guilty'], { eg: 'It was cut short' }),
      write('noticed', 'What was it like?', { optional: true, eg: 'I sang for forty minutes and did not think about pills once.' }),
    ]],
    found: {
      title: 'Your own time',
      rows: [
        { label: 'What you wanted back', from: 'back' },
        { label: 'Did you get it?', from: 'got' },
        { label: 'What it was like', from: 'noticed' },
      ],
      next: {
        by: 'got',
        texts: [
          'Book the next one now, before the week fills up.',
          'Tell the person who covers how long you need, and when you will be back.',
          'That is too much for one person. “Ask for practical help” can help you find someone.',
          'You can feel guilty and still go. Tired carers get ill, and then there are two people who need care.',
        ],
      },
    },
  },
  {
    id: 'carer-ask-help',
    toolType: 'lib_carer_ask_help',
    why: 'People say “Let me know if I can do anything”, and then nothing happens. It works better if you offer them one job, on one day.',
    scene: 'Helen looks after her dad and does everything herself. Her neighbour Paul always says, “Let me know if I can help.”',
    basis: 'Practical problem solving, used in support for carers',
    ask: [
      [
        write('tasks', 'What do you do in a normal week?', { tip: 'Count the invisible things too, such as remembering and arranging.', eg: 'Pills, washing, prescriptions, ringing the hospital, sitting with Dad.' }),
        write('share', 'Which one could somebody else do?', { hint: 'It does not have to be done your way.', eg: 'Picking up the prescription.' }),
      ],
      [
        write('who', 'Who could do it?', { eg: 'Our neighbour Paul. He drives past it.' }),
        write('ask', 'What exactly will you ask?', { eg: 'Paul, could you pick up Dad’s prescription on Fridays this month?' }),
      ],
      [when('when', 'When will you ask?')],
    ],
    go: {
      title: 'One job, one person',
      rows: [
        { label: 'Who you will ask', from: 'who' },
        { label: 'What you will say', from: 'ask' },
        { label: 'If they say no', text: 'Say “Thanks for being honest”, and ask the next person. A no is not about you.' },
      ],
      askAfter: 60,
    },
    after: [[
      one('answer', 'What did they say?', ['Yes', 'Something else instead', 'No', "I didn't ask yet"], { eg: 'Yes' }),
      write('noticed', 'What was it like to ask?', { optional: true, eg: 'He said he had been wondering how to help for months.' }),
    ]],
    found: {
      title: 'You asked',
      rows: [
        { label: 'What you asked', from: 'ask' },
        { label: 'What they said', from: 'answer' },
        { label: 'What it was like', from: 'noticed' },
      ],
      next: {
        by: 'answer',
        texts: [
          'Let them do it their way. Next week, give away one more thing.',
          'Take it, if it helps at all. You can still ask someone else for the first thing.',
          'Try a service: a carers’ organisation, the doctor’s surgery or your local council.',
          'Send it as a message. It is easier to ask in writing, and easier for them to answer.',
        ],
      },
    },
  },
  {
    id: 'carer-mixed-feelings',
    toolType: 'lib_carer_mixed_feelings',
    why: 'You can love someone and be tired of caring for them. Thoughts you are ashamed of get lighter when you write them down or say them to someone who understands.',
    scene: 'Frank’s wife has dementia, and he cares for her at home. Some of his thoughts frighten him, and he has never told anyone.',
    careful: 'If you think about hurting yourself or the person you care for, tell a doctor today, or use Get help now.',
    basis: 'Expressive writing, and self-compassion',
    ask: [
      [write('hard', 'What do you feel that you would not say out loud?', { hint: 'Nobody else sees this unless you share it.', eg: 'Sometimes I wish it were over. Then I hate myself.' })],
      [
        write('lost', 'What have you lost, or are you losing?', { eg: 'She used to ring me when something funny happened.' }),
        write('love', 'What is still there?', { optional: true, eg: 'She still holds my hand in the car.' }),
      ],
      [
        write('kind', 'What would you say to a friend who told you this?', { eg: 'You are worn out, and you are still there every day. Of course you feel that.' }),
        write('who', 'Who could you say some of this to?', { eg: 'The carers’ group on Wednesday.' }),
      ],
    ],
    go: {
      title: 'All of it can be true',
      rows: [
        { label: 'What is hard', from: 'hard' },
        { label: 'What is still there', from: 'love' },
        { label: 'What you would tell a friend', from: 'kind' },
        { label: 'Who you could tell', from: 'who' },
      ],
      askInDays: 5,
    },
    after: [[
      one('now', 'How do you feel about it now?', ['A bit lighter', 'The same', 'Heavier'], { eg: 'A bit lighter' }),
      write('noticed', 'Did you tell anyone?', { optional: true, eg: 'I told the group. Three people nodded.' }),
    ]],
    found: {
      title: 'What you carried',
      rows: [
        { label: 'What you would tell a friend', from: 'kind' },
        { label: 'How it feels now', from: 'now' },
        { label: 'Who you told', from: 'noticed' },
      ],
      next: {
        by: 'now',
        texts: [
          'Come back to this when it builds up again. It will, and that is no failure.',
          'Say it to one person who will not try to fix it. Other carers are often the best at this.',
          'Please talk to your doctor or a therapist about it this week. This is a lot to carry.',
        ],
      },
    },
  },
];
