/**
 * When the custom-moment function can't build steps (offline, AI switched off,
 * a failed call), the fallback still has to fit what the person wrote. Each
 * topic here is matched by keywords and carries its own situation-specific
 * question, options and prompts. No topic ever answers with breathing.
 */
import type { CustomStep } from './customMoment';

type T = (key: string, fallback: string) => string;

interface Topic {
  id: string;
  match: RegExp;
  title: string;
  ask: string;
  options: [string, string, string, string];
  write1: [label: string, body: string, placeholder: string];
  write2: [label: string, body: string, placeholder: string];
  act: [label: string, body: string];
}

const TOPICS: Topic[] = [
  {
    id: 'money',
    match: /\b(money|bills?|debt|rent arrears|overdraft|loan|broke|afford|pay(ing)? off|credit card|bank|salary|wages?)\b/i,
    title: 'Money worry',
    ask: 'What is the money worry, exactly?',
    options: ['A bill I cannot pay yet', 'Debt that keeps growing', 'Not enough until payday', 'I have not looked at it'],
    write1: ['The real number', 'Write the amount and the date it is due. Seeing it written is usually less frightening than not knowing.', 'I owe… by…'],
    write2: ['Who to contact', 'Most lenders and providers have a hardship plan if you ask before the due date. Who could you ask?', 'I could call… and ask for…'],
    act: ['One money move today', 'Open the bill or the banking app and look at one figure. That is the whole job for today.'],
  },
  {
    id: 'work',
    match: /\b(work|job|boss|manager|colleague|coworker|office|shift|fired|redundan\w*|promotion|interview|appraisal|performance review)\b/i,
    title: 'Work pressure',
    ask: 'What is happening at work?',
    options: ['Too much to do', 'A difficult person', 'Worried about my job', 'A hard conversation coming'],
    write1: ['What you need', 'Name the one thing that would make work easier this week: time, help, clarity or a boundary.', 'What I need is…'],
    write2: ['Words to use', 'Write one sentence you could say or email. Keep it short and factual.', 'Could we talk about…'],
    act: ['Pick the first task', 'Choose one task that matters most today and start it for ten minutes. The rest can wait its turn.'],
  },
  {
    id: 'study',
    match: /\b(exams?|tests?|essay|assignment|deadline|coursework|dissertation|thesis|revision|revise|study|studying|grades?|university|college|school|lecturer|teacher)\b/i,
    title: 'Study pressure',
    ask: 'What part of it is hardest?',
    options: ['Too much to cover', 'I cannot start', 'Scared of the result', 'Running out of time'],
    write1: ['What is due, and when', 'List what is due and the date for each. One line each.', 'Due first is… on…'],
    write2: ['The smallest piece', 'Pick one piece small enough to finish in 25 minutes.', 'In the next 25 minutes I will…'],
    act: ['Start the timer', 'Put your phone in another room and work on that one piece for 25 minutes. Stopping after is allowed.'],
  },
  {
    id: 'breakup',
    match: /\b(break ?up|broke up|dumped|split up|separat\w*|divorce|my ex\b|ex-?(boyfriend|girlfriend|partner|husband|wife)|heartbreak|heartbroken)\b/i,
    title: 'After a breakup',
    ask: 'What is hardest right now?',
    options: ['I keep checking on them', 'The evenings are empty', 'I miss them', 'I keep replaying what went wrong'],
    write1: ['What you will not do today', 'Pick one thing that keeps the wound open, like checking their profile or rereading messages, and write it down.', 'Today I will not…'],
    write2: ['Someone to be with', 'Who could you see or call this week, even for a short time?', 'I could message…'],
    act: ['Fill one empty slot', 'Choose the hardest time of day and plan one thing for it: a walk, a call, a class or a meal with someone.'],
  },
  {
    id: 'family',
    match: /\b(mum|mom|dad|mother|father|parents?|brother|sister|sibling|family|in-?laws?|son|daughter|kids?|children|stepdad|stepmum|stepmom)\b/i,
    title: 'Family trouble',
    ask: 'What is going on with your family?',
    options: ['We keep arguing', 'They expect too much', 'I am worried about them', 'Something was said that hurt'],
    write1: ['What you want them to know', 'Write it as one honest sentence, as if you could only say one thing.', 'I want you to know…'],
    write2: ['Your limit', 'What will you do if it happens again? Keep it to something you control.', 'If it happens again, I will…'],
    act: ['Choose your next contact', 'Decide when you will next speak to them and how: in person, a call, or a message.'],
  },
  {
    id: 'friend',
    match: /\b(friends?|friendship|fell out|falling out|ignored|left out|ghosted)\b/i,
    title: 'Friendship trouble',
    ask: 'What happened with your friend?',
    options: ['We fell out', 'I feel left out', 'They have gone quiet', 'I am not sure where we stand'],
    write1: ['What you would like', 'What would a good outcome look like? Be specific.', 'I would like us to…'],
    write2: ['A first message', 'Write a short, low-pressure message you could send.', 'Hey, I have been thinking about…'],
    act: ['Send or save it', 'Send the message, or save it and decide by tomorrow evening. Either is a choice.'],
  },
  {
    id: 'partner',
    match: /\b(partner|boyfriend|girlfriend|husband|wife|relationship|fiance|fiancee|spouse)\b/i,
    title: 'Relationship strain',
    ask: 'What is happening between you?',
    options: ['We keep arguing', 'I feel distant from them', 'Trust has been broken', 'I am not sure I want to stay'],
    write1: ['What you need from them', 'Name one thing, in a way they could actually do.', 'I need you to…'],
    write2: ['How to open it', 'Write the first sentence you could use to start the conversation calmly.', 'Can we talk about…'],
    act: ['Pick a time to talk', 'Choose a calm time, not late at night or mid-argument, and suggest it to them.'],
  },
  {
    id: 'housing',
    match: /\b(landlord|rent|evict\w*|tenancy|lease|flatmate|roommate|housemate|housing|move out|moving house|notice to leave|homeless)\b/i,
    title: 'Housing problem',
    ask: 'What is the housing problem?',
    options: ['I have been told to leave', 'I cannot afford the rent', 'A problem with the landlord', 'Trouble with people I live with'],
    write1: ['The key date', 'Write any date in a letter or message, like a notice period or a rent due date.', 'The date that matters is…'],
    write2: ['Where to get advice', 'Housing advice services can check your rights for free. Who could you contact?', 'I could contact…'],
    act: ['Gather the papers', 'Put your tenancy agreement and any letters or messages in one place, or photograph them.'],
  },
  {
    id: 'health',
    match: /\b(doctor|gp|hospital|diagnos\w*|appointment|test results?|scan|surgery|operation|ill|illness|sick|pain|symptoms?)\b/i,
    title: 'Health worry',
    ask: 'What is the health worry?',
    options: ['Waiting for results', 'An appointment coming up', 'Symptoms I am worried about', 'Someone I love is ill'],
    write1: ['Your questions', 'Write the questions you want answered, so nothing is forgotten on the day.', 'I want to ask…'],
    write2: ['Who can come with you', 'Who could come along, or be on the phone after?', 'I could ask…'],
    act: ['Make or check the booking', 'If you are worried about symptoms, book or confirm the appointment now. If it is urgent, call your local urgent care line.'],
  },
  {
    id: 'grief',
    match: /\b(died|death|passed away|funeral|grief|grieving|bereave\w*|lost my|miscarriage|losing my)\b/i,
    title: 'Grief',
    ask: 'What is weighing on you most?',
    options: ['Missing them', 'Things left unsaid', 'Practical things to sort', 'People expect me to be fine'],
    write1: ['Something to say to them', 'If you could tell them one thing, what would it be?', 'I wish I had told you…'],
    write2: ['One person to lean on', 'Who could you tell how it really is this week?', 'I could talk to…'],
    act: ['One kind thing for today', 'Pick one small way to look after yourself today: eat a proper meal, step outside, or rest without guilt.'],
  },
  {
    id: 'lonely',
    match: /\b(lonely|loneliness|alone|isolated|no friends|new city|moved here|nobody)\b/i,
    title: 'Feeling alone',
    ask: 'What makes it lonely?',
    options: ['No one to talk to', 'New place, no people yet', 'People around, but not close', 'Evenings and weekends'],
    write1: ['One person', 'Who is one person, even a loose contact, you could reach out to?', 'I could message…'],
    write2: ['One place', 'Name one regular place with the same people each week: a class, club, team or volunteering.', 'I could try…'],
    act: ['Reach out once', 'Send one short message today. It does not need a reason.'],
  },
  {
    id: 'decision',
    match: /\b(decide|decision|choose|choice|torn|cannot make up my mind|should i|which option)\b/i,
    title: 'A hard decision',
    ask: 'What makes this decision hard?',
    options: ['Both options have costs', 'Others want different things', 'I am scared of choosing wrong', 'I do not have enough facts'],
    write1: ['The options', 'Write each option in one line, and what matters most to you in each.', 'Option one is… what matters is…'],
    write2: ['What you are missing', 'Is there one fact that would make it clearer? Who could tell you?', 'I need to find out…'],
    act: ['Set a decision date', 'Choose a date to decide by. Until then, you only need to gather that one fact.'],
  },
];

