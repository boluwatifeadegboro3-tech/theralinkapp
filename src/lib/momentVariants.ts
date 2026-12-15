/**
 * Fresh versions of each step, so coming back to a Moment does not mean
 * reading exactly the same words again. Keyed by Moment id, then step index.
 * Each entry lists alternates to the step as written in the Moment itself
 * (that original is version 0). Only words change: the kind of step, its
 * timing and what gets saved stay the same, so every version behaves and
 * saves identically.
 */
export interface StepVariant {
  label?: string;
  body?: string;
  placeholder?: string;
  options?: string[];
}

/**
 * Calming-breath alternates shared by every 'breath' step that has no
 * Moment-specific version. All fit the same paced guide (in 4, out 6).
 */
export const BREATH_VARIANTS: StepVariant[] = [
  { label: 'Hand on your chest', body: 'Rest a hand on your chest. Feel it rise as you breathe in for four and fall as you breathe out for six. Stop if you feel dizzy.' },
  { label: 'Breathe out through a straw', body: 'Breathe in through your nose, then out slowly as if through a straw, longer than the in-breath. Stop if you feel dizzy.' },
  { label: 'Drop your shoulders', body: 'Each time you breathe out, let your shoulders drop a little more. In for four, out for six. Stop if you feel dizzy.' },
];

const v = (label: string, body: string, extra: Omit<StepVariant, 'label' | 'body'> = {}): StepVariant => ({ label, body, ...extra });

