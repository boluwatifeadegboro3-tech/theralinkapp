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

/** Money worry: turn a cloud of dread into one known number and one next step (problem-solving therapy). */
export function MoneyWorryPlan() {
  return (
    <GuidedWorksheet
      config={{
        toolType: 'money_worry_plan',
        title: 'Money worry plan',
        summary: 'Look at one money worry clearly, separate what you know from what you fear, and choose one step you can take this week.',
        howTo: [
          'Pick the one money worry that takes up most of your head right now.',
          'Write down what you actually know, including any numbers, even rough ones.',
          'Notice what your mind is predicting will happen.',
          'Choose one small, specific step and when you will take it.',
        ],
        fields: [
          { id: 'worry', label: 'The money worry taking up most space', hint: 'For example: I am behind on my energy bill and I do not know how far.' },
          { id: 'kind', label: 'What kind of worry is it?', options: ['A bill or debt', 'Not enough coming in', 'An unexpected cost', 'Supporting someone else', 'Spending I feel bad about', 'Not knowing where I stand'] },
          { id: 'known', label: 'What do you actually know? Put in any numbers you have', hint: 'For example: last bill was £186, due on the 28th. I have £90 until payday.' },
          { id: 'fear', label: 'What is your mind telling you will happen?', hint: 'For example: they will cut me off and I will never catch up.' },
          { id: 'step', label: 'One step you could take', options: ['Check the exact amount owed', 'Call or message the company about a payment plan', 'Speak to a free debt advice service', 'List what comes in and goes out this month', 'Tell someone I trust', 'Pause one regular cost'] },
          { id: 'when', label: 'When will you do it?', hint: 'A day and a time. For example: Tuesday at 10, before work.' },
          { id: 'after', label: 'How did it feel once you had done it? (fill in afterwards)', hint: 'Many people find the worry shrinks once the real number is known.' },
        ],
        saveLabel: 'Save my plan',
      }}
    />
  );
}

/** Imposter feelings: weigh the feeling against the evidence and name what you bring (CBT evidence log). */
export function ImposterCheck() {
  return (
    <GuidedWorksheet
      config={{
        toolType: 'imposter_check',
        title: 'Imposter check',
        summary: 'When you feel like a fraud, put the feeling next to the facts and name what you actually bring.',
        howTo: [
          'Name the moment the imposter feeling showed up.',
          'Write the story it tells you, word for word.',
          'List the evidence: how you got here and what you have done.',
          'Write a fairer sentence you can take into the next moment.',
        ],
        fields: [
          { id: 'moment', label: 'When did the feeling show up?', hint: 'For example: before presenting to the senior team.' },
          { id: 'story', label: 'What does it say about you?', options: ['I got lucky', 'They will find out I do not know enough', 'Everyone else is more capable', 'I only got here because someone was kind', 'One mistake will prove it'] },
          { id: 'evidence', label: 'How did you actually get here?', hint: 'Training, experience, work you finished, people who chose you. For example: I was picked from twelve applicants and passed probation.' },
          { id: 'praise', label: 'Feedback or results you tend to brush off', hint: 'For example: my manager said the report was the clearest she had read.' },
          { id: 'learning', label: 'What are you still learning, and is that normal for this stage?', hint: 'For example: I am new to budgeting meetings. Most people take a year to feel at home in them.' },
          { id: 'fairer', label: 'A fairer sentence to carry with you', hint: 'For example: I am new to this and still learning, and I was chosen for good reasons.' },
        ],
        saveLabel: 'Save my check',
      }}
    />
  );
}

/** A hard conversation at work: plan what to say, what to ask for and how to stay steady (assertiveness, DEAR MAN). */
export function WorkConversation() {
  return (
    <GuidedWorksheet
      config={{
        toolType: 'work_conversation',
        title: 'Plan a hard conversation at work',
        summary: 'Prepare for a difficult talk with a manager or colleague: the facts, what you need, and how you will stay steady.',
        howTo: [
          'Write the situation as facts someone else could agree with.',
          'Name how it is affecting you and your work.',
          'Decide what you are asking for, as one clear request.',
          'Plan an opening line and what you will do if it goes badly.',
        ],
        fields: [
          { id: 'who', label: 'Who is the conversation with?', options: ['My manager', 'A colleague', 'Someone I manage', 'HR', 'A client'] },
          { id: 'facts', label: 'What is happening, in facts only?', hint: 'For example: three times this month I have been given work at 5pm that is due the next morning.' },
          { id: 'impact', label: 'How is it affecting you or your work?', hint: 'For example: I am working late most nights and making more mistakes.' },
          { id: 'ask', label: 'What are you asking for?', hint: 'One clear request. For example: work that is due next day to reach me before 2pm.' },
          { id: 'opening', label: 'Your opening line', hint: 'For example: Can I talk to you about how urgent work reaches me? I want to keep doing it well.' },
          { id: 'steady', label: 'If it goes badly, what will you do?', options: ['Ask for time to think and come back', 'Repeat my request calmly once', 'Write a short follow-up email', 'Speak to HR or a union rep', 'Talk it over with someone I trust'] },
        ],
        saveLabel: 'Save my plan',
      }}
    />
  );
}

/** Sleep diary: a week of simple records that show the real pattern (CBT for insomnia). */
export function SleepDiary() {
  return (
    <GuidedWorksheet
      config={{
        toolType: 'sleep_diary',
        title: 'Sleep diary',
        summary: 'Record last night in a minute. After a week, the pattern is clearer than it feels at 3am.',
        howTo: [
          'Fill it in each morning, within an hour of getting up.',
          'Rough times are fine. Do not check the clock in the night to get them right.',
          'Note anything that might have played a part.',
          'After seven entries, look back for patterns.',
        ],
        fields: [
          { id: 'bed', label: 'When did you get into bed, and when did you try to sleep?', hint: 'For example: in bed 10:45, lights off 11:30.' },
          { id: 'asleep', label: 'Roughly how long did it take to fall asleep?', options: ['Under 15 minutes', '15 to 30 minutes', '30 to 60 minutes', 'Over an hour', 'I do not know'] },
          { id: 'woke', label: 'How many times did you wake, and for how long?', hint: 'For example: twice, once for about 40 minutes around 3.' },
          { id: 'up', label: 'When did you wake for the day, and when did you get up?', hint: 'For example: woke 6:20, got up 7:00.' },
          { id: 'factors', label: 'Anything that may have played a part?', options: ['Caffeine after midday', 'Alcohol', 'A nap', 'Screens in bed', 'Worry or stress', 'Late meal', 'Exercise late', 'Pain or illness'] },
          { id: 'feel', label: 'How rested do you feel this morning, in a few words?', hint: 'For example: groggy until about 10, then fine.' },
        ],
        saveLabel: 'Save last night',
      }}
    />
  );
}
