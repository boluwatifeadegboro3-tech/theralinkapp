import { GuidedWorksheet } from './GuidedWorksheet';

/*
 * Eight more written exercises, each one question at a time on the shared
 * GuidedWorksheet, so they save to Saved work like every other exercise.
 * Each follows a well-known approach (named in the summary's source note in
 * the comment) and stays practical: it ends with something to do.
 */

/** Self-compassion break (Neff): notice, common humanity, kindness. */
export function KindToYourself() {
  return (
    <GuidedWorksheet
      config={{
        toolType: 'kind_to_yourself',
        title: 'Be kind to yourself',
        summary: 'Talk to yourself the way you would talk to a friend having a hard time.',
        howTo: [
          'Name what is hard right now, in a few words.',
          'Remember that struggling is part of being human, not proof something is wrong with you.',
          'Write what you would say to a friend in the same spot.',
          'Choose one kind thing to do for yourself today.',
        ],
        fields: [
          { id: 'hard', label: 'What is hard right now?', hint: 'For example: I messed up at work and I keep replaying it.' },
          { id: 'common', label: 'Who else might feel this way?', options: ['Anyone who cares about doing well', 'Most people at some point', 'Other people in my situation'] },
          { id: 'friend', label: 'What would you say to a friend feeling this?', hint: 'Write it the way you would say it out loud.' },
          { id: 'act', label: 'One kind thing you will do for yourself today', options: ['Take a proper break', 'Eat something nourishing', 'Go to bed a bit earlier', 'Tell someone how I feel'] },
        ],
        saveLabel: 'Save my kind words',
      }}
    />
  );
}

/** Behavioural experiment (CBT): test a feared prediction instead of arguing with it. */
export function TestAWorry() {
  return (
    <GuidedWorksheet
      config={{
        toolType: 'test_a_worry',
        title: 'Test a worry',
        summary: 'Turn a worry into a small test, then see what really happens.',
        howTo: [
          'Write the worry as a prediction: what do you expect will happen?',
          'Rate how sure you are.',
          'Plan a small, safe way to test it.',
          'Afterwards, write what actually happened and what you learned.',
        ],
        fields: [
          { id: 'prediction', label: 'What do you expect will happen?', hint: 'For example: If I speak up in the meeting, people will think I am stupid.' },
          { id: 'sure', label: 'How sure are you?', options: ['A little', 'Quite sure', 'Very sure', 'Completely sure'] },
          { id: 'test', label: 'How could you test it, safely and in a small way?', hint: 'For example: ask one question in Thursday\'s meeting.' },
          { id: 'when', label: 'When will you try it?', options: ['Today', 'This week', 'Next time it comes up'] },
          { id: 'result', label: 'What actually happened? (fill in afterwards)', hint: 'You can save now and add this later.' },
        ],
        saveLabel: 'Save my test',
      }}
    />
  );
}

/** Structured problem-solving (CBT): define, options, pros and cons, first step. */
export function SolveOneProblem() {
  return (
    <GuidedWorksheet
      config={{
        toolType: 'solve_one_problem',
        title: 'Solve one problem',
        summary: 'Break one real problem into options and a first step you can take today.',
        howTo: [
          'Write the problem in one specific sentence.',
          'List every option, even unlikely ones, without judging them.',
          'Pick the option that seems most workable.',
          'Write the very first step and when you will do it.',
        ],
        fields: [
          { id: 'problem', label: 'What is the problem, in one sentence?', hint: 'Specific helps: "I am behind on rent this month" rather than "money".' },
          { id: 'options', label: 'What are all the options you can think of?', hint: 'List at least three. Silly ones count.' },
          { id: 'pick', label: 'Which option seems most workable, and why?' },
          { id: 'step', label: 'What is the very first step?', hint: 'Small enough to do in under 15 minutes.' },
          { id: 'when', label: 'When will you do it?', options: ['Right now', 'Later today', 'Tomorrow morning'] },
        ],
        saveLabel: 'Save my plan',
      }}
    />
  );
}

