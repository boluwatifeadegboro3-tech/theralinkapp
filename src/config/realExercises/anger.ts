import { HOW_IT_WENT, many, one, when, write, type RealExercise } from './types';

const SOMEONE_AFRAID = 'If someone is afraid of you, or you have hurt someone or broken things, please do not work on this alone. Ask a doctor or a service for people who want to stop harming others.';
const YOU_AFRAID = 'If you are afraid of this person, do not use this with them. Get help from someone safe instead.';

export const ANGER_EXERCISES: RealExercise[] = [
  {
    id: 'anger-early-signs',
    toolType: 'lib_anger_early_signs',
    why: 'Anger can feel as if it comes from nowhere. Usually there are signs first, and at that point you still have a choice. This helps you find yours.',
    scene: 'Nina goes quiet, and then she shouts. Last Sunday it was about a messy kitchen, and she wishes she had noticed sooner.',
    careful: SOMEONE_AFRAID,
    basis: 'Cognitive behavioural therapy (CBT) for anger',
    ask: [
      [write('last', 'When did you last get angrier than you wanted to?', { hint: 'One time is enough.', eg: 'Sunday night, when the kitchen was a mess again.' })],
      [many('body', 'What did your body do first?', ['Hot face', 'Tight jaw', 'Clenched hands', 'Fast heart', 'Louder voice', 'I went very quiet'], { eg: 'Tight jaw, and I went very quiet' })],
      [
        write('thought', 'What went through your mind?', { tip: 'The exact words, even if they were unfair.', eg: 'Nobody in this house cares.' }),
        many('before', 'What was already making it harder?', ['Tired', 'Hungry', 'Rushed', 'Worried', 'In pain', 'I had been drinking'], { optional: true, eg: 'Tired and hungry' }),
      ],
      [one('stop', 'What will you do at the first sign?', ['Put down what I am holding', 'Sit down', 'Say “give me a minute”', 'Go to another room', 'Breathe out slowly, five times'], { own: true, hint: 'Choose something you can do in five seconds.', eg: 'Say “give me a minute”' })],
    ],
    go: {
      title: 'Catch it early',
      rows: [
        { label: 'Your first sign', from: 'body' },
        { label: 'What you will do', from: 'stop' },
        { label: 'If you notice late', text: 'Do it anyway. Stopping halfway is still stopping.' },
      ],
      askInDays: 4,
    },
    after: [[
      one('caught', 'Did you catch it?', ['Yes, early', 'Yes, but late', 'I only noticed afterwards', 'I did not get angry'], { eg: 'Yes, but late' }),
      write('noticed', 'What did you notice?', { optional: true, eg: 'My jaw goes about a minute before I shout.' }),
    ]],
    found: {
      title: 'Your early signs',
      rows: [
        { label: 'What your body does first', from: 'body' },
        { label: 'What makes it harder', from: 'before' },
        { label: 'What you noticed', from: 'noticed' },
      ],
      next: {
        by: 'caught',
        texts: [
          'You had a choice, and you took it. Keep the same first move until it comes by itself.',
          'Late is much better than not at all. Next time, look for the sign that came just before this one.',
          'Noticing afterwards is how it starts. Tell someone close to you what your first sign is, and ask them to say one agreed word when they see it.',
          'Then keep the plan as it is. You will have it when you need it.',
        ],
      },
    },
  },
  {
    id: 'anger-time-out',
    toolType: 'lib_anger_time_out',
    why: 'A break works when both of you know what it means. You say you are going, you calm down, and you come back when you said you would. Without that last part, it feels like being left.',
    scene: 'Paul and his partner argue most evenings, and he gets louder than he wants to. He plans how to leave the room without just walking out.',
    careful: `${SOMEONE_AFRAID} ${YOU_AFRAID}`,
    basis: 'Time-out, from CBT for anger, and research on what calms anger down',
    ask: [
      [write('words', 'What will you say when you need a break?', { tip: 'Say that you are coming back, and when.', eg: 'I am too angry to talk well. I am going for a walk and I will be back at eight.' })],
      [
        write('where', 'Where will you go?', { hint: 'Do not drive while you are angry.', eg: 'Round the block, or the back step if it rains.' }),
        one('calm', 'What will you do there?', ['Walk slowly', 'Breathe out slowly', 'Listen to calm music', 'Run cold water over my hands', 'Do a small job with my hands'], { own: true, hint: 'Going over the argument, or hitting something, keeps anger going.', eg: 'Walk slowly' }),
      ],
      [
        write('back', 'What will you say when you come back?', { eg: 'I am calmer now. Can we start again? What did you want me to understand?' }),
        when('when', 'When will you tell the other person about this plan?', { hint: 'Choose a calm time, not during an argument.' }),
      ],
    ],
    go: {
      title: 'Your time-out plan',
      rows: [
        { label: 'You say', from: 'words' },
        { label: 'You go', from: 'where' },
        { label: 'While you are there', from: 'calm' },
        { label: 'When you come back', from: 'back' },
      ],
      askAfter: 60,
    },
    after: [[
      one('told', 'How did it go when you told them?', ['They liked the idea', 'They were not sure', 'It turned into an argument', "I didn't get to it"], { eg: 'They were not sure' }),
      write('noticed', 'What did they say?', { optional: true, eg: 'She worried I would just walk out. I said I would always give a time.' }),
    ]],
    found: {
      title: 'Your time-out',
      rows: [
        { label: 'What you will say', from: 'words' },
        { label: 'How it went', from: 'told' },
        { label: 'What they said', from: 'noticed' },
      ],
      next: {
        by: 'told',
        texts: [
          'Use it the next time things get heated, even if it feels early. Then come back when you said you would.',
          'Trust comes from the coming back. Keep the first few breaks short, and be on time.',
          'Leave it for a day. Then say only this: “I want us to argue less, and this is one thing I can do.”',
          'Pick an ordinary moment, such as washing up together. It takes about a minute to say.',
        ],
      },
    },
  },
  {
    id: 'anger-hot-thoughts',
    toolType: 'lib_anger_hot_thoughts',
    why: 'When you are angry, your mind decides quickly why someone did what they did. Sometimes it is right. This gives you a moment to check before you act on it.',
    scene: 'Kemi has sent her brother three messages, and he has not answered. She is about to send a fourth, and it will not be a kind one.',
    careful: 'If someone keeps treating you badly, the thought may be true. Then this is not about seeing it more kindly. It is about being safe and getting support.',
    basis: 'Cognitive behavioural therapy (CBT) for anger',
    ask: [
      [
        write('happened', 'What happened?', { tip: 'Only what a camera would have seen.', eg: 'My brother did not answer three messages.' }),
        write('hot', 'What did your mind say about it?', { eg: 'He is ignoring me on purpose. He always does this.' }),
      ],
      [
        write('fits', 'What makes you think so?', { eg: 'He has done it before, at Christmas.' }),
        write('not', 'What does not quite fit?', { hint: 'What would someone who was not involved say?', eg: 'He rang me on my birthday. He has just started nights.' }),
      ],
      [
        write('fair', 'What is a fairer way to say it?', { tip: 'Fair, not nice. You are still allowed to be annoyed.', eg: 'I do not know why he has not answered. I am hurt, and I would like to know.' }),
        write('do', 'What will you do now?', { eg: 'Ring him on Saturday, instead of sending a fourth message.' }),
      ],
      [when('when', 'When will you do it?', { hint: 'Leave it until you are calm.' })],
    ],
    go: {
      title: 'Before you act on it',
      rows: [
        { label: 'What you know so far', from: 'fair' },
        { label: 'What you will do', from: 'do' },
        { label: 'If the hot thought comes back', text: 'Say “that is one explanation”, and leave the rest until you have asked.' },
      ],
      askAfter: 60,
    },
    after: [[
      one('true', 'What did you find out?', ['It was something else', 'I was partly right', 'I was right', 'I still do not know'], { eg: 'It was something else' }),
      write('noticed', 'What will you remember from this?', { optional: true, eg: 'He was asleep. I had been angry for two days.' }),
    ]],
    found: {
      title: 'What you found out',
      rows: [
        { label: 'What your mind said', from: 'hot' },
        { label: 'What you found out', from: 'true' },
        { label: 'What you will remember', from: 'noticed' },
      ],
      next: {
        by: 'true',
        texts: [
          'Keep this one for next time. It shows how sure anger can sound when it is only guessing.',
          'Then there are two things to do: let go of the part that was a guess, and talk about the part that was true.',
          'Then your anger was telling you something. Plan how to say it with “Say it without exploding”.',
          'You can ask, or you can decide that you do not need to know. Both are better than guessing all week.',
        ],
      },
    },
  },
  {
    id: 'anger-say-it-calmly',
    toolType: 'lib_anger_say_it_calmly',
    why: 'Anger often has something fair in it. When it comes out as shouting, people hear the shouting. This helps you say the fair part so that it can be heard.',
    scene: 'Laura got a new job. Her husband told his parents before she could, and she has been short with him ever since.',
    careful: YOU_AFRAID,
    basis: 'Assertiveness training',
    ask: [
      [
        write('happened', 'What happened?', { hint: 'One time, without “always” or “never”.', eg: 'On Friday you told your parents about my job before I had.' }),
        many('felt', 'How did it leave you feeling?', ['Hurt', 'Ignored', 'Disrespected', 'Worried', 'Taken for granted', 'Embarrassed'], { eg: 'Embarrassed' }),
      ],
      [write('ask', 'What are you asking for?', { tip: 'One thing they could say yes or no to.', eg: 'Please let me tell people my own news.' })],
      [
        write('say', 'Put it together, in your own words.', { tip: 'Three sentences is plenty. Read it out loud once.', eg: 'On Friday you told your parents about my job. I felt embarrassed, because I wanted to tell them. Next time, please let me do it.' }),
        when('when', 'When will you say it?', { hint: 'Not while either of you is tired, hungry or drinking.' }),
      ],
    ],
    go: {
      title: 'Say it once, calmly',
      rows: [
        { label: 'What you will say', from: 'say' },
        { label: 'Then', text: 'Stop talking, and let them answer.' },
        { label: 'If it gets heated', text: 'Say “I want to finish this, but not like this”, and agree a time.' },
      ],
      askAfter: 60,
    },
    after: [[
      one('how', 'How did it go?', HOW_IT_WENT, { eg: 'Easier than I expected' }),
      write('noticed', 'What did they say?', { optional: true, eg: 'He had not thought about it. He said sorry.' }),
    ]],
    found: {
      title: 'What happened',
      rows: [
        { label: 'What you asked for', from: 'ask' },
        { label: 'How it went', from: 'how' },
        { label: 'What they said', from: 'noticed' },
      ],
      next: {
        by: 'how',
        texts: [
          'Remember this the next time you are tempted to leave it until you explode.',
          'You said it without shouting. Give them a few days, and notice what changes.',
          'You can only choose how you say it, not how they take it. If they hurt or threatened you, talk to someone safe before you try again.',
          'Choose another time. If you keep putting it off, write it in a message, and read it again before you send it.',
        ],
      },
    },
  },
  {
    id: 'anger-after-outburst',
    toolType: 'lib_anger_after_outburst',
    why: 'After you lose your temper, it is easy to hide or to explain. What helps most is saying what you did, without excuses, and then putting something right.',
    scene: 'Adam came home tired, and shouted at his seven-year-old son, Leo. Leo went to bed without his story.',
    careful: SOMEONE_AFRAID,
    basis: 'Research on what makes an apology work',
    ask: [
      [
        write('did', 'What did you do or say?', { tip: 'Say it plainly. Leave out “because”.', eg: 'I shouted at Leo and slammed the door.' }),
        write('them', 'What might it have been like for them?', { eg: 'He is seven. It must have been frightening.' }),
      ],
      [
        write('sorry', 'What will you say?', { hint: 'No “but”, and do not ask to be forgiven.', eg: 'I shouted at you and I slammed the door. That was wrong, and it was not your fault. I am sorry.' }),
        write('repair', 'What can you put right?', { eg: 'Read the story we missed.' }),
      ],
      [
        write('change', 'What will you do differently next time?', { tip: 'One thing they would be able to see.', eg: 'Sit in the car for five minutes before I come in.' }),
        when('when', 'When will you talk to them?', { hint: 'Give them longer if they need it.' }),
      ],
    ],
    go: {
      title: 'Putting it right',
      rows: [
        { label: 'What you will say', from: 'sorry' },
        { label: 'What you can put right', from: 'repair' },
        { label: 'What will be different', from: 'change' },
        { label: 'If they are still upset', text: 'They are allowed to be. Say “I understand”, and give them time.' },
      ],
      askAfter: 60,
    },
    after: [[
      one('how', 'How did it go?', ['They seemed to accept it', 'They needed more time', 'It was hard to say', "I didn't get to it"], { eg: 'They needed more time' }),
      write('noticed', 'What did you notice?', { optional: true, eg: 'I wanted to explain myself, and I managed not to.' }),
    ]],
    found: {
      title: 'What you did next',
      rows: [
        { label: 'How it went', from: 'how' },
        { label: 'What will be different', from: 'change' },
        { label: 'What you noticed', from: 'noticed' },
      ],
      next: {
        by: 'how',
        texts: [
          'Now keep the change you promised. That is the part they will remember.',
          'Do not push for an answer. Keep the change you promised, and let them come to you.',
          'It is hard, and you did it. You can go back later and add what you left out.',
          'It does not have to be perfect. “I am sorry I shouted” is enough to begin with.',
        ],
      },
    },
  },
  {
    id: 'under-the-anger',
    toolType: 'under_the_anger',
    why: 'Anger is often the feeling we can see. Underneath there may be hurt, fear or tiredness, and that part usually tells you what you need.',
    scene: 'Rosa shouts at her husband when he comes home late. This time she asks herself what else she feels, apart from angry.',
    careful: 'Sometimes there is nothing hidden. If someone has treated you unfairly, anger may be exactly the right feeling.',
    basis: 'Emotion-focused therapy',
    ask: [
      [write('trigger', 'What made you angry?', { eg: 'He came home late again and did not ring.' })],
      [many('under', 'What else was there?', ['Hurt', 'Scared', 'Embarrassed', 'Ignored', 'Let down', 'Worn out', 'Jealous', 'Only anger'], { hint: 'Imagine the anger turned down for a moment. What is still there?', eg: 'Scared, and let down' })],
      [
        write('need', 'What did you need?', { eg: 'To know that he was safe. To feel that I matter.' }),
        write('next', 'How could you look after that, or ask for it?', { tip: 'Small, and something you can do this week.', eg: 'Tell him that I get frightened when he is late, and ask for a message.' }),
      ],
    ],
    go: {
      title: 'What you needed',
      rows: [
        { label: 'Under the anger', from: 'under' },
        { label: 'What you needed', from: 'need' },
        { label: 'One thing to try', from: 'next' },
      ],
      askInDays: 3,
    },
    after: [[
      one('tried', 'Did you try it?', ['Yes, and it helped', 'Yes, but it changed little', 'Not yet', 'It no longer matters'], { eg: 'Yes, and it helped' }),
      write('noticed', 'What did you notice?', { optional: true, eg: 'He listened when I said scared. He never listens when I shout.' }),
    ]],
    found: {
      title: 'Under the anger',
      rows: [
        { label: 'What was there', from: 'under' },
        { label: 'What you needed', from: 'need' },
        { label: 'What you noticed', from: 'noticed' },
      ],
      next: {
        by: 'tried',
        texts: [
          'Next time you are angry, ask yourself early what else is there. It gets quicker.',
          'The need is still real, even if this did not meet it. Think of another way, or another person, who could.',
          'Make it smaller. You could begin by telling someone you trust what was under the anger.',
          'Good. If the same anger comes back, look at what you wrote and see if it is the same need.',
        ],
      },
    },
  },
];
