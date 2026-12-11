/**
 * Plain-language "Use it when…" lines for every Toolkit exercise (Quick
 * relief, keyed by tool id) and every Daily practice skill (keyed by skill
 * name), so people can tell what each one is for and pick the right one.
 * English only for now: callers show these only when the app is in English,
 * so other languages never get a half-translated card.
 */
export const TOOL_WHEN_TO_USE: Record<string, string> = {
  // Thinking
  'thought-challenge': 'A harsh or scary thought keeps coming back and you want to check if it is really true.',
  'belief-examination': 'Your inner voice is calling you names or telling you you are not good enough.',
  'worry-tree': 'A worry is going round in your head and you cannot tell if you can do anything about it.',
  'exposure-ladder': 'You keep avoiding something that scares you and want to face it slowly, one small step at a time.',
  'leaves-stream': 'Arguing with your thoughts makes them louder and you want to let them pass instead.',
  'rejection-reframe': 'Someone ignored, criticised or left you and it is all you can think about.',
  // Emotions
  breathing: 'Your chest feels tight, your breathing is fast, or you need to calm down quickly.',
  grounding: 'You feel panicky, spaced out or stuck in your head and need to come back to the room.',
  tipp: 'A feeling is so strong you might do something you regret. Works fast through your body.',
  'urge-surfing': 'You have a strong urge (to drink, scroll, binge, lash out) and want to ride it out without acting.',
  'safe-place': 'You feel overwhelmed and want a calm place in your mind to go to.',
  'self-soothing': 'You are upset and want a ready list of small comforts that work for you.',
  'opposite-action': 'A feeling is pushing you to do something unhelpful, like hiding away or snapping.',
  'butterfly-tap': 'Your body feels anxious or jittery and you want something simple to do with your hands.',
  'park-the-worry': 'A worry keeps interrupting you and you cannot sort it out right now.',
  'one-small-win': 'You feel stuck or flat and everything on your list feels too big.',
  'reach-out': 'You feel lonely or out of touch and want an easy way to reconnect.',
  'vagus-reset': 'Your body feels wired or on edge and you want to settle it without much thinking.',
  // Patterns
  'behaviour-log': 'Your mood is low and you have stopped doing things. Plan small activities that help.',
  'rumination-timer': 'You overthink for hours. Give worry a set time, then move on with your day.',
  'trigger-tracker': 'The same reactions keep happening and you want to see what sets them off.',
  'energy-audit': 'You feel drained and want to see what is taking your energy and what gives it back.',
  'boundary-builder': 'You keep saying yes when you mean no, or people keep crossing your limits.',
  'joy-menu': 'You are having a low day and need a ready list of small things that lift you.',
  'sleep-wind-down': 'It is evening and you want to help your body get ready for sleep.',
  // Learn how it works
  'anxiety-cycle': 'You want to understand why avoiding things can make anxiety grow.',
  'cognitive-distortions': 'You want to spot the common thinking traps that make things feel worse.',
  'stress-response': 'You want to understand why your body reacts so strongly under stress.',
  'attachment-styles': 'You notice the same patterns in close relationships and want to understand them.',
  'window-of-tolerance': 'You swing between feeling too much and feeling nothing, and want to know why.',
  // Building habits
  'habit-tracker': 'You are building a new habit and want to see your week at a glance.',
  'micro-goals': 'A goal feels too big. Break it into small steps you can actually do.',
  'values-compass': 'You feel lost or busy with the wrong things and want to pick one step that matters to you.',
  'task-deescalator': 'You keep putting off a task. Shrink it to a two-minute first step.',
  // Safety
  'crisis-plan': 'On a calmer day, to write down what to do and who to contact if things get very hard. If you are in danger now, use Get help.',
  'relapse-prevention': 'Things are better and you want a plan for spotting early warning signs.',
  // Therapy
  'session-prep': 'You have a therapy session coming up and want to remember what to bring.',
  'weekly-reflection': 'It is the end of the week and you want to look back calmly.',
  'worry-time': 'Worry follows you all day. Give it one set time so the rest of the day is freer.',
  'change-readiness': 'You want to change something but feel unsure or stuck about starting.',
  'communication-templates': 'You have a difficult conversation ahead and do not know what to say.',
  'social-confidence': 'Social situations make you nervous and you want to build confidence slowly.',
  // Quick
  reset: 'You have two minutes and need to feel calmer, fast. A good one if you are not sure which to pick.',
  'focus-block': 'You need to get work done but keep getting distracted.',
  'burnout-check': 'You feel exhausted, detached or less effective and want to see how burnt out you are.',
  'panic-reset': 'A wave of panic is starting or happening right now.',
  'racing-heart-reset': 'Your heart is pounding and you want it to slow down.',
  'sensory-reset': 'Noise, light or people feel like too much and you need things to quieten.',
  'anger-cool-down': 'You are angry and want the surge to pass before you say or do something.',
  'restless-release': 'Your body feels jittery and you cannot sit still.',
  'cant-sleep-settle': 'You are in bed and cannot fall asleep, or you woke up and cannot get back to sleep.',
  'overwhelm-reset': 'There is too much to do and you do not know where to start.',
  'come-back-to-now': 'Things feel unreal or far away, or you feel detached from yourself.',
  'numb-reconnect': 'You feel flat, empty or numb and want to feel something again.',
  'thought-loop-break': 'The same thought keeps looping and you cannot get out of your head.',
  'self-doubt-steady': 'You are doubting yourself and the inner voice is being harsh.',
  'low-mood-lift': 'Everything feels heavy and even small things seem hard.',
  'lonely-ease': 'You feel alone or cut off from people.',
  'shame-ease': 'You feel ashamed or embarrassed and want to hide.',
  'heartbreak-ease': 'You are hurting after a break-up or a relationship ending.',
  'message-ex-pause': 'You feel a strong pull to message or check on an ex.',
  'ex-on-my-mind': 'An ex keeps filling your thoughts and you want to come back to today.',
  'jealousy-settle': 'Jealousy or envy has flared up and you want to respond well.',
  'homesick-comfort': 'You miss home or someone who is far away.',
  'exam-nerves-steady': 'An exam, test or interview is coming up and nerves are building.',
  'after-argument-cool': 'You have just had an argument or a hard conversation.',
  'tearful-settle': 'You feel like crying or tears keep coming.',
  'dread-step': 'Something is coming up and you keep dreading it.',
  'guilt-check': 'Guilt will not settle, even if you are not sure you did anything wrong.',
  'pressure-fear-of-failure': "Fear of failing is stopping you from starting or trying.",
  'pressure-saying-no': "You want to say no but feel you have to say yes.",
  'pressure-rest-guilt': "You feel guilty for resting, sleeping or taking a break.",
  'pressure-feeling-stuck': "You feel stuck in a task or in life and do not know what next.",
  'pressure-starting-again': "You had a setback and want to begin again.",
  'pressure-not-enough': "However much you do, it never feels like enough.",
  'pressure-disappointing-people': "You are worried about letting someone down or what they will think.",
  'pressure-all-or-nothing': "You think that if you can't do it perfectly, there is no point doing it at all.",
  'pressure-too-hard-on-yourself': "Your inner voice is harsh, critical or unforgiving.",
  'pressure-overthinking-exhaustion': "Your mind won't stop going over things and you feel drained.",
  'pressure-control-everything': "You feel you must control everything, or things will go wrong.",
  'pressure-asking-for-help': "You need help but feel you should manage on your own.",
  'pressure-life-figured-out': "You feel behind and like you should have your life sorted by now.",
};

