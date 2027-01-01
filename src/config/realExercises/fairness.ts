import { many, one, when, write, type RealExercise } from './types';

const DANGER = 'If you are being threatened or attacked, call the police or emergency services. If you do not want to live because of it, get help now.';

/** Dating and closeness, discrimination and bullying. */
export const FAIRNESS_EXERCISES: RealExercise[] = [
  {
    id: 'dating-anxiety',
    toolType: 'lib_dating_anxiety',
    why: 'You are getting ready as if for an exam. But it is not only them who are looking at you. You are also finding out whether you like them, and whether they ask any questions.',
    scene: 'Pascal is meeting a woman from an app on Friday. He has thought for days about what he could say, and about everything that could go wrong.',
    careful: 'Meet in a public place the first time, and tell somebody where you are. You may leave at any time.',
    basis: 'CBT for social anxiety',
    ask: [
      [write('fear', 'What are you afraid of?', { eg: 'That there will be a silence, and I will talk about my hamster.' })],
      [
        write('curious', 'What do you want to find out about them?', { eg: 'What makes her laugh. How she treats the waiter.' }),
        write('safe', 'Who knows where you are, and how will you get home?', { eg: 'Tariq. Last tram at 23:10.' }),
      ],
      [when('when', 'When are you meeting?', { hint: 'An hour is enough the first time.' })],
    ],
    go: {
      title: 'You are choosing as well',
      rows: [
        { label: 'You want to find out', from: 'curious' },
        { label: 'What you are afraid of', from: 'fear' },
        { label: 'Knows about it', from: 'safe' },
        { label: 'If it goes quiet', text: 'Then it is quiet. You can say, “I am a bit nervous.” Most people are relieved.' },
      ],
      askAfter: 180,
    },
    after: [[
      one('was', 'How did it feel to be with them?', ['Easy', 'Nervous, but nice', 'Not for me', 'I did not feel safe', 'It did not happen'], { eg: 'Nervous, but nice' }),
      write('noticed', 'What did you find out?', { optional: true, eg: 'She also had a hamster. It was called Beyoncé.' }),
    ]],
    found: {
      title: 'The date',
      rows: [
        { label: 'What you were afraid of', from: 'fear' },
        { label: 'How it felt', from: 'was' },
        { label: 'What you found out', from: 'noticed' },
      ],
      next: {
        by: 'was',
        texts: [
          'Tell them. “I had a nice time” is a complete message.',
          'You had your nerves with you, and it was nice anyway. Remember that.',
          'Good that you know. One kind sentence is enough, and then you are free.',
          'Believe that feeling. Do not meet again, and block them if you need to. If something happened, it is not your fault. Get help.',
          'That can have a hundred reasons. If you cancelled, was it fear or a gut feeling? Next time make it shorter, just a coffee.',
        ],
      },
    },
  },
  {
    id: 'intimacy-talk',
    toolType: 'lib_intimacy_talk',
    why: 'Hardly anybody learned to talk about sex. So you hope that the other person will notice. They are hoping the same. Talk about it with your clothes on, somewhere quite ordinary.',
    scene: 'Ida and her husband have been together for nine years. Sex has become hurried, and neither of them has said anything about it.',
    basis: 'Couples and sex therapy',
    ask: [
      [write('topic', 'What do you want to talk about?', { eg: 'That it always goes so fast.' })],
      [
        write('like', 'What do you like, or used to like?', { hint: 'Begin with that.', eg: 'When you stroke my back, for no reason.' }),
        write('wish', 'What do you wish for?', { tip: '“I would like” instead of “You never”.', eg: 'That we sometimes only kiss, and it does not have to lead to anything.' }),
      ],
      [write('where', 'Where will you talk about it?', { eg: 'In the car, on the way to your parents’. Nobody has to look at anybody.' })],
    ],
    go: {
      title: 'Your conversation',
      rows: [
        { label: 'Where', from: 'where' },
        { label: 'Begin with', from: 'like' },
        { label: 'You would like', from: 'wish' },
        { label: 'Then ask', text: '“And what is it like for you?” And listen, without explaining yourself.' },
      ],
      askInDays: 7,
    },
    after: [[
      one('was', 'How was it?', ['Good', 'Awkward, but all right', 'It ended in a row', 'We have not talked yet'], { eg: 'Awkward, but all right' }),
      write('noticed', 'What did you learn about them?', { optional: true, eg: 'That he thought I was bored.' }),
    ]],
    found: {
      title: 'You talked',
      rows: [
        { label: 'You would like', from: 'wish' },
        { label: 'How it was', from: 'was' },
        { label: 'What you learned', from: 'noticed' },
      ],
      next: {
        by: 'was',
        texts: [
          'Do it again in a month, before something has built up.',
          'The first time is always awkward. The second time you will both know the words.',
          'Leave it for a few days. Then say, “I did not want to hurt you. Can we try again?” Couples or sex therapy is there for this as well.',
          'You can also write it. If you are afraid of how they will react, talk to someone from outside first.',
        ],
      },
    },
  },
  {
    id: 'intimacy-low-desire',
    toolType: 'lib_intimacy_low_desire',
    why: 'Desire has an accelerator and a brake. Most people press harder on the accelerator. Often it is enough to take the foot off the brake: tiredness, pressure, pain, a row that nobody mentions.',
    scene: 'Maren is tired in the evening, and no longer feels like having sex. She has started to go to bed later than her husband, to avoid the question.',
    careful: 'You do not have to have sex, in no relationship. If it hurts, or changed after a new medicine, talk to a doctor.',
    basis: 'Dual control model (Bancroft and Janssen)',
    ask: [
      [many('brake', 'What is on the brake?', ['Tiredness', 'Stress', 'Pain', 'Medicine', 'Pressure', 'A row', 'How I feel in my body', 'Something from the past'], { eg: 'Tiredness' })],
      [
        write('gas', 'What did you use to like, or still do?', { eg: 'When there is time. When I have laughed before.' }),
        write('release', 'What could take the pressure off this week?', { eg: 'We agree on it: only cuddling until Sunday.' }),
      ],
    ],
    go: {
      title: 'Foot off the brake',
      rows: [
        { label: 'On the brake', from: 'brake' },
        { label: 'What you like', from: 'gas' },
        { label: 'This week', from: 'release' },
      ],
      askInDays: 7,
    },
    after: [[
      one('was', 'What changed?', ['Less pressure', 'More closeness', 'Nothing yet'], { eg: 'Less pressure' }),
      write('noticed', 'What did you notice?', { optional: true, eg: 'I went back to going to bed at the same time as him.' }),
    ]],
    found: {
      title: 'Desire',
      rows: [
        { label: 'On the brake', from: 'brake' },
        { label: 'What changed', from: 'was' },
        { label: 'What you noticed', from: 'noticed' },
      ],
      next: {
        by: 'was',
        texts: [
          'Leave the pressure out for a few weeks longer. Desire rarely comes when it is called.',
          'Stay with that. It is enough in itself, and does not have to lead anywhere.',
          'Choose a brake that you can do something about. If you suffer from it and it stays, a doctor or sex therapist can help. Not everybody needs sex, and that is all right as well.',
        ],
      },
    },
  },
  {
    id: 'intimacy-boundaries',
    toolType: 'lib_intimacy_boundaries',
    why: 'If you do not know your no, your yes does not feel like yours either. And you can think again at any time, in the middle, after ten years, married.',
    scene: 'Sophie is getting to know someone new. Before, she often went along with things, and this time she wants to know beforehand what she likes.',
    careful: 'If someone ignores your no, puts pressure on you or frightens you, it is not a misunderstanding. It is violence. You can talk to a sexual assault service without reporting it.',
    basis: 'Consent and body boundaries',
    ask: [
      [
        write('yes', 'What do you like?', { eg: 'Kissing for a long time. The light on.' }),
        write('maybe', 'What is all right only sometimes, or only if something else is true?', { optional: true, eg: 'Only if I have not been drinking.' }),
      ],
      [
        write('no', 'What do you not want?', { eg: 'Photos. Being held by the wrists.' }),
        write('say', 'How will you say it?', { eg: '“Stop. Not that. Come here instead.”' }),
      ],
    ],
    found: {
      title: 'Yours',
      rows: [
        { label: 'You like', from: 'yes' },
        { label: 'Perhaps', from: 'maybe' },
        { label: 'No', from: 'no' },
        { label: 'You will say', from: 'say' },
      ],
      next: { texts: ['Say the sentence out loud three times, on your own, until it sounds quite normal. Someone who is good for you will be glad to hear it.'] },
    },
  },
  {
    id: 'discrim-process',
    toolType: 'lib_discrim_process',
    why: 'Afterwards you go over it again and again: Did I hear that right? Am I being too sensitive? This page does not ask for proof. It asks what it did to you.',
    scene: 'Kwame sat down on the bus, and a woman moved her handbag away from him. He missed his stop, and cannot stop thinking about it.',
    careful: DANGER,
    basis: 'Research on discrimination and minority stress',
    ask: [
      [write('what', 'What happened?', { eg: 'She put her handbag on the other side when I sat down.' })],
      [
        write('did', 'What did it do to you?', { hint: 'Body, feelings, thoughts.', eg: 'Hot ears. I made myself small. I did not hear my stop.' }),
        write('lie', 'Which message about you came with it?', { eg: 'That I am dangerous.' }),
      ],
      [
        write('true', 'What is true?', { eg: 'I am a primary school teacher, and I am afraid of wasps.' }),
        write('who', 'Who will believe you, without your having to explain it?', { eg: 'My brother.' }),
      ],
    ],
    go: {
      title: 'It belongs to them',
      rows: [
        { label: 'The message', from: 'lie' },
        { label: 'What is true', from: 'true' },
        { label: 'You will tell', from: 'who' },
        { label: 'You do not have to', text: 'Not explain, not educate and not forgive.' },
      ],
      askInDays: 3,
    },
    after: [[
      one('was', 'How heavy is it still?', ['Lighter', 'It comes and goes', 'Just as heavy'], { eg: 'It comes and goes' }),
      write('noticed', 'What helped?', { optional: true, eg: 'He told me about his handbag lady. We counted seven.' }),
    ]],
    found: {
      title: 'What is true',
      rows: [
        { label: 'What is true', from: 'true' },
        { label: 'How heavy it is', from: 'was' },
        { label: 'What helped', from: 'noticed' },
      ],
      next: {
        by: 'was',
        texts: [
          'Good. If you want to do something about it, “Choose how to respond” is there. If not, that is fine as well.',
          'It rarely comes by itself, and is mostly on top of many others. Do something today that belongs only to you.',
          'You should not have to carry that. Look for a therapist who knows about it, and to whom you do not have to explain the basics.',
        ],
      },
    },
  },
  {
    id: 'after-racism',
    toolType: 'after_racism',
    why: 'It is over in ten seconds, and it can take ten days. First you look after yourself. Whether you do anything about it will still be there tomorrow.',
    scene: 'On Monday morning a man at reception said something racist to Abeni. The whole thing took ten seconds, and she has been shaking since.',
    careful: DANGER,
    basis: 'Racial stress and trauma research',
    ask: [
      [many('now', 'What do you need now?', ['To be somewhere safe', 'To move', 'To shout or cry', 'Quiet', 'My people', 'To laugh', 'To eat something'], { eg: 'My people' })],
      [
        write('who', 'Who will you go to?', { hint: 'Someone who does not say, “Perhaps they did not mean it like that.”', eg: 'Zuri. She will be angrier than I am.' }),
        write('note', 'What do you want to write down, in case you need it later?', { optional: true, eg: 'Monday, 9.10, reception, the man with the lanyard, Ines was there.' }),
      ],
    ],
    go: {
      title: 'You first',
      rows: [
        { label: 'What you need', from: 'now' },
        { label: 'You will go to', from: 'who' },
        { label: 'Written down', from: 'note' },
        { label: 'It was real', text: 'You do not have to prove to anybody that it hurt.' },
      ],
      askInDays: 2,
    },
    after: [[
      one('was', 'How are you now?', ['Steadier', 'Angry', 'Tired', 'Not well'], { eg: 'Angry' }),
      write('noticed', 'What helped?', { optional: true, eg: 'Zuri was angrier. That was lovely.' }),
    ]],
    found: {
      title: 'After it',
      rows: [
        { label: 'What you needed', from: 'now' },
        { label: 'How you are', from: 'was' },
        { label: 'What helped', from: 'noticed' },
      ],
      next: {
        by: 'was',
        texts: [
          'Good. Remember what helped, because sadly you may need it again.',
          'Of course you are. If you want to do something with it, look at “Choose how to respond”.',
          'Being on guard all day is exhausting. Take something out of tomorrow, without a reason.',
          'Then do not stay alone with it. Talk to a therapist who knows about racism, or a helpline for people who have experienced it.',
        ],
      },
    },
  },
  {
    id: 'discrim-response-plan',
    toolType: 'lib_discrim_response_plan',
    why: 'You do not have to do anything. And if you do something, it may be for yourself, and not in order to improve them. Both are strong.',
    scene: 'Amira gets the worst shifts from a manager who makes fun of her headscarf. Her colleague Ines has seen it.',
    careful: 'Reporting has time limits, at work often only a few months. If you are thinking about it, ask for advice soon.',
    basis: 'Support after discrimination',
    ask: [
      [one('way', 'What would you like to do?', ['Say something to the person', 'Report it officially', 'Tell someone, no more', 'Nothing, and look after myself'], { eg: 'Report it officially' })],
      [
        write('want', 'What do you want to come of it?', { eg: 'That she no longer decides about the shifts.' }),
        write('risk', 'What could it cost you, and what protects you?', { eg: 'My shifts. The union, and Ines was there.' }),
      ],
      [write('first', 'What is the first step?', { eg: 'Ring the union on Monday.' })],
    ],
    go: {
      title: 'Your way',
      rows: [
        { label: 'You would like to', from: 'way' },
        { label: 'So that', from: 'want' },
        { label: 'What protects you', from: 'risk' },
        { label: 'First step', from: 'first' },
      ],
      askInDays: 6,
    },
    after: [[
      one('was', 'Where do things stand?', ['It has begun', 'I decided differently', 'I am still thinking', 'It got worse'], { eg: 'It has begun' }),
      write('noticed', 'What do you need now?', { optional: true, eg: 'Somebody to come to the meeting with me.' }),
    ]],
    found: {
      title: 'Your way',
      rows: [
        { label: 'You wanted', from: 'want' },
        { label: 'Where things stand', from: 'was' },
        { label: 'What you need', from: 'noticed' },
      ],
      next: {
        by: 'was',
        texts: [
          'Write down every conversation with the date. Do not go to any of them alone.',
          'That is your right. It was your day that was spoilt, so it is your decision.',
          'Ask about the deadline, so that it does not decide for you.',
          'Being punished because you spoke up is forbidden in many places. Tell your union or an advice service today, and write everything down.',
        ],
      },
    },
  },
  {
    id: 'bullying-record',
    toolType: 'lib_bullying_record',
    why: 'Bullying lives from the fact that each single thing sounds so small. “He did not say hello.” When it is written down, forty times with dates, nobody says that any more. You do not either.',
    scene: 'A colleague imitates Tomasz’s accent, and others laugh. Each time it seems too small to report, and it happens every week.',
    careful: DANGER,
    basis: 'Support after bullying',
    ask: [
      [
        write('what', 'What happened?', { hint: 'Only what a camera would have seen.', eg: 'Tuesday 10 a.m. He read out my email and imitated my accent. Four people laughed.' }),
        write('saw', 'Who was there?', { eg: 'Lou, Sana, two from sales.' }),
      ],
      [
        write('did', 'What did it do to you?', { eg: 'I ate lunch in the car.' }),
        write('tell', 'Who will you tell?', { hint: 'Teacher, parent, union, HR, doctor, friend.', eg: 'Sana first. Then the works council.' }),
      ],
    ],
    go: {
      title: 'Written down',
      rows: [
        { label: 'What happened', from: 'what' },
        { label: 'Who was there', from: 'saw' },
        { label: 'What it did to you', from: 'did' },
        { label: 'You will tell', from: 'tell' },
      ],
      askInDays: 4,
    },
    after: [[
      one('was', 'What has happened since?', ['Somebody is helping', 'I told someone', 'Nothing yet', 'It is going on'], { eg: 'I told someone' }),
      write('noticed', 'What did they say?', { optional: true, eg: 'Sana had written it down as well.' }),
    ]],
    found: {
      title: 'What has happened',
      rows: [
        { label: 'What happened', from: 'what' },
        { label: 'What came of it', from: 'was' },
        { label: 'What they said', from: 'noticed' },
      ],
      next: {
        by: 'was',
        texts: [
          'Go on writing it down until it has really stopped.',
          'Ask, “What will you do, and by when?” Then ask again on that day.',
          'Telling someone is the step that changes most. It can be by message. You are not telling tales.',
          'Make a new entry for each time. If nobody does anything, go one level higher, or to somebody outside. You may also leave, and that is not losing.',
        ],
      },
    },
  },
  {
    id: 'unfair-put-it-down',
    toolType: 'lib_unfair_put_it_down',
    why: 'You have been on guard all day. It is not solved, and it will still be wrong tomorrow. But your body may lie down tonight.',
    scene: 'At work today, someone pulled a face when Thandiwe said her name. It is evening, and she is still carrying it around.',
    careful: 'If you do not feel safe at night, or cannot sleep for weeks, tell someone.',
    basis: 'Rest after stress',
    ask: [
      [
        write('it', 'What are you carrying around from today?', { hint: 'One sentence.', eg: 'The look when I said my name.' }),
        write('later', 'When will you look after it?', { eg: 'Thursday, with Zuri.' }),
      ],
      [write('own', 'What belongs only to you this evening?', { eg: 'Bath. Mum’s soup. The song, loud.' })],
    ],
    go: {
      title: 'Put down for tonight',
      rows: [
        { label: 'It is lying here', from: 'it' },
        { label: 'It will be looked after', from: 'later' },
        { label: 'Tonight', from: 'own' },
        { label: 'Now', text: 'Let your shoulders drop, unclench your teeth, open your hands. Nobody wants anything from you.' },
      ],
      askInDays: 1,
    },
    after: [[
      one('was', 'Did you get some rest?', ['Yes', 'A little', 'No'], { eg: 'A little' }),
      write('noticed', 'What did you good?', { optional: true, eg: 'The soup. I rang her afterwards.' }),
    ]],
    found: {
      title: 'Your evening',
      rows: [
        { label: 'What belonged to you', from: 'own' },
        { label: 'Did you get some rest?', from: 'was' },
        { label: 'What did you good', from: 'noticed' },
      ],
      next: {
        by: 'was',
        texts: [
          'Good. Resting is not giving in. Take an evening like this every week.',
          'A little is a lot after such a day. Again tonight.',
          'Then it is too big to put down alone. Ring someone today, and do not wait until Thursday.',
        ],
      },
    },
  },
  {
    id: 'online-abuse-plan',
    toolType: 'lib_online_abuse_plan',
    why: 'Your first impulse is to answer or to delete everything. Do neither. First record it, then close the door, and do not read the rest alone.',
    scene: 'Jasmin wrote a comment that many people shared. Now she gets hundreds of insults, and cannot stop reading them.',
    careful: 'Never pay blackmailers. For intimate pictures of anyone under 18, do not copy them. Go straight to the police or a reporting service. If you do not want to live because of it, get help now.',
    basis: 'Online safety advice',
    ask: [
      [many('what', 'What is happening?', ['Insults', 'Threats', 'Many at once', 'Lies about me', 'My pictures or data', 'Blackmail', 'Someone is watching me'], { eg: 'Many at once' })],
      [
        many('do', 'What will you do now?', ['Screenshots with name, date and link', 'Block', 'Report it to the platform', 'Set my account to private', 'Change passwords', 'Go to the police'], { eg: 'Screenshots with name, date and link' }),
        write('who', 'Who will take over your phone or account for a while?', { eg: 'My flatmate. She will read, and I will not.' }),
      ],
    ],
    go: {
      title: 'Close the door',
      rows: [
        { label: 'What is happening', from: 'what' },
        { label: 'You will do', from: 'do' },
        { label: 'With you', from: 'who' },
        { label: 'With pictures', text: 'StopNCII helps to have intimate pictures removed. For people under 18 there is Take It Down.' },
      ],
      askInDays: 1,
    },
    after: [[
      one('was', 'How is it now?', ['It has stopped', 'Less', 'It is going on', 'I am afraid'], { eg: 'Less' }),
      write('noticed', 'What is still open?', { optional: true, eg: 'Two accounts. She has reported them.' }),
    ]],
    found: {
      title: 'Your plan',
      rows: [
        { label: 'What you did', from: 'do' },
        { label: 'How it is now', from: 'was' },
        { label: 'What is still open', from: 'noticed' },
      ],
      next: {
        by: 'was',
        texts: [
          'Good. Keep the screenshots all the same. And look after yourself, because it often only catches up with you afterwards.',
          'Stay offline there for a few more days. It gets boring for them.',
          'Report it again, and take your record to an advice service or the police.',
          'Then go to a person now. If they know where you live or have threatened you, call the police.',
        ],
      },
    },
  },
];
