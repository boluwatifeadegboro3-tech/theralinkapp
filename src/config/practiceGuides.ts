/**
 * Fuller guidance for a daily practice, by its name in the database: three
 * clear steps, why it helps, what to do when it isn't working and when to
 * leave it out. Shown through read(). A practice without a guide keeps the
 * instructions stored with it.
 */
export interface PracticeGuide {
  steps: string[];
  why: string;
  stuck: string;
  skip: string;
  basis: string;
  /** For a practice that happens later (tonight, tomorrow morning): do it, then come back. */
  later?: true;
}

const CBTI = 'CBT for insomnia, the first treatment sleep doctors recommend';
const ACTIVATION = 'Behavioural activation, a treatment NICE recommends for depression';
const WORRY = 'CBT for worry';
const ANGER = 'CBT for anger, and research showing that calming the body lowers anger';
const COUPLES = 'Couples therapy, and research on how close relationships last';
const PARENTING = 'Child-led play and calm limits, used in parenting programmes';
const GRIEF = 'The dual process model of grief';
const TIES = 'Research on small daily contact';
const POSITIVE = 'Research on positive emotion. The effect on low mood is small. It is an extra, not a treatment';

const windDown: PracticeGuide = {
  steps: [
    'About an hour before bed, dim the lights and put your phone out of reach.',
    'Do one or two slow things, such as a warm shower or an easy book.',
    'Go to bed when your eyes are heavy, not because of the clock.',
  ],
  why: 'Sleep comes when your body is sleepy and your mind has stopped working. A slower hour gives both a chance.',
  stuck: 'Do not turn it into a list to get right. Keep the one part that feels best, and give it a week.',
  skip: 'If you have a baby or work shifts, ten slow minutes are enough. If you gasp in your sleep, see a doctor.',
  basis: CBTI, later: true,
};
const worryTime: PracticeGuide = {
  steps: [
    'Choose 15 minutes later today for worrying, not close to bedtime.',
    'When a worry comes early, write down two or three words and go back to what you were doing.',
    'At your worry time, read the list. Plan one step for anything you can change, and let the rest go for today.',
  ],
  why: 'A worry is easier to put down when it has a time of its own. Many are smaller, or gone, by the time you get there.',
  stuck: 'If worries keep pushing in, that is normal in the first week. Write the words down again each time. It is the coming back that you are practising.',
  skip: 'If the worry is about someone being in danger, do not put it off. Get help now.',
  basis: WORRY, later: true,
};
const oneThing: PracticeGuide = {
  steps: [
    'Pick one thing that takes under five minutes, such as rinsing the cups.',
    'Do only that. Put your phone down while you do it.',
    'Stop and notice that it is done. Then rest, or do one more.',
  ],
  why: 'Low mood waits for energy before it starts. Starting small often brings a little of that energy with it.',
  stuck: 'Make it smaller: one cup, not the sink. Two minutes still count.',
  skip: 'If you are ill or worn out, rest is the right thing. If you have felt this way for two weeks or more, tell a doctor or therapist.',
  basis: ACTIVATION,
};
const savour: PracticeGuide = {
  steps: [
    'Choose one pleasant thing you are about to have anyway: a hot drink, sun on your face, a song.',
    'Slow down. Notice what you see, smell, hear and feel.',
    'Stay with it for three more breaths than you normally would.',
  ],
  why: 'Good moments pass quickly when you are low or busy. Staying a little longer gives them time to reach you.',
  stuck: 'If you feel nothing, that can be part of low mood, not a failure. Notice one plain detail, such as the warmth, and leave it there.',
  skip: 'If slowing down brings up painful memories, choose something active instead, such as a walk.',
  basis: POSITIVE,
};
const threeThings: PracticeGuide = {
  steps: [
    'Think of three things from today that were good, or less bad. Small ones count.',
    'For each one, say what part you or someone else played in it.',
    'Stay with the best one for a moment before you move on.',
  ],
  why: 'A tired or low mind keeps the bad parts of a day and drops the rest. This puts some of the rest back.',
  stuck: 'If nothing comes, name one thing that was bearable. Two or three times a week can work better than every day.',
  skip: 'If it feels like pretending, or makes you feel guilty, leave it out. You do not have to be grateful for something that hurt you.',
  basis: POSITIVE,
};