export const SKILL_WHEN_TO_USE: Record<string, string> = {
  // Doing
  'Behavioral Activation': 'Your mood is low and you have stopped doing things you used to enjoy.',
  'Opposite Action': 'A feeling is pulling you towards something unhelpful, like hiding or snapping.',
  'Paced Breathing with Activity': 'You want to stay calm while walking or doing simple tasks.',
  'Routine Anchoring': 'You want a new habit to stick by tying it to something you already do every day.',
  'TIPP Skills': 'Emotions feel so strong that talking yourself down is not working.',
  'Two-Minute Start': 'You keep putting something off and cannot get started.',
  // Breathing
  '4-7-8 Breathing': 'You want to slow down before sleep or after a stressful moment.',
  'Alternate Nostril Breathing': 'You feel scattered and want to feel more balanced and focused.',
  'Box Breathing': 'You need to stay steady under pressure, such as before a meeting or exam.',
  'Breath Counting Meditation': 'Your mind is busy and you want a simple way to focus.',
  'Diaphragmatic Breathing': 'Your breathing feels shallow or high in your chest. Good one to start with.',
  'Extended Exhale Breathing': 'You feel anxious and want to calm your body in a few breaths.',
  'Physiological Sigh': 'You need the quickest way to feel calmer, in under a minute.',
  // Thinking
  'Cognitive Defusion': 'A thought feels like the truth and you want some distance from it.',
  'Decatastrophizing': 'Your mind jumps to the worst possible outcome.',
  'Fact or Feeling Check': 'Something feels true because you feel it strongly, and you want to check the facts.',
  'RAIN Technique': 'A difficult feeling is here and you want to meet it without being swept away.',
  'Thought Challenging': 'A negative thought is getting you down and you want to test it.',
  'Three Good Things': 'At the end of the day, to train your mind to notice what went well.',
  'Values Clarification': 'You feel lost and want to know what really matters to you.',
  'Worry Time': 'Worries interrupt your whole day. Save them for one set time.',
  // Emotions
  'Distress Tolerance: ACCEPTS': 'You need to get through a painful moment without making it worse.',
  'Emotion Naming': 'You feel bad but cannot say exactly what the feeling is.',
  'Emotional Scaling': 'You want to notice how strong a feeling is before it gets too big.',
  'Loving-Kindness Meditation': 'You feel harsh towards yourself or others and want to soften.',
  'Self-Compassion Break': 'You are being hard on yourself after a mistake or a tough day.',
  'Self-Hug Hold': 'You feel upset and want comfort through your body.',
  'STOP Skill': 'You are about to react on impulse and want to pause first.',
  'Urge Surfing': 'You have a strong urge you do not want to act on.',
  // Grounding
  '5-4-3-2-1 Grounding': 'You feel panicky or spaced out and need to come back to the present.',
  'Body Scan': 'You hold stress in your body or want to relax before sleep.',
  'Butterfly Hug': 'Emotions are running high and you want to steady yourself.',
  'Cold Water Reset': 'You need to calm down fast when a feeling is very intense.',
  'Mindful Walking': 'You feel restless or stuck in your head and can step outside or walk around.',
  'Progressive Muscle Relaxation': 'Your body feels tense, or you are struggling to fall asleep.',
  'Safe Place Visualization': 'You feel overwhelmed and want a calm place in your mind to return to.',
  // People
  'Active Listening': 'You want people to feel heard and conversations to go better.',
  'Assertive "I" Statements': 'You need to say how you feel without it turning into a fight.',
  'Boundary Setting': 'You find it hard to say no, or people keep asking too much of you.',
  'DEAR MAN': 'You need to ask for something important, like time off or help.',
  'GIVE Skills': 'You want to keep a relationship strong during a tricky conversation.',
  'Reaching Out Message': 'You feel disconnected and want to get back in touch with someone.',
  'Validation Practice': 'Someone close to you is upset and you want to show you understand.',
  'Coherent Breathing': 'You want a calm, steady rhythm, for example before bed or a hard conversation.',
  'Feet on the Floor': 'You feel spaced out, panicky or far away and need something quick.',
  'Name the Thinking Trap': 'A thought keeps upsetting you and you want to see it more fairly.',
  'Pleasant Activity Plan': 'Your mood is low and you have stopped doing things you used to enjoy.',
  'Hand on Heart': 'You are being hard on yourself or a feeling is heavy.',
  'Small Thank You': 'You feel disconnected and want an easy way to reach out.',
};

/** Short plain-English line for each Daily practice category chip. */
export const SKILL_CATEGORY_HINT: Record<string, string> = {
  breathing: 'Calm your body using your breath',
  grounding: 'Come back to the present moment',
  cognitive: 'Work with difficult thoughts',
  behavioral: 'Small actions that shift your mood',
  emotional: 'Handle strong feelings',
  social: 'Connect and communicate with people',
};

export function toolWhenToUse(toolId: string): string | null {
  return TOOL_WHEN_TO_USE[toolId] ?? null;
}

export function skillWhenToUse(skillName: string): string | null {
  return SKILL_WHEN_TO_USE[skillName] ?? null;
}
