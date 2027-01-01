import { many, one, when, write, type RealExercise } from './types';

const STOP = 'You do not have to write what happened. If it gets too much, stop, look around the room, and do something ordinary.';
const DANGER = 'If you are not safe now, this is not the right exercise. Use Get help now.';

/**
 * Hard memories. Nothing here asks anyone to describe what happened or to go
 * back into it on purpose: that belongs in treatment, with a trained therapist.
 */
export const HARD_MEMORY_EXERCISES: RealExercise[] = [
  {
    id: 'trauma-safe-now',
    toolType: 'lib_trauma_safe_now',
    why: 'When a memory comes back hard, your body reacts as if it were happening again. A few plain facts about today can help it notice the difference. Write them now, while you are calm.',
    scene: 'Vanessa has bad memories that can come back while she is cooking. On a calm day she writes herself a card for those moments.',
    careful: DANGER,
    basis: 'Grounding, and trauma-focused CBT',
    ask: [
      [write('now', 'Where are you usually safe, and what is there?', { tip: 'Things you can see, hear or touch.', eg: 'My kitchen. The blue kettle. The neighbour’s radio.' })],
      [
        write('different', 'What is different now from then?', { hint: 'Only what is different. You can leave out what happened.', eg: 'I am thirty-four. I have my own key. I can leave.' }),
        many('anchor', 'What can you hold that belongs to now?', ['My ring or bracelet', 'My keys', 'My phone', 'A smooth stone', 'My pet'], { eg: 'My keys' }),
      ],
      [write('words', 'What would you like to hear in that moment?', { eg: 'This is a memory. It is over. You are in your kitchen.' })],
    ],
    found: {
      title: 'Your card for now',
      rows: [
        { label: 'Read this first', from: 'words' },
        { label: 'Look around', from: 'now' },
        { label: 'What is different', from: 'different' },
        { label: 'Hold', from: 'anchor' },
      ],
      next: { texts: ['Copy it onto paper and put it where the memories usually find you, such as beside your bed. Read it once today, while you are calm.'] },
    },
  },
  {
    id: 'trauma-trigger-map',
    toolType: 'lib_trauma_trigger_map',
    why: 'Sometimes your body sounds the alarm, and you do not know why. Often there was a small reminder: a smell, a voice, a time of year. If you can find it, it is easier to see that today is a different day.',
    scene: 'Nora was filling up the car when she suddenly went cold and had to sit down. She did not know why, until she thought about the smell.',
    careful: STOP,
    basis: 'Then and now, from trauma-focused CBT',
    ask: [
      [write('when', 'When did your body react strongly in the last few days?', { hint: 'Where you were, and what your body did.', eg: 'At the petrol station. I went cold and had to sit down.' })],
      [
        many('reminder', 'What might have been the reminder?', ['A sound', 'A smell', 'A place', 'A voice or a face', 'Being touched', 'A date or season', 'I do not know'], { eg: 'A smell' }),
        write('same', 'What was the same as then, in a word or two?', { optional: true, eg: 'The petrol.' }),
      ],
      [write('different', 'What was different?', { tip: 'Find as many things as you can. Small ones count.', eg: 'It was daytime. I was on my own two feet. My son was singing in the back.' })],
    ],
    go: {
      title: 'When it comes again',
      rows: [
        { label: 'The reminder', from: 'reminder' },
        { label: 'What was different', from: 'different' },
        { label: 'Say to yourself', text: '“This reminds me of then. It is not then.” Now find three things around you that were not there at the time.' },
      ],
      askInDays: 7,
    },
    after: [[
      one('was', 'Has it come again?', ['Yes, and I saw the difference', 'Yes, and it swept me away', 'It did not come'], { eg: 'Yes, and I saw the difference' }),
      write('noticed', 'What helped, even a little?', { optional: true, eg: 'I looked for the radio. It was a song from this summer.' }),
    ]],
    found: {
      title: 'Then and now',
      rows: [
        { label: 'The reminder', from: 'reminder' },
        { label: 'What was different', from: 'different' },
        { label: 'What helped', from: 'noticed' },
      ],
      next: {
        by: 'was',
        texts: [
          'Keep doing exactly that. Your body learns it by repeating, and not by arguing.',
          'That can happen, and it is not a step back. Afterwards, name three things that were different. If it happens often, a trauma therapist can help you with it.',
          'Good. Keep the plan. You do not have to go looking for the reminder.',
        ],
      },
    },
  },
  {
    id: 'trauma-window-widen',
    toolType: 'lib_trauma_window_widen',
    why: 'After something bad, life often gets smaller, one thing at a time. You can take some of it back. Choose something that is safe, and only a little too much.',
    scene: 'Since something bad happened, Erik no longer swims, and no longer has friends round. He would like a small part of that back.',
    careful: 'Do not choose anything that is dangerous, and do not go back to the place where it happened on your own. Plan that with a therapist.',
    basis: 'Reclaiming your life, from trauma-focused CBT',
    ask: [
      [write('gone', 'What have you stopped doing since then?', { eg: 'Swimming. Having people over. Sitting with my back to a door.' })],
      [
        write('small', 'What would be a small piece of it?', { tip: 'So small that you feel a flutter, and not a flood.', eg: 'Go to the pool with Ana, and only put our feet in.' }),
        many('settle', 'What helps you if it gets too much?', ['Slow breaths, longer out than in', 'Pressing my feet into the floor', 'Something cold', 'Going outside for a moment', 'Someone who is with me'], { eg: 'Someone who is with me' }),
      ],
      [when('when', 'When will you do it?')],
    ],
    go: {
      title: 'A small piece back',
      rows: [
        { label: 'What you will do', from: 'small' },
        { label: 'If it gets too much', from: 'settle' },
        { label: 'You may always leave', text: 'If you leave, you have still been there. Try again with something smaller.' },
      ],
      askAfter: 180,
    },
    after: [[
      one('was', 'How was it?', ['It was good', 'Hard, and I stayed', 'Too much', 'I did not do it'], { eg: 'Hard, and I stayed' }),
      write('noticed', 'What was it like to be back?', { optional: true, eg: 'It smelt of chlorine and chips. I had forgotten that I like that.' }),
    ]],
    found: {
      title: 'A small piece back',
      rows: [
        { label: 'What you chose', from: 'small' },
        { label: 'How it was', from: 'was' },
        { label: 'What it was like', from: 'noticed' },
      ],
      next: {
        by: 'was',
        texts: [
          'Put it in your week. It is yours again.',
          'Do the same thing once more before you go further. It usually gets easier with each time.',
          'Then the piece was too big, and that is useful to know. Cut it in half, or take somebody with you.',
          'That is fine. Is there a piece that is so small that it is nearly silly? Begin there.',
        ],
      },
    },
  },
  {
    id: 'trauma-self-blame',
    toolType: 'lib_trauma_self_blame',
    why: 'Many people blame themselves after somebody has hurt them, or after an accident. “If only I had” can feel better than “I could not do anything”. Look at it again, with what you knew at the time.',
    scene: 'Somebody Mia trusted hurt her. For years she has asked herself why she did not say anything.',
    careful: `${STOP} If the blame says that you do not deserve to live, use Get help now.`,
    basis: 'Cognitive processing therapy',
    ask: [
      [write('blame', 'What do you blame yourself for?', { hint: 'One sentence, without the details.', eg: 'That I went along with it and did not say anything.' })],
      [
        write('knew', 'What did you know at that moment?', { tip: 'Not what you know today.', eg: 'I thought he was a friend. I did not know what he wanted.' }),
        write('could', 'What could your body do?', { tip: 'Many people freeze. The body does that by itself. It is not a yes.', eg: 'I could not move. I was not even able to speak.' }),
      ],
      [write('fair', 'What would you say to a friend who told you this?', { eg: 'You did not choose it. He did.' })],
    ],
    found: {
      title: 'A fairer look',
      rows: [
        { label: 'What you knew', from: 'knew' },
        { label: 'What you could do', from: 'could' },
        { label: 'What you would tell a friend', from: 'fair' },
        { label: 'And this', text: 'Whoever hurts someone is responsible for it. That is true whatever you wore, drank, said or did not say.' },
      ],
      next: { texts: ['Now do something that is good for you: a shower, some food, a voice you like. This blame is stubborn, and it is one of the things that trauma therapy works on. You do not have to talk yourself out of it alone.'] },
    },
  },
  {
    id: 'trauma-nightmare-rescript',
    toolType: 'lib_trauma_nightmare_rescript',
    why: 'A nightmare that keeps coming back is a bit like a path that has been walked too often. By day, you can lay a new one. Sleep specialists recommend this method, and you do not have to go through the bad dream to use it.',
    scene: 'Hugo often dreams that he is in a corridor with locked doors. He wakes up frightened, and is afraid to go back to sleep.',
    careful: 'If the dream shows exactly what happened to you, do this with a therapist. On your own, choose a dream that is milder.',
    basis: 'Imagery rehearsal therapy',
    ask: [
      [write('dream', 'Which dream would you like to change?', { hint: 'A title is enough.', eg: 'The one with the corridor.' })],
      [write('new', 'Change it from any point, however you like. What happens now?', { tip: 'It can be sensible or complete nonsense. You decide.', eg: 'The doors turn out to be made of paper. Behind the last one my sister is making pancakes.' })],
      [one('time', 'When will you picture the new dream each day?', ['After lunch', 'In the afternoon', 'In the early evening'], { own: true, eg: 'In the early evening' })],
    ],
    go: {
      title: 'Your new dream',
      rows: [
        { label: 'How it goes now', from: 'new' },
        { label: 'When', from: 'time' },
        { label: 'How', text: 'Picture the new version for ten minutes a day. Leave the old one alone.' },
      ],
      askInDays: 7,
    },
    after: [[
      one('was', 'How are your nights?', ['The dream comes less', 'It has changed', 'About the same', 'Worse'], { eg: 'It has changed' }),
      write('noticed', 'What have you noticed?', { optional: true, eg: 'The corridor was there, but I knew that there would be pancakes.' }),
    ]],
    found: {
      title: 'Your nights',
      rows: [
        { label: 'Your new dream', from: 'new' },
        { label: 'How it is', from: 'was' },
        { label: 'What you noticed', from: 'noticed' },
      ],
      next: {
        by: 'was',
        texts: [
          'Carry on for two more weeks, so that it lasts.',
          'That is how it often starts. Carry on with the same version.',
          'Give it two or three weeks. If it does not change by then, ask your doctor about help with nightmares.',
          'Stop the exercise, and talk to your doctor or a therapist. There are other ways to treat nightmares.',
        ],
      },
    },
  },
  {
    id: 'trauma-safety-people',
    toolType: 'lib_trauma_safety_people',
    why: 'After something bad, many people stay away from everyone. Yet having people who stand by you is one of the things that helps most. You do not have to tell them anything. It is enough to be near them.',
    scene: 'Since the accident, Olga stays at home most of the time. She does not want to talk about it, and she does not want to be alone either.',
    careful: DANGER,
    basis: 'Research on recovery after trauma',
    ask: [
      [write('people', 'With whom can your shoulders drop?', { hint: 'One is enough. A pet counts.', eg: 'My sister. Mr Brandt’s old dog.' })],
      [
        write('places', 'Where can you breathe more easily?', { eg: 'The greenhouse at the park. The back row of the cinema.' }),
        many('things', 'What comforts you?', ['A blanket', 'Music', 'A smell I like', 'A film I know well', 'Something warm to drink'], { eg: 'A film I know well' }),
      ],
      [write('soon', 'Who would you like to see this week, and what will you do together?', { eg: 'My sister. Repot the tomatoes, and not talk much.' })],
    ],
    go: {
      title: 'Where you can breathe',
      rows: [
        { label: 'People', from: 'people' },
        { label: 'Places', from: 'places' },
        { label: 'Comfort', from: 'things' },
        { label: 'This week', from: 'soon' },
      ],
      askInDays: 6,
    },
    after: [[
      one('was', 'Did you see each other?', ['Yes, it was good', 'Yes, it was tiring', 'No'], { eg: 'Yes, it was good' }),
      write('noticed', 'What did you notice in your body?', { optional: true, eg: 'I ate a whole plate. I had not been hungry for days.' }),
    ]],
    found: {
      title: 'Where you can breathe',
      rows: [
        { label: 'Your people', from: 'people' },
        { label: 'How it was', from: 'was' },
        { label: 'What you noticed', from: 'noticed' },
      ],
      next: {
        by: 'was',
        texts: [
          'Arrange the next time straight away, so that you do not have to decide it on a bad day.',
          'Then make it shorter, or do something side by side, like a walk or a film.',
          'Send them one line: “I am not up to much, but I would like to sit with you.”',
        ],
      },
    },
  },
  {
    id: 'trauma-tell-someone',
    toolType: 'lib_trauma_tell_someone',
    why: 'You never have to tell anyone. If you would like to, you decide who, when and how much. A sentence that you have prepared gives you something to hold on to.',
    scene: 'Something happened to Dana last year, and she has told nobody. She thinks that her aunt Rosa could hear it.',
    careful: 'If you are in danger, or a child is, do not wait for the right moment. Use Get help now.',
    basis: 'Research on telling others about trauma',
    ask: [
      [write('who', 'Who has listened well before, without telling you what to do?', { eg: 'My aunt Rosa. She does not panic.' })],
      [
        write('say', 'What would you like to say?', { tip: 'You can leave out all the details.', eg: 'Something bad happened to me last year. I do not want to go into it yet. I just want you to know.' }),
        one('need', 'What do you need from them?', ['Just listen', 'Stay with me for a while', 'Help me find a therapist', 'Tell nobody else'], { own: true, eg: 'Just listen' }),
      ],
      [write('limit', 'What will you say if they ask too much?', { eg: 'I do not want to talk about that part. Can we go outside?' })],
    ],
    go: {
      title: 'In your own words',
      rows: [
        { label: 'What you will say', from: 'say' },
        { label: 'What you need', from: 'need' },
        { label: 'If they ask too much', from: 'limit' },
        { label: 'If they react badly', text: 'Some people are shocked, or say something clumsy. It says nothing about you, or about what is true. Tell someone else.' },
      ],
      askInDays: 7,
    },
    after: [[
      one('was', 'How did it go?', ['They were there for me', 'They reacted badly', 'I decided not to', 'Not yet'], { eg: 'They were there for me' }),
      write('noticed', 'How are you now?', { optional: true, eg: 'Shaky, and lighter. She only said “I am glad you told me.”' }),
    ]],
    found: {
      title: 'In your own words',
      rows: [
        { label: 'What you wanted to say', from: 'say' },
        { label: 'How it went', from: 'was' },
        { label: 'How you are', from: 'noticed' },
      ],
      next: {
        by: 'was',
        texts: [
          'Tell them what was good about it. You may need them again.',
          'You did nothing wrong by telling them. A helpline or a therapist is trained to listen, and will believe you.',
          'That is a good decision too, if it is yours. You can change your mind at any time.',
          'There is no hurry. Keep the sentence. It will still be right in a month.',
        ],
      },
    },
  },
  {
    id: 'know-your-window',
    toolType: 'know_your_window',
    why: 'Some days everything is too much, and other days nothing gets through to you. Between the two is a zone where you can think and feel at the same time. If you spot the signs early, it is easier to get back there.',
    scene: 'On some days Liam snaps at everyone, and on others he does not say a word. He wants to notice it before it goes that far.',
    basis: 'The window of tolerance',
    ask: [
      [many('up', 'How do you notice that it is getting too much?', ['My heart races', 'I snap at people', 'I cannot sit still', 'My thoughts race', 'I am on guard'], { eg: 'I snap at people' })],
      [many('down', 'How do you notice that you are shutting down?', ['I go blank', 'I feel nothing', 'Everything seems far away', 'I am heavy and slow', 'I stop talking'], { eg: 'I stop talking' })],
      [many('calm', 'What brings you down when it is too much?', ['Breathing out slowly', 'Walking fast', 'Cold water on my face', 'Leaving the room', 'A calm voice'], { eg: 'Leaving the room' })],
      [many('wake', 'What wakes you up when you shut down?', ['Standing up and moving', 'A strong taste or smell', 'Naming what I see', 'Loud music', 'Something cold in my hand'], { eg: 'A strong taste or smell' })],
    ],
    found: {
      title: 'Your way back',
      rows: [
        { label: 'Too much looks like', from: 'up' },
        { label: 'Then this helps', from: 'calm' },
        { label: 'Shutting down looks like', from: 'down' },
        { label: 'Then this helps', from: 'wake' },
      ],
      next: { texts: ['Show it to someone you live or work with. Others often see the first sign before you do.'] },
    },
  },
  {
    id: 'coming-back-to-now',
    toolType: 'coming_back_to_now',
    why: 'Now and then the world goes flat, or you seem to be watching yourself from far away. It is frightening, and many people know it. When it happens, it is hard to think. So decide now what will help.',
    scene: 'Lena works in an office. Now and then the sounds around her go quiet, and it feels as if she were watching herself from outside.',
    careful: 'If this is new, or comes with fainting, a seizure, a head injury, weakness or confusion, see a doctor. If you are driving, pull over first.',
    basis: 'Grounding for dissociation',
    ask: [
      [many('signs', 'How does it begin?', ['Things look flat or unreal', 'Sounds get quiet', 'My body does not feel like mine', 'I stare', 'I lose time'], { eg: 'Sounds get quiet' })],
      [
        many('senses', 'What brings you back?', ['Something cold to hold', 'Mint or something sour', 'Pressing my feet into the floor', 'Standing up', 'Naming things out loud'], { eg: 'Mint or something sour' }),
        write('orient', 'Which three facts will you say?', { tip: 'Your name, where you are, what day it is.', eg: 'I am Lena. I am in the office. It is Tuesday.' }),
      ],
      [write('who', 'Who could help, and what should they do?', { optional: true, eg: 'Tom. Say my name, ask me what I can see, and do not grab me.' })],
    ],
    found: {
      title: 'The way back',
      rows: [
        { label: 'It starts with', from: 'signs' },
        { label: 'Do this first', from: 'senses' },
        { label: 'Say this out loud', from: 'orient' },
        { label: 'Who can help', from: 'who' },
      ],
      next: { texts: ['Put what you need in your pocket or bag today, and try it once while you are well. If this happens often, or lasts for hours, tell a doctor or a therapist. There is help for it.'] },
    },
  },
  {
    id: 'carrying-what-happened',
    toolType: 'carrying_what_happened',
    why: 'You did something, or could not stop something, that goes against what you believe in. Guilt like that shows that your values are still alive. Punishing yourself helps nobody. Looking at it honestly, and doing something, can.',
    scene: 'Maryam is a nurse. On a night with too few beds she had to send people home, and one of them died.',
    careful: `${STOP} If you think that you do not deserve to live, use Get help now.`,
    basis: 'Research on moral injury',
    ask: [
      [write('what', 'What weighs on you?', { hint: 'One sentence is enough.', eg: 'I had to send people home that night, and one of them died.' })],
      [
        write('then', 'What did you know, and what could you really choose?', { eg: 'We had two beds. I thought that she was stable. Nobody else was there to ask.' }),
        many('shared', 'What else played a part?', ['People in charge', 'Too little time or staff', 'Rules or orders', 'Other people', 'Chance'], { eg: 'Too little time or staff' }),
      ],
      [
        write('part', 'What is really yours?', { hint: 'Perhaps a part, and perhaps nothing.', eg: 'I did not call her family the next day.' }),
        write('step', 'What would you like to do with it now?', { tip: 'Put something right, tell somebody, or do good in the same place.', eg: 'Talk to the chaplain. Speak up about the staffing.' }),
      ],
    ],
    go: {
      title: 'What you can carry',
      rows: [
        { label: 'What also played a part', from: 'shared' },
        { label: 'What is yours', from: 'part' },
        { label: 'What you will do', from: 'step' },
        { label: 'Before you contact anyone', text: 'Ask yourself if it is good for them as well. If it could open a wound, talk it through with somebody first.' },
      ],
      askInDays: 10,
    },
    after: [[
      one('was', 'How is it now?', ['A bit lighter', 'The same', 'Heavier', 'I have not done it yet'], { eg: 'A bit lighter' }),
      write('noticed', 'What has changed, if anything?', { optional: true, eg: 'He did not tell me that it was all right. He said that he believed me.' }),
    ]],
    found: {
      title: 'What you can carry',
      rows: [
        { label: 'What is yours', from: 'part' },
        { label: 'What you did', from: 'step' },
        { label: 'How it is now', from: 'was' },
        { label: 'What has changed', from: 'noticed' },
      ],
      next: {
        by: 'was',
        texts: [
          'Go on in that direction. One good thing does not undo another, but it counts.',
          'Guilt like this seldom goes away through thinking. Tell someone who knows about it: a therapist, a chaplain, or people from the same line of work.',
          'Please do not stay alone with it. Talk to someone this week, and use Get help now if it gets dark.',
          'Choose the smallest part, for example only making the appointment.',
        ],
      },
    },
  },
];