/** The topic that fits these words best, or null when nothing fits. */
/** On a tie, the more specific situation wins (a friend who died is grief, not a friendship problem). */
const PRIORITY = ['grief', 'breakup', 'housing', 'money', 'study', 'work', 'health', 'decision', 'lonely', 'partner', 'family', 'friend'];

export function matchTopic(about: string): Topic | null {
  let best: Topic | null = null;
  let bestHits = 0;
  const ordered = [...TOPICS].sort((a, b) => PRIORITY.indexOf(a.id) - PRIORITY.indexOf(b.id));
  for (const topic of ordered) {
    const flags = topic.match.flags.includes('g') ? topic.match.flags : `${topic.match.flags}g`;
    const hits = (about.match(new RegExp(topic.match.source, flags)) ?? []).length;
    if (hits > bestHits) { best = topic; bestHits = hits; }
  }
  return best;
}

/** Steps for a matched topic, translated through t with its own keys. */
export function topicSteps(topic: Topic, t: T): { title: string; steps: CustomStep[] } {
  const k = (field: string, fallback: string) => t(`makeOwn.topic.${topic.id}.${field}`, fallback);
  return {
    title: k('title', topic.title),
    steps: [
      {
        kind: 'choice',
        label: k('ask', topic.ask),
        body: t('makeOwn.topic.askBody', 'Naming it helps you choose the right next step.'),
        options: topic.options.map((o, i) => k(`o${i + 1}`, o)),
      },
      { kind: 'write', label: k('w1Label', topic.write1[0]), body: k('w1Body', topic.write1[1]), placeholder: k('w1Placeholder', topic.write1[2]) },
      { kind: 'write', label: k('w2Label', topic.write2[0]), body: k('w2Body', topic.write2[1]), placeholder: k('w2Placeholder', topic.write2[2]) },
      { kind: 'do', label: k('actLabel', topic.act[0]), body: k('actBody', topic.act[1]) },
    ],
  };
}
