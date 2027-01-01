import { many, one, when, write, type RealExercise } from './types';

const ALONE = 'If you feel so alone that you think about ending your life, please use Get help now. Someone will answer.';

export const LONELINESS_EXERCISES: RealExercise[] = [
  {
    id: 'lonely-connection-map',
    toolType: 'lib_lonely_connection_map',
    why: 'When you feel lonely, it can seem as if there is nobody. Often there are people further out whom you have stopped counting. Start with one of them.',
    scene: 'Walter moved after his divorce, and some days he speaks to nobody. He thinks he has no one, so he writes down every face he knows.',
    careful: ALONE,
    basis: 'Research on close and distant ties',
    ask: [
      [write('near', 'Who would notice if you were ill for a week?', { hint: 'One name is enough. None is an answer too.', eg: 'My aunt. Maybe Deniz.' })],
      [
        write('far', 'Who do you like, but hardly ever see?', { eg: 'Marie from my old job. My cousin’s wife.' }),
        write('pass', 'Who do you see in passing?', { tip: 'The baker, a neighbour, someone at the bus stop. These people do us more good than we think.', eg: 'The man with the greyhound. The woman at the library desk.' }),
      ],
      [write('one', 'Which one would you like to know a little better, and what is the first step?', { eg: 'The man with the greyhound. Ask what she is called.' })],
    ],
    go: {
      title: 'One person closer',
      rows: [
        { label: 'Near you', from: 'near' },
        { label: 'Further out', from: 'far' },
        { label: 'Your first step', from: 'one' },
        { label: 'If it feels like nothing', text: 'Knowing each other’s names is where most friendships start.' },
      ],
      askInDays: 5,
    },
    after: [[
      one('did', 'Did you take the step?', ['Yes', 'Something else came of it', 'Not yet'], { eg: 'Yes' }),
      write('noticed', 'What happened?', { optional: true, eg: 'She is called Olive. He told me where he walks on Sundays.' }),
    ]],
    found: {
      title: 'One person closer',
      rows: [
        { label: 'Your step', from: 'one' },
        { label: 'Did you take it?', from: 'did' },
        { label: 'What happened', from: 'noticed' },
      ],
      next: {
        by: 'did',
        texts: [
          'Do the same again next week. It is the repeating that makes someone familiar.',
          'Follow that. People rarely turn up where we planned them.',
          'Make it so small that it takes ten seconds. A nod is a step.',
        ],
      },
    },
  },
  {
    id: 'lonely-thoughts',
    toolType: 'lib_lonely_thoughts',
    why: 'Loneliness makes you watch for signs that you are not wanted, and then you see them everywhere. Take one of those thoughts, and find out if it is true.',
    scene: 'Kai met an old friend, and they said they should do it again. Since then neither has written, and Kai thinks he is not wanted.',
    careful: ALONE,
    basis: 'Research on loneliness, and CBT',
    ask: [
      [write('thought', 'Which thought stops you from getting in touch?', { eg: 'They have their own friends. I would only be in the way.' })],
      [
        write('saw', 'What have you really seen or heard?', { tip: 'Not what you think they think.', eg: 'He said “We should do this again.” Then neither of us wrote.' }),
        write('else', 'What else could explain it?', { eg: 'He may think that I am the one who is busy.' }),
      ],
      [
        write('test', 'How could you find out?', { eg: 'Ask him if he wants to watch the match on Saturday.' }),
        when('when', 'When?'),
      ],
    ],
    go: {
      title: 'Find out',
      rows: [
        { label: 'The thought', from: 'thought' },
        { label: 'What else it could be', from: 'else' },
        { label: 'What you will do', from: 'test' },
        { label: 'If the answer is no', text: 'Then you know about one Saturday, and nothing about yourself.' },
      ],
      askAfter: 1440,
    },
    after: [[
      write('result', 'What did you find out?', { eg: 'He could not on Saturday, and asked about the week after.' }),
      one('fits', 'Does the thought still fit?', ['No', 'Partly', 'Yes', 'I have not tried it yet'], { eg: 'No' }),
    ]],
    found: {
      title: 'What you found out',
      rows: [
        { label: 'The thought', from: 'thought' },
        { label: 'What you found out', from: 'result' },
        { label: 'Does it still fit?', from: 'fits' },
      ],
      next: {
        by: 'fits',
        texts: [
          'Remember this one. The same thought will come back with the next person.',
          'Ask one more time, another way or on another day, before you decide.',
          'That hurts. It is about this one person. Put your energy into someone who answers, and tell somebody about it.',
          'Then the test was too big. A message with one question in it is enough.',
        ],
      },
    },
  },
  {
    id: 'lonely-new-friends',
    toolType: 'lib_lonely_new_friends',
    why: 'As a child you made friends because you saw the same faces every day. Adults need the same thing, and it takes more hours than most of us expect.',
    scene: 'Joanna moved to a new town in the summer. She knows her colleagues, but there is nobody she could ring on a Saturday.',
    basis: 'Research on how long friendship takes',
    ask: [
      [write('like', 'What do you like doing, or would like to try?', { eg: 'Singing. I have not done it since school.' })],
      [
        write('where', 'Where do people do that, every week?', { tip: 'The same people each time matters more than how many there are.', eg: 'The choir at the community centre, Tuesdays at seven.' }),
        write('open', 'What could you say to the person next to you?', { eg: 'Is this your first time too?' }),
      ],
      [one('times', 'How many times will you go before you decide?', ['Three times', 'Four times', 'Six times'], { eg: 'Four times' })],
    ],
    go: {
      title: 'Your place to be known',
      rows: [
        { label: 'Where you will go', from: 'where' },
        { label: 'How many times', from: 'times' },
        { label: 'Your first sentence', from: 'open' },
        { label: 'The first evening', text: 'It will probably be awkward. That tells you nothing about the fourth.' },
      ],
      askInDays: 10,
    },
    after: [[
      one('went', 'Have you been?', ['Yes, and I am going again', 'Yes, and it is not for me', 'Not yet'], { eg: 'Yes, and I am going again' }),
      write('noticed', 'Who did you notice there?', { optional: true, eg: 'A tall woman who also lost her place. We laughed.' }),
    ]],
    found: {
      title: 'Becoming a familiar face',
      rows: [
        { label: 'Where', from: 'where' },
        { label: 'Have you been?', from: 'went' },
        { label: 'Who you noticed', from: 'noticed' },
      ],
      next: {
        by: 'went',
        texts: [
          'Next time, stay ten minutes afterwards, or suggest a coffee before it starts. Friendship begins outside the class.',
          'Good to know. Take the same number of tries somewhere else.',
          'Write to them first and ask if new people can just come along. Then somebody is expecting you.',
        ],
      },
    },
  },
  {
    id: 'lonely-friendship-repair',
    toolType: 'lib_lonely_friendship_repair',
    why: 'You think too much time has passed, and they probably think the same. In studies, people were happier to hear from someone than the sender had expected.',
    scene: 'Milan shared a flat with Lucia for three years, and then they lost touch. He thinks of her often, and feels that it is too late to write.',
    careful: 'If this person hurt you or made you afraid, you do not owe them a message.',
    basis: 'Research on getting back in touch',
    ask: [
      [write('who', 'Who do you sometimes think of?', { eg: 'Lucia. We shared a flat for three years.' })],
      [
        write('why', 'What reminded you of them?', { eg: 'I burnt the rice again.' }),
        write('text', 'Write it in two or three lines.', { tip: 'No long apology for the silence. One line about it is plenty.', eg: 'I burnt the rice today and thought of you. It has been far too long. How are you?' }),
      ],
      [when('when', 'When will you send it?')],
    ],
    go: {
      title: 'Your message',
      rows: [
        { label: 'To', from: 'who' },
        { label: 'What you will write', from: 'text' },
        { label: 'If there is no answer', text: 'Wait two weeks. Messages get buried, and people have bad months.' },
      ],
      askAfter: 2880,
    },
    after: [[
      one('answer', 'What came back?', ['A warm answer', 'A short answer', 'Nothing yet', 'I have not sent it'], { eg: 'A warm answer' }),
      write('noticed', 'What would you like to do next?', { optional: true, eg: 'Ring her on Sunday. She has a little boy now.' }),
    ]],
    found: {
      title: 'Back in touch',
      rows: [
        { label: 'Who', from: 'who' },
        { label: 'What came back', from: 'answer' },
        { label: 'Next', from: 'noticed' },
      ],
      next: {
        by: 'answer',
        texts: [
          'Suggest a day before the conversation fades. “Sunday at four?” works better than “soon”.',
          'Short can mean busy. Send something else in a few weeks, with a question in it.',
          'You did your part. It may still come. In the meantime, write to one more person.',
          'Send only the first sentence. The rest can follow when they answer.',
        ],
      },
    },
  },
  {
    id: 'reach-out',
    toolType: 'reach_out',
    why: 'On a bad day “I am fine” is quick to write. If you say what you need in one sentence, the other person does not have to guess.',
    scene: 'Alex is having a bad week. They have typed “I am fine” to their brother twice, and deleted it both times.',
    careful: ALONE,
    basis: 'Research on asking for support',
    ask: [
      [write('who', 'Who feels safe enough today?', { eg: 'My brother Emil.' })],
      [
        one('need', 'What would help you?', ['Just to talk', 'That someone comes over', 'To do something together', 'That they know how I am', 'Help with something practical'], { own: true, eg: 'To do something together' }),
        write('text', 'Write it in one or two sentences.', { tip: 'Say what you need, and what you do not.', eg: 'I am having a rough week. Can we go for a walk tomorrow? You do not have to fix anything.' }),
      ],
      [write('second', 'Who could you ask if they cannot?', { optional: true, eg: 'Nora. Or the helpline, if it is late.' })],
    ],
    go: {
      title: 'Ready to send',
      rows: [
        { label: 'To', from: 'who' },
        { label: 'Your message', from: 'text' },
        { label: 'If they cannot', from: 'second' },
        { label: 'Before you delete it', text: 'Think of the last time a friend asked you for something. Were you annoyed, or glad?' },
      ],
      askInDays: 1,
    },
    after: [[
      one('did', 'Did you send it?', ['Yes, and they were there', 'Yes, but it did not help', 'No'], { eg: 'Yes, and they were there' }),
      write('noticed', 'What was it like to ask?', { optional: true, eg: 'Awful for a minute. Then he rang.' }),
    ]],
    found: {
      title: 'You asked',
      rows: [
        { label: 'Did you send it?', from: 'did' },
        { label: 'What it was like', from: 'noticed' },
        { label: 'Someone else you can ask', from: 'second' },
      ],
      next: {
        by: 'did',
        texts: [
          'Tell them what helped, so that they know for next time.',
          'That is disappointing. Ask the second person, and tell them the same thing. You are not asking for too much.',
          'It is hard to ask. Send only “Are you around later?”, and see what comes back. If today is a dark day, use Get help now.',
        ],
      },
    },
  },
  {
    id: 'rejection-check',
    toolType: 'rejection_check',
    why: 'A short answer can feel like a slap. The hurt is real, and it comes before you know what happened. Give yourself time to find out.',
    scene: 'Sina had to cancel dinner with a friend. The friend’s answer was one word, and Sina has been thinking about it all evening.',
    basis: 'Thought records, from CBT',
    ask: [
      [write('facts', 'What was said or done?', { hint: 'Only that, without what it means.', eg: 'She wrote “ok.” with a full stop.' })],
      [
        write('means', 'What did you take it to mean?', { eg: 'She is annoyed that I cancelled.' }),
        many('else', 'What else could it be?', ['Busy', 'Tired or stressed', 'About something else', 'That is how they write', 'I cannot know yet'], { eg: 'Busy, and that is how they write' }),
      ],
      [one('wait', 'What will you do until you know more?', ['Wait until tomorrow', 'Go for a walk', 'Tell a friend about it', 'Ask them, in a calm moment'], { own: true, eg: 'Wait until tomorrow' })],
    ],
    go: {
      title: 'Until you know more',
      rows: [
        { label: 'What happened', from: 'facts' },
        { label: 'What else it could be', from: 'else' },
        { label: 'What you will do', from: 'wait' },
        { label: 'If you ask', text: '“You sounded a bit short yesterday. Is everything all right between us?”' },
      ],
      askInDays: 1,
    },
    after: [[
      one('was', 'What was it, in the end?', ['Nothing to do with me', 'There was something between us', 'I still do not know'], { eg: 'Nothing to do with me' }),
      write('noticed', 'How do you see it now?', { optional: true, eg: 'She was in the car. I had lost a whole evening to one full stop.' }),
    ]],
    found: {
      title: 'What it was',
      rows: [
        { label: 'What you took it to mean', from: 'means' },
        { label: 'What it was', from: 'was' },
        { label: 'How you see it now', from: 'noticed' },
      ],
      next: {
        by: 'was',
        texts: [
          'Keep this one in mind for the next full stop.',
          'Good that you know. One honest conversation can sort out more than a week of guessing.',
          'You can live with not knowing for a while, or ask. Which of the two would let you sleep better?',
        ],
      },
    },
  },
  {
    id: 'rejection-reframe',
    toolType: 'rejection_reframe',
    why: 'This time it really was a no. A no hurts, and it tells you about one job, one person or one day. It does not tell you what you are worth.',
    scene: 'Gabriela is fifty-four, and has just been turned down after three interviews. She feels that it says everything about her.',
    careful: ALONE,
    basis: 'CBT, and acceptance and commitment therapy (ACT)',
    ask: [
      [write('no', 'What was the no?', { eg: 'I did not get the job, after three interviews.' })],
      [
        write('story', 'What are you telling yourself about it?', { eg: 'That I am too old, and nobody will ever want me.' }),
        write('true', 'What do you know for certain?', { eg: 'They took someone who had worked there before. I got to the last two.' }),
      ],
      [
        write('miss', 'What are you sad about losing?', { tip: 'You are allowed to be sad about it.', eg: 'The team. I had already pictured myself there.' }),
        write('next', 'What still matters to you, and what is one small step towards it?', { eg: 'Working with people again. Ask them what I could do better.' }),
      ],
    ],
    go: {
      title: 'After a no',
      rows: [
        { label: 'What you know', from: 'true' },
        { label: 'What you are sad about', from: 'miss' },
        { label: 'Your next step', from: 'next' },
        { label: 'For today', text: 'No big decisions, and no long messages. Eat something, and be with someone who likes you.' },
      ],
      askInDays: 4,
    },
    after: [[
      one('now', 'How is it now?', ['It stings less', 'It still hurts a lot', 'I took the next step'], { eg: 'I took the next step' }),
      write('noticed', 'What do you tell yourself about it now?', { optional: true, eg: 'I was close. That is not the same as nobody wants me.' }),
    ]],
    found: {
      title: 'After a no',
      rows: [
        { label: 'The no', from: 'no' },
        { label: 'How it is now', from: 'now' },
        { label: 'What you tell yourself', from: 'noticed' },
      ],
      next: {
        by: 'now',
        texts: [
          'Then it may be time for the small step. Take it this week.',
          'Give it more time, and more company. If it does not ease after a few weeks, talk to a therapist about it.',
          'Trying again after a no is the hardest part. Whatever comes of it, you have done that.',
        ],
      },
    },
  },
  {
    id: 'friend-left-out',
    toolType: 'lib_friend_left_out',
    why: 'You saw the photos, and nobody had told you. It hurts in the same way at fifteen and at fifty. Work out what happened, and what you want to do about it.',
    scene: 'Tess saw photos of a trip to the lake. Four of her friends had gone, and nobody had said a word to her.',
    careful: 'If people shut you out on purpose, again and again, it is bullying. Tell someone at school, at work or at home. It is not up to you to become more likeable.',
    basis: 'CBT, and assertive communication',
    ask: [
      [write('what', 'What happened?', { eg: 'Four of them went to the lake. I saw it on her page.' })],
      [
        one('often', 'How often does this happen with them?', ['This was the first time', 'Now and then', 'All the time'], { eg: 'Now and then' }),
        write('want', 'What would you have liked?', { eg: 'To be asked, even if I could not have come.' }),
      ],
      [write('do', 'What would you like to do now?', { hint: 'Say something, invite someone yourself, or spend your time with other people.', eg: 'Tell Mina that I would have liked to come. Ask her to the cinema.' })],
    ],
    go: {
      title: 'What you will do',
      rows: [
        { label: 'What you would have liked', from: 'want' },
        { label: 'Your step', from: 'do' },
        { label: 'One way to say it', text: '“I saw that you went to the lake. I would have liked to come. Will you tell me next time?”' },
      ],
      askInDays: 5,
    },
    after: [[
      one('was', 'How did they take it?', ['Well', 'They brushed it off', 'I did something else instead', 'I have not done it yet'], { eg: 'Well' }),
      write('noticed', 'What do you think about these friends now?', { optional: true, eg: 'Mina thought I hated swimming. She was really sorry.' }),
    ]],
    found: {
      title: 'What you found out',
      rows: [
        { label: 'What you did', from: 'do' },
        { label: 'How they took it', from: 'was' },
        { label: 'What you think now', from: 'noticed' },
      ],
      next: {
        by: 'was',
        texts: [
          'Now you invite them to something. It shows them that you meant it.',
          'That tells you something about them. Spend a bit more time with whoever does ask how you are.',
          'That can be the best answer of all. Who was good to be with?',
          'Choose the one person in the group you trust most, and tell only them.',
        ],
      },
    },
  },
  {
    id: 'friend-one-sided',
    toolType: 'lib_friend_one_sided',
    why: 'You always write first, and you always listen. Before you get bitter, say what you would like, and see what your friend does with it.',
    scene: 'Camille always rings first and plans every meeting with her oldest friend. This year her friend forgot her birthday.',
    careful: 'If your friend is ill, grieving or in trouble, it may be uneven for a while. That is different from a friendship that has always been like this.',
    basis: 'Assertive communication',
    ask: [
      [write('give', 'What do you give, and what do you get back?', { eg: 'I ring, I plan, I remember her mum’s operation. She forgot my birthday.' })],
      [
        write('good', 'What do you still like about this friendship?', { eg: 'Nobody makes me laugh like she does.' }),
        write('ask', 'What is one thing you would like to be different?', { tip: 'Something they can do, and not something they should be.', eg: 'That she suggests the next date.' }),
      ],
      [write('say', 'How will you say it?', { eg: 'I love seeing you, and it is always me who plans it. Will you choose the next one?' })],
    ],
    go: {
      title: 'Say it once, clearly',
      rows: [
        { label: 'What you like', from: 'good' },
        { label: 'What you will say', from: 'say' },
        { label: 'After that', text: 'Leave it with them for a few weeks. Do not remind them, and do not punish them either.' },
      ],
      askInDays: 21,
    },
    after: [[
      one('did', 'What did your friend do with it?', ['They made an effort', 'They tried a little', 'Nothing changed', 'I have not said it yet'], { eg: 'They tried a little' }),
      write('noticed', 'How do you feel about it now?', { optional: true, eg: 'She chose the place, and was an hour late. But she chose it.' }),
    ]],
    found: {
      title: 'You and your friend',
      rows: [
        { label: 'What you asked for', from: 'ask' },
        { label: 'What they did', from: 'did' },
        { label: 'How you feel now', from: 'noticed' },
      ],
      next: {
        by: 'did',
        texts: [
          'Tell them that you noticed. It is easy to forget that part.',
          'It is a start. Decide what is enough for you, and give about as much as you get.',
          'Then give a little less, without a big scene. You can like someone and still stop carrying them.',
          'Say it when you are both in a good mood, and not on a day when you are hurt.',
        ],
      },
    },
  },
  {
    id: 'culture-homesick',
    toolType: 'lib_culture_homesick',
    why: 'Often it is not a whole country that you miss, but a smell, a joke, and being someone who does not have to explain. When you know what it is, you can often find a bit of it here.',
    scene: 'Samir moved to a new country last year. He has a job and a flat, and in the evenings he misses something that he cannot name.',
    careful: 'If you had to flee, or cannot go back, this can be much more than homesickness. A therapist who knows about that can help you.',
    basis: 'Research on homesickness',
    ask: [
      [write('miss', 'What do you miss, exactly?', { tip: 'The smaller, the better.', eg: 'The noise in the street at ten in the evening. My grandmother’s kitchen.' })],
      [
        write('bring', 'What bit of it could you have here?', { eg: 'Cook her soup on Fridays, with the window open and the radio on.' }),
        write('here', 'What is beginning to be yours here?', { hint: 'A bench, a shop, a person.', eg: 'The tea place. He knows my order.' }),
      ],
      [write('who', 'Who could you share it with?', { eg: 'My neighbour. She misses her mother’s bread.' })],
    ],
    go: {
      title: 'A bit of home, here',
      rows: [
        { label: 'From home', from: 'bring' },
        { label: 'From here', from: 'here' },
        { label: 'With whom', from: 'who' },
        { label: 'Calling home', text: 'Pick two or three fixed times in the week. Then you are really there when you ring, and really here when you do not.' },
      ],
      askInDays: 7,
    },
    after: [[
      one('was', 'How was it?', ['It did me good', 'It made me miss it more', 'I have not done it yet'], { eg: 'It did me good' }),
      write('noticed', 'What was it like?', { optional: true, eg: 'She brought bread. We hardly speak the same language. We ate for two hours.' }),
    ]],
    found: {
      title: 'Two places',
      rows: [
        { label: 'From home', from: 'bring' },
        { label: 'How it was', from: 'was' },
        { label: 'What it was like', from: 'noticed' },
      ],
      next: {
        by: 'was',
        texts: [
          'Do it on the same day every week. It can become a new custom.',
          'That happens. This week, do more of what is here, and be outside every day. Both can have their turn.',
          'Start with one song or one dish. It does not have to be done properly.',
        ],
      },
    },
  },
];