/** Anger iceberg (Gottman Institute): the feelings under the anger. */
export function UnderTheAnger() {
  return (
    <GuidedWorksheet
      config={{
        toolType: 'under_the_anger',
        title: 'What is under the anger',
        summary: 'Anger often sits on top of quieter feelings. Find them, then decide what to do.',
        howTo: [
          'Write what set the anger off.',
          'Look for the feelings underneath it.',
          'Name what you needed in that moment.',
          'Choose one calm way to ask for it or look after it.',
        ],
        fields: [
          { id: 'trigger', label: 'What set the anger off?' },
          { id: 'under', label: 'What else might be underneath it?', options: ['Hurt', 'Embarrassed', 'Ignored', 'Scared', 'Let down', 'Tired', 'Disrespected'] },
          { id: 'need', label: 'What did you need in that moment?', hint: 'For example: to be listened to, some help, a bit of space.' },
          { id: 'next', label: 'One calm thing you could do about it', hint: 'For example: wait an hour, then say "I felt ignored when…".' },
        ],
        saveLabel: 'Save',
      }}
    />
  );
}

/** Unsent letter (grief and loss work): say what was left unsaid. */
export function LetterToSomeoneYouMiss() {
  return (
    <GuidedWorksheet
      config={{
        toolType: 'letter_someone_you_miss',
        title: 'Letter to someone you miss',
        summary: 'Write to a person you have lost or are apart from. It is never sent.',
        howTo: [
          'Choose who you are writing to.',
          'Tell them what you miss.',
          'Say anything that was left unsaid.',
          'End with what you want to carry with you.',
        ],
        fields: [
          { id: 'who', label: 'Who are you writing to?', hint: 'A person who died, someone you are no longer close to, or someone far away.' },
          { id: 'miss', label: 'What do you miss about them?' },
          { id: 'unsaid', label: 'What would you like them to know?' },
          { id: 'carry', label: 'What do you want to carry with you from them?' },
        ],
        saveLabel: 'Keep my letter',
      }}
    />
  );
}

/** Social comparison check: from their highlight reel back to your own path. */
export function ComparisonCheck() {
  return (
    <GuidedWorksheet
      config={{
        toolType: 'comparison_check',
        title: 'Comparison check',
        summary: 'When someone else seems ahead, step back and look at the whole picture.',
        howTo: [
          'Name who you are comparing yourself with, and what about.',
          'Notice what you cannot see of their life.',
          'Look at how far you have come yourself.',
          'Choose one thing that matters to you this week.',
        ],
        fields: [
          { id: 'who', label: 'Who or what are you comparing yourself with?', hint: 'For example: a friend\'s new job I saw online.' },
          { id: 'unseen', label: 'What might you not be seeing?', options: ['Their struggles', 'How long it took', 'Help they had', 'What they gave up'] },
          { id: 'mine', label: 'Something you have done or got through in the last year' },
          { id: 'focus', label: 'One thing that matters to you this week', hint: 'Your own aim, not theirs.' },
        ],
        saveLabel: 'Save',
      }}
    />
  );
}

/** DEAR MAN (DBT interpersonal effectiveness): build a clear, kind request. */
export function AskForWhatYouNeed() {
  return (
    <GuidedWorksheet
      config={{
        toolType: 'ask_for_what_you_need',
        title: 'Ask for what you need',
        summary: 'Build a short, clear message to ask for something or say no.',
        howTo: [
          'Describe the situation in plain facts.',
          'Say how you feel about it.',
          'Ask clearly for one thing.',
          'Say why it helps, and stay open to a middle ground.',
        ],
        fields: [
          { id: 'facts', label: 'What is happening, in plain facts?', hint: 'For example: Plans have changed at the last minute three times this month.' },
          { id: 'feel', label: 'How do you feel about it?', options: ['Stressed', 'Hurt', 'Frustrated', 'Worried', 'Left out'] },
          { id: 'ask', label: 'What exactly are you asking for?', hint: 'One clear request: "Could you let me know a day before?"' },
          { id: 'why', label: 'Why would it help you both?' },
          { id: 'middle', label: 'What middle ground could you accept?', hint: 'Optional.' },
        ],
        saveLabel: 'Save my message',
      }}
    />
  );
}

/** Three good things (positive psychology): notice what went right today. */
export function ThreeGoodThings() {
  return (
    <GuidedWorksheet
      config={{
        toolType: 'three_good_things',
        title: 'Three good things',
        summary: 'At the end of the day, write down three things that went well and why.',
        howTo: [
          'Think back over today.',
          'Write three things that went well, big or small.',
          'For one of them, note what you did to help it happen.',
          'Try it for a week and look back.',
        ],
        fields: [
          { id: 'one', label: 'One thing that went well today' },
          { id: 'two', label: 'A second good thing' },
          { id: 'three', label: 'A third good thing', hint: 'Small counts: a good cup of tea, a kind message.' },
          { id: 'why', label: 'Pick one. What did you do to help it happen?' },
        ],
        saveLabel: 'Save today\'s good things',
      }}
    />
  );
}
