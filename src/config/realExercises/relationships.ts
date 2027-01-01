import { many, one, when, write, type RealExercise } from './types';

const AFRAID = 'If you are afraid of how this person might react, do not use this with them. Talk to a domestic abuse service or someone safe first.';
const HOPELESS = 'If you feel you cannot go on without them, please do not stay alone with that. Use Get help now.';

export const RELATIONSHIP_EXERCISES: RealExercise[] = [
  {
    id: 'ask-for-what-you-need',
    toolType: 'ask_for_what_you_need',
    why: 'People often miss a hint, and then you feel hurt that they missed it. A clear request gives them a real chance to say yes.',
    scene: 'Ada and her husband look at their phones all through dinner. She misses talking to him, but she has only sighed about it.',
    careful: AFRAID,
    basis: 'Assertiveness training, and the asking skills taught in DBT',
    ask: [
      [
        write('facts', 'What is happening?', { hint: 'Only what you could both agree on.', eg: 'We have eaten dinner in front of our phones all week.' }),
        many('feel', 'How is it for you?', ['Lonely', 'Hurt', 'Stressed', 'Frustrated', 'Worried', 'Left out'], { eg: 'Lonely' }),
      ],
      [
        write('ask', 'What exactly would you like?', { tip: 'Ask for something they can do, not something to stop feeling or being.', eg: 'Could we leave our phones in the hall at dinner?' }),
        write('middle', 'What would be a good halfway point?', { optional: true, eg: 'Three evenings a week.' }),
      ],
      [
        write('say', 'Now say it in your own words.', { tip: 'Two or three sentences.', eg: 'I miss talking to you. Could we leave our phones in the hall at dinner, even just a few nights a week?' }),
        when('when', 'When will you ask?'),
      ],
    ],
    go: {
      title: 'Ask once, clearly',
      rows: [
        { label: 'What you will say', from: 'say' },
        { label: 'Where you could meet', from: 'middle' },
        { label: 'If they say no', text: 'Ask “What would work for you?” A no to this is not a no to you.' },
      ],
      askAfter: 60,
    },
    after: [[
      one('answer', 'What did they say?', ['Yes', 'We found a middle way', 'No, or not now', "I didn't ask yet"], { eg: 'We found a middle way' }),
      write('noticed', 'What was it like to ask?', { optional: true, eg: 'My heart was racing. He said he had missed it too.' }),
    ]],
    found: {
      title: 'You asked',
      rows: [
        { label: 'What you asked for', from: 'ask' },
        { label: 'What they said', from: 'answer' },
        { label: 'What it was like', from: 'noticed' },
      ],
      next: {
        by: 'answer',
        texts: [
          'Tell them when you notice them doing it. People keep doing what is noticed.',
          'Try the middle way for two weeks. Then ask each other how it is going.',
          'It hurts to ask and hear no. Think about whether there is another way to get some of this, or whether the no tells you something important.',
          'Try a smaller request first, about something that matters less. Asking gets easier with use.',
        ],
      },
    },
  },
  {
    id: 'pleasing-pause',
    toolType: 'lib_pleasing_pause',
    why: 'If you say yes before you have thought about it, you cannot say no. One prepared sentence gives you the time to find out what you want.',
    scene: 'Mei’s manager often stops at her desk with one more task. Mei hears herself say yes before she has looked at her week.',
    careful: AFRAID,
    basis: 'Assertiveness training',
    ask: [
      [
        write('who', 'Who, or what, gets a yes from you too quickly?', { eg: 'My manager, when she stops at my desk.' }),
        write('fear', 'What are you afraid will happen if you do not say yes straight away?', { eg: 'She will think I am not coping.' }),
      ],
      [one('line', 'Which sentence will you use?', ['Let me check and get back to you', 'I need to think about that', 'What would it involve?', 'Can I tell you tomorrow?'], { own: true, hint: 'Say it out loud twice, now.', eg: 'Let me check and get back to you' })],
      [write('then', 'How will you decide, once you have time?', { tip: 'One question to ask yourself.', eg: 'Would I say yes if it were tomorrow morning?' })],
    ],
    go: {
      title: 'Buy yourself time',
      rows: [
        { label: 'What you will say', from: 'line' },
        { label: 'Then ask yourself', from: 'then' },
        { label: 'If you say yes by accident', text: 'You can go back: “I answered too quickly. I cannot do it after all.”' },
      ],
      askInDays: 4,
    },
    after: [[
      one('used', 'Did you use your sentence?', ['Yes', 'I remembered too late', 'I said yes anyway', 'It did not come up'], { eg: 'Yes' }),
      write('noticed', 'What happened?', { optional: true, eg: 'She said “sure, tomorrow is fine”. That was all.' }),
    ]],
    found: {
      title: 'Your pause',
      rows: [
        { label: 'What you were afraid of', from: 'fear' },
        { label: 'What happened', from: 'noticed' },
      ],
      next: {
        by: 'used',
        texts: [
          'Keep using it, even when you are quite sure the answer is yes. It is the habit you are changing.',
          'Remembering afterwards counts. Put the sentence where you will see it, such as next to your phone.',
          'That is an old habit, and it will not go in a week. You can still go back and change your answer.',
          'Then practise on something small. Use it the next time someone asks what you would like to eat.',
        ],
      },
    },
  },
  {
    id: 'pleasing-small-no',
    toolType: 'lib_pleasing_small_no',
    why: 'We usually expect a no to land harder than it does. The way to find out is to say a small one and see.',
    scene: 'David goes for drinks after work every Friday, although he would rather go home. He decides to say no just once.',
    careful: AFRAID,
    basis: 'A behavioural experiment, from CBT, and research on turning down invitations',
    ask: [
      [write('what', 'What small thing will you say no to?', { hint: 'Something where not much can go wrong.', eg: 'Drinks after work on Friday.' })],
      [
        write('words', 'What will you say?', { tip: 'Kind and short. The more reasons you give, the easier it is to argue.', eg: 'Thank you for asking. I cannot make it on Friday.' }),
        write('fear', 'What do you think will happen?', { eg: 'They will stop inviting me.' }),
      ],
      [when('when', 'When will you say it?')],
    ],
    go: {
      title: 'One small no',
      rows: [
        { label: 'What you will say', from: 'words' },
        { label: 'What you expect', from: 'fear' },
        { label: 'If they ask why', text: 'Say it again, just as kindly: “I just cannot this time.”' },
      ],
      askAfter: 120,
    },
    after: [[
      one('match', 'Did it go the way you expected?', ['No, it went better', 'It was partly true', 'Yes, they were upset', "I didn't say it"], { eg: 'No, it went better' }),
      write('noticed', 'What did they really do?', { optional: true, eg: 'They said “next time then” and carried on talking.' }),
    ]],
    found: {
      title: 'What you expected, and what happened',
      rows: [
        { label: 'What you expected', from: 'fear' },
        { label: 'How it went', from: 'match' },
        { label: 'What they really did', from: 'noticed' },
      ],
      next: {
        by: 'match',
        texts: [
          'Remember this one. Next time, say no to something that matters a little more.',
          'Which part was true, and could you live with it? If so, you have more room than you thought.',
          'Being disappointed is allowed, and it usually passes. If someone punishes you for a small no, that tells you something about them.',
          'Choose an easier one: a leaflet in the street, or a receipt you do not need.',
        ],
      },
    },
  },
  {
    id: 'pleasing-cost',
    toolType: 'lib_pleasing_cost',
    why: 'Each yes looks small on its own. Seeing one week of them together shows which ones you are glad about, and which ones you pay for.',
    scene: 'Anna spent her Sunday rewriting a report for a colleague. On the same weekend she was supposed to rest and see her friends.',
    basis: 'Self-monitoring, from cognitive behavioural therapy (CBT)',
    ask: [
      [
        write('glad', 'What did you say yes to this week, and are glad about?', { eg: 'Picking up my niece from school.' }),
        write('resent', 'What did you say yes to, and wish you had not?', { eg: 'Rewriting a colleague’s report on Sunday.' }),
      ],
      [many('gave', 'What did you give up for it?', ['Sleep', 'Rest', 'Money', 'Time with people I love', 'My own work', 'Something I was looking forward to'], { eg: 'Rest, and time with people I love' })],
      [write('change', 'Which one will you answer differently next time?', { tip: 'Write down the new answer, word for word.', eg: '“I can look at one page on Monday, but not the whole report.”' })],
    ],
    go: {
      title: 'What a yes costs',
      rows: [
        { label: 'What it took from you', from: 'gave' },
        { label: 'Your new answer', from: 'change' },
        { label: 'Before the next yes', text: 'Ask yourself what you would have to give up for it.' },
      ],
      askInDays: 7,
    },
    after: [[
      one('week', 'How was this week?', ['I said no to something', 'I noticed, but still said yes', 'Nobody asked for anything', 'It was the same as before'], { eg: 'I noticed, but still said yes' }),
      write('noticed', 'What did you notice?', { optional: true, eg: 'I say yes fastest when I am tired.' }),
    ]],
    found: {
      title: 'Your week',
      rows: [
        { label: 'What you are glad about', from: 'glad' },
        { label: 'How this week was', from: 'week' },
        { label: 'What you noticed', from: 'noticed' },
      ],
      next: {
        by: 'week',
        texts: [
          'Notice what you did with the time you kept. That is what the no was for.',
          'Noticing comes first. Use “Buy yourself time” to put a gap between the question and your answer.',
          'A quiet week is worth having. Keep your new answer ready.',
          'Choose the one person you say yes to most, and only change that. One is enough.',
        ],
      },
    },
  },
  {
    id: 'pleasing-own-wants',
    toolType: 'lib_pleasing_own_wants',
    why: 'If you have spent years working out what other people want, your own wants can go quiet. They come back when you start with small things.',
    scene: 'Claire has planned every holiday around other people for twenty years. When someone asks what she would like, she does not know.',
    basis: 'Values work, from acceptance and commitment therapy (ACT)',
    ask: [
      [
        write('alone', 'If you were alone tonight, what would you eat, watch or do?', { eg: 'Toast, a bath, and an old film nobody else likes.' }),
        write('like', 'What do you like that people around you do not?', { optional: true, eg: 'Going to museums.' }),
      ],
      [write('tired', 'What are you tired of going along with?', { eg: 'Holidays that are really about visiting family.' })],
      [
        write('one', 'What will you choose for yourself this week?', { tip: 'Small, and nobody has to agree to it.', eg: 'The museum on Saturday morning.' }),
        when('when', 'When?'),
      ],
    ],
    go: {
      title: 'Something you want',
      rows: [
        { label: 'What you will do', from: 'one' },
        { label: 'If you feel selfish', text: 'Selfish is taking from other people. This is only yours.' },
        { label: 'If someone asks why', text: '“Because I want to” is a whole answer.' },
      ],
      askAfter: 180,
    },
    after: [[
      one('how', 'How was it?', ['I enjoyed it', 'It felt strange', 'I felt guilty', "I didn't get to it"], { eg: 'It felt strange' }),
      write('noticed', 'What did you learn about what you like?', { optional: true, eg: 'I stayed two hours in one room. Nobody was waiting.' }),
    ]],
    found: {
      title: 'What you wanted',
      rows: [
        { label: 'What you chose', from: 'one' },
        { label: 'How it was', from: 'how' },
        { label: 'What you learned', from: 'noticed' },
      ],
      next: {
        by: 'how',
        texts: [
          'Put another one in next week, before the week fills up.',
          'It is strange because it is new. Do the same thing once more before you decide whether you like it.',
          'You can feel guilty and still have done nothing wrong. Do it again, and see if the guilt is smaller.',
          'Something came first again. Look at what it was, and choose something that takes ten minutes.',
        ],
      },
    },
  },
  {
    id: 'dating-after-hurt',
    toolType: 'lib_dating_after_hurt',
    why: 'After being hurt, you may trust nobody, or trust too fast because you want it to be over. Going in small steps lets you see how someone treats what you give them.',
    scene: 'Omar’s last girlfriend hid things from him for a year. Now he has met someone he likes, and he does not know how much to tell her.',
    careful: 'If someone rushes you, checks on you or gets angry when you say no, that is not something to work on together. Talk to someone you trust.',
    basis: 'Research on how trust grows, and on attachment in adults',
    ask: [
      [
        write('fear', 'What are you afraid will happen again?', { eg: 'That I will be the last to know.' }),
        write('different', 'What is different this time?', { hint: 'In them, in you, or in how you would handle it.', eg: 'I would ask sooner. And I have friends around me now.' }),
      ],
      [many('see', 'What do you want to see before you share more?', ['They do what they say', 'They accept a no', 'They ask about me', 'They are kind to other people', 'They can say sorry'], { eg: 'They do what they say, and they accept a no' })],
      [
        write('small', 'What small thing could you share, or ask for, next?', { tip: 'Something that would sting, but not flatten you, if it went badly.', eg: 'Tell her that I get nervous when plans change.' }),
        when('when', 'When might you do it?'),
      ],
    ],
    go: {
      title: 'One small step of trust',
      rows: [
        { label: 'What you will share', from: 'small' },
        { label: 'What to look for', from: 'see' },
        { label: 'Afterwards', text: 'Go by what they do over the next weeks, not only by how it felt that night.' },
      ],
      askAfter: 180,
    },
    after: [[
      one('treated', 'How did they treat it?', ['With care', 'They did not really notice', 'Badly', "I didn't share it yet"], { eg: 'With care' }),
      write('noticed', 'What did they do?', { optional: true, eg: 'She texted me early the next time she was going to be late.' }),
    ]],
    found: {
      title: 'What you saw',
      rows: [
        { label: 'What you shared', from: 'small' },
        { label: 'How they treated it', from: 'treated' },
        { label: 'What they did', from: 'noticed' },
      ],
      next: {
        by: 'treated',
        texts: [
          'That is one good sign. Wait for a few more like it, then share something slightly bigger.',
          'Once can be a busy day. Say it more plainly, and see if they do better.',
          'That hurts. You found out early, though, and with something small. You do not owe them another chance.',
          'There is no hurry. Someone who is right for you can wait while you get to know them.',
        ],
      },
    },
  },
  {
    id: 'breakup-first-days',
    toolType: 'lib_breakup_first_days',
    why: 'At first, you do not have to understand it or get over it. You only have to get through the day. A plan for the worst hour makes that easier.',
    scene: 'Zoe’s partner moved out four days ago. The days are bearable, but when seven o’clock comes she does not know what to do with herself.',
    careful: HOPELESS,
    basis: 'Practical coping after a loss, and behavioural activation',
    ask: [
      [one('hard', 'Which part of the day is worst?', ['Waking up', 'After work', 'Evenings', 'The middle of the night', 'Weekends'], { own: true, eg: 'Evenings' })],
      [
        write('hour', 'What will you do in that hour?', { hint: 'With someone, or out of the house, if you can.', eg: 'Walk to my sister’s and eat with her.' }),
        write('person', 'Who can you call when it gets bad?', { eg: 'My sister. Or Sam, who is always up late.' }),
      ],
      [
        write('basic', 'What will you eat today, and when will you lie down?', { eg: 'Soup at one. In bed by eleven, even if I do not sleep.' }),
        write('wait', 'Which decision can wait?', { optional: true, eg: 'What to do about the flat.' }),
      ],
    ],
    go: {
      title: 'Only today',
      rows: [
        { label: 'In the worst hour', from: 'hour' },
        { label: 'Who to call', from: 'person' },
        { label: 'What your body needs', from: 'basic' },
        { label: 'What can wait', from: 'wait' },
      ],
      askInDays: 2,
    },
    after: [[
      one('days', 'How have the days been?', ['A little easier', 'Up and down', 'Just as bad', 'Worse'], { eg: 'Up and down' }),
      write('noticed', 'What helped, even a little?', { optional: true, eg: 'Not being home at seven.' }),
    ]],
    found: {
      title: 'You got through',
      rows: [
        { label: 'How the days have been', from: 'days' },
        { label: 'What helped', from: 'noticed' },
      ],
      next: {
        by: 'days',
        texts: [
          'Keep what helped. A bad evening may still come, and it does not mean you are back at the start.',
          'That is what most people go through. Plan the next worst hour in the same way.',
          'It is early. Keep to food, sleep and one person a day, and tell that person how it really is.',
          'Please tell someone today. A doctor or therapist can help with this. If you feel unsafe, use Get help now.',
        ],
      },
    },
  },
  {
    id: 'breakup-whole-picture',
    toolType: 'lib_breakup_whole_picture',
    why: 'When you miss someone, your mind shows you the best days. Remembering the rest as well can make the longing a little weaker.',
    scene: 'Mark and his boyfriend broke up two months ago. He only remembers the good Sundays, and forgets how often he was left waiting.',
    careful: 'If this person hurt or frightened you, do this with a therapist. It is normal to miss someone who was not safe, and it does not mean you should go back.',
    basis: 'Research on what lowers love feelings after a break-up',
    ask: [
      [write('good', 'What do you miss?', { hint: 'You do not have to stop missing it.', eg: 'Sunday mornings. How he laughed at his own jokes.' })],
      [
        write('hard', 'What was hard, or missing?', { tip: 'Use one real day as an example.', eg: 'I waited two hours at the station, and he said I was being dramatic.' }),
        write('away', 'What did you put away while you were together?', { optional: true, eg: 'Singing. And seeing Nina.' }),
      ],
      [write('back', 'What could you take back, a little, this week?', { eg: 'Ask Nina to go for coffee.' })],
    ],
    go: {
      title: 'The whole picture',
      rows: [
        { label: 'What you miss', from: 'good' },
        { label: 'What was also true', from: 'hard' },
        { label: 'What you are taking back', from: 'back' },
        { label: 'When you miss them', text: 'Read both parts. Then do something that takes your attention, because this can leave you feeling heavy.' },
      ],
      askInDays: 5,
    },
    after: [[
      one('now', 'How is it to think about them now?', ['A little easier', 'It comes and goes', 'It still hurts a lot', 'I want to go back'], { eg: 'It comes and goes' }),
      write('noticed', 'What did you take back, and how was it?', { optional: true, eg: 'Nina had kept my scarf for a year. We laughed about it.' }),
    ]],
    found: {
      title: 'What was true',
      rows: [
        { label: 'What was also true', from: 'hard' },
        { label: 'How it is now', from: 'now' },
        { label: 'What you took back', from: 'noticed' },
      ],
      next: {
        by: 'now',
        texts: [
          'Good. Take back one more thing that is yours.',
          'It tends to come in waves, with more space between them over time. Keep the list for the next one.',
          'It takes the time it takes. If it still fills most of your days after a few months, a therapist can help.',
          'Wait two weeks before you act on it. Then ask what would have to be different, and whether you have seen any sign of it.',
        ],
      },
    },
  },
  {
    id: 'breakup-contact-plan',
    toolType: 'lib_breakup_contact_plan',
    why: 'Looking them up feels like it will help, and people who do it a lot tend to stay sadder for longer. It is easier to decide now than at midnight.',
    scene: 'Lily and her ex are no longer together, but she looks at his photos late at night. Afterwards she cannot sleep.',
    careful: 'If they threaten you, follow you or keep contacting you after you have said no, keep the messages and get advice from the police or a domestic abuse service.',
    basis: 'Research on contact and social media after a break-up',
    ask: [
      [one('rule', 'What will you do for the next two weeks?', ['No contact', 'Only practical messages', 'Mute or unfollow them', 'Reply only in the daytime'], { own: true, hint: 'If you share children or a home, practical messages may be the right choice.', eg: 'Mute or unfollow them' })],
      [
        write('when_urge', 'When will you most want to break it?', { eg: 'Late, after a glass of wine.' }),
        write('instead', 'What will you do instead?', { tip: 'Write the message in your notes, and do not send it until tomorrow.', eg: 'Write it in my notes. Then ring Sam.' }),
      ],
      [write('kind', 'What will you say to yourself if you slip?', { eg: 'One look is not the end of it. Start again now.' })],
    ],
    go: {
      title: 'Your two weeks',
      rows: [
        { label: 'What you decided', from: 'rule' },
        { label: 'When it is hardest', from: 'when_urge' },
        { label: 'What you will do instead', from: 'instead' },
        { label: 'If you slip', from: 'kind' },
      ],
      askInDays: 7,
    },
    after: [[
      one('kept', 'How has it gone?', ['I kept to it', 'I slipped once or twice', 'I slipped often', 'I changed my mind'], { eg: 'I slipped once or twice' }),
      write('noticed', 'How do you feel on the days without contact?', { optional: true, eg: 'Lonely at night, but I got more done.' }),
    ]],
    found: {
      title: 'Your week',
      rows: [
        { label: 'What you decided', from: 'rule' },
        { label: 'How it went', from: 'kept' },
        { label: 'What you noticed', from: 'noticed' },
      ],
      next: {
        by: 'kept',
        texts: [
          'Do the second week. After that you can decide again, with a clearer head.',
          'That is normal. Look at when it happened, and make that hour harder: phone in another room, someone to ring.',
          'Then the plan asked too much of you. Ask a friend to help, or block them for one week only.',
          'You are allowed to. Ask yourself how contact leaves you the next morning, and go by that.',
        ],
      },
    },
  },
  {
    id: 'after-betrayal',
    toolType: 'after_betrayal',
    why: 'When trust breaks, everything seems to need an answer at once. This helps you sort out what you need today from what can wait.',
    scene: 'Eva found out yesterday that her husband is seeing someone else. Everyone asks what she is going to do, and she does not know yet.',
    careful: `${AFRAID} ${HOPELESS}`,
    basis: 'The first stage of therapy after an affair: steadying yourself before deciding',
    ask: [
      [
        write('know', 'What do you know for sure?', { eg: 'He has been seeing someone since spring.' }),
        many('hurts', 'What hurts most?', ['The lying', 'Feeling replaced', 'Not knowing what was real', 'Feeling foolish', 'What it means for our future'], { eg: 'The lying, and not knowing what was real' }),
      ],
      [many('need', 'What do you need today?', ['Some space', 'Honest answers', 'A friend with me', 'Sleep and food', 'Somewhere else to stay', 'A sexual health check'], { eg: 'Some space, and a friend with me' })],
      [
        write('today', 'What is one thing you will do for yourself today?', { eg: 'Stay at Ana’s tonight.' }),
        write('wait', 'What can wait?', { tip: 'Most things can wait two weeks.', eg: 'Whether to stay. Telling my parents.' }),
      ],
    ],
    go: {
      title: 'Today, not everything',
      rows: [
        { label: 'What you need', from: 'need' },
        { label: 'What you will do today', from: 'today' },
        { label: 'What can wait', from: 'wait' },
        { label: 'If people push you to decide', text: 'Say “I am not deciding anything yet.”' },
      ],
      askInDays: 3,
    },
    after: [[
      one('steady', 'How are you now?', ['A little steadier', 'It changes every hour', 'Numb', 'Worse'], { eg: 'It changes every hour' }),
      write('noticed', 'What has helped, even a little?', { optional: true, eg: 'Ana did not give me any advice.' }),
    ]],
    found: {
      title: 'The first days',
      rows: [
        { label: 'What you needed', from: 'need' },
        { label: 'How you are now', from: 'steady' },
        { label: 'What helped', from: 'noticed' },
      ],
      next: {
        by: 'steady',
        texts: [
          'When you are ready, “After being cheated on” helps you think about what comes next. There is no hurry.',
          'That is common after a shock. Eat, sleep and see one kind person a day, and leave the decisions alone.',
          'Numbness is one way your mind protects you. If it stays for weeks, talk to a therapist.',
          'Please do not carry this alone. Talk to a doctor or therapist this week, and use Get help now if you feel unsafe.',
        ],
      },
    },
  },
  {
    id: 'betrayal-stay-or-go',
    toolType: 'lib_betrayal_stay_or_go',
    why: 'Some couples stay together after an affair and some do not, and neither is the brave choice or the weak one. Knowing what you would need to see makes it clearer.',
    scene: 'Tanya’s husband had an affair and says that it is over. She does not know if she can stay, so she writes down what she would need to see.',
    careful: AFRAID,
    basis: 'Stages of recovery used in couples therapy after an affair',
    ask: [
      [
        write('know', 'What do you need to know?', { eg: 'Whether it is over, and how long it lasted.' }),
        write('not', 'What would only hurt you more?', { hint: 'You can ask not to be told details.', optional: true, eg: 'Where they went together.' }),
      ],
      [
        write('see', 'If you stayed, what would you need to see them do?', { tip: 'Things you could notice, not promises.', eg: 'End all contact. Answer my questions without getting angry. Come to couples therapy.' }),
        write('limit', 'What would tell you that it is over?', { eg: 'Another lie about this.' }),
      ],
      [when('when', 'When will you look at this again?', { hint: 'Until then, you do not have to decide.' })],
    ],
    go: {
      title: 'What you would need',
      rows: [
        { label: 'What you need to know', from: 'know' },
        { label: 'What you need to see', from: 'see' },
        { label: 'What would end it', from: 'limit' },
        { label: 'Until then', text: 'Watch what they do. You can change your mind in either direction.' },
      ],
      askAfter: 0,
    },
    after: [[
      one('seen', 'What have you seen?', ['They are doing it', 'Some of it', 'Very little', 'I have decided to leave'], { eg: 'Some of it' }),
      write('noticed', 'How do you feel when you are with them?', { optional: true, eg: 'Calmer than last month, but I still check his face.' }),
    ]],
    found: {
      title: 'Where you are',
      rows: [
        { label: 'What you needed to see', from: 'see' },
        { label: 'What you have seen', from: 'seen' },
        { label: 'How you feel with them', from: 'noticed' },
      ],
      next: {
        by: 'seen',
        texts: [
          'That is a good sign, and it still takes time. It is normal to have bad days long after things get better.',
          'Tell them which part is missing. Couples therapy can help you say it, and help them hear it.',
          'Words and actions do not match here. Read again what you wrote about what would end it.',
          'You do not need them to agree that it is bad enough. Think about who can be with you, and plan the practical side.',
        ],
      },
    },
  },
];
