import { AlarmClock, CirclePause, Compass, Eye, Footprints, Hand, Heart, ListChecks, ListX, Megaphone, MessageCircleHeart, MessageSquare, Minimize2, PenLine, Scale, ShieldAlert, Sofa, Sprout, Undo2, Users } from 'lucide-react';
import { GuidedStepsMoment } from '@/components/moments/GuidedStepsMoment';
import { usePageMeta } from '@/hooks/usePageMeta';
import { useSay } from '@/i18n/plain';

type Def = Parameters<typeof GuidedStepsMoment>[0] & { meta: { title: string; description: string }; /** Shown before "How are you now?". */ closing?: string };

/** Help-first Moments for everyday pressure: calm the body, one practical step, then optional writing. */
export const PRESSURE_MOMENTS: Record<string, Def> = {
  'fear-of-failure': {
    meta: { title: 'Scared of failing', description: 'When fear of failing stops you starting: calm the alarm, shrink the task and take one brave step.' },
    momentId: 'fear-of-failure', route: '/moments/fear-of-failure', resumeTitle: 'Scared of failing', toolType: 'fear_of_failure_step',
    headingPlain: 'When you are', headingEmphasis: 'scared of failing',
    subtitle: 'Fear of failing is your mind trying to protect you. You can thank it and still take a small step.',
    howItWorks: 'Settling your body may make it easier to consider the fear. A small, reversible attempt lets you learn without having to get everything right.',
    steps: [
      { icon: ShieldAlert, label: 'Name what you are afraid of', body: 'Say exactly what you think will happen if it goes wrong, and who would see it.', doneLabel: 'Done', waitForTap: true },
      { icon: Scale, label: 'Worst, best, most likely', body: 'What is the worst, the best and the most likely outcome? How would you cope with the worst?', doneLabel: 'Done', waitForTap: true },
      { icon: ListChecks, label: 'Make it tiny', body: 'A first step you could do in two minutes, like opening the document.' },
      { icon: PenLine, label: 'Your brave step', body: 'What is the tiny step you will take now?', kind: 'write', field: 'step', placeholder: 'In the next ten minutes I will…' },
      ],
    finishLabel: 'I am ready to try', doneText: "Small steps count, even when you are unsure.",
  },
  'saying-no': {
    meta: { title: 'Struggling to say no', description: 'When you want to say no but feel you cannot: settle the guilt, check what you want and find kind words.' },
    momentId: 'saying-no', route: '/moments/saying-no', resumeTitle: 'Struggling to say no', toolType: 'saying_no_words',
    headingPlain: 'When you want', headingEmphasis: 'to say no',
    subtitle: 'You are allowed to protect your time and energy. A kind no is still kind.',
    howItWorks: 'Pausing before answering breaks the automatic yes. Having the words ready makes the no much easier to say.',
    steps: [
      { icon: CirclePause, label: 'Pause first', body: 'You do not have to answer straight away. "Let me get back to you" is a full answer.' },
      { icon: Compass, label: 'What do you want?', body: 'If no one would be disappointed, what would you choose?', doneLabel: 'I know', waitForTap: true },
      {
        icon: MessageSquare, label: 'What will you say?', body: 'Pick any that fit.', kind: 'choice', field: 'reply_style',
        options: ['I cannot do it this time', 'I need time before deciding', 'I can offer a smaller part'],
        optionTags: ['For a clear no', 'For more time', 'For a smaller yes'],
        optionKeywords: [["can't", 'cannot', 'not this time', 'decline'], ['time', 'think', 'later', 'get back', 'check'], ['part', 'smaller', 'some', 'half', 'instead']],
      },
      { icon: PenLine, label: 'Your no', body: 'Short and kind. No long reasons needed.', kind: 'write', field: 'reply', placeholder: "Thanks for asking, I can't this time.", onlyFor: [0] },
      { icon: PenLine, label: 'Ask for time', body: 'Say when you will answer, so it does not hang over you.', kind: 'write', field: 'reply_time', placeholder: 'Let me check and get back to you by…', onlyFor: [1] },
      { icon: PenLine, label: 'Your smaller yes', body: 'Say what you can do, and stop there.', kind: 'write', field: 'reply_part', placeholder: "I can't do all of it, but I can…", onlyFor: [2] },
      ],
    finishLabel: 'I have my words', doneText: "You can change your mind before you send it.",
  },
  'rest-guilt': {
    meta: { title: 'Guilty for resting', description: 'When you feel guilty for resting: let the guilt be there, remind yourself rest is a need, and rest properly.' },
    momentId: 'rest-guilt', route: '/moments/rest-guilt', resumeTitle: 'Guilty for resting', toolType: 'rest_guilt_permission',
    headingPlain: 'When resting', headingEmphasis: 'feels wrong',
    subtitle: 'Rest is not a reward for finishing everything. It is part of how you keep going.',
    howItWorks: 'Guilt about rest is a habit, not a fact. Noticing it and resting anyway teaches your mind that rest is safe.',
    steps: [
      {
        icon: Megaphone, label: 'What does the guilt say?', body: 'Pick any that fit.', kind: 'choice', field: 'guilt_says',
        options: ['There is still so much to do', 'Others have it harder', "I haven't earned it", "Someone thinks I'm lazy"],
        optionKeywords: [['to do', 'list', 'tasks', 'work', 'housework', 'unfinished'], ['others', 'worse', 'harder', 'everyone else'], ['earn', 'deserve', 'not done enough'], ['lazy', 'judge', 'they think', 'people think']],
      },
      { icon: PenLine, label: 'There is still so much to do', body: 'Write the three things that are calling the loudest. They are on paper now, and they will be there in twenty minutes.', kind: 'write', field: 'waiting', onlyFor: [0], notAPlan: true },
      { icon: Scale, label: 'Others have it harder', body: 'That may be true. Your being tired does not help any of them. Who would you be easier to be with if you had rested?', onlyFor: [1], waitForTap: true, notAPlan: true },
      { icon: Heart, label: "I haven't earned it", body: 'Nobody has to earn sleep or water. Rest is the same kind of thing. What would you say to a friend who had had your week?', onlyFor: [2], waitForTap: true, notAPlan: true },
      { icon: MessageSquare, label: "Someone thinks I'm lazy", body: "Did they say it, or are you guessing? If they said it, you can answer later. You don't have to win that talk before you are allowed to sit down.", onlyFor: [3], waitForTap: true, notAPlan: true },
      { icon: Compass, label: 'What kind of tired are you?', body: 'Pick any that fit.', kind: 'choice', field: 'kind_of_tired', options: ['My body is tired: lie down', 'My head is full: go outside, or do something with your hands', "I've had enough of people: be alone", "I've been alone: ring somebody"] },
      { icon: AlarmClock, label: 'Twenty minutes', body: "Theralink keeps the time. If the guilt comes, say \"There you are\", and stay where you are. You don't need to enjoy it. You only need to stay.", durationSeconds: 1200, keepsTime: true },
      ],
    closing: 'You rested, and nothing fell down. It gets easier each time you do it. If you are tired however much you rest, talk to a doctor.',
    finishLabel: '', doneText: '',
  },
  'feeling-stuck': {
    meta: { title: 'Feeling stuck', description: 'When you feel stuck in life or in a task: get moving physically, see one option and take one small step.' },
    momentId: 'feeling-stuck', route: '/moments/feeling-stuck', resumeTitle: 'Feeling stuck', toolType: 'feeling_stuck_step',
    headingPlain: 'When you feel', headingEmphasis: 'stuck',
    subtitle: 'When you feel stuck, you do not have to solve your whole life. Start with what is manageable and meaningful now.',
    howItWorks: 'Moving your body shifts your energy. Then you only need one possible step, not the whole answer.',
    steps: [
      { icon: Footprints, label: 'Move a little', body: 'Stretch in your seat, or walk for a minute. Whatever suits your body.', durationSeconds: 30 },
      { icon: Compass, label: 'What matters here?', body: 'Not what you should want. What do you actually want here?', doneLabel: 'I know', waitForTap: true },
      {
        icon: ListChecks, label: 'One possible step', body: 'Pick any that fit.', kind: 'choice', field: 'support_choice',
        options: ['Rest before deciding', 'Try one small reversible step', 'Ask someone to help me start'],
        optionTags: ['For resting first', 'For a small step', 'For asking for help'],
        optionKeywords: [['rest', 'tired', 'break', 'sleep on it', 'later'], ['try', 'step', 'start', 'small', 'test'], ['ask', 'help', 'someone', 'friend', 'support']],
      },
      { icon: AlarmClock, label: 'When you will come back to it', body: 'Pick a day and time to look at it again with fresh eyes.', kind: 'write', field: 'come_back', placeholder: 'I will look at it again on…', onlyFor: [0] },
      { icon: PenLine, label: 'Your next step', body: 'Write the one small step you could take this week. If it does not work, you can undo it.', kind: 'write', field: 'step', placeholder: 'This week I will try…', onlyFor: [1] },
      { icon: Users, label: 'Who and what you will ask', body: 'One person, one clear ask.', kind: 'write', field: 'ask', placeholder: 'I will ask… to help me…', onlyFor: [2] },
      ],
    finishLabel: 'I have a next step', doneText: "You do not need the whole path. Just the next step.",
  },
  'starting-again': {
    meta: { title: 'Starting again', description: 'After a setback: be kind to yourself, learn from what happened and restart smaller.' },
    momentId: 'starting-again', route: '/moments/starting-again', resumeTitle: 'Starting again', toolType: 'starting_again_plan',
    headingPlain: 'Starting', headingEmphasis: 'again',
    subtitle: 'A setback is not the end of your progress. It is part of it.',
    howItWorks: 'Kindness after a setback makes it more likely you will try again. Restarting smaller makes it more likely to last.',
    steps: [
      { icon: Heart, label: 'Be kind first', body: 'Say: "This is hard, and I am still trying."', doneLabel: 'I said it', waitForTap: true },
      { icon: Scale, label: 'Lapse, not collapse', body: 'A bad week does not erase what you learned.' },
      {
        icon: Sprout, label: 'How will you restart?', body: 'Pick any that fit.', kind: 'choice', field: 'restart_choice',
        options: ['Make the next attempt shorter', 'Ask for support', 'Remove one obstacle first'],
        optionTags: ['For a shorter attempt', 'For support', 'For an obstacle'],
        optionKeywords: [['shorter', 'smaller', 'less', 'easier', 'two minutes'], ['support', 'help', 'friend', 'someone', 'therapist', 'buddy'], ['obstacle', 'in the way', 'stopping me', 'phone', 'time', 'tired']],
      },
      { icon: Minimize2, label: 'Your smaller version', body: 'Write a version so small you could do it on a bad day.', kind: 'write', field: 'smaller', placeholder: 'Just… for two minutes', onlyFor: [0] },
      { icon: Users, label: 'Who will you tell?', body: 'Tell one person you are starting again. It helps to have someone in your corner.', kind: 'write', field: 'tell', placeholder: 'I will tell…', onlyFor: [1] },
      { icon: ListX, label: 'The obstacle', body: 'What got in the way, and how will you move it before you try again?', kind: 'write', field: 'obstacle', placeholder: 'What got in the way was… I will…', onlyFor: [2] },
      { icon: PenLine, label: 'What you learned', body: 'What made it harder, and what will you try differently?', kind: 'write', field: 'learned', placeholder: 'Next time I will…' },
      ],
    finishLabel: 'I am starting again', doneText: "A restart can be gentler than the previous attempt.",
  },
  'not-enough': {
    meta: { title: 'Not doing enough', description: 'When you feel you are not doing enough: see what you did do and decide what is enough for today.' },
    momentId: 'not-enough', route: '/moments/not-enough', resumeTitle: 'Not doing enough', toolType: 'not_enough_done_list',
    headingPlain: 'When it never feels', headingEmphasis: 'like enough',
    subtitle: 'The voice that says you are not doing enough rarely counts what you have done.',
    howItWorks: 'Noticing what you have done balances the list of what you have not. Deciding what is enough gives you a finish line.',
    steps: [
      {
        icon: CirclePause, label: 'Where does it come from today?', body: 'Pick any that fit.', kind: 'choice', field: 'comes_from',
        options: ['I got less done than I planned', 'I compared myself with someone', 'Someone said something', "I can't do as much as I used to", "It's just always there"],
        optionKeywords: [['planned', 'list', 'less done', 'behind', 'unfinished'], ['compare', 'everyone else', 'they have', 'instagram', 'others'], ['said', 'told me', 'comment', 'criticised', 'boss'], ['used to', 'ill', 'tired', 'pain', 'energy', 'before'], ['always', 'never enough']],
      },
      { icon: ListChecks, label: 'What did you do today?', body: 'Write three things. What nobody saw counts too: getting up, waiting on the phone, not shouting. Leave out the word "only".', kind: 'write', field: 'done', placeholder: 'Today I…' },
      { icon: ListX, label: 'I got less done than I planned', body: 'Was it a plan for the day that you had, or for a day without interruptions? Cross out what there was never room for.', onlyFor: [0], waitForTap: true, notAPlan: true },
      { icon: Eye, label: 'I compared myself with someone', body: "You saw their best moment, and compared it with your whole day. What don't you know about theirs?", onlyFor: [1], waitForTap: true, notAPlan: true },
      { icon: MessageSquare, label: 'Someone said something', body: 'Write what they actually said, word for word. Is there one useful thing in it? Keep that, and leave the rest with them.', kind: 'write', field: 'they_said', onlyFor: [2], notAPlan: true },
      { icon: Scale, label: "I can't do as much as I used to", body: 'The same things cost more now. Measure with the energy that you had today, and not with the energy that you used to have.', onlyFor: [3], waitForTap: true, notAPlan: true },
      { icon: PenLine, label: 'What is enough for today?', body: 'Write one or two things. On a hard day it may be a shower and something warm to eat. If you have already done them, today is finished.', kind: 'write', field: 'enough_today' },
      { icon: Heart, label: 'Say it', body: "Out loud, or just with your lips: \"That is enough for today.\" Your mind may object. It doesn't have to agree.", doneLabel: 'I said it', waitForTap: true },
      ],
    closing: 'The day is allowed to be finished. If you often feel worthless, whatever you do, tell a doctor or therapist. That can be helped.',
    finishLabel: '', doneText: '',
  },
  "disappointing-people": {
    meta: { title: "Scared of disappointing people", description: "When you fear letting someone down: calm the worry, check the facts and decide what is yours to carry." },
    momentId: "disappointing-people", route: '/moments/disappointing-people', resumeTitle: "Scared of disappointing people", toolType: "disappointing_people_check",
    headingPlain: "When you fear", headingEmphasis: "letting people down",
    subtitle: "Caring what people think shows you care about them. You can keep caring and still look after yourself.",
    howItWorks: "Slowing down shows the fear more clearly. Checking what is really expected stops you carrying more than is yours.",
    steps: [
      { icon: Users, label: "Who, and about what?", body: "Name the person and the exact thing you think will disappoint them.", doneLabel: 'Done', waitForTap: true },
      { icon: Scale, label: "What do they actually expect?", body: "What did they actually ask for? Their feelings are not all yours to carry." },
      {
        icon: Compass, label: "What will you do?", body: "Pick any that fit.", kind: 'choice', field: 'plan',
        options: ['Ask what they expect', 'Do what matters to me', 'Tell them honestly'],
        optionTags: ['For asking', 'For what matters to you', 'For being honest'],
        optionKeywords: [['ask', 'check', 'find out', 'expect'], ['matters', 'my choice', 'my way', 'decide', 'values'], ['tell', 'honest', 'explain', 'say']],
      },
      { icon: MessageSquare, label: "Your question", body: "Ask rather than guess.", kind: 'write', field: 'question', placeholder: "Could you tell me what you need from me on…", onlyFor: [0] },
      { icon: PenLine, label: "What you will do", body: "Write what you will do, based on what matters to you.", kind: 'write', field: "decision", placeholder: "I will\u2026", onlyFor: [1] },
      { icon: MessageSquare, label: "Your honest words", body: "Short and kind. Say what you can and cannot do.", kind: 'write', field: 'honest', placeholder: "I want to be honest with you…", onlyFor: [2] },
      ],
    finishLabel: "I know what I will do", doneText: "Being honest about your limits can be part of caring.",
  },
  "all-or-nothing": {
    meta: { title: "All-or-nothing thinking", description: "When it feels like perfect or pointless: notice the either-or thought and find a middle option you can actually do." },
    momentId: "all-or-nothing", route: '/moments/all-or-nothing', resumeTitle: "All-or-nothing thinking", toolType: "all_or_nothing_middle",
    headingPlain: "When it feels like", headingEmphasis: "all or nothing",
    subtitle: "Most of life happens in the middle. Partly done still counts.",
    howItWorks: "Naming the either-or thought loosens it. Picking a middle option gives you something real to do.",
    steps: [
      { icon: CirclePause, label: "Catch the words", body: "Notice \"always\", \"never\", \"ruined\" or \"pointless\" in your head. They are a sign of all-or-nothing thinking.", doneLabel: 'Okay', waitForTap: true },
      { icon: Scale, label: "Name both ends", body: "What would perfect look like? What would giving up look like?" },
      {
        icon: ListChecks, label: "Find the middle", body: "Half, ten minutes, or just the first part. The middle still counts.", kind: 'choice', field: 'middle_choice',
        options: ["Do a small part imperfectly", "Ask for help with one part", "Pause and return later"],
        optionTags: ['For a small part', 'For asking for help', 'For coming back later'],
        optionKeywords: [['part', 'half', 'some', 'small', 'imperfect', 'ten minutes'], ['help', 'ask', 'someone', 'together'], ['pause', 'later', 'tomorrow', 'break', 'come back']],
      },
      { icon: PenLine, label: "Your middle option", body: "Write the middle version you will do.", kind: 'write', field: "middle", placeholder: "Instead of all or nothing, I will\u2026", onlyFor: [0] },
      { icon: Users, label: "Your ask", body: "Who will you ask, and for which part?", kind: 'write', field: 'ask', placeholder: "I will ask… to help with…", onlyFor: [1] },
      { icon: AlarmClock, label: "When you will come back", body: "Pick a time to come back to it. Stopping for now is not giving up.", kind: 'write', field: 'come_back', placeholder: "I will come back to it at…", onlyFor: [2] },
      ],
    finishLabel: "I have a middle option", doneText: "There is room between perfect and giving up.",
  },
  "too-hard-on-yourself": {
    meta: { title: "Being too hard on yourself", description: "When your inner critic is loud: soothe your body, notice the harsh words and reply as you would to a friend." },
    momentId: "too-hard-on-yourself", route: '/moments/too-hard-on-yourself', resumeTitle: "Being too hard on yourself", toolType: "self_kindness_reply",
    headingPlain: "When you are being", headingEmphasis: "hard on yourself",
    subtitle: "You would not talk to a friend this way. You deserve the same kindness.",
    howItWorks: "Soothing touch calms the stress response. Answering the critic like a friend builds a kinder inner voice over time.",
    steps: [
      { icon: Hand, label: "Soothing touch", body: "A hand on your chest, or feel the chair. Stay there for a moment." },
      { icon: Megaphone, label: "Hear the critic", body: "What exact words is your critic using? Would you say them to someone you love?", doneLabel: 'Done', waitForTap: true },
      { icon: MessageCircleHeart, label: "What would a friend say?", body: "What would you tell a friend in your place? Say it to yourself.", doneLabel: 'I said it', waitForTap: true },
      { icon: PenLine, label: "Your kinder words", body: "Write what you would say to a friend.", kind: 'write', field: "kindness", placeholder: "What I would say to a friend is\u2026" },
      ],
    finishLabel: "I said something kind", doneText: "Being kind to yourself is what helps you keep going.",
  },
  "control-everything": {
    meta: { title: "Trying to control everything", description: "When you feel you must control everything: settle your body, sort what is yours to control and choose one thing to let be." },
    momentId: "control-everything", route: '/moments/control-everything', resumeTitle: "Trying to control everything", toolType: "control_circle",
    headingPlain: "When you need", headingEmphasis: "to control everything",
    subtitle: "When uncertainty feels difficult, focus on the parts you can influence without taking responsibility for every outcome.",
    howItWorks: "Sorting what is in and out of your control puts energy where it can help. Letting go of one small thing practises trust.",
    steps: [
      { icon: Hand, label: "Unclench", body: "Let go of your hands, jaw and shoulders." },
      { icon: Scale, label: "Sort it", body: "Which parts can you control? Which depend on other people or chance?", doneLabel: 'Done', waitForTap: true },
      {
        icon: Compass, label: "What will you do with it?", body: "Pick any that fit.", kind: 'choice', field: 'control_choice',
        options: ["Act on the part I can influence", "Ask for clearer information", "Let an outcome stay uncertain"],
        optionTags: ['For the part you can influence', 'For more information', 'For letting it be'],
        optionKeywords: [['act', 'do', 'influence', 'my part', 'control'], ['ask', 'information', 'find out', 'clarify', 'check'], ['let', 'uncertain', 'accept', 'let go', 'wait']],
      },
      { icon: PenLine, label: "What is yours", body: "Write the one part you can control and what you will do with it.", kind: 'write', field: "control", placeholder: "The part I can control is\u2026", onlyFor: [0] },
      { icon: MessageSquare, label: "Your question", body: "Write the one question you need answered, and who you will ask.", kind: 'write', field: 'question', placeholder: "I will ask… whether…", onlyFor: [1] },
      { icon: Hand, label: "Let it be", body: "Say: \"I do not know how this will go, and I can handle not knowing for now.\" Then pick one thing to do meanwhile.", onlyFor: [2], doneLabel: 'I said it', waitForTap: true },
      ],
    finishLabel: "I know what is mine", doneText: "Letting go of what is not yours leaves more energy for what is.",
  },
  "asking-for-help": {
    meta: { title: "Struggling to ask for help", description: "When asking for help feels hard: ease the shame, choose who to ask and find simple words to use." },
    momentId: "asking-for-help", route: '/moments/asking-for-help', resumeTitle: "Struggling to ask for help", toolType: "ask_for_help_words",
    headingPlain: "When it is hard", headingEmphasis: "to ask for help",
    subtitle: "Needing help does not make you weak. You can choose a safe person and ask for something specific.",
    howItWorks: "Noticing the beliefs that stop you asking makes them easier to question. Having the words ready makes asking much easier.",
    steps: [
      { icon: Heart, label: "Ease the shame", body: "Say to yourself: \"Everyone needs help sometimes. Needing it does not make me weak.\"", doneLabel: 'I said it', waitForTap: true },
      { icon: Users, label: "Who could you ask?", body: "One safe, kind person: a friend, family, a colleague or your therapist." },
      {
        icon: Minimize2, label: "What do you need?", body: "Pick any that fit. A small, clear ask is easier to say yes to.", kind: 'choice', field: 'help_choice',
        options: ["Someone to listen", "Practical help", "To speak with my therapist"],
        optionTags: ['For someone to listen', 'For practical help', 'For your therapist'],
        optionKeywords: [['listen', 'talk', 'vent', 'hear me'], ['practical', 'help with', 'lift', 'money', 'childcare', 'move', 'fix', 'lend'], ['therapist', 'counsellor', 'session', 'doctor']],
      },
      { icon: PenLine, label: "Your words", body: "Say what you need, and what you do not.", kind: 'write', field: "ask", placeholder: "Could you just listen for ten minutes? I don't need advice.", onlyFor: [0] },
      { icon: PenLine, label: "Your ask", body: "One clear thing, and when.", kind: 'write', field: "ask_practical", placeholder: "Hi, could you help me with… on…?", onlyFor: [1] },
      { icon: PenLine, label: "For your session", body: "Write what you would like to bring to your therapist.", kind: 'write', field: "for_session", placeholder: "I would like to talk about…", onlyFor: [2] },
      ],
    finishLabel: "I have my words", doneText: "Asking for help is connection, not weakness.",
  },
  "life-figured-out": {
    meta: { title: "Pressure to have life figured out", description: "When you feel you should have life figured out: ease the comparison, check what matters to you and choose one next step." },
    momentId: "life-figured-out", route: '/moments/life-figured-out', resumeTitle: "Pressure to have life figured out", toolType: "life_figured_out_values",
    headingPlain: "When you feel you should", headingEmphasis: "have it figured out",
    subtitle: "There is no deadline for your life. Most people are still working it out.",
    howItWorks: "Comparison measures your inside against other people's outside. Values give you a direction without needing the whole map.",
    steps: [
      { icon: Undo2, label: "Step back", body: "Whose timeline are you measuring yourself against?", doneLabel: 'Okay', waitForTap: true },
      { icon: Scale, label: "The full picture", body: "You only see other people's highlights, not their doubts." },
      { icon: Compass, label: "What matters to you?", body: "Pick any that fit.", kind: 'choice', field: 'value', options: ['Learning', 'People', 'Creativity', 'Calm', 'Security'] },
      { icon: PenLine, label: "One next step", body: "Write one small step towards what matters to you.", kind: 'write', field: "step", placeholder: "One small step towards what matters is\u2026" },
      ],
    finishLabel: "I have a direction", doneText: "You do not need the whole map today.",
  },
};

export function PressureMoment({ id }: { id: keyof typeof PRESSURE_MOMENTS }) {
  const say = useSay();
  const { meta, closing, ...props } = PRESSURE_MOMENTS[id];
  usePageMeta(meta);
  return <GuidedStepsMoment {...props} endNote={closing ? () => say(closing) : undefined} />;
}
