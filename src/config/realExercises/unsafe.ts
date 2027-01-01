import { many, one, write, type RealExercise } from './types';

const PRIVATE = 'Nothing that you write here is saved, and we will not remind you. If somebody may be watching your phone, use a different one, at a friend’s, at work or at the doctor’s. If you are in danger now, call emergency services.';

/**
 * Feeling unsafe at home. Listed in src/lib/privateExercises.ts: never saved,
 * so none of these may have `go`, `after` or a time.
 */
export const UNSAFE_EXERCISES: RealExercise[] = [
  {
    id: 'unsafe-signs',
    toolType: 'lib_unsafe_signs',
    why: 'It rarely begins with a blow. It begins with a question about where you have been. If you put the small things next to one another, you can see more clearly what they are together.',
    scene: 'Katja has been with her husband for six years. He has never hit her, and she has still begun to be careful about what she says.',
    careful: PRIVATE,
    basis: 'Signs of coercive control used by domestic abuse services',
    ask: [
      [many('signs', 'What happens at home?', ['Checks my phone', 'Decides about the money', 'Does not want me to see others', 'Puts me down', 'Threatens me, the children or a pet', 'Threatens to harm himself or herself', 'Pressures me into sex', 'Has hurt me'], { eg: 'Checks my phone' })],
      [
        one('feel', 'How do you feel when you hear the key in the door?', ['Glad', 'Tense', 'Afraid', 'It depends on the day'], { eg: 'It depends on the day' }),
        write('small', 'What do you no longer do, so that it stays quiet?', { optional: true, eg: 'Ring my sister. Wear the red one.' }),
      ],
    ],
    found: {
      title: 'What you see',
      rows: [
        { label: 'What happens', from: 'signs' },
        { label: 'When the key turns', from: 'feel' },
        { label: 'What you no longer do', from: 'small' },
      ],
      next: {
        by: 'feel',
        texts: [
          'Good, if it is so. If one of these things does happen all the same, you may still talk to somebody about it. A helpline does not decide anything for you.',
          'Your body is telling you something. You do not have to decide anything today. A domestic abuse helpline will listen, even if you are not sure what to call it.',
          'Nobody should be afraid at home. It is not your fault. Get in touch with a domestic abuse helpline from a safe phone. Before you say that you are leaving, make a plan with them.',
          'Living by somebody’s mood is exhausting, and it is a sign to take seriously. A domestic abuse helpline knows this well. You may just ask.',
        ],
      },
    },
  },
  {
    id: 'unsafe-safety-plan',
    toolType: 'lib_unsafe_safety_plan',
    why: 'When it gets dangerous, there is no time to think. So think it through once now, in your head. You do not have to leave. It is good to know how you could.',
    scene: 'Sabine lives with a man who has frightened her several times. She is not ready to leave, but she wants to know what she would do.',
    careful: PRIVATE,
    basis: 'Safety planning used by domestic abuse services',
    ask: [
      [write('sign', 'How do you notice that it is getting dangerous?', { eg: 'When he goes quiet, and washes his hands.' })],
      [
        write('room', 'Where at home is it safer?', { hint: 'A way out, and nothing that can be used as a weapon. Not the kitchen.', eg: 'The hall. The door does not lock.' }),
        write('go', 'Where could you go, at night as well?', { eg: 'To number 14. She is always awake.' }),
      ],
      [
        write('word', 'Which word tells somebody to call for help?', { eg: 'I will text my sister, “Do you still have the blue bowl?”' }),
        many('take', 'What would you need, if there is time?', ['Papers', 'Medicine', 'Bank card and cash', 'Keys', 'Phone and charger', 'The children’s things'], { eg: 'Medicine' }),
      ],
    ],
    found: {
      title: 'To remember',
      rows: [
        { label: 'It is getting dangerous', from: 'sign' },
        { label: 'Safer at home', from: 'room' },
        { label: 'You could go to', from: 'go' },
        { label: 'The word', from: 'word' },
        { label: 'If there is time', from: 'take' },
      ],
      next: { texts: ['Read it through twice. It will be gone when you leave this page. Things can be replaced, you cannot. The time around leaving can be the most dangerous, so go through the plan with a domestic abuse service first.'] },
    },
  },
  {
    id: 'unsafe-one-person',
    toolType: 'lib_unsafe_one_person',
    why: 'Somebody who knows about it can ring, remember and open a door. It only takes one. And you decide what they do, and what they do not do.',
    scene: 'Nobody knows what Elena’s life at home is like. At work there is someone she trusts, M., and she thinks about telling her.',
    careful: PRIVATE,
    basis: 'Safety planning used by domestic abuse services',
    ask: [
      [write('who', 'Who would not tell anybody, and would not confront them?', { hint: 'Initials are enough. A doctor, midwife or helpline counts too.', eg: 'M. from work.' })],
      [
        one('how', 'What is the safest way to reach them?', ['In person', 'From work', 'From somebody else’s phone', 'At the doctor’s', 'Through a helpline'], { eg: 'From work' }),
        write('say', 'What will you say first?', { eg: 'Things at home are not all right. Please do not say anything to him.' }),
      ],
      [write('need', 'What should they do, and what not?', { eg: 'Keep a bag for me. Not ring me at home.' })],
    ],
    found: {
      title: 'One person',
      rows: [
        { label: 'Who', from: 'who' },
        { label: 'How', from: 'how' },
        { label: 'You will say', from: 'say' },
        { label: 'What they should do', from: 'need' },
      ],
      next: { texts: ['Read it through once more. It will be gone when you leave this page. If the first person reacts badly, that says nothing about you. Try the next one, or a helpline.'] },
    },
  },
];