export const MOMENT_VARIANTS: Record<string, (StepVariant[] | undefined)[]> = {
  'fear-of-failure': [
    undefined,
    [v('What are you really afraid of?', 'Finish the sentence: "If this goes wrong, I am scared it means…" Then ask: is that really true?'),
     v('Learning, not passing', 'Imagine this is an experiment. What would you learn, whatever happens?')],
    [v('The smallest start', 'Shrink it until it feels almost silly: write one sentence, send one email, open one page.'),
     v('Ten minutes only', 'Set a timer for ten minutes. You are allowed to stop when it rings.')],
    [v('Your first move', 'What will you do in the next ten minutes?', { placeholder: 'Right now I will…' }),
     v('Your brave experiment', 'What will you try, and what would count as "good enough"?', { placeholder: 'I will try… Good enough would be…' })],
  ],
  'saying-no': [
    [v('Buy yourself time', 'Say: "Let me check and get back to you." You can decide calmly later.'),
     v('Notice your body', 'Where do you feel the pressure to say yes? Breathe out slowly into that spot.')],
    [v('Yes to what?', 'If you say yes to this, what are you saying no to: rest, people, or your own plans?'),
     v('Future you', 'How will you feel the night before if you say yes? Relieved, or resentful?')],
    [v('Choose your no', 'A clear no is kind. Pick the shape that fits.', { options: ['A clear no, thank you', 'Not now, maybe later', 'Yes to a smaller part'] }),
     v('How firm?', 'You can be warm and firm at the same time.', { options: ['Warm and firm', 'Short and simple', 'A no with an alternative'] })],
    [v('Your words', 'Write it as you would say it out loud.', { placeholder: 'I appreciate you asking, but…' }),
     v('Draft your message', 'Keep it short. You do not owe a long explanation.', { placeholder: 'Thanks, I am not able to…' })],
  ],
  'rest-guilt': [
    [v('Name the voice', 'Whose voice says you have not earned rest? Notice it, without arguing.'),
     v('Rest is a need', 'Say: "Rest is how I keep going, not a reward I have to earn."')],
    [v('What kind of tired?', 'Body tired, mind tired, or people tired? Choose rest that matches.'),
     v('Real rest, not scrolling', 'Pick something that actually restores you: a nap, a bath, a walk, quiet music.')],
    [v('How long?', 'Choose a length you can protect.', { options: ['Fifteen minutes', 'Half an hour', 'The rest of the evening'] }),
     v('Protect it', 'What will help you rest without interruption?', { options: ['Phone in another room', 'Tell someone I am resting', 'Set a gentle alarm'] })],
    [v('Your permission slip', 'Write it as if to a friend who needs rest.', { placeholder: 'You are allowed to rest because…' }),
     v('After resting', 'What will rest make easier later today?', { placeholder: 'After resting I will be able to…' })],
  ],
  'feeling-stuck': [
    [v('Change the scene', 'Stand up, open a window, or move to another room for one minute.'),
     v('Shake it out', 'Shake out your hands and roll your shoulders. Stuck often lives in the body too.')],
    [v('What would help most?', 'If one thing changed this week, what would make the biggest difference?'),
     v('Stuck between what?', 'Name the two options you are stuck between, even if neither feels right.')],
    [v('Pick a way in', 'Any small move counts as movement.', { options: ['Gather one piece of information', 'Talk it through with someone', 'Try the easiest option first'] }),
     v('Lower the bar', 'Choose a version that is easy enough to start today.', { options: ['Do five minutes of it', 'Make a rough plan only', 'Decide tomorrow, at a set time'] })],
    [v('Your first move', 'What is one thing you will do before the end of today?', { placeholder: 'Before tonight I will…' }),
     v('If you were advising a friend', 'What would you tell a friend stuck here to try first?', { placeholder: 'I would tell them to…' })],
  ],
  'starting-again': [
    [v('Breathe and reset', 'One slow breath. Say: "Starting again is part of change, not a failure of it."'),
     v('Notice the critic', 'If a harsh voice says "you always do this", answer it: "I am learning, slowly."')],
    [v('What still counts', 'Name one thing you did before the slip that still counts.'),
     v('Normal, not broken', 'Almost everyone who changes a habit slips. What matters is coming back.')],
    [v('A gentler restart', 'Choose the easiest way back in.', { options: ['Do half of what I did before', 'Start on one day, not every day', 'Pair it with something I already do'] }),
     v('Make it easier', 'Which change would help most?', { options: ['Plan when I will do it', 'Tell someone my plan', 'Make it more enjoyable'] })],
    [v('Your next attempt', 'When and how will you start again?', { placeholder: 'I will start again on… by…' }),
     v('Plan for the hard part', 'What usually gets in the way, and what will you do then?', { placeholder: 'If… happens, I will…' })],
  ],
  'not-enough': [
    undefined,
    [v('What you carried', 'Name three things you handled today, including the invisible ones like worry or care.'),
     v('Count the small things', 'Meals, messages, getting dressed, looking after someone. They all count.')],
    [v('Good enough for today', 'What would make today good enough?', { options: ['One task done', 'Looking after myself', 'Resting without guilt'] }),
     v('Let something wait', 'Which can safely wait until tomorrow?', { options: ['A non-urgent message', 'Tidying', 'A task with no deadline'] })],
    [v('Proof you did enough', 'Write a short list of what you did today.', { placeholder: 'Today I managed to…' }),
     v('What you would tell a friend', 'If a friend did what you did today, what would you say to them?', { placeholder: 'I would tell them…' })],
  ],
  'disappointing-people': [
    undefined,
    [v('Check the story', 'Are they actually disappointed, or are you expecting them to be?'),
     v('What did they say?', 'Stick to what was really said or asked, not the tone you imagine.')],
    [v('Their feelings, your choice', 'People can feel disappointed and still be okay. You can care without fixing it.'),
     v('Values first', 'What would you do if you acted on your own values, not their approval?')],
    [v('Your decision', 'Write what you will do and why it matters to you.', { placeholder: 'I will… because…' }),
     v('If they are disappointed', 'Write what you could say if they are let down.', { placeholder: 'I understand this is not what you hoped for, and…' })],
  ],
  'all-or-nothing': [
    [v('Catch the extreme words', 'Notice "always", "never", "ruined" or "pointless". Say: "That is the all-or-nothing voice."'),
     v('Slow down', 'Breathe out slowly twice. Extreme thoughts often come with a rushing body.')],
    [v('Rate it from 0 to 10', 'Instead of "good or terrible", how would you rate it from 0 to 10?'),
     v('What is in between?', 'Name three options between doing it perfectly and not doing it at all.')],
    [v('Choose a middle', 'Pick a version that is realistic today.', { options: ['A rough first draft', 'Part now, part later', 'Good enough, not perfect'] }),
     v('Partial still counts', 'Which partial step will you take?', { options: ['Fifteen minutes on it', 'Just the first part', 'Ask someone to look at it'] })],
    [v('Your in-between plan', 'Write the middle option you will do.', { placeholder: 'A realistic version is…' }),
     v('Kinder words', 'Rewrite your extreme thought in a more balanced way.', { placeholder: 'Instead of "I always…", it is fairer to say…' })],
  ],
  'too-hard-on-yourself': [
    [v('Soften your face', 'Unclench your jaw, relax your forehead and breathe out slowly.'),
     v('Hold yourself kindly', 'Cross your arms over your chest, a hand on each shoulder, and breathe slowly.')],
    [v('Write down the critic', 'What does the harsh voice say, word for word? Seeing it can make it easier to question.'),
     v('Whose voice is it?', 'Does the critic sound like anyone you know? It is a voice, not the truth.')],
    [v('Common humanity', 'Everyone gets things wrong. Say: "I am not alone in this."'),
     v('Supportive coach', 'How would a good coach talk to you right now: honest, but on your side?')],
    [v('A kinder reply', 'Answer the critic as you would answer for a friend.', { placeholder: 'You are being too harsh, because…' }),
     v('What you need to hear', 'Write the words you most need right now.', { placeholder: 'What I need to hear is…' })],
  ],
  'overthinking-exhaustion': [
    undefined,
    [v('Feel your hands', 'Press your palms together for ten seconds, then release. Notice the warmth.'),
     v('Look around slowly', 'Find something blue, something soft and something that moves.')],
    [v('Think or do?', 'Is there one action, or is this a loop? If it is a loop, label it: "replaying again."'),
     v('Set a worry time', 'Give these thoughts 15 minutes later today. Until then, they can wait.')],
    [v('Empty your head', 'Write every thought down, without sorting them.', { placeholder: 'Everything on my mind…' }),
     v('One line each', 'One line per worry. You can look at them later, not now.', { placeholder: 'Worry one… Worry two…' })],
  ],
  'control-everything': [
    [v('Open your hands', 'Open your hands, palms up, and breathe out slowly. Notice the tension leaving.'),
     v('Loosen your grip', 'Squeeze your fists for five seconds, then let go. Notice the difference.')],
    [v('Three circles', 'What can you control? What can you influence? What is outside both?'),
     v('What is the real worry?', 'What are you afraid will happen if you do not control this?')],
    [v('Choose one move', 'Where will you put your energy?', { options: ['One thing I can do today', 'Ask for what I need', 'Accept one thing for now'] }),
     v('Let go a little', 'What could you loosen your grip on?', { options: ['How others do things', 'The exact outcome', 'The timing'] })],
    [v('Your part', 'Write the part that is yours and one step you will take.', { placeholder: 'What I can do is…' }),
     v('What you will let be', 'Write the one thing you will let be for today.', { placeholder: 'Today I will let… be' })],
  ],
  'asking-for-help': [
    [v('Strength, not weakness', 'Say: "Asking for help is a skill, not a failure."'),
     v('Flip it', 'If a friend asked you for this help, would you think less of them?')],
    [v('Who is safe to ask?', 'Think of someone who has been kind before, even in a small way.'),
     v('Different people, different help', 'Someone to listen, someone practical, or a professional?')],
    [v('What kind of help?', 'Pick what you need most.', { options: ['Someone to talk to', 'A hand with a task', 'Advice or information'] }),
     v('How to ask', 'Choose the easiest way for you.', { options: ['A short text', 'A phone call', 'Asking in person'] })],
    [v('Your message', 'Write it short and clear.', { placeholder: 'Hey, I could use some help with…' }),
     v('Plan B', 'If they cannot help, who else could you ask?', { placeholder: 'If not them, I could ask…' })],
  ],
  'life-figured-out': [
    [v('Breathe and widen', 'Two slow breaths. Remind yourself: there is no single right timeline.'),
     v('Notice the comparison', 'Who are you comparing yourself with right now? Name them, then breathe out.')],
    [v('Behind the scenes', 'Most people feel unsure about their path, even if they look certain.'),
     v('Your own chapters', 'Name one thing you have figured out that you did not know a few years ago.')],
    [v('What gives you energy?', 'Think of a time you felt like yourself. What were you doing?'),
     v('What would you try?', 'If no one were watching or judging, what would you explore next?')],
    [v('Your next small step', 'One step towards what matters, this week.', { placeholder: 'This week I will…' }),
     v('Your own measure', 'How would you like to measure a good year, in your words?', { placeholder: 'A good year for me would include…' })],
  ],
  heartbreak: [
    undefined,
    [v('Name the feeling', 'Is it sadness, anger, loneliness or something else? Naming it can soften it.'),
     v('It mattered', 'Say: "This hurts because I cared. That is not weakness."')],
    [v('Make some space', 'Mute or archive their chat for today. You can change it later.'),
     v('Notice the urge', 'Feel the pull to check? Rate it from 0 to 10, then watch it rise and fall.')],
    [v('Something for you', 'What could make the next hour a little easier?', { placeholder: 'For the next hour I could…' }),
     v('Who could you be with?', 'Who could you message or see today, even briefly?', { placeholder: 'I could reach out to…' })],
  ],
  jealous: [
    undefined,
    [v('Facts only', 'Write the facts as a camera would record them, without guesses.'),
     v('Check the story', 'What story is your mind telling? Is there another way to see it?')],
    [v('What do you long for?', 'What does this feeling say you want more of?', { placeholder: 'I would like more…' }),
     v('Your need underneath', 'Is it reassurance, attention or security you need most?', { placeholder: 'What I really need is…' })],
    [v('Respond, do not react', 'Choose an action you will respect later: wait an hour, talk calmly, or let it go.'),
     v('Ask for what you need', 'If it is safe, plan to ask for reassurance calmly, at a better time.')],
  ],
  homesick: [
    [v('Bring home closer', 'Cook something from home, look at a photo, or play a familiar song.'),
     v('Comfort your senses', 'A familiar smell, taste or blanket can calm homesickness quickly.')],
    [v('What you miss', 'Is it people, places, food or feeling understood?', { placeholder: 'What I miss most is…' }),
     v('A good memory', 'Write one memory of home that makes you smile.', { placeholder: 'I remember…' })],
    [v('Plan a call', 'Choose a time this week to talk to someone from home.'),
     v('Send a small message', 'Send a photo or a short message to someone you miss today.')],
    [v('Build something here', 'One small routine here that could become familiar, like a café or a walk.'),
     v('Someone nearby', 'Who nearby could you spend a little time with this week?')],
  ],
  'exam-nerves': [
    undefined,
    [v('Excitement, not fear', 'Say: "I am excited." Nerves and excitement feel the same in the body.'),
     v('Normal and useful', 'Some nerves help you focus. You do not need to feel calm to do well.')],
    [v('What you can do', 'Name one topic you understand well. Start there.'),
     v('You have done hard things', 'Think of a time you got through something difficult. You can do it again.')],
    [v('Your first step', 'What will you do first when you sit down?', { placeholder: 'First I will…' }),
     v('If your mind goes blank', 'What will you do if you get stuck?', { placeholder: 'If I go blank, I will…' })],
  ],
  'after-argument': [
    undefined,
    [v('What was it really about?', 'Under the words, what did each of you need?'),
     v('Their view', 'If they told the story, how would they describe it?')],
    [v('Fair to yourself', 'What did you do that you are okay with? What would you change?'),
     v('Repair is possible', 'Most arguments can be repaired. What would a small repair look like?')],
    [v('What you will say', 'Write how you could start the next conversation.', { placeholder: 'I have been thinking about earlier, and…' }),
     v('What you need', 'Write what you need from them, calmly.', { placeholder: 'What would help me is…' })],
  ],
  'message-my-ex': [
    undefined,
    [v('Ride the wave', 'Urges usually peak and pass within minutes. Watch this one like a wave.'),
     v('What would tomorrow you say?', 'Picture yourself tomorrow morning. Would they want this sent?')],
    [v('Say it all here', 'Write the message you want to send. It stays private.', { placeholder: 'If I could say anything…' }),
     v('The unsent letter', 'Write to them as a letter you will never send.', { placeholder: 'Dear…' })],
    [v('What is underneath?', 'Pick the need that is strongest.', { options: ['Comfort', 'To feel less alone', 'Answers', 'To let it out'] }),
     v('What would really help?', 'Choose the one that fits.', { options: ['Comfort', 'To feel less alone', 'Answers', 'To let it out'] })],
    [v('Another way to meet it', 'Message a friend, go for a walk, or do something with your hands. Decide about sending tomorrow.'),
     v('Make it harder to send', 'Mute their chat or give your phone to someone for an hour. You can decide calmly later.')],
  ],
  'thinking-about-them': [
    undefined,
    [v('Worry time for them', 'Set a timer for ten minutes to think about them. When it rings, move on to something else.'),
     v('Notice the replay', 'When a memory replays, say: "That is a memory, not now."')],
    [v('The whole story', 'One thing you miss, and one reason it ended.', { placeholder: 'I miss… It ended because…' }),
     v('Rose-tinted?', 'Is your mind showing only the good parts? Write one hard part too.', { placeholder: 'A hard part was…' })],
    [v('Back to now', 'Touch something nearby and describe its texture.'),
     v('Move your body', 'Stand up and stretch, or walk to another room.')],
    [v('Something just yours', 'One thing you can do today that is only for you.', { placeholder: 'Today, just for me, I will…' }),
     v('Who could you see?', 'Who could you spend time with this week?', { placeholder: 'This week I could see…' })],
  ],
  ashamed: [
    undefined,
    [v('Ground yourself', 'Feel your feet on the floor and your back against the chair.'),
     v('Open your posture', 'Shame makes us curl up. Sit up a little and let your chest open.')],
    [v('Behaviour, not identity', 'Say: "I made a mistake. I am not a mistake."'),
     v('Everyone gets it wrong', 'Think of someone you respect. Have they ever made a mistake?')],
    [v('What a friend would hear', 'Write what you would say if a friend told you this.', { placeholder: 'I would say…' }),
     v('Your next step', 'Is there anything to repair? If not, what would help you let go?', { placeholder: 'What would help is…' })],
  ],
  tearful: [
    [v('Tears are okay', 'Crying is how the body releases stress. You do not need to stop it.'),
     v('Let it move through', 'Say: "This is a wave. It will pass."')],
    [v('Slow, when you can', 'When the tears ease, breathe out a little longer than in.'),
     v('Hand on your heart', 'Rest a hand on your heart and breathe with it.')],
    [v('Look after yourself', 'Wrap yourself in something warm, or wash your face with cool water.'),
     v('Someone with you', 'Would it help to text someone, even just "having a hard moment"?')],
    [v('In a few words', 'What is behind the tears right now?', { placeholder: 'I feel…' }),
     v('What you need', 'What do you need most right now?', { placeholder: 'Right now I need…' })],
  ],
  dreading: [
    [v('Here and now', 'Name five things you can see. The thing you dread is not happening right now.'),
     v('Feel the floor', 'Press your feet down and notice the floor holding you.')],
    [v('Facts and guesses', 'Split it in two: what you know, and what your mind is predicting.'),
     v('How likely?', 'How likely is the worst outcome, honestly, from 0 to 100?')],
    [v('Okay is enough', 'Picture it going okay, not perfectly. What would help it go okay?'),
     v('After it is over', 'Imagine it is finished. What will you do afterwards to look after yourself?')],
    [v('One step to prepare', 'What could you do today that would help a little?', { placeholder: 'Today I will…' }),
     v('Your coping plan', 'If it gets hard on the day, what will you do?', { placeholder: 'If it gets hard, I will…' })],
  ],
  guilty: [
    undefined,
    [v('Guilt check', 'Is this guilt telling you something to repair, or are you just meeting a need?'),
     v('Fair judge', 'Would a fair, kind person think you did something wrong?')],
    [v('Make it right', 'If repair is needed, what is one small way to do it?'),
     v('Let it go', 'If not, say: "I can have needs and still be a good person."')],
    [v('Your next step', 'Write the repair or the permission.', { placeholder: 'I will make it right by… / I give myself permission to…' }),
     v('What you learned', 'What will you do differently next time, if anything?', { placeholder: 'Next time I will…' })],
  ],
  panicky: [
    [v('Something cool', 'Hold something cool, like a cold drink can or a damp cloth, for a few breaths. Avoid ice or very cold water.'),
     v('Splash your face', 'Splash your face with cool water, or press a cool cloth to your wrists. Avoid ice or very cold water.')],
    [v('Press your feet down', 'Push your feet into the floor and notice the pressure. Name two things you can hear.'),
     v('Name what is around you', 'Name five things you can see, slowly, one at a time.')],
    undefined,
  ],
  racing_heart: [
    [v('Feel supported', 'Lean back into the chair or against a wall and let it hold your weight.'),
     v('Warm hands', 'Rub your hands together, then rest them on your chest or tummy.')],
    undefined,
    [v('Soften your face', 'Unclench your jaw, let your tongue rest and soften around your eyes.'),
     v('Open your hands', 'Open your hands, palms up, and let your arms feel heavy.')],
    undefined,
  ],
  restless: [
    [v('Squeeze and release', 'Squeeze your fists tight for five seconds, then let go. Do it three times.'),
     v('Tap it out', 'Tap your thighs or a table quickly with both hands for twenty seconds.')],
    [v('Push your palms together', 'Press your palms together hard for ten seconds, then release. Up to three times. No pain.'),
     v('Stretch tall', 'Reach your arms up high, hold for a few seconds, then let them drop.')],
    [v('Walk and count', 'Walk slowly and count ten steps, feeling each one. Or march gently on the spot.'),
     v('Change the room', 'Walk to another room or step outside for a minute.')],
    [v('Use the energy', 'What is one useful thing you could do with this energy in five minutes?', { placeholder: 'I will use it to…' }),
     v('Something with your hands', 'Pick a quick task with your hands: tidy one surface, wash a cup, water a plant.', { placeholder: 'I will…' })],
  ],
  self_doubt: [
    [v('Catch the doubt', 'Write the exact words the doubt uses.', { placeholder: 'It says I will…' }),
     v('Where it shows up', 'What are you about to do that the doubt is trying to stop?', { placeholder: 'The doubt shows up when I…' })],
    [v('Thought, not truth', 'Say: "I am having the thought that I am not good enough." Notice the little distance that gives you.'),
     v('What is the evidence?', 'What actually supports the doubt, and what goes against it?')],
    [v('A kinder view', 'How would someone who believes in you see this?', { placeholder: 'They would say…' }),
     v('Your future self', 'What would you, a year from now, want you to hear today?', { placeholder: 'I would want to hear…' })],
    [v('Proof you can', 'Something hard you have done before.', { placeholder: 'I once managed to…' }),
     v('A strength you have', 'One quality others have noticed in you.', { placeholder: 'People have told me I am…' })],
  ],
  sensory_overload: [
    [v('Block some of it out', 'Cover your ears gently, put on headphones, or pull a hood up.'),
     v('Fewer screens', 'Turn your phone face down and lower the brightness on any screen near you.')],
    [v('A smaller space', 'Step into a quieter corner, a car or a bathroom for a few minutes.'),
     v('Ask for a pause', 'If you are with people, say: "I need a few minutes," and step away.')],
    [v('One still thing', 'Rest your eyes on one plain, still thing and let everything else blur.'),
     v('Cover your eyes', 'Rest your palms over your closed eyes for a few breaths.')],
    undefined,
  ],
  'worst-best-likely': [
    [v('Name the fear', 'What exactly are you afraid will happen?', { placeholder: 'I am afraid that…' }),
     v('The scary version', 'Write the version your mind keeps showing you.', { placeholder: 'My mind keeps saying…' })],
    [v('If it goes well', 'What would it look like if it went well?', { placeholder: 'If it goes well…' }),
     v('The hopeful version', 'Write the version you hope for.', { placeholder: 'I hope…' })],
    [v('The realistic version', 'Based on past experience, what will probably happen?', { placeholder: 'What usually happens is…' }),
     v('What a friend would predict', 'What would a calm friend expect to happen?', { placeholder: 'They would expect…' })],
    [v('Your coping plan', 'If the hard thing happens, what would you do first?', { placeholder: 'First I would…' }),
     v('Your support', 'Who or what would help you get through it?', { placeholder: 'I would lean on…' })],
    [v('Look again', 'Read all three. Which one is your mind treating as certain?'),
     v('The gap', 'Notice how far the worst case is from the likely one. That gap is where worry lives.')],
  ],
};

/** Number of versions a step has, counting the original. */
export function versionsFor(momentId: string, index: number, kind?: string): number {
  const own = MOMENT_VARIANTS[momentId]?.[index];
  if (own?.length) return own.length + 1;
  return kind === 'breath' ? BREATH_VARIANTS.length + 1 : 1;
}

/** The alternate for a version number above 0, or undefined for the original. */
export function variantFor(momentId: string, index: number, version: number, kind?: string): StepVariant | undefined {
  if (version <= 0) return undefined;
  const own = MOMENT_VARIANTS[momentId]?.[index];
  const list = own?.length ? own : kind === 'breath' ? BREATH_VARIANTS : undefined;
  return list?.[(version - 1) % list.length];
}

export type HelpedAnswer = 'better' | 'same' | 'worse' | null;

/**
 * Picks this visit's version. Words always change from the last visit;
 * a calming step that helped last time ("better") is kept, while one that
 * did not help is swapped for a different way to settle the body.
 */
export function nextVersion(previous: number | null, total: number, kind: string | undefined, lastHelped: HelpedAnswer): number {
  if (total <= 1) return 0;
  if (previous === null) return 0;
  if (kind === 'breath' && lastHelped === 'better') return previous % total;
  return (previous + 1) % total;
}