export const PRACTICE_GUIDES: Record<string, PracticeGuide> = {
  'Same Wake-Up Time': {
    steps: [
      'Pick a time you can keep every day, weekends too.',
      'Get up when the alarm goes, even after a bad night.',
      'Get daylight soon after. A window works if you cannot go out.',
    ],
    why: 'Your body clock is set by your morning, not your evening. A steady morning helps you feel sleepy at about the same time each night.',
    stuck: 'The first few days can feel worse. That is common. Keep the time, and go to bed when you feel sleepy, not just tired.',
    skip: 'If you work nights, have a new baby, or have bipolar disorder or epilepsy, ask your doctor or therapist what fits you.',
    basis: CBTI, later: true,
  },
  'Wind-Down Hour': windDown,
  'Wind-Down for Sleep': windDown,
  'Back to Bed Rule': {
    steps: [
      'If you have been awake for what feels like 20 minutes, get up. Do not check the clock.',
      'Sit somewhere with low light and do something quiet and a little dull.',
      'Go back to bed when your eyes are heavy. Do it again if you need to.',
    ],
    why: 'Hours of lying awake teach your body that bed is for being awake. Getting up breaks that link, and going back sleepy builds a better one.',
    stuck: 'It can mean less sleep for the first few nights. Put a blanket and a book ready in the evening, so getting up is easier.',
    skip: 'If getting up at night is not safe for you, because of falls, pain, pregnancy or dizziness, stay in bed and listen to something calm. If you have bipolar disorder or epilepsy, ask your doctor first.',
    basis: CBTI, later: true,
  },
  'Body Scan for Sleep': {
    steps: [
      'Lie down comfortably. Bring your attention to your feet and let them go heavy.',
      'Move slowly upwards: legs, belly, chest, hands, arms, shoulders, face.',
      'When your mind wanders, go back to the last part you remember. There is no need to finish.',
    ],
    why: 'Trying to sleep keeps you awake. Giving your attention something plain to rest on takes the trying away.',
    stuck: 'Do not use it to make sleep come. Think of it as resting. Trying it in the daytime first can help.',
    skip: 'If paying attention to your body makes you anxious or brings back memories, open your eyes and listen to a quiet sound instead.',
    basis: 'Relaxation, one part of treatment for insomnia',
  },
  'Cognitive Shuffle': {
    steps: [
      'Think of an ordinary word, such as “garden”.',
      'For the first letter, picture things that start with it, one at a time: a grape, a goat, a guitar.',
      'When you run out, take the next letter. Lose your place as often as you like.',
    ],
    why: 'Worry needs a story. Pictures that do not belong together give your mind nothing to build one from.',
    stuck: 'If words are hard, picture walking slowly through a place you know well.',
    skip: 'If you have been awake a long time, get up for a while instead.',
    basis: 'Early research on imagery at bedtime. It helps some people, and it is not a treatment for insomnia',
  },
  'Worry Postponement': worryTime,
  'Worry Time': worryTime,
  'What Can I Control?': {
    steps: [
      'Say the worry in one sentence.',
      'Split it: what can I do something about, and what is not up to me?',
      'Do one thing from the first part today. For the second part, say “not mine to solve today”.',
    ],
    why: 'Worry mixes the two together, so everything feels urgent. Separating them shows you where your effort can count.',
    stuck: 'If everything seems out of your control, look for the smallest part that is yours: who you ask, or what you do in the next hour.',
    skip: 'If someone is hurting or controlling you, it is not yours to manage better. Get help from a person.',
    basis: WORRY,
  },
  'Five Senses Reset': {
    steps: [
      'Look around and name five things you can see.',
      'Name four you can touch and three you can hear. Touch or listen to each one.',
      'Name two you can smell and one you can taste. Then notice where your feet are.',
    ],
    why: 'Worry lives in what might happen. Your senses only know what is here now.',
    stuck: 'Go slower, and use detail: not “a chair” but “a green chair with a scratch”.',
    skip: 'If you use it to push every worry away, try “Worry Postponement” instead. If you have a new or strong pain, or cannot breathe well, get medical help.',
    basis: 'Grounding, used in many therapies to come back to the present',
  },
  'Worst, Best, Most Likely': {
    steps: [
      'Say the worst that could happen, then the best that could happen.',
      'Now say what is most likely, going by what has happened before.',
      'Decide how you would handle the most likely one, and who could help.',
    ],
    why: 'Anxiety shows you only the worst ending. Putting the others beside it makes the picture fairer.',
    stuck: 'If the worst still feels most likely, ask yourself what you would tell a friend with the same worry.',
    skip: 'If the worst has already happened to you, this one may hurt. Talk to a therapist about it instead.',
    basis: 'Cognitive therapy for anxiety',
  },
  'Ten-Minute Walk Outside': {
    steps: [
      'Put your shoes on and step outside, before you decide whether you feel like it.',
      'Walk for five minutes, then turn round. Any speed is fine.',
      'When you are back, notice how you feel compared with before.',
    ],
    why: 'Moving, daylight and a change of place each lift mood a little. Together they are one of the most reliable small things you can do.',
    stuck: 'Go as far as the door, or the end of the street. If outside is too much today, stand at an open window for five minutes.',
    skip: 'If it is not safe outside, or moving makes you more ill, choose something indoors. If walking has become a rule you cannot break, talk to someone about it.',
    basis: ACTIVATION,
  },
  'Music Lift': {
    steps: [
      'Start with a song that matches how you feel now.',
      'Then play one that is a little lighter.',
      'Then one that usually moves you. Hum, tap or dance if you want to.',
    ],
    why: 'Going straight to happy music can feel wrong when you are low. Starting where you are lets your mood come along.',
    stuck: 'If sad songs pull you down, skip the first step and start with something neutral.',
    skip: 'If a song belongs to a painful memory, leave it for another day.',
    basis: 'Studies of music and mood. The effects are real but modest',
  },
  'Do One Thing': oneThing,
  'Behavioral Activation': oneThing,
  'Plan One Pleasant Thing': {
    steps: [
      'Think of something you used to enjoy, or that is just pleasant enough.',
      'Choose a day and a time, and tell someone or write it down.',
      'Do it even if you do not feel like it. Notice how you feel afterwards, not before.',
    ],
    why: 'Low mood says “not worth it” before you start. Planning means you do not have to wait for the wish to come back.',
    stuck: 'If you did not enjoy it, that does not mean it failed. Enjoyment often comes back later than doing.',
    skip: 'If your week is already too full, take something out instead of adding this.',
    basis: ACTIVATION, later: true,
  },
  'Savour a Moment': savour,
  'Savouring a Good Moment': savour,
  'Gratitude Three': threeThings,
  'Three Good Things': threeThings,
  'Brain Dump': {
    steps: [
      'Take a piece of paper. For five minutes, write everything that is on your mind, in any order.',
      'Circle the one thing that matters most today.',
      'Write its next step and a time beside it. Put the paper away.',
    ],
    why: 'Your mind can hold only a few things at once, and it keeps repeating the rest so you do not forget. Paper can hold all of it.',
    stuck: 'If the list makes you feel worse, cover everything except the one you circled.',
    skip: 'Not in bed. If you do it at night, do it earlier in the evening, away from your bedroom.',
    basis: 'Research on how writing a plan quiets unfinished tasks',
  },
  'Single-Task Sprint': {
    steps: [
      'Choose one task, and say what “done for now” looks like.',
      'Put your phone in another room and set a timer for 15 minutes.',
      'When something else comes to mind, write it down and go back. Stop when the timer ends.',
    ],
    why: 'Each time you switch, part of your attention stays behind. Fifteen minutes on one thing often does more than an hour of switching.',
    stuck: 'Make it five minutes. If you still cannot begin, the task needs a smaller first step.',
    skip: 'If you have already worked for hours without a break, take the break first.',
    basis: 'Research on switching between tasks',
  },
  'Transition Pause': {
    steps: [
      'When you finish something, write down where you stopped and what comes next.',
      'Stand up, and look out of a window or down the corridor for a minute.',
      'Say what you are starting now, and begin.',
    ],
    why: 'Part of your mind stays with the last thing. A short note and a clear start help it let go.',
    stuck: 'If you have no time, take one breath with your hand on the door.',
    skip: 'Leave it out when you are deep in something that is going well.',
    basis: 'Research on switching between tasks, and on short breaks',
  },
  'Plan Tomorrow Tonight': {
    steps: [
      'Before you finish for the day, write down what is still open.',
      'Choose up to three things for tomorrow, and put a time beside the first one.',
      'Close the notebook. The rest is written down, and it can wait.',
    ],
    why: 'Unfinished things come back to mind less once they have a time.',
    stuck: 'If you never finish your three, choose one. The list was too long, not you too slow.',
    skip: 'Do not do it in bed.',
    basis: 'Research on how writing a plan quiets unfinished tasks', later: true,
  },
  'Permission Slip': {
    steps: [
      'Finish this sentence: “Today I am allowed to…” Choose something small, such as leaving the dishes.',
      'Do it, or leave it undone, on purpose.',
      'Notice any guilt. Let it be there, and carry on anyway.',
    ],
    why: 'If you only rest when everything is done, you never rest. Choosing it on purpose teaches you that nothing falls apart.',
    stuck: 'Ask what you would say to a friend who was this tired. Write that instead.',
    skip: 'If leaving something would put you or someone else at risk, choose something else.',
    basis: 'Self-compassion work, and cognitive behavioural therapy (CBT)',
  },
  'Two-Minute Tidy': {
    steps: [
      'Choose one small place: a chair, a corner of the table, your bag.',
      'Set a timer for two minutes and clear only that.',
      'Stop when it rings, even if you could go on. Look at it for a moment.',
    ],
    why: 'When everything is too much, one finished thing gives you a place to start from.',
    stuck: 'Clear three things and stop. That counts.',
    skip: 'If you are ill or worn out, leave it. A messy room is not an emergency.',
    basis: 'Graded tasks, from cognitive behavioural therapy (CBT)',
  },
  'Midday Check-In': {
    steps: [
      'Stop for a minute, away from your screen if you can.',
      'Ask: am I hungry, thirsty, stiff, or in need of quiet?',
      'Give yourself one of those before you go back.',
    ],
    why: 'Under pressure, you stop noticing what your body needs until it is loud. Catching it at midday is easier than recovering at night.',
    stuck: 'Tie it to something you already do, such as lunch or washing your hands.',
    skip: 'If noticing your body makes you more anxious, look at what is around you instead.',
    basis: 'Research on short breaks. They ease tiredness a little',
  },
  'Stretch and Reset': {
    steps: [
      'Stand up, or sit tall if you cannot stand.',
      'Slowly roll your shoulders, turn your head from side to side, and reach your arms up.',
      'Walk to another room and back, or look at something far away.',
    ],
    why: 'Short breaks from sitting ease tiredness. They work better when you leave what you were doing.',
    stuck: 'Put a glass of water in another room, so you have to get up.',
    skip: 'Skip any movement that hurts, or that a doctor told you to avoid.',
    basis: 'Research on short breaks. They ease tiredness a little',
  },
  'Short Muscle Relaxation': {
    steps: [
      'Sit or lie down. Tighten your hands into fists for five seconds, then let go for ten.',
      'Do the same with your shoulders, your face, your stomach and your legs.',
      'Stay still for a minute and notice what feels heavier or warmer.',
    ],
    why: 'Stress keeps muscles tight without you noticing. Tightening them first makes it easier to feel them let go.',
    stuck: 'Choose only your shoulders, and do them three times.',
    skip: 'Do not tighten anything that is injured or painful. Never do this while driving.',
    basis: 'Progressive muscle relaxation',
  },
  'End the Day Kindly': {
    steps: [
      'Say one thing you did today that took effort, even if nobody saw it.',
      'Name one thing you can leave until tomorrow.',
      'Say to yourself: “That is enough for today.”',
    ],
    why: 'A tired mind lists what is not done. This puts the rest of the day back in.',
    stuck: 'If you can think of nothing, getting through the day is the thing.',
    skip: 'If evenings are when dark thoughts come, talk to someone instead. Get help now is always open.',
    basis: 'Self-compassion work',
  },
  'Cool Down Count': {
    steps: [
      'Put down what you are holding, and sit or lean against something.',
      'Breathe in gently, then breathe out for longer than you breathed in. Count that as ten.',
      'Count each breath out, down to one. Then ask yourself: do I still want to say it?',
    ],
    why: 'It is hard to stay furious in a body that is slowing down. Counting also keeps your mind off your next reply.',
    stuck: 'If you lose count, start again from ten. If you are still boiling at one, do it again somewhere else, away from the person.',
    skip: 'If watching your breath makes you feel worse, count the tiles or the cars instead. If you are in danger, get away first.',
    basis: ANGER,
  },
  'Anger Thermometer': {
    steps: [
      'Ask yourself where you are: cool, warm, hot or boiling.',
      'If you are warm, slow down and speak more quietly.',
      'If you are hot or boiling, stop talking. Say when you will be back, and go somewhere calmer.',
    ],
    why: 'Most of us notice anger only when it is boiling. Warm is the point where you can still choose easily.',
    stuck: 'If you go straight to boiling, check at quiet times too, such as before you go home. You may have been warm all day.',
    skip: 'If you are being threatened or hurt, your anger is not the problem to solve. Get somewhere safe.',
    basis: ANGER,
  },
  'Physical Release': {
    steps: [
      'Get away from what made you angry, and move gently: walk, climb some stairs, shake out your arms.',
      'Look around you while you move. If the argument starts up again in your head, name five things you can see.',
      'Slow down for the last minute. Then decide whether anything still needs to be said.',
    ],
    why: 'Anger gets your body ready to act. Easy movement gives it something to do while the anger goes down.',
    stuck: 'Hitting a pillow or running hard feels good, but on average it does not lower anger. Go slower, or do something playful, such as kicking a ball about.',
    skip: 'Do not drive to calm down. If moving hurts, breathe out slowly and loosen your hands and jaw instead.',
    basis: ANGER,
  },
  'What Lies Underneath': {
    steps: [
      'Say what you are angry about, in one sentence.',
      'Imagine the anger turned down. What else is there: hurt, fear, shame, tiredness?',
      'Finish this sentence: “What I need is…”',
    ],
    why: 'Anger tells you that something matters. The feeling underneath often tells you what it is.',
    stuck: 'You may find only anger, and that is a fair answer. Ask what was unfair, and what you would like to be different.',
    skip: 'If you are still boiling, calm down first and come back to this later.',
    basis: 'Emotion-focused therapy',
  },
  'Six-Minute Catch-Up': {
    steps: [
      'Sit down with someone close, or ring them. Put your phone out of sight.',
      'Ask one real question, such as “What was the hardest part of today?” Then listen for three minutes without solving anything.',
      'Now tell them something about your own day that you would normally leave out.',
    ],
    why: 'People drift apart when they only talk about shopping and lifts. A few minutes of real attention, most days, helps you stay close.',
    stuck: 'If they say “fine”, answer the question yourself first. It is easier to open up to someone who already has.',
    skip: 'Leave it if one of you is exhausted or upset. Six minutes tomorrow is better than six bad ones tonight.',
    basis: COUPLES,
  },
  'Start Softly': {
    steps: [
      'Pick one small thing that bothers you, not the whole list.',
      'Put it in this order: what happened, how it was for you, what you would like.',
      'Take out “always” and “never”, and say it at a calm moment.',
    ],
    why: 'How a hard talk begins has a lot to do with how it ends. A gentle start gives the other person less to defend against.',
    stuck: 'If it still sounds like an accusation, begin with “I” and say one feeling. “I felt alone on Saturday” is hard to argue with.',
    skip: 'If you are afraid of how this person will react, do not raise it. Talk to a domestic abuse service or someone safe.',
    basis: COUPLES,
  },
  'Say What You Noticed': {
    steps: [
      'Think of something a person did for you this week, however small.',
      'Tell them what it was, and what it meant to you.',
      'Stop there. Do not add a request, or a “but”.',
    ],
    why: 'Feeling noticed brings people closer, and couples who feel grateful tend to feel better about each other the next day.',
    stuck: 'If it feels awkward to say, send it as a message. One sentence is enough.',
    skip: 'If someone treats you badly, you do not have to look for something to thank them for.',
    basis: 'Research on gratitude in close relationships',
  },
  'Repair a Small Rift': {
    steps: [
      'Think of a recent moment when you were short with someone.',
      'Say what you did, without “but”: “I snapped at you this morning. I am sorry.”',
      'Say what you will do next time. Then let them answer when they are ready.',
    ],
    why: 'Everyone gets it wrong with the people they love. Going back soon stops a small hurt from turning into distance.',
    stuck: 'If you want to explain why, wait. Being sorry first, and explaining later if they ask, works better.',
    skip: 'Do not apologise to keep yourself safe, or for something that was done to you. Get support instead.',
    basis: 'Research on what makes an apology work',
  },
  'Ten Minutes They Lead': {
    steps: [
      'Put your phone in another room, and tell your child that you have ten minutes just for them.',
      'Let them choose and lead. Say what you see, such as “You made it really high”, and leave out teaching and correcting.',
      'Finish warmly, and tell them when the next time is.',
    ],
    why: 'Children look for attention in all sorts of ways. When they can count on some of it every day, they often have less need to fight for it.',
    stuck: 'If you get bored, that is normal. Try to find out one new thing about how they think. With a teenager, sit down next to whatever they are doing.',
    skip: 'If you are furious or worn out, wait. Five kind minutes tomorrow are better.',
    basis: PARENTING,
  },
  'Pause at the Door': {
    steps: [
      'Stop before you go in. If you work at home, stop before you leave your desk.',
      'Notice what you are bringing with you, such as a bad meeting or a sore head.',
      'Decide how you want to greet the first person you see. Then go in, and do only that.',
    ],
    why: 'It is easy to bring the day home and hand it to the first person who speaks. One minute in between gives you a choice.',
    stuck: 'If someone is on you before your coat is off, say hello first and then ask for five minutes.',
    skip: 'If you are afraid of what is behind the door, this is not the right practice. Talk to a domestic abuse service.',
    basis: 'Recovery from work stress',
  },
  'Name It for Them': {
    steps: [
      'First make sure that everyone is safe, and get down to their height.',
      'Say what you see in a few words: “You are angry that it is time to stop.”',
      'Keep the limit, kindly: “You can be angry. I will not let you hit.” Then stay close.',
    ],
    why: 'Young children feel things before they have words for them. Hearing the word from you helps them learn it, and shows that you understood.',
    stuck: 'If it makes them angrier, stop talking and just stay there. The words can come later.',
    skip: 'If you are about to shout, look after yourself first. Put them somewhere safe, and step away for a minute.',
    basis: PARENTING,
  },
  'One Good Thing Today': {
    steps: [
      'Think of one moment today when you were kind, patient or simply there.',
      'Write it down in one sentence, exactly as it happened.',
      'If there is something to put right, write down one sentence for tomorrow. Then let today be over.',
    ],
    why: 'After a hard day, your mind plays back the moment you shouted. The other moments happened too, and they are worth remembering.',
    stuck: 'If you cannot find one, look smaller. They ate something. You came when they called.',
    skip: 'If most days feel hopeless, do not only write. Tell your doctor, health visitor or therapist.',
    basis: POSITIVE,
  },
  'Grief Check-In': {
    steps: [
      'Stop for a moment, and ask yourself how grief is today: quiet, near, or very close.',
      'Notice where you feel it, such as in your throat, your chest or your legs.',
      'Ask what you need: to feel it for a while, or to have a rest from it. Then do one small thing for that.',
    ],
    why: 'Grief changes from day to day. If you notice what kind of day it is, you can ask less of yourself when it is a hard one.',
    stuck: 'If you feel nothing, that is an answer too. Numb days are common, and they do not mean you have stopped caring.',
    skip: 'If you are thinking about ending your life, or about being with them, do not sit with this alone. Use Get help now.',
    basis: GRIEF,
  },
  'Light a Candle': {
    steps: [
      'Light a candle, or do another small thing that suits you, such as opening a window or putting out their cup.',
      'Say their name. Tell them one thing about your day, or remember one thing about them.',
      'When you are ready, blow out the candle, and go and do something ordinary.',
    ],
    why: 'Grief often has no place in the day. A small ritual gives it one, with a beginning and an end.',
    stuck: 'If you feel silly, do it without words. Lighting it is enough.',
    skip: 'Do not leave a candle burning when you go to bed or leave the room. If it hurts too much today, leave it.',
    basis: 'Continuing bonds, from grief research',
  },
  'Oscillate Gently': {
    steps: [
      'Ask yourself where you have been this week: mostly with the grief, or mostly keeping busy.',
      'If it was mostly grief, do something ordinary for a while that needs your hands or your head.',
      'If you were mostly busy, take ten minutes for them: a photo, a song, or a talk with someone who knew them.',
    ],
    why: 'Most people move back and forth between grief and ordinary life. Both are part of it, and a break from one makes the other easier to bear.',
    stuck: 'If you feel guilty about the ordinary part, remember that resting from grief is not forgetting.',
    skip: 'In the first days, you do not have to balance anything. Eat, sleep and let people help you.',
    basis: GRIEF,
  },
  'Kind Voice Practice': {
    steps: [
      'Catch one hard sentence that you are saying to yourself, and write it down or whisper it.',
      'Picture a friend in the same spot. What would you say to them, and in what tone?',
      'Say that to yourself, with your own name in front of it.',
    ],
    why: 'Most of us have two voices, one for friends and one for ourselves. You already know how to use the kind one.',
    stuck: 'If kind words feel false, use plain ones: “This is hard, and I am doing what I can.” They only need to be true.',
    skip: 'If the voice says that you should not be here, do not answer it alone. Use Get help now.',
    basis: 'Compassion-focused therapy',
  },
  'Self-Compassion Break': {
    steps: [
      'Say what is there, in plain words: “This hurts”, or “This is a hard moment.”',
      'Remind yourself that other people feel this as well. You are not the only one, and it does not mean that something is wrong with you.',
      'Put a hand on your chest or your arm, and ask yourself what you need to hear. Say it.',
    ],
    why: 'In studies, learning to treat yourself kindly eases low mood, worry and stress. It takes a minute, and you can do it on a bus.',
    stuck: 'If a hand on your chest feels strange, hold a warm cup instead, or press your feet into the floor.',
    skip: 'If kindness brings up a lot of pain, stop, look around the room, and do this one with a therapist.',
    basis: 'Self-compassion, by Kristin Neff',
  },
  'Confident Posture': {
    steps: [
      'Put both feet on the floor, and let your shoulders drop.',
      'Look up from your phone or your shoes, and find three things in the room.',
      'Breathe out slowly, once or twice. Then say your first sentence, a little slower than you want to.',
    ],
    why: 'Standing in a certain way does not make you a different person. But it gets your attention off yourself and onto the room, and that makes it easier to begin.',
    stuck: 'You do not have to feel confident. You only have to say the first sentence.',
    skip: 'If standing hurts, do it sitting or lying down. The slow breath out is the part that matters most.',
    basis: 'Attention and breathing, used in CBT for social nerves',
  },
  'One Kind Message': {
    steps: [
      'Think of someone who did something good for you, today or years ago.',
      'Write what it was, in one or two lines. Be exact: “You waited with me at the hospital.”',
      'Send it, and put your phone away. It does not need an answer.',
    ],
    why: 'We think that people will find a message like this odd. In studies, they were happier to get one than the sender had expected.',
    stuck: 'If nobody comes to mind, think of whoever made your day a bit easier this week. A colleague or a neighbour is fine.',
    skip: 'Do not send it to someone who hurt you, or in order to win someone back.',
    basis: 'Research on getting in touch',
  },
  'One Small Hello': {
    steps: [
      'Choose a place where it is easy: the shop, the lift, the bus stop.',
      'Look up, say hello, and add one small thing, about the weather, the dog or the queue.',
      'Whatever comes back, you have done it.',
    ],
    why: 'It is not only close friends who do us good. On days when people talk to more acquaintances and strangers, they tend to feel that they belong.',
    stuck: 'If your heart is pounding, start with a nod, or with the person at the till. They are used to it.',
    skip: 'Leave it if the place or the person does not feel safe.',
    basis: TIES,
  },
  'Send the First Message': {
    steps: [
      'Pick someone who has crossed your mind lately.',
      'Write two lines: “I thought of you because…”, and one simple question.',
      'Send it before you read it a third time.',
    ],
    why: 'Often both people are waiting for the other one to write. Somebody has to go first, and it is usually welcome.',
    stuck: 'If it has been years, say so in half a sentence: “It has been far too long.” Then carry on.',
    skip: 'If this person has asked you not to write, respect that, and choose someone else.',
    basis: 'Research on getting in touch',
  },
  'Same Place, Same Time': {
    steps: [
      'Choose a place you can reach easily, such as a café, a class, a park or a place of worship.',
      'Go at the same time every week. Sit or stand in about the same spot.',
      'Go four times before you decide. By then, try to know one name.',
    ],
    why: 'We come to like people whom we see again and again. If you always go somewhere new, you are always a stranger.',
    stuck: 'If the first time is awkward, that is normal. You only have to come back.',
    skip: 'If getting out is hard because of illness or money, a weekly online group or phone call works in the same way.',
    basis: 'Research on how friendships form',
  },
  'Be Good Company to Yourself': {
    steps: [
      'Choose something that you would offer a guest: a proper meal, a film, a walk to the nice place.',
      'Prepare it as if someone were coming. Use the good plate. Leave your phone in the other room.',
      'Afterwards, say what was good about it.',
    ],
    why: 'Being alone and being lonely are two different things. Time on your own feels better when you have chosen it, and planned something for it.',
    stuck: 'If it gets sad and quiet, put on a voice: the radio, a podcast or an audiobook.',
    skip: 'If you have been alone for days, you need people more than practice. Ring someone first.',
    basis: 'Research on being alone by choice',
  },
  'Pass Something On': {
    steps: [
      'Think of something that you know or have too much of: a recipe, a plant cutting, a trick for the washing machine.',
      'Ask one person if they would like it.',
      'Give it to them, and let them thank you.',
    ],
    why: 'When you feel lonely, you may think that you have nothing to offer. Being useful to someone reminds you that you do.',
    stuck: 'If you cannot think of anything, ask someone “Can I give you a hand with that?”',
    skip: 'If you are always the one who gives, do the opposite today, and ask for something.',
    basis: 'Research on helping others',
  },
  'Then and Now': {
    steps: [
      'Say today’s date, how old you are, and where you are. Say it out loud if you can.',
      'Find three things around you that were not there then.',
      'Touch one of them, and stay with it until your breath is slower.',
    ],
    why: 'A strong reminder can make your body behave as if it were happening again. Looking for what is different shows it that today is a different day.',
    stuck: 'If words do not work, use your hands. Hold something cold, or put both feet on the floor.',
    skip: 'If you are not safe now, do not calm yourself down. Get to where you are safe, and get help.',
    basis: 'Trauma-focused CBT',
  },
  'Know Your Exits': {
    steps: [
      'When you come into a room, look around it slowly.',
      'Notice the door, and choose a seat where you feel all right.',
      'Tell yourself “I can leave if I want to.” Then look at something you like, and stay with that.',
    ],
    why: 'It is easier to stay somewhere when you know that you can go. One calm look is enough. You do not have to keep watch.',
    stuck: 'If your eyes keep going back to the door, ask yourself what you can hear. Then name three colours.',
    skip: 'If checking takes longer and longer, or you cannot go anywhere without it, leave this one out, and talk to a therapist.',
    basis: 'Grounding, from trauma therapy',
  },
  'Soothing Touch': {
    steps: [
      'Try out what feels good: a hand on your cheek, your arms around yourself, or your hands around a warm cup.',
      'Stay with it for a few breaths, and feel how warm it is.',
      'Remember the one you liked best. You can do it anywhere, and nobody will notice.',
    ],
    why: 'Warmth and gentle pressure can calm the body, even when they come from your own hand.',
    stuck: 'If it feels silly, use a blanket, a scarf or a cushion instead.',
    skip: 'If touch brings back bad memories, leave it out. Look out of the window or listen to music.',
    basis: 'Self-compassion',
  },
  'Press and Release': {
    steps: [
      'Keep your eyes open. Press your feet into the floor for five seconds, and let go.',
      'Now press your palms together for five seconds, and let go.',
      'Do it five times. Notice the difference between tight and loose.',
    ],
    why: 'When you are frozen or far away, using your muscles can help you to feel your body again, and where it is.',
    stuck: 'If you hardly feel anything, stand up and push against a wall.',
    skip: 'Leave out any part that is painful or injured, and stop if it brings back memories.',
    basis: 'Grounding, from trauma therapy',
  },
  'Hand on Heart': {
    steps: [
      'Put a hand on your chest, or wherever it feels good.',
      'Feel the warmth, and let your breath go out a little longer than it came in.',
      'Say something that is true and kind, such as “This is hard, and I am here.”',
    ],
    why: 'When you are upset, the first impulse is often to be hard on yourself. This gives you a moment before that starts.',
    stuck: 'If you cannot find a kind sentence, just say what is there: “I am sad.”',
    skip: 'If you have chest pain, do not breathe it away. Get medical help.',
    basis: 'Self-compassion',
  },
  'Skip the Replay': {
    steps: [
      'Write down one thing that went well, and one that you would do differently.',
      'Say, “I have looked at it. That is enough.”',
      'When it starts again, do something with your hands: wash up, fold, water the plants.',
    ],
    why: 'Going over a conversation feels like working on it. But after the first time you seldom find anything new. You only feel worse.',
    stuck: 'If something really does need putting right, do that: one short message. Then it is finished.',
    skip: 'If it was threatening or abusive, do not skip it. Tell someone about it.',
    basis: 'CBT for rumination',
  },
  'Choose One Thing': {
    steps: [
      'Look for something small that you can decide right now: tea or water, which song, which chair.',
      'Choose without weighing it up for long.',
      'Say “I am choosing this” while you do it.',
    ],
    why: 'When a lot is decided over your head, small choices remind you that you still have a say.',
    stuck: 'If you cannot choose, toss a coin. Notice if you hoped that it would land on the other side.',
    skip: 'If somebody else decides what you eat, wear or spend, it is not practice that you need, but support. Use Get help now.',
    basis: 'Trauma-informed care',
  },
  'Evidence Log': {
    steps: [
      'In the evening, write down one thing that you managed today.',
      'Add how you did it: “I rang, although my voice was shaking.”',
      'When doubt comes, read the last five.',
    ],
    why: 'Doubt has an excellent memory for everything that went wrong. This is the other half of the record.',
    stuck: 'If nothing comes to mind, ask what would not have happened without you today.',
    skip: 'If it turns into a list of achievements, write down something kind instead.',
    basis: 'CBT for low self-esteem',
  },
  'Be Seen Being Ordinary': {
    steps: [
      'Choose something harmless, such as asking the way when you know it, or dropping your keys.',
      'Do it without explaining or saying sorry.',
      'Look at what people really do.',
    ],
    why: 'Most of us think that others notice our mistakes far more than they do. You only believe it once you have seen it.',
    stuck: 'If it is too much, start where nobody knows you.',
    skip: 'Nothing that puts anybody in danger, costs money or makes fun of others.',
    basis: 'Behavioural experiments, from CBT',
  },
  'Celebrate a Small Win': {
    steps: [
      'Think of one thing that you got done today, however small.',
      'Stay with it for three breaths before you go on to the next thing.',
      'Tell someone about it, or tell yourself out loud.',
    ],
    why: 'If you are strict with yourself, you tick things off and rush on. The good part never arrives. Three breaths are enough for it to arrive.',
    stuck: 'If you hear “That was nothing”, answer, “It was still me who did it.”',
    skip: 'On a really bad day it is enough to have got through it. That is the win.',
    basis: 'Behavioural activation',
  },
  'Never Miss Twice': {
    steps: [
      'You missed a day. Say “That was yesterday”, and leave it there.',
      'Do the smallest version today: one minute, one page, one stretch.',
      'Then stop, with a clear conscience.',
    ],
    why: 'One missed day hardly changes anything. What often ends a habit is the thought that it is all over now.',
    stuck: 'If you keep missing it, the habit is too big, or the time of day is wrong. Change that, and not yourself.',
    skip: 'If you are ill or worn out, rest. A habit can wait for a week.',
    basis: 'Research on how habits form',
  },
  'What Is Mine to Do Today': {
    steps: [
      'Write down everything that is on your mind, just as it comes.',
      'Circle what you can do something about today. Leave the rest.',
      'Do one of the circled things. Write a day next to the others.',
    ],
    why: 'In your head everything seems equally urgent. On paper you can see how little of it is for today.',
    stuck: 'If nothing can be circled, then today is for waiting. Do something that is good for you.',
    skip: 'If the list frightens you, ask somebody to look at it with you.',
    basis: 'Problem-solving therapy',
  },
  'Five-Step Problem-Solving': {
    steps: [
      'Write the problem down as one sentence: what, when, with whom.',
      'List five ways out, silly ones too. Do not judge them yet.',
      'Choose one, do the first step today, and look at it again in a week.',
    ],
    why: 'In your head, a problem is a fog. On paper it has edges, and you can take hold of it somewhere.',
    stuck: 'If you cannot think of any way out, ask what you would tell a friend, or ask a friend.',
    skip: 'If nothing can be done about it, this is not the right practice. Go for something that comforts you.',
    basis: 'Problem-solving therapy',
  },
  '3-Minute Breathing Space': {
    steps: [
      'For one minute, notice what is there: thoughts, mood, body. You do not have to change it.',
      'For one minute, follow only your breath.',
      'For one minute, feel your whole body again, and then go back to what is next.',
    ],
    why: 'It interrupts the rush. You do not come out of it relaxed, but you do come out of it awake.',
    stuck: 'If the breath makes you uneasy, feel your feet on the floor instead.',
    skip: 'If you feel far away or unreal when you look inwards, look around the room, and name what you see.',
    basis: 'Mindfulness-based cognitive therapy',
  },
  'Speak Up Once': {
    steps: [
      'Before the meeting or the meal, write down one sentence that you want to say, or one question.',
      'Say it in the first ten minutes. The longer you wait, the bigger it gets.',
      'Afterwards, write down what happened. Not how you sounded.',
    ],
    why: 'Each time that you wait, your silence proves to you that you had nothing to say. One sentence is enough to break that.',
    stuck: 'If your voice shakes, let it shake. Speak a little slower, and to one friendly face.',
    skip: 'If you are punished for speaking up, the problem is not your confidence. Get advice first.',
    basis: 'Behavioural experiments, from CBT',
  },
  'Morning Intention': {
    steps: [
      'Before you pick up your phone, ask, “How do I want to be with people today?”',
      'Choose one word: patient, honest, slow, brave.',
      'Think of one moment today when you will need it.',
    ],
    why: 'A to-do list says what you will do. This says who you will be while you do it, and that is often what stays with you.',
    stuck: 'If no word comes, take yesterday’s.',
    skip: 'On a very bad morning, the only intention is to get up. That will do.',
    basis: 'Acceptance and commitment therapy',
  },
  'Power of Small Brave Acts': {
    steps: [
      'Choose something that makes your stomach flutter a little. A little, not a lot.',
      'Do it today, before you have thought about it for too long.',
      'Then ask yourself, “What do I know now that I did not know this morning?”',
    ],
    why: 'We often wait for confidence, so that we can begin. It mostly works the other way round. First you do it, shaking, and then the confidence comes.',
    stuck: 'If you keep putting it off, halve it.',
    skip: 'Brave does not mean dangerous. If somebody could hurt you, do not practise on them.',
    basis: 'Exposure, from CBT',
  },
  'Emotion Naming': {
    steps: [
      'Stop, and ask, “What is this?”',
      'Look for a word that fits better than “bad” or “stressed”: hurt, envious, disappointed, lonely.',
      'Say, “I notice that I am disappointed.” Then leave it there.',
    ],
    why: 'A feeling without a name is everywhere. As soon as it has one, it has a size as well.',
    stuck: 'If you cannot find a word, start with the body: tight, heavy, hot, empty.',
    skip: 'You do not have to dig. If a lot comes up at once, open your eyes and look around the room.',
    basis: 'Research on putting feelings into words',
  },
  'RAIN Technique': {
    steps: [
      'Recognise what is there, and allow it to be there for a moment.',
      'Look at it with interest: where is it in your body, and what does it need?',
      'Be kind to it. Put a hand on your chest, and say something you would say to a friend.',
    ],
    why: 'Most of us either fight a feeling or drown in it. This is the third way: you sit down beside it.',
    stuck: 'If you slip into brooding, go back to the body. What do you feel there right now?',
    skip: 'If memories come up that overwhelm you, stop and ground yourself. Do that part with a therapist.',
    basis: 'Mindfulness and self-compassion',
  },
  'Opposite Action': {
    steps: [
      'Name the feeling, and what it wants you to do.',
      'Ask, “Would that help me tomorrow?” If not, choose the opposite.',
      'Do it completely, with your posture, voice and face.',
    ],
    why: 'What you do goes back into the feeling. If you hide, the shame grows. If you go in with your head up, it often shrinks.',
    stuck: 'If the whole opposite is too much, do it for five minutes.',
    skip: 'If the feeling fits the facts, such as fear of someone who is dangerous, do not act against it.',
    basis: 'Dialectical behaviour therapy (DBT)',
  },
  'TIPP Skills': {
    steps: [
      'Cold: hold a cool cloth or cold water against your face for about half a minute.',
      'Move hard for a few minutes: climb stairs, run on the spot.',
      'Then breathe out slowly, for longer than you breathe in, until your shoulders drop.',
    ],
    why: 'When a feeling is at its highest, you cannot talk to it. But you can reach it through the body.',
    stuck: 'One of the three is enough. Choose the one that you can do right here.',
    skip: 'Leave out the cold and the hard exercise if you have a heart problem, are pregnant, or have or had an eating disorder. Ask your doctor first.',
    basis: 'Dialectical behaviour therapy (DBT)',
  },
  'Emotional Scaling': {
    steps: [
      'Imagine your feeling as weather. Is it drizzle, a proper shower or a storm?',
      'Do something small for ten minutes, such as walking or washing up.',
      'Look again. Has the weather changed?',
    ],
    why: 'In the middle of a strong feeling, it seems as if it will always be like this. When you check again, you see that it moves.',
    stuck: 'If it has not changed, that is not a failure. Check again in an hour.',
    skip: 'If the storm has been going on for days, do not just watch it. Tell someone.',
    basis: 'Cognitive behavioural therapy (CBT)',
  },
  'Distress Tolerance: ACCEPTS': {
    steps: [
      'Choose something that fills your hands or your head: a puzzle, cleaning, a phone call.',
      'Do it for twenty minutes, completely.',
      'Then ask, “Can I deal with it now, or do I need another round?”',
    ],
    why: 'Not everything can be solved at two in the morning. Sometimes the job is to get through the night without making it worse.',
    stuck: 'If your thoughts keep wandering back, take something that needs more attention, or something with other people.',
    skip: 'This is a bridge, and not a home. If you distract yourself every day, look at what is underneath with someone.',
    basis: 'Dialectical behaviour therapy (DBT)',
  },
  'Urge Surfing': {
    steps: [
      'Notice where you feel the urge: mouth, hands, stomach.',
      'Watch it like a wave: it rises, it is at the top, it gets flatter. You do not have to do anything.',
      'Breathe with it, until it is smaller. This often takes less than half an hour.',
    ],
    why: 'An urge feels as if it will keep growing until you give in. It does not. It breaks by itself, and it is a little weaker each time.',
    stuck: 'If it gets too strong, leave the place where you are, and ring somebody.',
    skip: 'If you have been drinking a lot every day, do not stop suddenly without a doctor. It can be dangerous.',
    basis: 'Relapse prevention (Marlatt)',
  },
  'Values Clarification': {
    steps: [
      'Think of someone you admire. What is it about them, apart from success?',
      'Write down three words that you would like people to use about you.',
      'Choose one, and do one thing today that fits it.',
    ],
    why: 'When you know what matters to you, you have to decide less. A lot of things fall away on their own.',
    stuck: 'If only “should” comes up, ask, “Would I want that if nobody ever found out?”',
    skip: 'If you feel very low, nothing may seem important. That is the low mood. Get help with that first.',
    basis: 'Acceptance and commitment therapy (ACT)',
  },
  'Routine Anchoring': {
    steps: [
      'Choose something that you do every day anyway, such as making coffee.',
      'Attach the new thing to it: “While the coffee is running, I stretch.”',
      'Do it in the same place and in the same order each time.',
    ],
    why: 'You do not have to remember it, and you do not have to feel like it. The coffee reminds you.',
    stuck: 'If you forget it, the anchor is not firm enough. Choose one that really does happen every day.',
    skip: 'Only attach one thing at a time.',
    basis: 'Research on how habits form',
  },
  'After Something You Already Do': {
    steps: [
      'Finish the sentence, “After I have ..., I will ...”',
      'Make the second part tiny: one glass of water, two lines, one minute.',
      'Put what you need for it exactly where the first thing happens.',
    ],
    why: 'Plans with a “when” and a “then” are carried out far more often than good intentions.',
    stuck: 'If it does not work after a week, move it to another place in your day.',
    skip: 'If it feels like one more duty, leave it out. You have enough of those.',
    basis: 'Research on if-then plans',
  },
  'Anchor in the Body': {
    steps: [
      'Press your feet firmly into the floor, and stretch your back.',
      'Say to yourself, “Here is a strong feeling, and here is my body around it.”',
      'Look around. Name three things that you can see, and go on with what you were doing.',
    ],
    why: 'An anchor does not stop the storm. It keeps you from being carried away while the storm goes past.',
    stuck: 'If sitting still makes it worse, do it standing up or walking.',
    skip: 'If you often lose touch with where you are, talk to a therapist about it.',
    basis: 'Acceptance and commitment therapy (ACT)',
  },
  'Neutral Mirror': {
    steps: [
      'Stand at arm’s length from the mirror, in ordinary light.',
      'Describe what you see as if for a drawing: colours, lines, shapes. Leave out good and bad.',
      'Look at the whole of you once, and then walk away.',
    ],
    why: 'In front of the mirror we often look only for the one thing we dislike. Looking at everything, calmly, makes that one thing smaller again.',
    stuck: 'If a mean word comes up, put a plain one in its place: “ugly” becomes “round” or “red”.',
    skip: 'Leave this out if you have or had an eating disorder, or cannot get away from the mirror. Do it with a therapist.',
    basis: 'Mirror work from CBT for body image',
  },
  'Clothes That Fit Today': {
    steps: [
      'Take out the clothes that pinch or that you keep for another body.',
      'Put them in a bag, out of sight. You do not have to throw anything away.',
      'Put on something that you can sit, breathe and eat in.',
    ],
    why: 'A waistband that cuts in comments on you all day. Something that fits lets you forget your body for a while.',
    stuck: 'If the wardrobe is too much, start with one drawer.',
    skip: 'If getting dressed regularly makes you cry or stay at home, tell someone about it.',
    basis: 'CBT for body image',
  },
  'Tidy Your Feed': {
    steps: [
      'Scroll for two minutes, and watch your mood.',
      'Mute whatever made you feel smaller. You do not need a reason.',
      'Follow one thing that has nothing to do with bodies: birds, bread, trains.',
    ],
    why: 'You did not choose most of what you see. After this, a little more of it is yours.',
    stuck: 'If you are afraid of offending a friend, mute them. They will not be told.',
    skip: 'If you keep looking for pictures that hurt you, or for tips on losing weight, please talk to someone.',
    basis: 'Research on social media and body image',
  },
  'What My Body Did': {
    steps: [
      'In the evening, think back through your day from the feet up.',
      'Name three things your body made possible.',
      'Say “thank you”, or simply “noted”.',
    ],
    why: 'You practise looking at your body from inside, as something that you live in, and not as something that others look at.',
    stuck: 'If it was a bad day for your body, small things count: breathing, blinking, holding a cup.',
    skip: 'If you are angry with your body because it is ill, you may be. Leave it for today.',
    basis: 'Research on what the body can do',
  },
  'Breathing with Pain': {
    steps: [
      'Make yourself as comfortable as you can.',
      'Breathe in gently, and breathe out slowly, as if through a straw.',
      'With each breath out, let go of one place that does not hurt: forehead, hands, tongue.',
    ],
    why: 'Pain makes us tense, and tension makes pain worse. You cannot order the pain to go, but you can loosen what has tightened around it.',
    stuck: 'If you notice the pain more, look at something in the room and only count the breaths out.',
    skip: 'New or very strong pain, or pain in the chest, needs a doctor now.',
    basis: 'Pain management programmes',
  },
  'Pacing Check': {
    steps: [
      'Stop in the middle of what you are doing.',
      'Ask, “Could I still do this if today were a bad day?”',
      'If not, stop now, or cut the rest in half.',
    ],
    why: 'The body often reports too late. A short check in between catches you before you have to pay for it.',
    stuck: 'Set a quiet alarm. Once you are in the middle of it, you will not think of it by yourself.',
    skip: 'With ME/CFS or long Covid, stay below your limit even if you feel well.',
    basis: 'Pacing, from pain and fatigue care',
  },
  'Notice What Is Not Pain': {
    steps: [
      'Say, “There is pain there.” You do not have to like it.',
      'Look for a place that feels neutral or pleasant: an earlobe, a warm foot.',
      'Stay there for a few breaths. Go back and forth between the two if you like.',
    ],
    why: 'Pain pulls all your attention to itself. It does not go away through this, but it becomes one thing among several.',
    stuck: 'If nothing feels neutral, take something outside of you: the blanket, a sound.',
    skip: 'If going inwards makes it worse, stop, and do something with your eyes open.',
    basis: 'Mindfulness for long-term pain',
  },
  'Gentle Movement': {
    steps: [
      'Choose a movement that you like and that feels safe: circling your shoulders, walking to the corner.',
      'Do half of what you think you can do.',
      'Notice how it feels while you are doing it, and an hour later.',
    ],
    why: 'If you are afraid of pain, you move less, and then you get stiffer. Small movements that go well give you back some trust.',
    stuck: 'If it hurts a little more for a short time, that is often harmless. If it lasts until the next day, do less.',
    skip: 'Ask your doctor first after an operation or injury, with a heart problem, or if exercise makes you ill for days afterwards.',
    basis: 'NICE guideline on long-term pain',
  },
  'Make It Harder': {
    steps: [
      'Pick one habit, and ask what the last step before it is.',
      'Put something in the way there: log out, another room, a locked drawer.',
      'Decide what is easy to reach instead.',
    ],
    why: 'An urge is often short. An obstacle of one minute is sometimes all it takes.',
    stuck: 'If you keep going round the obstacle, ask somebody else to look after the key, the card or the password.',
    skip: 'If you drink a lot every day or take tranquillisers, do not stop suddenly. Ask a doctor first.',
    basis: 'Relapse prevention, and behaviour change research',
  },
  'Hungry, Angry, Lonely, Tired': {
    steps: [
      'When something pulls at you, stop at the door.',
      'Ask, “Am I hungry, angry, lonely or tired?”',
      'Look after that first: eat, say it, ring someone, lie down.',
    ],
    why: 'An urge often wears a mask. Behind “I need a drink” there is sometimes “I have not eaten since breakfast”.',
    stuck: 'If it is all four, begin with eating. It is the quickest.',
    skip: 'If you still cannot resist, that is not a failure. Tell somebody today.',
    basis: 'Relapse prevention',
  },
  'Phone-Free First Ten Minutes': {
    steps: [
      'In the evening, charge your phone outside the bedroom.',
      'In the morning, first open the curtains, drink something, and wash your face.',
      'After ten minutes, decide yourself what you will look at.',
    ],
    why: 'Otherwise the first thing you hear in the morning is what other people want from you. For ten minutes it is your day.',
    stuck: 'If you need the alarm, buy a cheap clock.',
    skip: 'If somebody has to be able to reach you, leave the ringer on, and the screen face down.',
    basis: 'Research on limiting phone use',
  },
  'Soft Gaze Reset': {
    steps: [
      'Look straight ahead at one point, without staring.',
      'Without moving your eyes, notice what is at the edges, left and right.',
      'Stay like that for a minute, and breathe out slowly.',
    ],
    why: 'Under stress we look as if through a tube. If you widen your view, a part of the tension often goes as well.',
    stuck: 'If it makes you dizzy, look at something far away through the window instead.',
    skip: 'Do not do this while you are driving.',
    basis: 'Attention and grounding exercises',
  },
  'Humming Reset': {
    steps: [
      'Breathe in through your nose.',
      'Hum as you breathe out, as deep as is comfortable, until the breath is finished.',
      'Five times. Feel where it vibrates.',
    ],
    why: 'You cannot hum and hold your breath. It makes your breath out longer, all by itself.',
    stuck: 'If you are embarrassed, do it under the shower or with the radio on.',
    skip: 'If you get dizzy, breathe normally for a while.',
    basis: 'Slow breathing exercises',
  },
  'Keep One Thing the Same': {
    steps: [
      'Choose one small thing that stays as it always was: the cup, the Sunday call, the walk.',
      'Protect it this week, especially on messy days.',
      'While you are doing it, notice that you are still the same person.',
    ],
    why: 'When everything is moving, you need something to hold on to. It does not have to be big. It only has to come back.',
    stuck: 'If the old thing is no longer possible, begin a new one, and do it three times.',
    skip: 'If you hold on to everything and cannot bear any change at all, talk to someone about it.',
    basis: 'Work on life transitions',
  },
  'Say Goodbye Properly': {
    steps: [
      'Name out loud what is ending.',
      'Say what you will miss, and what you are glad to leave behind.',
      'Do something that marks it: a last walk, a photo, handing back a key.',
    ],
    why: 'Things without an ending go on running in the background. A small ritual closes the door gently.',
    stuck: 'If you missed the goodbye, do it now. A letter that you do not send counts.',
    skip: 'If it was a death or a violent ending, do not do it alone.',
    basis: 'Work on loss and transitions',
  },
  'First Week Kindness': {
    steps: [
      'Ask in the morning, “What am I allowed to do badly today?”',
      'Leave out one thing that can wait.',
      'In the evening, go to bed half an hour earlier than you think you need to.',
    ],
    why: 'When everything is new, even ordinary things use up strength: which switch, which door, which name. You are not weak. You are learning all day long.',
    stuck: 'If others expect more, say, “I am still in my first week.” You can also say that in the fourth.',
    skip: 'If you are not sleeping or eating after some weeks, or cry a lot, talk to a doctor.',
    basis: 'Work on life transitions',
  },
  'Bigger Than Me': {
    steps: [
      'Find something that is much bigger or much older than you: sky, sea, a tree, a cathedral, music.',
      'Look or listen for some minutes. Do not take a photo.',
      'Look at your worry again. Is it the same size?',
    ],
    why: 'Your worries are not unimportant. They only take up less of the picture for a moment.',
    stuck: 'If you cannot get out, take a photo from space or a piece of music, with your eyes closed.',
    skip: 'If it makes you feel lost or worthless and not calm, stop, and ring somebody.',
    basis: 'Research on awe',
  },
  'Do One Thing You Believe In': {
    steps: [
      'Choose one word that matters to you: honest, brave, fair, warm.',
      'Ask, “What would that be, today, in ten minutes?”',
      'Do it, even if nobody sees.',
    ],
    why: 'Values are not in what you think. They are in what you do on a Tuesday.',
    stuck: 'If it feels too big, make it smaller. One sentence can be brave.',
    skip: 'Do not choose anything that puts you in danger.',
    basis: 'Acceptance and commitment therapy (ACT)',
  },
  'A Moment of Prayer or Stillness': {
    steps: [
      'Find a place where nobody will disturb you for five minutes.',
      'Pray, read a few lines that matter to you, or be quiet.',
      'Bring along one worry and one thank you. Then get up slowly.',
    ],
    why: 'You put down for a moment what you cannot solve yourself. Many traditions do that, and you do not have to believe in anything in order to be quiet.',
    stuck: 'If your thoughts wander, that is part of it. Come back to one word or one breath.',
    skip: 'If faith has hurt you, you may leave this one out. If you hear voices that order you to do something, talk to a doctor soon.',
    basis: 'Spiritual and reflective practice',
  },
  'Look Up at the Sky': {
    steps: [
      'Go to a window or outside.',
      'Look up for a whole minute. What is moving?',
      'Drop your shoulders, and only then look at your phone again.',
    ],
    why: 'Your eyes have spent all day on things that are an arm’s length away. Looking far lets them rest, and something else as well.',
    stuck: 'If you only see a grey ceiling of cloud, look for the brightest place.',
    skip: 'Never look straight into the sun.',
    basis: 'Grounding exercises',
  },
  'Mindful Drink': {
    steps: [
      'Hold the cup in both hands. How warm is it?',
      'Take the first three sips without doing anything else.',
      'When your thoughts are gone, come back with the next sip.',
    ],
    why: 'You drink something several times a day anyway. So you do not need any extra time for it.',
    stuck: 'If you forget it, always do it with the same drink, such as the first one in the morning.',
    skip: 'If you do it with alcohol in order to calm down, choose something else, and look at why.',
    basis: 'Mindfulness',
  },
  'Memory Moment': {
    steps: [
      'Take a photo or a thing that belonged to them.',
      'Remember one day exactly: where were you, what were they wearing, what did they say?',
      'Say something to them, out loud or silently.',
    ],
    why: 'You do not have to let go in order to go on living. You may take them with you.',
    stuck: 'If only the last days come, look at a photo from long before that.',
    skip: 'If the memories overwhelm you or are of something terrible, do this with somebody beside you or a therapist.',
    basis: 'Continuing bonds, from grief support',
  },
  'Look Outwards': {
    steps: [
      'When you notice that you are watching yourself, look at the other person.',
      'Find out one thing about them: a colour, a mood, what makes them smile.',
      'Ask a question about what they have just said.',
    ],
    why: 'Shyness turns the camera on you. If you turn it round, there is less of you to worry about, and the other person feels seen.',
    stuck: 'If your thoughts jump back to you, that is normal. Look out again, as often as you need to.',
    skip: 'If someone is making you feel unsafe, look for the exit and not at their face.',
    basis: 'CBT for social anxiety',
  },
  'Stay Five More Minutes': {
    steps: [
      'You want to leave. Check first: am I in danger, or am I nervous?',
      'If you are only nervous, stay for five more minutes. Look at the clock.',
      'Do something simple with your hands: get a drink, carry plates.',
    ],
    why: 'Nerves climb, and then they get tired. If you always leave at the top, you never find out about the way down.',
    stuck: 'If five is too much, take two. Then you may leave, and it still counts.',
    skip: 'Leave at once if somebody is putting pressure on you, or you feel unsafe.',
    basis: 'Graded exposure, from CBT',
  },
  'Boundary Setting': {
    steps: [
      'Notice where it gets too much. Your body often knows first.',
      'Say it in one sentence, without an explanation: “I cannot do that this week.”',
      'Say what will happen if it goes on: “Then I will hang up.” And do it.',
    ],
    why: 'A boundary does not say what the other person has to do. It says what you will do. That is why you can keep to it.',
    stuck: 'If you feel guilty, you are doing something new, and not something wrong. Wait for a day before you take it back.',
    skip: 'If you are afraid of how they will react, do not set it alone. Get advice first.',
    basis: 'Assertiveness training',
  },
  'Assertive "I" Statements': {
    steps: [
      'Say what happened, as a camera would see it: “You came at nine.”',
      'Say what it did to you: “I was worried.”',
      'Say what you would like: “Please send me a message next time.”',
    ],
    why: '“You always...” makes people defend themselves. There is little to argue with in “I was worried.”',
    stuck: 'If it turns into “I feel that you are an idiot”, that is a “you” in disguise. Look for the feeling.',
    skip: 'With someone who uses your feelings against you, it is better to say less.',
    basis: 'Assertiveness training',
  },
  'Asking for What You Need': {
    steps: [
      'Finish this for yourself first: “What I really need is...”',
      'Ask for one thing, with a time: “Could you take the children on Saturday, from ten to twelve?”',
      'Then be quiet, and wait for the answer.',
    ],
    why: 'People often say yes more readily than we expect. But they cannot answer a sigh.',
    stuck: 'If it is hard to say, write it. If they say no, ask, “What would be possible?”',
    skip: 'If asking for something puts you in danger, talk to a helpline or a friend first.',
    basis: 'Assertiveness and interpersonal skills',
  },
  'DEAR MAN': {
    steps: [
      'Write it down first: what happened, how you feel, what you would like, and what is good about it for both of you.',
      'Say it. If they change the subject, calmly say the same thing again.',
      'Have something ready that you could give way on.',
    ],
    why: 'It is a shopping list for difficult conversations. If you have a list, you do not come out with only biscuits.',
    stuck: 'If you forget half of it, keep to one sentence: “I would like...”',
    skip: 'Do not do it in the middle of a row, or if someone has been drinking.',
    basis: 'Dialectical behaviour therapy (DBT) skills',
  },
  'GIVE Skills': {
    steps: [
      'Be gentle: no threats, no eye-rolling.',
      'Be interested. Let them finish, even if you know the end.',
      'Show that you understand it, then make it lighter, with a smile or a softer voice.',
    ],
    why: 'It is for conversations in which the person matters more than being right.',
    stuck: 'If you are too angry to be gentle, take a break and say when you will be back.',
    skip: 'You do not have to be gentle with somebody who hurts you.',
    basis: 'Dialectical behaviour therapy (DBT) skills',
  },
  'Active Listening': {
    steps: [
      'Put your phone away, face down is not away.',
      'Listen in order to understand, and not in order to answer.',
      'Say in your own words what you have heard, and ask, “Is that right?”',
    ],
    why: 'Most of us get answers all day long. Being heard is rarer, and often it is already the help.',
    stuck: 'If a piece of advice is burning on your tongue, ask, “Do you want an idea, or do you want me to listen?”',
    skip: 'If it gets too heavy for you, say so. You do not have to be anybody’s therapist.',
    basis: 'Listening skills from counselling',
  },
  'Validation Practice': {
    steps: [
      'Look for the part of it that you can understand.',
      'Say that part: “Of course you were angry. You had been looking forward to it.”',
      'Leave out the “but”. Count to five.',
    ],
    why: 'Understanding someone does not mean agreeing with them. When people feel understood, they calm down enough to think.',
    stuck: 'If you do not understand anything at all, say, “Tell me more. I want to understand it.”',
    skip: 'You do not have to find a good reason for somebody hurting you.',
    basis: 'Dialectical behaviour therapy (DBT) skills',
  },
  'Loving-Kindness Meditation': {
    steps: [
      'Think of somebody whom it is easy to like. A child, a grandmother, a dog.',
      'Wish them something, silently: “May you be safe. May it be easy for you.”',
      'Then wish the same for yourself, even if it feels stiff.',
    ],
    why: 'You are practising a tone of voice. If you wish others something kind often enough, it becomes easier to speak to yourself like that.',
    stuck: 'If nothing comes when it is your turn, stay with the dog. That counts.',
    skip: 'If you get very sad or old hurt comes up, stop, and look at something in the room.',
    basis: 'Compassion training',
  },
  'Unhooking From a Thought': {
    steps: [
      'Catch the sentence that is dragging you along: “I ruin everything.”',
      'Put this in front of it: “I am having the thought that...”',
      'Say it once more, more slowly, and then do what you were about to do.',
    ],
    why: 'The thought may stay. It only does not get to drive.',
    stuck: 'If it comes back at once, greet it like a neighbour: “Oh, it is you again.”',
    skip: 'If it is a thought of killing yourself, do not practise with it. Tell somebody.',
    basis: 'Acceptance and commitment therapy (ACT)',
  },
  'Cognitive Defusion': {
    steps: [
      'Take a thought that comes often.',
      'Sing it to the tune of “Happy Birthday”, or let a cartoon character say it.',
      'Notice: it is the same sentence. What has changed?',
    ],
    why: 'It is not about making fun of your pain. You hear for a moment that a thought consists of words.',
    stuck: 'If singing feels silly, write the sentence on a piece of paper and look at it from two metres away.',
    skip: 'Do not do it with memories of something terrible. Those need a person.',
    basis: 'Acceptance and commitment therapy (ACT)',
  },
  'Thought Challenging': {
    steps: [
      'Write the thought down, word for word.',
      'Ask, “What speaks for it, and what against it?” Only things that a camera would have seen.',
      'Write a sentence that includes both.',
    ],
    why: 'You are not looking for a nice thought. You are looking for a true one, and that is usually less bad.',
    stuck: 'If you do not find anything against it, ask, “What would I say to a friend?”',
    skip: 'If the thought is true and something really is bad, you do not need another thought. You need help with the thing.',
    basis: 'Cognitive behavioural therapy (CBT)',
  },
  'Decatastrophizing': {
    steps: [
      'What is the worst that could happen? Write it down to the end.',
      'What is the best? And what is the most likely?',
      'If the worst did happen: what would you do on the first day, and who would help?',
    ],
    why: 'Fear stops the film at the worst place. If you let it run on, there is mostly a day after.',
    stuck: 'If you get stuck in the worst, go straight to the question, “Who would help me?”',
    skip: 'If there is a real danger, do not calm yourself down. Make yourself safe.',
    basis: 'Cognitive behavioural therapy (CBT)',
  },
  'Box Breathing': {
    steps: [
      'Look at a window or a door. You will go along its edges.',
      'Up: breathe in while you count to four. Across: hold for four.',
      'Down: breathe out for four. Back: wait for four. Go round four times.',
    ],
    why: 'Even counting gives a racing head something to do, and slower breathing calms the body.',
    stuck: 'If holding is unpleasant, leave it out. In for four and out for four is enough.',
    skip: 'If you feel dizzy, breathe normally. Leave out holding your breath if you are pregnant or have heart or lung problems.',
    basis: 'Research on slow breathing',
  },
  '4-7-8 Breathing': {
    steps: [
      'Breathe out completely, with a “whoosh” if nobody is listening.',
      'In through the nose for four, hold for seven, out through the mouth for eight.',
      'Do it four times, no more. Count as fast as is comfortable.',
    ],
    why: 'A long breath out tells the body that nobody is running.',
    stuck: 'If seven is too long, count faster, or take two, three and four. It is the long breath out that counts.',
    skip: 'Not while driving. Leave out holding your breath if you are pregnant or have heart or lung problems.',
    basis: 'Research on slow breathing',
  },
  'Physiological Sigh': {
    steps: [
      'Breathe in through your nose.',
      'Before you breathe out, take another small sip of air on top.',
      'Let it all out slowly through the mouth, like a tyre. Two or three times.',
    ],
    why: 'You do this by yourself after crying. It takes a few seconds, and nobody at the table notices.',
    stuck: 'If it does nothing, do it for five minutes instead of three breaths.',
    skip: 'If you feel dizzy or your fingers tingle, stop and breathe normally.',
    basis: 'Research on cyclic sighing',
  },
  'Diaphragmatic Breathing': {
    steps: [
      'Put one hand on your chest and one on your belly.',
      'Breathe in so that only the lower hand moves.',
      'Breathe out slowly as if you were cooling soup. Five minutes.',
    ],
    why: 'When you are tense, you breathe at the top, quickly and shallowly. Down below there is more room.',
    stuck: 'It is easier lying down, with a book on your belly. Watch it go up and down.',
    skip: 'If paying attention to your breath makes you anxious, take something outside you, such as sounds.',
    basis: 'Research on slow breathing',
  },
  '5-4-3-2-1 Grounding': {
    steps: [
      'Name five things that you see. The more boring, the better: a socket, a crumb.',
      'Touch four things, and listen for three.',
      'Smell two and taste one. A sip of water counts.',
    ],
    why: 'Fear lives in what might happen. Your senses can only do now.',
    stuck: 'If you lose count, that does not matter. Begin again with things that are blue.',
    skip: 'If you do not know where you are or how you got there more often, talk to a doctor.',
    basis: 'Grounding, used for anxiety and trauma',
  },
  'Body Scan': {
    steps: [
      'Lie down or sit. Leave your eyes open if you prefer.',
      'Go slowly from your toes to your head, and stop for one breath at each place.',
      'You do not have to change anything. “Knee: there. Belly: tight. Aha.”',
    ],
    why: 'You notice sooner what is tense, before it becomes a headache.',
    stuck: 'If you wander off, go back to the last place that you remember. If you fall asleep, you needed it.',
    skip: 'If your body is not a safe place because of what has happened, only take your hands and feet, or something outside.',
    basis: 'Mindfulness-based stress reduction',
  },
  'Progressive Muscle Relaxation': {
    steps: [
      'Make fists for five seconds, not with all your strength.',
      'Let go at once, and notice the difference for ten seconds.',
      'Go on like this: arms, shoulders, face, belly, legs, feet.',
    ],
    why: 'It is hard to relax on command. After tensing, letting go happens almost by itself.',
    stuck: 'No time? Only shoulders: up to your ears, hold, drop.',
    skip: 'Leave out places that hurt or were operated on. Ask your doctor first if you have an injury.',
    basis: 'Progressive muscle relaxation (Jacobson)',
  },
  'Cold Water Reset': {
    steps: [
      'Run cold water, or wrap something from the freezer in a cloth.',
      'Hold it against your eyes and cheeks for fifteen to thirty seconds, while you are sitting.',
      'Breathe out slowly, and look at what has changed.',
    ],
    why: 'Cold on the face can slow the heart for a moment. It helps when you are too upset to think.',
    stuck: 'Without a sink: a cold can against your cheek or wrist.',
    skip: 'Do not do this with a heart problem, fainting or an eating disorder without asking a doctor. Never put ice straight on to your skin.',
    basis: 'TIPP, from dialectical behaviour therapy (DBT)',
  },
  'Alternate Nostril Breathing': {
    steps: [
      'Close the right nostril with your thumb, and breathe in on the left.',
      'Change: close the left one, and breathe out on the right.',
      'In on the right, out on the left. That is one round. Do five.',
    ],
    why: 'You have to pay attention to which side it is. There is not much room left for worrying.',
    stuck: 'If you get mixed up, it does not matter. Nobody is checking your nose.',
    skip: 'Leave it out with a cold. Leave out holding your breath if you are pregnant or have heart or lung problems.',
    basis: 'A breathing practice from yoga',
  },
  'Breath Counting Meditation': {
    steps: [
      'Sit so that you are awake but comfortable.',
      'Count each breath out: one, two, up to ten. Then begin again.',
      'If you find yourself at “seventeen” or at the shopping, go back to one.',
    ],
    why: 'The coming back is the exercise, not the counting. Every time you notice, it has worked.',
    stuck: 'If ten is never reached, count to three.',
    skip: 'If it gets darker inside when you are quiet, open your eyes and choose something with movement.',
    basis: 'Mindfulness meditation',
  },
  'Mindful Walking': {
    steps: [
      'Choose ten steps, in the hall or outside.',
      'Go slowly: heel, sole, toes. Notice when the weight changes over.',
      'Turn round, stop for one breath, and go back.',
    ],
    why: 'For some people sitting still makes everything louder. Then your feet can do the thinking.',
    stuck: 'If it feels silly, walk at a normal speed and only count your steps.',
    skip: 'Take a safe path. If you are unsteady, stay near a wall.',
    basis: 'Mindfulness-based stress reduction',
  },
  'Safe Place Visualization': {
    steps: [
      'Think of a place where nobody wants anything from you. It may be made up.',
      'Look round: what is on the left? What can you hear? What is under your hands?',
      'Give it a name. Stay for a few breaths, and then come back into the room.',
    ],
    why: 'What you picture reaches your body too. If you practise on calm days, you will find it on a hard one.',
    stuck: 'If you do not see any pictures, take sounds or a smell. That is enough.',
    skip: 'If something frightening turns up, open your eyes and name what you see in the room. Try it with a therapist.',
    basis: 'Safe place imagery, used in trauma therapy',
  },
  'Paced Breathing with Activity': {
    steps: [
      'Walk on the spot or round the room.',
      'Breathe in for four steps and out for six.',
      'Raise your arms as you breathe in, and lower them as you breathe out, if you like.',
    ],
    why: 'When you are restless, sitting still is asking too much. Here you may move, and still slow down.',
    stuck: 'If six is too long, take three and four. The breath out should just be the longer one.',
    skip: 'Stop if you feel dizzy, have pain or cannot get your breath. Ask a doctor if you have heart or lung problems.',
    basis: 'Research on slow breathing',
  },
};
